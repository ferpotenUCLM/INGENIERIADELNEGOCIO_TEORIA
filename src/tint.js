'use strict';
// ───────── dos casos completos: del texto al registro ─────────
const BICI=`i inicio:mensaje 0 1 Reserva recibida
a tarea:usuario 1 1 Comprobar talla
x xor 2 1 ¿Hay bici?
n tarea:envio 3 2.3 Avisar de que no hay
o fin 4.1 2.3 Sin bici
g and 3 1
b tarea:manual 4 0.3 Preparar bici
c tarea:usuario 4 1.5 Redactar contrato
j and 5 1
e eventos 6 1
m inter:mensaje 7 0.3 Llega el cliente
t inter:temporal 7 1.8 2 horas
q tarea:usuario 8.1 1.8 Anular reserva
r fin 9.2 1.8 Reserva anulada
k tarea:usuario 8.1 0.3 Entregar bici
l inter:mensaje 9.2 0.3 Bici devuelta
v tarea:manual 10.3 0.3 Revisar bici
y xor 11.4 0.3 ¿Daños?
w tarea:usuario 12.5 1.4 Cobrar daños
z xor 13.6 0.3
f fin 14.6 0.3 Alquiler cerrado
i -> a
a -> x
x -> g : Sí
x -> n : No {v}
n -> o
g -> b {v}
g -> c {v}
b -> j {h}
c -> j {h}
j -> e
e -> m {v}
e -> t {v}
m -> k
t -> q
q -> r
k -> l
l -> v
v -> y
y -> z : No
y -> w : Sí {v}
w -> z {h}
z -> f`;
const MALETA=`i inicio:mensaje 0 0.4 Denuncia recibida
a tarea:usuario 1.1 0.4 Registrar parte
b tarea:usuario 2.4 0.4 Buscar maleta
n bordeno:temporal@b/.15 Cada día
t borde:temporal@b/.85 5 días
d tarea:envio 2.12 1.9 Informar al pasajero
fd fin 2.12 3.2 Pasajero informado
s tarea:servicio 3.9 0.4 Enviar maleta a casa
x xor 5 0.4 ¿Tardó más de 2 días?
p tarea:servicio 6.1 1.4 Pagar compensación
u xor 7.2 0.4
f fin 8.3 0.4 Maleta entregada
c tarea:regla 3.9 2.6 Calcular indemnización
y xor 5 2.6 ¿Más de 1000 €?
h tarea:usuario 6.1 3.6 Autorizar pago
z xor 7.2 2.6
g tarea:servicio 8.3 2.6 Pagar indemnización
e fin 9.4 2.6 Pasajero indemnizado
i -> a
a -> b
b -> s
n -> d {v}
d -> fd
t -> c {v}
s -> x
x -> u : No
x -> p : Sí {v}
p -> u {h}
u -> f
c -> y
y -> z : No
y -> h : Sí {v}
h -> z {h}
z -> g
g -> e`;
const hay=(M,f,n=1)=>M.nodes.filter(f).length>=n;
/** Tabla de trazas y retos calculados con el modelo */
function minaCaso(src,TR,ex=[]){const M=bpParse(src),log={C:TR.map((t,i)=>({ev:t.split(' > ').map(a=>({a}))}))};const ok=log.C.filter(c=>bpReplay(M,c.ev.map(e=>e.a))<0);return h('div',h('div.scroll',tablaT(['Caso','Actividades, en orden'],TR.map((t,i)=>[String(i+1),t.split(' > ').join(' → ')]))),retosNum(log,[['¿Cuántas variantes hay?',()=>new Set(TR).size,'Agrupa las filas iguales.'],['¿Cuántos casos siguen el modelo de principio a fin?',()=>ok.length,`Compara cada fila con el diagrama. Los que no: ${TR.map((_,i)=>ok.includes(log.C[i])?null:i+1).filter(Boolean).join(', ')}.`],['¿Qué conformidad es esa, en %?',()=>100*ok.length/TR.length,'Conformes entre total.',.6],...ex]))}
function casoIntegral(b,C){b.easy('Para empezar desde cero','El examen y el trabajo piden lo mismo que este caso: **leer un texto y llevarlo hasta el final**. Son siete pasos y cada uno es de un tema distinto.').h('El encargo').add(h('div.box.note',C.txt.map(t=>T('p',t))))
 .h('1. Analiza (tema 3)').sim('¿Qué es cada cosa?','',sorter(['Actor','Cliente','Resultado posible','Medida'],C.an))
 .h('2. Dibuja (tema 4)').sim('Tu diagrama','Los pasos se marcan solos',guiado(C.ini,C.pasos,{sol:C.src})).p('¿Ya lo tienes? Compáralo jugando con la solución:').add(h('details.more',h('summary','Recorrer la solución con tokens'),bpPlay(C.src)))
 .h('3. Revisa').sim('Preguntas de un corrector','Contesta mirando la solución',examenTest(C.rev,{min:5,seed:C.seed}))
 .h('4. Datos (Bizagi Studio)').sim('¿De qué tipo es cada atributo?','',sorter(C.dt[0],C.dt[1]))
 .h('5. Reglas y personas (Bizagi Studio)').sim('Que decida solo','',examenTest(C.reg,{min:5,seed:C.seed+1}))
 .h('6. Tiempos (tema 5)').p(C.tp).sim('Calcula','',retosNum(null,C.tn))
 .h('7. Mira qué pasó de verdad (minería)').sim('Diez casos del registro','',minaCaso(C.src,C.tr,C.tx))
 .h('Y ahora, en Bizagi').p(C.fin)}
lesson('n-bici','TN','Caso completo 1: alquiler de bicis','Un encargo, siete pasos: análisis, BPMN, Studio, tiempos y minería.',b=>{casoIntegral(b,{seed:11,src:BICI,txt:['Una tienda alquila bicis eléctricas. El cliente **reserva en la web**. La tienda **comprueba** si queda alguna de su talla. Si no queda, le **avisa** y ahí acaba.','Si queda, una persona del taller **prepara la bici** y, mientras, la de recepción **redacta el contrato**. Cuando están las dos cosas, se espera al cliente. Si **no aparece en 2 horas**, se **anula** la reserva.','Si aparece, se le **entrega** la bici. Al **devolverla**, el taller la **revisa**. Si tiene daños, recepción los **cobra**. Con eso se cierra el alquiler.'],
 an:[['Recepción',0],['Taller',0],['Quien reserva la bici',1],['Alquiler cerrado',2],['Reserva anulada',2],['No había bici de esa talla',2],['Porcentaje de reservas que acaban anuladas',3],['Minutos desde que llega el cliente hasta que sale con la bici',3]],
 ini:'i inicio:mensaje 0 1 Reserva recibida\na tarea:usuario 1 1 Comprobar talla\ni -> a',
 pasos:[['Un rombo **exclusivo**: ¿hay bici?',M=>hay(M,n=>n.t==='xor')],['Un fin para cuando **no** hay bici',M=>hay(M,n=>n.t==='fin')],['Dos rombos **paralelos**: preparar bici y contrato a la vez, y juntarlos',M=>hay(M,n=>n.t==='and',2)],['Un **nodo de eventos** con un mensaje y un reloj',M=>hay(M,n=>n.t==='eventos')&&hay(M,n=>n.t==='inter'&&n.k==='temporal')&&hay(M,n=>n.t==='inter'&&n.k==='mensaje')],['Un evento de **mensaje** para la devolución',M=>hay(M,n=>n.t==='inter'&&n.k==='mensaje',2)],['Otro exclusivo para los **daños**, y que se vuelva a juntar',M=>hay(M,n=>n.t==='xor',2)],['**Tres finales** distintos con nombre',M=>hay(M,n=>n.t==='fin'&&n.label,3)],['Sin errores',(M,e)=>!e]],
 rev:[{q:'¿Por qué un nodo de eventos y no un exclusivo antes de entregar la bici?',o:['Decide lo que ocurra antes: llega el cliente o pasa el tiempo','Porque hay dos caminos','Porque hay un reloj de borde'],a:0,w:'La tienda no lo decide: lo espera.'},{q:'¿Qué pasaría si juntas «Preparar bici» y «Redactar contrato» con un exclusivo?',o:['Se esperaría dos veces al cliente','Se bloquearía','Nada'],a:0,w:'Doble ejecución de todo lo que sigue.'},{q:'¿Y si juntas con un paralelo el Sí y el No de los daños?',o:['Se bloquea: solo llega una rama','Se cobra dos veces','Nada'],a:0,w:'Exclusivo que abre, exclusivo que junta.'},{q:'«Alquiler cerrado», «Reserva anulada» y «Sin bici»: ¿por qué tres fines?',o:['Son tres resultados distintos','Por estética','BPMN obliga'],a:0,w:'Un fin por cada estado final.'}],
 dt:[['Texto','Entero','Fecha y hora','Booleano','Moneda','Relación con otra entidad'],[['Nombre de quien reserva',0],['Hora de recogida',2],['¿Tiene daños?',3],['Importe de los daños',4],['Talla (de una tabla de tallas)',5],['Días de alquiler',1],['Bici asignada',5],['Teléfono',0]]],
 reg:[{q:'Entidad maestra «Alquiler», booleano «HayDanos». ¿Qué expresión pones en la salida «Sí»?',o:['<Alquiler.HayDanos> es igual a verdadero','<HayDanos> = «Sí»','CHelper.HayDanos()'],a:0,w:'La ruta empieza en la entidad del proceso.'},{q:'Las tallas S, M, L y XL se guardan en…',o:['Una entidad paramétrica','Una entidad maestra','Un texto libre'],a:0,w:'Una lista corta que casi no cambia.'},{q:'¿Qué tareas llevan formulario?',o:['Las de usuario','Todas','Las de envío'],a:0,w:'La de envío la hace el motor.'},{q:'«Redactar contrato» debe ir a quien esté en recepción con menos trabajo. ¿Qué pones?',o:['Cargo Recepción y método Por carga','Usuario fijo','Cargo Recepción y método Todos'],a:0,w:'Por carga mira las tareas pendientes.'}],
 tp:'Preparar la bici cuesta **20 min**; el contrato, **12 min**; entregar, **5 min**; revisar, **10 min**. Cobrar daños, **15 min**, ocurre en el **20 %** de los alquileres. Comprobar la talla, **3 min**.',
 tn:[['¿Cuántos minutos pasan desde la reserva hasta tener todo listo para entregar?',()=>23,'3 de comprobar, y la rama **más larga** de las dos: 20.'],['¿Cuánto trabajo, en minutos, se ha hecho hasta ahí sumando a las dos personas?',()=>35,'Ahora sí se suman las dos ramas: 3 + 20 + 12.'],['¿Cuántos minutos de media cuesta el final, desde que devuelven la bici?',()=>13,'10 + 0,20 · 15.'],['Si el contrato se rellena solo y baja a 2 min, ¿cuántos minutos antes está todo listo?',()=>0,'La rama larga sigue siendo la bici. No se gana nada en tiempo de espera, aunque sí en trabajo.']],
 tr:['Comprobar talla > Preparar bici > Redactar contrato > Entregar bici > Revisar bici','Comprobar talla > Redactar contrato > Preparar bici > Entregar bici > Revisar bici','Comprobar talla > Avisar de que no hay','Comprobar talla > Preparar bici > Entregar bici > Revisar bici','Comprobar talla > Preparar bici > Redactar contrato > Entregar bici > Revisar bici > Cobrar daños','Comprobar talla > Preparar bici > Redactar contrato > Anular reserva','Comprobar talla > Preparar bici > Redactar contrato > Entregar bici > Revisar bici','Comprobar talla > Preparar bici > Redactar contrato > Entregar bici > Cobrar daños','Preparar bici > Redactar contrato > Entregar bici > Revisar bici','Comprobar talla > Redactar contrato > Preparar bici > Anular reserva'],
 tx:[['¿En cuántos casos se entregó la bici **sin contrato**?',()=>1,'Busca «Entregar bici» sin «Redactar contrato» antes.'],['¿En cuántos se cobraron daños sin revisar?',()=>1,'Cobrar sin mirar: una reclamación segura.']],
 fin:'Móntalo en Studio con los [siete pasos](#/s-primera): el modelo de arriba, la entidad **Alquiler** con esos atributos, un formulario por tarea de usuario, las dos condiciones de los rombos y los cargos Recepción y Taller. Si no tienes Bizagi, usa el [Mini Studio](#/mini-studio).'});
 b.practice('modela','caza','conforme-log')});
lesson('n-maleta','TN','Caso completo 2: la maleta perdida','Dos relojes en la misma tarea, una regla de negocio y una autorización.',b=>{casoIntegral(b,{seed:23,src:MALETA,txt:['Un pasajero **denuncia** que su maleta no ha llegado. El mostrador **registra el parte** y la oficina de equipajes la **busca**.','Mientras la busca, **cada día** se **informa** al pasajero, sin dejar de buscar. Si a los **5 días** no ha aparecido, **se deja de buscar**.','Si aparece, se **envía a casa**. Si tardó más de 2 días, además se **paga una compensación**. Si no aparece, una regla **calcula la indemnización** según la tarifa. Cuando pasa de 1000 €, la dirección tiene que **autorizarla**. Después se **paga**.'],
 an:[['Mostrador',0],['Oficina de equipajes',0],['Dirección',0],['El pasajero',1],['Maleta entregada',2],['Pasajero indemnizado',2],['Porcentaje de maletas que aparecen antes de 5 días',3],['Euros pagados por cada mil maletas',3]],
 ini:'i inicio:mensaje 0 0.4 Denuncia recibida\na tarea:usuario 1.1 0.4 Registrar parte\nb tarea:usuario 2.4 0.4 Buscar maleta\ni -> a\na -> b',
 pasos:[['Un reloj de borde **discontinuo** en «Buscar maleta»: cada día',M=>hay(M,n=>n.t==='bordeno'&&n.k==='temporal')],['Un reloj de borde **continuo**: a los 5 días se corta',M=>hay(M,n=>n.t==='borde'&&n.k==='temporal')],['La rama diaria acaba en **su propio fin**',M=>hay(M,n=>n.t==='fin')],['Una tarea de **regla** para la indemnización',M=>hay(M,n=>n.k==='regla')],['Dos decisiones: más de 2 días y más de 1000 €',M=>M.nodes.filter(n=>n.t==='xor'&&M.flows.filter(f=>f.a===n.id).length>1).length>1],['Tres finales con nombre',M=>hay(M,n=>n.t==='fin'&&n.label,3)],['Sin errores',(M,e)=>!e]],
 rev:[{q:'¿Por qué el reloj de «cada día» es discontinuo?',o:['Se avisa y se sigue buscando','Porque se repite','Porque es opcional'],a:0,w:'El continuo cortaría la búsqueda el primer día.'},{q:'La rama «Informar al pasajero» tiene su propio fin. ¿Acaba ahí el proceso?',o:['No: quedan otros tokens','Sí','Solo si es el último día'],a:0,w:'Solo se consume ese token.'},{q:'¿Qué pasa si unes «Informar al pasajero» con «Enviar maleta a casa»?',o:['Se enviaría la maleta sin haberla encontrado','Se bloquea','Nada'],a:0,w:'Es un error típico con relojes que no interrumpen.'},{q:'¿Por qué «Calcular indemnización» es de regla y no de usuario?',o:['Se aplica una tarifa: no hay nada que opinar','Porque es rápida','Porque lleva dinero'],a:0,w:'Si es una tabla de decisión, que la aplique el motor.'}],
 dt:[['Texto','Entero','Fecha y hora','Booleano','Moneda','Relación con otra entidad'],[['Número de etiqueta (IB 04821)',0],['Fecha de la denuncia',2],['¿Ha aparecido?',3],['Indemnización',4],['Color de la maleta (de una lista)',5],['Días que ha tardado',1],['Pasajero',5],['Descripción del contenido',0]]],
 reg:[{q:'¿Qué condición lleva la salida «Sí» del segundo rombo?',o:['<Parte.Indemnizacion> es mayor que 1000','<Parte.Indemnizacion> es igual a 1000','<Indemnizacion> > 1000'],a:0,w:'Ruta completa y «mayor que», no «igual».'},{q:'¿Y si justo son 1000 €?',o:['No hace falta autorizar: dice «cuando pasa de»','Hay que autorizar','El caso se para'],a:0,w:'Los límites exactos se preguntan. Pruébalos siempre.'},{q:'Indemnización en tabla: Económica 30 € por kilo, Preferente 50 €. ¿Dónde se guarda?',o:['En una tabla de decisión o una entidad paramétrica','Escrita dentro del script','En cada formulario'],a:0,w:'Cuando cambie la tarifa, se toca un solo sitio.'},{q:'¿Quién recibe «Autorizar pago»?',o:['Quien tenga el cargo Dirección','Quien registró el parte','El pasajero'],a:0,w:'Se asigna por cargo.'}],
 tp:'De cada 100 maletas, **80** aparecen. De esas, **30** tardan más de 2 días y cobran **50 €**. De las 20 perdidas, la media es de **900 €**, y **5** pasan de 1000 €. Autorizar lleva **30 min**.',
 tn:[['¿Qué porcentaje de casos pasa por «Autorizar pago»?',()=>5,'Son 5 de cada 100.'],['¿Cuánto se paga en total, en euros, por cada 100 maletas?',()=>19500,'30 · 50 + 20 · 900.'],['Si aparecieran 85 en vez de 80 y las que cobran compensación siguieran siendo 30, ¿cuánto se ahorraría?',()=>4500,'Cinco indemnizaciones menos de 900 €.'],['¿Cuántas horas al año dedica dirección si hay 2000 maletas?',()=>50,'2000 · 5 % = 100 autorizaciones de media hora.']],
 tr:['Registrar parte > Buscar maleta > Enviar maleta a casa','Registrar parte > Informar al pasajero > Buscar maleta > Enviar maleta a casa','Registrar parte > Buscar maleta > Enviar maleta a casa','Registrar parte > Informar al pasajero > Buscar maleta > Enviar maleta a casa > Pagar compensación','Registrar parte > Informar al pasajero > Calcular indemnización > Pagar indemnización','Registrar parte > Informar al pasajero > Calcular indemnización > Autorizar pago > Pagar indemnización','Registrar parte > Calcular indemnización > Pagar indemnización > Autorizar pago','Buscar maleta > Enviar maleta a casa','Registrar parte > Buscar maleta > Enviar maleta a casa > Pagar compensación','Registrar parte > Buscar maleta > Calcular indemnización > Pagar indemnización'],
 tx:[['¿En cuántos se pagó **antes** de autorizar?',()=>1,'«Pagar indemnización» delante de «Autorizar pago».']],
 fin:'En Studio, el reloj de 5 días es un evento temporal en el borde de la tarea y la tarifa va en una [política o tabla de decisión](#/s-politicas). El aviso diario necesita que el **Scheduler** esté en marcha. Practícalo en el [Mini Studio](#/mini-studio) o en [Crea tu proceso](#/crea-proceso).'});
 b.practice('modela','limites','tiempos')});
