#!/usr/bin/env node
// Extraer pasajes EXACTOS (JSON) para los fixes de seguimiento (tanda 5).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261203';

const JOBS = [
  ['articulos_cronometras', 'a00ln2QsVgQkg2KoGe9H', 'content', ['pasivos técnicos', 'La subjetividad es un riesgo']],
  ['articulos_cronometras', 'en-translation-a00ln2QsVgQkg2KoGe9H', 'content', ['technical and legal liabilities', 'Subjectivity is a risk']],
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content', ['integramos la captura', 'analiza y codifica remotamente', 'Kit Legal', 'certificados MTM', '](#)']],
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content', ['integrate video capture', 'analyzes and codes', 'Legal Kit', 'MTM-certified', '](#)']],
  ['articulos_cronometras', 'QUyC9hQh2fGRor81JrfU', 'outline', ['MTM-2 y MTM-UAS']],
  ['articulos_cronometras', 'en-translation-QUyC9hQh2fGRor81JrfU', 'outline', ['MTM-2 and MTM-UAS', 'MTM-2 and UAS']],
];

(async () => {
  const out = {};
  for (const [coll, doc, field, anchors] of JOBS) {
    const snap = await db.collection(coll).doc(doc).get();
    const v = (snap.data() || {})[field] || '';
    for (const a of anchors) {
      const i = v.indexOf(a);
      if (i === -1) { console.log('MISSING', doc, field, JSON.stringify(a)); continue; }
      // extraer la línea/párrafo completo que contiene el anchor
      let s = v.lastIndexOf('\n', i); s = s === -1 ? 0 : s + 1;
      let e = v.indexOf('\n', i); e = e === -1 ? v.length : e;
      const key = `${doc}|${field}|${a}`;
      out[key] = v.slice(s, e);
    }
  }
  fs.writeFileSync(path.join(OUT, 'pasajes-pendientes-tanda5.json'), JSON.stringify(out, null, 1));
  console.log('pasajes extraidos:', Object.keys(out).length, '-> pasajes-pendientes-tanda5.json');
  process.exit(0);
})();
