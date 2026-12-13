#!/usr/bin/env node
// Contexto del claim Blockchain en IqyQN5aZFBm49MOM2IPZ (barrido e, cierre t14).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
(async () => {
  const snap = await db.collection('articulos_cronometras').doc('IqyQN5aZFBm49MOM2IPZ').get();
  const v = snap.data().content || '';
  const i = v.toLowerCase().indexOf('blockchain');
  console.log(JSON.stringify(v.slice(Math.max(0, i - 900), i + 500)));
  process.exit(0);
})();
