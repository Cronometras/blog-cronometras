#!/usr/bin/env node
// Post-apply scan tanda 8: lista negra del gate + marcadores de fabricacion
// sobre los 14 docs tocados de articulos_cronometras y los 3 ficheros.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const IDS = [
  'pr4DWm3hAAIV52C8PFIi', 'en-translation-pr4DWm3hAAIV52C8PFIi',
  'qvXJLXr0itc3UjBjFanB', 'en-translation-qvXJLXr0itc3UjBjFanB',
  'sHGxzNhDR1dgJt5w0oDr', 'en-translation-sHGxzNhDR1dgJt5w0oDr',
  'uj1j08QUdB20hEv4y38b', 'en-translation-uj1j08QUdB20hEv4y38b',
  'x7BYen963Eirnxld4diC', 'en-translation-x7BYen963Eirnxld4diC',
  'xgJc7Tq6OupsMvT34Y7X', 'en-translation-xgJc7Tq6OupsMvT34Y7X',
  'z6pzvt4LZhotOeygYsIG', 'en-translation-z6pzvt4LZhotOeygYsIG',
];
const FILES = [
  '/home/ubuntu/projects/prodcont-astro/src/content/podcasts/tiempos-de-maquina-y-trabajo-manual.md',
  '/home/ubuntu/projects/prodcont-astro/src/content/podcasts/diagramas-hombre-maquina.md',
  '/home/ubuntu/projects/prodcont-astro/src/content/posts/diagrama-de-flujo-de-proceso-guia-practica.md',
];

// lista negra (marcas QA/meta) — falsos positivos conocidos se revisan a mano
const BLACK = [
  'VERIFICACIÓN EJECUTADA', 'verificad', 'verificado con curl', 'HTTP 200', 'Cross-selling',
  'Frontmatter', 'Sobre el autor', 'fundador de ProdCont', 'Miguel Cano', 'anonimizad',
  '19 checks', 'Meta Título', 'Research Data', 'Fuentes y verificación', 'Cálculo verificado',
  'OIT v4', 'OLTA', 'MODAPS', 'Cronometras Team', '[Asumido por la IA]',
  'Caso anonimizado', 'caso anonimizado', 'Informe Técnico Confidencial', '✅', '❌',
];
// terminos que solo deben revisarse (posibles falsos positivos)
const SOFT = ['trampa', 'http', 'curl'];

async function scanText(label, text) {
  const hits = [];
  for (const t of BLACK) {
    let idx = text.indexOf(t);
    while (idx >= 0) {
      hits.push([label, t, text.slice(Math.max(0, idx - 40), idx + t.length + 40).replace(/\n/g, ' ')]);
      idx = text.indexOf(t, idx + 1);
    }
  }
  return hits;
}

(async () => {
  let all = [];
  for (const id of IDS) {
    const snap = await db.collection('articulos_cronometras').doc(id).get();
    if (!snap.exists) { console.log('MISSING', id); continue; }
    const d = snap.data();
    for (const f of ['content', 'outline', 'description', 'topic', 'categoria', 'keywords', 'author']) {
      if (typeof d[f] === 'string' && d[f].length) {
        all = all.concat(await scanText(`${id}.${f}`, d[f]));
      }
    }
  }
  for (const f of FILES) {
    const text = fs.readFileSync(f, 'utf8');
    all = all.concat(await scanText(f.split('/').pop(), text));
  }
  console.log('BLACKLIST hits:', all.length);
  for (const h of all) console.log('  HIT', h[0], '|', h[1], '|', h[2]);

  // soft scan para revision manual
  let soft = [];
  for (const id of IDS) {
    const snap = await db.collection('articulos_cronometras').doc(id).get();
    const d = snap.data();
    for (const f of ['content', 'outline', 'description']) {
      if (typeof d[f] === 'string') soft = soft.concat(await scanText(`${id}.${f}`, d[f]));
    }
  }
  process.exit(0);
})();
