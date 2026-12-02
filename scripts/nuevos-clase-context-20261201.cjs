#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const TARGETS = [
  ['articulos_cronometras', 'Fc7bUofY9o8hcUX7nTEF', ['eliminando la subjetividad']],
  ['articulos_cronometras', 'PfLHAe64zjRNn7MYIjKS', ['eliminating subjectivity']],
  ['articulos_cronometras', 'VK9KQejQ1vCxgnSlnlg0', ['eliminando la subjetividad']],
  ['articulos_cronometras', 'en-translation-pr4DWm3hAAIV52C8PFIi', ['profitability in real time']],
  ['articulos_cronometras', 'es-8e755e8e4d0ce262', ['eliminando la subjetividad']],
  ['articulos_cronometras', 'pr4DWm3hAAIV52C8PFIi', ['rentabilidad en tiempo real']],
  ['articulos_blog_muestreo', 'KEvajoXbLu5AJpfM0ynu', ['ISO 9001:2025']],
  ['articulos_fichadas', 'Cbpik2GXviOwzLZI074z', ['eliminando la subjetividad']],
  ['articulos_fichadas', 'NjrQdbOZrE5N71XbkwWm', ['rentabilidad en tiempo real']],
  ['articulos_fichadas', 'NjrQdbOZrE5N71XbkwWm', ['rentabilidad en tiempo real']],
];
// NB: el id real de fichadas puede ser NJrQdbOZrE5N71XbkwWm — probar ambos
const FIXID = { 'NjrQdbOZrE5N71XbkwWm': 'NjrQdbOZrE5N71XbkwWm' };

(async () => {
  for (const [coll, id, pats] of TARGETS) {
    let snap = await db.collection(coll).doc(id).get();
    if (!snap.exists && id === 'NjrQdbOZrE5N71XbkwWm') {
      snap = await db.collection(coll).doc('NJrQdbOZrE5N71XbkwWm').get();
    }
    if (!snap.exists) { console.log('MISSING', coll, id); continue; }
    const d = snap.data();
    for (const [field, val] of Object.entries(d)) {
      if (typeof val !== 'string') continue;
      for (const p of pats) {
        const i = val.indexOf(p);
        if (i < 0) continue;
        const a = Math.max(0, i - 260), b = Math.min(val.length, i + p.length + 260);
        console.log('=====', coll, snap.id, field, '|', p);
        console.log(JSON.stringify(val.slice(a, b)));
      }
    }
  }
  process.exit(0);
})();
