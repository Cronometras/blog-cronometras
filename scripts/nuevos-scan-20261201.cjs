#!/usr/bin/env node
// Newscan 2026-12-01: inventario de las 4 colecciones + dump de la tanda 3 de plan_nuevos
// (10 docs en-translation + sus gemelos ES de articulos_cronometras).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261201';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

// 10 siguientes del lote en-translation (orden del plan, tanda 3)
const TANDA = [
  'en-translation-9nEFdBbkqfK316b0WAV9',
  'en-translation-AoN9Cu2gs1fHnpN44YEQ',
  'en-translation-BJukvsv7aY1Tp9PaICoz',
  'en-translation-BrHzAm6GXmAOAJO9rTLJ',
  'en-translation-CGd7cEKNCjJ54OYbVMM5',
  'en-translation-DE8gEIUPo124w7Ve6Hcs',
  'en-translation-DH4wn0RcAqkU0l90O6Af',
  'en-translation-DstbOnAjUANyF185ZIFX',
  'en-translation-ErSfTg1jIK0wbvzuVTNB',
  'en-translation-Eyn063q4RGNVRtCdFjat',
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  // --- newscan: ids + campos cortos de todas las colecciones ---
  const inv = {};
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    inv[c] = snap.docs.map(x => {
      const d = x.data();
      return { id: x.id, topic: d.topic || d.titulo || null, slug: d.slug || null, status: d.status || null, createdAt: d.createdAt || null };
    });
    console.log(c, 'total=' + snap.size);
  }
  fs.writeFileSync(path.join(OUT, 'newscan-inventory.json'), JSON.stringify(inv, null, 1));

  // --- dump de la tanda ---
  for (const id of TANDA) {
    const twin = id.replace(/^en-translation-/, '');
    for (const [tag, docId] of [['EN', id], ['ES', twin]]) {
      const snap = await db.collection('articulos_cronometras').doc(docId).get();
      if (!snap.exists) { console.log('MISSING', tag, docId); continue; }
      const d = snap.data();
      fs.writeFileSync(path.join(OUT, `${docId}.${tag}.fields.json`), JSON.stringify(d, null, 1));
      for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'author', 'keywords', 'categoria']) {
        if (typeof d[f] === 'string' && d[f].length) {
          fs.writeFileSync(path.join(OUT, `${docId}.${tag}.${f}.txt`), d[f]);
        }
      }
      console.log(tag, docId, '| topic=', (d.topic || d.titulo || '').slice(0, 60), '| words=', (d.content ? d.content.split(/\s+/).length : 0), '| slug=', d.slug || '-', '| author=', d.author || '-');
    }
  }
  process.exit(0);
})();
