#!/usr/bin/env node
// Tanda 4 plan_nuevos (2026-12-02): aplicar findings de rigor (3 revisores: t4a/t4b/t4c)
// a articulos_cronometras. Patron: backup previo -> assert-replace acumulativo
// (1 update por doc) -> read-back. Un 'old' que no aparezca exactamente 1 vez = FAIL.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261202';

const findings = [
  ...JSON.parse(fs.readFileSync(path.join(OUT, 'findings-t4a.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(OUT, 'findings-t4b.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(OUT, 'findings-t4c.json'), 'utf8')),
];
console.log('findings cargados:', findings.length);

// target '<base>.EN' -> doc 'en-translation-<base>'; '<base>.ES' -> doc '<base>'
function docIdFor(target) {
  const [id, lang] = target.split('.');
  return lang === 'EN' ? 'en-translation-' + id : id;
}

(async () => {
  const byDoc = {};
  for (const f of findings) {
    const docId = docIdFor(f.target);
    const key = 'articulos_cronometras/' + docId;
    (byDoc[key] = byDoc[key] || { coll: 'articulos_cronometras', doc: docId, ops: [] }).ops.push(f);
  }
  console.log('docs afectados:', Object.keys(byDoc).length);

  // backup completo de cada doc
  const backup = {};
  for (const key of Object.keys(byDoc)) {
    const { coll, doc } = byDoc[key];
    const snap = await db.collection(coll).doc(doc).get();
    if (!snap.exists) { console.log('FATAL missing doc', key); process.exit(1); }
    backup[key] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-apply-20261202.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs -> backup-apply-20261202.json');

  // aplicar acumulativamente
  let applied = 0; const failed = [];
  for (const key of Object.keys(byDoc)) {
    const { coll, doc, ops } = byDoc[key];
    const cur = backup[key];
    const updates = {};
    for (const op of ops) {
      const fieldName = op.field;
      if (typeof cur[fieldName] !== 'string') { failed.push([key, fieldName, 'field not a string', (op.old || '').slice(0, 50)]); continue; }
      const before = (fieldName in updates) ? updates[fieldName] : cur[fieldName];
      const cnt = before.split(op.old).length - 1;
      if (cnt !== 1) { failed.push([key, fieldName, 'old count=' + cnt, op.old.slice(0, 60)]); continue; }
      updates[fieldName] = before.split(op.old).join(op.new);
      applied++;
    }
    if (Object.keys(updates).length) {
      await db.collection(coll).doc(doc).update(updates);
    }
    console.log('updated', key, 'fields:', Object.keys(updates).join(','));
  }
  console.log('applied replacements:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  // read-back: new presente / old ausente
  let ok = 0, bad = 0;
  for (const key of Object.keys(byDoc)) {
    const { coll, doc, ops } = byDoc[key];
    const snap = await db.collection(coll).doc(doc).get();
    const d = snap.data();
    for (const op of ops) {
      const v = d[op.field] || '';
      const newOk = op.new === '' ? !v.includes(op.old) : v.includes(op.new);
      const oldGone = !v.includes(op.old);
      if (newOk && oldGone) ok++;
      else { bad++; console.log('READBACK FAIL', key, op.field, JSON.stringify(op.old.slice(0, 60))); }
    }
  }
  console.log('read-back OK:', ok, '| BAD:', bad);
  process.exit(bad === 0 && failed.length === 0 ? 0 : 2);
})();
