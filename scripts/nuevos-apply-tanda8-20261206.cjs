#!/usr/bin/env node
// Tanda 8 plan_nuevos (2026-12-06): aplicar findings de rigor (5 revisores)
// a articulos_cronometras (7 pares EN/ES + articulo-50).
// Patron: backup previo -> assert-replace acumulativo (1 update por doc) -> read-back.
// Un 'old' que no aparezca exactamente 1 vez = FAIL (no se aplica).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261206';
const COLL = 'articulos_cronometras';

const findings = [];
for (const t of ['findings-t8a.json', 'findings-t8b.json', 'findings-t8c.json', 'findings-t8d.json']) {
  const items = JSON.parse(fs.readFileSync(path.join(OUT, t), 'utf8'));
  for (const it of items) {
    if (it.file) continue; // file-based findings se aplican aparte
    it._src = t;
    findings.push(it);
  }
}
console.log('findings cargados:', findings.length);

(async () => {
  const byDoc = {};
  for (const f of findings) {
    if (f.field !== 'content' && f.field !== 'outline' && f.field !== 'description') {
      console.log('SKIP field desconocido', f._src, f.field); continue;
    }
    (byDoc[f.doc_id] = byDoc[f.doc_id] || { ops: [] }).ops.push(f);
  }
  console.log('docs afectados:', Object.keys(byDoc).length);

  // backup completo de cada doc
  const backup = {};
  for (const id of Object.keys(byDoc)) {
    const snap = await db.collection(COLL).doc(id).get();
    if (!snap.exists) { console.log('FATAL missing doc', id); process.exit(1); }
    backup[id] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-apply-20261206.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs -> backup-apply-20261206.json');

  // aplicar acumulativamente
  let applied = 0; const failed = [];
  for (const id of Object.keys(byDoc)) {
    const { ops } = byDoc[id];
    const cur = backup[id];
    const updates = {};
    for (const op of ops) {
      const fieldName = op.field;
      if (typeof cur[fieldName] !== 'string') { failed.push([id, fieldName, 'field not a string', (op.old || '').slice(0, 50)]); continue; }
      const before = (fieldName in updates) ? updates[fieldName] : cur[fieldName];
      const cnt = before.split(op.old).length - 1;
      if (cnt !== 1) { failed.push([id, fieldName, 'old count=' + cnt, op.old.slice(0, 60)]); continue; }
      updates[fieldName] = before.split(op.old).join(op.new);
      applied++;
    }
    if (Object.keys(updates).length) {
      await db.collection(COLL).doc(id).update(updates);
    }
    console.log('updated', id, 'fields:', Object.keys(updates).join(','));
  }
  console.log('applied replacements:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  // read-back: new presente / old ausente (salvo que new contenga old)
  let ok = 0, bad = 0;
  for (const id of Object.keys(byDoc)) {
    const { ops } = byDoc[id];
    const snap = await db.collection(COLL).doc(id).get();
    const d = snap.data();
    for (const op of ops) {
      const v = d[op.field] || '';
      const newOk = v.includes(op.new);
      const oldGone = op.new.includes(op.old) ? true : !v.includes(op.old);
      if (newOk && oldGone) ok++;
      else { bad++; console.log('READBACK-FAIL', id, op.field, JSON.stringify((op.old || '').slice(0, 60)), 'newOk=' + newOk, 'oldGone=' + oldGone); }
    }
  }
  console.log('read-back ok:', ok, 'bad:', bad);
  process.exit(bad === 0 && failed.length === 0 ? 0 : 1);
})();
