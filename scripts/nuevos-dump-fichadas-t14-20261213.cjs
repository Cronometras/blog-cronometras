#!/usr/bin/env node
// Inspección t14: docs afectados por el barrido (d) en articulos_fichadas —
// campos completos + comprobación de espejos EN y de render de outline.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
fs.mkdirSync(OUT, { recursive: true });

const IDS = ['8aaF68lBVVn7zAfbqxD8','F92wuBx076EVPYxjwyz2','FDCON677a6tjgMRM9GLY','GnRoQdDfHp9BdmmP4RI3','IDXrFVlWXTviuARDCV5x','QFZFtWOlxhT8Qxk38Y3X','dWLqfflFgQH4wDIF0r0M','dgfiAyxvojIwwfAMmCSU','dxsnFlfwVVgtM0PHZ0s1','hbFV9bfVFNJZQKD7msvz','rHrZxQT3a2TWZ3AQNdio','xLYP3QptKargHpjJKrg0'];

(async () => {
  const snap = await db.collection('articulos_fichadas').get();
  const byId = new Map(snap.docs.map(x => [x.id, x]));
  for (const id of IDS) {
    const doc = byId.get(id);
    if (!doc) { console.log('MISSING', id); continue; }
    const d = doc.data();
    fs.writeFileSync(path.join(OUT, `fichadas-${id}.json`), JSON.stringify(d, null, 1));
    console.log(id, '| slug=', d.slug || '-', '| title=', (d.titulo || d.title || '').slice(0, 60), '| campos=', Object.keys(d).join(','), '| words=', (d.content ? d.content.split(/\s+/).length : 0));
    // ¿espejo EN?
    const enId = 'en-translation-' + id;
    console.log('   EN mirror?', byId.has(enId) ? 'SÍ ' + enId : 'no');
  }
  // ¿existen docs en-translation en esta colección?
  const ens = snap.docs.filter(x => x.id.startsWith('en-translation'));
  console.log('docs en-translation en articulos_fichadas:', ens.length);
  process.exit(0);
})();
