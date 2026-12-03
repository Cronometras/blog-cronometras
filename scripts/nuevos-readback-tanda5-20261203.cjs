#!/usr/bin/env node
// Read-back positivo de los 6 casos de 'old substring de new' (tanda 5).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const CHECKS = [
  ['articulos_cronometras', 'VtgXCcGH6hthmS6a5XkQ', 'no corresponde a una implantación real.'],
  ['articulos_cronometras', 'en-translation-VtgXCcGH6hthmS6a5XkQ', 'does not correspond to a real implementation.'],
  ['articulos_cronometras', 'ZWH0wN3iInG5G8P2pmQK', 'no reproducen las tablas oficiales de la OIT'],
  ['articulos_cronometras', 'ZWH0wN3iInG5G8P2pmQK', 'el equipo de [ProdCont](https://prodcont.com/) puede ayudarle'],
  ['articulos_cronometras', 'en-translation-ZWH0wN3iInG5G8P2pmQK', 'do not reproduce the official OIT tables'],
  ['articulos_cronometras', 'en-translation-ZWH0wN3iInG5G8P2pmQK', 'the team at [ProdCont](https://prodcont.com/) can help.'],
];

(async () => {
  let ok = 0, bad = 0;
  for (const [coll, doc, marker] of CHECKS) {
    const snap = await db.collection(coll).doc(doc).get();
    const v = (snap.data() || {}).content || '';
    const cnt = v.split(marker).length - 1;
    if (cnt === 1) { ok++; console.log('OK  ', doc, '|', marker.slice(0, 50)); }
    else { bad++; console.log('BAD ', doc, '| count=' + cnt, '|', marker.slice(0, 50)); }
  }
  console.log('positivo OK:', ok, '| BAD:', bad);
  process.exit(bad ? 1 : 0);
})();
