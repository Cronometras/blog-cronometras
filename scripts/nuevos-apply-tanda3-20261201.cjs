#!/usr/bin/env node
// Tanda 3 plan_nuevos (2026-12-01): aplicar findings de rigor a articulos_cronometras
// + fixes manuales de los artículos nuevos de worksamp/induly.
// Patrón: backup previo -> assert-replace acumulativo (1 update por doc) -> read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261201';

// ---- findings de los subagentes (par A + par B) ----
const findings = [
  ...JSON.parse(fs.readFileSync(path.join(OUT, 'findings-pairA.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(OUT, 'findings-pairB.json'), 'utf8')),
];

// ---- fixes manuales (artículos nuevos del cron editorial) ----
const manual = [
  { coll: 'articulos_blog_muestreo', doc: '3OgWcGuFJOJ3wLygJyCa', field: 'content',
    old: '1.79 rondas diarias durante 20 días no son lo mismo que 45',
    new: '179 observaciones diarias durante 20 días no son lo mismo que 45',
    reason: 'Aritmética: 3.585/20 = 179 obs/día (no «rondas»); 896/20 = 45' },
  { coll: 'articulos_blog_muestreo', doc: '3OgWcGuFJOJ3wLygJyCa', field: 'content',
    old: 'Tras la primera semana (350 observaciones)',
    new: 'Tras la primera semana (250 observaciones en cinco jornadas)',
    reason: 'Coherencia: 50 obs/día × 5 jornadas = 250 (una semana laboral)' },
  { coll: 'articulos_blog_muestreo', doc: '3OgWcGuFJOJ3wLygJyCa', field: 'content',
    old: 'con categorias nuevas',
    new: 'con categorías nuevas',
    reason: 'Tilde' },
  { coll: 'articulos_fichadas', doc: 'zaOxY0B7hR8JhYiPhV4r', field: 'content',
    old: 'cuando la ficha muestra a personas cualificadas realizando tareas muy por debajo de su perfil de forma recurrente',
    new: 'cuando el cruce de los datos de jornada con los perfiles del equipo muestra a personas cualificadas ocupadas de forma recurrente muy por debajo de su perfil',
    reason: 'La ficha de fichaje no registra tareas: el solape perfil/tarea se ve cruzando datos' },
];

(async () => {
  // agrupar por doc
  const byDoc = {};
  for (const f of findings) {
    const [id, lang] = f.target.split('.');
    const docId = lang === 'EN' ? 'en-translation-' + id : id;
    const key = 'articulos_cronometras/' + docId;
    (byDoc[key] = byDoc[key] || { coll: 'articulos_cronometras', doc: docId, ops: [] }).ops.push(f);
  }
  for (const m of manual) {
    const key = m.coll + '/' + m.doc;
    (byDoc[key] = byDoc[key] || { coll: m.coll, doc: m.doc, ops: [] }).ops.push(m);
  }

  // backup completo de cada doc tocado
  const backup = {};
  for (const key of Object.keys(byDoc)) {
    const { coll, doc } = byDoc[key];
    const snap = await db.collection(coll).doc(doc).get();
    if (!snap.exists) { console.log('FATAL missing doc', key); process.exit(1); }
    backup[key] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-apply-20261201.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs ->', path.join(OUT, 'backup-apply-20261201.json'));

  // aplicar
  let applied = 0; const failed = [];
  for (const key of Object.keys(byDoc)) {
    const { coll, doc, ops } = byDoc[key];
    const cur = backup[key];
    const updates = {};
    for (const op of ops) {
      const fieldName = op.field;
      if (typeof cur[fieldName] !== 'string') { failed.push([key, fieldName, 'field not a string']); continue; }
      const before = cur[fieldName];
      const cnt = before.split(op.old).length - 1;
      if (cnt !== 1) { failed.push([key, fieldName, 'old count=' + cnt, op.old.slice(0, 60)]); continue; }
      updates[fieldName] = (updates[fieldName] || before).split(op.old).join(op.new);
      applied++;
    }
    if (Object.keys(updates).length) {
      await db.collection(coll).doc(doc).update(updates);
    }
    console.log('updated', key, 'fields:', Object.keys(updates).join(','));
  }
  console.log('applied replacements:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  // read-back: cada 'new' presente (o 'old' ausente si new vacío)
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
