'use strict';
// ───────── diagramas de los ejercicios de clase, redibujados en el lenguaje de la guía ─────────
const DIA={
pizza:`c pool 0 2.1 Cliente
z pool 2.75 3.3 Pizzería
l1 carril 2.75 1.3 Empleado
l2 carril 4.05 1 Chef
l3 carril 5.05 1 Repartidor
s inicio 0 0.25 Ganas de pizza
a tarea 1 0.25 Elegir una pizza
p tarea 2 0.25 Pedir pizza
g and 3 0.25
t inter:temporal 3.75 0.95 60 minutos
q tarea 4.7 0.95 Preguntar por la pizza
r inter:mensaje 5.7 0.25 Pizza recibida
pa tarea 6.6 0.25 Pagar la pizza
co tarea 7.6 0.25 Comer la pizza
f fin:terminar 8.5 0.25
s2 inicio:mensaje 0.9 3 Pedido recibido
g2 and 2 3
w inter:mensaje 3 3 ¿Dónde está mi pizza?
ca tarea 4 3 Calmar al cliente
ho tarea 3 4.05 Hornear la pizza
en tarea 5 5.05 Entregar la pizza
re tarea:recepcion 6.2 5.05 Recibir pago
f2 fin:terminar 7.1 5.05
s -> a
a -> p
p -> g
g -> r
g -> t
t -> q
q -> t {abajo}
r -> pa
pa -> co
co -> f
s2 -> g2
g2 -> w
g2 -> ho
w -> ca
ca -> w {arriba}
ho -> en
en -> re
re -> f2
p => s2
q => w {y:2.32}
ca => q {y:2.55,dx2:26,dx:26}
en => r
pa => re`,
urgencias:`p pool 0 6.2 Asistencia al paciente
l1 carril 0 1 Call center
l2 carril 1 1.1 Enfermera
l3 carril 2.1 1.2 Ambulancia equipada
l4 carril 3.3 1 Recepción hospital
l5 carril 4.3 0.95 Ambulancia básica
l6 carril 5.25 0.95 Vehículo rápido
s inicio 0 0
a tarea 1 0 Recibir informe de emergencia
t tarea 1.6 1.05 Realizar triaje
g xor 2.8 1.05 ¿Tipo de triaje?
n and 4 2.2
e tarea 5.1 1.05 Gestionar entrada del paciente
r tarea 5.1 2.2 Recoger al paciente
j and 6.3 2.2
u tarea 6.3 3.3 Autorizar entrada
f1 fin 7.3 3.3
b tarea 5.1 4.28 Desplazarse con la ambulancia básica
f2 fin 6.3 4.28
v tarea 5.1 5.22 Desplazarse con el vehículo rápido
f3 fin 6.3 5.22
s -> a
a -> t
t -> g
g -> n : rojo
g -> b : amarillo
g -> v : verde
n -> e
n -> r
e -> j
r -> j
j -> u
u -> f1
b -> f2
v -> f3`,
errores3:`p1 caja 0 0.7 Pool 1
p2 caja 0.95 0.7 Pool 2
p3 pool 2.2 4.4 Pool 3
e1 inicio:temporal 0 2.6 E1
t1 tarea:recepcion 1 2.6 Task 1
g1 and 2.2 2.6 G1
gr grupo 3.2 2.35 5.1x2.3 Group 1
s0 inicio 3.3 2.95
t2 tarea 4.2 2.95 Task 2
t3 tarea:envio 5.3 2.55 Task 3
t5 tarea 5.3 3.5 Task 5
e5 borde:cancelacion@t5 E5
e6 fin:terminar 6.3 4.8 E6
g2 xor 6.4 2.95 G2
t6 tarea+ciclo 7.4 2.95 Task 6
f0 fin 7.9 3.85
e8 inter:mensaje 9 2.95 E8
sp evsub 0.9 4.4 2.9x1.6 Event sub-process
e2 inicio:mensaje 0.9 4.8 E2
t4 tarea 1.9 4.8 Task 4
e3 fin 2.9 4.8 E3
e4 borde:compensacion@sp E4
d1 dato 7.5 4.8 DO 1
e9 fin 8.6 4.8 E9
p1 -> p2
e1 -> t1
t1 ..> p1
p1 => g1
g1 -> gr {h}
g1 -> sp
s0 -> t2
t2 -> t3
t2 -> t5
t3 -> g2
t5 -> g2
g2 -> t6
t6 -> f0
gr -> e8
e8 => p2
p2 => t3
e2 -> t4
t4 -> e3
e4 -> t2 {y:4.15}
e5 -> e6
g2 => d1 {dx:0}
d1 -> e9`,
congreso:`o caja 0 0.7 Organización del evento
u pool 1.3 3 Autor del artículo
s inicio:mensaje 0 2.2 Aceptación recibida
m tarea 1 2.2 Modificar artículo
v tarea 2 2.2 Enviar versión final del artículo
ar dato 2.75 1.35 Artículo, versión final
i tarea 3 2.2 Inscribirse al congreso
p tarea 4 2.2 Pagar inscripción al congreso
g xor 5 2.2 ¿Forma de pago?
so sub 6.1 1.5 Solicitar pago a la Admon.
b10 borde:temporal@so 10 días
ec tarea 7.4 1.5 Enviar comprobante de pago
ln tarea 6.1 3.1 Efectuar pago en línea
im tarea 7.4 3.1 Imprimir comprobante
f fin 8.5 2.2
s -> m
m -> v
v -> i
i -> p
p -> g
g -> so : Transferencia
g -> ln : Tarjeta
b10 -> ec
ln -> im
im -> f
ec -> f
o => s
v => o
ec => o
v .. ar`,
congresoOk:`o caja 0 0.7 Organización del evento
u pool 1.3 3.4 Publicar artículo aceptado
ad caja 5.3 0.7 Administración de la Universidad
s inicio:mensaje 0 2.3 Recibir aceptación
m tarea 1 2.3 Modificar artículo
v tarea:envio 2 2.3 Enviar versión final
i tarea:envio 3 2.3 Inscribirse al congreso
g xor 4 2.3 ¿Cómo paga?
so sub 5.1 1.6 Solicitar pago a la Admon.
b10 borde:temporal@so 10 días
ln tarea 5.42 3.75 Efectuar pago en línea
j xor 6.4 2.3
ec tarea:envio 7.4 2.3 Enviar comprobante
f fin 8.4 2.3 Inscripción completada
s -> m
m -> v
v -> i
i -> g
g -> so : Transferencia
g -> ln : Tarjeta
so -> j
b10 -> ln
ln -> j
j -> ec
ec -> f
o => s : aceptación
v => o : artículo final
i => o : inscripción
ec => o : comprobante
so => ad {dx:-30}`,
gastos2:`p pool 0 1.5 Reembolsar gastos
s inicio:mensaje 0 0.2 Recibir informe (IJG)
r sub 1.2 0.2 Revisar informe
a sub 2.5 0.2 Aprobar informe
i sub 3.8 0.2 Ingresar dinero
f fin 5 0.2 Gastos reembolsados
s -> r
r -> a
a -> i
i -> f`,
gastos3:`p pool 0 2.5 Reembolsar gastos
s inicio:mensaje 0 0.2 Recibir informe (IJG)
r sub 1.2 0.2 Revisar informe
a sub 2.5 0.2 Aprobar informe
g xor 3.7 0.2 ¿Rechazado?
i sub 5 0.2 Ingresar dinero
f fin 6.1 0.2 Gastos reembolsados
n tarea 5 1.3 Notificar rechazo
f2 fin 6.1 1.3 Informe rechazado
s -> r
r -> a
a -> g
g -> i : No
g -> n : Sí
i -> f
n -> f2`,
gastos4a:`s inicio 0 0.4
c xor 1 0.4 ¿Tiene cuenta?
n tarea 2.1 1.4 Crear cuenta
j xor 3.2 0.4
r tarea 4.3 0.4 Revisar informe
f fin 5.4 0.4 Informe revisado
s -> c
c -> j : Sí
c -> n : No
n -> j
j -> r
r -> f`,
gastos4b:`s inicio 0 0.4
g xor 1 0.4 ¿Menos de 200 €?
a tarea:script 2.4 0.4 Aprobar automáticamente
v tarea:usuario 2.4 1.4 Decidir aprobación (supervisor)
j xor 3.7 0.4
f fin 4.7 0.4 Decisión tomada
s -> g
g -> a : Sí
g -> v : No
a -> j
v -> j
j -> f`,
gastos5:`e caja 0 0.7 Empleado
p pool 1.4 2.5 Reembolsar gastos
b caja 4.5 0.7 Banco
s inicio:mensaje 0 1.75 Recibir informe (IJG)
r sub 1.2 1.75 Revisar informe
a sub 2.5 1.75 Aprobar informe
g xor 3.7 1.75 ¿Rechazado?
i sub 5 1.75 Ingresar dinero
f fin 6.6 1.75 Gastos reembolsados
n tarea:envio 5.7 2.8 Notificar rechazo
f2 fin 6.8 2.8 Informe rechazado
s -> r
r -> a
a -> g
g -> i : No
g -> n : Sí
i -> f
n -> f2
e => s : IJG
n => e : rechazo
i => b : orden de ingreso {dx:-20,izq}`,
gastos9:`p pool 0 5.9 Reembolsar gastos
s inicio:mensaje 0 1.35 Recibir informe (IJG)
x exp 1.05 0.1 8.2x2.7 Tramitar informe
s1 inicio 1.15 0.75
c xor 1.95 0.75 ¿Tiene cuenta?
n tarea 2.75 1.75 Crear cuenta
j xor 3.55 0.75
r tarea:usuario 4.4 0.75 Revisar informe
g xor 5.4 0.75 ¿Menos de 200 €?
a tarea:script 6.6 0.75 Aprobar automáticamente
v tarea:usuario 6.6 1.75 Decidir aprobación
j2 xor 7.6 0.75
fx fin 8.5 0.75
b7 bordeno:temporal@x/0.3 7 días
b30 borde:temporal@x/0.6 30 días
q xor 9.8 1.35 ¿Aprobado?
i tarea:servicio 11 1.35 Ingresar dinero
f1 fin 12.1 1.35 Gastos reembolsados
no tarea:envio 11 2.4 Enviar rechazo
f2 fin 12.1 2.4 Informe rechazado
av tarea:envio 3.9 3.6 Avisar: aprobación en curso
f3 fin 4.95 3.6 Aviso enviado
ca tarea:envio 7.4 4.7 Enviar cancelación
f4 fin 8.5 4.7 Petición cancelada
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
gastos6:`e caja 0 0.6 Empleado
p pool 1.4 4.6 Reembolsar gastos (Dpto. de Recursos Humanos)
l1 carril 1.4 3.1 Personal administrativo
l2 carril 4.5 1.5 Supervisor
b caja 6.6 0.6 Banco
s inicio:mensaje 0 1.85 Recibir IJG
c xor 1 1.85 ¿Tiene cuenta?
cr tarea 2 3.1 Crear cuenta
cu almacen 3 3.4 Cuentas de empleados
j xor 3 1.85
r tarea:usuario 4 1.85 Revisar informe
d dato 4 3.2 IJG [revisado]
g xor 5 1.85 ¿Menos de 200 €?
a tarea:script 6.2 1.85 Aprobar automáticamente
v tarea:usuario 5.6 4.75 Decidir aprobación
q xor 6.8 4.75 ¿Aprobado?
no tarea:envio 9.3 3.2 Enviar rechazo
f2 fin 10.3 3.2 Informe rechazado
j2 xor 7.5 1.85
i tarea:envio 8.5 1.85 Ordenar ingreso
f1 fin 10.3 1.85 Gastos reembolsados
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
e => s : IJG
no => e : rechazo
i => b : orden de ingreso {dx:-10}
cr ..> cu
r ..> d
d ..> v`,
votacion:`p pool 0 6.6 Votar asuntos por email
s inicio:temporal 0 1.4 Cada viernes
a tarea:recepcion 1 1.4 Recibir lista de asuntos
la dato 1.6 0.3 Lista de asuntos
b tarea:usuario 2.2 1.4 Revisar lista
lv dato+mi 3 0.3 Asuntos a votar (0 a 5)
g xor 3.2 1.4 ¿Hay asuntos?
f0 fin 3.2 2.6 Nada que votar
d sub+ciclo 4.4 1.4 Ciclo de debate
an tarea:envio 5.5 1.4 Anunciar votación
r sub 6.7 1.4 Recoger votos (1 semana)
n and 7.8 1.4
pr tarea 8.8 0.4 Preparar resultados
n2 and 9.8 0.4
w tarea:servicio 10.8 0 Publicar en la web
m tarea:envio 10.8 0.85 Enviar resultados por email
n3 and 11.8 0.4
f1 fin 12.6 0.4 Resultados publicados
q xor 8.8 2.3 ¿Votantes suficientes?
y xor 10.2 2.3 ¿Hay mayoría?
f2 fin 12.6 2.3 Decisión tomada
z xor 10.2 3.6 ¿Primera vez?
n4 and 9.2 3.6
r2 tarea 8.1 3.3 Reducir a las dos más votadas
e2 tarea:envio 8.1 4.05 Pedir cambio de voto
n5 and 6.9 3.6
av xor 8.8 5.1 ¿Estaban avisados?
rv tarea 11.3 5.1 Reducir votantes y recalcular
ad tarea:envio 7.4 5.1 Advertir y anunciar otra votación
s -> a
a -> b
b -> g
g -> f0 : No
g -> d : Sí
d -> an
an -> r
r -> n
n -> pr
n -> q
pr -> n2
n2 -> w
n2 -> m
w -> n3
m -> n3
n3 -> f1
q -> y : Sí
y -> f2 : Sí
y -> z : No
z -> n4 : Sí {r}
n4 -> r2
n4 -> e2
r2 -> n5
e2 -> n5
n5 -> r
z -> d : No {y:4.97}
q -> av : No {v}
av -> rv : Sí
rv -> y {y:1.75}
av -> ad : No {r}
ad -> r {y:4.45}
a ..> la
la ..> b
b ..> lv
lv ..> d`,
debate:`s inicio 0 1.3
a tarea:envio 1 1.3 Anunciar asuntos a debatir
g and 2 1.3
m tarea:usuario 4.6 0.35 Moderar debate por email (1 semana)
t inter:temporal 3 1.3 6 días
v tarea:envio 4.6 1.3 Avisar de que queda un día
c tarea:usuario 3 2.6 Consultar calendario
q xor 4.1 2.6 ¿Reunión esta semana?
j inter:temporal 5.1 2.6 Jueves, 9:00
r tarea:usuario 6.1 2.6 Moderar debate en la reunión
k xor 7.1 2.6
u and 7.1 1.3
e tarea:usuario 8 1.3 Evaluar progreso
f fin 8.9 1.3
s -> a
a -> g
g -> m
g -> t
g -> c
t -> v
v -> u
m -> u
c -> q
q -> j : Sí
q -> k : No {abajo}
j -> r
r -> k
k -> u
u -> e
e -> f`,
votos:`s inicio 0 0.7
g and 1 0.7
r tarea:recepcion+ciclo 3 0.35 Recibir votos (1 semana)
t inter:temporal 2 1.5 6 días
v tarea:envio 3 1.5 Avisar del fin de la votación
u and 4.2 0.7
f fin 5.1 0.7
s -> g
g -> r
g -> t
t -> v
r -> u
v -> u
u -> f`,
hipoteca:`c caja 0 0.6 Cliente
p pool 1.4 6.3 Conceder préstamo hipotecario (Sucursal)
l1 carril 1.4 2.9 Atención al cliente
l2 carril 4.3 3.4 Director
s inicio:mensaje 0 2 Recibir solicitud de información
o tarea:envio 1 2 Enviar oferta
e eventos 2 2
m1 inter:mensaje 3 1.55 No interesado
t1 inter:temporal 3 2.4 2 semanas
m2 inter:mensaje 3 3.3 Acepta y envía documentación
j0 xor 4 2
ar tarea 5 2 Archivar oferta
f1 fin 6 2 Oferta archivada
ev tarea:usuario 3 5 Evaluar hipoteca
q xor 4.2 5 ¿Resultado?
pc tarea:usuario 5.4 5 Preparar contrato base
i or 6.5 5 ¿Cláusulas?
g1 tarea 7.6 4.42 Añadir cláusula cliente gold
g2 tarea 7.6 5.65 Añadir condiciones especiales
i2 or 8.8 5
en tarea:envio 9.8 5 Enviar contrato
f2 fin 10.8 5 Contrato enviado
nr tarea:envio 5.4 6.5 Notificar rechazo
f3 fin 6.5 6.5 Hipoteca denegada
pd tarea:envio 5.75 3.3 Pedir documentos
e2 eventos 6.8 3.3
m3 inter:mensaje 7.6 3.3 Documentos recibidos
t2 inter:temporal 7.6 2.2 2 semanas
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
q -> pc : Positiva
q -> nr : Negativa
q -> pd : Faltan documentos
pc -> i
i -> g1 : Gold
i -> g2 : Especiales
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
c => s : solicitud
o => c : oferta`,
permisos:`p pool 0 5.7 Gestionar permisos de usuarios
l1 carril 0 1.2 Empleado
l2 carril 1.2 1.1 Jefe
l3 carril 2.3 1.4 Administrador de permisos (AP)
l4 carril 3.7 1 Sistema
l5 carril 4.7 1 Soporte
s inicio 0 0.1 Solicitud de cambios
e tarea:usuario 0 2.5 Evaluar si hace falta aprobación
q xor 1.1 2.5 ¿Requiere aprobación?
j tarea:usuario 2.2 1.25 Aprobar cambios
q2 xor 3.3 1.25 ¿Aprobada?
nr tarea:servicio 3.3 3.7 Notificar rechazo
f1 fin 2.2 3.7 Solicitud rechazada
m xor 4.4 2.5
r tarea:usuario 5.4 2.5 Reconfigurar permisos
q3 xor 6.5 2.5 ¿Faltan documentos?
so tarea:envio 6.5 1.25 Solicitar documentos
en tarea:usuario 5.4 0.1 Enviar documentos
q4 xor 7.8 2.5 ¿Requiere soporte?
su tarea:usuario 6.6 4.7 Dar soporte y reportarlo
o tarea:usuario 9 2.5 Ordenar actualización
ac tarea:servicio 9 3.7 Actualizar permisos
no tarea:servicio 10.1 3.7 Notificar al empleado
f2 fin 11.1 3.7 Permisos actualizados
s -> e
e -> q
q -> j : Sí
q -> m : No
j -> q2
q2 -> m : Sí {h}
q2 -> nr : No {v}
nr -> f1 {r}
m -> r
r -> q3
q3 -> so : Sí
so -> en {v}
en -> m
q3 -> q4 : No
q4 -> su : Sí
su -> m
q4 -> o : No
o -> ac
ac -> no
no -> f2`};
