#!/usr/bin/env node
// Dump novedades 2026-12-03: doc articulo-49 de articulos_fichadas (induly).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261203';

(async () => {
  const snap = await db.collection('articulos_fichadas').doc('articulo-49-fichaje-industria-farmaceuti').get();
  if (!snap.exists) {
    // buscar por prefijo
    const all = await db.collection('articulos_fichadas').get();
    const cand = all.docs.filter(x => x.id.startsWith('articulo-49'));
    console.log('no existe el id literal; candidatos:', cand.map(x => x.id));
    for (const c of cand) {
      fs.writeFileSync(path.join(OUT, `${c.id}.fields.json`), JSON.stringify(c.data(), null, 1));
      const d = c.data();
      for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'keywords', 'categoria']) {
        if (typeof d[f] === 'string' && d[f].length) fs.writeFileSync(path.join(OUT, `${c.id}.${f}.txt`), d[f]);
      }
      console.log('dumped', c.id, '| words=', (d.content || '').split(/\s+/).length, '| status=', d.status, '| slug=', d.slug || '-');
    }
    process.exit(0);
  }
  const d = snap.data();
  fs.writeFileSync(path.join(OUT, 'articulo-49-fichaje-industria-farmaceuti.fields.json'), JSON.stringify(d, null, 1));
  for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'keywords', 'categoria']) {
    if (typeof d[f] === 'string' && d[f].length) fs.writeFileSync(path.join(OUT, `articulo-49-fichaje-industria-farmaceuti.${f}.txt`), d[f]);
  }
  console.log('dumped | words=', (d.content || '').split(/\s+/).length, '| status=', d.status, '| slug=', d.slug || '-');
  process.exit(0);
})();
