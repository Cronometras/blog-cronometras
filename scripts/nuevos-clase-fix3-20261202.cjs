#!/usr/bin/env node
// Barrido de clase (3/3) 2026-12-02: restos de 'eliminando la subjetividad' en
// articulos_fichadas/Cbpik2GXviOwzLZI074z (outline + content), no cubiertos por fix2.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261202';
fs.mkdirSync(OUT, { recursive: true });

const FIXES = [
  ['articulos_fichadas', 'Cbpik2GXviOwzLZI074z', 'content',
    'o técnico (estándar mal calculado), eliminando la subjetividad del análisis.',
    'o técnico (estándar mal calculado), apoyándose en datos medidos en lugar de impresiones.'],
  ['articulos_fichadas', 'Cbpik2GXviOwzLZI074z', 'outline',
    'que integre seguridad jurídica y eficiencia económica, eliminando la subjetividad en la evaluación del desempeño.',
    'que integre seguridad jurídica y eficiencia económica, con la evaluación del desempeño basada en datos de jornada y rendimiento.'],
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
  fs.writeFileSync(path.join(OUT, 'backup-clase3-20261202.json'), JSON.stringify(backup, null, 1));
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
