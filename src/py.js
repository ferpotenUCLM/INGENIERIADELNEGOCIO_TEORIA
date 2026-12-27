// ───────── intérprete de un subconjunto de Python, con traza ─────────
class PyErr extends Error{constructor(m,line){super(m);this.line=line}}
class Tup{constructor(a){this.a=a}}
class PDict{constructor(){this.m=new Map()}}
class PSet{constructor(){this.m=new Map()}}
class PRange{constructor(a,b,s){this.a=a;this.b=b;this.s=s}get n(){return Math.max(0,Math.ceil((this.b-this.a)/this.s))}}
const Py=(()=>{
const KW=new Set('def return if elif else while for in not and or True False None break continue pass import from as lambda is global nonlocal del assert'.split(' '));
function lex(src){const out=[];const ind=[0];let par=0;const lines=src.replace(/\t/g,'    ').split('\n');
  const re=/\s*(?:(#.*)|((?:\d[\d_]*)?\.\d+(?:[eE][+-]?\d+)?|\d[\d_]*\.?(?:[eE][+-]?\d+)?)|([fr]?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|([A-Za-z_\u00c0-\u024f][\w\u00c0-\u024f]*)|(\*\*=|\/\/=|<<=|>>=|->|\*\*|\/\/|<<|>>|<=|>=|==|!=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|[-+*\/%=<>()\[\]{},:.&|^~;]))/y;
  lines.forEach((L,k)=>{const ln=k+1;if(!par){if(/^\s*(#.*)?$/.test(L))return;const w=L.match(/^ */)[0].length;if(w>ind.at(-1)){ind.push(w);out.push({t:'IN',ln})}while(w<ind.at(-1)){ind.pop();out.push({t:'DE',ln})}if(w!==ind.at(-1))throw new PyErr('Sangría incoherente: revisa los espacios del principio',ln)}
    let p=0;while(p<L.length){if(/^\s*$/.test(L.slice(p)))break;re.lastIndex=p;const m=re.exec(L);if(!m)throw new PyErr(`No entiendo «${L.slice(p).trim()[0]}»`,ln);p=re.lastIndex;if(m[1]!=null)break;
      if(m[2])out.push({t:'num',v:/[.eE]/.test(m[2])?parseFloat(m[2]):BigInt(m[2].replace(/_/g,'')),ln});
      else if(m[3])out.push({t:'str',v:m[3],ln});else if(m[4])out.push({t:KW.has(m[4])?m[4]:'id',v:m[4],ln});
      else{if('([{'.includes(m[5]))par++;if(')]}'.includes(m[5]))par--;out.push({t:m[5]===';'?'NL':m[5],v:m[5],ln})}}
    if(par<=0){par=0;out.push({t:'NL',ln})}});
  while(ind.length>1){ind.pop();out.push({t:'DE',ln:lines.length})}out.push({t:'EOF',ln:lines.length});return out}
function parse(src){const K=lex(src);let p=0;const pk=()=>K[p].t,ln=()=>K[p].ln;const NM={NL:'fin de línea',EOF:'final del programa',IN:'un bloque sangrado',DE:'fin de bloque',id:'un nombre'};
  const eat=t=>{if(pk()!==t)throw new PyErr(`Esperaba «${NM[t]||t}» y encontré «${NM[pk()]||K[p].v||pk()}»`,ln());return K[p++]};const opt=t=>pk()===t?K[p++]:null;
  const block=()=>{eat(':');if(opt('NL')){eat('IN');const b=[];while(!opt('DE')){if(pk()==='EOF')break;b.push(stmt())}return b}const b=[simple()];while(opt('NL')&&K[p-1].v===';')b.push(simple());return b};
  const params=end=>{const a=[];while(pk()!==end){const n=eat('id').v;if(end===')'&&opt(':'))expr();const d=opt('=')?expr():null;a.push({n,d});if(!opt(','))break}return a};
  function stmt(){const l=ln();switch(pk()){
    case'def':{p++;const name=eat('id').v;eat('(');const ps=params(')');eat(')');if(opt('->'))expr();return{k:'def',name,ps,body:block(),ln:l}}
    case'if':{p++;const c=expr(),b=block();let e=null;if(pk()==='elif'){K[p].t='if';e=[stmt()]}else if(opt('else'))e=block();return{k:'if',c,b,e,ln:l}}
    case'while':{p++;return{k:'while',c:expr(),b:block(),ln:l}}
    case'for':{p++;const t=targets();eat('in');return{k:'for',t,it:exprs(),b:block(),ln:l}}}
    const s=simple();if(pk()!=='EOF'&&pk()!=='DE')eat('NL');return s}
  function targets(){const a=[postfix()];while(opt(','))a.push(postfix());return a.length>1?{k:'tuple',a}:a[0]}
  function simple(){const l=ln();switch(pk()){
    case'return':p++;return{k:'return',e:pk()==='NL'||pk()==='EOF'?null:exprs(),ln:l};
    case'break':case'continue':case'pass':return{k:K[p++].t,ln:l};
    case'global':case'nonlocal':{const k=K[p++].t;const a=[eat('id').v];while(opt(','))a.push(eat('id').v);return{k,a,ln:l}}
    case'import':case'from':{const f=K[p++].t;const mod=eat('id').v;let names=null;if(f==='from'){eat('import');names=[];if(opt('*'))names='*';else do{names.push(eat('id').v)}while(opt(','))}else if(opt('as'))return{k:'import',mod,as:eat('id').v,ln:l};const more=[];while(!names&&opt(','))more.push(eat('id').v);return{k:'import',mod,names,more,ln:l}}
    case'assert':{p++;const e=expr();if(opt(','))expr();return{k:'assert',e,ln:l}}
    case'del':{p++;return{k:'del',e:postfix(),ln:l}}}
    const e=exprs();if(pk()==='='){const ts=[e];let v;while(opt('='))ts.push(v=exprs());ts.pop();ts.forEach(t=>chk(t,l));return{k:'asg',ts,v,ln:l}}
    const m=/^(\*\*|\/\/|<<|>>|[-+*\/%&|^])=$/.exec(pk());if(m){p++;chk(e,l);return{k:'aug',t:e,op:m[1],v:exprs(),ln:l}}
    return{k:'ex',e,ln:l}}
  const chk=(t,l)=>{if(!['id','idx','attr','tuple','list'].includes(t.k))throw new PyErr('Eso no se puede asignar. ¿Querías comparar con «==»?',l)};
  function exprs(){const l=ln(),a=[expr()];if(pk()!==',')return a[0];while(opt(',')){if(['NL','EOF','=',')'].includes(pk()))break;a.push(expr())}return{k:'tuple',a,ln:l}}
  function expr(){const l=ln();if(opt('lambda')){const ps=params(':');eat(':');return{k:'lambda',ps,e:expr(),ln:l}}const a=or();if(opt('if')){const c=or();eat('else');return{k:'tern',c,a,b:expr(),ln:l}}return a}
  function or(){let a=and();while(pk()==='or'){const l=ln();p++;a={k:'or',a,b:and(),ln:l}}return a}
  function and(){let a=not();while(pk()==='and'){const l=ln();p++;a={k:'and',a,b:not(),ln:l}}return a}
  function not(){const l=ln();if(opt('not'))return{k:'not',a:not(),ln:l};return cmp()}
  function cmp(){const l=ln();const a=bin(0);const ops=[],r=[a];for(;;){let o=pk();if(['<','>','<=','>=','==','!=','in'].includes(o))p++;else if(o==='is'){p++;o=opt('not')?'is not':'is'}else if(o==='not'&&K[p+1].t==='in'){p+=2;o='not in'}else break;ops.push(o);r.push(bin(0))}return ops.length?{k:'cmp',ops,r,ln:l}:a}
  const LV=[['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','//','%']];
  function bin(i){if(i===LV.length)return un();let a=bin(i+1);while(LV[i].includes(pk())){const l=ln(),op=K[p++].t;a={k:'bin',op,a,b:bin(i+1),ln:l}}return a}
  function un(){const l=ln();if(opt('-'))return{k:'neg',a:un(),ln:l};if(opt('+'))return un();if(opt('~'))return{k:'inv',a:un(),ln:l};const a=postfix();if(opt('**'))return{k:'bin',op:'**',a,b:un(),ln:l};return a}
  function postfix(){let a=atom();for(;;){const l=ln();if(opt('(')){const args=[],kw=[];while(pk()!==')'){if(pk()==='id'&&K[p+1].t==='='){const n=K[p].v;p+=2;kw.push([n,expr()])}else{let e=expr();if(pk()==='for')e=comp(e,'gen',l);args.push(e)}if(!opt(','))break}eat(')');a={k:'call',f:a,args,kw,ln:l}}
      else if(opt('[')){let s=null,parts=[null,null,null],i=0,colon=false;if(pk()!==':')parts[0]=exprs();while(opt(':')){colon=true;i++;if(![':',']'].includes(pk()))parts[i]=expr()}eat(']');a=colon?{k:'slice',o:a,p:parts,ln:l}:{k:'idx',o:a,i:parts[0],ln:l}}
      else if(opt('.'))a={k:'attr',o:a,n:eat('id').v,ln:l};else return a}}
  function comp(e,type,l,val){const cl=[];while(opt('for')){const t=targets();eat('in');const it=or();const ifs=[];while(opt('if'))ifs.push(or());cl.push({t,it,ifs})}return{k:'comp',e,val,type,cl,ln:l}}
  function atom(){const l=ln(),t=K[p];switch(pk()){
    case'num':p++;return{k:'c',v:t.v,ln:l};case'str':{p++;let e=str(t.v,l);while(pk()==='str')e={k:'bin',op:'+',a:e,b:str(K[p++].v,l),ln:l};return e}
    case'True':p++;return{k:'c',v:true};case'False':p++;return{k:'c',v:false};case'None':p++;return{k:'c',v:null};case'id':p++;return{k:'id',v:t.v,ln:l};
    case'(':{p++;if(opt(')'))return{k:'tuple',a:[],ln:l};let e=expr();if(pk()==='for'){e=comp(e,'gen',l);eat(')');return e}if(pk()===','){const a=[e];while(opt(',')){if(pk()===')')break;a.push(expr())}e={k:'tuple',a,ln:l}}eat(')');return e}
    case'[':{p++;const a=[];if(opt(']'))return{k:'list',a,ln:l};const e=expr();if(pk()==='for'){const c=comp(e,'list',l);eat(']');return c}a.push(e);while(opt(',')){if(pk()===']')break;a.push(expr())}eat(']');return{k:'list',a,ln:l}}
    case'{':{p++;if(opt('}'))return{k:'dict',a:[],ln:l};const e=expr();if(opt(':')){const v=expr();if(pk()==='for'){const c=comp(e,'dict',l,v);eat('}');return c}const a=[[e,v]];while(opt(',')){if(pk()==='}')break;const x=expr();eat(':');a.push([x,expr()])}eat('}');return{k:'dict',a,ln:l}}
      if(pk()==='for'){const c=comp(e,'set',l);eat('}');return c}const a=[e];while(opt(',')){if(pk()==='}')break;a.push(expr())}eat('}');return{k:'set',a,ln:l}}}
    throw new PyErr(`Aquí falta una expresión (encontré «${NM[pk()]||t.v||pk()}»)`,l)}
  function str(raw,l){let f=false,r=false;if(raw[0]==='f'){f=true;raw=raw.slice(1)}else if(raw[0]==='r'){r=true;raw=raw.slice(1)}const q=/^('''|""")/.test(raw)?3:1;let s=raw.slice(q,-q);const un=s=>r?s:s.replace(/\\(.)/g,(_,c)=>({n:'\n',t:'\t'}[c]??c));if(!f)return{k:'c',v:un(s)};
    const parts=[];let i=0,b='';while(i<s.length){if(s[i]==='{'&&s[i+1]==='{'){b+='{';i+=2}else if(s[i]==='}'&&s[i+1]==='}'){b+='}';i+=2}else if(s[i]==='{'){let d=1,j=i+1;while(j<s.length&&d){if('{[('.includes(s[j]))d++;if('}])'.includes(s[j]))d--;j++}let x=s.slice(i+1,j-1),sp='';const m=/^(.*?):([^:\]]*)$/.exec(x);if(m){x=m[1];sp=m[2]}parts.push(un(b),{e:parse(x)[0].e,sp});b='';i=j}else b+=s[i++]}parts.push(un(b));return{k:'fstr',parts,ln:l}}
  const prog=[];while(pk()!=='EOF')prog.push(stmt());return prog}

const isI=x=>typeof x==='bigint'||typeof x==='boolean',I=x=>typeof x==='bigint'?x:BigInt(x),N=x=>Number(x);
const tn=v=>v===null?'NoneType':typeof v==='bigint'?'int':typeof v==='number'?'float':typeof v==='string'?'str':typeof v==='boolean'?'bool':Array.isArray(v)?'list':v instanceof Tup?'tuple':v instanceof PDict?'dict':v instanceof PSet?'set':v instanceof PRange?'range':'function';
function repr(v,top){switch(tn(v)){case'NoneType':return'None';case'bool':return v?'True':'False';case'int':return v.toString();case'float':return v===Infinity?'inf':v===-Infinity?'-inf':Number.isInteger(v)&&Math.abs(v)<1e16?v+'.0':String(+v.toPrecision(15));case'str':return top?v:"'"+v+"'";
  case'list':return'['+v.map(x=>repr(x)).join(', ')+']';case'tuple':return'('+v.a.map(x=>repr(x)).join(', ')+(v.a.length===1?',)':')');case'dict':return'{'+[...v.m.values()].map(([k,x])=>repr(k)+': '+repr(x)).join(', ')+'}';case'set':return v.m.size?'{'+[...v.m.values()].map(x=>repr(x)).join(', ')+'}':'set()';case'range':return`range(${v.a}, ${v.b})`}return'<función '+(v.name||'')+'>'}
const key=v=>{const t=tn(v);if(t==='list'||t==='dict'||t==='set')throw new PyErr(`TypeError: ${t} no puede ser clave`);return t==='str'?'s'+v:t==='tuple'?'t'+v.a.map(key).join('|'):t==='function'?v:'n'+N(v===null?NaN:v)};
const eq=(a,b)=>{const x=tn(a),y=tn(b);if(['int','float','bool'].includes(x)&&['int','float','bool'].includes(y))return isI(a)&&isI(b)?I(a)===I(b):N(a)===N(b);if(x!==y)return false;if(x==='list')return a.length===b.length&&a.every((v,i)=>eq(v,b[i]));if(x==='tuple')return eq(a.a,b.a);if(x==='dict')return a.m.size===b.m.size&&[...a.m].every(([k,v])=>b.m.has(k)&&eq(v[1],b.m.get(k)[1]));if(x==='set')return a.m.size===b.m.size&&[...a.m.keys()].every(k=>b.m.has(k));return a===b};
const lt=(a,b)=>{const x=tn(a),y=tn(b),num=['int','float','bool'];if(num.includes(x)&&num.includes(y))return isI(a)&&isI(b)?I(a)<I(b):N(a)<N(b);if(x==='str'&&y==='str')return a<b;if((x==='list'&&y==='list')||(x==='tuple'&&y==='tuple')){const p=a.a||a,q=b.a||b;for(let i=0;i<Math.min(p.length,q.length);i++)if(!eq(p[i],q[i]))return lt(p[i],q[i]);return p.length<q.length}throw new PyErr(`TypeError: no se puede comparar ${x} con ${y}`)};
const truth=v=>{switch(tn(v)){case'NoneType':return false;case'int':return v!==0n;case'float':return v!==0;case'str':return v!=='';case'bool':return v;case'list':return v.length>0;case'tuple':return v.a.length>0;case'dict':case'set':return v.m.size>0;case'range':return v.n>0}return true};
const iter=v=>{switch(tn(v)){case'list':return v;case'tuple':return v.a;case'str':return[...v];case'dict':return[...v.m.values()].map(x=>x[0]);case'set':return[...v.m.values()];case'range':return(function*(){for(let i=v.a;v.s>0?i<v.b:i>v.b;i+=v.s)yield BigInt(i)})()}throw new PyErr(`TypeError: ${tn(v)} no se puede recorrer`)};
const fdiv=(a,b)=>{const q=a/b;return a%b!==0n&&(a<0n)!==(b<0n)?q-1n:q},fmod=(a,b)=>{const r=a%b;return r!==0n&&(r<0n)!==(b<0n)?r+b:r};
function bin(op,a,b){const num=(isI(a)||typeof a==='number')&&(isI(b)||typeof b==='number');
  if(num){if(isI(a)&&isI(b)&&op!=='/'){const x=I(a),y=I(b);switch(op){case'+':return x+y;case'-':return x-y;case'*':return x*y;case'//':if(!y)throw new PyErr('ZeroDivisionError: división por cero');return fdiv(x,y);case'%':if(!y)throw new PyErr('ZeroDivisionError: módulo por cero');return fmod(x,y);case'**':if(y<0n)return N(x)**N(y);if(y>200000n)throw new PyErr('Ese exponente es demasiado grande para este simulador');return x**y;case'&':return x&y;case'|':return x|y;case'^':return x^y;case'<<':return x<<y;case'>>':return x>>y}}
    const x=N(a),y=N(b);switch(op){case'+':return x+y;case'-':return x-y;case'*':return x*y;case'/':if(!y)throw new PyErr('ZeroDivisionError: división por cero');return x/y;case'//':return Math.floor(x/y);case'%':return x-y*Math.floor(x/y);case'**':return x**y}}
  if(op==='+'){if(typeof a==='string'&&typeof b==='string')return a+b;if(Array.isArray(a)&&Array.isArray(b))return a.concat(b);if(a instanceof Tup&&b instanceof Tup)return new Tup(a.a.concat(b.a))}
  if(op==='*'){if(isI(a)&&!isI(b))[a,b]=[b,a];if(isI(b)){const n=Math.max(0,N(b));if(typeof a==='string')return a.repeat(n);if(Array.isArray(a)||a instanceof Tup){let o=[];const s=a.a||a;if(n*s.length>1e6)throw new PyErr('Lista demasiado grande');for(let i=0;i<n;i++)o.push(...s);return a.a?new Tup(o):o}}}
  if(op==='%'&&typeof a==='string'){const v=b instanceof Tup?b.a:[b];let i=0;return a.replace(/%(\.?\d*)([dsf])/g,(_,p,t)=>t==='f'?N(v[i++]).toFixed(p?+p.slice(1):6):repr(v[i++],true))}
  if(a instanceof PSet&&b instanceof PSet){const r=new PSet();if(op==='|'){for(const s of[a,b])for(const[k,v]of s.m)r.m.set(k,v);return r}if(op==='&'||op==='-'){for(const[k,v]of a.m)if(b.m.has(k)===(op==='&'))r.m.set(k,v);return r}}
  throw new PyErr(`TypeError: no se puede hacer ${tn(a)} ${op} ${tn(b)}`)}
const contains=(c,v)=>{if(c instanceof PDict||c instanceof PSet)return c.m.has(key(v));if(typeof c==='string')return c.includes(v);if(c instanceof PRange){const x=N(v);return Number.isInteger(x)&&(c.s>0?x>=c.a&&x<c.b:x<=c.a&&x>c.b)&&(x-c.a)%c.s===0}for(const x of iter(c))if(eq(x,v))return true;return false};
const mkset=a=>{const s=new PSet();for(const x of a)s.m.set(key(x),x);return s};
const toInt=v=>{if(isI(v))return I(v);if(typeof v==='number'){if(!isFinite(v))throw new PyErr('OverflowError: infinito no es entero');return BigInt(Math.trunc(v))}if(typeof v==='string'&&/^\s*[-+]?\d+\s*$/.test(v))return BigInt(v.trim());throw new PyErr('ValueError: int() no entiende ese valor')};
const cmpf=(a,b)=>lt(a,b)?-1:lt(b,a)?1:0;
function toPy(v){if(typeof v==='number')return Number.isInteger(v)?BigInt(v):v;if(Array.isArray(v))return v.map(toPy);return v}

function run(src,{maxSteps=2e6,trace=0,rng=Math.random,after=null}={}){
  let prog;try{prog=parse(src)}catch(e){if(e instanceof PyErr)return{out:'',err:e,snaps:[],steps:0,calls:0};throw e}let steps=0,out='',depth=0,calls=0;const snaps=[];const stack=[];let line=0;
  class Ret{constructor(v){this.v=v}}const BR={},CO={};
  const mods={math:{sqrt:x=>{if(N(x)<0)throw new PyErr('ValueError: raíz de un negativo');return Math.sqrt(N(x))},floor:x=>toInt(Math.floor(N(x))),ceil:x=>toInt(Math.ceil(N(x))),log:(x,b)=>b===undefined?Math.log(N(x)):Math.log(N(x))/Math.log(N(b)),log2:x=>Math.log2(N(x)),log10:x=>Math.log10(N(x)),exp:x=>Math.exp(N(x)),sin:x=>Math.sin(N(x)),cos:x=>Math.cos(N(x)),factorial:x=>{let r=1n;for(let i=2n;i<=x;i++)r*=i;return r},gcd:(a,b)=>{while(b)[a,b]=[b,a%b];return a<0n?-a:a},pi:Math.PI,e:Math.E,inf:Infinity},
    random:{random:()=>rng(),uniform:(a,b)=>N(a)+(N(b)-N(a))*rng(),randint:(a,b)=>BigInt(Math.floor(rng()*(N(b)-N(a)+1)))+I(a),randrange:(a,b)=>b===undefined?BigInt(Math.floor(rng()*N(a))):BigInt(Math.floor(rng()*N(b-a)))+a,choice:s=>{const a=[...iter(s)];if(!a.length)throw new PyErr('IndexError: elección en una secuencia vacía');return a[Math.floor(rng()*a.length)]},shuffle:a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return null},seed:()=>null}};
  const kwf=f=>{f.kw=true;return f};
  const B={print:kwf((a,k)=>{out+=a.map(x=>repr(x,true)).join(k.sep??' ')+(k.end??'\n');if(out.length>2e4)throw new PyErr('Demasiada salida por pantalla');return null}),len:v=>{const t=tn(v);if(t==='range')return BigInt(v.n);if(t==='dict'||t==='set')return BigInt(v.m.size);if(!['list','tuple','str'].includes(t))throw new PyErr(`TypeError: ${t} no tiene len()`);return BigInt((v.a||v).length)},
    range:(a,b,s)=>{for(const x of[a,b,s])if(x!==undefined&&!isI(x))throw new PyErr('TypeError: range() necesita enteros (usa // en vez de /)');return b===undefined?new PRange(0,N(a),1):new PRange(N(a),N(b),s===undefined?1:N(s))},
    int:v=>v===undefined?0n:toInt(v),float:v=>v==='inf'?Infinity:v==='-inf'?-Infinity:N(v),str:v=>repr(v,true),bool:v=>truth(v),abs:v=>v<0?-v:v,
    min:kwf((a,k)=>ext(a,k,-1)),max:kwf((a,k)=>ext(a,k,1)),sum:(v,s=0n)=>{for(const x of iter(v))s=bin('+',s,x);return s},sorted:kwf((a,k)=>srt([...iter(a[0])],k)),list:v=>v===undefined?[]:[...iter(v)],tuple:v=>new Tup(v===undefined?[]:[...iter(v)]),set:v=>mkset(v===undefined?[]:iter(v)),dict:v=>{const d=new PDict();if(v)for(const x of iter(v instanceof PDict?[...v.m.values()].map(x=>new Tup(x)):v)){const [k,y]=iter(x);d.m.set(key(k),[k,y])}return d},
    enumerate:(v,s=0n)=>[...iter(v)].map((x,i)=>new Tup([BigInt(i)+s,x])),zip:(...a)=>{const s=a.map(x=>[...iter(x)]);return Array.from({length:Math.min(...s.map(x=>x.length))},(_,i)=>new Tup(s.map(x=>x[i])))},reversed:v=>[...iter(v)].reverse(),all:v=>{for(const x of iter(v))if(!truth(x))return false;return true},any:v=>{for(const x of iter(v))if(truth(x))return true;return false},
    ord:c=>BigInt(c.codePointAt(0)),chr:n=>String.fromCodePoint(N(n)),round:(x,d)=>d===undefined?toInt(Math.round(N(x))):+N(x).toFixed(N(d)),pow:(a,b,m)=>{if(m===undefined)return bin('**',a,b);let r=1n;a=fmod(a,m);while(b>0n){if(b&1n)r=r*a%m;a=a*a%m;b>>=1n}return r%m},divmod:(a,b)=>new Tup([bin('//',a,b),bin('%',a,b)]),bin:n=>(n<0n?'-':'')+'0b'+(n<0n?-n:n).toString(2),map:(f,v)=>[...iter(v)].map(x=>call(f,[x],{})),filter:(f,v)=>[...iter(v)].filter(x=>truth(call(f,[x],{}))),type:v=>tn(v)};
  const ext=(a,k,s)=>{const v=a.length===1?[...iter(a[0])]:a;if(!v.length){if('default'in k)return k.default;throw new PyErr('ValueError: min()/max() de una lista vacía')}const f=k.key?x=>call(k.key,[x],{}):x=>x;let b=v[0],fb=f(b);for(const x of v.slice(1)){const fx=f(x);if(s>0?lt(fb,fx):lt(fx,fb)){b=x;fb=fx}}return b};
  const srt=(a,k)=>{const f=k.key?a.map(x=>[call(k.key,[x],{}),x]):a.map(x=>[x,x]);f.sort((x,y)=>cmpf(x[0],y[0])*(k.reverse?-1:1));return f.map(x=>x[1])};
  const G=new Map();for(const k in B){B[k].pyname=k}
  const look=(s,n,l)=>{for(let e=s;e;e=e.up)if(e.v.has(n))return e.v.get(n);if(n in B&&Object.hasOwn(B,n))return B[n];throw new PyErr(`NameError: «${n}» no está definido`,l)};
  const glob={v:G,up:null};
  const setv=(s,n,v)=>{if(s.g&&s.g.has(n)){glob.v.set(n,v);return}if(s.nl&&s.nl.has(n)){for(let e=s.up;e;e=e.up)if(e.v.has(n)){e.v.set(n,v);return}}s.v.set(n,v)};
  const at=(o,i)=>{const L=(o.a||o).length;let k=N(i);if(!isI(i))throw new PyErr(`TypeError: el índice debe ser entero, no ${tn(i)}`);if(k<0)k+=L;if(k<0||k>=L)throw new PyErr(`IndexError: índice ${i} fuera de rango (longitud ${L})`);return k};
  const get=(o,i)=>{if(o instanceof PDict){const r=o.m.get(key(i));if(!r)throw new PyErr(`KeyError: ${repr(i)}`);return r[1]}if(typeof o==='string')return o[at(o,i)];if(Array.isArray(o))return o[at(o,i)];if(o instanceof Tup)return o.a[at(o,i)];if(o instanceof PRange)return BigInt(o.a+N(i)*o.s);throw new PyErr(`TypeError: ${tn(o)} no se puede indexar`)};
  const slice=(o,p)=>{const s=typeof o==='string'?[...o]:o.a||o,n=s.length,st=p[2]==null?1:N(p[2]);const c=(v,d)=>{if(v==null)return d;v=N(v);if(v<0)v+=n;return st>0?Math.max(0,Math.min(n,v)):Math.max(-1,Math.min(n-1,v))};const a=c(p[0],st>0?0:n-1),b=c(p[1],st>0?n:-1);const r=[];for(let i=a;st>0?i<b:i>b;i+=st)r.push(s[i]);return typeof o==='string'?r.join(''):o.a?new Tup(r):r};
  const assign=(t,v,s)=>{if(t.k==='id')setv(s,t.v,v);else if(t.k==='idx'){const o=ev(t.o,s),i=ev(t.i,s);if(o instanceof PDict)o.m.set(key(i),[i,v]);else if(Array.isArray(o))o[at(o,i)]=v;else throw new PyErr(`TypeError: ${tn(o)} no admite asignación`,t.ln)}else if(t.k==='tuple'||t.k==='list'){const x=[...iter(v)];if(x.length!==t.a.length)throw new PyErr(`ValueError: esperaba ${t.a.length} valores y hay ${x.length}`,t.ln);t.a.forEach((u,i)=>assign(u,x[i],s))}else throw new PyErr('No se puede asignar ahí',t.ln)};
  const meth=(o,n,l)=>{const t=tn(o);const need=(m)=>{if(!m)throw new PyErr(`AttributeError: ${t} no tiene el método «${n}»`,l);return m};
    if(o&&o.__mod){if(!(n in o))throw new PyErr(`AttributeError: el módulo no tiene «${n}»`,l);return o[n]}
    if(t==='list')return need({append:x=>{o.push(x);return null},pop:i=>{if(!o.length)throw new PyErr('IndexError: pop de una lista vacía');return i===undefined?o.pop():o.splice(at(o,i),1)[0]},insert:(i,x)=>{o.splice(N(i),0,x);return null},extend:x=>{o.push(...iter(x));return null},remove:x=>{const i=o.findIndex(y=>eq(x,y));if(i<0)throw new PyErr('ValueError: no está en la lista');o.splice(i,1);return null},index:x=>{const i=o.findIndex(y=>eq(x,y));if(i<0)throw new PyErr('ValueError: no está en la lista');return BigInt(i)},count:x=>BigInt(o.filter(y=>eq(x,y)).length),reverse:()=>{o.reverse();return null},copy:()=>[...o],clear:()=>{o.length=0;return null},sort:kwf((a,k)=>{const r=srt([...o],k);o.splice(0,o.length,...r);return null})}[n]);
    if(t==='str')return need({join:a=>[...iter(a)].join(o),split:s=>s===undefined?o.trim().split(/\s+/).filter(Boolean):o.split(s),upper:()=>o.toUpperCase(),lower:()=>o.toLowerCase(),strip:()=>o.trim(),find:x=>BigInt(o.indexOf(x)),index:x=>BigInt(o.indexOf(x)),count:x=>BigInt(o.split(x).length-1),replace:(a,b)=>o.split(a).join(b),startswith:x=>o.startsWith(x),endswith:x=>o.endsWith(x),isdigit:()=>/^\d+$/.test(o),isalpha:()=>/^\p{L}+$/u.test(o)}[n]);
    if(t==='dict')return need({get:(k,d=null)=>o.m.has(key(k))?o.m.get(key(k))[1]:d,keys:()=>[...o.m.values()].map(x=>x[0]),values:()=>[...o.m.values()].map(x=>x[1]),items:()=>[...o.m.values()].map(x=>new Tup([...x])),pop:(k,d)=>{const r=o.m.get(key(k));if(!r){if(d!==undefined)return d;throw new PyErr('KeyError: '+repr(k))}o.m.delete(key(k));return r[1]},setdefault:(k,d=null)=>{if(!o.m.has(key(k)))o.m.set(key(k),[k,d]);return o.m.get(key(k))[1]}}[n]);
    if(t==='set')return need({add:x=>{o.m.set(key(x),x);return null},remove:x=>{o.m.delete(key(x));return null},discard:x=>{o.m.delete(key(x));return null},union:x=>bin('|',o,mkset(iter(x))),intersection:x=>bin('&',o,mkset(iter(x)))}[n]);
    throw new PyErr(`AttributeError: ${t} no tiene «${n}»`,l)};
  const mkfn=(name,ps,body,e,s)=>({name,ps,body,e,s,fn:true,defs:ps.map(p=>p.d?ev(p.d,s):undefined)});
  const call=(f,args,kw,l)=>{if(typeof f==='function'){try{const r=f.kw?f(args,kw):f(...args);return r===undefined?null:r}catch(e){if(e instanceof PyErr){e.line??=l;throw e}if(e instanceof RangeError)throw e;throw new PyErr('TypeError: argumentos incorrectos',l)}}
    if(!f||!f.fn)throw new PyErr(`TypeError: ${tn(f)} no es una función`,l);calls++;
    const v=new Map();if(args.length>f.ps.length)throw new PyErr(`TypeError: ${f.name}() recibe ${f.ps.length} argumentos y le has dado ${args.length}`,l);
    f.ps.forEach((p,i)=>{if(i<args.length)v.set(p.n,args[i]);else if(p.n in kw)v.set(p.n,kw[p.n]);else if(f.defs[i]!==undefined)v.set(p.n,f.defs[i]);else throw new PyErr(`TypeError: a ${f.name}() le falta el argumento «${p.n}»`,l)});
    const s={v,up:f.s};if(f.e)return ev(f.e,s);if(++depth>600)throw new PyErr('RecursionError: demasiadas llamadas apiladas. ¿Falta el caso base?',l);
    stack.push({name:f.name,s});const r=block(f.body,s);if(trace&&snaps.length<trace)snap(line,r instanceof Ret?r.v:null);stack.pop();depth--;return r instanceof Ret?r.v:null};
  const lim=v=>{const r=repr(v,false);return r.length>160?r.slice(0,157)+'…':r};
  const snap=(l,ret)=>{const fr=[{name:'programa',s:glob},...stack].map(f=>({name:f.name,vars:[...f.s.v].filter(([,v])=>!(v&&(v.fn||v.__mod))&&typeof v!=='function').map(([k,v])=>[k,lim(v)])}));snaps.push({ln:l,fr,out,ret:ret===undefined?null:lim(ret)})};
  const tick=l=>{line=l;if(++steps>maxSteps)throw new PyErr('Demasiados pasos. ¿Hay un bucle infinito?',l)};
  function block(b,s){for(const st of b){const r=ex(st,s);if(r)return r}}
  function ex(n,s){tick(n.ln);if(trace&&snaps.length<trace&&n.k!=='def'&&n.k!=='import')snap(n.ln);try{switch(n.k){
    case'ex':ev(n.e,s);return;case'asg':{const v=ev(n.v,s);n.ts.forEach(t=>assign(t,v,s));return}
    case'aug':{const v=ev(n.v,s),o=ev(n.t,s);if(n.op==='+'&&Array.isArray(o)&&Array.isArray(v))o.push(...v);else assign(n.t,bin(n.op,o,v),s);return}
    case'if':if(truth(ev(n.c,s)))return block(n.b,s);if(n.e)return block(n.e,s);return;
    case'while':while(truth(ev(n.c,s))){const r=block(n.b,s);if(r===BR)break;if(r instanceof Ret)return r;tick(n.ln);if(trace&&snaps.length<trace)snap(n.ln)}return;
    case'for':for(const x of iter(ev(n.it,s))){assign(n.t,x,s);const r=block(n.b,s);if(r===BR)break;if(r instanceof Ret)return r;tick(n.ln);if(trace&&snaps.length<trace)snap(n.ln)}return;
    case'def':setv(s,n.name,mkfn(n.name,n.ps,n.body,null,s));return;case'return':return new Ret(n.e?ev(n.e,s):null);
    case'break':return BR;case'continue':return CO;case'pass':return;case'global':s.g=new Set([...(s.g||[]),...n.a]);return;case'nonlocal':s.nl=new Set([...(s.nl||[]),...n.a]);return;
    case'import':{const m=mods[n.mod];if(!m)throw new PyErr(`Este simulador solo trae los módulos math y random, no «${n.mod}»`,n.ln);if(n.names)for(const k of n.names==='*'?Object.keys(m):n.names)setv(s,k,m[k]);else{setv(s,n.as||n.mod,Object.assign({__mod:true},m));for(const k of n.more||[]){if(!mods[k])throw new PyErr(`Este simulador solo trae los módulos math y random, no «${k}»`,n.ln);setv(s,k,Object.assign({__mod:true},mods[k]))}}return}
    case'assert':if(!truth(ev(n.e,s)))throw new PyErr('AssertionError',n.ln);return;
    case'del':{const o=ev(n.e.o,s),i=ev(n.e.i,s);if(o instanceof PDict)o.m.delete(key(i));else o.splice(at(o,i),1);return}
  }}catch(e){if(e instanceof PyErr)e.line??=n.ln;throw e}}
  // «continue» corta el bloque; el bucle lo ignora
  function comp(n,s){const res=[];const e={v:new Map(),up:s};const go=i=>{if(i===n.cl.length){res.push(n.val?[ev(n.e,e),ev(n.val,e)]:ev(n.e,e));return}const c=n.cl[i];for(const x of iter(ev(c.it,i?e:s))){tick(n.ln);assign(c.t,x,e);if(c.ifs.every(f=>truth(ev(f,e))))go(i+1)}};go(0);if(n.type==='set')return mkset(res);if(n.type==='dict'){const d=new PDict();res.forEach(([k,v])=>d.m.set(key(k),[k,v]));return d}return res}
  function ev(n,s){switch(n.k){case'c':return n.v;case'id':return look(s,n.v,n.ln);case'bin':return bin(n.op,ev(n.a,s),ev(n.b,s));
    case'cmp':{let a=ev(n.r[0],s);for(let i=0;i<n.ops.length;i++){const b=ev(n.r[i+1],s);let r;switch(n.ops[i]){case'==':r=eq(a,b);break;case'!=':r=!eq(a,b);break;case'<':r=lt(a,b);break;case'>':r=lt(b,a);break;case'<=':r=lt(a,b)||eq(a,b);break;case'>=':r=lt(b,a)||eq(a,b);break;case'in':r=contains(b,a);break;case'not in':r=!contains(b,a);break;case'is':r=eq(a,b);break;default:r=!eq(a,b)}if(!r)return false;a=b}return true}
    case'and':{const a=ev(n.a,s);return truth(a)?ev(n.b,s):a}case'or':{const a=ev(n.a,s);return truth(a)?a:ev(n.b,s)}case'not':return!truth(ev(n.a,s));case'neg':{const a=ev(n.a,s);return typeof a==='boolean'?-I(a):-a}case'inv':return~I(ev(n.a,s));
    case'call':{const f=ev(n.f,s);const a=n.args.map(x=>ev(x,s));const kw={};for(const[k,v]of n.kw)kw[k]=ev(v,s);return call(f,a,kw,n.ln)}
    case'idx':return get(ev(n.o,s),ev(n.i,s));case'slice':return slice(ev(n.o,s),n.p.map(x=>x?ev(x,s):null));case'attr':return meth(ev(n.o,s),n.n,n.ln);
    case'list':return n.a.map(x=>ev(x,s));case'tuple':return new Tup(n.a.map(x=>ev(x,s)));case'set':return mkset(n.a.map(x=>ev(x,s)));case'dict':{const d=new PDict();for(const[k,v]of n.a){const x=ev(k,s);d.m.set(key(x),[x,ev(v,s)])}return d}
    case'comp':return comp(n,s);case'tern':return truth(ev(n.c,s))?ev(n.a,s):ev(n.b,s);case'lambda':return mkfn('lambda',n.ps,null,n.e,s);
    case'fstr':return n.parts.map(p=>{if(typeof p==='string')return p;const v=ev(p.e,s);const m=/^(0?>?\d*)(?:\.(\d+))?([fd]?)$/.exec(p.sp||'');let r=m&&m[2]?N(v).toFixed(+m[2]):repr(v,true);if(m&&m[1])r=r.padStart(+m[1].replace('>',''),m[1][0]==='0'?'0':' ');return r}).join('')}
  throw new PyErr('Expresión no admitida',n.ln)}
  let err=null,val;try{block(prog,glob);if(after)val=after((src)=>ev(parse(src)[0].e,glob))}catch(e){if(e instanceof PyErr)err=e;else if(e instanceof RangeError)err=new PyErr('Recursión demasiado profunda para el simulador',line);else throw e}
  if(trace&&snaps.length&&!err)snap(null);return{out,err,snaps,steps,calls,val,glob}}
/** Pasa pruebas [[expresión, valorEsperado]] */
function test(src,tests,opt={}){const res=[];for(const [e,x] of tests){let got,err=null;const r=run(src,{maxSteps:opt.maxSteps||4e5,after:f=>{got=f(e);return got}});err=r.err;const want=typeof x==='string'&&x.startsWith('py:')?run('',{after:f=>f(x.slice(3))}).val:toPy(x);let ok=!err&&(typeof x==='function'?x(got):typeof got==='number'&&!Number.isInteger(got)?Math.abs(got-Number(want))<1e-6:eq(got,want));res.push({e,ok,got:err?null:repr(got),want:typeof x==='function'?'':repr(want),err})}return res}
return{run,test,parse,repr,toPy}})();
function hiPy(line){return esc(line).replace(/(#.*$)|(&quot;.*?&quot;|'[^']*')|\b(def|return|if|elif|else|while|for|in|not|and|or|True|False|None|break|continue|pass|import|from|lambda|is|PROCEDURE|VAR|BEGIN|END|FOR|TO|DO|WHILE|IF|THEN|ELSE|ELSIF|RETURN|BY|MOD|DIV)\b|\b(\d+(?:\.\d+)?)\b/g,(m,c,s,k,n)=>c?`<span class="cm">${c}</span>`:s?`<span class="st">${s}</span>`:k?`<span class="kw">${k}</span>`:`<span class="nu">${n}</span>`)}
function codeView(src){const L=src.replace(/\n$/,'').split('\n');const ds=L.map((l,i)=>h('div',{'data-l':i+1,html:hiPy(l)||' '}));const e=h('div.code',{tabIndex:0},ds);e.mark=n=>{ds.forEach((d,i)=>d.classList.toggle('now',i+1===n));const d=ds[n-1];if(d){const t=d.offsetTop-e.offsetTop;if(t<e.scrollTop||t>e.scrollTop+e.clientHeight-30)e.scrollTop=t-60}};return e}
/** Simulador: editor + ejecución paso a paso con pila de llamadas */
function pyLab({code,tests,call,height=220}={}){const orig=code.trim()+(call?'\n\n'+call:'');const ta=h('textarea',{value:orig,spellcheck:false,'aria-label':'Editor de código Python',autocapitalize:'off',style:{minHeight:Math.min(480,Math.max(height,orig.split('\n').length*22.4+26))+'px'},onkeydown(e){if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();this.setRangeText('    ',this.selectionStart,this.selectionEnd,'end')}if(e.key==='Enter'&&!e.ctrlKey){const s=this.value.slice(0,this.selectionStart).split('\n').pop();const ind=s.match(/^ */)[0]+(/:\s*$/.test(s)?'    ':'');e.preventDefault();this.setRangeText('\n'+ind,this.selectionStart,this.selectionEnd,'end')}if(e.key==='Enter'&&e.ctrlKey)exec()}});
  const view=h('div'),out=h('pre.out',{role:'status'},'Pulsa «Ejecutar» para ver la salida o «Paso a paso» para ver cada línea.');const ed=h('div.ed',ta);let mode='ed';
  const showErr=e=>{out.innerHTML='';out.append(h('span.bad',(e.line?`Línea ${e.line}: `:'')+e.message))};
  const exec=()=>{edit();const r=Py.run(ta.value,{});out.textContent=r.out||'(sin salida: usa print(...) para ver algo)';if(r.err){out.textContent=r.out;out.append(h('span.bad',(r.err.line?`Línea ${r.err.line}: `:'')+r.err.message))}else out.append(h('span',{style:{color:'var(--mute)'}},`\n${fmt(r.steps)} pasos, ${fmt(r.calls)} llamadas a función`))};
  const step=()=>{let r;try{r=Py.run(ta.value,{trace:1500,maxSteps:3e5})}catch(e){showErr(e);return}if(!r.snaps.length){if(r.err)showErr(r.err);return}
    const cv=codeView(ta.value),vs=h('div.vars');const pl=player(r.snaps.length,i=>{const s=r.snaps[i];cv.mark(s.ln);vs.replaceChildren(h('b','Pila de llamadas (la cima, arriba)'),...s.fr.slice().reverse().slice(0,9).map((f,k)=>h('div.frame'+(k?'':'.act'),h('b',f.name),...f.vars.map(([a,b])=>h('div',`${a} = ${b}`)),k===0&&s.ret!=null?h('div.ok','devuelve '+s.ret):null)),s.fr.length>9?h('span',`… y ${s.fr.length-9} más abajo`):null);out.textContent=s.out||' '},{ms:650});
    view.replaceChildren(h('div.row.top',{style:{alignItems:'stretch'}},h('div.grow',{style:{flexBasis:'340px',minWidth:0}},cv),vs),pl,r.err?h('p.bad',(r.err.line?`Línea ${r.err.line}: `:'')+r.err.message):null);ed.hidden=true;mode='st'};
  const edit=()=>{if(mode==='st'){view.replaceChildren();ed.hidden=false;mode='ed'}};
  const safe=f=>()=>{try{f()}catch(e){if(e instanceof PyErr)showErr(e);else throw e}};
  const chk=()=>{edit();const rs=Py.test(ta.value,tests);out.innerHTML='';rs.forEach(r=>out.append(h('div.'+(r.ok?'ok':'bad'),`${r.ok?'✓':'✗'} ${r.e} → ${r.err?(r.err.line?`línea ${r.err.line}: `:'')+r.err.message:r.got}${r.ok||r.err?'':'   (esperado '+r.want+')'}`)));el.onchecked&&el.onchecked(rs.every(r=>r.ok))};
  const el=h('div',ed,view,h('div.row',{style:{marginTop:'.6rem'}},btn('Ejecutar',safe(exec),'pri sm'),btn('Paso a paso',safe(step),'sm'),tests?btn('Comprobar solución',safe(chk),'red sm'):null,btn('Editar',edit,'sm'),btn('Restaurar',()=>{edit();ta.value=orig},'sm')),out);
  el.value=()=>ta.value;el.set=v=>{edit();ta.value=v};el.area=ta;return el}
