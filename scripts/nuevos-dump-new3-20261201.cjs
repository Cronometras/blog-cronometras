#!/usr/bin/env node
// Dump de los 3 artículos nuevos del cron editorial (2026-12-01 08:17 UTC).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261201';
const DOCS = [
  ['articulos_blog_muestreo', '3OgWcGuFJOJ3wLygJyCa', 'NEW-ws-piloto'],
  ['articulos_fichadas', 'zaOxY0B7hR8JhYiPhV4r', 'NEW-ind-perdidas'],
  ['articulos_asetemyt', 'tq63YAsYbRItW5ODXdKY', 'NEW-aset-metodos'],
];

(async () => {
  for (const [coll, id, name] of DOCS) {
    const snap = await db.collection(coll).doc(id).get();
    if (!snap.exists) { console.log('MISSING', coll, id); continue; }
    const d = snap.data();
    fs.writeFileSync(path.join(OUT, `${name}.fields.json`), JSON.stringify(d, null, 1));
    for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'author', 'keywords', 'categoria', 'slug']) {
      if (typeof d[f] === 'string' && d[f].length) {
        fs.writeFileSync(path.join(OUT, `${name}.${f}.txt`), d[f]);
      }
    }
    console.log(coll, id, '| fields=', Object.keys(d).join(','), '| words=', (d.content ? d.content.split(/\s+/).length : 0));
  }
  process.exit(0);
})();
