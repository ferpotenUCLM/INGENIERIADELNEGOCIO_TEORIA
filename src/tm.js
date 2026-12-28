'use strict';
// ───────── Bizagi Modeler: de abrir el programa a simular un hospital ─────────
/** Pantalla dibujada con zonas que se explican al pulsarlas. zonas: [id, texto, área CSS, explicación] */
function pantalla(cls,zonas,ini){const info=say(ini||'Pulsa cualquier zona de la ventana.');const vis=new Set();const el=h('div.pant.'+cls,zonas.map(([id,t,area,w])=>{const b=h('button.pz',{type:'button',style:{gridArea:area},onclick(){el.querySelectorAll('.pz').forEach(x=>x.classList.toggle('on',x===b));vis.add(id);info.set(`**${String(t).split('\n')[0]}.** ${w}${vis.size===zonas.length?' *(Has visto toda la ventana.)*':''}`,vis.size===zonas.length?'ok':'')}},String(t).split('\n').map((x,i)=>i?h('small',x):h('b',x)));return b}));return h('div',h('div.scroll',el),info)}
/** Lista de pasos «hazlo tú en tu ordenador» con casillas que se guardan */
function pasos(clave,L){const d=store.d.pasos=store.d.pasos||{},m=d[clave]=d[clave]||{};const bar=h('i'),n=h('span');const pinta=()=>{const k=L.filter((_,i)=>m[i]).length;bar.style.width=100*k/L.length+'%';n.textContent=`${k} de ${L.length} pasos`};
  const ol=h('ol.pasos',L.map((x,i)=>{const[t,w,f]=Array.isArray(x)?x:[x];const c=h('input',{type:'checkbox',checked:!!m[i],onchange(){m[i]=c.checked;store.save();pinta();li.classList.toggle('hecho',c.checked)}});const li=h('li'+(m[i]?'.hecho':''),h('label',c,h('span',{html:md(t)})),w?h('div.nota',{html:md(w)}):null,f?foto(f[0],f[1]):null);return li}));pinta();return h('div',h('div.row',h('div.bar.grow',bar),n),ol)}
// ───────── simulador con los cuatro niveles de Bizagi ─────────
const SIMP={emerg:{n:'Emergencias de un hospital (ejercicio de clase)',
 bp:`p pool 0 4.6 Atender emergencia
l1 carril 0 1.2 Central de llamadas
l2 carril 1.2 1.2 Enfermería
l3 carril 2.4 2.2 Traslados
s inicio 0 0.1 Llamada recibida
r tarea:usuario 1.1 0.1 Recibir aviso
t tarea:usuario 2.2 1.3 Clasificar urgencia
x xor 3.3 1.3 ¿Color?
n and 4.4 1.3
g tarea:usuario 5.5 1.3 Gestionar ingreso
c tarea:manual 5.5 2.5 Recoger paciente
j and 6.7 1.3
u tarea:usuario 7.7 0.1 Autorizar ingreso
f1 fin 8.9 0.1 Paciente ingresado
b tarea:manual 7.7 2.5 Ir en ambulancia básica
f2 fin 8.9 2.5 Atendido en casa (amarillo)
v tarea:manual 5.5 3.5 Ir en vehículo rápido
f3 fin 6.7 3.5 Atendido en casa (verde)
s -> r
r -> t
t -> x
x -> n : Rojo
x -> b : Amarillo {y:4.55}
x -> v : Verde
n -> g
n -> c
g -> j
c -> j
j -> u {v}
u -> f1
b -> f2
v -> f3`,
 mal:s=>s.replace('j and 6.7 1.3','j xor 6.7 1.3'),
 lam:5,N:1000,T:10080,prob:{'x>v':20,'x>b':30,'x>n':50},dur:{r:4,t:5,g:11,c:20,v:7,b:10,u:4},
 res:{r:['Operador'],t:['Enfermera'],g:['Enfermera'],c:['Ambulancia equipada'],b:['Ambulancia básica'],v:['Vehículo rápido'],u:['Recepcionista']},
 cap:{Operador:2,Enfermera:2,'Ambulancia equipada':4,'Ambulancia básica':2,'Vehículo rápido':2,Recepcionista:2},
 cf:{Operador:3,Enfermera:5,'Ambulancia equipada':30,'Ambulancia básica':25,'Vehículo rápido':18,Recepcionista:3},ch:{Operador:0,Enfermera:0,'Ambulancia equipada':.4,'Ambulancia básica':.3,'Vehículo rápido':.22,Recepcionista:0},ca:{r:2,t:1,g:1,c:0,v:0,b:0,u:1},
 turnos:['Mañana (6 a 14)','Tarde (14 a 22)','Noche (22 a 6)'],
 A:{Operador:[2,2,1],Enfermera:[3,3,3],'Ambulancia equipada':[4,4,4],'Ambulancia básica':[2,1,2],'Vehículo rápido':[2,1,1],Recepcionista:[1,2,1]},
 B:{Operador:[2,2,1],Enfermera:[2,2,2],'Ambulancia equipada':[2,2,2],'Ambulancia básica':[2,2,2],'Vehículo rápido':[2,2,2],Recepcionista:[1,1,1]}},
matri:{n:'Ventanilla de matrícula (ejercicio nuevo)',
 bp:`p pool 0 3.4 Matricular alumno
l1 carril 0 1.1 Información
l2 carril 1.1 1.2 Secretaría
l3 carril 2.3 1.1 Caja
s inicio 0 0.05 Alumno llega
a tarea:usuario 1.1 0.05 Dar turno
b tarea:usuario 2.2 1.15 Revisar papeles
x xor 3.3 1.15 ¿Completos?
c tarea:usuario 4.4 1.15 Grabar matrícula
d tarea:usuario 5.5 2.3 Cobrar tasas
f fin 6.6 2.3 Matriculado
z fin 4.4 0.05 Debe volver
s -> a
a -> b
b -> x
x -> c : Sí
x -> z : No
c -> d
d -> f`,
 lam:6,N:500,T:2400,prob:{'x>c':80,'x>z':20},dur:{a:1,b:5,c:8,d:3},
 res:{a:['Conserje'],b:['Administrativo'],c:['Administrativo'],d:['Cajero']},cap:{Conserje:1,Administrativo:2,Cajero:1},cf:{Conserje:0,Administrativo:0,Cajero:0},ch:{Conserje:12,Administrativo:16,Cajero:14},ca:{a:0,b:0,c:.5,d:0},
 turnos:['Mañana (6 a 14)','Tarde (14 a 22)','Noche (22 a 6)'],A:{Conserje:[1,1,1],Administrativo:[3,2,2],Cajero:[1,1,1]},B:{Conserje:[1,1,1],Administrativo:[2,2,2],Cajero:[2,1,1]}}};
/** Simulación por sucesos: niv 1 a 4. Devuelve lo mismo que enseña Bizagi */
function simBiz(c,niv,o={}){const M=bpParse(o.bp||c.bp),r=RNG(o.seed||7);const out={},inn={},by=M.by;M.nodes.forEach(n=>{out[n.id]=[];inn[n.id]=0});M.flows.forEach(f=>{if(f.t==='seq'){out[f.a].push(f.b);inn[f.b]++}});
  const H=[];let sq=0;const less=(a,b)=>a.t<b.t||a.t===b.t&&a.q<b.q;const push=e=>{e.q=sq++;let i=H.push(e)-1;while(i){const p=(i-1)>>1;if(less(H[p],H[i]))break;[H[p],H[i]]=[H[i],H[p]];i=p}};const pop=()=>{const a=H[0],b=H.pop();if(H.length){H[0]=b;let i=0;for(;;){let k=2*i+1;if(k>=H.length)break;if(k+1<H.length&&less(H[k+1],H[k]))k++;if(less(H[i],H[k]))break;[H[i],H[k]]=[H[k],H[i]];i=k}}return a};
  const st={};M.nodes.forEach(n=>st[n.id]={ini:0,fin:0,x:[],w:[]});const P=[],cf={},uso={},hrs={};const cap=o.cap||c.cap;const nc=(R,t)=>{const v=cap[R];return Array.isArray(v)?v[t<480?0:t<960?1:2]:v};const roles=Object.keys(c.cap);roles.forEach(R=>{cf[R]=0;uso[R]=0;hrs[R]=0});
  let W=[];const T=niv===1?1e12:c.T;const libre=(R,t)=>nc(R,t%1440)-uso[R];const dur=id=>niv===1?0:c.dur[id]||0;
  const empieza=(k,t)=>{const n=k.n;(niv>2?c.res[n]||[]:[]).forEach(R=>{uso[R]++;cf[R]++});push({t:t+dur(n),k:'sale',c:k.c,n,en:k.t,w:t-k.t})};const cola=t=>{if(!W.length)return;const no=[];for(const k of W){if((c.res[k.n]||[]).every(R=>libre(R,t)>0))empieza(k,t);else no.push(k)}W=no};
  const va=(id,k,t)=>{const n=by[id];if(n.t==='xor'){st[id].ini++;st[id].fin++;const L=out[id];if(L.length===1)return va(L[0],k,t);const p=L.map(b=>(o.prob||c.prob)[id+'>'+b]||0),s=p.reduce((a,b)=>a+b,0)||1;let q=r()*s,i=0;while(i<L.length-1&&q>=p[i])q-=p[i++];return va(L[i],k,t)}
    if(n.t==='and'){if(inn[id]>1){k.j[id]=(k.j[id]||0)+1;if(k.j[id]<inn[id])return;k.j[id]=0;k.v-=inn[id]-1}st[id].ini++;st[id].fin++;k.v+=out[id].length-1;return out[id].forEach(b=>va(b,k,t))}
    if(n.t==='fin'){st[id].ini++;st[id].fin++;if(!--k.v)P.push(t-k.t);return}
    st[id].ini++;const e={n:id,c:k,t};if(niv<3||!(c.res[id]||[]).length)return empieza(e,t);if(!W.length&&c.res[id].every(R=>libre(R,t)>0))empieza(e,t);else{W.push(e);cola(t)}};
  let n=0;push({t:0,k:'llega'});if(Object.values(cap).some(Array.isArray))for(let t=480;t<T;t+=480)push({t,k:'turno'});let t=0;const S0=M.nodes.find(n=>n.t==='inicio').id;
  while(H.length){const e=pop();if(e.t>T)break;t=e.t;if(e.k==='llega'){n++;st[S0].ini++;st[S0].fin++;const k={t,v:1,j:{}};va(out[S0][0],k,t);if(niv>1?t+c.lam<=T:n<(o.N||c.N))push({t:t+(niv>1?c.lam:0),k:'llega'})}else if(e.k==='turno')cola(t);else{const s=st[e.n];s.fin++;s.x.push(t-e.en);s.w.push(e.w);if(niv>2)(c.res[e.n]||[]).forEach(R=>{uso[R]--;hrs[R]+=dur(e.n)});out[e.n].forEach((b,i)=>{if(i)e.c.v++;va(b,e.c,t)});if(niv>2)cola(t)}}
  const ag=a=>{if(!a.length)return{min:0,max:0,med:0,tot:0,sd:0};let mn=1/0,mx=0,s=0;for(const v of a){if(v<mn)mn=v;if(v>mx)mx=v;s+=v}const m=s/a.length;return{min:mn,max:mx,med:m,tot:s,sd:Math.sqrt(a.reduce((q,v)=>q+(v-m)**2,0)/a.length)}};
  const hor=niv===1?1:c.T;const capT=R=>{const v=cap[R];return Array.isArray(v)?v.reduce((a,b)=>a+b,0)/3*hor:v*hor};
  return{M,llegan:n,fin:P.length,proc:ag(P),act:M.nodes.filter(isAct).map(a=>({id:a.id,n:a.label,ini:st[a.id].ini,fin:st[a.id].fin,x:ag(st[a.id].x),w:ag(st[a.id].w),ct:st[a.id].fin*(c.ca[a.id]||0)})),fines:M.nodes.filter(a=>a.t==='fin').map(a=>({n:a.label,k:st[a.id].fin})),rec:roles.map(R=>({n:R,u:hrs[R]/capT(R),f:cf[R]*c.cf[R],h:hrs[R]/60*c.ch[R]}))}}
const mT=v=>{if(v<.005)return'0';const d=Math.floor(v/1440),q=Math.floor(v%1440/60),m=Math.floor(v%60),s=Math.round((v%1)*60);return[d&&d+' d',q&&q+' h',m&&m+' min',!d&&!q&&s&&s+' s'].filter(Boolean).join(' ')||'0'};
const tablaN=(cab,filas)=>h('div.scroll',h('table.t.tnum',h('tr',cab.map(x=>h('th',x))),filas.map(f=>h('tr'+(f.cls?'.'+f.cls:''),f.map(x=>h('td',x))))));
function numIn(v,on,o={}){const i=h('input',{type:'number',min:0,step:o.step||1,value:v,style:{width:o.w||'5rem'},'aria-label':o.l||'valor',onchange(){const x=Math.max(0,+i.value||0);i.value=x;on(x)}});return i}
/** Vista de simulación: niveles 1 a 4 y comparación de escenarios */
function vistaSim(k0='emerg',o={}){const host=h('div');let k=k0;const monta=()=>{const c=JSON.parse(JSON.stringify(SIMP[k]));c.mal=SIMP[k].mal;let niv=o.niv||1,roto=!!c.mal&&!o.ok;const ent=h('div'),res=h('div'),dib=h('div');const nom=id=>bpParse(c.bp).by[id].label;const src=()=>roto?c.mal(c.bp):c.bp;
   const pinta=()=>dib.replaceChildren(bpView(src()));
   const entradas=()=>{const L=[];if(c.mal&&niv===1)L.push(h('div.row',h('span','Rombo que junta las dos ramas rojas:'),seg([[true,'✕ (como en el fichero)'],[false,'+ (corregido)']],roto,v=>{roto=v;pinta();res.replaceChildren()})));
     L.push(h('div.row',h('b','Probabilidades (%)'),Object.keys(c.prob).map(p=>h('label',nomF(p)+' ',numIn(c.prob[p],v=>c.prob[p]=v,{w:'4.5rem',l:'Probabilidad '+nomF(p)})))));
     if(niv===1)L.push(h('div.row',h('label',h('b','Número máximo de llegadas '),numIn(c.N,v=>c.N=Math.min(20000,v),{w:'6rem'}))));else L.push(h('div.row',h('label',h('b','Intervalo entre llegadas (min) '),numIn(c.lam,v=>c.lam=Math.max(.5,v),{step:.5})),h('span',`Duración: ${mT(c.T)}`)));
     if(niv===2)L.push(tablaN(['Actividad','Tiempo de proceso (min)'],Object.keys(c.dur).map(a=>[nom(a),numIn(c.dur[a],v=>c.dur[a]=v,{l:'Tiempo de '+nom(a)})])));
     if(niv===3){L.push(tablaN(['Recurso','Lo usa','Cantidad','Coste fijo','Coste por hora'],Object.keys(c.cap).map(R=>[R,Object.keys(c.res).filter(a=>c.res[a].includes(R)).map(nom).join(', '),numIn(c.cap[R],v=>c.cap[R]=Math.max(1,v),{l:'Cantidad de '+R}),fmt(c.cf[R])+' €',fmt(c.ch[R])+' €'])))}
     if(niv===4)L.push(turnosT(c.A));if(niv===5)L.push(h('h4','Escenario A: el actual'),turnosT(c.A),h('h4','Escenario B: el que quieres probar'),turnosT(c.B));
     L.push(h('div.row',btn('▶ Ejecutar',corre,'pri')));ent.replaceChildren(...L)};
   const nomF=p=>{const f=bpParse(c.bp).flows.find(f=>f.a+'>'+f.b===p);return f.label};const turnosT=X=>tablaN(['Recurso',...c.turnos],Object.keys(X).map(R=>[R,...X[R].map((v,i)=>numIn(v,q=>X[R][i]=q,{l:R+', '+c.turnos[i],w:'4.5rem'}))]));
   const tabP=(R,n)=>tablaN(n===1?['Elemento','Instancias']:n===2?['Elemento','Instancias','Mínimo','Máximo','Medio','Total']:['Elemento','Instancias','Medio','Máximo','Espera media','Espera máxima','Coste fijo'],[Object.assign(n===1?['Proceso completo',R.fin]:n===2?['Proceso completo',R.fin,mT(R.proc.min),mT(R.proc.max),mT(R.proc.med),mT(R.proc.tot)]:['Proceso completo',R.fin,mT(R.proc.med),mT(R.proc.max),'','',fmt(R.act.reduce((a,x)=>a+x.ct,0),0)+' €'],{cls:'tot'}),...R.act.map(a=>n===1?[a.n,a.fin]:n===2?[a.n,a.fin,mT(a.x.min),mT(a.x.max),mT(a.x.med),mT(a.x.tot)]:[a.n,a.fin,mT(a.x.med),mT(a.x.max),mT(a.w.med),mT(a.w.max),fmt(a.ct,0)+' €']),...R.fines.map(f=>[ '● '+f.n,f.k])]);
   const barra=u=>h('div.row',{style:{gap:'.5rem',flexWrap:'nowrap'}},h('div.bar',{style:{width:'110px'}},h('i',{style:{width:Math.min(100,u*100)+'%',background:u>.9?'var(--red)':u>.75?'var(--gold)':'var(--green)'}})),fmt(100*u,1)+' %');
   const tabR=R=>tablaN(['Recurso','Utilización','Coste fijo','Coste por horas','Total'],R.rec.map(x=>[x.n,barra(x.u),fmt(x.f,0)+' €',fmt(x.h,0)+' €',fmt(x.f+x.h,0)+' €']));
   const corre=()=>{if(niv===5){const mk=X=>{const rs=range(0,o.rep||10).map(i=>simBiz({...c},4,{cap:X,bp:src(),seed:11+i}));const m=f=>rs.reduce((a,r)=>a+f(r),0)/rs.length;return{fin:m(r=>r.fin),med:m(r=>r.proc.med),max:m(r=>r.proc.max),cost:m(r=>r.rec.reduce((a,x)=>a+x.f+x.h,0)+r.act.reduce((a,x)=>a+x.ct,0)),u:Object.fromEntries(rs[0].rec.map((x,i)=>[x.n,m(r=>r.rec[i].u)])),w:rs[0].act.map((a,i)=>[a.n,m(r=>r.act[i].w.med)])}};const a=mk(c.A),b=mk(c.B);const F=(n,x,y,f,peor)=>{const d=Math.abs(x-y)>.005*Math.max(1,Math.abs(x));return Object.assign([n,f(x),h('span',{style:{color:d?(peor(y,x)?'var(--red)':'var(--green)'):'',fontWeight:d?700:400}},f(y))],{})};
      const mas=(y,x)=>y>x,men=(y,x)=>y<x;res.replaceChildren(h('h4','Comparación de escenarios'),h('p',`Media de ${o.rep||10} réplicas. En rojo, lo que empeora en B. En verde, lo que mejora.`),tablaN(['Medida','A','B'],[F('Casos terminados',a.fin,b.fin,v=>fmt(v,0),men),F('Tiempo medio',a.med,b.med,mT,mas),F('Tiempo máximo',a.max,b.max,mT,mas),F('Coste total',a.cost,b.cost,v=>fmt(v,0)+' €',mas),...Object.keys(a.u).map(R=>F('Utilización: '+R,a.u[R]*100,b.u[R]*100,v=>fmt(v,1)+' %',mas)),...a.w.map(([n,v],i)=>F('Espera media: '+n,v,b.w[i][1],mT,mas))]),say(b.med>a.med*1.5?`**B no compensa.** Ahorra ${fmt(100*(1-b.cost/a.cost),0)} % de coste, pero el tiempo medio pasa de ${mT(a.med)} a ${mT(b.med)}.`:b.cost<a.cost?`**B parece buena idea.** Cuesta menos y el tiempo medio apenas cambia: de ${mT(a.med)} a ${mT(b.med)}.`:`B cuesta más. El tiempo medio pasa de ${mT(a.med)} a ${mT(b.med)}. ¿Merece la pena?`));return}
     const R=simBiz(c,niv,{bp:src(),cap:niv===4?c.A:c.cap,seed:o.seed});const m=say();const tf=R.fines.reduce((a,f)=>a+f.k,0);
     if(niv===1)m.set(tf>R.llegan?`**Algo falla.** Entran ${R.llegan} casos y llegan ${tf} tokens a los finales. Sobran ${tf-R.llegan}: justo los rojos, contados dos veces. El rombo de unión no espera a las dos ramas.`:`**El modelo es válido.** Entran ${R.llegan} casos y salen ${tf}. Y los porcentajes se parecen a los que pusiste.`,tf>R.llegan?'bad':'ok');
     else if(niv===2)m.set(`Sin colas, un caso tarda entre **${mT(R.proc.min)}** y **${mT(R.proc.max)}**, con una media de **${mT(R.proc.med)}**. Es el suelo: con personas de verdad solo puede empeorar.`,'ok');
     else{const top=[...R.rec].sort((a,b)=>b.u-a.u)[0],w=[...R.act].sort((a,b)=>b.w.med-a.w.med)[0];m.set(top.u>.95?`**Cuello de botella: ${top.n}**, al ${fmt(100*top.u,1)} %. La espera media en «${w.n}» es de ${mT(w.w.med)} y el caso medio tarda ${mT(R.proc.med)}. Añade uno más y vuelve a ejecutar.`:`Tiempo medio: **${mT(R.proc.med)}**. El recurso más ocupado es ${top.n}, al ${fmt(100*top.u,1)} %. ${w.w.med<2?'Casi nadie espera.':`La mayor espera está en «${w.n}»: ${mT(w.w.med)}.`}`,top.u>.95?'bad':'ok')}
     res.replaceChildren(m,h('h4','Resultados del proceso'),tabP(R,niv>2?3:niv),...(niv>2?[h('h4','Resultados de los recursos'),tabR(R)]:[]))};
   const sg=seg([[1,'1 Validación'],[2,'2 Tiempo'],[3,'3 Recursos'],[4,'4 Calendarios'],[5,'¿Y si…?']],niv,v=>{niv=v;if(v>1&&roto){roto=false;pinta()}entradas();res.replaceChildren()});pinta();entradas();host.replaceChildren(...(o.fijo?[]:[select('Proceso',Object.entries(SIMP).map(([a,b])=>[a,b.n]),v=>{k=v;monta()},k)]),sg,dib,ent,res)};monta();return host}
// ───────── retos de modelado con corrección ─────────
const T0B='p pool 0 2.4 Proceso\n';const tieneT=(M,re)=>M.nodes.some(n=>isAct(n)&&re.test(n.label)),cuenta=(M,f)=>M.nodes.filter(f).length;
const RETOM={
cafe:{n:'1. Máquina de café',q:'Metes una moneda. La máquina comprueba el saldo. Si no llega, devuelve la moneda y termina. Si llega, prepara el café y lo entrega.',src:'p pool 0 2.6 Servir café\ns inicio 0 0.3 Moneda metida',
 ok:[['Hay una tarea que comprueba el saldo antes de decidir',M=>M.nodes.some(n=>isAct(n)&&/comprob|mirar|revis/i.test(n.label)&&M.flows.some(f=>f.a===n.id&&M.by[f.b].t==='xor'))],['La decisión tiene una pregunta y dos respuestas',M=>M.nodes.some(n=>n.t==='xor'&&n.label&&M.flows.filter(f=>f.a===n.id&&f.label).length>1)],['Prepara y después entrega',M=>{const a=M.nodes.find(n=>/prepar|hacer/i.test(n.label)),b=M.nodes.find(n=>/entreg|servir|dar/i.test(n.label)&&isAct(n));return a&&b&&M.flows.some(f=>f.a===a.id&&f.b===b.id)}],['Dos finales con nombres distintos',M=>new Set(M.nodes.filter(n=>n.t==='fin'&&n.label).map(n=>n.label)).size>1]],
 sol:`p pool 0 2.6 Servir café
s inicio 0 0.3 Moneda metida
a tarea:servicio 1.1 0.3 Comprobar saldo
x xor 2.2 0.3 ¿Es suficiente?
b tarea:servicio 3.3 0.3 Preparar café
c tarea:servicio 4.4 0.3 Entregar café
f fin 5.5 0.3 Café servido
d tarea:servicio 3.3 1.5 Devolver moneda
z fin 4.4 1.5 Moneda devuelta
s -> a
a -> x
x -> b : Sí
x -> d : No
b -> c
c -> f
d -> z`},
boda:{n:'2. Preparar una boda',q:'La agencia recibe un encargo. A la vez, un equipo reserva el restaurante y otro contrata la música. Con las dos cosas listas, la agencia envía el programa a los novios.',src:'c caja 0 0.7 Novios\np pool 1.3 2.8 Preparar boda',
 ok:[['Los novios están fuera, en su propio contenedor',M=>M.pools.some(p=>p.black)],['Se abre y se cierra con un nodo paralelo',M=>cuenta(M,n=>n.t==='and')>=2],['El encargo llega con un mensaje al inicio',M=>M.flows.some(f=>f.t==='msg'&&M.by[f.b].t==='inicio')],['El programa se envía con un mensaje a los novios',M=>M.flows.some(f=>f.t==='msg'&&M.by[f.b].t==='pool')]],
 sol:`c caja 0 0.7 Novios
p pool 1.3 2.8 Preparar boda
s inicio:mensaje 0 2.1 Encargo recibido
n and 1 2.1
a tarea:usuario 2.1 1.5 Reservar restaurante
b tarea:usuario 2.1 2.8 Contratar música
j and 3.2 2.1
e tarea:envio 4.3 2.1 Enviar programa
f fin 5.4 2.1 Boda preparada
s -> n
n -> a
n -> b
a -> j
b -> j
j -> e
e -> f
c => s : encargo
e => c : programa`},
paquete:{n:'3. Paquete en la puerta',q:'El repartidor llama. Si alguien abre, entrega el paquete. Si no, deja un aviso y vuelve a intentarlo al día siguiente. A la tercera vez sin respuesta, devuelve el paquete al almacén.',src:'p pool 0 3 Entregar paquete\ns inicio 0 0.4 Paquete en reparto',
 ok:[['Hay una espera de un día con un reloj',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='temporal')],['Hay un camino que vuelve atrás',M=>{const N=bpNet(M);return M.flows.some((f,i)=>f.t==='seq'&&N.reach(f.b,i))}],['La vuelta tiene límite: una decisión sobre los intentos',M=>M.nodes.some(n=>n.t==='xor'&&/terc|3|intent|más/i.test(n.label))],['Dos finales',M=>cuenta(M,n=>n.t==='fin')>1]],
 sol:`p pool 0 3 Entregar paquete
s inicio 0 0.4 Paquete en reparto
j xor 1 0.4
a tarea:manual 2 0.4 Llamar al timbre
x xor 3.1 0.4 ¿Abren?
b tarea:manual 4.2 0.4 Entregar paquete
f fin 5.4 0.4 Entregado
y xor 3.1 1.8 ¿Tercer intento?
d tarea:manual 4.2 1.8 Devolver a almacén
z fin 5.4 1.8 Devuelto
v tarea:manual 2 1.8 Dejar aviso
t inter:temporal 1 1.8 1 día
s -> j
j -> a
a -> x
x -> b : Sí
b -> f
x -> y : No
y -> d : Sí
y -> v : No
d -> z
v -> t
t -> j`},
dentista:{n:'4. Cita con el dentista',q:'La clínica envía un recordatorio y espera. Si el paciente confirma, prepara la consulta. Si en 24 horas no contesta, libera el hueco.',src:'c caja 0 0.7 Paciente\np pool 1.3 2.8 Confirmar cita',
 ok:[['Usa un nodo basado en eventos',M=>M.nodes.some(n=>n.t==='eventos')],['Espera un mensaje y también un tiempo',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='mensaje'||n.k==='recepcion')&&M.nodes.some(n=>n.k==='temporal'&&n.t==='inter')],['Envía el recordatorio al paciente',M=>M.flows.some(f=>f.t==='msg'&&M.by[f.b].t==='pool')],['Dos finales',M=>cuenta(M,n=>n.t==='fin')>1]],
 sol:`c caja 0 0.7 Paciente
p pool 1.3 2.8 Confirmar cita
s inicio:temporal 0 1.6 Dos días antes
a tarea:envio 1.1 1.6 Enviar recordatorio
g eventos 2.2 1.6
m inter:mensaje 3.2 1.6 Confirmación recibida
b tarea:usuario 4.4 1.6 Preparar consulta
f fin 5.6 1.6 Consulta lista
t inter:temporal 3.2 2.8 24 horas
d tarea:usuario 4.4 2.8 Liberar hueco
z fin 5.6 2.8 Hueco libre
s -> a
a -> g
g -> m
g -> t
m -> b
b -> f
t -> d
d -> z
a => c : recordatorio
c => m : confirmación`},
taller:{n:'5. Taller mecánico, con subproceso y plazo',q:'El taller recibe un coche y lo repara. Reparar es un subproceso. Si la reparación pasa de cinco días, se avisa al cliente **sin parar**. Al acabar se cobra. Si en el cobro falla la tarjeta, se pide una transferencia.',src:'p pool 0 3 Reparar coche\ns inicio 0 0.4 Coche recibido',
 ok:[['Reparar es un subproceso',M=>M.nodes.some(n=>['sub','exp','llamada'].includes(n.t)&&/repar/i.test(n.label))],['Reloj de borde que no interrumpe',M=>M.nodes.some(n=>n.t==='bordeno'&&n.k==='temporal')],['Error de borde en el cobro',M=>M.nodes.some(n=>n.t==='borde'&&n.k==='error'&&/cobr|pag/i.test(M.by[n.host].label))]],
 sol:`p pool 0 3 Reparar coche
s inicio 0 0.4 Coche recibido
r sub 1.2 0.4 Reparar coche
c tarea:servicio 3.4 0.4 Cobrar con tarjeta
f fin 4.7 0.4 Coche entregado
b bordeno:temporal@r 5 días
a tarea:envio 2.4 1.8 Avisar del retraso
z fin 3.4 1.8 Cliente avisado
e borde:error@c Tarjeta rechazada
t tarea:usuario 4.7 1.8 Pedir transferencia
y fin 5.8 1.8 Pago pendiente
s -> r
r -> c
c -> f
b -> a
a -> z
e -> t
t -> y`}};
function retosM(){const host=h('div');const go=k=>{const R=RETOM[k];const ms=say('Dibújalo y pulsa «Corregir».'),li=h('div');const ed=bpEditor({src:(store.d.rm||{})[k]||R.src,save:t=>{store.d.rm=store.d.rm||{};store.d.rm[k]=t;store.save()}});host.replaceChildren(T('p.enun','**Enunciado.** '+R.q),ed,h('div.row',btn('Corregir',()=>{const M=ed.model(),E=M.errs.length?[{m:'Hay una línea de texto que no se entiende.',fix:''}]:bpLint(M).filter(e=>!e.w);const cs=R.ok.map(([t,f])=>{let ok=false;try{ok=!!f(M)}catch{}return[t,ok]});cs.push(['Sin errores de BPMN y se puede recorrer hasta el final',!E.length&&M.nodes.length>3]);li.replaceChildren(...cs.map(([t,ok])=>h('p.'+(ok?'ok2':'bad2'),(ok?'✓ ':'✗ ')+t)),E.length?T('p',`Primer aviso del revisor: ${E[0].m} **${E[0].fix}**`):h('span'));const b=cs.every(c=>c[1]);ms.set(b?'**Bien resuelto.** Compáralo con la solución: puede haber más de una correcta.':'Te falta algo. Mira la lista.',b?'ok':'bad');if(b){(store.d.rmok=store.d.rmok||{})[k]=1;store.save();party()}},'pri'),btn('Ver una solución',()=>li.replaceChildren(h('h4','Una solución posible'),bpView(R.sol),btn('Cargarla en el editor',()=>ed.set(R.sol),'sm')),'sm'),btn('Empezar de nuevo',()=>ed.set(R.src),'sm')),ms,li)};const el=h('div',select('Reto',Object.entries(RETOM).map(([k,r])=>[k,r.n]),go),host);go('cafe');return el}
// ───────── lecciones ─────────
const VACM=`p pool 0 3.6 Solicitud de vacaciones
l1 carril 0 1.2 Empleado
l2 carril 1.2 1.2 Supervisor
l3 carril 2.4 1.2 Recursos Humanos
s inicio 0 0.1 
a tarea:usuario 1.1 0.1 Registrar solicitud
v tarea:servicio 2.2 1.3 Verificar días disponibles
b tarea:usuario 3.4 1.3 Aprobar solicitud
x xor 4.5 1.3 ¿Aprobada?
i tarea:usuario 5.7 0.1 Informar del rechazo
n tarea:usuario 5.7 2.5 Registrar en nómina
f1 fin 6.9 0.1 Rechazada
f2 fin 6.9 2.5 Registrada
s -> a
a -> v
v -> b
b -> x
x -> i : No
x -> n : Sí
i -> f1
n -> f2`;
lesson('m-ventana','TM','Bizagi Modeler: conoce la ventana','Qué es, para qué sirve y dónde está cada cosa.',b=>{
 b.easy('Para empezar desde cero','**Modeler** es un programa gratuito para **dibujar** procesos. Piensa en un Word, pero de diagramas BPMN. No ejecuta nada: para eso está Studio, que viene después.')
 .table(['','Modeler','Studio'],[['Es como…','El plano de una casa','La obra'],['Qué haces','Dibujar, documentar, simular, publicar','Añadir datos, pantallas, reglas y usuarios'],['Qué sale','Un archivo **.bpm**, un Word, un PDF o una web','Una aplicación web que la gente usa'],['Quién lo usa','Quien analiza el negocio','Quien construye la solución']])
 .h('La ventana, pieza a pieza').sim('Pulsa cada zona','Versión simplificada de la ventana de Modeler',pantalla('mod',[['arch','Archivo','arch','Nuevo, abrir, guardar e imprimir. Un archivo **.bpm** guarda un *modelo*, y dentro caben **varios diagramas**.'],['cinta','Cinta de opciones\nInicio · Formato · Publicar · Exportar/Importar · Vista','cinta','En **Inicio** están copiar, pegar, el botón **Validar** y la **Vista de simulación**. En **Publicar**, Word, PDF y web. En **Exportar/Importar**, imagen, Visio, XPDL y BPMN.'],['pal','Paleta\n○ ▢ ◇ ▭','pal','Todas las figuras: compartimentos, fases, eventos, tareas, nodos, datos y conectores. Se arrastran al lienzo.'],['lienzo','Lienzo\nun contenedor con un compartimento ya puesto','lienzo','Donde dibujas. Al empezar ya hay un contenedor (*pool*) con un compartimento (*lane*).'],['menu','Menú circular\nal pulsar una figura','menu','Lo más útil del programa. Pulsas una figura y aparecen alrededor las que pueden venir después. Arrastras una y sale **ya conectada**.'],['prop','Propiedades\nclic derecho o F4','prop','Nombre, descripción, quién lo hace, archivos adjuntos y atributos propios. Es la **documentación** del proceso.'],['tabs','Pestañas de diagramas\nDiagrama 1 · +','tabs','Un modelo puede tener muchos diagramas. Doble clic en la pestaña para cambiarle el nombre.'],['zoom','Zoom','zoom','Acerca y aleja. También con Ctrl y la rueda del ratón.']]))
 .h('Instalarlo').add(pasos('m-inst',['Entra en la web de Bizagi, en la página de **Modeler**, y descárgalo. Es gratis.','Instálalo. Puedes elegir el idioma: español.','Al abrirlo te pedirá **iniciar sesión**. Crea una cuenta con tu correo o usa la que ya tengas. Hazlo tú: nunca pongas tu contraseña en otro sitio.','Crea un modelo en blanco y guárdalo en tu ordenador como `vacaciones.bpm`.']))
 .note('¿No puedes instalarlo?','El [editor de esta web](#/editor) usa las mismas figuras y descarga un archivo BPMN 2.0. En Modeler: *Exportar/Importar*, *Importar*, *BPMN*.')
 .h('Seis gestos que harás mil veces').table(['Quiero…','Hago…'],[['Cambiar un nombre','Doble clic en la figura, o **F2**'],['Añadir el siguiente paso','Pulsar la figura y arrastrar desde el **menú circular**'],['Unir dos figuras','Arrastrar el conector del menú circular hasta la otra figura'],['Convertir una tarea en tarea de usuario','Clic derecho, **Tipo de tarea**'],['Convertir una tarea en subproceso','Clic derecho, **Transformar en subproceso**'],['Borrar','Seleccionar y tecla **Supr**']])
 .quiz([{q:'¿Se puede ejecutar un proceso con Modeler?',o:['No, solo dibujarlo y simularlo','Sí, con el botón Validar','Sí, si se publica en web'],a:0,w:'Publicar en web crea páginas para leer, no una aplicación.'},{q:'¿Qué contiene un archivo .bpm?',o:['Un modelo, con uno o varios diagramas','Un solo diagrama','Una imagen'],a:0,w:'Cada pestaña es un diagrama.'},{q:'¿Para qué sirve el menú circular?',o:['Para añadir la figura siguiente ya conectada','Para imprimir','Para cambiar de idioma'],a:0,w:'Te evita arrastrar desde la paleta y unir después.'}])});
lesson('m-primer','TM','Tu primer diagrama, clic a clic','El tutorial de Modeler de la asignatura: páginas 1 a 12 del taller.',b=>{
 b.easy('Para empezar desde cero','Vas a dibujar la **solicitud de vacaciones**. Un empleado pide vacaciones. Su supervisor las aprueba o no. Si las aprueba, Recursos Humanos las apunta. Si no, el empleado se entera del motivo.')
 .h('En tu ordenador, con Modeler').add(pasos('m-vac',[['Abre Modeler. Ya hay un contenedor con un compartimento.','Si no lo ves, arrastra un *Pool* desde la paleta.'],['Clic derecho en el contenedor, **Editar texto**, y escribe **Solicitud de vacaciones**.'],['Doble clic en la pestaña del diagrama y ponle el mismo nombre.'],['Cambia el compartimento a **Empleado**. Arrastra otros dos: **Supervisor** y **Administrador de Recursos Humanos**.','Compartimento = quién lo hace. Aquí van **roles**, no nombres de personas.'],['Arrastra una **Fase** desde la paleta y llámala **Registrar**. Añade otra: **Aprobación**.','Las fases son columnas. No cambian nada al ejecutar. En los trabajos sin fases puedes saltártelas.'],['Pon un **evento de inicio** en el compartimento Empleado.'],['Pulsa el inicio y, en el menú circular, arrastra una **tarea**. Llámala **Registrar solicitud**.'],['Sigue: **Verificar días disponibles** y **Aprobar solicitud**, en Supervisor.'],['Clic derecho en **Verificar días disponibles**, *Tipo de tarea*, **Servicio**. Las demás, **Usuario**.','Servicio = la hace el ordenador. Usuario = una persona con una pantalla.'],['Añade una **compuerta exclusiva** y escribe **¿Aprobada?**.'],['Dos salidas. Doble clic en cada flecha: **Sí** y **No**.'],['**No** va a **Informar del rechazo** (Empleado) y a un fin. **Sí** va a **Registrar en nómina** (RRHH) y a otro fin.'],['Pulsa **Validar**. Si hay avisos, léelos: te dicen qué figura está suelta.'],['Guarda. Haz **tres capturas**: una con los compartimentos, otra a medias y otra al final.','La entrega son dos archivos: un documento con las tres capturas y el **.bpm**.']]))
 .h('Aquí mismo, sin instalar nada').p('El editor va marcando los pasos que ya has hecho.');
 b.sim('Dibuja la solicitud de vacaciones','Arrastra, une y pon nombres',guiado('p pool 0 3.6 Solicitud de vacaciones\nl1 carril 0 1.2 Empleado',[['Tres compartimentos: **Empleado**, **Supervisor** y **Recursos Humanos**',M=>M.lanes.length>=3],['Un **inicio** en Empleado',M=>M.nodes.some(n=>n.t==='inicio'&&/emplead/i.test(n.lane||''))],['La tarea de usuario **Registrar solicitud**',M=>M.nodes.some(n=>n.k==='usuario'&&/registr/i.test(n.label))],['La tarea de servicio **Verificar días disponibles**',M=>M.nodes.some(n=>n.k==='servicio')],['**Aprobar solicitud** en Supervisor',M=>M.nodes.some(n=>/aprobar/i.test(n.label)&&/superv/i.test(n.lane||''))],['Un nodo exclusivo con la pregunta **¿Aprobada?** y las respuestas **Sí** y **No**',M=>M.nodes.some(n=>n.t==='xor'&&n.label&&M.flows.filter(f=>f.a===n.id&&f.label).length===2)],['Dos **finales** con nombre',M=>M.nodes.filter(n=>n.t==='fin'&&n.label).length>=2],['Sin errores y ejecutable de principio a fin',(M,e)=>!e&&M.nodes.length>8]],{sol:VACM,save:null}))
 .err('Los fallos de siempre','- Una flecha que **parece** tocar la tarea y no la toca. Mueve la tarea: si la flecha no la sigue, no está unida.\n- Tareas sin tipo. En Studio todas acabarán siendo de usuario.\n- Rombos sin pregunta y flechas sin respuesta.\n- Una tarea «Enviar solicitud al supervisor». Sobra: la flecha ya la envía.')
 .quiz([{q:'¿Por qué «Verificar días disponibles» es de servicio?',o:['La hace un sistema, sin que nadie intervenga','La hace el supervisor','Porque es obligatoria'],a:0,w:'En Studio llamará a un servicio web.'},{q:'¿Qué hace el botón Validar?',o:['Revisa la sintaxis BPMN','Comprueba que el proceso es el que quiere el cliente','Ejecuta el proceso'],a:0,w:'Solo la gramática. El significado lo revisas tú.'}])});
lesson('m-potencia','TM','Más allá de lo básico','Subprocesos, eventos, mensajes, datos y enlaces sin perderse.',b=>{
 b.easy('Para empezar desde cero','Con tareas y rombos exclusivos dibujas casi todo. Lo que viene ahora sirve para lo que queda: esperas, plazos, cosas a la vez y conversaciones con gente de fuera.')
 .table(['Quiero…','En Modeler'],[['Esconder los detalles de una tarea','Clic derecho, **Transformar en subproceso**. Doble clic en él abre **otro diagrama**'],['Reutilizar un proceso que ya tengo','Subproceso **reutilizable** (borde grueso) y eliges a qué proceso llama'],['Que pasen dos días','Evento **intermedio**, clic derecho, **Temporizador**'],['Un plazo sobre una tarea','Arrastra el evento intermedio **hasta el borde** de la tarea. Se queda pegado'],['Que el plazo no la interrumpa','Clic derecho en el evento de borde y quita **Interrumpe actividad**'],['Cosas a la vez','Compuerta **paralela**. Una para abrir y otra para cerrar'],['Hablar con el cliente','Arrastra otro **Pool** y úsalo como caja negra. Une con **flujo de mensaje**'],['Repetir para cada elemento','Clic derecho, **Tipo de ciclo**: estándar (vuelta) o multiinstancia (tres rayas)'],['Marcar la salida por defecto','Clic derecho en la flecha, **Tipo de condición**, por defecto'],['Un diagrama muy ancho','Dos eventos de **enlace** con el mismo nombre'],['Enseñar un documento','**Objeto de datos** y conector de **asociación**']])
 .h('Un subproceso por dentro').sim('Pliega y despliega','La misma idea con dos niveles de detalle',(()=>{let v=0;const el=h('div');const go=()=>el.replaceChildren(bpView(v?`s inicio 0 1 Coche recibido
r exp 1 0 5.2x2.4 Reparar coche
i inicio 1.1 0.9
a tarea:manual 2.1 0.9 Buscar avería
x xor 3.2 0.9 ¿Hay pieza?
b tarea:manual 4.4 0.4 Cambiar pieza
c tarea:usuario 4.4 1.35 Pedir pieza
z fin 5.6 0.9
f fin 6.8 0.7 Coche reparado
s -> r
i -> a
a -> x
x -> b : Sí
x -> c : No
c -> b
b -> z
r -> f`:`s inicio 0 0.3 Coche recibido\nr sub 1.3 0.3 Reparar coche\nf fin 2.6 0.3 Coche reparado\ns -> r\nr -> f`));go();return h('div',seg([[0,'Plegado: lo ve la dirección'],[1,'Desplegado: lo ve el taller']],0,x=>{v=x;go()}),el)})())
 .exam('Tres niveles (Freund)','**Estratégico**: pocas cajas, solo el camino bueno, para entender. **Operativo**: quién hace qué, con excepciones, para trabajar. **Técnico**: todo lo que el motor necesita, para ejecutar. No los mezcles en un solo dibujo.')
 .h('Practica: una conversación con plazo').sim('Añade el plazo y el cliente','Parte de un proceso a medias',guiado(`c caja 0 0.7 Cliente
p pool 1.3 2.8 Vender mueble a medida
s inicio 0 1.6 Medidas tomadas
a tarea:envio 1.1 1.6 Enviar presupuesto
f fin 5.6 1.6 Mueble encargado
s -> a`,[['Un **nodo de eventos** después de enviar el presupuesto',M=>M.nodes.some(n=>n.t==='eventos')],['Un evento intermedio de **mensaje**: llega la aceptación',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='mensaje')],['Un evento intermedio **temporal**: 15 días',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='temporal')],['Dos flujos de **mensaje** con el cliente: ida y vuelta',M=>M.flows.filter(f=>f.t==='msg').length>=2],['Un segundo **fin**: el presupuesto caduca',M=>M.nodes.filter(n=>n.t==='fin').length>1],['Sin errores',(M,e)=>!e]],{sol:`c caja 0 0.7 Cliente
p pool 1.3 2.8 Vender mueble a medida
s inicio 0 1.6 Medidas tomadas
a tarea:envio 1.1 1.6 Enviar presupuesto
g eventos 2.2 1.6
m inter:mensaje 3.2 1.6 Aceptación recibida
b tarea:usuario 4.4 1.6 Encargar mueble
f fin 5.6 1.6 Mueble encargado
t inter:temporal 3.2 2.8 15 días
z fin 4.4 2.8 Presupuesto caducado
s -> a
a -> g
g -> m
g -> t
m -> b
b -> f
t -> z
a => c : presupuesto
c => m : aceptación`}))
 .quiz([{q:'Arrastras un reloj al borde de una tarea y le quitas «Interrumpe actividad». ¿Qué has dicho?',o:['Pasado el plazo se hace algo más, y la tarea sigue','Pasado el plazo la tarea se cancela','La tarea empieza a esa hora'],a:0,w:'Se dibuja con línea discontinua.'},{q:'¿Cómo abres los detalles de un subproceso?',o:['Doble clic: es otro diagrama','No tiene detalles','Con Validar'],a:0,w:'Cada subproceso tiene su propio lienzo.'}])});
lesson('m-documentar','TM','Documentar, publicar y compartir','Un dibujo sin explicación dura lo que dura la memoria de quien lo hizo.',b=>{
 b.easy('Para empezar desde cero','Las figuras tienen un nombre corto. Los detalles van en sus **propiedades**: qué se hace, quién, con qué, qué sistema usa. Modeler junta todo eso y te hace el informe.')
 .h('Qué escribir en cada figura').table(['Campo','Qué poner','Ejemplo'],[['Nombre','Verbo + nombre','Aprobar solicitud'],['Descripción','Cómo se hace, en dos o tres frases','Se compara con el calendario del equipo'],['Ejecutantes','El rol que lo hace','Supervisor'],['Responsable (*accountable*), consultados e informados','La matriz RACI, pero dentro del dibujo','Informado: Nóminas'],['Atributos extendidos','Lo que tu empresa necesite: archivo, enlace, tabla, imagen, opción, número…','Sistema: SAP. Norma: ISO 9001'],['Duración','El plazo pactado (SLA), no lo que se tarda en teclear','1 día']])
 .h('Sacar el trabajo fuera').table(['Formato','Para qué','Dónde'],[['**Word** o **PDF**','Entregar el informe del proceso','Publicar'],['**Web**','Que lo consulte todo el mundo con el navegador','Publicar'],['**SharePoint**, **MediaWiki**','La intranet de la empresa','Publicar'],['**Imagen** (PNG, JPG, SVG, BMP)','Pegar en una memoria','Exportar/Importar'],['**BPMN 2.0** (XML)','Abrirlo en otra herramienta','Exportar/Importar'],['**XPDL 2.2**','Intercambio según la WfMC','Exportar/Importar'],['**Visio**','Quien solo tiene Visio','Exportar/Importar']])
 .note('Un matiz','Exportar a XPDL no incluye los **atributos extendidos**. Hay que exportarlos aparte.')
 .sim('¿Qué formato usarías?','',matchGame([['Entregar la memoria de prácticas','Word o PDF'],['Abrir el modelo en otra herramienta BPMN','XML de BPMN 2.0'],['Que 300 empleados lo consulten','Web'],['Pegar el dibujo en una diapositiva','Imagen'],['Seguir trabajando mañana','.bpm'],['Convertirlo en aplicación','Importarlo en Studio']],6))
 .h('Checklist antes de entregar').add(pasos('m-entrega',['He pulsado **Validar** y no hay errores.','Todas las tareas empiezan por un verbo.','Todos los rombos que separan tienen pregunta, y sus flechas, respuesta.','Hay un solo fin por cada resultado distinto, con nombre.','El cliente está fuera, en su caja.','El diagrama se lee de izquierda a derecha y casi sin cruces.','He pasado las [siete pasadas](#/bp-ronda).','He exportado la imagen con zoom suficiente para que se lea impresa.']))
 .quiz([{q:'Quieres que otra herramienta abra tu modelo. ¿Qué exportas?',o:['BPMN 2.0','PDF','PNG'],a:0,w:'Es el estándar de intercambio de la OMG.'}])});
lesson('m-simular','TM','Simular en Modeler: los cuatro niveles','El ejercicio 1 del tema 5, resuelto por dentro.',b=>{
 b.easy('Para empezar desde cero','Un hospital quiere saber cuántas enfermeras necesita. Puede contratar a varias y ver qué pasa. O puede **simular**: mil llamadas de mentira en dos segundos.')
 .p('En Modeler se hace en la **Vista de simulación**, dentro de la pestaña Inicio. Los datos se van añadiendo por capas. Cada capa responde a una pregunta.')
 .table(['Nivel','Añades','Contesta a…'],[['**1. Validación**','Número de llegadas y probabilidades','¿Circulan bien los tokens?'],['**2. Análisis de tiempo**','Intervalo entre llegadas y duración de cada tarea','¿Cuánto se tarda si nadie espera nunca?'],['**3. Análisis de recursos**','Personas y máquinas: cuántas hay y cuánto cuestan','¿Dónde se forma la cola? ¿Cuánto cuesta?'],['**4. Análisis de calendarios**','Turnos y horarios','¿Y de noche, con menos gente?']])
 .h('El caso: emergencias de un hospital').p('Llega una llamada cada **5 minutos**. Un operador la recibe (4 min) y una enfermera decide el color (5 min).','- **Verde, 20 %**: va un vehículo rápido (7 min).\n- **Amarillo, 30 %**: va una ambulancia básica (10 min).\n- **Rojo, 50 %**: una ambulancia equipada recoge al paciente (20 min) y, **a la vez**, una enfermera gestiona su ingreso (11 min). Después, recepción lo autoriza (4 min).')
 .p('Empieza por el nivel 1 con el modelo **tal como viene en el fichero**. Tiene una trampa.');
 b.sim('Vista de simulación','Los mismos datos que la lectura 5.4. Cambia lo que quieras',vistaSim('emerg',{fijo:false}))
 .h('Qué tienes que ver en cada nivel')
 .p('**Nivel 1.** Entran 1000 casos y salen unos 1500. ¿Han nacido 500 pacientes? No: los rojos abren dos ramas y el rombo **✕** no las junta. Cámbialo por un **+** y salen 1000. Para esto sirve validar.')
 .p('**Nivel 2.** Mínimo 16 minutos: 4 + 5 + 7. Máximo 33: 4 + 5 + 20 + 4. La media es la mezcla de los tres colores.','$$0{,}2·16 + 0{,}3·19 + 0{,}5·33 = 25{,}4\\ min$$')
 .p('**Nivel 3.** Con dos enfermeras, la media se dispara a **varias horas** (en la lectura salen 3 h 39 min; aquí algo menos, porque el azar es otro). Calcula por qué: cada paciente gasta 5 minutos de triaje y la mitad gasta 11 más. En minutos de enfermera por paciente:','$$5 + 0{,}5·11 = 10{,}5$$','Entra un paciente cada 5 minutos: 10,5 ÷ 5 = **2,1 enfermeras**. Tienes dos. La cola crece sin parar. Con **tres** bajan al 70 % de ocupación y la media vuelve a unos 25 minutos.')
 .p('**Nivel 4.** Con turnos de mañana, tarde y noche casi no cambia nada: el reparto es bueno.')
 .exam('Ocupación = trabajo ÷ capacidad','Si pasa del **100 %**, la cola crece siempre. Si roza el 90 %, cualquier variación la dispara. Entre el 70 % y el 85 % se trabaja bien.')
 .h('Cómo se hace en Modeler').add(pasos('m-sim',[['Abre el fichero de emergencias del Campus Virtual y pulsa **Vista de simulación**.'],['**Nivel 1.** Pulsa el inicio, icono del engranaje, *Número máximo de llegadas*: **1000**. Pulsa el rombo y pon 20, 30 y 50 %.','Con menos de 1000 llegadas los porcentajes bailan demasiado.'],['**Ejecutar**, **Iniciar** y, al acabar, **Resultados**. Botón **Exportar a Excel**. Haz una captura.'],['¿No cuadra la suma? Corrige el rombo de unión y repite.'],['**Nivel 2.** En el inicio, intervalo entre llegadas: **5 minutos**. En cada tarea, icono del reloj y su duración.'],['En **Propiedades** del escenario: duración **1 semana**, unidad de tiempo **minutos**. Ejecuta, exporta y captura.','Si no pones duración, Bizagi usa 30 días.'],['**Nivel 3.** Botón **Recursos**: crea los seis, con su cantidad y sus costes. Después, en cada tarea, icono de **recursos** y elige quién la hace. El icono de **coste** es para el coste fijo de la tarea.'],['Ejecuta con 2 enfermeras y luego con 3. Exporta y captura las dos.'],['**Nivel 4.** Botón **Calendarios**: turno de mañana (6:00, 8 horas), de tarde (14:00) y de noche (22:00). Repetición diaria, sin fecha de fin. Rellena en *Recursos* cuántos hay en cada turno.'],['Entrega: el **.bpm** final, un **zip** con los cuatro Excel y un documento con una captura por nivel.']]))
 .err('Lo que el simulador de Modeler no sabe hacer','No admite eventos múltiples, compuertas complejas, instancias múltiples, transacciones, ad hoc, coreografías ni conversaciones. Los subprocesos **reutilizables** no se simulan: cuentan como una tarea.')
 .note('Llegadas de noche','En el nivel 4 los turnos limitan a los **recursos**, no a las llegadas. Los casos siguen llegando las 24 horas, aunque la oficina esté cerrada.')
 .quiz([{q:'En el nivel 1 entran 1000 y salen 1300. ¿Qué miras?',o:['Las uniones: alguna abre en paralelo y no cierra en paralelo','El número de enfermeras','La duración de las tareas'],a:0,w:'Salen más tokens de los que entran: alguno se ha duplicado.'},{q:'¿Qué supone el nivel 2 sobre los recursos?',o:['Que son infinitos','Que hay uno de cada','Que trabajan 8 horas'],a:0,w:'Por eso da el tiempo mínimo posible.'},{q:'Una tarea de 6 minutos, 12 llegadas por hora y una persona. ¿Ocupación?',o:['120 %: la cola crece','72 %','50 %'],a:0,w:'12 · 6 = 72 minutos de trabajo por cada 60.'},{q:'¿Para qué sirve la semilla?',o:['Para repetir exactamente la misma simulación','Para que vaya más rápido','Para elegir el color'],a:0,w:'Fija la secuencia de números al azar.'}]).practice('ocupa','valida','confianza')});
lesson('m-whatif','TM','«¿Y si…?»: comparar escenarios','El ejercicio 2 del tema 5: cambiar el reparto de personas y decidir.',b=>{
 b.easy('Para empezar desde cero','Tienes el mismo dinero y puedes repartirlo de otra forma. ¿Quitas una enfermera y pones otro vehículo? En vez de discutirlo, **pruebas las dos opciones** y comparas.')
 .p('Un **escenario** es una copia del modelo con sus propios datos. El **análisis what-if** ejecuta varios y los pone en la misma tabla.')
 .sim('Compara dos repartos','El escenario B de la lectura quita enfermeras y ambulancias equipadas, y añade vehículos',vistaSim('emerg',{fijo:true,niv:5,ok:true}))
 .h('Qué conclusión se escribe').p('No basta con pegar la tabla. Una buena conclusión tiene cuatro frases:','1. **Qué cambia**: «El escenario B reduce de 3 a 2 las enfermeras en todos los turnos».','2. **Qué mejora**: «Baja el coste».','3. **Qué empeora**: «El tiempo medio pasa de 25 minutos a varias horas, y se atiende a menos pacientes».','4. **Qué recomiendas y por qué**: «No lo recomiendo. Son urgencias: la espera pesa más que el ahorro».')
 .h('Tu turno').p('Busca un escenario B que **ahorre dinero sin que la media pase de 27 minutos**. Pista: mira qué recursos están casi parados.')
 .add(pasos('m-wi',['En Modeler, **Análisis What-if**, **Administrar escenarios**, **Nuevo**, *Duplicar el escenario seleccionado*.','Cambia el nombre: «Reparto B». Anota en la descripción qué has tocado.','En **Recursos**, cambia las cantidades por turno.','Vuelve a **Análisis What-if**, marca los dos escenarios y pulsa **Ejecutar** e **Iniciar**.','**Exportar a Excel**. Haz al menos tres capturas.','Entrega: el .bpm, el Excel y un documento con las **conclusiones** y las capturas.']))
 .exam('Réplicas','Bizagi recomienda **30 réplicas** por escenario. Con una sola puedes tener suerte. Las réplicas solo funcionan desde el análisis what-if, no desde la animación.')
 .quiz([{q:'B cuesta un 20 % menos y duplica la espera. ¿Cuál es mejor?',o:['Depende de lo que importe en ese negocio','B, siempre','A, siempre'],a:0,w:'En urgencias manda la espera. En un almacén quizá no.'},{q:'¿Por qué comparar solo dos escenarios a la vez?',o:['Se lee mejor','Modeler no deja más','Cada uno usa datos distintos'],a:0,w:'Es la recomendación del manual.'}]).practice('ocupa','valida')});
lesson('m-retos','TM','Retos de modelado','Cinco enunciados, de la máquina de café al taller mecánico, con corrección.',b=>{
 b.p('Lee el enunciado y dibuja. El corrector mira dos cosas: que la gramática sea correcta y que el dibujo cuente lo que dice el texto. Tu dibujo se guarda solo.')
 .sim('Dibuja y corrige','',retosM())
 .h('Cómo atacar un enunciado').p('1. Subraya en un color los **verbos** (tareas), en otro las **personas** (compartimentos o cajas) y en otro las **condiciones y plazos** (rombos y eventos).','2. Dibuja primero el **camino feliz**, de principio a fin.','3. Añade las excepciones una a una.','4. Léelo en voz alta y compáralo con el texto.')
 .p('Para seguir: [ejercicios de clase](#/ej4-leer), [método paso a paso](#/metodo) y [siete pasadas](#/bp-ronda). Cuando salgan solos, pasa a [Studio](#/s-ventana).').practice('caza','caza-sem')});

// ───────── generadores ─────────
gen('ocupa','TM','Ocupación con ramas',r=>{const L=r.pick([4,5,6,10,12]),a=r.int(3,8),p=r.pick([20,25,40,50,60]),b=r.pick([6,8,10,12,15]);const w=a+p/100*b,need=w/L,n=Math.max(1,Math.floor(need)+r.int(0,1)),mn=Number.isInteger(+need.toFixed(6))?Math.round(need)+1:Math.ceil(need);const q=r.pick([['Recepción de un hotel','Hacer registro','Resolver incidencia'],['Farmacia','Dispensar receta','Llamar al médico'],['Servicio técnico','Diagnosticar equipo','Cambiar pieza'],['Oficina de correos','Pesar paquete','Rellenar aduana']]);return{title:'¿Aguanta el equipo?',body:`**${q[0]}.** Llega un caso cada ${L} minutos. «${q[1]}» dura ${a} minutos y se hace siempre. «${q[2]}» dura ${b} minutos y se hace en el ${p} % de los casos. Las dos las hace el mismo equipo, de ${n} ${n===1?'persona':'personas'}.`,bp:`s inicio 0 0.3\na tarea:usuario 1.1 0.3 ${q[1]}\nx xor 2.2 0.3 ¿Hace falta?\nb tarea:usuario 3.3 0.3 ${q[2]}\nf fin 4.5 0.3\nz fin 3.3 1.4\ns -> a\na -> x\nx -> b : Sí (${p} %)\nx -> z : No\nb -> f`,parts:[num('Minutos de trabajo por caso, de media',w,.01),num('Ocupación del equipo, en %',need/n*100,.1),num('Mínimo de personas para que la cola no crezca sin fin',mn),one(r,'¿Qué pasará con el equipo actual?',need/n>=1?['La cola crece sin parar','Habrá colas de vez en cuando, pero se absorben','Nunca espera nadie']:need/n>.85?['Funciona, pero con colas largas a ratos','La cola crece sin parar','Sobra la mitad del equipo']:['Habrá pocas esperas','La cola crece sin parar','El equipo está casi saturado'])],sol:`1. ${a} + ${fmt(p/100)} · ${b} = **${fmt(w,2)} min** por caso.\n2. Cada ${L} minutos entran ${fmt(w,2)} minutos de trabajo y hay ${n}·${L} = ${n*L} disponibles: ${fmt(w,2)}/${n*L} = **${fmt(need/n*100,1)} %**.\n3. Hacen falta más de ${fmt(need,2)} personas: **${mn}**.\n4. Por encima del 100 % la cola crece siempre.`}});
gen('valida','TM','Leer el nivel 1 de la simulación',r=>{const N=1000,p=r.pick([20,30,40,50,60]),k=Math.round(N*p/100+(r()-.5)*28),mal=r()<.6;const src=j=>`s inicio 0 0.6\na tarea 1 0.6 Recibir pedido\nx xor 2 0.6 ¿Urgente?\nn and 3 0.6\nb tarea 4.1 0 Preparar caja\nc tarea 4.1 1.2 Avisar transporte\nj ${j} 5.2 0.6\nf fin 6.2 0.6 Enviado hoy\nd tarea 3 2.4 Poner en cola\nz fin 4.1 2.4 Enviado mañana\ns -> a\na -> x\nx -> n : Sí\nx -> d : No\nn -> b\nn -> c\nb -> j\nc -> j\nj -> f\nd -> z`;const f=mal?2*k:k;return{title:'¿Es válido el modelo?',body:`Simulas ${N} llegadas en el nivel 1, con un ${p} % de pedidos urgentes. Resultado: «Enviado hoy» recibe **${f}** tokens y «Enviado mañana», **${N-k}**.`,bp:src(mal?'xor':'and'),parts:[num('¿Cuántos tokens llegan a los finales en total?',f+N-k),num('¿Cuántos deberían llegar?',N),one(r,'¿Qué conclusión sacas?',mal?['Los urgentes se cuentan dos veces: la unión no espera a las dos ramas','El porcentaje de urgentes está mal puesto','Faltan recursos en la preparación','Todo está correcto']:['El modelo es válido: salen tantos como entran','Los urgentes se cuentan dos veces','Hay un bloqueo en la unión','Faltan llegadas'])],sol:mal?`${f} + ${N-k} = **${f+N-k}**, y entraron ${N}. Sobran ${k}, justo los urgentes. El **+** abre dos ramas y el **✕** las deja pasar por separado. La unión debe ser un **+**.`:`${f} + ${N-k} = **${N}**. Lo que entra, sale. Que haya ${k} urgentes y no ${N*p/100} exactos es normal: es azar.`}});
