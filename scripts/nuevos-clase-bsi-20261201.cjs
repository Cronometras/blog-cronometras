#!/usr/bin/env node
// Barrido de clase 2026-12-01: escala BSI inventada '0-100' y otras fabricaciones
// en TODOS los docs de articulos_cronometras (sin filtro de status). Fix assert-replace.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261201';
const PATTERNS = [
  ['BSI 0-100', 'BSI 75/100 (British Standards Institution)'],
  ['BSI 0/100', 'BSI 75/100 (British Standards Institution)'],
];
const REPORT_ONLY = ['TiemposPredetPro', 'ISO 9001:2025'];

(async () => {
  const snap = await db.collection('articulos_cronometras').get();
  console.log('docs scan:', snap.size);
  const backup = {}; let fixed = 0;
  for (const doc of snap.docs) {
    const d = doc.data();
    const updates = {}; let hit = false;
    for (const [field, val] of Object.entries(d)) {
      if (typeof val !== 'string') continue;
      let cur = val;
      for (const pat of REPORT_ONLY) {
        if (val.includes(pat)) console.log('REPORT-ONLY', doc.id, field, '|', pat);
      }
      for (const [pat, rep] of PATTERNS) {
        if (cur.includes(pat)) {
          console.log('HIT', doc.id, field, '|', pat, '| count=', cur.split(pat).length - 1);
          cur = cur.split(pat).join(rep);
          hit = true;
        }
      }
      if (cur !== val) updates[field] = cur;
    }
    if (hit) {
      backup[doc.id] = d;
      await db.collection('articulos_cronometras').doc(doc.id).update(updates);
      fixed++;
    }
  }
  fs.writeFileSync(path.join(OUT, 'backup-clase-bsi-20261201.json'), JSON.stringify(backup, null, 1));
  console.log('docs fixed:', fixed);
  // read-back
  for (const id of Object.keys(backup)) {
    const s = await db.collection('articulos_cronometras').doc(id).get();
    const d = s.data();
    let clean = true;
    for (const [field, val] of Object.entries(d)) {
      if (typeof val !== 'string') continue;
      for (const [pat] of PATTERNS) if (val.includes(pat)) { clean = false; console.log('RESIDUAL', id, field, pat); }
    }
    console.log('read-back', id, clean ? 'CLEAN' : 'FAIL');
  }
  process.exit(0);
})();
