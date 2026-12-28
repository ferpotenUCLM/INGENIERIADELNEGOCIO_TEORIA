// Une src/ en un único index.html sin dependencias externas. Uso: node build.mjs
import {readFileSync as r,writeFileSync as w,existsSync as x} from 'node:fs';
const f=(n,p)=>`@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${r(`src/fonts/${p}.woff2`).toString('base64')}) format("woff2");font-weight:200 800;font-display:swap}`;
export const files=['core','gl','py','bpmn','dia','juegos','banco','gen','nuevos-datos','ui','sim','t0','t1','t2','t3','t4','caza-datos','caza-casos','caza','t5','ejercicios','nuevos','studio','casos','tm','ts','tp','tl','mamma','cel','tc','tg','tpat','tint','bancox','exam','cartas'];
const js=files.map(n=>r(`src/${n}.js`,'utf8').replace(/^'use strict';\n/,'')).join('\n');
if(/<\/script/i.test(js))throw Error('cierre de script dentro del código');
w('index.html',`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Negocio, de 0 a 10</title><meta name="description" content="Guía interactiva de Ingeniería del Negocio: lecciones, juegos, editor y simulador de BPMN, y exámenes con corrección automática.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230a6172'/%3E%3Cpath d='M16 5l11 11-11 11L5 16z' fill='%23ffe765'/%3E%3Cpath d='M11 11l10 10M21 11L11 21' stroke='%230a6172' stroke-width='3'/%3E%3C/svg%3E">
<style>${f('Bricolage','display')}${f('Atkinson','body')}${f('JB','mono')}
${r('src/style.css','utf8')}</style></head><body><noscript>Esta guía necesita JavaScript.</noscript>
<script>'use strict';
${js}
start();
</script></body></html>`);
console.log('index.html',(r('index.html').length/1024).toFixed(0)+' KB');
