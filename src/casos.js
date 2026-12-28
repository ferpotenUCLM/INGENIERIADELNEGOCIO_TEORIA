'use strict';
// ───────── casos del mini Studio: modelo, solución y pruebas ─────────
const ESB='https://legacy.bizagi.com/ESB/ESBServices.asmx',ESBM=['createInvoice','createPurchaseOrder','updateVacationDays','verifyAvailableVacationDays','createERPInvoice'];
CST.sala={name:'Reserva de sala',nivel:'Primer contacto',maestra:'ReservaSala',
intro:'Un estudiante pide una sala de estudio. El conserje mira si hay hueco y contesta. Tres piezas y una decisión: lo justo para ver el recorrido completo.',
bp:`p pool 0 2.2 Reserva de sala
l1 carril 0 1.1 Estudiante
l2 carril 1.1 1.1 Conserjería
s inicio 0 0.05 Quiere sala
pide tarea:usuario 1 0.05 Pedir sala
mira tarea:usuario 2.2 1.15 Comprobar hueco
x xor 3.4 1.15 ¿Hay sala?
f1 fin 4.7 0.9 Sala reservada
f2 fin 4.7 0.05 Sin sala
s -> pide
pide -> mira
mira -> x
x -> f1 : Sí
x *-> f2 : No`,
users:[{u:'eva',n:'Eva (estudiante)'},{u:'leo',n:'Leo (estudiante)'},{u:'marta',n:'Marta',cargo:'Conserje'}],
ent:{ReservaSala:{t:'maestra',a:{Solicitante:'WFUSER',Dia:'fecha',Personas:'entero',HaySala:'si',NombreSala:'texto'}}},
forms:{pide:{Solicitante:'l',Dia:'r',Personas:'r'},mira:{Solicitante:'l',Dia:'l',Personas:'l',HaySala:'r',NombreSala:'e'}},
fr:{mira:[{s:'HaySala',op:'si',v:['NombreSala']}]},exp:{'x>f1':'<ReservaSala.HaySala> == true','x>f2':'sino'},
acc:{pide:{entrar:'<ReservaSala.Solicitante> = Me.Case.Creator.Id;'}},accT:{'pide.entrar':'el solicitante es quien abre el caso'},
quien:{pide:'creador',mira:'cargo:Conserje/carga'},
pruebas:[{n:'hay sitio',u:'eva',d:[['pide',{Dia:'2027-02-01',Personas:4}],['mira',{HaySala:true,NombreSala:'B-12'}]],fin:'Sala reservada'},{n:'está todo lleno',u:'leo',d:[['pide',{Dia:'2027-02-01',Personas:9}],['mira',{HaySala:false}]],fin:'Sin sala'}]};
CST.vacaciones={name:'Solicitud de vacaciones',nivel:'Prácticas 1 a 7',maestra:'SolicitudVacaciones',
intro:'Es el **taller de la asignatura**. Un empleado pide vacaciones, el sistema consulta cuántos días le quedan, su jefe decide y Recursos Humanos lo apunta en la nómina.\nAquí ya está la versión final de la práctica 7: «Informar del rechazo» es un **script** que manda un correo.',
bp:`p pool 0 3.3 Solicitud de vacaciones
l1 carril 0 1.1 Empleado
l2 carril 1.1 1.1 Supervisor
l3 carril 2.2 1.1 Administrador de RRHH
s inicio 0 0.05 
reg tarea:usuario 1 0.05 Registrar solicitud
ver tarea:servicio 2 1.15 Verificar días disponibles
apr tarea:usuario 3.1 1.15 Aprobar solicitud
x xor 4.2 1.15 ¿Aprobada?
inf tarea:script 5.4 0.05 Informar del rechazo
nom tarea:usuario 5.4 2.25 Registrar en nómina
f1 fin 6.6 0.05 Rechazada
f2 fin 6.6 2.25 Registrada
s -> reg
reg -> ver
ver -> apr
apr -> x
x *-> inf : No
x -> nom : Sí
inf -> f1
nom -> f2`,
users:[{u:'empleado',n:'Ana (empleada)',jefe:'supervisor'},{u:'empleado2',n:'Iván (empleado)',jefe:'supervisor'},{u:'supervisor',n:'Sara (supervisora)',cargo:'Supervisor'},{u:'asistente',n:'Raúl',cargo:'Asistente de RRHH',carga:1},{u:'asistente2',n:'Nora',cargo:'Asistente de RRHH'}],
ent:{SolicitudVacaciones:{t:'maestra',a:{Empleado:'WFUSER',FechaSolicitud:'fecha',FechaInicio:'fecha',FechaFin:'fecha',DiasSolicitados:'entero',DiasDisponibles:'entero',Aprobado:'si',RazonRechazo:'RazonesRechazo',Comentarios:'texto',CodigoNomina:'texto',FechaAdministrativa:'fecha'}},RazonesRechazo:{t:'param',a:{Razon:'texto'},v:['Días insuficientes','Fecha de mucho trabajo','No hay reemplazo','Evento importante','Otra razón']}},
forms:{reg:{FechaSolicitud:'l',Empleado:'l',FechaInicio:'r',FechaFin:'r',DiasSolicitados:'r'},apr:{Empleado:'l',FechaInicio:'l',FechaFin:'l',DiasSolicitados:'l',DiasDisponibles:'l',Aprobado:'r',RazonRechazo:'e',Comentarios:'e'},nom:{Empleado:'l',FechaInicio:'l',FechaFin:'l',DiasSolicitados:'l',CodigoNomina:'r',FechaAdministrativa:'r'}},
fr:{apr:[{s:'Aprobado',op:'no',v:['RazonRechazo','Comentarios']}]},
exp:{'x>nom':'<SolicitudVacaciones.Aprobado> == true','x>inf':'sino'},
acc:{reg:{entrar:'<SolicitudVacaciones.Empleado> = Me.Case.Creator.Id;\n<SolicitudVacaciones.FechaSolicitud> = DateTime.Today;'}},accT:{'reg.entrar':'empleado y fecha de hoy se rellenan solos'},
quien:{reg:'creador',apr:'jefe',nom:'cargo:Asistente de RRHH/carga'},
serv:{ver:{url:ESB,met:'verifyAvailableVacationDays',mets:ESBM,in:{userName:'Empleado.userName'},out:{verifyAvailableVacationDaysResult:'DiasDisponibles'},run:e=>({verifyAvailableVacationDaysResult:8+(String(e.userName).length*7)%23})}},
mail:{inf:{para:'<SolicitudVacaciones.Empleado.contactEmail>',asunto:'Su solicitud de vacaciones ha sido rechazada',texto:'Estimado/a <SolicitudVacaciones.Empleado.fullName>:\nLamentamos informarle de que su solicitud ha sido rechazada.\nRazón: <SolicitudVacaciones.RazonRechazo.Razon>\n<SolicitudVacaciones.Comentarios>'}},
pruebas:[{n:'aprobada',u:'empleado',d:[['reg',{FechaInicio:'2027-01-11',FechaFin:'2027-01-15',DiasSolicitados:5}],['apr',{Aprobado:true}],['nom',{CodigoNomina:'NOM-2027-001',FechaAdministrativa:'2027-01-04'}]],fin:'Registrada'},{n:'rechazada con correo',u:'empleado',d:[['reg',{FechaInicio:'2027-02-01',FechaFin:'2027-02-12',DiasSolicitados:10}],['apr',{Aprobado:false,RazonRechazo:'No hay reemplazo',Comentarios:'Nadie puede cubrir el puesto'}]],fin:'Rechazada',ve:c=>c.mails.length===1}]};
CST.gastos={name:'Gasto de viaje',nivel:'Reglas y cálculos',maestra:'GastoViaje',
intro:'Un empleado pide que le devuelvan lo que gastó en un viaje. El total se **calcula solo**. Si pasa de 500 €, además del jefe tiene que firmar Dirección.\nTiene dos decisiones seguidas y una **validación**: nadie puede pedir dinero sin adjuntar cuánto gastó.',
bp:`p pool 0 4.4 Gasto de viaje
l1 carril 0 1.1 Empleado
l2 carril 1.1 1.1 Jefe
l3 carril 2.2 1.1 Dirección
l4 carril 3.3 1.1 Contabilidad
s inicio 0 0.05 
reg tarea:usuario 1 0.05 Registrar gastos
jef tarea:usuario 2 1.15 Revisar como jefe
x1 xor 3 1.15 ¿De acuerdo?
x2 xor 4.1 1.15 ¿Más de 500 €?
dir tarea:usuario 5.1 2.25 Autorizar en Dirección
x3 xor 6.1 2.25 ¿Autorizado?
pag tarea:usuario 6.1 3.35 Pagar
u xor 6.1 0.05 
av tarea:script 7.1 0.05 Avisar del rechazo
f1 fin 8.2 0.05 Gasto rechazado
f2 fin 7.2 3.35 Gasto pagado
s -> reg
reg -> jef
jef -> x1
x1 *-> u : No {v}
x1 -> x2 : Sí
x2 -> dir : Sí {v}
x2 *-> pag : No {v}
dir -> x3
x3 -> pag : Sí
x3 *-> u : No {v}
u -> av
av -> f1
pag -> f2`,
users:[{u:'ana',n:'Ana (empleada)',jefe:'juan'},{u:'juan',n:'Juan',cargo:'Jefe de equipo',jefe:'dora'},{u:'dora',n:'Dora',cargo:'Directora'},{u:'cris',n:'Cris',cargo:'Contable'},{u:'pau',n:'Pau',cargo:'Contable',carga:1}],
ent:{GastoViaje:{t:'maestra',a:{Empleado:'WFUSER',Motivo:'texto',Transporte:'moneda',Hotel:'moneda',Dietas:'moneda',Total:'moneda',VistoBueno:'si',Autorizado:'si',Referencia:'texto'}}},
forms:{reg:{Empleado:'l',Motivo:'r',Transporte:'e',Hotel:'e',Dietas:'e'},jef:{Empleado:'l',Motivo:'l',Total:'l',VistoBueno:'r'},dir:{Motivo:'l',Total:'l',Autorizado:'r'},pag:{Empleado:'l',Total:'l',Referencia:'r'}},
exp:{'x1>x2':'<GastoViaje.VistoBueno> == true','x1>u':'sino','x2>dir':'<GastoViaje.Total> > 500','x2>pag':'sino','x3>pag':'<GastoViaje.Autorizado> == true','x3>u':'sino'},
acc:{reg:{entrar:'<GastoViaje.Empleado> = Me.Case.Creator.Id;',salir:'<GastoViaje.Total> = <GastoViaje.Transporte> + <GastoViaje.Hotel> + <GastoViaje.Dietas>;\nif (<GastoViaje.Total> <= 0) {\n  CHelper.ThrowValidationError("Indica al menos un gasto");\n}'}},accT:{'reg.entrar':'el empleado es quien abre el caso','reg.salir':'suma los tres gastos y avisa si el total es cero'},
quien:{reg:'creador',jef:'jefe',dir:'cargo:Directora',pag:'cargo:Contable/carga'},
mail:{av:{para:'<GastoViaje.Empleado.contactEmail>',asunto:'Tu gasto no se ha aprobado',texto:'Hola, <GastoViaje.Empleado.fullName>:\nNo se ha aprobado el gasto «<GastoViaje.Motivo>» de <GastoViaje.Total> €.'}},
pruebas:[{n:'300 €: solo el jefe',u:'ana',d:[['reg',{Motivo:'Feria',Transporte:100,Hotel:150,Dietas:50}],['jef',{VistoBueno:true}],['pag',{Referencia:'T-1'}]],fin:'Gasto pagado'},{n:'500 € justos: tampoco va a Dirección',u:'ana',d:[['reg',{Motivo:'Feria',Transporte:200,Hotel:250,Dietas:50}],['jef',{VistoBueno:true}],['pag',{Referencia:'T-2'}]],fin:'Gasto pagado'},{n:'900 €: Dirección dice que no',u:'ana',d:[['reg',{Motivo:'Congreso',Transporte:400,Hotel:400,Dietas:100}],['jef',{VistoBueno:true}],['dir',{Autorizado:false}]],fin:'Gasto rechazado',ve:c=>c.mails.length===1},{n:'el jefe lo rechaza',u:'ana',d:[['reg',{Motivo:'Cena',Transporte:0,Hotel:0,Dietas:60}],['jef',{VistoBueno:false}]],fin:'Gasto rechazado'}]};
CST.averias={name:'Averías del campus',nivel:'Plazos y tablas de valores',maestra:'AvisoAveria',
intro:'Alguien avisa de una avería. Mantenimiento la revisa y un técnico la arregla. Si el técnico no acaba a tiempo, un **evento temporal** avisa al coordinador **sin interrumpir** el arreglo.\nCada tipo de avería tiene sus horas y su coste por hora en una **tabla de valores**: así se cambian sin tocar el proceso.',
bp:`p pool 0 3.5 Aviso de avería
l1 carril 0 1.1 Quien avisa
l2 carril 1.1 1.2 Coordinador
l3 carril 2.3 1.2 Técnico
s inicio 0 0.05 
avi tarea:usuario 1 0.05 Avisar de la avería
rev tarea:usuario 2 1.15 Revisar aviso
x xor 3 1.15 ¿Es real?
arr tarea:usuario 4.2 2.35 Arreglar
t bordeno:temporal@arr/0.75 48 h
rec tarea:usuario 5.4 1.15 Reclamar al técnico
f3 fin 6.5 1.15 Reclamado
cie tarea:script 6.4 2.35 Avisar de que está arreglado
f1 fin 7.6 2.35 Arreglada
f2 fin 4.2 0.05 Descartada
s -> avi
avi -> rev
rev -> x
x *-> f2 : No {v}
x -> arr : Sí {v}
arr -> cie
cie -> f1
t -> rec {v}
rec -> f3`,
users:[{u:'eva',n:'Eva (alumna)'},{u:'carlos',n:'Carlos',cargo:'Coordinador'},{u:'tomas',n:'Tomás',cargo:'Técnico',jefe:'carlos'},{u:'teo',n:'Teo',cargo:'Técnico',jefe:'carlos'},{u:'tina',n:'Tina',cargo:'Técnico',jefe:'carlos'}],
ent:{AvisoAveria:{t:'maestra',a:{QuienAvisa:'WFUSER',Lugar:'texto',Tipo:'TipoAveria',EsReal:'si',CosteEstimado:'moneda',Solucion:'texto',NotaReclamacion:'texto'}},TipoAveria:{t:'param',a:{Nombre:'texto',Horas:'entero',CosteHora:'moneda'},v:[{Nombre:'Luz',Horas:2,CosteHora:25},{Nombre:'Agua',Horas:4,CosteHora:30},{Nombre:'Ordenadores',Horas:3,CosteHora:28},{Nombre:'Calefacción',Horas:6,CosteHora:35}]}},
forms:{avi:{QuienAvisa:'l',Lugar:'r',Tipo:'r'},rev:{QuienAvisa:'l',Lugar:'l',Tipo:'l',CosteEstimado:'l',EsReal:'r'},arr:{Lugar:'l',Tipo:'l',Solucion:'r'},rec:{Lugar:'l',NotaReclamacion:'r'}},
exp:{'x>arr':'<AvisoAveria.EsReal> == true','x>f2':'sino'},
acc:{avi:{entrar:'<AvisoAveria.QuienAvisa> = Me.Case.Creator.Id;'},rev:{entrar:'<AvisoAveria.CosteEstimado> = <AvisoAveria.Tipo.Horas> * <AvisoAveria.Tipo.CosteHora>;'}},accT:{'avi.entrar':'quien avisa es quien abre el caso','rev.entrar':'coste = horas × coste por hora, leídos de la tabla'},
quien:{avi:'creador',rev:'cargo:Coordinador',arr:'cargo:Técnico/secuencial',rec:'cargo:Coordinador'},
mail:{cie:{para:'<AvisoAveria.QuienAvisa.contactEmail>',asunto:'Avería arreglada',texto:'Hola. La avería de <AvisoAveria.Lugar> ya está arreglada: <AvisoAveria.Solucion>'}},
pruebas:[{n:'arreglo normal',u:'eva',d:[['avi',{Lugar:'Aula 1.2',Tipo:'Luz'}],['rev',{EsReal:true}],['arr',{Solucion:'Cambiado el fusible'}]],fin:'Arreglada',ve:c=>c.d.CosteEstimado===50},{n:'falsa alarma',u:'eva',d:[['avi',{Lugar:'Biblioteca',Tipo:'Agua'}],['rev',{EsReal:false}]],fin:'Descartada'},{n:'pasa el plazo y se reclama',u:'eva',d:[['avi',{Lugar:'Lab 3',Tipo:'Ordenadores'}],['rev',{EsReal:true}],['@t'],['rec',{NotaReclamacion:'¿Cómo va?'}],['arr',{Solucion:'Disco nuevo'}]],fin:'Arreglada'}]};
CST.compra={name:'Solicitud de compra con escalado',nivel:'Jerarquía y bucles',maestra:'SolicitudCompra',
intro:'El jefe puede aprobar, pedir cambios o rechazar. Si aprueba pero **no tiene nivel** para ese importe, la solicitud sube a **su** jefe, y así sucesivamente. Después, Compras elige proveedor y la orden se guarda en el **ERP** con un servicio web.\nEl truco: el mismo rombo repite la tarea con otro responsable, porque «jefe del asignado actual» se vuelve a calcular en cada vuelta.',
bp:`p pool 0 4 Solicitud de compra
l1 carril 0 1.2 Solicitante
l2 carril 1.2 1.5 Jefe
l3 carril 2.7 1.3 Departamento de Compras
s inicio 0 0.1 
sol tarea:usuario 1.1 0.1 Crear solicitud
apr tarea:usuario 2.2 1.3 Autorizar
x xor 3.3 1.3 ¿Decisión?
y xor 4.5 1.3 ¿Le llega el nivel?
cam tarea:usuario 2.2 0.1 Cambiar la solicitud
rec tarea:script 5.3 0.1 Notificar el rechazo
f1 fin 6.5 0.1 Rechazada
cot tarea:usuario 4.5 2.85 Pedir y elegir cotización
ord tarea:servicio 5.7 2.85 Crear orden en el ERP
f2 fin 6.9 2.85 Orden creada
s -> sol
sol -> apr
apr -> x
x -> y : Aprobar
x -> cam : Cambios {v}
x *-> rec : Rechazar {v}
cam -> apr
y -> cot : Sí
y *-> apr : No, sube {abajo,y:2.55}
cot -> ord
ord -> f2
rec -> f1`,
users:[{u:'ana',n:'Ana (solicitante)',jefe:'juan'},{u:'juan',n:'Juan',cargo:'Jefe de equipo',jefe:'dora'},{u:'dora',n:'Dora',cargo:'Jefa de área',jefe:'gala'},{u:'gala',n:'Gala',cargo:'Directora general'},{u:'ciro',n:'Ciro',cargo:'Comprador'}],
ent:{SolicitudCompra:{t:'maestra',a:{Solicitante:'WFUSER',Producto:'texto',Importe:'moneda',Decision:'Decisiones',NivelAprobado:'moneda',Comentario:'texto',Proveedor:'texto',NumeroOrden:'texto'}},Decisiones:{t:'param',a:{Nombre:'texto'},v:['Aprobar','Pedir cambios','Rechazar']}},
forms:{sol:{Solicitante:'l',Producto:'r',Importe:'r'},apr:{Solicitante:'l',Producto:'l',Importe:'l',Decision:'r',Comentario:'e'},cam:{Comentario:'l',Producto:'r',Importe:'r'},cot:{Producto:'l',Importe:'l',Proveedor:'r'}},
exp:{'x>y':'<SolicitudCompra.Decision.Nombre> == "Aprobar"','x>cam':'<SolicitudCompra.Decision.Nombre> == "Pedir cambios"','x>rec':'sino','y>cot':'<SolicitudCompra.NivelAprobado> >= <SolicitudCompra.Importe>','y>apr':'sino'},
acc:{sol:{entrar:'<SolicitudCompra.Solicitante> = Me.Case.Creator.Id;\n<SolicitudCompra.NivelAprobado> = 0;'},apr:{salir:'if (<SolicitudCompra.NivelAprobado> == 0) {\n  <SolicitudCompra.NivelAprobado> = 1000;\n} else {\n  <SolicitudCompra.NivelAprobado> = <SolicitudCompra.NivelAprobado> * 10;\n}'},cam:{salir:'<SolicitudCompra.NivelAprobado> = 0;'}},accT:{'sol.entrar':'solicitante y nivel a cero','apr.salir':'el nivel es 1000 la primera vez y se multiplica por 10 en cada subida','cam.salir':'al cambiar la solicitud, el nivel vuelve a cero'},
quien:{sol:'creador',apr:'jefe',cam:'creador',cot:'cargo:Comprador'},
serv:{ord:{url:ESB,met:'createPurchaseOrder',mets:ESBM,in:{ProductCode:'Producto',TotalCost:'Importe'},out:{PurchaseNumber:'NumeroOrden'},run:e=>({PurchaseNumber:'PO'+(100000+Math.round(e.TotalCost*7)%900000)})}},
mail:{rec:{para:'<SolicitudCompra.Solicitante.contactEmail>',asunto:'Compra rechazada',texto:'Hola, <SolicitudCompra.Solicitante.fullName>. Se ha rechazado la compra de <SolicitudCompra.Producto>. <SolicitudCompra.Comentario>'}},
pruebas:[{n:'800 €: basta el jefe directo',u:'ana',d:[['sol',{Producto:'Monitor',Importe:800}],['apr',{Decision:'Aprobar'}],['cot',{Proveedor:'Tecno'}]],fin:'Orden creada',ve:c=>!!c.d.NumeroOrden&&c.d.NivelAprobado===1000},{n:'5000 €: sube un nivel',u:'ana',d:[['sol',{Producto:'Servidor',Importe:5000}],['apr',{Decision:'Aprobar'}],['apr',{Decision:'Aprobar'}],['cot',{Proveedor:'Tecno'}]],fin:'Orden creada',ve:c=>c.d.NivelAprobado===10000},{n:'piden cambios y luego se rechaza',u:'ana',d:[['sol',{Producto:'Silla',Importe:300}],['apr',{Decision:'Pedir cambios',Comentario:'Más barata'}],['cam',{Producto:'Silla básica',Importe:120}],['apr',{Decision:'Rechazar'}]],fin:'Rechazada'}]};
CST.fauna={name:'Rescate de fauna salvaje',nivel:'Caso práctico completo',maestra:'RescateFauna',
intro:'Es el **caso práctico** publicado en la [web del trabajo](https://ferpotenuclm.github.io/INGENIER-A-DEL-NEGOCIO/). Tiene los tres tipos de nodo: exclusivo, paralelo e **inclusivo**; una tarea manual, una de servicio y dos scripts.\nAquí el subproceso «Tratamiento» está desplegado para que veas todo a la vez.',
bp:`p pool 0 4.6 Rescate de fauna
l1 carril 0 1 Coordinador
l2 carril 1 2.6 Veterinario
l3 carril 3.6 1 Cuidador
s inicio 0 0 Aviso recibido
reg tarea:usuario 1 0 Registrar aviso
val tarea:usuario 1 1.4 Valorar al animal
x xor 2 1.4 ¿Recuperable?
a and 2.9 1.4 
o or 3.7 1.4 ¿Qué necesita?
ope tarea:usuario 4.7 0.95 Operar al animal
mat tarea:servicio 4.7 1.95 Pedir material
o2 or 5.7 1.4 
pre tarea:manual 4.7 3.6 Preparar el recinto
b and 6.5 1.4 
rev tarea:usuario 7.4 1.4 Revisar evolución
y xor 8.4 1.4 ¿Apto?
u xor 3.7 0 
tra tarea:script 4.7 0 Comunicar traslado
f1 fin 5.7 0 En santuario
sol tarea:manual 8.4 3.6 Soltar al animal
com tarea:script 9.4 0 Comunicar la suelta
f2 fin 10.4 0 Animal liberado
s -> reg
reg -> val
val -> x
x -> a : Sí
x *-> u : No {v}
a -> o
a -> pre {v}
o -> ope : Cirugía {v}
o -> mat : Material {v}
o *-> o2 : Reposo
ope -> o2 {h}
mat -> o2 {h}
o2 -> b
pre -> b {h}
b -> rev
rev -> y
y *-> u : No {arriba,y:1.05}
y -> sol : Sí
u -> tra
tra -> f1
sol -> com {h}
com -> f2`,
users:[{u:'coord',n:'Carmen',cargo:'Coordinador'},{u:'vet1',n:'Víctor',cargo:'Veterinario',jefe:'coord',carga:1},{u:'vet2',n:'Vega',cargo:'Veterinario',jefe:'coord'},{u:'cuid',n:'Curro',cargo:'Cuidador',jefe:'vet1'}],
ent:{RescateFauna:{t:'maestra',a:{FechaAviso:'fecha',Especie:'Especies',Lugar:'texto',NombreCiudadano:'texto',CorreoCiudadano:'texto',SePuedeRecuperar:'si',Diagnostico:'texto',NecesitaCirugia:'si',NecesitaMaterial:'si',Material:'texto',Unidades:'entero',PrecioUnidad:'moneda',CosteTotal:'moneda',NumeroPedido:'texto',InformeCirugia:'texto',Evolucion:'texto',AptoSuelta:'si'}},Especies:{t:'param',a:{Nombre:'texto'},v:['Águila real','Erizo','Lince ibérico','Búho','Nutria']}},
forms:{reg:{FechaAviso:'l',Especie:'r',Lugar:'r',NombreCiudadano:'r',CorreoCiudadano:'r'},val:{Especie:'l',Lugar:'l',SePuedeRecuperar:'r',Diagnostico:'r',NecesitaCirugia:'e',NecesitaMaterial:'e',Material:'e',Unidades:'e',PrecioUnidad:'e'},ope:{Especie:'l',Diagnostico:'l',InformeCirugia:'r'},pre:{Especie:'l'},rev:{Especie:'l',Diagnostico:'l',NumeroPedido:'l',CosteTotal:'l',Evolucion:'r',AptoSuelta:'r'},sol:{Especie:'l',Lugar:'l'}},
fr:{val:[{s:'NecesitaMaterial',op:'si',v:['Material','Unidades','PrecioUnidad']}]},
exp:{'x>a':'<RescateFauna.SePuedeRecuperar> == true','x>u':'sino','o>ope':'<RescateFauna.NecesitaCirugia> == true','o>mat':'<RescateFauna.NecesitaMaterial> == true','o>o2':'sino','y>sol':'<RescateFauna.AptoSuelta> == true','y>u':'sino'},
acc:{reg:{entrar:'<RescateFauna.FechaAviso> = DateTime.Today;'},val:{salir:'if (<RescateFauna.NecesitaMaterial> == true) {\n  <RescateFauna.CosteTotal> = <RescateFauna.Unidades> * <RescateFauna.PrecioUnidad>;\n} else {\n  <RescateFauna.CosteTotal> = 0;\n}'}},accT:{'reg.entrar':'la fecha del aviso es hoy','val.salir':'coste = unidades × precio, o cero si no hay material'},
quien:{reg:'creador',val:'cargo:Veterinario/carga',ope:'cargo:Veterinario/carga',pre:'cargo:Cuidador/carga',rev:'cargo:Veterinario/carga',sol:'cargo:Cuidador/carga'},
serv:{mat:{url:ESB,met:'createPurchaseOrder',mets:ESBM,in:{ProductCode:'Material',Units:'Unidades',UnitPrice:'PrecioUnidad',TotalCost:'CosteTotal'},out:{PurchaseNumber:'NumeroPedido'},run:e=>({PurchaseNumber:'PO'+(800000+Math.round(e.TotalCost*437))})}},
mail:{tra:{para:'<RescateFauna.CorreoCiudadano>',asunto:'Traslado del animal a un santuario',texto:'Hola, <RescateFauna.NombreCiudadano>:\nEl animal que encontraste no puede volver a la naturaleza y lo trasladamos a un santuario.\nDiagnóstico: <RescateFauna.Diagnostico>'},com:{para:'<RescateFauna.CorreoCiudadano>',asunto:'Animal liberado',texto:'Hola, <RescateFauna.NombreCiudadano>:\n¡Buenas noticias! El animal que encontraste se ha recuperado y hoy lo hemos soltado.\nEvolución: <RescateFauna.Evolucion>'}},
pruebas:[{n:'águila: cirugía y material, apta',u:'coord',d:[['reg',{Especie:'Águila real',Lugar:'Carretera de Picón',NombreCiudadano:'Lucía',CorreoCiudadano:'lucia@example.com'}],['val',{SePuedeRecuperar:true,Diagnostico:'Ala rota',NecesitaCirugia:true,NecesitaMaterial:true,Material:'Vendas',Unidades:4,PrecioUnidad:7.5}],['ope',{InformeCirugia:'Bien'}],['pre',{}],['rev',{Evolucion:'Vuela con normalidad',AptoSuelta:true}],['sol',{}]],fin:'Animal liberado',ve:c=>c.d.CosteTotal===30&&!!c.d.NumeroPedido},{n:'erizo: solo reposo',u:'coord',d:[['reg',{Especie:'Erizo',Lugar:'Parque',NombreCiudadano:'Pol',CorreoCiudadano:'pol@example.com'}],['val',{SePuedeRecuperar:true,Diagnostico:'Deshidratado',NecesitaCirugia:false,NecesitaMaterial:false}],['pre',{}],['rev',{Evolucion:'Come solo',AptoSuelta:true}],['sol',{}]],fin:'Animal liberado',ve:c=>c.d.CosteTotal===0},{n:'búho: irrecuperable',u:'coord',d:[['reg',{Especie:'Búho',Lugar:'Molino',NombreCiudadano:'Sol',CorreoCiudadano:'sol@example.com'}],['val',{SePuedeRecuperar:false,Diagnostico:'Ceguera',NecesitaCirugia:false,NecesitaMaterial:false}]],fin:'En santuario',ve:c=>c.mails.length===1},{n:'nutria: tratada, pero no apta',u:'coord',d:[['reg',{Especie:'Nutria',Lugar:'Río',NombreCiudadano:'Teo',CorreoCiudadano:'teo@example.com'}],['val',{SePuedeRecuperar:true,Diagnostico:'Pata dañada',NecesitaCirugia:true,NecesitaMaterial:false}],['ope',{InformeCirugia:'Amputación parcial'}],['pre',{}],['rev',{Evolucion:'No nada bien',AptoSuelta:false}]],fin:'En santuario'}]};
CST.master={name:'Admisión a un máster',nivel:'Experto',maestra:'SolicitudAdmision',
intro:'Un candidato presenta su expediente. La oficina lo revisa; si falta algo, tiene **10 días** para completarlo o el caso se archiva. Luego se comprueban **a la vez** el título (servicio web) y el inglés, y la comisión resuelve con una **puntuación calculada**.\nMezcla todo: plazo que interrumpe, bucle, paralelo, servicio, cálculo con tabla de valores y dos correos.',
bp:`p pool 0 4.6 Admisión a máster
l1 carril 0 1.3 Candidato
l2 carril 1.3 1.1 Oficina
l3 carril 2.4 1.1 Idiomas
l4 carril 3.5 1.1 Comisión
s inicio 0 0.15 
cum tarea:usuario 1 0.15 Cumplimentar solicitud
rev tarea:usuario 1.9 1.35 Revisar documentación
x xor 2.9 1.35 ¿Completa?
sub tarea:usuario 2.9 0.05 Completar documentos
t borde:temporal@sub/0.85 10 días
f0 fin 4.3 0.55 Archivada
a and 3.9 1.35 
tit tarea:servicio 5 1.35 Comprobar universidad
ing tarea:usuario 5 2.45 Verificar inglés
b and 6.1 1.35 
res tarea:usuario 7 3.55 Resolver admisión
y xor 8 3.55 ¿Admitido?
si tarea:script 9.1 0.15 Comunicar admisión
no tarea:script 9.1 3.55 Comunicar denegación
f1 fin 10.2 0.15 Admitido
f2 fin 10.2 3.55 No admitido
s -> cum
cum -> rev
rev -> x
x *-> sub : No
x -> a : Sí
sub -> rev {z}
t -> f0 {v}
a -> tit
a -> ing {v}
tit -> b
ing -> b {h}
b -> res {v}
res -> y
y -> si : Sí {v}
y *-> no : No
si -> f1
no -> f2`,
users:[{u:'alba',n:'Alba (candidata)'},{u:'omar',n:'Omar',cargo:'Administrativo'},{u:'olga',n:'Olga',cargo:'Administrativo'},{u:'irene',n:'Irene',cargo:'Responsable de idiomas'},{u:'pepa',n:'Pepa',cargo:'Presidenta de la comisión'}],
ent:{SolicitudAdmision:{t:'maestra',a:{Candidato:'WFUSER',Fecha:'fecha',Universidad:'texto',NotaMedia:'decimal',AniosExperiencia:'entero',Nivel:'NivelIdioma',DocumentacionCompleta:'si',Deficiencias:'texto',UniversidadValida:'si',CertificadoAutentico:'si',InglesValido:'si',Puntuacion:'decimal',Admitido:'si',Motivo:'texto'}},NivelIdioma:{t:'param',a:{Codigo:'texto',Orden:'entero'},v:[{Codigo:'A2',Orden:2},{Codigo:'B1',Orden:3},{Codigo:'B2',Orden:4},{Codigo:'C1',Orden:5}]}},
forms:{cum:{Candidato:'l',Universidad:'r',NotaMedia:'r',AniosExperiencia:'r',Nivel:'r'},rev:{Candidato:'l',Universidad:'l',NotaMedia:'l',DocumentacionCompleta:'r',Deficiencias:'e'},sub:{Deficiencias:'l',Universidad:'r',NotaMedia:'r'},ing:{Nivel:'l',CertificadoAutentico:'r'},res:{Candidato:'l',UniversidadValida:'l',InglesValido:'l',Puntuacion:'l',Admitido:'r',Motivo:'r'}},
fr:{rev:[{s:'DocumentacionCompleta',op:'no',v:['Deficiencias']}]},
exp:{'x>a':'<SolicitudAdmision.DocumentacionCompleta> == true','x>sub':'sino','y>si':'<SolicitudAdmision.Admitido> == true','y>no':'sino'},
acc:{cum:{entrar:'<SolicitudAdmision.Candidato> = Me.Case.Creator.Id;\n<SolicitudAdmision.Fecha> = DateTime.Today;',salir:'if (<SolicitudAdmision.NotaMedia> < 5 || <SolicitudAdmision.NotaMedia> > 10) {\n  CHelper.ThrowValidationError("La nota media debe estar entre 5 y 10");\n}'},ing:{salir:'<SolicitudAdmision.InglesValido> = <SolicitudAdmision.CertificadoAutentico> == true && <SolicitudAdmision.Nivel.Orden> >= 4;'},res:{entrar:'<SolicitudAdmision.Puntuacion> = <SolicitudAdmision.NotaMedia> * 0.7 + Math.min(<SolicitudAdmision.AniosExperiencia>, 5) * 0.4;\nif (<SolicitudAdmision.InglesValido> == true) {\n  <SolicitudAdmision.Puntuacion> = <SolicitudAdmision.Puntuacion> + 1;\n}'}},accT:{'cum.entrar':'candidato y fecha','cum.salir':'avisa si la nota no está entre 5 y 10','ing.salir':'inglés válido: certificado auténtico y nivel B2 o más','res.entrar':'nota × 0,7 + años (máximo 5) × 0,4 + 1 punto si el inglés es válido'},
quien:{cum:'creador',rev:'cargo:Administrativo/carga',sub:'creador',ing:'cargo:Responsable de idiomas',res:'cargo:Presidenta de la comisión'},
serv:{tit:{url:'http://universities.hipolabs.com/search',met:'GET search',mets:['GET search','POST create','DELETE remove'],in:{name:'Universidad'},out:{found:'UniversidadValida'},run:e=>({found:/universi|polit|college|uclm/i.test(e.name)})}},
mail:{si:{para:'<SolicitudAdmision.Candidato.contactEmail>',asunto:'Admisión en el máster',texto:'¡Enhorabuena, <SolicitudAdmision.Candidato.fullName>! Tu puntuación es <SolicitudAdmision.Puntuacion>.'},no:{para:'<SolicitudAdmision.Candidato.contactEmail>',asunto:'Resolución del máster',texto:'Lamentamos comunicarte que no has sido admitido. Motivo: <SolicitudAdmision.Motivo>'}},
pruebas:[{n:'admitida',u:'alba',d:[['cum',{Universidad:'Universidad de Castilla-La Mancha',NotaMedia:8,AniosExperiencia:2,Nivel:'C1'}],['rev',{DocumentacionCompleta:true}],['ing',{CertificadoAutentico:true}],['res',{Admitido:true,Motivo:'Buen expediente'}]],fin:'Admitido',ve:c=>Math.abs(c.d.Puntuacion-7.4)<.01&&c.d.UniversidadValida===true},{n:'falta un papel, lo completa y no entra',u:'alba',d:[['cum',{Universidad:'Academia Pepe',NotaMedia:5.5,AniosExperiencia:0,Nivel:'B1'}],['rev',{DocumentacionCompleta:false,Deficiencias:'Falta el título'}],['sub',{Universidad:'Academia Pepe',NotaMedia:5.5}],['rev',{DocumentacionCompleta:true}],['ing',{CertificadoAutentico:true}],['res',{Admitido:false,Motivo:'Título no válido'}]],fin:'No admitido',ve:c=>c.d.InglesValido===false},{n:'se pasa el plazo',u:'alba',d:[['cum',{Universidad:'Universidad X',NotaMedia:7,AniosExperiencia:1,Nivel:'B2'}],['rev',{DocumentacionCompleta:false,Deficiencias:'Falta el título'}],['@t']],fin:'Archivada'}]};
CST.factura={name:'Pago de facturas',nivel:'Examen práctico sin ayuda',maestra:'PagoFactura',
intro:'Basado en el modelo **Pago de facturas** de los materiales de clase. Llega una factura. Se valida contra la orden de compra; si no cuadra, se devuelve. Si el importe pasa de 1000 €, el jefe del área debe aprobar los productos. Al final, un servicio web la registra en el ERP.\nHazlo entero antes de mirar la solución: es el mejor ensayo del trabajo.',
bp:`p pool 0 4 Pago de facturas
l1 carril 0 1 Recepción
l2 carril 1 1 Financiera
l3 carril 2 1 Jefe de área
l4 carril 3 1 Tesorería
s inicio 0 0 Llega la factura
rec tarea:usuario 1 0 Recibir factura
val tarea:usuario 2 1 Validar factura
x xor 3 1 ¿Cuadra?
y xor 4 1 ¿Más de 1000 €?
apr tarea:usuario 5 2 Aprobar productos
z xor 6 2 ¿Aprobados?
u xor 6 0 
dev tarea:script 7 0 Devolver al proveedor
f1 fin 8 0 Devuelta
erp tarea:servicio 7 3 Registrar en el ERP
f2 fin 8 3 Pagada
s -> rec
rec -> val
val -> x
x *-> u : No {v}
x -> y : Sí
y -> apr : Sí {v}
y *-> erp : No {v}
apr -> z
z -> erp : Sí {v}
z *-> u : No
u -> dev
dev -> f1
erp -> f2`,
users:[{u:'rita',n:'Rita',cargo:'Recepcionista'},{u:'fede',n:'Fede',cargo:'Auxiliar financiero'},{u:'flor',n:'Flor',cargo:'Auxiliar financiero',carga:1},{u:'jon',n:'Jon',cargo:'Jefe de área'}],
ent:{PagoFactura:{t:'maestra',a:{NumeroFactura:'texto',Proveedor:'texto',CorreoProveedor:'texto',FechaRecepcion:'fecha',BaseImponible:'moneda',Iva:'TipoIva',Total:'moneda',Cuadra:'si',Aprobado:'si',MotivoDevolucion:'texto',NumeroERP:'texto'}},TipoIva:{t:'param',a:{Nombre:'texto',Porcentaje:'decimal'},v:[{Nombre:'General 21 %',Porcentaje:21},{Nombre:'Reducido 10 %',Porcentaje:10},{Nombre:'Superreducido 4 %',Porcentaje:4}]}},
forms:{rec:{FechaRecepcion:'l',NumeroFactura:'r',Proveedor:'r',CorreoProveedor:'r',BaseImponible:'r',Iva:'r'},val:{NumeroFactura:'l',Proveedor:'l',Total:'l',Cuadra:'r',MotivoDevolucion:'e'},apr:{Proveedor:'l',Total:'l',Aprobado:'r',MotivoDevolucion:'e'}},
fr:{val:[{s:'Cuadra',op:'no',v:['MotivoDevolucion']}],apr:[{s:'Aprobado',op:'no',v:['MotivoDevolucion']}]},
exp:{'x>y':'<PagoFactura.Cuadra> == true','x>u':'sino','y>apr':'<PagoFactura.Total> > 1000','y>erp':'sino','z>erp':'<PagoFactura.Aprobado> == true','z>u':'sino'},
acc:{rec:{entrar:'<PagoFactura.FechaRecepcion> = DateTime.Today;',salir:'<PagoFactura.Total> = <PagoFactura.BaseImponible> * (1 + <PagoFactura.Iva.Porcentaje> / 100);'}},accT:{'rec.entrar':'fecha de hoy','rec.salir':'total = base × (1 + IVA / 100)'},
quien:{rec:'creador',val:'cargo:Auxiliar financiero/carga',apr:'cargo:Jefe de área'},
serv:{erp:{url:ESB,met:'createERPInvoice',mets:ESBM,in:{invoiceNumber:'NumeroFactura',total:'Total'},out:{erpNumber:'NumeroERP'},run:e=>({erpNumber:'ERP-'+(5000+String(e.invoiceNumber).length*13)})}},
mail:{dev:{para:'<PagoFactura.CorreoProveedor>',asunto:'Factura devuelta',texto:'Devolvemos la factura <PagoFactura.NumeroFactura>. Motivo: <PagoFactura.MotivoDevolucion>'}},
pruebas:[{n:'121 €: directa al ERP',u:'rita',d:[['rec',{NumeroFactura:'F-1',Proveedor:'Papelería',CorreoProveedor:'pap@example.com',BaseImponible:100,Iva:'General 21 %'}],['val',{Cuadra:true}]],fin:'Pagada',ve:c=>Math.abs(c.d.Total-121)<.01&&!!c.d.NumeroERP},{n:'no cuadra',u:'rita',d:[['rec',{NumeroFactura:'F-2',Proveedor:'Papelería',CorreoProveedor:'pap@example.com',BaseImponible:100,Iva:'Reducido 10 %'}],['val',{Cuadra:false,MotivoDevolucion:'No hay orden de compra'}]],fin:'Devuelta',ve:c=>c.mails.length===1},{n:'2420 €: el jefe aprueba',u:'rita',d:[['rec',{NumeroFactura:'F-3',Proveedor:'Muebles',CorreoProveedor:'mue@example.com',BaseImponible:2000,Iva:'General 21 %'}],['val',{Cuadra:true}],['apr',{Aprobado:true}]],fin:'Pagada'},{n:'2420 €: el jefe no aprueba',u:'rita',d:[['rec',{NumeroFactura:'F-4',Proveedor:'Muebles',CorreoProveedor:'mue@example.com',BaseImponible:2000,Iva:'General 21 %'}],['val',{Cuadra:true}],['apr',{Aprobado:false,MotivoDevolucion:'Llegaron rotos'}]],fin:'Devuelta'}]};
page('mini-studio','Mini Studio',el=>{const q=new URLSearchParams(location.hash.split('?')[1]||'');const k=CST[q.get('c')]?q.get('c'):null;
  if(!k){el.append(h('h1','Mini Studio'),T('p.goal','Construye una aplicación con los mismos siete pasos que Bizagi Studio, sin instalar nada. Cada paso se corrige solo y al final entras en el portal a usar lo que has hecho.'),T('p','Elige un caso. Van de menos a más. Tu trabajo se guarda en este navegador.'),
    h('div.cards',Object.entries(CST).filter(([,C])=>!C.libre).map(([k,C],i)=>{const P=(store.d.st||{})[k];const n=P&&P.ok?Object.values(P.ok).filter(Boolean).length:0;return h('a.card',{href:'#/mini-studio?c='+k},h('b',`${i+1}. ${C.name}`),h('span',C.nivel),h('div.bar',h('i',{style:{width:n/7*100+'%'}})),h('span',n?`${n} de 7 pasos superados`:'Sin empezar'))})),
    T('p','¿Primera vez? Haz antes la lección [Tu primera aplicación en diez minutos](#/s-primera). ¿Quieres inventar tu propio proceso? Usa [Crea tu proceso](#/crea-proceso).'));return}
  el.append(h('p.where',h('a',{href:'#/mini-studio'},'← Todos los casos')),h('h1',CST[k].name),T('p.goal',CST[k].nivel),studio(k))},true);
/** Proceso propio: editor + Studio con comprobaciones genéricas */
page('crea-proceso','Crea tu proceso',el=>{el.append(h('h1','Crea tu proceso'),T('p.goal','Dibuja el proceso que quieras, dale datos, formas, reglas y personas, y úsalo en el portal. Sirve para ensayar tu propio caso práctico antes de abrir Bizagi.'));
  const SRC=`p pool 0 2.2 Mi proceso\nl1 carril 0 1.1 Cliente\nl2 carril 1.1 1.1 Empleado\ns inicio 0 0.05\na tarea:usuario 1 0.05 Pedir algo\nb tarea:usuario 2.2 1.15 Revisar\nx xor 3.3 1.15 ¿Vale?\nf fin 4.5 1.15 Aceptado\ng fin 4.5 0.05 Rechazado\ns -> a\na -> b\nb -> x\nx -> f : Sí\nx *-> g : No`;
  store.d.st=store.d.st||{};const host=h('div');const ed=bpEditor({src:SRC,save:'miproceso'});const msg=say('Cuando el dibujo no tenga errores, pulsa el botón.');
  const lleva=()=>{const M=ed.model(),er=bpLint(M).filter(e=>!e.w);if(M.errs.length||er.length)return msg.set('Todavía hay errores en el dibujo. Corrígelos antes de seguir.','bad');const src=ed.text();const lanes=M.lanes.length?M.lanes.map(l=>l.label||'Persona'):['Persona'];const old=store.d.st.libre;CST.libre={name:'Mi proceso',nivel:'Libre',libre:true,maestra:'MiProceso',intro:'Tu propio proceso. Los usuarios salen de los carriles: uno por carril, y el primero es jefe del resto.',bp:src,users:lanes.map((l,i)=>({u:'u'+i,n:['Ana','Beto','Carla','Dani','Elsa','Fran'][i%6]+' ('+l+')',cargo:l,jefe:i?'u0':undefined})),ent:{MiProceso:{t:'maestra',a:{}}},forms:{},exp:{},quien:{},pruebas:[]};if(old)store.d.st.libre=old;host.replaceChildren(h('h2','Tu proceso en el Mini Studio'),studio('libre',{paso:1}));host.scrollIntoView({behavior:'smooth'});msg.set('Listo. Sigue abajo.','ok')};
  el.append(h('h2','1. Dibuja'),ed,h('div.row',btn('Llevar mi proceso al Mini Studio',lleva,'pri')),msg,host)},true);
