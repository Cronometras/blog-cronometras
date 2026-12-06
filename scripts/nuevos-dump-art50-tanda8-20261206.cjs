#!/usr/bin/env node
// Dump del doc nuevo articulo-50 (articulos_cronometras) para la tanda 8.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261206';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const all = await db.collection('articulos_cronometras').get();
  const cand = all.docs.filter(x => x.id.startsWith('articulo-50'));
  console.log('candidatos articulo-50:', cand.map(x => x.id));
  for (const snap of cand) {
    const d = snap.data();
    fs.writeFileSync(path.join(OUT, `${snap.id}.ES.fields.json`), JSON.stringify(d, null, 1));
    for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'author', 'keywords', 'categoria']) {
      if (typeof d[f] === 'string' && d[f].length) {
        fs.writeFileSync(path.join(OUT, `${snap.id}.ES.${f}.txt`), d[f]);
      }
    }
    console.log(snap.id, '| topic=', (d.topic || '').slice(0, 80), '| words=', (d.content ? d.content.split(/\s+/).length : 0), '| slug=', d.slug || '-', '| status=', d.status || '-');
  }
  process.exit(0);
})();
