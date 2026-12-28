# Negocio, de 0 a 10

**Abrir la guía: https://ferpotenuclm.github.io/INGENIERIADELNEGOCIO_TEORIA/**

Guía interactiva de la asignatura Ingeniería del Negocio (UCLM): 151 lecciones desde cero y 118 generadores de ejercicios.

- **Teoría**: los cinco temas, con ejercicios de clase resueltos y dos casos completos de principio a fin.
- **Errores en BPMN**: entrenador para encontrar fallos, antipatrones, casos límite y qué se puede y qué no se puede dibujar.
- **Bizagi**: curso de Modeler y de Studio desde cero, con un Mini Studio, y las prácticas 1 a 7 paso a paso.
- **Celonis**: mini explorador de procesos, PQL, conformidad, el examen de la pizzería y cuatro exámenes nuevos.
- **Lecturas**: resumen propio de las básicas y las complementarias.
- **Examinarse**: simulador con reloj y nota, tarjetas y chuleta.

La web del trabajo de la asignatura está aparte: https://ferpotenuclm.github.io/INGENIER-A-DEL-NEGOCIO/

Todo es un solo archivo, `index.html`, sin dependencias ni servidor. Se puede abrir con doble clic.

## Publicar

Settings > Pages > Deploy from a branch > `claude/project-thread-xjd0aw` y carpeta `/ (root)`.

## Cambiar algo

`index.html` se genera. Edita `src/` y ejecuta `node build.mjs` o `python build.py`.

| Archivo | Qué contiene |
| --- | --- |
| `core.js`, `ui.js`, `style.css` | Utilidades, lecciones, preguntas y aspecto |
| `bpmn.js`, `juegos.js` | Lenguaje de diagramas, dibujo, revisor, ejecución, editor y exportación a BPMN XML |
| `sim.js` | Simulador de procesos y minería |
| `banco.js`, `bancox.js`, `gen.js`, `tg.js` | Banco de preguntas y generadores |
| `t0.js` a `t5.js`, `ejercicios.js`, `nuevos.js` | Lecciones (los diagramas de los nuevos, en `nuevos-datos.js`) |
| `caza.js`, `caza-datos.js`, `caza-casos.js` | Entrenador de errores en BPMN |
| `tm.js`, `ts.js`, `studio.js`, `casos.js` | Cursos de Bizagi Modeler y Studio, y Mini Studio |
| `tp.js`, `tl.js` | Prácticas y lecturas |
| `tc.js`, `cel.js`, `mamma.js` | Curso de Celonis, explorador y registro de la pizzería |
| `tpat.js`, `tint.js` | Patrones, coreografías, cuadro de mando y casos completos |
| `dia.js` | Diagramas de los ejercicios |
| `exam.js`, `cartas.js` | Inicio, exámenes, tarjetas, chuleta y laboratorios |

Los textos y diagramas están escritos y dibujados de nuevo a partir del material de clase. Las transparencias originales no se incluyen.

## Autoría

Idea, material y dirección: [@ferpotenUCLM](https://github.com/ferpotenUCLM). Desarrollo con [Claude Code](https://claude.com/claude-code).
