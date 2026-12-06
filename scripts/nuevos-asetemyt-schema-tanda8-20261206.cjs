#!/usr/bin/env node
// Inspeccionar esquema de 2 docs publicados de articulos_asetemyt
// y comprobar si existe doc para consultoria-estrategica.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

(async () => {
  const snap = await db.collection('articulos_asetemyt').get();
  console.log('total docs articulos_asetemyt:', snap.size);
  let shown = 0;
  for (const d of snap.docs) {
    const data = d.data();
    const t = (data.topic || data.title || '') + ' ' + (data.slug || '');
    if (/consultoria-estrategica|consultor[ií]a estrat[eé]gica/i.test(t)) {
      console.log('FOUND consultoria doc:', d.id, JSON.stringify(Object.keys(data)));
    }
  }
  // esquema de un doc reciente (el de metodos-y-tiempos o el ultimo)
  const arr = snap.docs.map(x => ({ id: x.id, data: x.data() }));
  arr.sort((a, b) => ((b.data.publishedAt || b.data.createdAt || '') > (a.data.publishedAt || a.data.createdAt || '') ? 1 : -1));
  for (const x of arr.slice(0, 2)) {
    console.log('--- sample doc', x.id);
    for (const [k, v] of Object.entries(x.data)) {
      const s = typeof v === 'string' ? v.slice(0, 80) : JSON.stringify(v).slice(0, 120);
      console.log('   ', k, ':', s);
    }
  }
  process.exit(0);
})();
