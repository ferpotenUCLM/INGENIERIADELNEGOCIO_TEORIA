'use strict';
// ───────── Tema 0: base para empezar ─────────
const PIZZA0=`p pool 0 1.6 Vender una pizza
s inicio 0 0.3 Llega un cliente
a tarea 1.1 0.3 Tomar nota
b tarea 2.3 0.3 Hornear
c tarea 3.5 0.3 Cobrar
f fin 4.6 0.3 Pizza vendida
s -> a
a -> b
b -> c
c -> f`;
lesson('mapa','T0','La asignatura en diez minutos','Una sola pizzería basta para entender de qué va cada tema. Empieza aquí aunque no recuerdes nada.',b=>{
 b.easy('Para empezar desde cero','Un ingeniero de caminos dibuja un puente antes de construirlo. Un **ingeniero del negocio** dibuja una empresa antes de cambiarla.\nDibuja qué persigue, cómo trabaja, qué datos usa y qué programas la apoyan. Con esos dibujos se entiende, se mejora y se automatiza.')
 .p('Imagina que tienes una pizzería. Cada tema de la asignatura responde a una pregunta sobre ella. Pulsa para recorrerlas.')
 .sim('Una pizzería, cinco temas','La misma empresa vista por cada tema',explorer([
  ['Tema 1 · ¿Qué es?','La pizzería es un **sistema**: personas, hornos y programas que trabajan juntos y se relacionan con clientes y proveedores.\nPara entenderla se hacen **modelos**: sus metas («ser la más rápida del barrio»), sus procesos, sus reglas y su organización.\n**Palabras clave**: sistema socio-técnico, modelo, metamodelo, MDA, ArchiMate, BMM.'],
  ['Tema 2 · ¿Qué dicen los datos?','Cada venta es un dato. Juntas responden a preguntas: ¿qué pizza se vende más los viernes?, ¿en qué barrio?\n**Palabras clave**: cubo, esquema en estrella, almacén de datos, ETL, OLAP, minería de datos.'],
  ['Tema 3 · ¿Cómo trabaja?','Vender una pizza es un **proceso de negocio**: unos pasos en orden que dan algo de valor a un cliente. Gestionar bien esos procesos se llama **BPM**.\n**Palabras clave**: ciclo de vida, BPMS, roles, orquestación, madurez.'],
  ['Tema 4 · ¿Cómo se dibuja?',()=>[h('p','BPMN es el lenguaje para dibujar procesos. Tiene reglas, como la gramática. Es el tema más práctico.'),bpView(PIZZA0),T('p','**Palabras clave**: evento, actividad, nodo, flujo de secuencia, flujo de mensaje, contenedor.')]],
  ['Tema 5 · ¿Quién lo ejecuta?','Un programa, el **BPMS**, puede leer el dibujo y dirigir el trabajo. Antes se puede **simular**: ¿qué pasa si contrato a otro cocinero? Y después se puede aprender de lo ocurrido con **minería de procesos**.\n**Palabras clave**: motor, ejecutable, simulación, log de eventos, conformidad.']]))
 .h('Tu primer proceso')
 .p('Este dibujo es un modelo. El círculo fino es el inicio, las cajas son actividades y el círculo grueso es el final. La bolita se llama **token** y marca por dónde va el trabajo.')
 .sim('Mueve el token','Pulsa la pieza resaltada, o deja que avance sola',bpPlay(PIZZA0))
 .h('Plan de estudio')
 .p('- **Si tienes un día**: lecciones del tema 4 enteras, el test de cada tema y la chuleta.\n- **Si tienes una semana**: un tema al día en orden, el sexto día los ejercicios de clase y el séptimo, exámenes.\n- **Cada sesión**: una lección, sus preguntas y diez tarjetas de repaso.\n- **Regla de oro**: no pases de lección hasta que saques tres preguntas seguidas bien.')
 .note('De dónde sale todo esto','La guía sigue las transparencias de la carpeta de la asignatura y sus dos hojas de ejercicios. Lo que añade la guía (ejemplos, juegos, trucos) está hecho para entenderlas mejor. En la carpeta no hay exámenes de otros años, así que los exámenes de práctica imitan las hojas de ejercicios, no un examen real.');
});
lesson('vocabulario','T0','Las veinte palabras que necesitas','Si entiendes estas palabras, entiendes las transparencias.',b=>{
 const V=[['Proceso de negocio','Pasos en orden que producen algo de valor para un cliente'],['Modelo','Representación simplificada de algo, hecha para un fin'],['Instancia','Una ejecución concreta: el pedido de hoy a las 21:14'],['Rol','Papel que alguien desempeña: cocinero, repartidor'],['Evento','Algo que ocurre: llega un pedido, pasa una hora'],['Actividad','Trabajo que se hace: hornear, cobrar'],['Nodo (gateway)','Punto donde el camino se divide o se une'],['Notación','Conjunto de símbolos con reglas para dibujar'],['Estándar','Norma acordada que todos usan igual'],['OMG','Organización que publica UML, BPMN, BMM, SBVR, DMN…'],['BPM','Gestión de procesos de negocio'],['BPMN','Notación para dibujar procesos'],['BPMS','Programa que ejecuta y controla procesos a partir de modelos'],['Workflow','Flujo de trabajo automatizado'],['ERP','Programa que integra las áreas de una empresa: compras, ventas, nóminas'],['CRM','Programa para gestionar la relación con los clientes'],['SOA','Arquitectura que ofrece funciones como servicios reutilizables'],['Stakeholder','Persona interesada o afectada por el sistema'],['Log','Registro de lo que ha ido ocurriendo'],['Legado (legacy)','Sistema antiguo que sigue en uso']];
 b.easy('Para empezar desde cero','No hace falta memorizarlas de golpe. Juega dos o tres rondas y vuelve mañana.').sim('Une cada palabra con su significado','Seis parejas al azar en cada ronda',matchGame(V))
 .h('Tres parejas que se confunden').table(['Se confunden','Diferencia'],[['**Modelo de negocio** y **modelo de empresa**','En gestión, «modelo de negocio» es la forma de ganar dinero (CANVAS). En esta asignatura, *business model* es una representación de la empresa: sus metas, procesos, reglas…'],['**BPM** y **BPMN** y **BPMS**','BPM es la disciplina, BPMN el lenguaje para dibujar y BPMS el programa que ejecuta.'],['**Modelo** e **instancia**','El modelo es la receta. La instancia es la pizza de hoy.']])
 .p('Consulta la lista completa cuando quieras:').table(['Palabra','Significado'],V.map(([a,c])=>['**'+a+'**',c]))
 .quiz([{q:'Dibujas en BPMN cómo se vende una pizza. ¿Qué has hecho?',o:['Un modelo','Una instancia','Un BPMS'],a:0,w:'Es una representación. La instancia sería un pedido concreto.'},{q:'¿Qué ejecuta el proceso a partir del modelo?',o:['Un BPMS','BPMN','La OMG'],a:0,w:'La S es de *system* o *suite*.'}]);
});
