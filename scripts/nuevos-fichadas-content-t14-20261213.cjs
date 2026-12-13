#!/usr/bin/env node
// Barrido (d) focalizado t14: SOLO campo content (lo que se renderiza) en articulos_fichadas.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
fs.mkdirSync(OUT, { recursive: true });

const PATS = [
  /certificad/gi, /irrefutable/gi, /inquebrantable/gi, /inalterable/gi,
  /garantiza/gi, /garantizad/gi, /única forma de garantizar/gi,
  /cada fichaje crea/gi, /inspección de 2025/gi, /2025/gi,
  /auditoría de tiempos/gi, /Auditor/gi,
  /no repudio/gi, /cadena de custodia/gi, /demostrar matemáticamente/gi,
  /huella digital/gi, /SHA-?256/gi,
];

(async () => {
  const snap = await db.collection('articulos_fichadas').get();
  const report = [];
  for (const doc of snap.docs) {
    const d = doc.data();
    const v = d.content;
    if (typeof v !== 'string' || !v.length) continue;
    for (const p of PATS) {
      p.lastIndex = 0;
      let m;
      while ((m = p.exec(v)) !== null) {
        const ctx = v.slice(Math.max(0, m.index - 110), m.index + m[0].length + 110).replace(/\s+/g, ' ');
        report.push({ id: doc.id, pat: p.source, hit: m[0], idx: m.index, ctx });
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'fichadas-content-sweep-t14.json'), JSON.stringify(report, null, 1));
  console.log('HITS total:', report.length);
  for (const r of report) console.log(`\n${r.id} «${r.hit}» @${r.idx}\n  …${r.ctx}…`);
  process.exit(0);
})();
