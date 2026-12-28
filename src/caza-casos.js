'use strict';
// ───────── casos límite: [veredicto, pregunta, dibujo, explicación, dibujo mejor] ─────────
// ok = se puede · feo = se puede, pero hay una forma mejor · mal = no se puede (o no funciona)
const L3=(j,g='and',x='')=>`s inicio 0 0.6 Pedido recibido
n ${g} 1.1 0.6 ${x}
b tarea 2.3 0 Preparar comida
c tarea 2.3 1.3 Preparar bebida
j ${j} 3.5 0.6
d tarea 4.7 0.6 Entregar pedido
f fin 5.9 0.6 Pedido entregado
s -> n
n -> b${g==='and'?'':' : comida'}
n -> c${g==='and'?'':' : bebida'}
b -> j
c -> j
j -> d
d -> f`;
const LIMITES=[
['feo','Un proceso sin inicio ni fin',`a tarea 0.3 0.3 Lavar platos
b tarea 1.6 0.3 Secar platos
c tarea 2.9 0.3 Guardar platos
a -> b
b -> c`,'El estándar los declara opcionales. La primera tarea arranca sola y el proceso acaba en la última. Pero no se sabe qué lo pone en marcha ni cómo termina, y en clase se piden siempre.',`s inicio 0 0.3 Cena acabada
a tarea 1.1 0.3 Lavar platos
b tarea 2.4 0.3 Secar platos
c tarea 3.7 0.3 Guardar platos
f fin 4.9 0.3 Platos guardados
s -> a
a -> b
b -> c
c -> f`],
['mal','Con inicio, pero sin fin',`s inicio 0 0.3 Cena acabada
a tarea 1.1 0.3 Lavar platos
b tarea 2.4 0.3 Secar platos
s -> a
a -> b`,'O los dos o ninguno. Si pones un inicio, el estándar exige al menos un fin (y al revés).',`s inicio 0 0.3 Cena acabada
a tarea 1.1 0.3 Lavar platos
b tarea 2.4 0.3 Secar platos
f fin 3.6 0.3 Platos secos
s -> a
a -> b
b -> f`],
['ok','Dos inicios en el mismo proceso',`p inicio:mensaje 0 0 Pedido por web
q inicio:mensaje 0 1.2 Pedido por teléfono
a tarea 1.5 0.5 Preparar pedido
f fin 2.8 0.5 Pedido listo
p -> a
q -> a
a -> f`,'Son dos maneras **alternativas** de empezar. Cada uno crea su caso. Lo que no se puede es exigir los dos a la vez uniéndolos con un **+**.'],
['ok','Tres finales distintos',`s inicio 0 0.9 Solicitud recibida
a tarea 1.1 0.9 Estudiar solicitud
g xor 2.3 0.9 ¿Resultado?
f fin 3.8 0 Concedida
z fin 3.8 0.9 Denegada
y fin 3.8 1.9 Incompleta
s -> a
a -> g
g -> f : sí
g -> z : no
g -> y : faltan papeles`,'Lo recomendado es justo eso: un fin por cada estado final.'],
['feo','Dos flechas que salen de una tarea, sin rombo',`s inicio 0 0.6 Boda acordada
a tarea 1.1 0.6 Fijar fecha
b tarea 2.6 0 Reservar local
c tarea 2.6 1.3 Encargar tarta
f fin 3.9 0 Local reservado
z fin 3.9 1.3 Tarta encargada
s -> a
a -> b
a -> c
b -> f
c -> z`,'Es válido y significa **paralelo**: se activan las dos. Muchos lectores creen que hay que elegir una. Con el rombo **+** no hay duda.',`s inicio 0 0.6 Boda acordada
a tarea 1.1 0.6 Fijar fecha
n and 2.2 0.6
b tarea 3.3 0 Reservar local
c tarea 3.3 1.3 Encargar tarta
f fin 4.6 0 Local reservado
z fin 4.6 1.3 Tarta encargada
s -> a
a -> n
n -> b
n -> c
b -> f
c -> z`],
['ok','Dos caminos de un exclusivo entran directos en una tarea',`s inicio 0 0.6 Cliente llega
x xor 1.1 0.6 ¿Es socio?
b tarea 2.4 0 Buscar ficha
c tarea 2.4 1.3 Crear ficha
d tarea 3.8 0.6 Atender cliente
f fin 5 0.6 Cliente atendido
s -> x
x -> b : Sí
x -> c : No
b -> d
c -> d
d -> f`,'De un exclusivo sale **un** token, así que solo llega uno a la tarea. El rombo de unión es opcional. Con un **+** al principio sería un error: la tarea se haría dos veces.'],
['mal','Dos caminos de un paralelo entran directos en una tarea',`s inicio 0 0.6 Boda reservada
n and 1.1 0.6
b tarea 2.2 0 Adornar salón
c tarea 2.2 1.3 Montar mesas
d tarea 3.7 0.6 Abrir puertas
f fin 4.9 0.6 Boda en marcha
s -> n
n -> b
n -> c
b -> d
c -> d
d -> f`,'Se dibuja igual que el caso del exclusivo, pero aquí llegan dos tokens y la tarea se hace **dos veces**. El dibujo es legal; el comportamiento, no.',FICHA['nod-tarea'].bien],
['ok','Dos caminos paralelos que acaban en el mismo fin',`s inicio 0 0.6 Tienda cerrada
n and 1.1 0.6
b tarea 2.2 0 Contar caja
c tarea 2.2 1.3 Barrer suelo
f fin 3.7 0.6 Tienda recogida
s -> n
n -> b
n -> c
b -> f
c -> f`,'Un fin normal se come cada token según llega. El proceso termina cuando no queda ninguno, así que espera a los dos sin necesidad de un **+**.'],
['feo','Abrir con exclusivo y cerrar con inclusivo',L3('or','xor','¿Qué?'),'Funciona: el inclusivo espera a los tokens que puedan llegar, y llega uno. Pero hace pensar que podrían venir dos.',L3('xor','xor','¿Qué?')],
['feo','Abrir con paralelo y cerrar con inclusivo',L3('or'),'Funciona: llegarán dos y el inclusivo espera a los dos. Lo claro es cerrar con el mismo tipo.',L3('and')],
['ok','Abrir y cerrar con inclusivo',L3('or','or','¿Qué?'),'La pareja correcta cuando puede pedirse una cosa, la otra o las dos.'],
['mal','Abrir con inclusivo y cerrar con exclusivo',L3('xor','or','¿Qué?'),'Si pide las dos cosas, el exclusivo deja pasar a cada una por separado y el pedido se entrega dos veces.',L3('or','or','¿Qué?')],
['ok','Un mensaje entre los bordes de dos cajas negras',`a caja 0 0.7 Cliente
b caja 1.3 0.7 Tienda
s nota 3 2.4 No sabemos qué hacen por dentro
a => b : pedido`,'Dos cajas negras pueden escribirse borde con borde. Es la vista más alta de una colaboración.'],
['ok','Un mensaje que sale de una tarea de usuario',`c caja 0 0.7 Paciente
p pool 1.3 1.3 Dar cita
s inicio:temporal 0 1.4 Cada mañana
a tarea:usuario 1.3 1.4 Llamar a paciente
f fin 2.6 1.4 Paciente avisado
s -> a
a -> f
a => c : cita`,'Cualquier actividad puede enviar o recibir mensajes. El sobre negro solo hace falta si la tarea **consiste** en enviar.'],
['ok','Un mensaje que entra en un subproceso',`c caja 0 0.7 Cliente
p pool 1.3 1.3 Hacer reforma
s inicio 0 1.4 Presupuesto firmado
a sub 1.3 1.4 Elegir materiales
f fin 2.6 1.4 Materiales elegidos
s -> a
a -> f
c => a : preferencias`,'Un subproceso es una actividad, así que puede recibir mensajes. Dentro alguien los leerá.'],
['ok','Un fin de mensaje que despierta el inicio de otro proceso',`a pool 0 1.2 Vender coche
b pool 1.6 1.3 Entregar coche
s inicio 0 0.1 Cliente decidido
t tarea 1.2 0.1 Firmar venta
f fin:mensaje 2.5 0.1 Venta comunicada
i inicio:mensaje 2.5 1.7 Venta recibida
v tarea 3.7 1.7 Preparar coche
g fin 5 1.7 Coche entregado
s -> t
t -> f
i -> v
v -> g
f => i : aviso`,'Es la forma normal de encadenar dos procesos: uno termina enviando y el otro empieza recibiendo.'],
['ok','Un nodo de eventos con una respuesta y un reloj',FICHA['nod-xor-espera'].bien,'Es su uso típico. Gana lo que ocurra primero y el otro camino se descarta.'],
['mal','Un nodo de eventos con una sola salida',`s inicio 0 0.3 Carta enviada
g eventos 1.1 0.3
m inter:mensaje 2.2 0.3 Respuesta recibida
f fin 3.4 0.3 Carta contestada
s -> g
g -> m
m -> f`,'Necesita al menos dos salidas: si solo esperas una cosa, no hay ninguna carrera.',`s inicio 0 0.3 Carta enviada
m inter:mensaje 1.3 0.3 Respuesta recibida
f fin 2.5 0.3 Carta contestada
s -> m
m -> f`],
['mal','Un nodo de eventos que mezcla evento de mensaje y tarea de recepción',`s inicio 0 0.3 Oferta enviada
g eventos 1.1 0.3
m inter:mensaje 2.4 0.3 Aceptación recibida
r tarea:recepcion 2.4 1.5 Recibir rechazo
f fin 3.8 0.3 Oferta aceptada
z fin 3.8 1.5 Oferta rechazada
s -> g
g -> m
g -> r
m -> f
r -> z`,'El estándar no permite mezclarlos en el mismo nodo: si un camino recibe con una tarea, los demás mensajes también. Los relojes sí pueden acompañar a los dos.',`s inicio 0 0.3 Oferta enviada
g eventos 1.1 0.3
m inter:mensaje 2.4 0.3 Aceptación recibida
r inter:mensaje 2.4 1.5 Rechazo recibido
f fin 3.8 0.3 Oferta aceptada
z fin 3.8 1.5 Oferta rechazada
s -> g
g -> m
g -> r
m -> f
r -> z`],
['ok','Una flecha que cambia de compartimento',`p pool 0 2.4 Pagar nóminas
l1 carril 0 1.2 Personal
l2 carril 1.2 1.2 Tesorería
s inicio:temporal 0 0.1 Cada día 28
a tarea:usuario 1.3 0.1 Calcular nómina
b tarea:usuario 2.7 1.3 Ordenar transferencia
f fin 4 1.3 Nómina pagada
s -> a
a -> b
b -> f`,'La frontera entre **compartimentos** sí se cruza con secuencia. La de **contenedores**, nunca.'],
['ok','Un subproceso de evento suelto, sin flechas',FICHA['eve-evsub-general'].bien,'No está olvidado. Se activa solo si llega la anulación. Las flechas estarían mal.'],
['ok','Una actividad de compensación sin flechas de secuencia',FICHA['sub-comp'].bien,'Se une al evento de borde con puntos. No tiene ni entrada ni salida, y es correcto.'],
['ok','Un camino que se corta y sigue más abajo',FICHA['eve-enlace'].bien,'Son enlaces. Con el mismo nombre, equivalen a una flecha que los une. Sirven para diagramas largos.'],
['feo','Un subproceso abierto sin inicio ni fin dentro',`s inicio 0 0.55 Viaje mañana
x exp 0.8 0 3.2x1.8 Hacer maleta
b tarea 1.4 0.6 Doblar ropa
c tarea 2.7 0.6 Cerrar maleta
f fin 4.7 0.55 Maleta hecha
s -> x
b -> c
x -> f`,'Vale: dentro, arranca lo que no tiene entrada. Con inicio y fin se lee mejor, y así lo piden las guías de clase.',FICHA['sub-pared'].bien],
['ok','Dos tareas sueltas, sin orden, dentro de un ad hoc',FICHA['sub-adhoc'].bien,'La marca **~** significa que quien trabaja elige el orden. Aquí lo raro sería poner flechas de inicio y fin.'],
['ok','Una flecha hacia atrás directamente a una tarea',FICHA['sec-inicio'].bien,'El bucle vuelve a «Revisar informe» y la tarea se repite. No hace falta un rombo de unión, aunque ponerlo también está bien.'],
['ok','Un evento de borde cuyo camino vuelve al principal (interrumpe)',`s inicio 0 0.3 Pago pedido
a tarea:servicio 1.3 0.3 Cobrar tarjeta
b borde:error@a Rechazada
c tarea 2.6 1.5 Cobrar en metálico
x xor 3.9 0.3
d tarea 5 0.3 Entregar compra
f fin 6.2 0.3 Compra entregada
s -> a
a -> x
b -> c
c -> x
x -> d
d -> f`,'Como el error **interrumpe**, solo sigue vivo un camino. Se unen con un exclusivo.'],
['mal','Un evento de borde que no interrumpe y vuelve al principal',`s inicio 0 0.3 Pedido hecho
a tarea 1.3 0.3 Preparar pedido
b bordeno:temporal@a 1 hora
c tarea 2.6 1.5 Pedir disculpas
x xor 3.9 0.3
d tarea 5 0.3 Entregar pedido
f fin 6.2 0.3 Pedido entregado
s -> a
a -> x
b -> c
c -> x
x -> d
d -> f`,'Al no interrumpir, hay **dos** tokens vivos: el pedido se entregaría dos veces. El camino del aviso debe tener su propio fin.',`s inicio 0 0.3 Pedido hecho
a tarea 1.3 0.3 Preparar pedido
b bordeno:temporal@a 1 hora
c tarea 2.6 1.5 Pedir disculpas
z fin 3.8 1.5 Cliente avisado
d tarea 2.6 0.3 Entregar pedido
f fin 3.8 0.3 Pedido entregado
s -> a
a -> d
b -> c
c -> z
d -> f`],
['ok','Un error lanzado dentro de un subproceso y capturado en su borde',`s inicio 0 0.6 Compra pedida
x exp 0.8 0 4.4x1.9 Cobrar compra
i inicio 1 0.55
a tarea 1.9 0.55 Leer tarjeta
g xor 3 0.55 ¿Válida?
k fin 4.3 0.1 Cobrada
e fin:error 4.3 0.95 Caducada
b borde:error@x Caducada
f fin 6 0.6 Compra cobrada
z fin 6 2 Compra anulada
s -> x
i -> a
a -> g
g -> k : Sí
g -> e : No
x -> f
b -> z`,'Es la pareja correcta: el hijo **lanza** el error con un fin y el padre lo **captura** en el borde. Los dos llevan el mismo nombre.'],
['feo','Un fin de error en el proceso principal',`s inicio 0 0.3 Copia programada
a tarea:servicio 1.1 0.3 Copiar datos
g xor 2.3 0.3 ¿Fue bien?
f fin 3.5 0.3 Copia hecha
z fin:error 3.5 1.4 Copia fallida
s -> a
a -> g
g -> f : Sí
g -> z : No`,'El evento existe como fin, pero no hay ningún proceso padre que recoja el error. Con un fin normal bien nombrado se dice lo mismo.',`s inicio 0 0.3 Copia programada
a tarea:servicio 1.1 0.3 Copiar datos
g xor 2.3 0.3 ¿Fue bien?
f fin 3.5 0.3 Copia hecha
z fin 3.5 1.4 Copia fallida
s -> a
a -> g
g -> f : Sí
g -> z : No`],
['ok','Un fin de terminación dentro de un bloque paralelo',FICHA['nod-fin-rama'].bien,'Aquí es la solución. Si no hay dinero, elimina también el token que esperaba en la unión.'],
['feo','Un rombo que une y separa a la vez',`s inicio 0 0.6 Lunes empieza
n and 1 0.6
a tarea 2.1 0 Hacer pan
b tarea 2.1 1.3 Hacer café
m and 3.2 0.6
c tarea 4.4 0 Servir mesas
d tarea 4.4 1.3 Atender barra
f fin 5.8 0.6 Bar atendido
s -> n
n -> a
n -> b
a -> m
b -> m
m -> c
m -> d
c -> f
d -> f`,'Es legal: espera a los dos y abre otros dos. Se lee mejor con dos rombos, uno que cierre y otro que abra.',`s inicio 0 0.6 Lunes empieza
n and 1 0.6
a tarea 2.1 0 Hacer pan
b tarea 2.1 1.3 Hacer café
j and 3.2 0.6
m and 4.1 0.6
c tarea 5.3 0 Servir mesas
d tarea 5.3 1.3 Atender barra
f fin 6.7 0.6 Bar atendido
s -> n
n -> a
n -> b
a -> j
b -> j
j -> m
m -> c
m -> d
c -> f
d -> f`],
['ok','Un rombo justo detrás del inicio, con el dato ya sabido',`c caja 0 0.7 Cliente
p pool 1.3 2.5 Atender solicitud
s inicio:mensaje 0 1.5 Solicitud recibida
g xor 1.3 1.5 ¿Tipo?
b tarea 2.7 1.5 Dar de alta
d tarea 2.7 2.7 Dar de baja
f fin 4 1.5 Alta hecha
z fin 4 2.7 Baja hecha
s -> g
g -> b : alta
g -> d : baja
b -> f
d -> z
c => s : solicitud`,'La solicitud ya trae escrito si es alta o baja. El rombo tiene con qué decidir. Si hubiera que averiguarlo, faltaría una tarea.'],
['ok','Una salida condicional y otra por defecto desde una tarea',FICHA['sec-cond-sola'].bien,'Rombo pequeño y rayita: si hay daños, por abajo; en otro caso, directo. Es una forma compacta de decidir sin rombo grande.'],
['ok','Un proceso en espera de una señal, sin ninguna línea que llegue',`s inicio 0 0.3 Obra acabada
a tarea 1.1 0.3 Pedir inspección
e inter:senal 2.4 0.3 Suministro restablecido
b tarea 3.7 0.3 Encender luces
f fin 4.9 0.3 Local abierto
s -> a
a -> e
e -> b
b -> f`,'Una señal se emite para todos, como la radio. No se dibuja con flujo de mensaje, aunque venga de otro contenedor.'],
['feo','Una espera de mensaje sin dibujar quién lo manda',`s inicio 0 0.3 Pedido hecho
m inter:mensaje 1.3 0.3 Albarán recibido
b tarea 2.6 0.3 Colocar género
f fin 3.8 0.3 Género colocado
s -> m
m -> b
b -> f`,'Es válido. Pero el lector no sabe de quién llega. Con una caja negra y su flecha queda claro.',`c caja 0 0.7 Proveedor
p pool 1.3 1.3 Reponer género
s inicio 0 1.4 Pedido hecho
m inter:mensaje 1.3 1.4 Albarán recibido
b tarea 2.6 1.4 Colocar género
f fin 3.8 1.4 Género colocado
s -> m
m -> b
b -> f
c => m : albarán`],
['mal','Un mensaje entre dos compartimentos',FICHA['msg-dentro'].mal,'Aunque trabajen en edificios distintos, comparten contenedor. Es la confusión más repetida en los exámenes.',FICHA['msg-dentro'].bien],
['mal','Un evento de tiempo como fin',FICHA['eve-fin-tiempo'].mal,'El reloj solo se espera. El fin temporal no existe en la tabla de eventos.',FICHA['eve-fin-tiempo'].bien],
['ok','Un subproceso de evento que no interrumpe',FICHA['sub-evsub'].bien,'El inicio de línea discontinua avisa sin parar el curso. Un subproceso normal no puede tener ese inicio; uno de evento, sí.']
];
// ───────── procesos correctos para romper: {n nombre, t enunciado, src, sem: errores de significado [ficha, ids, qué pasa, cómo se arregla, [[antes, después],…]]} ─────────
const MODS={
cita:{n:'Cita médica',t:'Un paciente pide cita. Recepción comprueba si tiene seguro. Si no lo tiene, rechaza la petición. Si lo tiene, le propone una fecha y espera su respuesta dos días. Si acepta, el **médico** lo atiende y recepción cobra la consulta. Si no contesta, la cita se anula.',
src:`c caja 0 0.7 Paciente
p pool 1.3 3.7 Dar cita
l1 carril 1.3 2.5 Recepción
l2 carril 3.8 1.2 Médico
s inicio:mensaje 0 2.6 Petición recibida
a tarea:usuario 1 2.6 Comprobar seguro
g xor 2.1 2.6 ¿Tiene seguro?
r fin:mensaje 2.6 1.4 Petición rechazada
o tarea:envio 3.4 2.6 Proponer fecha
v eventos 4.5 2.6
m inter:mensaje 5.5 2.6 Fecha aceptada
t inter:temporal 6.2 1.4 2 días
k fin 7.2 1.4 Cita anulada
d tarea:manual 6.6 3.9 Atender paciente
b tarea:usuario 7.9 2.6 Cobrar consulta
f fin 9 2.6 Paciente atendido
s -> a
a -> g
g -> o : Sí
g -> r : No
o -> v
v -> m
v -> t
t -> k
m -> d
d -> b
b -> f
c => s : petición
o => c : propuesta
c => m : aceptación
r => c : rechazo`,
sem:[['sig-cruce',['#2','#3','g'],'Con seguro se rechaza la petición, y sin seguro se propone fecha.','Intercambia el «Sí» y el «No».',[['g -> o : Sí','g -> o : No'],['g -> r : No','g -> r : Sí']]],
['sig-quien',['d'],'«Atender paciente» está en el compartimento de Recepción.','La hace el médico: muévela a su compartimento.',[['d tarea:manual 6.6 3.9','d tarea:manual 6.6 2.6']]],
['sig-orden',['o','a'],'Se propone fecha antes de comprobar el seguro.','Primero se comprueba el seguro; la fecha se propone solo si lo tiene.',[['a tarea:usuario 1 2.6 Comprobar seguro','a tarea:usuario 1 2.6 Elegir fecha'],['o tarea:envio 3.4 2.6 Proponer fecha','o tarea:envio 3.4 2.6 Comprobar seguro']]]]},
coche:{n:'Alquiler de coches',t:'Un cliente reserva un coche. La oficina comprueba su carné. Si no es válido, rechaza la reserva. Si lo es, prepara el contrato y, **a la vez**, el taller lava el coche. Con las dos cosas listas se entregan las llaves. Cuando el cliente devuelve el coche, el **taller** lo inspecciona. Si hay daños, la oficina cobra la reparación. Después se cierra el alquiler.',
src:`c caja 0 0.7 Cliente
p pool 1.3 3.7 Alquilar coche
l1 carril 1.3 2.5 Oficina
l2 carril 3.8 1.2 Taller
s inicio:mensaje 0 2.6 Reserva recibida
a tarea:usuario 1 2.6 Comprobar carné
g xor 2.1 2.6 ¿Es válido?
r fin:mensaje 2.7 1.4 Reserva rechazada
n and 3.2 2.6
k tarea:usuario 4.2 2.6 Preparar contrato
l tarea:manual 4.2 3.9 Lavar coche
j and 5.3 2.6
e tarea:manual 6.3 2.6 Entregar llaves
m inter:mensaje 7.4 2.6 Coche devuelto
i tarea:manual 8.3 3.9 Inspeccionar coche
h xor 9.5 2.6 ¿Hay daños?
x tarea:usuario 10.5 1.4 Cobrar reparación
f fin 11.6 2.6 Alquiler cerrado
s -> a
a -> g
g -> n : Sí
g -> r : No
n -> k
n -> l
k -> j
l -> j
j -> e
e -> m
m -> i
i -> h
h -> x : Sí
h -> f : No
x -> f
c => s : reserva
c => m : coche
r => c : rechazo`,
sem:[['sig-a-la-vez',['n','j'],'El contrato y el lavado aparecen como alternativas.','El enunciado dice «a la vez»: los dos rombos deben ser paralelos.',[['n and','n xor'],['j and','j xor']]],
['sig-cruce',['#12','#13','h'],'Se cobra la reparación cuando no hay daños.','Intercambia el «Sí» y el «No».',[['h -> x : Sí','h -> x : No'],['h -> f : No','h -> f : Sí']]],
['sig-orden',['k','e'],'Se entregan las llaves antes de tener el contrato.','Primero contrato y lavado; las llaves, después de la unión.',[['Preparar contrato','Dar las llaves'],['e tarea:manual 6.3 2.6 Entregar llaves','e tarea:usuario 6.3 2.6 Preparar contrato']]],
['sig-quien',['l'],'«Lavar coche» está en la oficina.','Lo hace el taller: muévela a su compartimento.',[['l tarea:manual 4.2 3.9','l tarea:manual 4.2 1.4']]]]},
movil:{n:'Reparación de un móvil',t:'Un cliente trae un móvil roto. El técnico diagnostica la avería, envía un presupuesto y espera la respuesta siete días. Si el cliente acepta, repara el móvil. Si la reparación pasa de diez días, avisa del retraso **y sigue reparando**. Al acabar lo devuelve. Si el cliente rechaza o no contesta, lo devuelve sin reparar.',
src:`c caja 0 0.7 Cliente
p pool 1.3 4.8 Reparar móvil
s inicio:mensaje 0 3.7 Móvil recibido
d tarea:manual 1 3.7 Diagnosticar avería
o tarea:envio 2.2 3.7 Enviar presupuesto
v eventos 3.3 3.7
n inter:mensaje 4.2 2.5 Rechazo recibido
m inter:mensaje 4.8 3.7 Aceptación recibida
t inter:temporal 5.3 1.4 7 días
j xor 6.3 1.4
r tarea:manual 6.3 3.7 Reparar móvil
b bordeno:temporal@r 10 días
w tarea:envio 7.7 4.9 Avisar del retraso
z fin 8.9 4.9 Cliente avisado
e tarea:manual 7.7 3.7 Devolver móvil
f fin 8.9 3.7 Móvil reparado
q tarea:manual 7.7 1.4 Devolver sin reparar
u fin 8.9 1.4 Móvil sin reparar
s -> d
d -> o
o -> v
v -> m
v -> n
v -> t
m -> r
r -> e
e -> f
b -> w
w -> z
n -> j
t -> j
j -> q
q -> u
c => s : móvil
o => c : presupuesto
c => m : sí
c => n : no`,
sem:[['sig-interrumpe',['b'],'El reloj de 10 días interrumpe la reparación.','El enunciado dice que se sigue reparando: borde de línea discontinua.',[['b bordeno','b borde']]],
['sig-orden',['d','o'],'El presupuesto se envía antes de diagnosticar la avería.','Sin diagnóstico no hay precio: cambia el orden.',[['d tarea:manual 1 3.7 Diagnosticar avería','d tarea:manual 1 3.7 Calcular presupuesto'],['o tarea:envio 2.2 3.7 Enviar presupuesto','o tarea:envio 2.2 3.7 Diagnosticar avería']]]]},
personal:{n:'Contratar personal',t:'Al aprobarse una vacante, Recursos Humanos publica la oferta y espera quince días. Después preselecciona candidatos usando las candidaturas guardadas. Si no hay ninguno válido, vuelve a publicar. Si los hay, Recursos Humanos los entrevista mientras el **departamento** les hace la prueba técnica. Con los dos resultados elige a uno y le envía el contrato.',
src:`p pool 0 3.7 Contratar personal
l1 carril 0 2.5 Recursos Humanos
l2 carril 2.5 1.2 Departamento
c caja 4.2 0.7 Candidato
s inicio 0 0.2 Vacante aprobada
x xor 0.9 0.2
a tarea:usuario 1.9 0.2 Publicar oferta
t inter:temporal 3 0.2 15 días
b tarea:usuario 4.1 0.2 Preseleccionar candidatos
y almacen 4.1 1.4 Candidaturas
g xor 5.2 0.2 ¿Hay válidos?
n and 6.2 0.2
e tarea:manual 7.2 0.2 Entrevistar candidatos
h tarea:manual 7.2 2.6 Hacer prueba técnica
j and 8.3 0.2
d tarea:usuario 9.3 0.2 Elegir candidato
k tarea:envio 10.5 0.2 Enviar contrato
f fin 11.6 0.2 Vacante cubierta
s -> x
x -> a
a -> t
t -> b
b -> g
g -> n : Sí
g -> x : No {arriba}
n -> e
n -> h
e -> j
h -> j
j -> d
d -> k
k -> f
y ..> b
k => c : contrato`,
sem:[['sig-cruce',['#5','#6','g'],'Si hay candidatos válidos se vuelve a publicar, y si no los hay se les entrevista.','Intercambia el «Sí» y el «No».',[['g -> n : Sí','g -> n : No'],['g -> x : No {arriba}','g -> x : Sí {arriba}']]],
['sig-quien',['h'],'La prueba técnica está en el compartimento de Recursos Humanos.','La hace el departamento.',[['h tarea:manual 7.2 2.6','h tarea:manual 7.2 1.4']]],
['sig-a-la-vez',['n','j'],'Entrevista y prueba aparecen como alternativas.','Se hacen las dos: los rombos deben ser paralelos.',[['n and','n xor'],['j and','j xor']]],
['sig-orden',['d','k'],'Se envía el contrato antes de elegir al candidato.','Primero se elige; después se envía el contrato.',[['d tarea:usuario 9.3 0.2 Elegir candidato','d tarea:usuario 9.3 0.2 Preparar contrato'],['k tarea:envio 10.5 0.2 Enviar contrato','k tarea:envio 10.5 0.2 Elegir candidato']]]]},
beca:{n:'Beca Erasmus',t:'Una estudiante envía su solicitud. Administración valida los documentos. Si falta alguno, se lo pide y espera a recibirlo. Si no llega en diez días, archiva la solicitud. Cuando está completa, la **comisión** evalúa el expediente. Con una nota de 7 o más se concede la beca y administración lo comunica. Con menos se deniega y se envía la denegación.',
src:`c caja 0 0.7 Estudiante
p pool 1.3 4.9 Conceder beca
l1 carril 1.3 3.7 Administración
l2 carril 5 1.2 Comisión
s inicio:mensaje 0 2.6 Solicitud recibida
x xor 0.9 2.6
a tarea:usuario 1.9 2.6 Validar documentos
q dato 1.9 3.8 Expediente
g xor 3 2.6 ¿Completos?
o tarea:envio 4 1.4 Pedir documentos
w tarea:recepcion 5.4 1.4 Recibir documentos
b borde:temporal@w 10 días
k fin 6.6 2.6 Solicitud archivada
e tarea:usuario 4.3 5.1 Evaluar expediente
h xor 5.5 5.1 ¿Nota ≥ 7?
y tarea:envio 7.6 3.8 Comunicar concesión
f fin 8.8 3.8 Beca concedida
z tarea:usuario 6.8 5.1 Redactar denegación
u fin:mensaje 9.6 5.1 Beca denegada
s -> x
x -> a
a -> g
g -> e : Sí
g -> o : No
o -> w
w -> x {y:1.45}
b -> k
e -> h
h -> y : Sí
h -> z : No
y -> f
z -> u
a ..> q
q ..> e
c => s : solicitud
o => c : petición
c => w : documentos {dx:-28}
y => c : concesión
u => c : denegación`,
sem:[['sig-no-interrumpe',['b'],'A los diez días se archiva, pero se sigue esperando los documentos.','El plazo pone fin a la espera: borde de línea continua.',[['b borde:','b bordeno:']]],
['sig-cruce',['#9','#10','h'],'Con buena nota se deniega, y con mala se concede.','Intercambia el «Sí» y el «No».',[['h -> y : Sí','h -> y : No'],['h -> z : No','h -> z : Sí']]],
['sig-caducidad',['b'],'El plazo está en «Pedir documentos», que es un envío.','Lo que puede tardar es la respuesta: el reloj va en «Recibir documentos».',[['b borde:temporal@w','b borde:temporal@o/.75']]]]},
comida:{n:'Pedido a domicilio',t:'Un cliente hace un pedido por la aplicación. Se cobra la tarjeta. Si el cobro falla, se avisa del rechazo y el pedido se cancela. Si se cobra, la **cocina** prepara la comida y, **mientras tanto**, la sala busca un repartidor. Con las dos cosas listas se entrega el pedido.',
src:`c caja 0 0.7 Cliente
p pool 1.3 3.9 Servir pedido
l1 carril 1.3 2.7 Sala
l2 carril 4 1.2 Cocina
s inicio:mensaje 0 1.5 Pedido recibido
a tarea:servicio 1.1 1.5 Cobrar tarjeta
b borde:error@a Rechazada
w tarea:envio 2.3 2.8 Avisar del rechazo
k fin 3.4 2.8 Pedido cancelado
n and 4.1 1.5
q tarea:manual 5.2 4.1 Cocinar pedido
r tarea:usuario 5.2 1.5 Buscar repartidor
j and 6.3 1.5
e tarea:envio 7.4 1.5 Entregar pedido
f fin 8.5 1.5 Pedido entregado
s -> a
a -> n
b -> w
w -> k
n -> q
n -> r
q -> j
r -> j
j -> e
e -> f
c => s : pedido
w => c : aviso
e => c : comida`,
sem:[['sig-a-la-vez',['n','j'],'Cocinar y buscar repartidor aparecen como alternativas.','Se hacen las dos cosas: los rombos deben ser paralelos.',[['n and','n xor'],['j and','j xor']]],
['sig-quien',['q'],'«Cocinar pedido» está en la sala.','Lo hace la cocina.',[['q tarea:manual 5.2 4.1','q tarea:manual 5.2 2.8']]]]}
};
// enunciados de los procesos que ya tenía la web
const BASET={pedido:['Atender un pedido','Llega un pedido. Se comprueban las existencias. Si no hay, se rechaza. Si hay, se prepara el paquete y, a la vez, se emite la factura. Con las dos cosas listas se envía el paquete.',[['sig-cruce',['#2','#3','g'],'Se rechaza el pedido cuando hay existencias.','Intercambia el «Sí» y el «No».',[['g -> n : Sí','g -> n : No'],['g -> r : No','g -> r : Sí']]]]],
prestamo:['Prestar un libro','Llega la petición de un socio. Se busca su ficha. Si está al día, se registra el préstamo y se entrega el libro. Si no, se le avisa de la sanción.',[['sig-cruce',['#2','#3','g'],'Se presta el libro a quien no está al día.','Intercambia el «Sí» y el «No».',[['g -> b : Sí','g -> b : No'],['g -> r : No','g -> r : Sí']]]]],
incidencia:['Resolver una incidencia','Un usuario avisa de una incidencia. Soporte la clasifica. El técnico la diagnostica. Si hace falta una pieza, la pide. Después repara. Soporte avisa al usuario.',[]],
viaje:['Organizar un viaje','Un viajero pide un viaje. La agencia prepara una propuesta. Después reserva el vuelo, reserva el hotel y contrata el seguro, todo a la vez. Cuando las tres cosas están listas, envía la documentación.',[['sig-a-la-vez',['n','j'],'Vuelo, hotel y seguro aparecen como alternativas: se haría solo uno.','Se hacen las tres cosas: los rombos deben ser paralelos.',[['n and','n xor'],['j and','j xor']]]]]};
