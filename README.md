# Negocio, de 0 a 10

**Abrir la guía: https://ferpotenuclm.github.io/INGENIERIADELNEGOCIO_TEORIA/**

Guía interactiva de la asignatura Ingeniería del Negocio (UCLM): 61 lecciones desde cero, editor de BPMN con revisor y ejecución por tokens, simulador de procesos con colas, 61 generadores de ejercicios y simulador de examen.

Todo es un solo archivo, `index.html`, sin dependencias ni servidor. Se puede abrir con doble clic.

## Publicar

Settings > Pages > Deploy from a branch > `claude/project-thread-xjd0aw` y carpeta `/ (root)`.

## Cambiar algo

`index.html` se genera. Edita `src/` y ejecuta `node build.mjs`.

| Archivo | Qué contiene |
| --- | --- |
| `core.js`, `ui.js`, `style.css` | Utilidades, lecciones, preguntas y aspecto |
| `bpmn.js`, `juegos.js` | Lenguaje de diagramas, dibujo, revisor, ejecución, editor y exportación a BPMN XML |
| `sim.js` | Simulador de procesos y minería |
| `banco.js`, `gen.js` | Banco de preguntas y generadores |
| `t0.js` a `t5.js`, `ejercicios.js`, `nuevos.js` | Lecciones (los diagramas de los nuevos, en `nuevos-datos.js`) |
| `dia.js` | Diagramas de los ejercicios |
| `exam.js` | Inicio, exámenes, tarjetas, chuleta y laboratorios |

Los textos y diagramas están escritos y dibujados de nuevo a partir del material de clase. Las transparencias originales no se incluyen.

## Autoría

Idea, material y dirección: [@ferpotenUCLM](https://github.com/ferpotenUCLM). Desarrollo con [Claude Code](https://claude.com/claude-code).
