#!/usr/bin/env node
// Tanda 5: reescribir los outlines meta de SqEE y VK9K con esquema limpio
// derivado de los headings del contenido (patrón ya aplicado a REvamlq/a00ln).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261203';

(async () => {
  const backup = {};
  for (const doc of ['SqEEUp8uCyzraeGQ3R5C', 'VK9KQejQ1vCxgnSlnlg0']) {
    const snap = await db.collection('articulos_cronometras').doc(doc).get();
    backup[doc] = snap.data();
    const content = snap.data().content || '';
    const heads = content.split('\n').filter(l => /^#{1,3} /.test(l));
    const clean = heads.join('\n');
    if (!heads.length) { console.log('SIN HEADINGS', doc); continue; }
    await db.collection('articulos_cronometras').doc(doc).update({ outline: clean });
    console.log('outline reescrito:', doc, '| headings=', heads.length, '| len=', clean.length);
    // read-back
    const snap2 = await db.collection('articulos_cronometras').doc(doc).get();
    const o = snap2.data().outline || '';
    const bad = ['Keyword', 'Call to Action', 'Palabras Clave', 'Estrategia de Enlazado', 'Notas para el Redactor', 'CTA'].filter(x => o.includes(x));
    console.log('read-back', doc, o === clean ? 'OK' : 'BAD', '| meta restante:', bad.join(',') || 'ninguna');
  }
  fs.writeFileSync(path.join(OUT, 'backup-outlines-meta-20261203.json'), JSON.stringify(backup, null, 1));
  console.log('backup -> backup-outlines-meta-20261203.json');
  process.exit(0);
})();
