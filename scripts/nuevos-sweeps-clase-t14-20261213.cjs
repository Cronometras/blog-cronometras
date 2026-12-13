#!/usr/bin/env node
// Barridos de clase tanda 14 (2026-12-13):
//  (d) vocabulario «cadena de custodia» / «no repudio» en articulos_fichadas
//  (e) «hash» / «blockchain» / «por evento» en articulos_cronometras + articulos_blog_muestreo
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
fs.mkdirSync(OUT, { recursive: true });

const TASKS = [
  { coll: 'articulos_fichadas', pats: [/cadena de custodia/gi, /no repudio/gi, /no-repudio/gi] },
  { coll: 'articulos_cronometras', pats: [/blockchain/gi, /cadena de bloques/gi, /hash/gi, /por evento/gi] },
  { coll: 'articulos_blog_muestreo', pats: [/blockchain/gi, /cadena de bloques/gi, /hash/gi, /por evento/gi] },
];

(async () => {
  const report = [];
  for (const t of TASKS) {
    const snap = await db.collection(t.coll).get();
    for (const doc of snap.docs) {
      const d = doc.data();
      for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title']) {
        const v = d[f];
        if (typeof v !== 'string' || !v.length) continue;
        for (const p of t.pats) {
          p.lastIndex = 0;
          let m;
          while ((m = p.exec(v)) !== null) {
            const ctx = v.slice(Math.max(0, m.index - 90), m.index + m[0].length + 90).replace(/\s+/g, ' ');
            report.push({ coll: t.coll, id: doc.id, field: f, pat: p.source, hit: m[0], ctx });
          }
        }
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'class-sweeps-t14.json'), JSON.stringify(report, null, 1));
  console.log('HITS total:', report.length);
  for (const r of report) console.log(`[${r.coll}] ${r.id} .${r.field} «${r.hit}» …${r.ctx}…`);
  process.exit(0);
})();
