#!/usr/bin/env node
// Dump 2026-12-02: 4 pares frescos de plan_nuevos (tanda 4) — EN + gemelo ES.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261202';
fs.mkdirSync(OUT, { recursive: true });

const TANDA = [
  'en-translation-Fc7bUofY9o8hcUX7nTEF',
  'en-translation-GviqZgRnI0r0eMjyMQUE',
  'en-translation-H2VVqYmToTVQHH0SrE54',
  'en-translation-IqyQN5aZFBm49MOM2IPZ',
];

(async () => {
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
      console.log(tag, docId, '| topic=', (d.topic || d.titulo || '').slice(0, 70), '| words=', (d.content ? d.content.split(/\s+/).length : 0), '| slug=', d.slug || '-', '| author=', d.author || '-');
    }
  }
  process.exit(0);
})();
