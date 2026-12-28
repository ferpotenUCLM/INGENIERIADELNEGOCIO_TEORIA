'use strict';
// ───────── generador de preguntas de examen ─────────
// Cada generador recibe un RNG y devuelve {title, body, parts, sol}
const GEN={};const gen=(id,topic,name,f,extra={})=>GEN[id]={id,topic,name,f,...extra};
const makeQ=(id,seed)=>{const q=GEN[id].f(RNG(seed));q.gen=id;q.seed=seed;return q};
const num=(label,ans,tol)=>({t:'num',label,ans,tol}),txt=(label,ans,o={})=>({t:'txt',label,ans,...o}),opt=(label,opts,ans)=>({t:'opt',label,opts,ans});
/** Opción única con la correcta en primer lugar; se baraja */
const one=(r,label,opts)=>{const o=r.shuffle(opts.map((x,i)=>[x,i]));return opt(label,o.map(x=>x[0]),o.findIndex(x=>x[1]===0))};
/** Varias correctas: items [[texto, esCorrecta]] */
const many=(r,label,items)=>{const o=r.shuffle(items);return{t:'multi',label,opts:o.map(x=>x[0]),ans:o.map((x,i)=>x[1]?i:-1).filter(i=>i>=0)}};
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
// ── clasificar: un generador por cada juego del banco
for(const [k,c] of Object.entries(CLS))gen('cl-'+k,c.topic,c.name,r=>{let it;do it=r.shuffle(c.items).slice(0,Math.min(6,c.items.length));while(new Set(it.map(x=>x[1])).size<2);return{title:c.name,body:'Relaciona cada elemento con su categoría.',parts:[{t:'sort',label:'Clasifica',cats:c.cats.map(x=>x[1]),items:it.map(x=>[x[0],c.cats.findIndex(y=>y[0]===x[1])])}],sol:it.map(x=>`- **${x[0]}**: ${c.cats.find(y=>y[0]===x[1])[1]}. ${x[2]}`).join('\n')}});
// ── test
function testItem(r,t){const C=Object.values(CLS).filter(c=>c.topic===t);if(C.length&&r()<.34){const c=r.pick(C),it=r.pick(c.items),right=c.cats.find(x=>x[0]===it[1]);const o=r.shuffle([right,...r.shuffle(c.cats.filter(x=>x!==right)).slice(0,3)]);return{k:c.name+it[0],p:opt(`«${it[0]}». ${c.name}: ¿dónde encaja?`,o.map(x=>x[1]),o.indexOf(right)),s:`«${it[0]}»: **${right[1]}**. ${it[2]}`}}const[q,o,w]=r.pick(BANK[t]);return{k:q,p:one(r,q,o),s:`${q} **${o[0]}.** ${w}`}}
function testQ(r,ts,n,title){const seen=new Set(),L=[];let i=0;while(L.length<n){const x=testItem(r,ts[i%ts.length]);if(seen.has(x.k))continue;seen.add(x.k);L.push(x);i++}return{title,body:'Marca una sola respuesta en cada pregunta.',parts:L.map((x,i)=>({...x.p,label:`${i+1}. ${x.p.label}`})),sol:L.map((x,i)=>`- ${i+1}. ${x.s}`).join('\n')}}
for(const t of['T1','T2','T3','T4','T5'])gen('teoria-'+t,t,'Test del tema '+t[1],r=>testQ(r,[t],8,'Test del tema '+t[1]));
gen('teoria-final','TX','Test de toda la asignatura',r=>testQ(r,r.shuffle(['T1','T2','T3','T4','T5']),10,'Test de toda la asignatura'));
// ── desarrollo
const openPart=(label,rubric,w=1)=>({t:'open',label,rubric,w});
for(const t in OPENQ)gen('desarrollo-'+t,t,'Pregunta de desarrollo',r=>{const[n,q,ru,s]=r.pick(OPENQ[t]);return{title:n,body:q,parts:[openPart('Tu respuesta',ru)],sol:s}});
// ── tema 1
gen('archi-caso','T1','Capas y aspectos de un caso',r=>{const S=r.pick([['una aseguradora',['Asegurado',0,2],['Tramitar siniestro',0,1],['Siniestro (concepto que manejan los empleados)',0,0],['Aplicación CRM',1,2],['Función «Buscar cliente» del CRM',1,1],['Registro de cliente en la aplicación',1,0],['Servidor',2,2],['Servicio de copia de archivos del sistema operativo',2,1],['Archivo ejecutable instalado',2,0]],['una biblioteca',['Lector',0,2],['Prestar un libro',0,1],['Préstamo (concepto del reglamento)',0,0],['Aplicación de catálogo',1,2],['Función «Buscar por autor»',1,1],['Ficha digital del libro en la aplicación',1,0],['Router y red del edificio',2,2],['Servicio de base de datos del servidor',2,1],['Fichero de la base de datos',2,0]]]);const it=r.shuffle(S.slice(1)).slice(0,5);const L=['Negocio','Aplicación','Tecnología'],A=['Estructura pasiva','Comportamiento','Estructura activa'];return{title:'ArchiMate en '+S[0],body:`Se describe la arquitectura empresarial de ${S[0]}. Coloca cada elemento en su celda de la matriz de ArchiMate.`,parts:[{t:'sort',label:'¿En qué capa está?',cats:L,items:it.map(x=>[x[0],x[1]])},{t:'sort',label:'¿Qué aspecto es?',cats:A,items:it.map(x=>[x[0],x[2]])}],sol:'**Estructura activa** es quien actúa, **comportamiento** es lo que hace y **estructura pasiva** es aquello sobre lo que actúa.\n'+it.map(x=>`- ${x[0]}: ${L[x[1]].toLowerCase()}, ${A[x[2]].toLowerCase()}.`).join('\n')}});
gen('sbvr','T1','Términos, hechos y reglas',r=>{const D=r.pick([['un gimnasio',['Socio','Cuota','Clase dirigida'],['El socio paga una cuota','El socio reserva una clase dirigida'],['Es obligatorio que el socio tenga la cuota pagada para reservar una clase','Está prohibido reservar más de dos clases el mismo día']],['un alquiler de coches',['Conductor','Alquiler','Sucursal'],['El alquiler incluye un conductor','El coche se recoge en una sucursal'],['Es obligatorio que cada conductor tenga permiso en vigor','Está prohibido que un conductor sancionado figure en un alquiler']],['una clínica',['Paciente','Consulta','Receta'],['El paciente acude a una consulta','La consulta genera una receta'],['Es obligatorio que toda receta la firme un médico','Está prohibido dar dos consultas a la misma hora al mismo médico']]]);const it=r.shuffle([...D[1].map(x=>[x,0]),...D[2].map(x=>[x,1]),...D[3].map(x=>[x,2])]).slice(0,6);return{title:'Vocabulario de negocio',body:`En ${D[0]}, clasifica cada expresión según SBVR.`,parts:[{t:'sort',label:'Término, hecho o regla',cats:['Término','Hecho','Regla'],items:it},one(r,'¿En qué orden se construyen?',['Términos, hechos, reglas','Reglas, hechos, términos','Hechos, términos, reglas'])],sol:'Un **término** es un concepto. Un **hecho** relaciona términos. Una **regla** añade obligación o prohibición a los hechos. Se construyen en ese orden.'}});
gen('dmn','T1','Tabla de decisión (DMN)',r=>{const a=r.pick([18,21,25]),lim=r.pick([100,150,200]),d1=r.int(1,3)*5,d2=d1+r.int(1,3)*5,d3=d2+r.int(1,3)*5;const f=(e,g)=>e<a?(g<lim?0:d1):(g<lim?d2:d3);const C=range(0,4).map(()=>[r.int(a-6,a+15),lim+r.int(-8,9)*10]);C[0]=[a,lim];return{title:'Lee una tabla de decisión',body:`Una tienda decide el descuento con esta tabla. Cada fila es una regla y solo se cumple una.`,node:()=>h('div.scroll',h('table.t',h('tr',['Regla','Edad','Gasto','Descuento'].map(x=>h('th',x))),[['1','< '+a,'< '+lim+' €','0 %'],['2','< '+a,'≥ '+lim+' €',d1+' %'],['3','≥ '+a,'< '+lim+' €',d2+' %'],['4','≥ '+a,'≥ '+lim+' €',d3+' %']].map(x=>h('tr',x.map(y=>h('td',y)))))),parts:C.map(([e,g])=>num(`Descuento (%) para un cliente de ${e} años que gasta ${g} €`,f(e,g))),sol:'Busca la única fila cuyas **dos** condiciones se cumplen. Cuidado con los límites: ≥ incluye el valor exacto.\n'+C.map(([e,g])=>`- ${e} años y ${g} €: ${e<a?'< '+a:'≥ '+a} y ${g<lim?'< '+lim:'≥ '+lim}, ${f(e,g)} %.`).join('\n')}});
// ── tema 2
gen('estrella','T2','Esquema en estrella',r=>{const S=r.pick([['una cadena de hoteles','ingresos y noches vendidas',[['Ingresos (€)',0],['Noches vendidas',0],['Hotel',1],['Fecha',1],['Tipo de habitación',1],['Ciudad del hotel',2],['Mes',2],['Número de camas de la habitación',2]]],['una universidad','matrículas y tasas cobradas',[['Tasas cobradas (€)',0],['Número de matrículas',0],['Asignatura',1],['Curso académico',1],['Estudiante',1],['Créditos de la asignatura',2],['Provincia del estudiante',2],['Departamento de la asignatura',2]]],['una empresa de transporte','kilómetros y paquetes entregados',[['Kilómetros recorridos',0],['Paquetes entregados',0],['Vehículo',1],['Ruta',1],['Día',1],['Matrícula del vehículo',2],['Provincia de la ruta',2],['Trimestre',2]]],['una plataforma de música','reproducciones y minutos escuchados',[['Reproducciones',0],['Minutos escuchados',0],['Canción',1],['Usuario',1],['Fecha',1],['Género de la canción',2],['País del usuario',2],['Año',2]]]]);const it=r.shuffle(S[2]).slice(0,7);const z=[r.int(2,9)*10,r.pick([12,52,365]),r.int(3,8)];return{title:'Diseña la estrella',body:`${S[0][0].toUpperCase()+S[0].slice(1)} quiere analizar ${S[1]}. Coloca cada dato en un esquema en estrella.`,parts:[{t:'sort',label:'¿Qué papel tiene cada dato?',cats:['Medida (tabla de hechos)','Dimensión','Atributo de una dimensión'],items:it},one(r,'¿Cuál es la clave primaria de la tabla de hechos?',['La combinación de las claves de todas las dimensiones','La medida más importante','La clave de la dimensión tiempo','El nombre de cada dimensión']),num(`Si las tres dimensiones tienen ${z[0]}, ${z[1]} y ${z[2]} valores, ¿cuántas filas puede tener como máximo la tabla de hechos?`,z[0]*z[1]*z[2])],sol:`Las **medidas** se suman o se promedian. Las **dimensiones** son los ejes por los que cortas el cubo. Los **atributos** describen una dimensión y permiten agrupar.\nCada fila de hechos es una celda del cubo: como máximo ${z[0]} × ${z[1]} × ${z[2]} = ${z[0]*z[1]*z[2]}.`}});
gen('olap','T2','Operaciones sobre un cubo',r=>{const P=['Café','Té'],Z=['Norte','Sur','Este'],Y=['2025','2026'];const V=P.map(()=>Z.map(()=>Y.map(()=>r.int(2,30)*5)));const all=(f)=>{let s=0;V.forEach((a,i)=>a.forEach((b,j)=>b.forEach((v,k)=>{if(f(i,j,k))s+=v})));return s};const p=r.int(0,1),z=r.int(0,2),y=r.int(0,1);return{title:'Consulta el cubo de ventas',body:'Ventas en miles de euros por producto, zona y año.',node:()=>grid({corner:'',cols:Z.flatMap(a=>Y.map(b=>a+' '+b)),rows:P,get:(i,j)=>V[i][j>>1][j%2]}),parts:[num(`Ventas de ${P[p]} en la zona ${Z[z]} (los dos años)`,all((i,j)=>i===p&&j===z)),num(`Ventas de ${Y[y]} en todas las zonas y productos`,all((i,j,k)=>k===y)),num('Total del cubo',all(()=>true)),one(r,'Pasas de ver ventas por año a ver ventas por mes. ¿Qué operación es?',['Drill-down','Roll-up','Totalización']),one(r,'Pasas de ver ventas por zona a ver solo el total del país. ¿Qué operación es?',['Roll-up','Drill-down','Extracción'])],sol:`- Fija ${P[p]} y ${Z[z]}, y suma los dos años: ${V[p][z].join(' + ')} = ${all((i,j)=>i===p&&j===z)}.\n- Suma las ${P.length*Z.length} celdas de ${Y[y]}: ${all((i,j,k)=>k===y)}.\n- Total: ${all(()=>true)}.\n- **Drill-down** baja al detalle. **Roll-up** sube, agregando.`}});
gen('etl-tabla','T2','Transforma los datos (ETL)',r=>{const R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];const N=r.shuffle([['Ana','Gil'],['Leo','Ruiz'],['Eva','Sanz'],['Hugo','Vera'],['Inés','Mora']]).slice(0,3);const rows=N.map(([a,b])=>({a,b,m:r.int(1,12),q:r.int(2,20),p:r.int(1,19)*.5+.25}));const pad=x=>String(x).padStart(2,'0');return{title:'Fase de transformación',body:'La fuente trae el mes en números romanos, el nombre separado y no trae el importe. Rellena las filas tal como deben cargarse en el almacén.',node:()=>grid({corner:'',cols:['Nombre','Apellido','Mes','Unidades','Precio (€)'],rows:rows.map((_,i)=>'Fila '+(i+1)),get:(i,j)=>[rows[i].a,rows[i].b,R[rows[i].m-1],rows[i].q,fmt(rows[i].p)][j]}),parts:[{t:'tab',w:2,wide:true,label:'Tabla transformada',cols:['Cliente (Apellido Nombre)','Mes (número)','Importe (€)'],rows:rows.map((_,i)=>'Fila '+(i+1)),ans:rows.map(x=>[x.b+' '+x.a,x.m,x.q*x.p])},{t:'sort',label:'¿Qué tipo de transformación es cada columna?',cats:['Modificación','Combinación','Totalización'],items:[['Cliente',1],['Mes',0],['Importe',2]]}],sol:`Combinación: junta dos campos. Modificación: cambia el formato. Totalización: calcula un valor nuevo.\n`+rows.map(x=>`- ${x.b} ${x.a}, mes ${x.m}, ${x.q} × ${fmt(x.p)} = ${fmt(x.q*x.p)} €`).join('\n')}});
// ── tema 3
const CASOS=[
['Reclamación de una aerolínea','Una pasajera reclama en la web por un retraso. Atención al cliente comprueba los datos del vuelo con operaciones. Si corresponde, finanzas ordena la compensación al banco. Si no, se le envía una carta explicando el motivo.',['Actores: pasajera, atención al cliente, operaciones, finanzas y banco','Cliente del proceso: la pasajera','Valor para el cliente: una respuesta justa y rápida, con su compensación','Resultados: compensada, rechazada con motivo, y también abandono o reclamación por otra vía','Medidas: días hasta resolver, porcentaje de casos reabiertos, coste por caso'],'Actores: pasajera, atención al cliente, operaciones, finanzas y banco. Cliente: la pasajera (la aerolínea también gana, porque conserva a un cliente). Valor: saber pronto si le corresponde y cobrarlo. Resultados: compensación pagada, rechazo razonado o reclamación por otra vía. Medidas: tiempo de ciclo, casos reabiertos, coste.'],
['Reparación de un portátil','Un cliente deja su portátil en una tienda. La tienda lo manda al taller, que diagnostica y prepara un presupuesto. El cliente acepta o rechaza. Si acepta, el taller pide las piezas al proveedor y repara. La tienda avisa y cobra al entregar.',['Actores: cliente, tienda, taller y proveedor de piezas','Cliente del proceso: el dueño del portátil','Valor: portátil funcionando, con precio conocido antes de pagar','Resultados: reparado, presupuesto rechazado, sin reparación posible','Medidas: días de reparación, porcentaje de presupuestos aceptados, averías repetidas'],'Actores: cliente, tienda, taller y proveedor. Cliente: el dueño. Valor: recuperar el equipo con un precio acordado. Resultados: reparado y cobrado, presupuesto rechazado, irreparable. Medidas: días hasta la entrega, presupuestos aceptados, averías repetidas.'],
['Alquiler de un piso','Una persona pide visitar un piso. La agencia organiza la visita con el dueño. Si le interesa, presenta su documentación, un seguro analiza su solvencia y el dueño decide. La agencia prepara el contrato y cobra su comisión.',['Actores: persona interesada, agencia, dueño y aseguradora','Clientes: la persona interesada y el dueño','Valor: un piso adecuado para una, un inquilino solvente para el otro','Resultados: contrato firmado, visita sin interés, solvencia rechazada, dueño que no acepta','Medidas: días hasta firmar, visitas por contrato, impagos'],'Actores: persona interesada, agencia, dueño y aseguradora. Hay **dos** clientes: quien alquila y el dueño. Valor: piso adecuado e inquilino solvente. Resultados: contrato firmado, falta de interés, rechazo por solvencia, negativa del dueño. Medidas: días hasta firmar, visitas por contrato, impagos.'],
['Prácticas en empresa','Una estudiante solicita una plaza. La oficina de prácticas comprueba los requisitos y envía su currículum a la empresa. La empresa la entrevista y decide. Si es que sí, la tutora firma el convenio y al final evalúa la memoria.',['Actores: estudiante, oficina de prácticas, empresa y tutora','Clientes: la estudiante y la empresa','Valor: experiencia y créditos; una persona formada','Resultados: prácticas aprobadas, sin requisitos, no seleccionada, abandono, memoria suspensa','Medidas: tiempo hasta empezar, porcentaje de plazas cubiertas, satisfacción'],'Actores: estudiante, oficina, empresa y tutora. Clientes: estudiante y empresa. Valor: experiencia y créditos para una, talento para la otra. Resultados: aprobadas, sin requisitos, no seleccionada, abandono, memoria suspensa. Medidas: tiempo hasta empezar, plazas cubiertas, satisfacción.']];
gen('analiza','T3','Analiza un proceso',r=>{const[n,t,ru,s]=r.pick(CASOS);return{title:n,body:`${t}\nIdentifica actores, clientes, valor entregado, resultados posibles y medidas de rendimiento.`,parts:[openPart('Tu análisis',ru)],sol:s+'\n**Truco**: busca siempre los resultados malos. Son los que más se olvidan.'}});
gen('mejora','T3','As-is, to-be y retorno',r=>{const n=r.int(4,20)*50,a=r.int(30,60),b=a-r.int(10,22),c=r.pick([20,24,30]),inv=r.int(8,40)*1000;const sm=n*(a-b)/60*c;return{title:'¿Compensa el cambio?',body:`Un proceso se ejecuta ${n} veces al mes. Hoy (as-is) cada caso ocupa ${a} minutos de trabajo. El rediseño (to-be) lo baja a ${b} minutos. La hora de trabajo cuesta ${c} € y el proyecto BPM, ${fmt(inv)} €.`,parts:[num('Horas de trabajo ahorradas al mes',n*(a-b)/60),num('Ahorro mensual en euros',sm),num('Meses hasta recuperar la inversión (dos decimales)',inv/sm),num('Reducción del tiempo de trabajo por caso, en %',(a-b)/a*100)],sol:`1. ${n} × (${a} − ${b}) / 60 = ${fmt(n*(a-b)/60)} horas.\n2. × ${c} €/h = ${fmt(sm,2)} € al mes.\n3. Retorno: ${fmt(inv)} / ${fmt(sm,2)} = **${fmt(inv/sm,2)} meses**. La media citada en clase es de 8 a 12 meses.\n4. (${a} − ${b}) / ${a} = ${fmt((a-b)/a*100,1)} %.`}});
// ── tema 4: modelos correctos de los que nacen los errores
const BASES={
pedido:`c caja 0 0.7 Cliente
p pool 1.3 3.6 Atender pedido
s inicio:mensaje 0 1.5 Pedido recibido
a tarea:usuario 1 1.5 Comprobar existencias
g xor 2.1 1.5 ¿Hay existencias?
n and 3.2 1.5
b tarea 4.3 1.5 Preparar paquete
d tarea 4.3 2.6 Emitir factura
j and 5.4 1.5
e tarea:envio 6.5 1.5 Enviar paquete
f fin 7.6 1.5 Pedido enviado
r tarea:envio 3.2 3.7 Rechazar pedido
f2 fin 4.3 3.7 Pedido rechazado
s -> a
a -> g
g -> n : Sí
g -> r : No
n -> b
n -> d
b -> j
d -> j
j -> e
e -> f
r -> f2
c => s : pedido
e => c : paquete`,
prestamo:`c caja 0 0.7 Socio
p pool 1.3 2.6 Prestar libro
s inicio:mensaje 0 1.5 Petición recibida
a tarea:usuario 1 1.5 Buscar ficha del socio
g xor 2.1 1.5 ¿Está al día?
b tarea:usuario 3.2 1.5 Registrar préstamo
e tarea:envio 4.4 1.5 Entregar libro
f fin 5.5 1.5 Libro prestado
r tarea:envio 3.2 2.7 Avisar de la sanción
f2 fin 5.5 2.7 Petición denegada
s -> a
a -> g
g -> b : Sí
g -> r : No
b -> e
e -> f
r -> f2
c => s : petición
e => c : libro`,
incidencia:`c caja 0 0.7 Usuario
p pool 1.3 3.6 Resolver incidencia
l1 carril 1.3 1.2 Soporte
l2 carril 2.5 2.4 Técnico
s inicio:mensaje 0 1.4 Incidencia recibida
a tarea:usuario 1 1.4 Clasificar incidencia
b tarea:usuario 2.2 2.6 Diagnosticar
g xor 3.3 2.6 ¿Requiere pieza?
o tarea:servicio 4.4 3.8 Pedir pieza
j xor 5.5 2.6
d tarea:manual 6.6 2.6 Reparar
e tarea:envio 7.7 1.4 Avisar al usuario
f fin 8.8 1.4 Incidencia resuelta
s -> a
a -> b
b -> g
g -> j : No
g -> o : Sí
o -> j
j -> d
d -> e
e -> f
c => s : aviso
e => c : solución`,
viaje:`c caja 0 0.7 Viajero
p pool 1.3 3.6 Organizar viaje
s inicio:mensaje 0 2.6 Solicitud recibida
a tarea:usuario 1 2.6 Preparar propuesta
n and 2.1 2.6
v tarea:servicio 3.2 1.6 Reservar vuelo
h tarea:servicio 3.2 2.6 Reservar hotel
k tarea:servicio 3.2 3.7 Contratar seguro
j and 4.3 2.6
e tarea:envio 5.4 2.6 Enviar documentación
f fin 6.5 2.6 Viaje organizado
s -> a
a -> n
n -> v
n -> h
n -> k
v -> j
h -> j
k -> j
j -> e
e -> f
c => s : solicitud
e => c : billetes`};
const MUT=[
['msg-dentro',(M,r)=>{const F=M.flows.map((f,i)=>i).filter(i=>M.flows[i].t==='seq'&&isAct(M.by[M.flows[i].a])&&isAct(M.by[M.flows[i].b]));const i=r.pick(F.length?F:M.flows.map((f,i)=>i).filter(i=>M.flows[i].t==='seq'&&!isGw(M.by[M.flows[i].b])&&!isGw(M.by[M.flows[i].a])));M.flows[i].t='msg';M.flows[i].label='';return[['#'+i],'Hay un flujo de mensaje entre dos elementos del mismo contenedor.','Debe ser un flujo de secuencia, con línea continua.']}],
['seq-fuera',(M,r)=>{const i=r.pick(range(0,M.flows.length).filter(i=>M.flows[i].t==='msg'));M.flows[i].t='seq';return[['#'+i],'Un flujo de secuencia cruza la frontera de un contenedor.','Entre participantes, flujo de mensaje.']}],
['seq-inicio',(M,r)=>{const a=r.pick(M.nodes.filter(n=>n.t==='tarea'));M.flows.push({a:a.id,b:'s',t:'seq',label:'',o:{abajo:true}});return[['#'+(M.flows.length-1),'s'],'Un flujo de secuencia entra en el evento de inicio.','Un inicio no tiene entradas. Si hay que repetir, vuelve a la primera actividad.']}],
['union',(M,r)=>{const j=M.nodes.find(n=>n.id==='j');if(!j)return null;const w=j.t;j.t=w==='and'?'xor':'and';const g=w==='and'?'n':'g';return[['j',g],w==='and'?'Los caminos se abren en paralelo y se juntan con un nodo exclusivo.':'Se elige un solo camino, pero la unión es paralela y espera a los dos.',w==='and'?'Lo que sigue se haría varias veces: une con un nodo paralelo.':'El proceso se bloquea: une con un nodo exclusivo.']}],
['fin-sale',(M,r)=>{const f=r.pick(M.nodes.filter(n=>n.t==='fin'));const b=r.pick(M.nodes.filter(n=>n.t==='tarea'));M.flows.push({a:f.id,b:b.id,t:'seq',label:'',o:{abajo:true}});return[['#'+(M.flows.length-1),f.id],'Un flujo de secuencia sale de un evento de fin.','De un fin no sale nada: si el proceso sigue, no era el final.']}],
['envio',(M,r)=>{const e=M.by.e;e.k='recepcion';const i=M.flows.findIndex(f=>f.t==='msg'&&f.a==='e');return[['e','#'+i],'Una tarea de recepción está enviando un mensaje.','Debe ser una tarea de envío, con el sobre negro.']}],
['asoc',(M,r)=>{const i=r.pick(range(0,M.flows.length).filter(i=>M.flows[i].t==='seq'&&M.by[M.flows[i].a].t==='tarea'));M.flows[i].t='aso';return[['#'+i],'Una asociación une dos objetos de flujo.','El orden se marca con flujo de secuencia. La asociación es para datos y anotaciones.']}]];
function mutate(r,n){for(;;){const k=r.pick(Object.keys(BASES));const M=bpParse(BASES[k]);const E=[],used=new Set(),names=[];for(const[id,f]of r.shuffle(MUT)){if(E.length>=n)break;const T=bpText(M);const e=f(M,r);if(!e||e[0].some(i=>used.has(i))){const Z=bpParse(T);Object.assign(M,Z);continue}e[0].forEach(i=>used.add(i));E.push({ids:e[0],m:e[1],fix:e[2]});names.push(id)}if(E.length===n){const src=bpText(M);if(!bpParse(src).errs.length)return{src,E,base:k}}}}
gen('caza','T4','Encuentra los errores del diagrama',r=>{const n=r.int(2,3);const{src,E,base}=mutate(r,n);return{title:'Errores en un diagrama BPMN',body:`Este diagrama tiene ${n} errores. Pulsa los elementos o las flechas que estén mal. Marcar de más resta.`,parts:[{t:'hunt',label:'Marca los errores',src,errs:E}],sol:E.map(e=>`- ${e.m} **${e.fix}**`).join('\n')+'\nVersión correcta:',solBp:BASES[base]}});
gen('simbolo','T4','Reconoce los símbolos',r=>{const P=[['inicio','','Evento de inicio'],['fin','','Evento de fin'],['fin','terminar','Evento de fin de terminación'],['inter','mensaje','Evento intermedio que captura un mensaje'],['lanza','mensaje','Evento intermedio que lanza un mensaje'],['inter','temporal','Evento intermedio temporal'],['inicio','condicional','Evento de inicio condicional'],['inter','enlace','Evento intermedio de enlace (captura)'],['fin','error','Evento de fin de error'],['lanza','senal','Evento intermedio que lanza una señal'],['fin','mensaje','Evento de fin de mensaje'],['inicio','mensaje','Evento de inicio de mensaje'],['fin','escalado','Evento de fin de escalado'],['fin','compensacion','Evento de fin de compensación'],['xor','','Nodo exclusivo'],['and','','Nodo paralelo'],['or','','Nodo inclusivo'],['eventos','','Nodo exclusivo basado en eventos'],['complejo','','Nodo complejo'],['dato','','Objeto de datos'],['almacen','','Almacén de datos'],['tarea','usuario','Tarea de usuario'],['tarea','manual','Tarea manual'],['tarea','servicio','Tarea de servicio'],['tarea','envio','Tarea de envío'],['tarea','recepcion','Tarea de recepción'],['tarea','regla','Tarea de regla de negocio'],['tarea','script','Tarea de script'],['sub','','Subproceso colapsado'],['llamada','','Actividad de llamada']];const S=r.shuffle(P).slice(0,6);const near=p=>r.shuffle(P.filter(x=>x!==p&&(x[0]===p[0]||isGw({t:x[0]})&&isGw({t:p[0]})||isEv({t:x[0]})&&isEv({t:p[0]})))).slice(0,3);return{title:'Símbolos de BPMN',body:'¿Qué es cada símbolo?',node:()=>h('div.row',{style:{gap:'1.4rem'}},S.map((p,i)=>h('figure',{style:{margin:0,textAlign:'center'}},symb(p[0],p[1],'',{z:1.3,alt:'Símbolo '+(i+1)}),h('figcaption',h('b',String(i+1)))))),parts:S.map((p,i)=>{let n=near(p);if(n.length<3)n=n.concat(r.shuffle(P.filter(x=>x!==p&&!n.includes(x))).slice(0,3-n.length));return one(r,`Símbolo ${i+1}`,[p[2],...n.map(x=>x[2])])}),sol:S.map((p,i)=>`- ${i+1}. **${p[2]}**`).join('\n')+'\nReglas: borde fino, inicio; doble, intermedio; grueso, fin. Icono en blanco captura; en negro, lanza.'}});
gen('eventos-tabla','T4','¿Existe ese evento?',r=>{const K=Object.keys(EVOK).filter(k=>k!=='general');const L=[];const s=new Set();while(L.length<6){const k=r.pick(K),c=r.int(0,7);if(s.has(k+c))continue;const ok=EVOK[k][c]==='1';if(L.filter(x=>x[1]===ok).length>=3)continue;s.add(k+c);L.push([`**${EVK[k]}**: ${EVCOL[c].toLowerCase()}`,ok])}return{title:'Eventos que existen y eventos inventados',body:'BPMN no permite todas las combinaciones de clase y posición.',parts:[many(r,'Marca solo las combinaciones que existen',L)],sol:L.map(([t,o])=>`- ${t}: ${o?'existe':'**no existe**'}`).join('\n')+'\nPara razonarlo: el **tiempo** y las **condiciones** solo se capturan, nunca se lanzan. El **error** solo se captura en un borde o en el inicio de un subproceso de evento. **Terminación** solo es fin. **Cancelación** solo existe en transacciones. **Enlace** es solo intermedio.'}});
gen('nodos-efecto','T4','¿Qué pasa tras abrir y unir?',r=>{const n=r.int(2,4);const S=[['and','and','El AND abre '+n+' caminos y el AND los espera a todos.',0],['xor','xor','El XOR elige uno y el XOR lo deja pasar.',0],['or','or','El OR abre los que hagan falta y el OR espera solo a esos.',0],['and','xor',`El AND crea ${n} tokens y el XOR deja pasar cada uno.`,1],['xor','and','Solo llega un token y el AND espera a todos.',2],['or','xor','Pueden abrirse varios caminos y el XOR deja pasar cada uno.',3],['or','and','Si no se abren todos los caminos, el AND espera para siempre.',4]];const s=r.pick(S);const O=['Se ejecuta exactamente una vez',`Se ejecuta ${n} veces`,'Nunca se ejecuta: el proceso se bloquea',`Se ejecuta entre 1 y ${n} veces, según los caminos abiertos`,'Solo se ejecuta si se abren todos los caminos; si no, se bloquea'];const L='ABCD'.slice(0,n).split('');const mid=(n-1)/2;const src=`i inicio 0 ${mid}\nx ${s[0]} 1 ${mid}\n${L.map((l,k)=>`${l} tarea 2.1 ${k} Tarea ${l}`).join('\n')}\ny ${s[1]} 3.2 ${mid}\nz tarea 4.3 ${mid} Tarea Z\nw fin 5.4 ${mid}\ni -> x\n${L.map(l=>`x -> ${l}\n${l} -> y`).join('\n')}\ny -> z\nz -> w`;const tot=s[0]==='and'?n+(s[3]===0?1:n):s[0]==='xor'?1+(s[3]===0?1:0):null;return{title:'Bifurcación y unión',body:'Sigue los tokens con el dedo antes de responder.',bp:src,parts:[one(r,'¿Qué ocurre con la Tarea Z?',[O[s[3]],...O.filter((_,i)=>i!==s[3])]),...(tot!=null?[num('¿Cuántas ejecuciones de tarea hay en total, contando la Z?',tot)]:[]),one(r,'¿Está bien construido?',s[3]===0?['Sí','No, por bloqueo','No, por repetición']:s[3]===2||s[3]===4?['No, por bloqueo','Sí','No, por repetición']:['No, por repetición','Sí','No, por bloqueo'])],sol:s[2]+` La Tarea Z: **${O[s[3]].toLowerCase()}**.\nRegla práctica: **une con el mismo tipo de nodo con el que abriste**.`}});
gen('conexiones','T4','¿Qué flecha va aquí?',r=>{const A=[['una tarea y la siguiente, en el mismo compartimento',0],['una tarea de un compartimento y otra de otro, en el mismo contenedor',0],['un evento de inicio y la primera tarea',0],['una tarea de envío y un contenedor de caja negra',1],['un contenedor externo y un evento de inicio de mensaje',1],['una tarea de tu empresa y una tarea de recepción del cliente (otro contenedor)',1],['una tarea y el objeto de datos que produce',2],['una anotación y la tarea que explica',2],['una tarea y un almacén de datos',2],['un nodo paralelo y un contenedor externo',3],['un evento de fin y una tarea del mismo proceso',3],['una tarea normal y un evento de inicio del mismo proceso',3],['una tarea y otra que está dentro de un subproceso distinto',3],['un nodo exclusivo y una tarea del mismo proceso',0]];const it=r.shuffle(A).slice(0,7);const C=['Flujo de secuencia','Flujo de mensaje','Asociación','Ninguna: no se puede'];return{title:'Reglas de conexión',body:'Elige la flecha correcta, en el sentido en que se lee, para unir cada pareja.',parts:[{t:'sort',label:'De lo primero a lo segundo',cats:C,items:it.map(([t,c])=>[t[0].toUpperCase()+t.slice(1),c])}],sol:it.map(([t,c])=>`- ${t}: **${C[c].toLowerCase()}**`).join('\n')+'\nSecuencia: dentro del contenedor. Mensaje: entre contenedores y nunca con nodos. Asociación: datos y anotaciones.'}});
const TRAZ=[`i inicio 0 0.5
a tarea 1 0.5 A
g and 2 0.5
b tarea 3 0 B
c tarea 3 1 C
j and 4 0.5
d tarea 5 0.5 D
f fin 6 0.5
i -> a
a -> g
g -> b
g -> c
b -> j
c -> j
j -> d
d -> f`,`i inicio 0 0.5
a tarea 1 0.5 A
g xor 2 0.5
b tarea 3 0 B
c tarea 3 1 C
j xor 4 0.5
d tarea 5 0.5 D
f fin 6 0.5
i -> a
a -> g
g -> b
g -> c
b -> j
c -> j
j -> d
d -> f`,`i inicio 0 0.5
a tarea 1 0.5 A
m xor 2 0.5
b tarea 3 0.5 B
q xor 4 0.5 ¿Correcto?
c tarea 5 0.5 C
f fin 6 0.5
i -> a
a -> m
m -> b
b -> q
q -> c : Sí
q -> m : No {abajo}
c -> f`,`i inicio 0 0.5
g and 1 0.5
a tarea 2 0 A
b tarea 3.1 0 B
c tarea 2 1 C
j and 4.2 0.5
d tarea 5.3 0.5 D
f fin 6.3 0.5
i -> g
g -> a
a -> b
g -> c
b -> j
c -> j
j -> d
d -> f`,`i inicio 0 0.5
a tarea 1 0.5 A
g or 2 0.5
b tarea 3 0 B
c tarea 3 1 C
j or 4 0.5
d tarea 5 0.5 D
f fin 6 0.5
i -> a
a -> g
g -> b
g -> c
b -> j
c -> j
j -> d
d -> f`];
function traces(r,src,n){const M=bpParse(src);const ok=new Set(),no=new Set();let g=0;while((ok.size<2||ok.size+no.size<n)&&g++<400){const t=bpRandom(M,r);const s=t.join('');if(s.length>8)continue;if(ok.size<Math.ceil(n/2))ok.add(s);const u=t.slice();const k=r.int(0,3);if(k===0&&u.length>2)u.splice(r.int(0,u.length-1),1);else if(k===1){const i=r.int(0,u.length-2);[u[i],u[i+1]]=[u[i+1],u[i]]}else if(k===2)u.splice(r.int(0,u.length),0,r.pick([...'ABCD'].filter(x=>src.includes('0'+' '+x)||src.includes(' '+x+'\n'))));else u.pop();const w=u.join('');if(w&&bpReplay(M,u)>=0&&no.size+ok.size<n)no.add(w)}return{ok:[...ok],no:[...no],M}}
const whyTrace=(M,t)=>{const i=bpReplay(M,[...t]);return i<0?'encaja':i>=t.length?'se queda sin terminar':`falla en la posición ${i+1}, la «${t[i]}»`};
gen('trazas','T4','¿Qué recorridos son posibles?',r=>{const src=r.pick(TRAZ);const{ok,no,M}=traces(r,src,6);return{title:'Recorridos posibles',body:'Cada recorrido es la lista de tareas en el orden en que terminan.',bp:src,parts:[many(r,'Marca todos los que el modelo permite',[...ok.map(x=>[x.split('').join(' → '),true]),...no.map(x=>[x.split('').join(' → '),false])])],sol:[...ok,...no].map(t=>`- ${t.split('').join(' → ')}: ${whyTrace(M,t)}`).join('\n')}});
// comprobaciones sobre un modelo dibujado
const mOut=(M,n)=>M.flows.filter(f=>f.t==='seq'&&f.a===n.id).length,mIn=(M,n)=>M.flows.filter(f=>f.t==='seq'&&f.b===n.id).length;const has=(t,k)=>M=>M.nodes.some(n=>[].concat(t).includes(n.t)&&(!k||n.k===k));const split=t=>M=>M.nodes.some(n=>n.t===t&&mOut(M,n)>1),join=t=>M=>M.nodes.some(n=>n.t===t&&mIn(M,n)>1);const acts=n=>M=>M.nodes.filter(isAct).length>=n;const ends=n=>M=>M.nodes.filter(x=>x.t==='fin').length>=n;const ext=M=>M.pools.some(p=>p.black)&&M.flows.some(f=>f.t==='msg');const back=M=>M.nodes.some(n=>n.mk.includes('ciclo'))||(()=>{const A={};M.flows.forEach(f=>f.t==='seq'&&(A[f.a]=A[f.a]||[]).push(f.b));const c={};const d=n=>{c[n]=1;for(const m of A[n]||[]){if(c[m]===1||!c[m]&&d(m))return true}c[n]=2;return false};return M.nodes.some(n=>!c[n.id]&&d(n.id))})();
const MODELA=[
['Préstamo de un libro','Llega la petición de un socio. La bibliotecaria comprueba si el socio está al día. Si lo está, registra el préstamo y entrega el libro. Si no, le avisa de la sanción. En los dos casos el proceso termina.',[['Empieza con un evento de inicio de mensaje',has('inicio','mensaje')],['Un nodo exclusivo separa los dos casos',split('xor')],['Hay dos finales distintos',ends(2)],['Al menos cuatro actividades',acts(4)],['El socio es un participante externo con flujos de mensaje',ext]],'prestamo'],
['Organización de un viaje','Una agencia recibe una solicitud y prepara una propuesta. Después reserva el vuelo, reserva el hotel y contrata el seguro, a la vez y sin orden. Cuando todo está listo envía la documentación al viajero.',[['Empieza con un evento de inicio de mensaje',has('inicio','mensaje')],['Un nodo paralelo abre las tres gestiones',split('and')],['Un nodo paralelo las sincroniza',join('and')],['Al menos cinco actividades',acts(5)],['El viajero es un participante externo con flujos de mensaje',ext]],'viaje'],
['Oferta de trabajo','Recursos humanos envía una oferta a una candidata y espera. Si llega su aceptación, prepara el contrato y termina. Si pasan 5 días sin respuesta, cierra la oferta y termina.',[['Usa un nodo basado en eventos',split('eventos')],['Espera la respuesta con un evento de mensaje (o tarea de recepción)',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='mensaje'||n.k==='recepcion')],['Espera el plazo con un evento temporal',has('inter','temporal')],['Hay dos finales distintos',ends(2)],['La candidata es un participante externo con flujos de mensaje',ext]],`c caja 0 0.7 Candidata
p pool 1.3 2.6 Ofrecer un puesto
s inicio 0 1.5 Candidata elegida
o tarea:envio 1 1.5 Enviar oferta
e eventos 2.2 1.5
m inter:mensaje 3.4 1.5 Aceptación recibida
t inter:temporal 3.4 2.7 5 días
k tarea:usuario 4.6 1.5 Preparar contrato
f fin 5.7 1.5 Contrato preparado
x tarea:usuario 4.6 2.7 Cerrar oferta
f2 fin 5.7 2.7 Oferta caducada
s -> o
o -> e
e -> m
e -> t
m -> k
k -> f
t -> x
x -> f2
o => c : oferta
c => m : aceptación`],
['Montaje con plazo','Un taller monta un mueble. Si el montaje tarda más de 8 horas, se interrumpe y se avisa al encargado, y ahí acaba. Si termina a tiempo, se inspecciona y se termina.',[['El montaje tiene un evento de borde temporal que interrumpe',has('borde','temporal')],['Hay dos finales distintos',ends(2)],['Al menos tres actividades',acts(3)]],`p pool 0 2.6 Montar mueble
s inicio 0 0.3 Orden de montaje
m tarea:manual 1.2 0.3 Montar mueble
b borde:temporal@m 8 horas
i tarea:manual 2.6 0.3 Inspeccionar
f fin 3.8 0.3 Mueble listo
a tarea:envio 2.6 1.5 Avisar al encargado
f2 fin 3.8 1.5 Montaje cancelado
s -> m
m -> i
i -> f
b -> a
a -> f2`],
['Revisión de un informe','Una analista redacta un informe. El responsable lo revisa. Si no es correcto, la analista lo corrige y se vuelve a revisar, tantas veces como haga falta. Cuando es correcto, se publica.',[['Hay una decisión con nodo exclusivo',split('xor')],['El camino vuelve atrás hasta que esté bien',back],['Al menos cuatro actividades (redactar, revisar, corregir, publicar)',acts(4)],['Dos compartimentos o un contenedor con su nombre',M=>M.lanes.length>1||M.pools.some(p=>!p.black&&p.label)]],`p pool 0 2.4 Publicar informe
l1 carril 0 1.2 Analista
l2 carril 1.2 1.2 Responsable
s inicio 0 0.1 Informe pedido
r tarea:usuario 1 0.1 Redactar
j xor 2.1 1.3
v tarea:usuario 3.2 1.3 Revisar
g xor 4.4 1.3 ¿Correcto?
c tarea:usuario 3.2 0.1 Corregir
u tarea:usuario 5.6 1.3 Publicar
f fin 6.7 1.3 Informe publicado
s -> r
r -> j {h}
j -> v
v -> g
g -> u : Sí
g -> c : No
c -> j {v}
u -> f`]];
gen('modela','T4','Dibuja el proceso',r=>{const[n,t,c,s]=r.pick(MODELA);return{title:n,body:`${t}\nDibújalo en BPMN. Cada criterio cumplido suma.`,parts:[{t:'model',label:'Tu diagrama',checks:c}],sol:'Una solución posible. La tuya puede ser distinta y estar bien si cumple los criterios.',solBp:BASES[s]||s}});
gen('metodo-orden','T4','El método, paso a paso',r=>{const S=[['Definir qué es una instancia, qué la inicia y cuándo acaba',0],['Dibujar el contenedor con el nombre del proceso y la secuencia más habitual',1],['Añadir los finales infelices y las reglas de decisión',2],['Detallar lo que hay dentro de un subproceso',3],['Dibujar los intercambios intermedios con participantes externos',4],['Definir el alcance e identificar al dueño del proceso',0],['Incluir de 1 a 7 actividades como subprocesos colapsados',1],['Añadir un evento de fin por cada estado final distinto',2],['Abrir un diagrama hijo para un subproceso',3]];const it=r.shuffle(S).slice(0,6);return{title:'Los cinco pasos descriptivos',body:'Indica en qué paso del método de Silver se hace cada cosa.',parts:[{t:'sort',label:'Paso',cats:['1 · Alcance','2 · Camino feliz','3 · Caminos alternativos','4 · Expandir subprocesos','5 · Mensajes intermedios'],items:it}],sol:'El orden es: **alcance, camino feliz, caminos alternativos, subprocesos, mensajes**. Primero lo que siempre pasa, después lo que puede pasar y al final con quién se habla.'}});
// ── tema 5
gen('tiempos','T5','Espera, trabajo y tiempo de ciclo',r=>{const A=r.pick([['Registrar','Evaluar','Pagar'],['Abrir caso','Analizar','Responder'],['Recibir','Reparar','Probar']]);let t=0;const R=A.map(()=>{const e=t,s=e+r.int(1,9)*5,f=s+r.int(1,8)*5;t=f;return[e,s,f]});const W=R.map(x=>x[1]-x[0]),K=R.map(x=>x[2]-x[1]);const s=a=>a.reduce((p,q)=>p+q,0);return{title:'Tiempos de una instancia',body:'Las tres actividades van en secuencia. Los instantes están en minutos desde la llegada del caso.',node:()=>grid({corner:'Actividad',cols:['Habilitada','Empieza','Acaba'],rows:A,get:(i,j)=>R[i][j]}),parts:[{t:'tab',w:2,label:'Calcula por actividad',cols:['Espera','Trabajo'],rows:A,ans:A.map((_,i)=>[W[i],K[i]])},num('Tiempo de ciclo de la instancia (CT)',t),num('Porcentaje del tiempo de ciclo que es trabajo efectivo',s(K)/t*100)],sol:`Espera = inicio − habilitación. Trabajo = fin − inicio.\n- Suma de esperas: ${W.join(' + ')} = ${s(W)}.\n- Suma de trabajos: ${K.join(' + ')} = ${s(K)}.\n- CT = ${s(W)} + ${s(K)} = **${t} min**, de los que se trabaja el ${fmt(s(K)/t*100,1)} %.`}});
gen('esperado','T5','Tiempo medio de un proceso',r=>{const[a,b,c,d,e]=range(0,5).map(()=>r.int(2,12)*5);const p=r.pick([10,20,25,30,40,60]),m=r.int(0,2);let src,ans,sol,body;const D=x=>`${x} min`;
 if(m===0){src=`i inicio 0 0.5\na tarea 1 0.5 A · ${D(a)}\ng xor 2 0.5\nb tarea 3.1 0 B · ${D(b)}\nc tarea 3.1 1 C · ${D(c)}\nj xor 4.2 0.5\nd tarea 5.2 0.5 D · ${D(d)}\nf fin 6.2 0.5\ni -> a\na -> g\ng -> b : ${p} %\ng -> c : ${100-p} %\nb -> j\nc -> j\nj -> d\nd -> f`;ans=a+p/100*b+(1-p/100)*c+d;sol=`Decisión exclusiva: media ponderada. ${a} + ${fmt(p/100)}·${b} + ${fmt(1-p/100)}·${c} + ${d} = **${fmt(ans,2)} min**.`}
 else if(m===1){src=`i inicio 0 0.5\na tarea 1 0.5 A · ${D(a)}\ng and 2 0.5\nb tarea 3.1 0 B · ${D(b)}\nc tarea 3.1 1 C · ${D(c)}\nj and 4.2 0.5\nd tarea 5.2 0.5 D · ${D(d)}\nf fin 6.2 0.5\ni -> a\na -> g\ng -> b\ng -> c\nb -> j\nc -> j\nj -> d\nd -> f`;ans=a+Math.max(b,c)+d;sol=`Paralelo: manda la rama más lenta, no la suma. ${a} + máx(${b}, ${c}) + ${d} = **${ans} min**.`}
 else{src=`i inicio 0 0.5\na tarea 1 0.5 A · ${D(a)}\nj xor 2 0.5\nb tarea 3.1 0.5 B · ${D(b)}\ng xor 4.3 0.5 ¿Bien?\nd tarea 5.5 0.5 D · ${D(d)}\nf fin 6.5 0.5\ni -> a\na -> j\nj -> b\nb -> g\ng -> d : ${100-p} %\ng -> j : ${p} % {abajo}\nd -> f`;ans=a+b/(1-p/100)+d;sol=`Repetición: B se hace 1/(1 − ${fmt(p/100)}) = ${fmt(1/(1-p/100),3)} veces de media. ${a} + ${b}·${fmt(1/(1-p/100),3)} + ${d} = **${fmt(ans,2)} min**.`}
 return{title:'Tiempo medio sin esperas',body:'Hay recursos de sobra, así que nadie espera. Las duraciones son fijas.',bp:src,parts:[num('Tiempo de ciclo medio, en minutos',ans),one(r,'¿Qué pasa si faltan recursos?',['El tiempo de ciclo sube por las esperas','No cambia, porque las duraciones son las mismas','Baja, porque hay menos personas que coordinar'])],sol:sol+'\nEl cálculo a mano no incluye colas: para eso se simula.'}});
gen('recursos','T5','Recursos, ocupación y coste',r=>{const h0=r.pick([4,5,6,8,10]),d=r.pick([10,12,15,20,24,30]);const need=h0*d/60;const n=Math.floor(need)+r.int(1,2);const c=r.int(12,30);const mn=Number.isInteger(need)?need+1:Math.ceil(need);return{title:'¿Cuánta gente hace falta?',body:`Llegan ${h0} casos por hora. Cada uno ocupa a una persona ${d} minutos de media. Hay ${n} personas y cada hora de persona cuesta ${c} €.`,parts:[num('Horas de trabajo que entran cada hora',need),num('Ocupación media del equipo, en %',need/n*100),num('Coste de trabajo por caso, en €',d/60*c),num('Mínimo de personas para que la cola no crezca sin fin (ocupación por debajo del 100 %)',mn)],sol:`1. ${h0} × ${d}/60 = ${fmt(need)} horas de trabajo por hora.\n2. Ocupación: ${fmt(need)}/${n} = ${fmt(need/n*100,1)} %.\n3. Coste: ${d}/60 × ${c} = ${fmt(d/60*c,2)} €.\n4. Hacen falta más de ${fmt(need)} personas: ${mn}. Con una ocupación cercana al 100 % la cola se dispara, porque las llegadas no son regulares.`}});
gen('confianza','T5','Intervalo de confianza de una simulación',r=>{const n=r.pick([16,25,36,49,64,100]),m=r.int(60,240),s=r.int(5,30);const e=1.96*s/Math.sqrt(n);const k=r.pick([2,3]);return{title:'Resultados de varias réplicas',body:`Has repetido una simulación ${n} veces. La espera media es ${m} s y la desviación típica entre réplicas, ${s} s. Usa el 95 % (z = 1,96).`,parts:[num('Extremo inferior del intervalo',m-e),num('Extremo superior del intervalo',m+e),num(`¿Cuántas réplicas harían falta para un intervalo ${k} veces más estrecho?`,n*k*k),one(r,'¿Cómo se lee?',['Con un 95 % de confianza, la espera media está dentro del intervalo','El 95 % de los clientes espera dentro del intervalo','La simulación acierta 95 de cada 100 clientes'])],sol:`Margen = 1,96 · ${s}/√${n} = ${fmt(e,2)}.\nIntervalo: **[${fmt(m-e,2)}, ${fmt(m+e,2)}]**.\nEl margen baja con la raíz de $n$: para dividirlo entre ${k} necesitas ${k*k} veces más réplicas, ${n*k*k}.\nEl intervalo habla de la **media**, no de cada cliente.`}});
gen('conformidad','T5','Conformidad de un registro',r=>{const src=r.pick(TRAZ);const{ok,no,M}=traces(r,src,5);const L=r.shuffle([...ok,...no]);const c=L.map(()=>r.int(1,9)*5);const tot=c.reduce((a,b)=>a+b,0),g=L.reduce((a,t,i)=>a+(ok.includes(t)?c[i]:0),0);return{title:'¿Se cumple el modelo?',body:'El registro resume cuántos casos siguieron cada recorrido.',bp:src,node:()=>grid({corner:'',cols:['Recorrido','Casos'],rows:L.map((_,i)=>String(i+1)),get:(i,j)=>j?c[i]:[...L[i]].join(' → ')}),parts:[many(r,'¿Qué recorridos **no** encajan con el modelo?',L.map(t=>[[...t].join(' → '),no.includes(t)])),num('Porcentaje de casos que encajan',g/tot*100)],sol:L.map((t,i)=>`- ${[...t].join(' → ')} (${c[i]} casos): ${whyTrace(M,t)}`).join('\n')+`\nEncajan ${g} de ${tot} casos: **${fmt(g/tot*100,1)} %**. Es una medida sencilla de *fitness*.`}});
gen('dfg','T5','Del registro al grafo',r=>{const A=['A','B','C','D'];const src=r.pick(TRAZ);const M=bpParse(src);const s={};let g=0;while(Object.keys(s).length<3&&g++<60){const t=bpRandom(M,r).join('');if(t.length<6)s[t]=s[t]||r.int(1,8)}const L=Object.entries(s);const used=A.filter(a=>L.some(([t])=>t.includes(a)));const m=used.map(a=>used.map(b=>L.reduce((q,[t,n])=>{for(let i=0;i<t.length-1;i++)if(t[i]===a&&t[i+1]===b)q+=n;return q},0)));return{title:'Relación «va justo después»',body:'Cuenta cuántas veces la actividad de la fila va **seguida inmediatamente** por la de la columna.',node:()=>grid({corner:'',cols:['Recorrido','Casos'],rows:L.map((_,i)=>String(i+1)),get:(i,j)=>j?L[i][1]:[...L[i][0]].join(' → ')}),parts:[{t:'tab',label:'Matriz de seguimiento directo',corner:'de \\ a',cols:used,rows:used,ans:m}],sol:`Recorre cada traza por parejas y suma sus casos. ${L.map(([t,n])=>`«${[...t].join('')}» aporta ${n} a ${lst([...t].slice(0,-1).map((x,i)=>x+t[i+1]))}`).join('. ')}.\nEs el primer paso de casi todos los algoritmos de descubrimiento.`}});
gen('calidad','T5','Calidad de un modelo descubierto',r=>{const Q=[['El modelo permite cualquier orden de tareas, incluso los que nunca se han visto',2],['El modelo no puede reproducir la mitad de los casos del registro',0],['El modelo tiene 200 arcos cruzados y nadie lo entiende',1],['El modelo solo acepta los 12 casos exactos del registro y falla con un caso nuevo y normal',3],['Un caso real frecuente queda fuera del modelo',0],['Hay otro modelo mucho más pequeño que explica lo mismo',1],['El modelo sobreajusta la muestra',3],['El modelo es demasiado permisivo (underfitting)',2]];const it=r.shuffle(Q).slice(0,5);return{title:'¿Qué dimensión falla?',body:'Cada frase describe un defecto. Indica la dimensión de calidad que falla.',parts:[{t:'sort',label:'Dimensión',cats:['Fitness','Simplicidad','Precisión','Generalización'],items:it}],sol:'**Fitness**: reproduce lo visto. **Precisión**: no permite de más. **Generalización**: admite lo razonable aún no visto. **Simplicidad**: lo explica con lo mínimo.'}});
const EJEC=[['Decidir qué partes del proceso ejecutará el BPMS y cuáles no',0],['Comprobar qué tareas son automáticas, de usuario o manuales',0],['Convertir una tarea manual en una de usuario para que avise al terminar',1],['Añadir los caminos de excepción que el modelo conceptual omitía',2],['Añadir los datos que necesita cada actividad',2],['Juntar dos tareas seguidas que hace la misma persona',3],['Partir una tarea que mezcla trabajo de dos personas',3],['Definir variables, mensajes y expresiones de las condiciones',4],['Asignar participantes y conectar servicios',4]];
gen('ejecutable','T5','De conceptual a ejecutable',r=>{const it=r.shuffle(EJEC).slice(0,6);return{title:'Los cinco pasos hacia un modelo ejecutable',body:'¿En qué paso se hace cada cosa?',parts:[{t:'sort',label:'Paso',cats:['1 · Fronteras de la automatización','2 · Tareas manuales','3 · Completar el modelo','4 · Ajustar la granularidad','5 · Propiedades de ejecución'],items:it}],sol:'Orden: **fronteras, manuales, completar, granularidad, propiedades**. Se va de decidir qué automatizar a los detalles que solo le importan al motor.'}});
/** Composición de un examen final de práctica: test, modelado, cálculo y desarrollo */
function finalExam(seed){const r=RNG(seed);return['teoria-final','caza',r.pick(['modela','modela','patron','limites','antipatron','coreo','conexiones']),r.pick(['tiempos','esperado','recursos','conformidad','dfg','olap','estrella','etl-tabla','confianza','conforme-log','variantes-log','huella','medida']),'desarrollo-'+r.pick(['T1','T3','T3','T5','T4','T2'])]}
