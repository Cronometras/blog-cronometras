#!/usr/bin/env node
// Barrido de clase (4/4) 2026-12-02: «19 movimientos basicos» de MTM-1 -> 17
// (verificado UK MTM: The 17 Basic MTM-1 Motions). Backup + assert-replace + read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261202';

const FIXES = [
  ['articulos_cronometras', 'articulo-14-comparativa-pmts-mtm-most-mt', 'content',
    'MOST no enumera 19 movimientos básicos',
    'MOST no enumera 17 movimientos básicos'],
  ['articulos_cronometras', 'en-translation-articulo-14-comparativa-pmts-mtm-most-mt', 'content',
    'MOST does not list 19 basic motions',
    'MOST does not list 17 basic motions'],
  ['articulos_cronometras', 'Fc7bUofY9o8hcUX7nTEF', 'researchData',
    'Los 19 movimientos fundamentales del MTM-1',
    'Los 17 movimientos fundamentales del MTM-1'],
];

(async () => {
  const backup = {};
  for (const [coll, id] of FIXES) {
    const key = coll + '/' + id;
    if (backup[key]) continue;
    const snap = await db.collection(coll).doc(id).get();
    if (!snap.exists) { console.log('FATAL missing', key); process.exit(1); }
    backup[key] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-clase4-20261202.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs');

  const byDoc = {};
  let applied = 0; const failed = [];
  for (const [coll, id, field, oldS, newS] of FIXES) {
    const key = coll + '/' + id;
    const base = byDoc[key] || (byDoc[key] = { coll, id, updates: {} });
    const before = (field in base.updates) ? base.updates[field] : backup[key][field];
    const cnt = before.split(oldS).length - 1;
    if (cnt !== 1) { failed.push([key, field, 'count=' + cnt, oldS.slice(0, 60)]); continue; }
    base.updates[field] = before.split(oldS).join(newS);
    applied++;
  }
  for (const key of Object.keys(byDoc)) {
    const { coll, id, updates } = byDoc[key];
    await db.collection(coll).doc(id).update(updates);
    console.log('updated', key, Object.keys(updates).join(','));
  }
  console.log('applied:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  let ok = 0, bad = 0;
  for (const [coll, id, field, oldS, newS] of FIXES) {
    const snap = await db.collection(coll).doc(id).get();
    const v = snap.data()[field] || '';
    if (v.includes(newS) && !v.includes(oldS)) ok++;
    else { bad++; console.log('READBACK FAIL', coll, id, field); }
  }
  console.log('read-back OK:', ok, '| BAD:', bad);
  process.exit(bad === 0 && failed.length === 0 ? 0 : 2);
})();
