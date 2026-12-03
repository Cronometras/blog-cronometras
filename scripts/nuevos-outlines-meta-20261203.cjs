#!/usr/bin/env node
// Ver outlines de SqEE y VK9K para limpiar el meta 'CTA (Call to Action)'.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
(async () => {
  for (const doc of ['SqEEUp8uCyzraeGQ3R5C', 'VK9KQejQ1vCxgnSlnlg0']) {
    const snap = await db.collection('articulos_cronometras').doc(doc).get();
    const o = snap.data().outline || '(sin outline)';
    console.log('#####', doc, '| len=', o.length);
    console.log(o);
    console.log();
  }
  process.exit(0);
})();
