#!/usr/bin/env node
// Extraer H2/H3 del contenido ES actualizado de REvamlq + comprobar meta en outline EN.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

(async () => {
  const snap = await db.collection('articulos_cronometras').doc('REvamlqHVcpJ8faA75Bt').get();
  const v = snap.data().content || '';
  for (const line of v.split('\n')) {
    if (/^#{1,3} /.test(line)) console.log('H:', line);
  }
  const snapEn = await db.collection('articulos_cronometras').doc('en-translation-REvamlqHVcpJ8faA75Bt').get();
  const oEn = snapEn.data().outline || '(sin outline)';
  console.log('--- EN outline len=', oEn.length, '| meta hits:', ['Meta', 'Keyword', 'Call to Action', 'Strategy'].filter(x => oEn.includes(x)).join(','));
  console.log(oEn.slice(0, 600));
  process.exit(0);
})();
