'use strict';
// ───────── utilidades de DOM, matemáticas y estado ─────────
const $=(s,r=document)=>r.querySelector(s);
function h(sel,props,...kids){
  const [tag,...cls]=sel.split('.');const e=document.createElement(tag||'div');if(cls.length)e.className=cls.join(' ');
  if(props!=null&&props!==false&&(typeof props!=='object'||props.nodeType||Array.isArray(props))){kids.unshift(props);props=null}
  for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;
    if(k==='html')e.innerHTML=v;else if(k==='style'&&typeof v==='object')Object.assign(e.style,v);
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&k!=='list'&&k!=='form')e[k]=v;else e.setAttribute(k,v===true?'':v)}
  add(e,kids);return e}
function add(e,kids){for(const k of[kids].flat(Infinity)){if(k==null||k===false)continue;Element.prototype.append.call(e,k.nodeType?k:document.createTextNode(k))}return e}
function S(tag,at={},...kids){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)if(k.startsWith('on'))e.addEventListener(k.slice(2),at[k]);else if(at[k]!=null)e.setAttribute(k,at[k]);return add(e,kids)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/** Mini TeX: ^{} _{} \frac{}{} \sqrt{} → HTML */
function M(s){let i=0;
  const grp=()=>{if(s[i]==='{'){i++;let o='';while(i<s.length&&s[i]!=='}')o+=one();i++;return o}return one()};
  const one=()=>{const c=s[i];
    if(s.startsWith('\\frac',i)){i+=5;const a=grp(),b=grp();return `<span class="frac"><span>${a}</span><span>${b}</span></span>`}
    if(s.startsWith('\\sqrt',i)){i+=5;return `<span style="white-space:nowrap">√<span class="sqrt">${grp()}</span></span>`}
    if(c==='^'){i++;return `<sup>${grp()}</sup>`}if(c==='_'){i++;return `<sub>${grp()}</sub>`}
    if(c==='{'){return grp()}
    i++;return c==='-'?'−':c==='*'||c==='·'?'\u2009·\u2009':esc(c)};
  let o='';while(i<s.length)o+=one();return `<span class="m">${o}</span>`}
/** Texto con $mates$, `código` y **negrita**; admite HTML */
function md(s){const keep=[];const k=x=>'\u0001'+(keep.push(x)-1)+'\u0002';
  s=String(s).replace(/`([^`]+)`/g,(_,c)=>k('<code>'+esc(c)+'</code>')).replace(/\$\$([^$]+)\$\$/g,(_,c)=>k('<span class="mb">'+M(c)+'</span>')).replace(/\$([^$]+)\$/g,(_,c)=>k(M(c)))
   .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[\s(«¿¡:])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/\[([^\]]+)\]\((#\/[^)]+)\)/g,'<a href="$2">$1</a>');
  return s.replace(/\u0001(\d+)\u0002/g,(_,n)=>keep[n])}
const T=(sel,s,props)=>h(sel,{...props,html:md(s)});
const fmt=(x,d=3)=>typeof x!=='number'?String(x):Number.isInteger(x)?x.toLocaleString('es-ES'):Number(x.toFixed(d)).toLocaleString('es-ES',{maximumFractionDigits:d});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// aleatoriedad con semilla
function RNG(seed){let a=(seed>>>0)||1;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  r.int=(a,b)=>a+Math.floor(r()*(b-a+1));r.pick=x=>x[Math.floor(r()*x.length)];r.shuffle=x=>{x=[...x];for(let i=x.length-1;i>0;i--){const j=r.int(0,i);[x[i],x[j]]=[x[j],x[i]]}return x};return r}
const newSeed=()=>Math.floor(Math.random()*900000)+100000;
// progreso guardado en este navegador
const DB_KEY='negocio-uclm-v1';
const store=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(DB_KEY))||{}}catch{}
  d=Object.assign({done:{},scores:{},exams:[],cards:{},dia:{},theme:null},d);
  return {d,save(){try{localStorage.setItem(DB_KEY,JSON.stringify(d))}catch{}},
   done(id,v=true){if(v)d.done[id]=1;else delete d.done[id];this.save()},
   score(gen,s){(d.scores[gen]=d.scores[gen]||[]).push(+s.toFixed(3));d.scores[gen]=d.scores[gen].slice(-5);this.save()}}})();
const cssCache={};const C=n=>cssCache[n]||(cssCache[n]=getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim());
const themeHooks=new Set();
function setTheme(t){document.documentElement.dataset.theme=t;for(const k in cssCache)delete cssCache[k];themeHooks.forEach(f=>f())}
// limpieza al cambiar de página
let cleanups=[];const onLeave=f=>cleanups.push(f);
function leave(){cleanups.forEach(f=>{try{f()}catch(e){console.error(e)}});cleanups=[];themeHooks.clear()}
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Bucle de animación que se detiene fuera de pantalla */
function loop(el,fn){let on=true,vis=true,last=0;const io=new IntersectionObserver(e=>vis=e[0].isIntersecting);io.observe(el);
  const f=t=>{if(!on)return;if(vis){fn(Math.min(.05,(t-last)/1000||0.016),t/1000)}last=t;requestAnimationFrame(f)};requestAnimationFrame(f);
  const stop=()=>{on=false;io.disconnect()};onLeave(stop);return stop}
// ───────── controles ─────────
const btn=(t,f,c='')=>h('button.btn'+(c?'.'+c.split(' ').join('.'):''),{type:'button',onclick:f},t);
function slider(label,min,max,val,on,step=1,f=fmt){if(typeof on==='number')[on,step]=[step,on];const o=h('output',f(val));const i=h('input',{type:'range',min,max,step,value:val,oninput(){o.textContent=f(+i.value);on(+i.value)}});i.setAttribute('value',val);i.value=val;const e=h('label.ctl',h('span',{html:md(label)}),i,o);e.set=v=>{i.value=v;o.textContent=f(v)};e.input=i;return e}
function select(label,opts,on,val){const s=h('select',{onchange(){on(s.value)}},opts.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return h('option',{value:v},t)}));if(val!=null)s.value=val;const e=h('label.ctl',label?h('span',label):null,s);e.input=s;return e}
function field(label,val,on,w='10rem'){const i=h('input',{type:'text',value:val,style:{width:w},autocapitalize:'off',autocomplete:'off',spellcheck:false,onchange(){on(i.value)},onkeydown(e){if(e.key==='Enter')on(i.value)}});const e=h('label.ctl',h('span',{html:md(label)}),i);e.input=i;return e}
function seg(opts,val,on){const bs=opts.map(([v,t])=>btn(t,()=>{set(v);on(v)},'sm'));const set=v=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',opts[i][0]===v));set(val);const e=h('div.row',bs);e.set=set;return e}
const stat=(label,v='0')=>{const b=h('b',v);const e=h('div.stat',b,h('span',label));e.set=x=>b.textContent=typeof x==='number'?fmt(x):x;return e};
const say=(t="")=>{const e=h("p.say",{role:"status"});e.set=(t,c="")=>{e.innerHTML=md(t);e.className="say "+c;return e};e.set(t);return e};
/** Lienzo nítido y adaptable: draw(ctx,w,h) */
function canvas(hh,draw,opts={}){const c=h('canvas',{style:{width:'100%',height:hh+'px',touchAction:opts.touch||'auto'}});if(opts.label){c.setAttribute('role','img');c.setAttribute('aria-label',opts.label)}
  const g=c.getContext('2d');let w=0;const paint=()=>{if(!w)return;const d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(hh*d)){c.width=Math.round(w*d);c.height=Math.round(hh*d)}g.setTransform(d,0,0,d,0,0);if(!opts.keep)g.clearRect(0,0,w,hh);g.font='13px Atkinson, sans-serif';draw(g,w,hh)};
  const ro=new ResizeObserver(()=>{w=c.clientWidth;paint()});ro.observe(c);onLeave(()=>ro.disconnect());themeHooks.add(paint);c.paint=paint;
  c.at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*(w/r.width),(e.clientY-r.top)*(hh/r.height)]};return c}
/** Gráfica de líneas con cursor. series:[{name,f|pts,color}] */
function plot(o){const pad=[14,16,30,52];let hx=null;let S0=o.series;
  const val=(s,x)=>{if(s.f)return s.f(x);let b=null,bd=1/0;for(const p of s.pts){const d=Math.abs(p[0]-x);if(d<bd){bd=d;b=p}}return b?b[1]:NaN};
  const c=canvas(o.h||260,(g,w,H)=>{const [x0,x1]=typeof o.x==='function'?o.x():o.x;let ymax=typeof o.y==='function'?o.y():o.y;let ymin=o.ymin||0;
    const X=x=>pad[3]+(x-x0)/(x1-x0)*(w-pad[3]-pad[1]),Y=y=>H-pad[2]-(y-ymin)/(ymax-ymin)*(H-pad[0]-pad[2]);
    g.lineWidth=1;g.strokeStyle=C('line');g.fillStyle=C('mute');g.textAlign='right';g.textBaseline='middle';
    for(let i=0;i<=4;i++){const v=ymin+(ymax-ymin)*i/4,y=Y(v);g.globalAlpha=.7;g.beginPath();g.moveTo(pad[3],y);g.lineTo(w-pad[1],y);g.stroke();g.globalAlpha=1;g.fillText(big(v),pad[3]-6,y)}
    g.textAlign='center';for(let i=0;i<=5;i++){const v=x0+(x1-x0)*i/5;g.fillText(big(v),X(v),H-pad[2]+13)}
    if(o.xl)g.fillText(o.xl,w/2,H-4);
    g.save();g.beginPath();g.rect(pad[3],0,w-pad[3]-pad[1]+1,H-pad[2]+1);g.clip();
    S0.forEach(s=>{g.strokeStyle=C(s.color);g.lineWidth=2;g.setLineDash(s.dash||[]);g.beginPath();let st=false;const P=s.pts||Array.from({length:201},(_,i)=>{const x=x0+(x1-x0)*i/200;return[x,s.f(x)]});for(const [x,y] of P){if(!isFinite(y)){st=false;continue}st?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y));st=true}g.stroke();g.setLineDash([])});
    if(o.marks)for(const m of o.marks()){g.strokeStyle=C(m.color||'red');g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();if(m.x!=null){g.moveTo(X(m.x),0);g.lineTo(X(m.x),H)}else{g.moveTo(0,Y(m.y));g.lineTo(w,Y(m.y))}g.stroke();g.setLineDash([])}
    if(hx!=null&&hx>=pad[3]&&hx<=w-pad[1]){g.strokeStyle=C('mute');g.lineWidth=1;g.beginPath();g.moveTo(hx,0);g.lineTo(hx,H);g.stroke()}
    g.restore();c.inv=px=>x0+(px-pad[3])/(w-pad[3]-pad[1])*(x1-x0)},{label:o.label||'Gráfica'});
  const leg=h('div.row',{style:{fontSize:'.9rem',gap:'.2rem 1rem',minHeight:'1.6rem'}});
  const legend=()=>{leg.replaceChildren(...S0.map(s=>h('span',h('i',{style:{display:'inline-block',width:'1rem',height:'3px',background:`var(--${s.color})`,verticalAlign:'middle',marginRight:'.35rem'}}),h('span',{html:md(s.name)}),hx!=null&&c.inv?h('b',' '+big(val(s,o.int?Math.round(c.inv(hx)):c.inv(hx)))):null)),hx!=null&&c.inv?h('span',{style:{color:'var(--mute)'}},(o.xl||'x')+' = '+big(o.int?Math.round(c.inv(hx)):c.inv(hx))):'')};
  c.addEventListener('pointermove',e=>{hx=c.at(e)[0];c.paint();legend()});c.addEventListener('pointerleave',()=>{hx=null;c.paint();legend()});legend();
  const el=h('div',leg,c);el.paint=()=>{c.paint();legend()};el.series=s=>{S0=s;el.paint()};return el}
const big=v=>{const a=Math.abs(v);if(!isFinite(v))return '∞';if(a>=1e15)return v.toExponential(1).replace('e+','e');if(a>=1e9)return fmt(v/1e9,1)+' mM';if(a>=1e6)return fmt(v/1e6,1)+' M';if(a>=1e4)return fmt(v/1e3,1)+' k';return fmt(v,a<1?3:a<100?2:0)};
/** Reproductor de fotogramas */
function player(n,render,{ms=900,start=0}={}){let i=start,t=null,N=n;const o=h('output');const r=h('input',{type:'range',min:0,max:N-1,value:start,'aria-label':'Paso',oninput(){stop();go(+r.value)}});
  const pb=btn('▶ Reproducir',()=>t?stop():play(),'sm pri');
  const go=k=>{i=Math.max(0,Math.min(N-1,k));r.value=i;o.textContent=`${i+1}/${N}`;render(i)};
  const stop=()=>{clearInterval(t);t=null;pb.textContent='▶ Reproducir'};
  const play=()=>{if(i>=N-1)go(0);pb.textContent='⏸ Pausa';t=setInterval(()=>{if(i>=N-1)return stop();go(i+1)},el.ms)};
  const el=h('div.player',pb,btn('◀',()=>{stop();go(i-1)},'sm'),btn('▶|',()=>{stop();go(i+1)},'sm'),r,o);
  el.children[1].setAttribute('aria-label','Paso anterior');el.children[2].setAttribute('aria-label','Paso siguiente');
  el.ms=ms;el.reset=(m,k=0)=>{stop();N=m;r.max=N-1;go(k)};el.go=go;el.stop=stop;el.play=play;onLeave(stop);queueMicrotask(()=>go(i));return el}
/** Fila de celdas: items [{t,c}] */
const cells=(arr,cls=()=>'' )=>h('div.cells',Array.from(arr,(x,i)=>h('span'+(cls(i,x)?'.'+cls(i,x):''),x===' '?'␣':x==null?'':String(x))));
function grid(o){ // tabla de solo lectura {cols,rows,get,cls,corner}
  return h('div.scroll',h('table.g',h('tr',h('th',o.corner||''),o.cols.map(c=>h('th',c))),o.rows.map((r,i)=>h('tr',h('th',r),o.cols.map((_,j)=>{const v=o.get(i,j);const c=o.cls?o.cls(i,j):'';return h('td'+(c?'.'+c:''),v==null?'':v)})))))}
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,'').replace(/,(?=\d{1,}$)/,'.').replace(/^\+/,'');
const same=(a,b,tol)=>{if(typeof b==='number'){const x=parseFloat(norm(a).replace('∞','Infinity').replace(/^inf$/,'Infinity'));if(b===Infinity)return x===Infinity;return Math.abs(x-b)<=(tol!=null?tol:Number.isInteger(b)?0:Math.max(.006,Math.abs(b)*.006))}return norm(a)===norm(b)};
/** Tabla rellenable. o:{cols,rows,ans[i][j],given(i,j),deps,live,wide,explain} */
function fillTable(o){const R=o.rows.length,K=o.cols.length,ins={};const tds=[];let bad=0;const note=o.live?say('Rellena las celdas blancas. Pulsa una para ver de qué casillas depende.'):null;
  const isGiven=(i,j)=>o.ans[i][j]==null||(o.given&&o.given(i,j));
  const mark=(i,j,on)=>{if(!o.deps||!o.live)return;for(const [a,b] of o.deps(i,j)||[])tds[a]?.[b]?.classList.toggle('dep',on)};
  const check=(i,j)=>{const inp=ins[i+','+j],td=tds[i][j];if(inp.value.trim()===''){td.classList.remove('good','fail');return false}const ok=same(inp.value,o.ans[i][j],o.tol);td.classList.toggle('good',ok);td.classList.toggle('fail',!ok);return ok};
  const tab=h('table.g',h('tr',h('th',o.corner||''),o.cols.map(c=>h('th',c))),o.rows.map((r,i)=>{tds[i]=[];return h('tr',h('th',r),o.cols.map((c,j)=>{const g=isGiven(i,j);const td=h('td'+(g?'.off':o.wide?'.w':''));tds[i][j]=td;
    if(g)td.textContent=o.ans[i][j]==null?'':o.ans[i][j]===Infinity?'∞':o.ans[i][j];
    else{const inp=h('input',{type:'text',autocomplete:'off',inputMode:typeof o.ans[i][j]==='number'&&o.ans[i][j]!==Infinity&&o.ans[i][j]>=0?'decimal':'text','aria-label':`Fila ${r}, columna ${c}`,
      onfocus(){mark(i,j,true);if(note&&o.explain)note.set(o.explain(i,j,false))},onblur(){mark(i,j,false)},
      onchange(){if(o.live){const ok=check(i,j);if(!ok)bad++;note.set(ok?(o.explain?o.explain(i,j,true):'Correcto.'):'No es ese valor. '+(o.explain?o.explain(i,j,true):''),ok?'ok':'bad');if(Object.keys(ins).every(k=>{const [a,b]=k.split(',').map(Number);return same(ins[k].value,o.ans[a][b],o.tol)})){note.set(`**Tabla completa** con ${bad} ${bad===1?'fallo':'fallos'}.`,'ok');o.onwin&&o.onwin(bad)}}},
      onkeydown(e){const mv={ArrowUp:[-1,0],ArrowDown:[1,0],Enter:[0,1]}[e.key];if(!mv)return;e.preventDefault();let a=i+mv[0],b=j+mv[1];if(e.key==='Enter'){while(a<R&&!ins[a+','+b]){b++;if(b>=K){b=0;a++}}}if(ins[a+','+b])ins[a+','+b].focus();else inp.blur()}});ins[i+','+j]=inp;td.append(inp)}return td}))}));
  const el=h('div',h('div.scroll',tab),note);
  el.grade=()=>{let ok=0,n=0;for(const k in ins){const [i,j]=k.split(',').map(Number);n++;if(check(i,j))ok++;else{tds[i][j].classList.add('fail')}ins[k].disabled=true}return n?ok/n:1};
  el.reveal=()=>{for(const k in ins){const [i,j]=k.split(',').map(Number);if(!same(ins[k].value,o.ans[i][j],o.tol)&&!tds[i][j].querySelector('small'))tds[i][j].append(h('small',o.ans[i][j]===Infinity?'∞':fmtRaw(o.ans[i][j])))}};
  el.fill=()=>{for(const k in ins){const [i,j]=k.split(',').map(Number);ins[k].value=o.ans[i][j]===Infinity?'inf':o.ans[i][j];check(i,j)}};return el}
const fmtRaw=v=>typeof v==='number'?Number.isInteger(v)?String(v):String(+v.toFixed(4)):v;
/** Test de opción múltiple con explicación inmediata */
function quiz(items){return h('div',items.map((it,n)=>{const order=RNG(n*7+it.q.length).shuffle(it.o.map((_,i)=>i));const why=h('p.say');let tried=false;
  const bs=order.map(i=>h('button.opt',{type:'button',html:md(it.o[i]),onclick(){if(tried)return;tried=true;const ok=i===it.a;bs.forEach((b,k)=>{if(order[k]===it.a)b.classList.add('good')});if(!ok)this.classList.add('fail');why.className='say '+(ok?'ok':'bad');why.innerHTML=md((ok?'**Correcto.** ':'**No.** ')+(it.w||''))}}));
  return h('div.q',T('p',`${n+1}. ${it.q}`),bs,why)}))}
