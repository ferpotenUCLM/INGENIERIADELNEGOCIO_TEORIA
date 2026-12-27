'use strict';
// ───────── ejercicios nuevos, basados en los de clase: diagramas y datos ─────────
const NEW={
taller:`c pool 0 2.2 Cliente
z pool 2.9 3.25 Taller
l1 carril 2.9 1.1 Recepción
l2 carril 4 2.15 Mecánico
s inicio 0 0.5 Avería en el coche
a tarea 1 0.5 Llevar el coche
r inter:mensaje 3.2 0.5 Presupuesto recibido
g xor 4.3 0.5 ¿Le parece bien?
si tarea:envio 5.4 0 Aceptar presupuesto
no tarea:envio 6.6 1.15 Rechazar presupuesto
l inter:mensaje 9.2 0 Coche listo
w xor 10.3 0.5
re tarea 11.4 0.5 Recoger el coche
f fin 12.5 0.5
s2 inicio:mensaje 1 3 Coche recibido
d tarea:manual 2.1 4.1 Buscar la avería
p tarea:envio 3.2 3 Enviar presupuesto
e eventos 4.3 3
m1 inter:mensaje 5.4 3 Aceptado
rp tarea:manual 7.8 4.1 Reparar coche
av tarea:envio 9.2 3 Avisar al cliente
f2 fin 10.4 3 Coche reparado
m2 inter:mensaje 6.6 4.95 Rechazado
f3 fin 7.8 4.95 Presupuesto rechazado
s -> a
a -> r
r -> g
g -> si : Sí
g -> no : No
si -> l
l -> w
no -> w
w -> re
re -> f
s2 -> d
d -> p
p -> e
e -> m1
e -> m2
m1 -> rp {m:0.25}
rp -> av
av -> f2
m2 -> f3
a => s2
p => r
si => m1
no => m2
av => l`,
gas:`c caja 0 0.6 Vecino
p pool 1.3 4.6 Atender aviso de gas
l1 carril 1.3 1.2 Centralita
l2 carril 2.5 2.2 Brigada
l3 carril 4.7 1.2 Oficina
s inicio:mensaje 0 1.4 Llamada recibida
a tarea:usuario 1 1.4 Clasificar aviso
g xor 2.2 1.4 ¿Qué ocurre?
h tarea:envio 3.4 1.4 Tranquilizar al vecino
f3 fin 4.5 1.4 Falsa alarma
n and 3.3 3.1
co tarea:manual 4.4 2.55 Cortar el suministro
ev tarea:manual 4.4 3.65 Evacuar el edificio
j and 5.5 3.1
r tarea:manual 6.6 3.1 Reparar la fuga
f fin 7.7 3.1 Fuga reparada
v tarea:usuario 3.4 4.8 Programar visita
f2 fin 4.5 4.8 Visita programada
s -> a
a -> g
g -> h : Nada grave
g -> n : Fuga
g -> v : Olor leve
h -> f3
n -> co
n -> ev
co -> j
ev -> j
j -> r
r -> f
v -> f2
c => s : llamada
h => c`,
roto1:`p1 caja 0 0.6 Pool A
p2 pool 1.3 3.3 Pool B
s inicio:mensaje 0 1.9 E1
t1 tarea:envio 1 1.9 Task 1
g1 xor 2.1 1.9 G1
t2 tarea 3.2 1.5 Task 2
b borde:cancelacion@t2 E2
t3 tarea 3.2 3.2 Task 3
g2 and 4.5 1.9 G2
t4 tarea 5.6 1.9 Task 4
d dato 5.6 3.4 DO 1
f fin 6.7 1.9 E3
t5 tarea 7.8 1.9 Task 5
f2 fin 8.9 1.9 E4
p1 => s
p1 => t1
s -> t1
t1 -> g1
g1 -> t2 : A
g1 -> t3 : B
t2 -> g2 {h}
b -> t3
t3 -> g2
g2 -> t4
t4 -> d
t4 -> f
f -> t5 {r}
t5 -> f2
t5 -> p1
g1 => p1`,
roto2:`p pool 0 5.1 Pool 1
q caja 5.8 0.6 Pool 2
s inicio:temporal 0 0.8 E1
g and 1 0.8 G1
t2 tarea 2.1 0.2 Task 1
t1 tarea:recepcion 2.1 1.35 Task 2
j xor 3.3 0.8 G2
t3 tarea 4.4 0.8 Task 3
e inter:error 5.5 0.8 E2
t4 tarea 6.6 0.8 Task 4
f fin:temporal 7.7 0.8 E3
sp evsub 0.9 3.2 3.8x1.6 Event sub-process
i2 inicio:mensaje 1 3.6 E4
t5 tarea 2.7 3.6 Task 5
f5 fin 3.8 3.6 E5
t6 tarea 5.5 3.4 Task 6
s -> g
g -> t2
g -> t1
t2 -> j
t1 -> j
j -> t3
t3 -> e
e -> t4
t4 -> f
t3 -> sp
i2 -> t5
t5 -> f5
t6 -> t4
t1 => q
q => i2
t5 ..> q`,
hotel:`c caja 0 0.6 Cliente
p pool 1.4 3.2 Hotel
s inicio:mensaje 0 1.9 Petición recibida
a tarea 1 1.9 Cobrar la estancia
b tarea 2.1 1.9 Comprobar disponibilidad
g xor 3.2 1.9 ¿Hay habitación?
h tarea 4.4 1.9 Asignar habitación
e tarea 5.5 1.9 Confirmar reserva
r sub 4.4 3.1 Buscar otro hotel cercano
t borde:temporal@r 2 días
n tarea:envio 5.9 3.1 Enviar disculpa
f fin 7 1.9
s -> a
a -> b
b -> g
g -> h : Sí
g -> r : No
h -> e
e -> f
t -> n
n -> f
c => s
n => c {dx:25}`,
hotelOk:`c caja 0 0.6 Cliente
p pool 1.4 4.3 Reservar habitación
s inicio:mensaje 0 1.9 Petición recibida
b tarea 1 1.9 Comprobar disponibilidad
g xor 2.1 1.9 ¿Hay habitación?
a tarea 3.2 1.9 Cobrar la estancia
h tarea 4.3 1.9 Asignar habitación
e tarea:envio 5.4 1.9 Confirmar reserva
f fin 6.5 1.9 Reserva confirmada
r sub 3.2 3.1 Buscar otro hotel cercano
t borde:temporal@r/0.75 2 días
v tarea:envio 6.1 3.1 Enviar alternativa
f1 fin 7.2 3.1 Alternativa enviada
n tarea:envio 4.1 4.5 Enviar disculpa
f2 fin 5.2 4.5 Petición rechazada
s -> b
b -> g
g -> a : Sí
g -> r : No
a -> h
h -> e
e -> f
r -> v
v -> f1
t -> n
n -> f2
c => s : petición
e => c : confirmación
v => c : alternativa
n => c {dx:-41}`,
curso:`c caja 0 0.6 Estudiante
p pool 1.4 3.8 Academia
s inicio:mensaje 0 2.4 Solicitud recibida
n and 1 2.4
v tarea:usuario 2.1 1.8 Verificar requisitos
k tarea 2.1 3.1 Cobrar matrícula
j and 3.2 2.4
q xor 4.2 2.4 ¿Cumple?
re tarea:envio 5.4 3.9 Enviar rechazo
f2 fin 6.5 3.9 Rechazado
al tarea 5.4 2.4 Dar de alta
q2 xor 6.6 2.4 ¿Hay plaza?
bi tarea:envio 7.8 2.4 Enviar bienvenida
f fin 8.9 2.4 Matriculado
s -> n
n -> v
n -> k
v -> j
k -> j
j -> q
q -> al : Sí
q -> re : No
re -> f2
al -> q2
q2 -> bi : Sí
q2 -> al : No {abajo}
bi -> f
c => s
bi => c`,
cursoOk:`c caja 0 0.6 Estudiante
p pool 1.4 3.7 Matricular en un curso
s inicio:mensaje 0 1.9 Solicitud recibida
v tarea:usuario 1 1.9 Verificar requisitos
q xor 2.1 1.9 ¿Cumple?
re tarea:envio 3 3.6 Enviar rechazo
f2 fin 4.1 3.6 Rechazado
q2 xor 3.2 1.9 ¿Hay plaza?
le tarea:envio 4.6 2.75 Apuntar en lista de espera
f3 fin 5.8 2.75 En lista de espera
k tarea 4.4 1.9 Cobrar matrícula
al tarea 5.5 1.9 Dar de alta
bi tarea:envio 6.6 1.9 Enviar bienvenida
f fin 7.7 1.9 Matriculado
s -> v
v -> q
q -> q2 : Sí
q -> re : No
re -> f2
q2 -> k : Sí
q2 -> le : No
le -> f3
k -> al
al -> bi
bi -> f
c => s : solicitud
bi => c : bienvenida
le => c {dx:41}
re => c {dx:-41}`,
devolucion:`p pool 0 5.9 Gestionar devolución
s inicio:mensaje 0 1.35 Petición recibida
x exp 1.05 0.1 8.2x2.7 Tramitar devolución
s1 inicio 1.15 0.75
c xor 1.95 0.75 ¿Trae factura?
n tarea 2.75 1.75 Recuperar factura
j xor 3.55 0.75
r tarea:usuario 4.4 0.75 Inspeccionar producto
g xor 5.4 0.75 ¿Menos de 50 €?
a tarea:script 6.6 0.75 Aceptar automáticamente
v tarea:usuario 6.6 1.75 Decidir devolución
j2 xor 7.6 0.75
fx fin 8.5 0.75
b7 bordeno:temporal@x/0.3 3 días
b30 borde:temporal@x/0.6 10 días
q xor 9.8 1.35 ¿Aceptada?
i tarea:servicio 11 1.35 Devolver dinero
f1 fin 12.1 1.35 Dinero devuelto
no tarea:envio 11 2.4 Enviar rechazo
f2 fin 12.1 2.4 Devolución rechazada
av tarea:envio 3.9 3.6 Avisar: sigue en curso
f3 fin 4.95 3.6 Aviso enviado
ca tarea:envio 7.4 4.7 Enviar vale de compra
f4 fin 8.5 4.7 Vale entregado
s -> x
s1 -> c
c -> j : Sí
c -> n : No
n -> j
j -> r
r -> g
g -> a : Sí
g -> v : No
a -> j2
v -> j2 {h}
j2 -> fx
x -> q
q -> i : Sí
q -> no : No
i -> f1
no -> f2
b7 -> av
av -> f3
b30 -> ca
ca -> f4`,
devolucionRoles:`e caja 0 0.6 Cliente
p pool 1.4 4.6 Gestionar devolución (tienda en línea)
l1 carril 1.4 3.1 Almacén
l2 carril 4.5 1.5 Encargado
b caja 6.6 0.6 Banco
s inicio:mensaje 0 1.85 Petición recibida
c xor 1 1.85 ¿Trae factura?
cr tarea 2 3.1 Recuperar factura
cu almacen 3 3.4 Facturas
j xor 3 1.85
r tarea:usuario 4 1.85 Inspeccionar producto
d dato 4 3.2 Producto [inspeccionado]
g xor 5 1.85 ¿Menos de 50 €?
a tarea:script 6.2 1.85 Aceptar automáticamente
v tarea:usuario 5.6 4.75 Decidir devolución
q xor 6.8 4.75 ¿Aceptada?
no tarea:envio 9.3 3.2 Enviar rechazo
f2 fin 10.3 3.2 Devolución rechazada
j2 xor 7.5 1.85
i tarea:envio 8.5 1.85 Ordenar reembolso
f1 fin 10.3 1.85 Dinero devuelto
s -> c
c -> j : Sí
c -> cr : No
cr -> j
j -> r
r -> g
g -> a : Sí
g -> v : No
a -> j2
v -> q
q -> j2 : Sí {h}
q -> no : No
no -> f2
j2 -> i
i -> f1
e => s : petición
no => e : rechazo
i => b : orden de reembolso {dx:-10}
cu ..> cr
r ..> d
d ..> v`,
seguro:`c caja 0 0.6 Cliente
p pool 1.4 6.3 Contratar un seguro de hogar
l1 carril 1.4 2.9 Oficina
l2 carril 4.3 3.4 Perito
s inicio:mensaje 0 2 Petición de precio
o tarea:envio 1 2 Enviar presupuesto
e eventos 2 2
m1 inter:mensaje 3 1.55 No interesado
t1 inter:temporal 3 2.4 1 mes
m2 inter:mensaje 3 3.3 Acepta y envía fotos
j0 xor 4 2
ar tarea 5 2 Archivar presupuesto
f1 fin 6 2 Presupuesto archivado
ev tarea:usuario 3 5 Evaluar vivienda
q xor 4.2 5 ¿Resultado?
pc tarea:usuario 5.4 5 Preparar póliza básica
i or 6.5 5 ¿Coberturas?
g1 tarea 7.6 4.42 Añadir cobertura de robo
g2 tarea 7.6 5.65 Añadir cobertura de agua
i2 or 8.8 5
en tarea:envio 9.8 5 Enviar póliza
f2 fin 10.8 5 Póliza enviada
nr tarea:envio 5.4 6.5 Notificar rechazo
f3 fin 6.5 6.5 Seguro denegado
pd tarea:envio 5.75 3.3 Pedir más fotos
e2 eventos 6.8 3.3
m3 inter:mensaje 7.6 3.3 Fotos recibidas
t2 inter:temporal 7.6 2.2 10 días
a2 tarea 8.8 2.2 Archivar caso
f4 fin 9.9 2.2 Caso archivado
s -> o
o -> e
e -> m1
e -> t1
e -> m2
m1 -> j0
t1 -> j0
j0 -> ar
ar -> f1
m2 -> ev
ev -> q
q -> pc : Asegurable
q -> nr : No asegurable
q -> pd : Faltan fotos
pc -> i
i -> g1 : Robo
i -> g2 : Agua
i *-> i2
g1 -> i2
g2 -> i2
i2 -> en
en -> f2
nr -> f3
pd -> e2
e2 -> m3
e2 -> t2
m3 -> ev {y:4.22}
t2 -> a2
a2 -> f4
c => s : petición
o => c : presupuesto`,
proyectos:`p pool 0 4.4 Elegir el proyecto del barrio
s inicio:temporal 0 1.4 Primer lunes de mes
a tarea:recepcion 1 1.4 Recibir propuestas
g xor 2.1 1.4 ¿Hay propuestas?
f0 fin 2.1 2.7 Nada que votar
x sub+mi 3.2 1.4 Estudiar viabilidad
n and 4.3 1.4
w tarea:servicio 5.4 0.5 Publicar en la web
m tarea:envio 5.4 2.3 Avisar a los vecinos
j and 6.5 1.4
v sub 7.6 1.4 Recoger votos (2 semanas)
q xor 8.8 1.4 ¿Empate?
ad tarea:envio 10.1 1.4 Anunciar ganador
f fin 11.2 1.4 Proyecto elegido
q2 xor 8.8 3 ¿Primera vez?
r tarea 7.6 3 Dejar solo las empatadas
so tarea 10.1 3 Sortear entre las empatadas
s -> a
a -> g
g -> x : Sí
g -> f0 : No
x -> n
n -> w
n -> m
w -> j
m -> j
j -> v
v -> q
q -> ad : No
q -> q2 : Sí
q2 -> r : Sí {r}
q2 -> so : No
r -> v
so -> ad
ad -> f`,
proyectosVotos:`s inicio 0 0.9
n and 1 0.9
c tarea:recepcion+ciclo 3.1 0.3 Recibir votos (14 días)
t2 inter:temporal 2 1.6 10 días
e tarea:envio 3.1 1.6 Recordar que falta poco
j and 4.4 0.9
k tarea:script 5.5 0.9 Contar votos
f fin 6.6 0.9
s -> n
n -> c
c -> j
n -> t2
t2 -> e
e -> j
j -> k
k -> f`,
alta:`p pool 0 7.5 Incorporar a una persona
l1 carril 0 2.1 Recursos Humanos
l2 carril 2.1 2.1 Jefatura
l3 carril 4.2 1.2 Sistemas
l4 carril 5.4 1 Aplicación
l5 carril 6.4 1.1 Instalaciones
s inicio 0 0.1 Contrato firmado
a tarea:usuario 1 0.1 Revisar datos
g xor 2.2 0.1 ¿Completos?
pd tarea:envio 1 1.1 Pedir lo que falta
n and 3.4 0.1
pl tarea:usuario 4.6 2.15 Preparar plan de acogida
cu tarea:usuario 4.6 4.3 Crear cuentas
q xor 5.8 4.3 ¿Permisos especiales?
ap tarea:usuario 7 3.15 Autorizar permisos
k xor 8.2 4.3
ac tarea:servicio 9.3 5.4 Activar accesos
pu tarea:manual 4.6 6.45 Preparar el puesto
j and 10.5 0.1
b tarea:usuario 11.6 0.1 Dar la bienvenida
f fin 12.7 0.1 Persona incorporada
s -> a
a -> g
g -> pd : No {v}
pd -> a
g -> n : Sí
n -> pl
n -> cu
n -> pu
cu -> q
q -> ap : Sí
q -> k : No
ap -> k
k -> ac {v}
pl -> j
ac -> j
pu -> j
j -> b
b -> f`};
CASOS.push(
['Licencia de obra','Una vecina pide permiso para reformar su local. Registro sella la solicitud y la manda en papel a urbanismo. Una arquitecta municipal estudia el proyecto y puede pedir cambios. La junta, que se reúne una vez al mes, decide. El resultado llega por carta certificada.',['Actores: vecina, registro, arquitecta municipal, junta y correos','Cliente del proceso: la vecina. También la ciudadanía, que quiere obras seguras','Valor: poder empezar la obra con seguridad jurídica','Resultados: concedida, denegada, con cambios pendientes, y abandono','Medidas: días hasta la respuesta, número de correcciones, porcentaje resuelto en plazo'],'Actores: vecina, registro, arquitecta y junta. Cliente: la vecina, y de forma indirecta la ciudadanía. Valor: empezar la obra con seguridad. Resultados: concedida, denegada, cambios pendientes o abandono. Medidas: días hasta la respuesta y número de correcciones.'],
['Cita con un especialista','Un paciente acude a su centro de salud. La médica de familia lo deriva. Citaciones busca hueco en el hospital y le llama. Si no contesta tres veces, se anula. Si acude, el especialista lo atiende y manda un informe a la médica.',['Actores: paciente, médica de familia, citaciones y especialista','Clientes: el paciente y la médica que recibe el informe','Valor: un diagnóstico a tiempo','Resultados: atendido, cita anulada por no contestar, no acude, derivado a otro servicio','Medidas: días de espera, porcentaje de citas perdidas, informes devueltos a tiempo'],'Actores: paciente, médica, citaciones y especialista. Clientes: el paciente y la médica. Valor: diagnóstico a tiempo. Resultados: atendido, anulado, no presentado o derivado. Medidas: días de espera y citas perdidas.'],
['Pérdida de equipaje','Un viajero denuncia en el mostrador que falta su maleta. La compañía la busca en un sistema internacional. Si aparece, un mensajero la lleva a su casa. Si a los 21 días no aparece, un departamento calcula la indemnización y ordena el pago.',['Actores: viajero, mostrador, departamento de equipajes, mensajero y banco','Cliente: el viajero','Valor: recuperar la maleta o cobrar por ella','Resultados: entregada, entregada con daños, indemnizada','Medidas: días hasta la entrega, porcentaje recuperado, veces que el viajero tiene que llamar'],'Actores: viajero, mostrador, equipajes, mensajero y banco. Cliente: el viajero. Valor: recuperar la maleta o su importe. Resultados: entregada, dañada o indemnizada. Medidas: días hasta la entrega y porcentaje recuperado.'],
['Compra de un libro para la biblioteca','Una profesora propone un libro. La biblioteca comprueba que no lo tenga. El departamento aprueba el gasto. Compras lo pide a la librería. Al llegar, se cataloga y se avisa a la profesora.',['Actores: profesora, biblioteca, departamento, compras y librería','Clientes: la profesora y quienes leerán el libro','Valor: tener el libro disponible cuando hace falta','Resultados: disponible, ya existía, gasto denegado, agotado','Medidas: días desde la propuesta, propuestas denegadas, veces que se presta después'],'Actores: profesora, biblioteca, departamento, compras y librería. Clientes: la profesora y los lectores. Valor: el libro a tiempo. Resultados: disponible, ya existía, denegado o agotado. Medidas: días hasta tenerlo y uso posterior.']);
Object.assign(BASES,{
matricula:`c caja 0 0.7 Estudiante
p pool 1.3 3.6 Matricular
s inicio:mensaje 0 2 Solicitud recibida
a tarea:usuario 1 2 Revisar solicitud
g xor 2.1 2 ¿Pide beca?
b tarea:servicio 3.3 2 Calcular importe
k tarea:servicio 3.3 3.4 Aplicar beca
j xor 4.5 2
d tarea:servicio 5.6 2 Registrar matrícula
e tarea:envio 6.7 2 Enviar resguardo
f fin 7.8 2 Matrícula hecha
s -> a
a -> g
g -> b : No
g -> k : Sí
b -> j
k -> j
j -> d
d -> e
e -> f
c => s : solicitud
e => c : resguardo`,
farmacia:`c caja 0 0.7 Paciente
p pool 1.3 3.6 Preparar tratamiento
s inicio:mensaje 0 1.9 Receta recibida
a tarea:usuario 1 1.9 Validar receta
n and 2.1 1.9
b tarea:manual 3.2 1.9 Preparar medicamento
k tarea:script 3.2 3.2 Imprimir instrucciones
j and 4.3 1.9
d tarea:manual 5.4 1.9 Comprobar etiquetas
e tarea:envio 6.5 1.9 Entregar tratamiento
f fin 7.6 1.9 Tratamiento entregado
s -> a
a -> n
n -> b
n -> k
b -> j
k -> j
j -> d
d -> e
e -> f
c => s : receta
e => c : tratamiento`});
MODELA.push(
['Maleta perdida','Una aerolínea registra la pérdida de una maleta y espera. Si llega el aviso de que ha aparecido, la envía a casa del viajero y termina. Si pasan 21 días, paga la indemnización y termina.',[['Usa un nodo basado en eventos',split('eventos')],['Espera el aviso con un evento de mensaje',M=>M.nodes.some(n=>n.t==='inter'&&n.k==='mensaje'||n.k==='recepcion')],['Espera los 21 días con un evento temporal',has('inter','temporal')],['Hay dos finales distintos',ends(2)],['Al menos tres actividades',acts(3)]],`p pool 0 2.7 Gestionar maleta perdida
s inicio 0 0.3 Pérdida denunciada
a tarea:usuario 1 0.3 Registrar pérdida
e eventos 2.1 0.3
m inter:mensaje 3.2 0.3 Maleta localizada
t inter:temporal 3.2 1.6 21 días
v tarea 4.3 0.3 Enviar maleta a casa
f fin 5.4 0.3 Maleta entregada
i tarea 4.3 1.6 Pagar indemnización
f2 fin 5.4 1.6 Viajero indemnizado
s -> a
a -> e
e -> m
e -> t
m -> v
v -> f
t -> i
i -> f2`],
['Fiesta con extras','Una empresa de eventos prepara el salón. Después, según el contrato, puede encargar la comida, contratar música, las dos cosas o ninguna. Cuando está listo lo contratado, confirma la fiesta y termina.',[['Un nodo inclusivo abre los extras',split('or')],['Un nodo inclusivo los junta',join('or')],['Hay un camino para «ninguno» (tercera salida)',M=>M.nodes.some(n=>n.t==='or'&&mOut(M,n)>2)],['Al menos cuatro actividades',acts(4)],['Termina en un evento de fin',ends(1)]],`p pool 0 3.4 Preparar fiesta
s inicio 0 1.2 Contrato firmado
a tarea:manual 1 1.2 Preparar salón
g or 2.2 1.2 ¿Extras?
c tarea 3.5 0.2 Encargar comida
m tarea 3.5 2.2 Contratar música
j or 4.8 1.2
k tarea 5.9 1.2 Confirmar fiesta
f fin 7 1.2 Fiesta lista
s -> a
a -> g
g -> c : Comida
g -> m : Música
g *-> j
c -> j
m -> j
j -> k
k -> f`],
['Corregir exámenes','Un profesor corrige los exámenes. Si a los 10 días no ha terminado, la secretaría le manda un recordatorio, pero él sigue corrigiendo. Cuando acaba, publica las notas y termina.',[['El recordatorio sale de un evento de borde temporal',has(['borde','bordeno'],'temporal')],['Ese borde no interrumpe',has('bordeno','temporal')],['Al menos tres actividades',acts(3)],['El camino del recordatorio tiene su propio fin',ends(2)]],`p pool 0 2.7 Corregir exámenes
s inicio 0 0.3 Exámenes entregados
a tarea:usuario 1.2 0.3 Corregir exámenes
b bordeno:temporal@a 10 días
c tarea:usuario 2.8 0.3 Publicar notas
f fin 3.9 0.3 Notas publicadas
r tarea:envio 2.8 1.6 Enviar recordatorio
f2 fin 3.9 1.6 Recordatorio enviado
s -> a
a -> c
c -> f
b -> r
r -> f2`],
['Compra con dos permisos','Un empleado pide un equipo. Su responsable y el departamento financiero estudian la petición a la vez. Cuando han contestado los dos, si ambos están de acuerdo, se compra. Si no, se rechaza.',[['Un nodo paralelo abre las dos revisiones',split('and')],['Un nodo paralelo espera a las dos',join('and')],['Después decide un nodo exclusivo',split('xor')],['Hay dos finales distintos',ends(2)],['Al menos dos compartimentos',M=>M.lanes.length>=2]],`p pool 0 4 Comprar un equipo
l1 carril 0 2.7 Responsable
l2 carril 2.7 1.3 Finanzas
s inicio 0 0.3 Petición recibida
n and 1.1 0.3
a tarea:usuario 2.3 0.3 Valorar necesidad
b tarea:usuario 2.3 2.8 Valorar presupuesto
j and 3.5 0.3
g xor 4.6 0.3 ¿Ambos de acuerdo?
c tarea 5.8 0.3 Comprar equipo
f fin 6.9 0.3 Equipo comprado
r tarea:envio 5.8 1.6 Rechazar petición
f2 fin 6.9 1.6 Petición rechazada
s -> n
n -> a
n -> b
a -> j
b -> j
j -> g
g -> c : Sí
g -> r : No
c -> f
r -> f2`]);
OPENQ.T3.push(
['Automatizar o rediseñar','Un ayuntamiento escanea los impresos que antes viajaban en papel, pero mantiene los mismos pasos, firmas y reuniones. ¿Ha rediseñado el proceso? Razónalo con el caso de las compras de Ford.',['Dice que no: solo ha digitalizado el proceso viejo','Las esperas y pasos sin valor siguen ahí','En Ford se eliminó la factura y la conciliación','Un dato compartido y registrado una sola vez','Propone un cambio real: quitar, juntar, adelantar o hacer en paralelo'],'No. Ha cambiado el **soporte**, no el **proceso**. Siguen las mismas firmas y esperas. En Ford no se escaneó la factura: se **eliminó**, porque una base de datos compartida permitía comprobar la recepción contra la orden. Un rediseño aquí sería, por ejemplo, quitar firmas repetidas, revisar en paralelo o resolver de forma automática los casos sencillos.']);
OPENQ.T4.push(
['Tres formas de poner un plazo','Explica las diferencias entre un evento temporal tras un nodo de eventos, uno de borde que interrumpe y uno de borde que no interrumpe. Pon un ejemplo de cada uno.',['Nodo de eventos: el plazo compite con otros sucesos mientras se espera','Borde que interrumpe: cancela la actividad en marcha','Borde que no interrumpe: la actividad sigue y nace otro token','Tres ejemplos correctos','Dibujo: línea continua o discontinua en el borde'],'**Nodo de eventos**: el proceso está parado esperando y sigue por lo primero que ocurra («responde el cliente o pasan dos semanas»). **Borde que interrumpe** (continuo): hay trabajo en marcha y al vencer se cancela («a los 30 días se anula el trámite»). **Borde que no interrumpe** (discontinuo): el trabajo sigue y además se hace otra cosa («a los 7 días se avisa»).']);
