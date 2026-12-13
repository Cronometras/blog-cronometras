#!/usr/bin/env node
// Extrae ventanas exactas alrededor de los puntos a corregir (t14) para construir old/new.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
fs.mkdirSync(OUT, { recursive: true });

// [id, idx_central, radio]
const TARGETS = [
  ['424cwFG1ZHIixoZb3KWG', 7809, 420],   // huella por registro
  ['424cwFG1ZHIixoZb3KWG', 8267, 300],   // demostrar matemáticamente
  ['424cwFG1ZHIixoZb3KWG', 8504, 500],   // TSA sello de tiempo tercera parte
  ['tFdzSYTkyMfTh5HcXFEs', 8674, 400],   // FAQ sellado por registro
  ['PG5bZIKkFGWWptzfyL9W', 7378, 350],   // integridad de cada fichaje
  ['ZPVGqSTKDjNXLIOpcIuK', 5603, 400],   // registro certificado + LISOS
  ['QFZFtWOlxhT8Qxk38Y3X', 4635, 400],   // cadena de custodia demostrar
  ['u7dmCwZC1MrTDaWYrxj5', 4418, 320],   // demostrar matemáticamente
  ['FDCON677a6tjgMRM9GLY', 4838, 420],   // única forma de garantizar el no repudio
  ['5e4BRLJr72Oqf7XWjKXu', 7720, 260],   // inquebrantable
  ['jGIZJveak86R8DpIfBEj', 17360, 300],  // inquebrantable
  ['rHrZxQT3a2TWZ3AQNdio', 6932, 700],   // TSA + hash por registro (contexto)
];

(async () => {
  const ids = [...new Set(TARGETS.map(t => t[0]))];
  const snaps = {};
  for (const id of ids) {
    const doc = await db.collection('articulos_fichadas').doc(id).get();
    if (!doc.exists) { console.log('MISSING', id); continue; }
    snaps[id] = doc.data();
    fs.writeFileSync(path.join(OUT, `fichadas-${id}.json`), JSON.stringify(doc.data(), null, 1));
  }
  for (const [id, idx, radio] of TARGETS) {
    const d = snaps[id];
    if (!d) continue;
    const v = d.content || '';
    const w = v.slice(Math.max(0, idx - radio), idx + radio);
    console.log(`\n===== ${id} @${idx} (radio ${radio}) =====`);
    console.log(JSON.stringify(w));
  }
  process.exit(0);
})();
