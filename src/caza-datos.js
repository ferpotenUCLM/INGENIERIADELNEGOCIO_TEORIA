'use strict';
// ───────── catálogo de fallos en BPMN: regla, pista, porqué, arreglo, dibujo malo y dibujo bueno ─────────
const FCAT=[['sec','Flujo de secuencia','Las flechas de línea continua'],['msg','Flujo de mensaje','Las flechas de línea discontinua'],['eve','Eventos','Los círculos'],['nod','Nodos','Los rombos'],['con','Contenedores y compartimentos','Las cajas de los participantes'],['sub','Actividades y subprocesos','Las cajas redondeadas'],['dat','Datos y artefactos','Documentos, almacenes, grupos y notas'],['sig','Significado','Está bien dibujado, pero cuenta otra cosa'],['est','Nombres y estilo','No rompe ninguna regla, pero confunde']];
const FICHAS=[],FICHA={};
/** id, categoría, nivel (1-3), nombre, {r regla, c cómo se ve, p por qué falla, s arreglo, e enunciado, mal, i ids, eco, bien, ap apodo de antipatrón, t lámina} */
const F=(id,cat,lv,n,o)=>{const f={id,cat,lv,n,...o};FICHAS.push(f);FICHA[id]=f};
// ── flujo de secuencia
F('sec-pool','sec',1,'La secuencia cruza el contenedor',{ap:'Saltar la valla',t:'4c.32',
 r:'Un flujo de secuencia nunca sale de su contenedor.',c:'Una línea **continua** que toca dos contenedores distintos.',p:'Cada contenedor es un proceso con su propio token. El token de uno no puede entrar en el otro: solo pueden mandarse mensajes.',s:'Cámbialo por un flujo de mensaje (línea discontinua).',
 mal:`a pool 0 1.2 Comprar material
b pool 1.5 1.2 Servir material
s inicio 0 0.1 Falta material
t tarea:envio 1.3 0.1 Pedir material
f fin 2.6 0.1 Material pedido
s2 inicio:temporal 0 1.6 Cada mañana
u tarea:recepcion 1.3 1.6 Recibir pedidos
g fin 2.6 1.6 Pedidos anotados
s -> t
t -> f
s2 -> u
u -> g
t -> u`,i:['#4'],bien:m=>m.replace('t -> u','t => u : pedido')});
F('sec-inicio','sec',1,'Una flecha entra en el evento de inicio',{ap:'Volver a nacer',
 r:'Un evento de inicio no tiene entradas.',c:'Una flecha hacia atrás que acaba en el círculo de borde fino.',p:'El inicio crea un caso nuevo. Si el caso ya existe, no puede volver a nacer.',s:'Lleva la vuelta a la primera actividad, o a un nodo exclusivo colocado delante.',
 mal:`s inicio 0 0.5 Informe recibido
a tarea 1.1 0.5 Revisar informe
g xor 2.3 0.5 ¿Correcto?
f fin 3.5 0.5 Informe aprobado
c tarea 1.1 1.7 Corregir informe
s -> a
a -> g
g -> f : Sí
g -> c : No
c -> s {z}`,i:['#4','s'],eco:['c'],bien:m=>m.replace('c -> s {z}','c -> a')});
F('sec-fin','sec',1,'Una flecha sale del evento de fin',{ap:'El muerto que anda',
 r:'Un evento de fin no tiene salidas.',c:'Después del círculo de borde grueso hay algo más.',p:'El fin destruye el token. No queda nada que pueda seguir.',s:'Si solo era un hito, usa un evento intermedio. Si era el final, borra lo que viene detrás.',
 mal:`s inicio 0 0.3 Pedido recibido
a tarea 1.1 0.3 Enviar pedido
f fin 2.2 0.3 Pedido enviado
b tarea 3.3 0.3 Archivar pedido
z fin 4.4 0.3 Pedido archivado
s -> a
a -> f
f -> b
b -> z`,i:['#2','f'],eco:['b'],bien:m=>m.replace('f fin','f lanza')});
F('sec-suelta','sec',1,'Una actividad a la que no llega nada',{ap:'La isla',
 r:'Todo elemento debe estar en un camino que va de un inicio a un fin.',c:'Un elemento con flecha de salida y sin flecha de entrada.',p:'Ningún token llega hasta ahí, así que nunca se ejecuta. Con un inicio dibujado, no hay entradas sobrentendidas.',s:'Únela al camino en el punto donde toque hacerla.',
 mal:`s inicio 0 0.3 Queja recibida
a tarea 1.1 0.3 Resolver queja
f fin 3.4 0.3 Queja cerrada
b tarea 2.2 1.4 Avisar al cliente
s -> a
a -> f
b -> f`,i:['b'],eco:['#2'],bien:`s inicio 0 0.3 Queja recibida
a tarea 1.1 0.3 Resolver queja
b tarea 2.3 0.3 Avisar al cliente
f fin 3.4 0.3 Queja cerrada
s -> a
a -> b
b -> f`});
F('sec-colgada','sec',1,'Un camino que no llega a ningún fin',{ap:'El callejón sin salida',
 r:'Cada camino termina en un evento de fin.',c:'Una tarea o un nodo del que no sale nada.',p:'El token se queda ahí y nadie sabe cómo acaba el caso. El estándar solo permite omitir el fin si no usas ningún inicio ni ningún fin en todo el proceso.',s:'Une ese camino con lo siguiente, o ponle su propio fin con su estado.',
 mal:`s inicio 0 0.3 Pedido recibido
a tarea 1.1 0.3 Comprobar existencias
g xor 2.2 0.3 ¿Hay?
b tarea 3.4 0.3 Preparar pedido
f fin 4.6 0.3 Pedido listo
c tarea 3.4 1.5 Encargar al proveedor
s -> a
a -> g
g -> b : Sí
g -> c : No
b -> f`,i:['c'],eco:['#3'],bien:m=>m+'\nc -> b'});
F('sec-cond-nodo','sec',2,'El rombito de condición sale de un nodo',{t:'4c.38',
 r:'El flujo condicional (con rombo pequeño en el origen) solo sale de una actividad.',c:'Un rombo pequeño pegado al rombo grande.',p:'El nodo ya decide. Ponerle otra condición a su flecha es decirlo dos veces con dos símbolos distintos.',s:'Quita el rombo pequeño: sobre la salida del nodo basta con la etiqueta.',
 mal:`s inicio 0 0.3 Solicitud recibida
a tarea 1.1 0.3 Revisar solicitud
g xor 2.2 0.3 ¿Completa?
b tarea 3.5 0.3 Tramitar solicitud
f fin 4.6 0.3 Solicitud tramitada
z fin 3.5 1.4 Solicitud devuelta
s -> a
a -> g
g ?-> b : Sí
g -> z : No
b -> f`,i:['#2'],eco:['g'],bien:m=>m.replace('?->','->')});
F('sec-cond-sola','sec',3,'Una actividad cuya única salida es condicional',{ap:'¿Y si no?',
 r:'Si una actividad tiene una salida condicional, necesita al menos otra salida (normal o por defecto).',c:'Un rombo pequeño en la única flecha que sale de una tarea.',p:'Si la condición no se cumple, el token no tiene por dónde salir y el caso se para.',s:'Añade una salida por defecto (la flecha con la rayita) para el resto de casos.',
 mal:`s inicio 0 0.3 Coche devuelto
a tarea 1.2 0.3 Revisar coche
b tarea 2.7 1.4 Abrir parte de daños
f fin 4 0.3 Coche disponible
s -> a
a ?-> b : si hay daños {v}
b -> f`,i:['#1'],eco:['a'],bien:m=>m+'\na *-> f : en otro caso'});
F('sec-def','sec',3,'Salida «por defecto» en un nodo paralelo',{
 r:'La flecha por defecto (con la rayita) solo sale de nodos exclusivos, inclusivos o complejos, o de una actividad.',c:'Una rayita cruzada en la salida de un rombo con **+**.',p:'«Por defecto» significa «en otro caso». Un nodo paralelo no elige: activa todas las salidas siempre.',s:'Quita la rayita. Si de verdad hay que elegir, el nodo debe ser exclusivo o inclusivo.',
 mal:`s inicio 0 0.6 Fiesta acordada
n and 1 0.6
b tarea 2.1 0 Reservar local
c tarea 2.1 1.3 Encargar comida
j and 3.2 0.6
f fin 4.2 0.6 Todo reservado
s -> n
n *-> b
n -> c
b -> j
c -> j
j -> f`,i:['#1'],eco:['n'],bien:m=>m.replace('*->','->')});
F('sec-aso','sec',1,'Una asociación hace de flecha de orden',{
 r:'El orden se marca con flujo de secuencia. La asociación (línea de puntos) es para datos y anotaciones.',c:'Dos tareas unidas por puntitos.',p:'La asociación no lleva token. La segunda tarea se queda sin entrada.',s:'Sustitúyela por un flujo de secuencia.',
 mal:`s inicio 0 0.3 Avería avisada
a tarea 1.1 0.3 Localizar avería
b tarea 2.5 0.3 Reparar avería
f fin 3.7 0.3 Avería resuelta
s -> a
a .. b
b -> f`,i:['#1'],eco:['a','b'],bien:m=>m.replace('a .. b','a -> b')});
// ── flujo de mensaje
F('msg-dentro','msg',1,'Un mensaje dentro del mismo contenedor',{ap:'Cartas dentro de casa',t:'4c.34',
 r:'Un flujo de mensaje une dos contenedores distintos. Nunca dos puntos del mismo.',c:'Una línea discontinua que empieza y acaba en la misma caja, aunque cambie de compartimento.',p:'Los compartimentos comparten un solo proceso y un solo token. Para pasar el trabajo a otra persona basta con la flecha normal.',s:'Cámbialo por un flujo de secuencia.',
 mal:`p pool 0 2.4 Pagar nóminas
l1 carril 0 1.2 Personal
l2 carril 1.2 1.2 Tesorería
s inicio:temporal 0 0.1 Cada día 28
a tarea:usuario 1.3 0.1 Calcular nómina
b tarea:usuario 2.7 1.3 Ordenar transferencia
f fin 4 1.3 Nómina pagada
s -> a
a => b
b -> f`,i:['#1'],eco:['a','b'],bien:m=>m.replace('a => b','a -> b')});
F('msg-nodo','msg',1,'Un mensaje llega a un nodo o sale de él',{ap:'Gritarle a un cruce',t:'4c.38',
 r:'Los nodos (rombos) no envían ni reciben mensajes.',c:'Una línea discontinua que toca un rombo.',p:'Un nodo solo dirige el token según un dato que **ya** se tiene. No trabaja, no escucha y no habla.',s:'Pon delante una tarea de recepción o un evento de mensaje, y que el nodo decida después.',
 mal:`c caja 0 0.7 Cliente
p pool 1.3 2.5 Vender reforma
s inicio 0 1.5 Obra medida
a tarea:envio 1.2 1.5 Enviar presupuesto
g xor 2.6 1.5 ¿Acepta?
b tarea 3.8 1.5 Empezar obra
f fin 5 1.5 Obra empezada
z fin 3.8 2.6 Venta perdida
s -> a
a -> g
g -> b : Sí
g -> z : No
b -> f
a => c : presupuesto
c => g : respuesta`,i:['#6'],eco:['g'],bien:`c caja 0 0.7 Cliente
p pool 1.3 2.5 Vender reforma
s inicio 0 1.5 Obra medida
a tarea:envio 1.2 1.5 Enviar presupuesto
m inter:mensaje 2.4 1.5 Respuesta recibida
g xor 3.5 1.5 ¿Acepta?
b tarea 4.7 1.5 Empezar obra
f fin 5.9 1.5 Obra empezada
z fin 4.7 2.6 Venta perdida
s -> a
a -> m
m -> g
g -> b : Sí
g -> z : No
b -> f
a => c : presupuesto
c => m : respuesta`});
F('msg-sentido','msg',1,'El sobre no cuadra con el sentido del mensaje',{
 r:'Sobre **negro**, envía. Sobre **blanco**, recibe. La flecha tiene que ir en ese sentido.',c:'Una tarea con sobre blanco de la que sale un mensaje, o con sobre negro a la que le llega uno.',p:'El dibujo dice una cosa y el símbolo la contraria. Quien lo implemente no sabrá a cuál hacer caso.',s:'Cambia el tipo de tarea, o gira la flecha.',
 mal:`c caja 0 0.7 Cliente
p pool 1.3 1.3 Facturar pedido
s inicio 0 1.4 Pedido entregado
a tarea:usuario 1.2 1.4 Calcular importe
e tarea:recepcion 2.5 1.4 Enviar factura
f fin 3.7 1.4 Factura enviada
s -> a
a -> e
e -> f
e => c : factura`,i:['e','#3'],bien:m=>m.replace('recepcion','envio')});
F('msg-fin','msg',2,'Un mensaje llega a un evento de fin',{
 r:'Un evento de fin no recibe mensajes. Solo puede enviarlos.',c:'Una punta de flecha discontinua en el círculo grueso.',p:'Al llegar al fin, el caso ya ha acabado. No queda nadie para leer el mensaje.',s:'Recíbelo **antes**, con un evento intermedio de mensaje o una tarea de recepción.',e:'La tienda entrega el mueble, espera la valoración del cliente y cierra el pedido.',
 mal:`c caja 0 0.7 Cliente
p pool 1.3 1.3 Entregar mueble
s inicio 0 1.4 Mueble listo
a tarea:manual 1.2 1.4 Llevar mueble
f fin 2.6 1.4 Pedido cerrado
s -> a
a -> f
c => f : valoración`,i:['#2','f'],bien:`c caja 0 0.7 Cliente
p pool 1.3 1.3 Entregar mueble
s inicio 0 1.4 Mueble listo
a tarea:manual 1.2 1.4 Llevar mueble
m inter:mensaje 2.4 1.4 Valoración recibida
f fin 3.6 1.4 Pedido cerrado
s -> a
a -> m
m -> f
c => m : valoración`});
F('msg-inicio','msg',2,'Un evento de inicio envía un mensaje',{
 r:'Un evento de inicio no envía mensajes. Solo puede recibirlos.',c:'Una línea discontinua que nace en el círculo de borde fino.',p:'El inicio espera a que pase algo. Enviar es una acción, y las acciones van en actividades o en eventos de lanzamiento.',s:'Pon una tarea de envío justo después del inicio.',
 mal:`c caja 0 0.7 Socio
p pool 1.3 1.3 Dar de alta
s inicio:mensaje 0.4 1.4 Alta solicitada
a tarea:usuario 1.7 1.4 Crear carné
f fin 3 1.4 Socio dado de alta
s -> a
a -> f
c => s : solicitud {dx:-9,izq}
s => c : acuse {dx:9}`,i:['#3'],eco:['s'],bien:`c caja 0 0.7 Socio
p pool 1.3 1.3 Dar de alta
s inicio:mensaje 0 1.4 Alta solicitada
e tarea:envio 1.2 1.4 Enviar acuse
a tarea:usuario 2.5 1.4 Crear carné
f fin 3.7 1.4 Socio dado de alta
s -> e
e -> a
a -> f
c => s : solicitud
e => c : acuse`});
F('msg-tipo','msg',1,'Llega un mensaje a un inicio sin sobre',{
 r:'Si un mensaje pone en marcha el proceso, el inicio es de tipo mensaje.',c:'Una flecha discontinua que acaba en un círculo vacío.',p:'El inicio general significa «empieza, sin decir por qué». Si lo despierta una carta, hay que dibujar la carta.',s:'Ponle el sobre blanco: inicio de mensaje.',
 mal:`c caja 0 0.7 Vecino
p pool 1.3 1.3 Arreglar farola
s inicio 0 1.4 Aviso recibido
a tarea:manual 1.2 1.4 Cambiar bombilla
f fin 2.4 1.4 Farola arreglada
s -> a
a -> f
c => s : aviso`,i:['s','#2'],bien:m=>m.replace('s inicio','s inicio:mensaje')});
F('msg-sustituye','msg',2,'Los mensajes sustituyen a la secuencia',{ap:'El hilo que falta',t:'4c.32',
 r:'Dentro de cada contenedor, el camino del inicio al fin se hace solo con flujo de secuencia.',c:'Dos tareas seguidas de un mismo contenedor sin flecha continua entre ellas: el dibujo «sigue» por el otro contenedor.',p:'El mensaje no transporta el token. El caso se para en la primera tarea, y la segunda nunca empieza.',s:'Une las dos tareas con un flujo de secuencia y deja también los mensajes.',
 mal:`a pool 0 1.2 Contratar seguro
b pool 1.6 1.3 Emitir póliza
s inicio 0 0.1 Coche comprado
t tarea:envio 1.2 0.1 Pedir póliza
u tarea:recepcion 3.8 0.1 Recibir póliza
f fin 5 0.1 Coche asegurado
s2 inicio:mensaje 1.2 1.7 Petición recibida
v tarea 2.5 1.7 Preparar póliza
g fin:mensaje 3.8 1.7 Póliza emitida
s -> t
u -> f
s2 -> v
v -> g
t => s2 : petición
g => u : póliza`,i:['t','u'],bien:m=>m+'\nt -> u'});
F('msg-blanco','msg',2,'Un evento de sobre blanco envía un mensaje',{t:'4c.36',
 r:'El evento intermedio con el sobre blanco **espera**. El del sobre negro **envía**.',c:'Un círculo doble con sobre blanco del que sale una línea discontinua.',p:'Tal como está, el proceso se queda esperando una carta que nadie le va a mandar.',s:'Usa el evento intermedio de lanzamiento (sobre negro).',
 mal:`c caja 0 0.7 Pasajero
p pool 1.3 1.3 Gestionar retraso
s inicio 0 1.4 Vuelo retrasado
a tarea 1.2 1.4 Calcular nueva hora
m inter:mensaje 2.5 1.4 Pasajero avisado
f fin 3.7 1.4 Retraso gestionado
s -> a
a -> m
m -> f
m => c : nueva hora`,i:['m','#3'],bien:m=>m.replace('m inter','m lanza')});
F('msg-borde','msg',3,'Un evento de borde envía un mensaje',{ap:'La ventana por la que se grita',t:'4c.36',
 r:'Los eventos de borde solo capturan: escuchan mientras se hace la actividad. No envían.',c:'Un sobre pegado al borde de una tarea con una flecha discontinua que **sale**.',p:'Un evento de borde significa «si mientras tanto ocurre esto, haz aquello». Enviar no es algo que «ocurra»: es trabajo.',s:'Que envíe la propia tarea, o un evento de lanzamiento detrás de ella.',
 mal:`c caja 0 0.7 Cliente
p pool 1.3 2.4 Preparar presupuesto
s inicio 0 2.5 Visita hecha
a tarea 1.4 2.5 Hacer presupuesto
b borde:mensaje@a/.5 Enviado
f fin 2.8 2.5 Presupuesto hecho
s -> a
a -> f
b => c : presupuesto {dx2:75,y:3.5}`,i:['b','#2'],bien:`c caja 0 0.7 Cliente
p pool 1.3 1.3 Preparar presupuesto
s inicio 0 1.4 Visita hecha
a tarea 1.2 1.4 Hacer presupuesto
e tarea:envio 2.5 1.4 Enviar presupuesto
f fin 3.7 1.4 Presupuesto enviado
s -> a
a -> e
e -> f
e => c : presupuesto`});
F('msg-silencio','msg',3,'Se espera una respuesta que a veces no llega',{ap:'El plantón',
 r:'Si un proceso espera un mensaje, el otro debe enviarlo por **todos** sus caminos, o la espera debe tener un plazo.',c:'Sigue los dos procesos a la vez. ¿Hay un final del otro lado que no manda nada?',p:'Si el proveedor rechaza, acaba sin avisar. La tienda se queda esperando para siempre.',s:'Que el rechazo también envíe un mensaje. Y, además, pon un plazo a la espera.',
 mal:`a pool 0 1.2 Pedir piezas
b pool 1.6 2.4 Servir piezas
s inicio 0 0.1 Faltan piezas
t tarea:envio 1.1 0.1 Enviar pedido
m inter:mensaje 4.6 0.1 Respuesta recibida
f fin 5.8 0.1 Pedido resuelto
s2 inicio:mensaje 1.1 1.7 Pedido recibido
v tarea 2.2 1.7 Mirar almacén
g xor 3.4 1.7 ¿Hay piezas?
w fin:mensaje 4.6 1.7 Piezas enviadas
z fin 4.6 2.9 Pedido rechazado
s -> t
t -> m
m -> f
s2 -> v
v -> g
g -> w : Sí
g -> z : No
t => s2 : pedido
w => m : albarán {izq}`,i:['z','m'],bien:m=>m.replace('z fin 4.6 2.9','z fin:mensaje 5.8 2.9')+'\nz => m : aviso {dx:0,dx2:10,y:1.4}'});
// ── eventos
F('eve-fin-tiempo','eve',1,'Un fin con reloj',{
 r:'No existe el fin temporal. El reloj solo **espera**, y un fin no espera nada.',c:'Un reloj dentro del círculo grueso.',p:'Un fin es un resultado. «A los 30 días» es una espera que va antes.',s:'Pon un evento intermedio temporal y, después, un fin que diga en qué estado queda.',
 mal:`s inicio 0 0.3 Multa puesta
a tarea 1.1 0.3 Notificar multa
f fin:temporal 2.3 0.3 A los 30 días
s -> a
a -> f`,i:['f'],bien:`s inicio 0 0.3 Multa puesta
a tarea 1.1 0.3 Notificar multa
t inter:temporal 2.3 0.3 30 días
f fin 3.4 0.3 Plazo cerrado
s -> a
a -> t
t -> f`});
F('eve-inicio-error','eve',2,'Un proceso que empieza con un error',{
 r:'El inicio de error solo existe dentro de un **subproceso de evento**. Un proceso normal no puede empezar así.',c:'Un rayo en el primer círculo del proceso.',p:'Un error se lanza dentro de algo que ya está en marcha. Antes de empezar no hay nada que pueda fallar.',s:'Usa un inicio condicional, de mensaje o de señal: es lo que de verdad te avisa del problema.',
 mal:`s inicio:error 0 0.3 Servidor caído
a tarea 1.2 0.3 Reiniciar servidor
f fin 2.4 0.3 Servidor en marcha
s -> a
a -> f`,i:['s'],bien:m=>m.replace('error','condicional')});
F('eve-error-flujo','eve',2,'Un evento de error en medio del camino',{ap:'Pasar por encima de la mina',
 r:'El error se captura solo en el **borde** de una actividad (o en un subproceso de evento). No existe como intermedio dentro del flujo.',c:'Un círculo doble con un rayo entre dos flechas normales.',p:'En medio del camino diría «siempre que llegue aquí, espera un error». Es justo lo contrario de una excepción.',s:'Pega el evento al borde de la tarea que puede fallar y saca de ahí el camino de excepción.',
 mal:`s inicio 0 0.3 Compra confirmada
a tarea:servicio 1.2 0.3 Cobrar tarjeta
e inter:error 2.4 0.3 Tarjeta rechazada
b tarea 3.6 0.3 Avisar al comprador
f fin 4.8 0.3 Compra anulada
s -> a
a -> e
e -> b
b -> f`,i:['e'],bien:`s inicio 0 0.3 Compra confirmada
a tarea:servicio 1.3 0.3 Cobrar tarjeta
e borde:error@a Rechazada
k fin 2.7 0.3 Compra cobrada
b tarea 2.7 1.5 Avisar al comprador
f fin 3.9 1.5 Compra anulada
s -> a
a -> k
e -> b
b -> f`});
F('eve-error-noint','eve',2,'Un error que no interrumpe',{
 r:'El evento de borde de error **siempre interrumpe**. No existe la versión de borde discontinuo.',c:'Un rayo dentro de un círculo doble de línea discontinua.',p:'Si la actividad ha fallado, ya no puede seguir. Para avisar sin parar existe el **escalado**.',s:'Dibújalo con línea continua. Si el trabajo debe seguir, usa un evento de escalado.',
 mal:`s inicio 0 0.3 Copia programada
a tarea:servicio 1.3 0.3 Copiar datos
e bordeno:error@a Disco lleno
f fin 2.7 0.3 Copia hecha
b tarea 2.7 1.5 Avisar al técnico
z fin 3.9 1.5 Copia fallida
s -> a
a -> f
e -> b
b -> z`,i:['e'],bien:m=>m.replace('bordeno','borde')});
F('eve-cancel','eve',3,'Cancelación fuera de una transacción',{
 r:'El evento de cancelación solo existe en el borde o como fin de una **transacción** (subproceso de borde doble).',c:'Un aspa en el borde de una tarea o de un subproceso normal.',p:'Cancelar significa deshacer un conjunto que tenía que salir entero. Una tarea suelta no tiene nada que deshacer en bloque.',s:'Usa un evento de error o de mensaje, o convierte la actividad en transacción.',
 mal:`s inicio 0 0.3 Viaje elegido
a sub 1.3 0.3 Reservar viaje
e borde:cancelacion@a Anulado
f fin 2.7 0.3 Viaje reservado
b tarea 2.7 1.5 Avisar al viajero
z fin 3.9 1.5 Viaje anulado
s -> a
a -> f
e -> b
b -> z`,i:['e'],bien:m=>m.replace('cancelacion','error')});
F('eve-lanza-tiempo','eve',2,'Un reloj que se «lanza»',{
 r:'El tiempo no se lanza: solo se espera. No existe el reloj negro.',c:'Un reloj relleno, con aspecto de evento de lanzamiento.',p:'Nadie puede «provocar» que pasen dos horas. Lo mismo vale para la condición: solo se captura.',s:'Usa el evento intermedio temporal de captura.',
 mal:`s inicio 0 0.3 Masa hecha
a tarea 1.1 0.3 Tapar masa
t lanza:temporal 2.3 0.3 2 horas
b tarea 3.4 0.3 Hornear pan
f fin 4.6 0.3 Pan hecho
s -> a
a -> t
t -> b
b -> f`,i:['t'],bien:m=>m.replace('lanza','inter')});
F('eve-borde-sin','eve',1,'Un evento de borde sin salida',{ap:'La alarma que no avisa a nadie',
 r:'Todo evento de borde tiene una flecha de salida (menos el de compensación).',c:'Un círculo pegado a una tarea y nada que salga de él.',p:'Dice «si pasan 2 horas…» y no acaba la frase.',s:'Dibuja qué se hace cuando salta: su camino, hasta un fin.',
 mal:`s inicio 0 0.3 Examen repartido
a tarea 1.3 0.3 Hacer examen
b borde:temporal@a 2 horas
f fin 2.7 0.3 Examen entregado
s -> a
a -> f`,i:['b'],bien:m=>m+'\nr tarea 2.7 1.5 Recoger examen\nz fin 3.9 1.5 Tiempo agotado\nb -> r\nr -> z'});
F('eve-borde-entra','eve',2,'Una flecha entra en un evento de borde',{
 r:'Un evento de borde no tiene entradas.',c:'Una flecha continua que acaba en el círculo pegado a la tarea.',p:'El evento de borde se arma solo cuando empieza su actividad. No hace falta (ni se puede) llevarle el token.',s:'Lleva la flecha a la actividad.',
 mal:`s inicio 0 0.3 Público sentado
p tarea 1.1 0.3 Presentar ponente
a tarea 2.6 0.3 Dar la charla
b borde:temporal@a 1 hora
f fin 3.9 0.3 Charla acabada
r tarea 3.9 1.5 Cortar la charla
z fin 5 1.5 Charla cortada
s -> p
p -> b
a -> f
b -> r
r -> z`,i:['#1'],eco:['a','b'],bien:m=>m.replace('p -> b','p -> a')});
F('eve-borde-nodo','eve',3,'Un evento pegado a un rombo',{ap:'El reloj mal colgado',
 r:'Los eventos de borde solo se pegan a **actividades**: tareas y subprocesos. Nunca a un nodo ni a otro evento.',c:'Un círculo doble en el borde de un rombo.',p:'Un nodo decide al instante. No dura nada, así que no puede vencer un plazo «mientras» decide.',s:'Usa un nodo **basado en eventos**: una salida para la respuesta y otra para el plazo.',e:'Se envía una oferta. El cliente puede aceptarla. Si en tres días no contesta, la oferta caduca.',
 mal:`s inicio 0 0.3 Oferta lista
a tarea:envio 1.1 0.3 Enviar oferta
g xor 2.5 0.3 ¿Acepta?
b borde:temporal@g/.5 3 días
c tarea 3.8 0.3 Preparar contrato
f fin 5 0.3 Contrato preparado
z fin 3.8 1.5 Oferta caducada
s -> a
a -> g
g -> c : Sí
c -> f
b -> z`,i:['b'],eco:['g'],bien:`s inicio 0 0.3 Oferta lista
a tarea:envio 1.1 0.3 Enviar oferta
g eventos 2.3 0.3
m inter:mensaje 3.4 0.3 Oferta aceptada
t inter:temporal 3.4 1.5 3 días
c tarea 4.6 0.3 Preparar contrato
f fin 5.8 0.3 Contrato preparado
z fin 4.6 1.5 Oferta caducada
s -> a
a -> g
g -> m
g -> t
m -> c
c -> f
t -> z`});
F('eve-retraso','eve',2,'Un plazo donde tenía que haber una espera',{ap:'Confundir «esperar» con «tardar demasiado»',t:'4c.33',
 r:'Reloj **entre** dos tareas: espera ese tiempo. Reloj en el **borde**: límite de lo que puede durar la tarea.',c:'Lee la frase del enunciado. ¿Dice «tres días después» o dice «si tarda más de tres días»?',p:'Dibujado así, se llama al cliente solo si **escribir y enviar** la factura cuesta más de tres días.',s:'Saca el reloj al camino, entre las dos tareas.',e:'Se envía la factura. Tres días después, se llama al cliente para confirmar el pago.',
 mal:`s inicio 0 0.3 Pedido servido
a tarea 1.3 0.3 Enviar factura
b borde:temporal@a 3 días
f fin 2.7 0.3 Factura enviada
c tarea 2.7 1.5 Llamar al cliente
z fin 3.9 1.5 Pago confirmado
s -> a
a -> f
b -> c
c -> z`,i:['b'],eco:['c'],bien:`s inicio 0 0.3 Pedido servido
a tarea 1.1 0.3 Enviar factura
t inter:temporal 2.3 0.3 3 días
c tarea 3.4 0.3 Llamar al cliente
z fin 4.6 0.3 Pago confirmado
s -> a
a -> t
t -> c
c -> z`});
F('eve-limite','eve',2,'Una espera donde tenía que haber un plazo',{ap:'Confundir «tardar demasiado» con «esperar»',t:'4c.33',
 r:'Un reloj entre dos tareas se cumple **siempre**. Un límite de duración va en el borde de la actividad.',c:'El enunciado dice «si tarda más de…» y el reloj está en medio del camino.',p:'Dibujado así, el informe se hace, luego se esperan dos días sin hacer nada y se avisa al jefe **siempre**.',s:'Pega el reloj al borde de la tarea y saca de ahí el aviso.',e:'Si preparar el informe cuesta más de dos días, se interrumpe y se avisa al jefe.',
 mal:`s inicio 0 0.3 Informe pedido
a tarea 1.1 0.3 Preparar informe
t inter:temporal 2.3 0.3 2 días
c tarea 3.4 0.3 Avisar al jefe
z fin 4.6 0.3 Informe fuera de plazo
s -> a
a -> t
t -> c
c -> z`,i:['t'],eco:['a','c'],bien:`s inicio 0 0.3 Informe pedido
a tarea 1.3 0.3 Preparar informe
b borde:temporal@a 2 días
f fin 2.7 0.3 Informe preparado
c tarea 2.7 1.5 Avisar al jefe
z fin 3.9 1.5 Informe fuera de plazo
s -> a
a -> f
b -> c
c -> z`});
F('eve-inicio-medio','eve',1,'Un evento de inicio en mitad del camino',{ap:'Nacer a mitad de vida',t:'4c.33',
 r:'Lo que ocurre durante el proceso es un evento **intermedio** (borde doble).',c:'Un círculo de borde **fino** con flechas a los dos lados.',p:'El borde fino crea un caso nuevo. En medio del camino, el token no puede entrar en él.',s:'Dibújalo con borde doble: evento intermedio.',
 mal:`s inicio 0 0.3 Semilla plantada
a tarea 1.1 0.3 Regar planta
t inicio:temporal 2.3 0.3 7 días
b tarea 3.4 0.3 Abonar planta
f fin 4.6 0.3 Planta cuidada
s -> a
a -> t
t -> b
b -> f`,i:['t','#1'],bien:m=>m.replace('t inicio','t inter')});
F('eve-enlace','eve',3,'Enlaces que no hacen pareja',{ap:'El portal sin salida',
 r:'Cada enlace de salida (flecha negra) necesita un enlace de entrada (flecha blanca) con el **mismo nombre**, en el mismo proceso.',c:'Dos flechas en círculos dobles con letras distintas, o una sola.',p:'El enlace es una flecha de secuencia cortada en dos para no cruzar el dibujo. Si las mitades no coinciden, el token se pierde.',s:'Pon el mismo nombre en las dos mitades.',
 mal:`s inicio 0 0.3 Obra adjudicada
a tarea 1.1 0.3 Pedir licencia
e lanza:enlace 2.3 0.3 A
c inter:enlace 0 1.6 B
b tarea 1.1 1.6 Empezar obra
f fin 2.3 1.6 Obra empezada
s -> a
a -> e
c -> b
b -> f`,i:['e','c'],bien:m=>m.replace('1.6 B','1.6 A')});
F('eve-sub-inicio','eve',3,'Un subproceso normal que empieza con un mensaje',{
 r:'Un subproceso normal empieza con un inicio **general**. Los inicios con tipo son para procesos y para subprocesos de evento.',c:'Dentro de una caja grande de línea continua, un inicio con sobre, reloj u otro dibujo.',p:'El subproceso arranca porque le llega el token desde fuera. Si además espera un mensaje para arrancar, hay dos disparadores que se contradicen.',s:'Pon un inicio general y, dentro, un evento intermedio que espere el mensaje.',
 mal:`s inicio 0 0.45 Curso abierto
x exp 0.8 0 4.4x1.7 Matricular alumno
i inicio:mensaje 1.1 0.6 Impreso recibido
b tarea 2.5 0.6 Comprobar datos
e fin 3.9 0.6 Datos correctos
f fin 5.9 0.45 Alumno matriculado
s -> x
i -> b
b -> e
x -> f`,i:['i'],bien:`s inicio 0 0.45 Curso abierto
x exp 0.8 0 5.2x1.7 Matricular alumno
i inicio 1 0.6
m inter:mensaje 2 0.6 Impreso recibido
b tarea 3.3 0.6 Comprobar datos
e fin 4.6 0.6 Datos correctos
f fin 6.7 0.45 Alumno matriculado
s -> x
i -> m
m -> b
b -> e
x -> f`});
F('eve-evsub-general','eve',3,'Un subproceso de evento sin disparador',{
 r:'Un subproceso de evento (borde de puntos) empieza con **un** inicio con tipo: mensaje, tiempo, error…',c:'Una caja de borde punteado con un inicio vacío dentro.',p:'Nadie le lleva el token con una flecha. Si su inicio no dice qué lo despierta, no se despertará nunca.',s:'Ponle al inicio el tipo del suceso que lo activa.',
 mal:`p pool 0 3 Preparar pedido
s inicio 0 0.1 Pedido recibido
a tarea 1.2 0.1 Preparar paquete
b tarea 2.6 0.1 Enviar paquete
f fin 3.9 0.1 Paquete enviado
x evsub 0.9 1.3 3.4x1.6 Si se anula
i inicio 1.2 1.8 Pedido anulado
c tarea 2.4 1.8 Devolver dinero
z fin 3.5 1.8 Pedido cancelado
s -> a
a -> b
b -> f
i -> c
c -> z`,i:['i'],bien:m=>m.replace('i inicio','i inicio:mensaje')});
F('eve-dos-inicios','eve',3,'Dos inicios que se esperan el uno al otro',{ap:'Dos medias llaves',
 r:'Con dos inicios, basta **uno** para crear el caso. El otro crearía un caso distinto.',c:'Dos círculos de inicio que se juntan en un rombo con **+**.',p:'Llega el pago y nace el caso 1, que espera los papeles. Llegan los papeles y nace el caso 2, que espera el pago. Ninguno avanza.',s:'Si hacen falta los dos sucesos, usa un solo inicio **paralelo múltiple** (la cruz hueca), o empieza con uno y espera al otro con un evento intermedio.',e:'La matrícula se tramita cuando han llegado las dos cosas: el pago y los papeles.',
 mal:`p inicio:mensaje 0 0 Pago recibido
q inicio:mensaje 0 1.2 Papeles recibidos
j and 1.2 0.6
a tarea 2.3 0.6 Tramitar matrícula
f fin 3.5 0.6 Alumno matriculado
p -> j
q -> j
j -> a
a -> f`,i:['j'],eco:['p','q'],bien:`p inicio:paralelo 0 0.3 Pago y papeles recibidos
a tarea 1.3 0.3 Tramitar matrícula
f fin 2.5 0.3 Alumno matriculado
p -> a
a -> f`});
// ── nodos
F('nod-bloqueo','nod',1,'Se elige un camino y se esperan todos',{ap:'Bloqueo mortal (deadlock)',t:'4c.31',
 r:'Cierra con el mismo tipo de rombo con el que abriste.',c:'Un rombo **✕** abre y un rombo **+** cierra.',p:'El exclusivo deja pasar **un** token. El paralelo del final espera **dos**. El segundo no llegará nunca.',s:'Cierra con un exclusivo.',
 mal:`s inicio 0 0.6 Paquete recibido
x xor 1.1 0.6 ¿Está roto?
b tarea 2.3 0 Devolver paquete
c tarea 2.3 1.3 Guardar paquete
j and 3.5 0.6
d tarea 4.6 0.6 Anotar en el libro
f fin 5.8 0.6 Paquete anotado
s -> x
x -> b : Sí
x -> c : No
b -> j
c -> j
j -> d
d -> f`,i:['j'],eco:['x'],bien:m=>m.replace('j and','j xor')});
F('nod-doble','nod',1,'Se hacen dos cosas a la vez y no se espera',{ap:'El eco (se repite todo lo que sigue)',
 r:'Los caminos paralelos se sincronizan con un nodo **paralelo**.',c:'Un rombo **+** abre y un rombo **✕** cierra.',p:'Salen dos tokens. El exclusivo deja pasar a cada uno según llega, así que lo que sigue se hace **dos veces**.',s:'Cierra con un paralelo.',
 mal:`s inicio 0 0.6 Cena pedida
n and 1.1 0.6
b tarea 2.2 0 Cocinar cena
c tarea 2.2 1.3 Preparar bebida
j xor 3.3 0.6
d tarea 4.4 0.6 Entregar cena
f fin 5.6 0.6 Cena entregada
s -> n
n -> b
n -> c
b -> j
c -> j
j -> d
d -> f`,i:['j'],eco:['n','d'],bien:m=>m.replace('j xor','j and')});
F('nod-tarea','nod',2,'Dos caminos paralelos entran directos en una tarea',{ap:'El eco escondido',
 r:'Dos flechas que entran en una tarea **no** se esperan. Cada token la ejecuta una vez.',c:'Caminos que se abrieron con **+** y se juntan en una tarea, sin rombo.',p:'Parece que la tarea «espera a los dos», pero no. Se entregaría la cena dos veces.',s:'Pon un nodo paralelo de unión antes de la tarea.',
 mal:`s inicio 0 0.6 Boda reservada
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
d -> f`,i:['d'],eco:['n','#3','#4'],bien:`s inicio 0 0.6 Boda reservada
n and 1.1 0.6
b tarea 2.2 0 Adornar salón
c tarea 2.2 1.3 Montar mesas
j and 3.3 0.6
d tarea 4.4 0.6 Abrir puertas
f fin 5.6 0.6 Boda en marcha
s -> n
n -> b
n -> c
b -> j
c -> j
j -> d
d -> f`});
F('nod-or','nod',2,'Un inclusivo que se cierra con un paralelo',{ap:'Bloqueo a ratos',
 r:'Un inclusivo (○) se cierra con otro inclusivo.',c:'Un rombo con círculo abre y un rombo con **+** cierra.',p:'El inclusivo puede activar un camino, dos o todos. El paralelo los espera **todos**. Si el cliente pide solo una cosa, el caso se bloquea. Es peor que un bloqueo fijo: a veces funciona.',s:'Cierra con un inclusivo: espera solo a los que se activaron.',e:'El cliente puede pedir baca, silla infantil o las dos cosas.',
 mal:`s inicio 0 0.6 Coche alquilado
x or 1.2 0.6 ¿Qué extras?
b tarea 2.5 0 Poner baca
c tarea 2.5 1.3 Poner silla
j and 3.7 0.6
f fin 4.8 0.6 Coche preparado
s -> x
x -> b : baca
x -> c : silla
b -> j
c -> j
j -> f`,i:['j'],eco:['x'],bien:m=>m.replace('j and','j or')});
F('nod-uno','nod',1,'Un rombo con una entrada y una salida',{ap:'El rombo de adorno',t:'4c.38',
 r:'Un nodo tiene varias salidas (separa) o varias entradas (une). Con una y una no hace nada.',c:'Un rombo en medio de una línea recta.',p:'Quien lo lee busca la alternativa y no la encuentra. O sobra el rombo, o falta un camino.',s:'Quita el nodo, o dibuja la salida que falta.',
 mal:`s inicio 0 0.3 Factura recibida
a tarea 1.1 0.3 Revisar factura
g xor 2.3 0.3 ¿Correcta?
b tarea 3.4 0.3 Pagar factura
f fin 4.6 0.3 Factura pagada
s -> a
a -> g
g -> b : Sí
b -> f`,i:['g'],bien:m=>m+'\nz fin 3.4 1.4 Factura devuelta\ng -> z : No'});
F('nod-ev-tarea','nod',2,'Tras el nodo de eventos hay una tarea normal',{
 r:'Cada salida de un nodo basado en eventos va a algo que se **espera**: un evento de captura o una tarea de recepción.',c:'Un rombo con pentágono seguido de una tarea cualquiera.',p:'Este nodo no pregunta: escucha. Gana el camino cuyo suceso ocurra primero, y «Preparar contrato» no es un suceso.',s:'Pon delante de la tarea el evento que la provoca.',
 mal:`s inicio 0 0.3 Oferta enviada
g eventos 1.1 0.3
c tarea 2.4 0.3 Preparar contrato
t inter:temporal 2.4 1.5 5 días
f fin 3.8 0.3 Contrato listo
z fin 3.8 1.5 Oferta caducada
s -> g
g -> c
g -> t
c -> f
t -> z`,i:['c','#1'],bien:`s inicio 0 0.3 Oferta enviada
g eventos 1.1 0.3
m inter:mensaje 2.2 0.3 Aceptación recibida
c tarea 3.4 0.3 Preparar contrato
t inter:temporal 2.2 1.5 5 días
f fin 4.6 0.3 Contrato listo
z fin 4.6 1.5 Oferta caducada
s -> g
g -> m
g -> t
m -> c
c -> f
t -> z`});
F('nod-xor-espera','nod',2,'Un exclusivo que intenta esperar',{ap:'Preguntar antes de saber',
 r:'El exclusivo decide **ya**, con un dato que tiene. Para esperar a lo que ocurra primero, se usa el nodo basado en eventos.',c:'Un rombo **✕** (o vacío) cuyas salidas van a eventos de mensaje o de tiempo.',p:'Al llegar al rombo aún no se sabe si el cliente contestará. El token tiene que elegir a ciegas, y si va hacia el mensaje se queda ahí aunque pasen los cinco días.',s:'Cámbialo por un nodo basado en eventos.',
 mal:`s inicio 0 0.3 Oferta enviada
g xor 1.1 0.3 ¿Contesta?
m inter:mensaje 2.3 0.3 Respuesta recibida
c tarea 3.5 0.3 Anotar respuesta
t inter:temporal 2.3 1.5 5 días
f fin 4.7 0.3 Oferta contestada
z fin 4.7 1.5 Oferta caducada
s -> g
g -> m : Sí
g -> t : No
m -> c
c -> f
t -> z`,i:['g'],eco:['#1','#2'],bien:m=>m.replace('g xor 1.1 0.3 ¿Contesta?','g eventos 1.1 0.3').replace(' : Sí','').replace(' : No','')});
F('nod-hueco','nod',2,'Las condiciones dejan un caso fuera',{ap:'El caso sin puerta',
 r:'Las salidas de un exclusivo cubren **todos** los casos, y cada caso solo una vez.',c:'Prueba el valor frontera: ¿por dónde va uno de 100 € justos?',p:'Con 100 € exactos no se cumple ninguna de las dos condiciones. El token se queda en el rombo.',s:'Usa ≤ en uno de los lados, o marca una salida por defecto («en otro caso»).',
 mal:`s inicio 0 0.3 Ticket recibido
a tarea 1.1 0.3 Leer importe
g xor 2.3 0.3 ¿Importe?
b tarea 3.7 0.3 Pagar en efectivo
c tarea 3.7 1.5 Hacer transferencia
f fin 5 0.3 Ticket pagado
s -> a
a -> g
g -> b : < 100 €
g -> c : > 100 €
b -> f
c -> f`,i:['g','#2','#3'],bien:m=>m.replace('g -> c : > 100 €','g *-> c : en otro caso')});
F('nod-solape','nod',3,'Dos condiciones ciertas a la vez',{
 r:'En un exclusivo, las condiciones no se solapan.',c:'Busca un valor que cumpla dos salidas: 200 es mayor que 50 y también mayor que 100.',p:'El dibujo no dice qué camino gana. Cada persona (y cada motor) lo resolverá a su manera.',s:'Escribe rangos que no se pisen, o usa un inclusivo si de verdad pueden darse los dos.',
 mal:`s inicio 0 0.5 Gasto pedido
a tarea 1.1 0.5 Leer importe
g xor 2.3 0.5 ¿Importe?
b tarea 3.8 0 Aprobar en el acto
c tarea 3.8 1.2 Consultar al jefe
f fin 5.1 0.5 Gasto resuelto
s -> a
a -> g
g -> b : > 50 €
g -> c : > 100 €
b -> f
c -> f`,i:['g','#2','#3'],bien:m=>m.replace(': > 50 €',': ≤ 100 €')});
F('nod-and-pregunta','nod',1,'Un paralelo con «Sí» y «No»',{ap:'Preguntar y no escuchar',
 r:'Un nodo paralelo no decide: activa **todas** sus salidas.',c:'Un rombo **+** con una pregunta o con respuestas en las flechas.',p:'Se harían las dos cosas: aprobar **y** rechazar.',s:'Si hay que elegir, usa un exclusivo. Si hay que hacer las dos, quita las etiquetas.',
 mal:`s inicio 0 0.3 Examen corregido
n and 1.2 0.3 ¿Aprobado?
b tarea 2.5 0.3 Dar el título
c tarea 2.5 1.5 Citar a revisión
f fin 3.8 0.3 Título dado
z fin 3.8 1.5 Revisión citada
s -> n
n -> b : Sí
n -> c : No
b -> f
c -> z`,i:['n','#1','#2'],bien:m=>m.replace('n and','n xor')});
F('nod-fin-rama','nod',3,'Una rama paralela se acaba antes de la unión',{ap:'El compañero que no vuelve',
 r:'Si abres dos caminos y los juntas con **+**, los dos tienen que llegar a la unión.',c:'Dentro de un bloque paralelo, una salida se va a un fin.',p:'Si el proyecto no es viable, ese token muere en su fin. El otro llega a la unión y espera para siempre.',s:'Si el «No» acaba con todo, usa un fin de **terminación**: mata también el otro token. Si no, lleva también el «No» a la unión.',e:'Se hacen a la vez la revisión técnica y la económica. Si no hay presupuesto, el proyecto se descarta sin esperar a la otra.',
 mal:`s inicio 0 0.5 Proyecto recibido
n and 1 0.5
b tarea 2.2 0 Revisar técnica
c tarea 2.2 1.3 Revisar presupuesto
g xor 3.4 1.3 ¿Hay dinero?
j and 4.6 0
e tarea 5.7 0 Aprobar proyecto
f fin 6.9 0 Proyecto aprobado
z fin 4.6 2.4 Proyecto descartado
s -> n
n -> b
n -> c
b -> j
c -> g
g -> j : Sí
g -> z : No
j -> e
e -> f`,i:['z','j'],eco:['#6'],bien:m=>m.replace('z fin','z fin:terminar')});
F('nod-bucle-and','nod',3,'La vuelta atrás entra en mitad de un bloque paralelo',{ap:'Volver sin el compañero',
 r:'Un bucle vuelve **antes** del nodo que abre los caminos, no a uno de ellos.',c:'Una flecha hacia atrás que acaba en una tarea situada entre el **+** que abre y el **+** que cierra.',p:'La primera vuelta va bien. Al repetir, solo llega un token a la unión, que espera dos.',s:'Lleva la vuelta a un exclusivo colocado delante del **+** que abre.',
 mal:`s inicio 0 0.6 Catálogo pedido
n and 1.1 0.6
b tarea 2.2 0 Escribir textos
c tarea 2.2 1.3 Hacer fotos
j and 3.3 0.6
e tarea 4.4 0.6 Revisar catálogo
g xor 5.5 0.6 ¿Está bien?
f fin 6.6 0.6 Catálogo listo
s -> n
n -> b
n -> c
b -> j
c -> j
j -> e
e -> g
g -> f : Sí
g -> c : No {y:2.2}`,i:['#8'],eco:['c','j'],bien:`s inicio 0 0.6 Catálogo pedido
x xor 0.9 0.6
n and 1.8 0.6
b tarea 2.8 0 Escribir textos
c tarea 2.8 1.3 Hacer fotos
j and 3.9 0.6
e tarea 5 0.6 Revisar catálogo
g xor 6.1 0.6 ¿Está bien?
f fin 7.2 0.6 Catálogo listo
s -> x
x -> n
n -> b
n -> c
b -> j
c -> j
j -> e
e -> g
g -> f : Sí
g -> x : No {y:2.2}`});
F('nod-eterno','nod',2,'Un bucle del que no se sale',{ap:'La noria (livelock)',
 r:'Todo bucle necesita una salida: un nodo exclusivo que en algún momento diga «ya vale».',c:'Dos tareas que se señalan la una a la otra, sin rombo ni fin.',p:'El token da vueltas sin parar. No se bloquea, pero tampoco termina.',s:'Añade la decisión que permite salir y el fin.',
 mal:`s inicio 0 0.3 Borrador escrito
a tarea 1.2 0.3 Revisar texto
b tarea 2.7 0.3 Corregir texto
s -> a
a -> b
b -> a {arriba}`,i:['#2','a','b'],bien:`s inicio 0 0.3 Borrador escrito
a tarea 1.1 0.3 Revisar texto
g xor 2.4 0.3 ¿Está bien?
f fin 3.6 0.3 Texto final
b tarea 1.1 1.5 Corregir texto
s -> a
a -> g
g -> f : Sí
g -> b : No
b -> a`});
F('nod-ev-nodo','nod',3,'Tras el nodo de eventos hay otro nodo',{ap:'Cancelar con un paralelo',t:'manual de Bizagi, pág. 4970',
 r:'Después de un nodo basado en eventos no puede haber otro nodo ni un subproceso. Solo eventos de captura o tareas de recepción.',c:'Un rombo con pentágono unido a un rombo **+**. Se usa para decir «haz esto, pero si cancelan, para».',p:'El manual de Bizagi lo cita como antipatrón frecuente: el **+** no es un suceso, así que el nodo de eventos no tiene qué esperar por ese lado.',s:'Mete las tareas en un subproceso y pega al borde el evento que lo cancela.',e:'Se preparan a la vez el paquete y la factura. Si el cliente cancela antes de acabar, se para todo.',
 mal:`s inicio 0 0.6 Pedido recibido
e eventos 1.1 0.6
n and 2.2 0.6
b tarea 3.3 0 Preparar paquete
c tarea 3.3 1.2 Hacer factura
j and 4.4 0.6
f fin 5.5 0.6 Pedido listo
m inter:mensaje 2.2 2.3 Pedido cancelado
z fin 5.5 2.3 Pedido anulado
s -> e
e -> n
e -> m
n -> b
n -> c
b -> j
c -> j
j -> f
m -> z`,i:['n','#1'],eco:['e'],bien:`s inicio 0 0.8 Pedido recibido
x exp 0.9 0 4.6x2.4 Preparar pedido
i inicio 1.1 0.8
n and 1.9 0.8
b tarea 2.9 0.25 Preparar paquete
c tarea 2.9 1.4 Hacer factura
j and 3.9 0.8
k fin 4.7 0.8
f fin 6.4 0.8 Pedido listo
m borde:mensaje@x Pedido cancelado
z fin 6.4 2.5 Pedido anulado
s -> x
i -> n
n -> b
n -> c
b -> j
c -> j
j -> k
x -> f
m -> z`});
// ── contenedores y compartimentos
F('con-dos','con',2,'Dos procesos en un mismo contenedor',{ap:'Los compañeros de piso',t:'4c.34',
 r:'Un contenedor contiene **un solo** proceso.',c:'Cada compartimento tiene su propio inicio y su propio fin, y nada los une.',p:'Los compartimentos no son procesos: son quién hace cada tarea. Separados así, son dos procesos sin relación.',s:'Si es un solo proceso, únelo con flujo de secuencia y deja un inicio. Si son dos, dos contenedores.',
 mal:`p pool 0 2.4 Vender ropa
l1 carril 0 1.2 Tienda
l2 carril 1.2 1.2 Almacén
s inicio 0 0.1 Cliente atendido
a tarea 1.3 0.1 Cobrar prenda
f fin 2.7 0.1 Prenda cobrada
q inicio 0 1.3 Prenda pedida
b tarea 1.3 1.3 Empaquetar prenda
z fin 2.7 1.3 Prenda lista
s -> a
a -> f
q -> b
b -> z`,i:['q','f'],eco:['s','z'],bien:`p pool 0 2.4 Vender ropa
l1 carril 0 1.2 Tienda
l2 carril 1.2 1.2 Almacén
s inicio 0 0.1 Cliente atendido
a tarea 1.3 0.1 Cobrar prenda
b tarea 2.7 1.3 Empaquetar prenda
z fin 4 1.3 Prenda lista
s -> a
a -> b
b -> z`});
F('con-cliente','con',2,'El cliente, dibujado como compartimento',{ap:'El intruso en casa',
 r:'Los compartimentos son para quien trabaja **dentro**. Lo externo va en su propio contenedor, normalmente de caja negra.',c:'Un compartimento que se llama «Cliente», «Proveedor» o «Banco».',p:'La empresa no controla lo que hace el cliente, ni puede asignarle tareas. Entre los dos hay mensajes, no una flecha de trabajo.',s:'Saca al cliente a un contenedor de caja negra y comunícate con él por mensajes.',e:'Proceso de la taquilla de un teatro.',
 mal:`p pool 0 2.4 Vender entradas
l1 carril 0 1.2 Cliente
l2 carril 1.2 1.2 Taquilla
s inicio 0 0.1 Obra elegida
a tarea 1.2 0.1 Pedir entrada
b tarea 2.5 1.3 Cobrar entrada
c tarea 3.8 1.3 Imprimir entrada
f fin 5 1.3 Entrada vendida
s -> a
a -> b
b -> c
c -> f`,i:['l1','a','s'],bien:`k caja 0 0.7 Cliente
p pool 1.3 1.3 Vender entradas
s inicio:mensaje 0 1.4 Petición recibida
b tarea 1.2 1.4 Cobrar entrada
c tarea 2.5 1.4 Imprimir entrada
f fin 3.7 1.4 Entrada vendida
s -> b
b -> c
c -> f
k => s : petición
c => k : entrada`});
F('con-caja','con',2,'Una caja negra con cosas dentro',{
 r:'Una caja negra no enseña su proceso. Si lo enseña, es una caja blanca con su nombre a la izquierda.',c:'Un contenedor con el nombre centrado que además tiene tareas dentro.',p:'Se usa caja negra justo cuando no sabes (o no te importa) qué hace el otro.',s:'Vacíala y lleva los mensajes a su borde. O conviértela en caja blanca y complétala.',
 mal:`k caja 0 1.2 Banco
p pool 1.6 1.3 Pagar hipoteca
i tarea 1.2 0.1 Comprobar saldo
s inicio:temporal 0 1.7 Día 1 de mes
a tarea:envio 1.2 1.7 Ordenar pago
f fin 4.4 1.7 Pago ordenado
s -> a
a -> f
a => i : orden`,i:['k','i'],bien:`k caja 0 0.7 Banco
p pool 1.3 1.3 Pagar hipoteca
s inicio:temporal 0 1.4 Día 1 de mes
a tarea:envio 1.5 1.4 Ordenar pago
f fin 2.8 1.4 Pago ordenado
s -> a
a -> f
a => k : orden`});
F('con-inicio','con',1,'Un proceso con fin y sin inicio',{t:'4c.32',
 r:'El inicio y el fin son opcionales, pero van **juntos**: si dibujas uno, dibuja el otro. Y cada contenedor tiene los suyos.',c:'El segundo contenedor empieza directamente por una tarea, «porque lo despierta el primero».',p:'Los contenedores son independientes. El inicio del primero no sirve para el segundo.',s:'Ponle su propio inicio. Si lo despierta un mensaje, de tipo mensaje.',
 mal:`a pool 0 1.2 Encargar tarta
b pool 1.6 1.3 Hacer tarta
s inicio 0 0.1 Cumpleaños cerca
t tarea:envio 1.2 0.1 Encargar tarta
f fin 2.5 0.1 Tarta encargada
v tarea 1.2 1.7 Hornear tarta
g fin 2.5 1.7 Tarta hecha
s -> t
t -> f
v -> g
t => v : encargo`,i:['v','b'],eco:['#3'],bien:`a pool 0 1.2 Encargar tarta
b pool 1.6 1.3 Hacer tarta
s inicio 0 0.1 Cumpleaños cerca
t tarea:envio 1.2 0.1 Encargar tarta
f fin 2.5 0.1 Tarta encargada
i inicio:mensaje 1.2 1.7 Encargo recibido
v tarea 2.5 1.7 Hornear tarta
g fin 3.7 1.7 Tarta hecha
s -> t
t -> f
i -> v
v -> g
t => i : encargo`});
// ── actividades y subprocesos
F('sub-pared','sub',1,'Una flecha entra atravesando el subproceso',{ap:'Atravesar la pared',t:'4c.37',
 r:'Un flujo de secuencia no cruza el borde de un subproceso.',c:'Una flecha continua que pasa por encima del borde de la caja grande.',p:'El subproceso es un proceso hijo, con su propio inicio. Desde fuera solo se ve su puerta.',s:'Termina la flecha en el borde y pon dentro un inicio general.',
 mal:`s inicio 0 0.55 Viaje mañana
x exp 0.8 0 4.4x1.8 Hacer maleta
b tarea 1.4 0.6 Doblar ropa
c tarea 2.7 0.6 Cerrar maleta
e fin 3.9 0.6
f fin 5.9 0.55 Maleta hecha
s -> b
b -> c
c -> e
x -> f`,i:['#0'],eco:['b','x'],bien:`s inicio 0 0.55 Viaje mañana
x exp 0.8 0 4.6x1.8 Hacer maleta
i inicio 1.1 0.6
b tarea 2.1 0.6 Doblar ropa
c tarea 3.3 0.6 Cerrar maleta
e fin 4.4 0.6
f fin 6.1 0.55 Maleta hecha
s -> x
i -> b
b -> c
c -> e
x -> f`});
F('sub-salta','sub',2,'Una flecha sale desde dentro del subproceso',{ap:'Salir por la ventana',
 r:'Lo de dentro acaba dentro, en su propio fin. Desde el borde del subproceso sale la flecha hacia lo siguiente.',c:'Una tarea de dentro unida a una de fuera.',p:'El subproceso termina cuando **todos** sus tokens han llegado a un fin. Si uno se escapa, el padre no sabe si ha terminado.',s:'Pon un fin dentro y saca la flecha del borde. Si es una salida de emergencia, usa un evento de borde.',
 mal:`s inicio 0 0.55 Coche en taller
x exp 0.8 0 3.4x1.8 Revisar coche
i inicio 1.1 0.6
b tarea 2.1 0.6 Mirar frenos
c tarea 3.3 0.6 Mirar ruedas
d tarea 4.9 0.55 Entregar coche
f fin 6.1 0.55 Coche entregado
s -> x
i -> b
b -> c
c -> d
d -> f`,i:['#3'],eco:['c','x'],bien:`s inicio 0 0.55 Coche en taller
x exp 0.8 0 4.6x1.8 Revisar coche
i inicio 1.1 0.6
b tarea 2.1 0.6 Mirar frenos
c tarea 3.3 0.6 Mirar ruedas
e fin 4.4 0.6
d tarea 6.2 0.55 Entregar coche
f fin 7.4 0.55 Coche entregado
s -> x
i -> b
b -> c
c -> e
x -> d
d -> f`});
F('sub-evsub','sub',2,'Una flecha conectada a un subproceso de evento',{
 r:'Un subproceso de evento (borde de puntos) no tiene flechas de entrada ni de salida.',c:'Una caja de borde punteado unida al camino normal.',p:'Se activa solo, cuando ocurre el suceso de su inicio. Llevarle el token es tratarlo como un subproceso corriente.',s:'Quita la flecha. Déjalo suelto dentro del proceso.',
 mal:`p pool 0 3 Impartir curso
s inicio 0 0.1 Curso lleno
a tarea 1.2 0.1 Dar clases
b tarea 2.6 0.1 Hacer examen
f fin 3.9 0.1 Curso acabado
x evsub 0.9 1.3 3.4x1.6 Si alguien se da de baja
i ininot:mensaje 1.2 1.8 Baja recibida
c tarea 2.4 1.8 Devolver dinero
z fin 3.5 1.8 Baja hecha
s -> a
a -> b
b -> f
i -> c
c -> z
a -> x`,i:['#5'],eco:['x','a'],bien:m=>m.replace('\na -> x','')});
F('sub-comp','sub',3,'La compensación, dentro del camino normal',{
 r:'Una actividad de compensación (marca **◀◀**) no tiene flujos de secuencia. Se une con una **asociación** a su evento de borde.',c:'Una tarea con el símbolo de rebobinar y flechas continuas.',p:'Deshacer no es un paso más. Solo se hace si alguien lanza la compensación, y después no continúa por ningún sitio.',s:'Une el evento de borde y la actividad con una asociación, y quita las demás flechas.',
 mal:`s inicio 0 0.3 Viaje elegido
a tarea 1.3 0.3 Reservar hotel
b borde:compensacion@a
f fin 2.8 0.3 Hotel reservado
c tarea+comp 2.8 1.5 Anular hotel
z fin 4 1.5 Hotel anulado
s -> a
a -> f
b -> c
c -> z`,i:['#2','#3','c'],eco:['b','z'],bien:m=>m.replace('b -> c\nc -> z','b .. c').replace('\nz fin 4 1.5 Hotel anulado','')});
F('sub-adhoc','sub',3,'Un subproceso ad hoc con inicio y fin',{
 r:'Un subproceso ad hoc (marca **~**) no lleva eventos de inicio ni de fin.',c:'La tilde debajo de la caja y, dentro, un círculo fino y otro grueso.',p:'Ad hoc significa que las tareas se hacen en el orden que quiera la persona, y las veces que quiera. No hay un principio ni un final fijos.',s:'Deja solo las tareas sueltas. Si el orden importa, no es ad hoc.',
 mal:`s inicio 0 0.55 Capítulo pedido
x exp+adhoc 0.8 0 4.6x1.9 Escribir capítulo
i inicio 1.1 0.55
b tarea 2.1 0.55 Buscar datos
c tarea 3.3 0.55 Redactar texto
e fin 4.4 0.55
f fin 6.1 0.55 Capítulo escrito
s -> x
i -> b
b -> c
c -> e
x -> f`,i:['i','e','#1','#3'],eco:['x'],bien:`s inicio 0 0.55 Capítulo pedido
x exp+adhoc 0.8 0 3.2x1.9 Escribir capítulo
b tarea 1.4 0.55 Buscar datos
c tarea 2.7 0.55 Redactar texto
f fin 4.7 0.55 Capítulo escrito
s -> x
x -> f`});
F('sub-marcas','sub',2,'Bucle e instancias múltiples en la misma tarea',{
 r:'Una actividad lleva **una** marca de repetición: bucle (↻) o múltiple (|||). No las dos.',c:'Dos marcas de repetición juntas en la parte de abajo de la tarea.',p:'El bucle repite «hasta que se cumpla algo». La múltiple hace una por cada elemento de una lista. Son dos maneras distintas de repetir.',s:'Elige una. Si necesitas las dos, mete una dentro de un subproceso que lleve la otra.',
 mal:`s inicio 0 0.3 Exámenes recogidos
a tarea+ciclo+mi 1.3 0.3 Corregir examen
f fin 2.6 0.3 Exámenes corregidos
s -> a
a -> f`,i:['a'],bien:m=>m.replace('+ciclo+mi','+mi')});
// ── datos y artefactos
F('dat-sec','dat',1,'La secuencia pasa a través de un documento',{ap:'El papel que anda',
 r:'El flujo de secuencia une actividades, eventos y nodos. Los datos se enganchan con **asociaciones**.',c:'Una flecha continua que entra o sale de una hoja o de un almacén.',p:'El token no puede «ejecutar» un papel. La segunda tarea se queda sin entrada.',s:'Une las dos tareas con una flecha, y el documento a cada una con puntos.',
 mal:`s inicio 0 0.3 Mes cerrado
a tarea 1.1 0.3 Hacer informe
d dato 2.3 0.3 Informe
b tarea 3.4 0.3 Revisar informe
f fin 4.6 0.3 Informe revisado
s -> a
a -> d
d -> b
b -> f`,i:['#1','#2','d'],eco:['a','b'],bien:`s inicio 0 0.3 Mes cerrado
a tarea 1.1 0.3 Hacer informe
d dato 1.8 1.4 Informe
b tarea 2.5 0.3 Revisar informe
f fin 3.7 0.3 Informe revisado
s -> a
a -> b
b -> f
a ..> d
d ..> b`});
F('dat-msg','dat',2,'Un mensaje a un almacén o a un documento',{
 r:'Los datos no reciben mensajes. Un mensaje une dos participantes.',c:'Una línea discontinua con círculo en el origen que acaba en una hoja o en un cilindro.',p:'Guardar algo en tu propia base de datos no es comunicarse con otro participante.',s:'Cámbialo por una asociación de datos (línea de puntos).',
 mal:`p pool 0 2.5 Matricular alumno
s inicio 0 0.1 Impreso recibido
a tarea:usuario 1.3 0.1 Apuntar alumno
f fin 2.6 0.1 Alumno apuntado
d almacen 1.3 1.4 Base de alumnos
s -> a
a -> f
a => d`,i:['#2'],eco:['d','a'],bien:m=>m.replace('a => d','a ..> d')});
F('dat-pool','dat',3,'Un documento que cruza de un contenedor a otro',{ap:'Papeles que atraviesan paredes',
 r:'Un objeto de datos pertenece a **su** proceso. Otro participante no puede leerlo.',c:'Una línea de puntos que cruza la frontera entre contenedores.',p:'El otro participante no ve lo que tienes en tu mesa. Para que lo tenga, hay que mandárselo.',s:'Envíalo con un flujo de mensaje.',
 mal:`a pool 0 2.3 Hacer declaración
b pool 2.7 1.3 Comprobar declaración
s inicio 0 0.1 Abril llega
t tarea 1.3 0.1 Rellenar impreso
f fin 2.9 0.1 Impreso relleno
d dato 2.7 1.2 Impreso
i inicio 0 2.8 Campaña abierta
v tarea 1.3 2.8 Revisar impreso
g fin 2.9 2.8 Impreso revisado
s -> t
t -> f
i -> v
v -> g
t ..> d
d ..> v`,i:['#5'],eco:['d','v'],bien:`a pool 0 1.2 Hacer declaración
b pool 1.6 1.3 Comprobar declaración
s inicio 0 0.1 Abril llega
t tarea 1.3 0.1 Rellenar impreso
e tarea:envio 2.6 0.1 Enviar impreso
f fin 3.8 0.1 Impreso enviado
i inicio:mensaje 2.6 1.7 Impreso recibido
v tarea 3.8 1.7 Revisar impreso
g fin 5 1.7 Impreso revisado
s -> t
t -> e
e -> f
i -> v
v -> g
e => i : impreso`});
F('dat-grupo','dat',2,'Una flecha entra en un grupo',{ap:'Confundir el marco con la caja',
 r:'Un grupo (línea de rayas y puntos) es un marcador visual. No se conecta con nada.',c:'Una flecha que acaba en el borde de un rectángulo de rayas y puntos.',p:'El grupo es como subrayar con rotulador: no tiene inicio ni fin, y el token no puede entrar en él.',s:'Lleva la flecha al elemento de dentro. Si querías una caja de verdad, usa un subproceso.',
 mal:`s inicio 0 0.45 Obra pedida
x grupo 0.9 0 2.9x1.6 Fase 1
b tarea 1.5 0.45 Medir terreno
c tarea 2.7 0.45 Dibujar plano
f fin 4.5 0.45 Plano hecho
s -> x
b -> c
x -> f`,i:['#0','#2','x'],eco:['b','c'],bien:m=>m.replace('s -> x','s -> b').replace('x -> f','c -> f')});
F('dat-nodo','dat',3,'Un dato enganchado a un rombo',{
 r:'Los datos se asocian a actividades y eventos. Un nodo no lee documentos.',c:'Una línea de puntos entre una hoja y un rombo.',p:'El nodo decide con algo que ya se sabe. Quien lee el documento y averigua la respuesta es una tarea.',s:'Asocia el documento a la tarea anterior, la que lo mira.',
 mal:`s inicio 0 1.4 Alumno matriculado
a tarea 1.1 1.4 Consultar notas
g xor 2.4 1.4 ¿Nota ≥ 7?
d dato 1.8 0.1 Expediente
b tarea 3.6 1.4 Conceder beca
f fin 4.8 1.4 Beca concedida
z fin 3.6 2.5 Beca denegada
s -> a
a -> g
g -> b : Sí
b -> f
g -> z : No
d ..> g`,i:['#5'],eco:['d','g'],bien:m=>m.replace('d dato 1.8 0.1','d dato 1.1 0.1').replace('d ..> g','d ..> a')});
// ── significado
F('sig-orden','sig',1,'Se hace antes lo que depende de lo otro',{ap:'Pagar antes de preguntar',
 r:'El orden del dibujo tiene que ser el del enunciado.',c:'Lee las tareas en orden, como una historia. ¿Tiene sentido?',p:'Se paga el gasto y después se decide si estaba permitido.',s:'Cambia el orden: primero revisar, después decidir y solo entonces pagar.',e:'El gasto se paga solo si el jefe lo aprueba.',
 mal:`s inicio 0 0.3 Gasto presentado
a tarea 1.1 0.3 Pagar gasto
b tarea 2.4 0.3 Revisar gasto
g xor 3.6 0.3 ¿Aprobado?
f fin 4.8 0.3 Gasto pagado
z fin 4.8 1.4 Gasto rechazado
s -> a
a -> b
b -> g
g -> f : Sí
g -> z : No`,i:['a'],eco:['b','#1'],bien:`s inicio 0 0.3 Gasto presentado
b tarea 1.1 0.3 Revisar gasto
g xor 2.4 0.3 ¿Aprobado?
a tarea 3.6 0.3 Pagar gasto
f fin 4.8 0.3 Gasto pagado
z fin 3.6 1.4 Gasto rechazado
s -> b
b -> g
g -> a : Sí
g -> z : No
a -> f`});
F('sig-cruce','sig',1,'El «Sí» y el «No» están cambiados',{
 r:'Lee cada salida en voz alta: pregunta + respuesta + lo que se hace.',c:'«¿Hay existencias? No. Preparar paquete.» Si suena raro, están cruzadas.',p:'La gramática es perfecta y el proceso hace justo lo contrario de lo que debe.',s:'Intercambia las etiquetas.',
 mal:`s inicio 0 0.3 Pedido recibido
a tarea 1.1 0.3 Mirar existencias
g xor 2.3 0.3 ¿Hay existencias?
b tarea 3.5 0.3 Preparar paquete
f fin 4.7 0.3 Paquete listo
c tarea 3.5 1.5 Avisar de que no hay
z fin 4.7 1.5 Pedido anulado
s -> a
a -> g
g -> b : No
g -> c : Sí
b -> f
c -> z`,i:['#2','#3','g'],bien:m=>m.replace('b : No','b : Sí').replace('c : Sí','c : No')});
F('sig-dep','sig',2,'En paralelo, dos cosas que dependen una de otra',{ap:'Freír el huevo sin cascarlo',
 r:'Solo va en paralelo lo que se puede hacer en cualquier orden.',c:'Pregunta por cada rama: ¿podría hacerse primero la otra?',p:'No se puede enviar una factura que todavía no existe.',s:'Ponlas en secuencia.',e:'Se hace la factura y se le envía al cliente.',
 mal:`s inicio 0 0.6 Trabajo acabado
n and 1.1 0.6
b tarea 2.2 0 Hacer factura
c tarea 2.2 1.3 Enviar factura
j and 3.3 0.6
f fin 4.4 0.6 Factura enviada
s -> n
n -> b
n -> c
b -> j
c -> j
j -> f`,i:['n','j','b','c'],bien:`s inicio 0 0.3 Trabajo acabado
b tarea 1.1 0.3 Hacer factura
c tarea 2.4 0.3 Enviar factura
f fin 3.6 0.3 Factura enviada
s -> b
b -> c
c -> f`});
F('sig-opuestas','sig',1,'En paralelo, dos cosas que se excluyen',{
 r:'Si hacer una impide hacer la otra, es una **elección**: nodo exclusivo.',c:'Un rombo **+** que lleva a «Aceptar» y a «Rechazar».',p:'A cada candidato se le aceptaría y se le rechazaría a la vez.',s:'Usa un exclusivo con su pregunta.',e:'Tras la entrevista, el candidato es aceptado o rechazado.',
 mal:`s inicio 0 0.3 Entrevista hecha
n and 1.2 0.3
b tarea 2.4 0.3 Aceptar candidato
c tarea 2.4 1.5 Rechazar candidato
f fin 3.7 0.3 Puesto cubierto
z fin 3.7 1.5 Candidato descartado
s -> n
n -> b
n -> c
b -> f
c -> z`,i:['n'],bien:m=>m.replace('n and 1.2 0.3','n xor 1.2 0.3 ¿Encaja?').replace('n -> b','n -> b : Sí').replace('n -> c','n -> c : No')});
F('sig-a-la-vez','sig',1,'Se elige una, cuando había que hacer las dos',{
 r:'«Y», «a la vez», «mientras tanto» piden un nodo paralelo. «O», «según», «si… si no…» piden uno exclusivo.',c:'El enunciado dice «y» y el rombo lleva **✕**.',p:'Se prepararía el contrato o se lavaría el coche, pero no las dos cosas.',s:'Cambia los dos rombos, el que abre y el que cierra, por paralelos.',e:'Se prepara el contrato y, mientras tanto, se lava el coche. Con las dos cosas listas se entregan las llaves.',
 mal:`s inicio 0 0.6 Coche reservado
n xor 1.1 0.6
b tarea 2.2 0 Preparar contrato
c tarea 2.2 1.3 Lavar coche
j xor 3.3 0.6
d tarea 4.4 0.6 Entregar llaves
f fin 5.6 0.6 Coche alquilado
s -> n
n -> b
n -> c
b -> j
c -> j
j -> d
d -> f`,i:['n','j'],bien:m=>m.replace('n xor','n and').replace('j xor','j and')});
F('sig-or','sig',2,'Un exclusivo donde pueden darse varias opciones',{
 r:'«Una, varias o todas» es un nodo **inclusivo**.',c:'El enunciado dice «o las dos cosas» y el rombo solo deja elegir una.',p:'El cliente que quiere seguro **y** silla solo tendría una de las dos.',s:'Usa un inclusivo para abrir y otro para cerrar.',e:'El cliente puede pedir seguro, silla infantil o las dos cosas.',
 mal:`s inicio 0 0.6 Reserva hecha
x xor 1.2 0.6 ¿Qué extras?
b tarea 2.6 0 Añadir seguro
c tarea 2.6 1.3 Poner silla
j xor 3.8 0.6
f fin 4.9 0.6 Extras añadidos
s -> x
x -> b : seguro
x -> c : silla
b -> j
c -> j
j -> f`,i:['x','j'],bien:m=>m.replace('x xor','x or').replace('j xor','j or')});
F('sig-terminar','sig',2,'Un fin de terminación que corta trabajo pendiente',{ap:'Apagar la luz con gente dentro',
 r:'El fin de terminación (círculo relleno) destruye **todos** los tokens del proceso.',c:'Un fin con la bola negra en una de las ramas de un paralelo.',p:'Si las llaves se devuelven antes, el proceso acaba y la sala se queda sin limpiar.',s:'Usa finales normales: el proceso termina cuando no queda ningún token.',e:'Hay que limpiar la sala y devolver las llaves, en cualquier orden. Las dos cosas son obligatorias.',
 mal:`s inicio 0 0.6 Reunión acabada
n and 1.1 0.6
b tarea 2.3 0 Limpiar sala
c tarea 2.3 1.3 Devolver llaves
f fin 3.6 0 Sala limpia
z fin:terminar 3.6 1.3 Llaves devueltas
s -> n
n -> b
n -> c
b -> f
c -> z`,i:['z'],bien:m=>m.replace(':terminar','')});
F('sig-quien','sig',1,'La tarea está en el compartimento de otro',{
 r:'Cada tarea va en el compartimento de quien la hace.',c:'Subraya en el enunciado quién hace cada cosa y compáralo con el dibujo.',p:'Según el dibujo, la administrativa aprueba su propio informe.',s:'Mueve la tarea al compartimento correcto.',e:'La administrativa prepara el informe y el supervisor lo aprueba.',
 mal:`p pool 0 2.4 Aprobar informe
l1 carril 0 1.2 Administrativa
l2 carril 1.2 1.2 Supervisor
s inicio 0 0.1 Informe pedido
a tarea:usuario 1.2 0.1 Preparar informe
b tarea:usuario 2.6 0.1 Aprobar informe
c tarea:manual 3.9 1.3 Firmar informe
f fin 5.1 1.3 Informe aprobado
s -> a
a -> b
b -> c
c -> f`,i:['b'],bien:m=>m.replace('b tarea:usuario 2.6 0.1','b tarea:usuario 2.6 1.3')});
F('sig-interrumpe','sig',2,'El aviso corta el trabajo que debía seguir',{ap:'El recordatorio asesino',
 r:'Borde de línea **continua**: interrumpe. Borde de línea **discontinua**: avisa y sigue.',c:'El enunciado dice «se avisa» o «se recuerda», y el evento tiene línea continua.',p:'A los siete días se dejaría de tramitar el reembolso y solo se mandaría el correo.',s:'Usa el evento de borde que no interrumpe (línea discontinua).',e:'Si en 7 días no se ha resuelto, se avisa al empleado de que sigue en trámite. El trámite continúa.',
 mal:`s inicio 0 0.3 Gasto recibido
a sub 1.3 0.3 Tramitar reembolso
b borde:temporal@a 7 días
f fin 2.7 0.3 Reembolso hecho
c tarea:envio 2.7 1.5 Avisar al empleado
z fin 3.9 1.5 Empleado avisado
s -> a
a -> f
b -> c
c -> z`,i:['b'],bien:m=>m.replace('b borde','b bordeno')});
F('sig-no-interrumpe','sig',2,'La cancelación no para el trabajo',{ap:'Cancelado, pero seguimos',
 r:'Si el suceso acaba con la actividad, el borde es de línea **continua**.',c:'El enunciado dice «se cancela» o «se interrumpe», y el evento tiene línea discontinua.',p:'Se le diría al empleado que está cancelado y, a la vez, se seguiría tramitando su dinero.',s:'Usa el evento de borde que interrumpe (línea continua).',e:'Si en 30 días no se ha resuelto, el trámite se cancela y se avisa al empleado.',
 mal:`s inicio 0 0.3 Gasto recibido
a sub 1.3 0.3 Tramitar reembolso
b bordeno:temporal@a 30 días
f fin 2.7 0.3 Reembolso hecho
c tarea:envio 2.7 1.5 Comunicar cancelación
z fin 3.9 1.5 Reembolso cancelado
s -> a
a -> f
b -> c
c -> z`,i:['b'],bien:m=>m.replace('bordeno','borde')});
F('sig-caducidad','sig',3,'El plazo está en el envío y no en la espera',{ap:'Cronometrar el buzón',
 r:'La caducidad de una petición va en la **recepción** de la respuesta.',c:'Un reloj en el borde de «Enviar…» o «Pedir…».',p:'Enviar cuesta un segundo: ese reloj no saltará nunca. Lo que puede tardar es la contestación.',s:'Pega el reloj a la tarea que recibe, o usa un nodo de eventos.',e:'Se piden los papeles al cliente. Si no llegan en 5 días, se archiva el expediente.',
 mal:`s inicio 0 0.3 Faltan papeles
a tarea:envio 1.3 0.3 Pedir papeles
b borde:temporal@a 5 días
r tarea:recepcion 2.9 0.3 Recibir papeles
f fin 4.2 0.3 Papeles completos
z fin 2.9 1.5 Expediente archivado
s -> a
a -> r
r -> f
b -> z`,i:['b'],eco:['a'],bien:m=>m.replace('b borde:temporal@a','b borde:temporal@r').replace('z fin 2.9','z fin 4.2')});
F('sig-decide','sig',2,'El rombo pregunta algo que nadie ha averiguado',{ap:'El rombo adivino',
 r:'Un nodo no trabaja. La respuesta la obtiene una **tarea anterior** (o un dato que ya venía).',c:'Un rombo con pregunta justo detrás del inicio.',p:'¿Quién ha mirado si hay plazas? En el dibujo, nadie.',s:'Pon antes la tarea que lo averigua: «Consultar plazas».',
 mal:`s inicio 0 0.3 Alumno interesado
g xor 1.2 0.3 ¿Quedan plazas?
b tarea 2.5 0.3 Matricular alumno
f fin 3.7 0.3 Alumno matriculado
z fin 2.5 1.4 Curso completo
s -> g
g -> b : Sí
b -> f
g -> z : No`,i:['g'],bien:`s inicio 0 0.3 Alumno interesado
a tarea 1.1 0.3 Consultar plazas
g xor 2.4 0.3 ¿Quedan plazas?
b tarea 3.7 0.3 Matricular alumno
f fin 4.9 0.3 Alumno matriculado
z fin 3.7 1.4 Curso completo
s -> a
a -> g
g -> b : Sí
b -> f
g -> z : No`});
F('sig-esperar','sig',1,'Una tarea que consiste en esperar',{ap:'Trabajar de estatua',t:'4c.35',
 r:'Esperar no es trabajo de nadie. Se dibuja con un evento: reloj, mensaje, señal o condición.',c:'Una tarea que se llama «Esperar…».',p:'Ocuparía a una persona durante tres días sin hacer nada. En una simulación, además, falsea los costes.',s:'Cámbiala por un evento intermedio.',
 mal:`s inicio 0 0.3 Pared terminada
a tarea 1.1 0.3 Pintar pared
b tarea 2.4 0.3 Esperar 3 días
c tarea 3.7 0.3 Colgar cuadros
f fin 4.9 0.3 Salón listo
s -> a
a -> b
b -> c
c -> f`,i:['b'],bien:m=>m.replace('b tarea 2.4 0.3 Esperar 3 días','b inter:temporal 2.4 0.3 3 días')});
F('sig-iniciar','sig',1,'Tareas para empezar y acabar otra tarea',{ap:'El narrador pesado',t:'4c.35',
 r:'Una tarea empieza cuando le llega el token y acaba cuando sale. No hay que dibujarlo aparte.',c:'«Iniciar revisión», «Revisar», «Finalizar revisión».',p:'Tres cajas para un solo trabajo. Los estados de una tarea no son tareas.',s:'Deja solo la tarea que hace el trabajo.',
 mal:`s inicio 0 0.3 Coche recibido
a tarea 1.1 0.3 Iniciar revisión
b tarea 2.4 0.3 Revisar coche
c tarea 3.7 0.3 Finalizar revisión
f fin 4.9 0.3 Coche revisado
s -> a
a -> b
b -> c
c -> f`,i:['a','c'],bien:`s inicio 0 0.3 Coche recibido
b tarea 1.2 0.3 Revisar coche
f fin 2.4 0.3 Coche revisado
s -> b
b -> f`});
F('sig-recibir','sig',2,'Se recibe dos veces lo mismo',{ap:'Abrir dos veces la misma carta',t:'4c.35',
 r:'Si el inicio ya es «Solicitud recibida», no hace falta una tarea «Recibir solicitud».',c:'Un inicio de mensaje seguido de una tarea de recepción con el mismo nombre.',p:'La tarea de recepción se quedaría esperando una **segunda** solicitud.',s:'Quita la tarea. O deja la tarea y cambia el inicio por uno general.',
 mal:`c caja 0 0.7 Vecina
p pool 1.3 1.3 Dar licencia
s inicio:mensaje 0 1.4 Solicitud recibida
a tarea:recepcion 1.3 1.4 Recibir solicitud
b tarea:usuario 2.6 1.4 Estudiar solicitud
f fin 3.8 1.4 Licencia resuelta
s -> a
a -> b
b -> f
c => s : solicitud`,i:['a'],bien:`c caja 0 0.7 Vecina
p pool 1.3 1.3 Dar licencia
s inicio:mensaje 0 1.4 Solicitud recibida
b tarea:usuario 1.3 1.4 Estudiar solicitud
f fin 2.5 1.4 Licencia resuelta
s -> b
b -> f
c => s : solicitud`});
F('sig-dato-antes','sig',2,'Se usa un documento antes de crearlo',{
 r:'Un documento se lee después de escribirse.',c:'Sigue las líneas de puntos: ¿quién lo produce y quién lo consume?',p:'«Aprobar presupuesto» necesita un presupuesto que se redacta después.',s:'Cambia el orden de las tareas.',
 mal:`s inicio 0 0.3 Obra pedida
a tarea 1.2 0.3 Aprobar presupuesto
b tarea 2.7 0.3 Redactar presupuesto
f fin 4 0.3 Obra autorizada
d dato 1.95 1.5 Presupuesto
s -> a
a -> b
b -> f
b ..> d
d ..> a`,i:['a','b','#1','#3','#4'],bien:`s inicio 0 0.3 Obra pedida
b tarea 1.2 0.3 Redactar presupuesto
a tarea 2.7 0.3 Aprobar presupuesto
f fin 4 0.3 Obra autorizada
d dato 1.95 1.5 Presupuesto
s -> b
b -> a
a -> f
b ..> d
d ..> a`});
// ── nombres y estilo
F('est-verbo','est',1,'Una tarea sin verbo',{
 r:'Las actividades se nombran con **verbo + nombre**.',c:'Cajas que se llaman «Factura», «Almacén» o «Correo».',p:'«Factura» no dice qué hay que hacer: ¿crearla, enviarla, pagarla?',s:'Di la acción: «Enviar factura».',
 mal:`s inicio 0 0.3 Pedido entregado
a tarea 1.2 0.3 Factura
b tarea 2.5 0.3 Archivar pedido
f fin 3.7 0.3 Pedido cerrado
s -> a
a -> b
b -> f`,i:['a'],bien:m=>m.replace('0.3 Factura','0.3 Enviar factura')});
F('est-fin','est',1,'Finales que no dicen cómo acaba',{
 r:'Cada fin dice el **estado** en que queda el caso, y cada estado distinto tiene su fin.',c:'«Fin», «Fin 2» o círculos sin nombre cuando hay varios.',p:'Sin nombres no se distingue el éxito del rechazo, que es lo primero que quiere saber el lector.',s:'Nómbralos con el resultado: «Préstamo concedido», «Préstamo denegado».',
 mal:`s inicio 0 0.3 Préstamo pedido
a tarea 1.1 0.3 Estudiar préstamo
g xor 2.4 0.3 ¿Se concede?
f fin 3.6 0.3 Fin
z fin 3.6 1.4 Fin 2
s -> a
a -> g
g -> f : Sí
g -> z : No`,i:['f','z'],bien:m=>m.replace('0.3 Fin\n','0.3 Préstamo concedido\n').replace('Fin 2','Préstamo denegado')});
F('est-pregunta','est',1,'Una decisión sin pregunta ni respuestas',{
 r:'El exclusivo que separa lleva una **pregunta**, y cada salida, su respuesta.',c:'Un rombo con dos flechas y ningún texto.',p:'Nadie puede saber por qué se va por un lado o por el otro.',s:'Escribe la pregunta en el rombo y la respuesta en cada flecha.',
 mal:`s inicio 0 0.3 Billete pedido
a tarea 1.1 0.3 Buscar asiento
g xor 2.3 0.3
b tarea 3.4 0.3 Vender billete
f fin 4.6 0.3 Billete vendido
z fin 3.4 1.4 Tren completo
s -> a
a -> g
g -> b
g -> z
b -> f`,i:['g','#2','#3'],bien:m=>m.replace('g xor 2.3 0.3','g xor 2.3 0.3 ¿Hay asiento?').replace('g -> b','g -> b : Sí').replace('g -> z','g -> z : No')});
F('est-evento','est',2,'Eventos que se llaman como una acción',{
 r:'Un evento es algo que **ha pasado**: «Pedido recibido». Una acción va en una tarea.',c:'Un círculo que se llama «Revisar pedido» o «Enviar carta».',p:'El círculo no hace trabajo. Si dentro hay una acción, falta una tarea.',s:'Nómbralo como suceso, o conviértelo en tarea.',
 mal:`s inicio 0 0.3 Pedir taxi
a tarea 1.1 0.3 Buscar conductor
f fin 2.3 0.3 Enviar taxi
s -> a
a -> f`,i:['s','f'],bien:`s inicio 0 0.3 Taxi pedido
a tarea 1.1 0.3 Buscar conductor
b tarea 2.4 0.3 Enviar taxi
f fin 3.6 0.3 Taxi enviado
s -> a
a -> b
b -> f`});
F('est-encargar','est',2,'Una tarea para encargar trabajo a otro',{ap:'El recadero',
 r:'Dentro de un contenedor, el trabajo se pasa cruzando de compartimento. No hace falta una tarea para pedirlo.',c:'«Pedir a compras que…», «Mandar a contabilidad…».',p:'La flecha ya dice que ahora le toca a compras. La tarea de encargar solo añade ruido.',s:'Quita esa tarea y une directamente.',
 mal:`p pool 0 2.4 Comprar silla
l1 carril 0 1.2 Oficina
l2 carril 1.2 1.2 Compras
s inicio 0 0.1 Silla rota
a tarea 1.1 0.1 Elegir modelo
b tarea 2.4 0.1 Decir a compras que compre
c tarea 3.7 1.3 Comprar silla
f fin 4.9 1.3 Silla comprada
s -> a
a -> b
b -> c
c -> f`,i:['b'],bien:`p pool 0 2.4 Comprar silla
l1 carril 0 1.2 Oficina
l2 carril 1.2 1.2 Compras
s inicio 0 0.1 Silla rota
a tarea 1.1 0.1 Elegir modelo
c tarea 2.5 1.3 Comprar silla
f fin 3.7 1.3 Silla comprada
s -> a
a -> c
c -> f`});
F('est-cascada','est',2,'Rombos en cascada para una sola pregunta',{ap:'El interrogatorio',
 r:'Una pregunta con varias respuestas es **un** rombo con varias salidas.',c:'Dos o tres rombos seguidos que preguntan por el mismo dato.',p:'El lector tiene que recorrer la cadena para entender que solo se miraba el color.',s:'Un solo exclusivo con una salida por valor. Si son muchas condiciones, una tabla de decisión.',
 mal:`s inicio 0 0.3 Aviso recibido
a tarea 1.1 0.3 Valorar gravedad
g xor 2.3 0.3 ¿Es rojo?
h xor 3.4 0.3 ¿Es amarillo?
b tarea 2.8 1.6 Enviar UVI móvil
c tarea 4.1 1.6 Enviar ambulancia
d tarea 4.7 0.3 Enviar moto
f fin 6 0.9 Ayuda enviada
s -> a
a -> g
g -> b : Sí
g -> h : No
h -> c : Sí
h -> d : No
b -> f {y:2.6}
c -> f
d -> f`,i:['g','h'],bien:`s inicio 0 0.9 Aviso recibido
a tarea 1.1 0.9 Valorar gravedad
g xor 2.3 0.9 ¿Color?
b tarea 3.7 0 Enviar UVI móvil
c tarea 3.7 0.9 Enviar ambulancia
d tarea 3.7 1.9 Enviar moto
f fin 5 0.9 Ayuda enviada
s -> a
a -> g
g -> b : rojo
g -> c : amarillo
g -> d : verde
b -> f
c -> f
d -> f`});
FICHAS.forEach(f=>{if(typeof f.bien==='function')f.bien=f.bien(f.mal)});
