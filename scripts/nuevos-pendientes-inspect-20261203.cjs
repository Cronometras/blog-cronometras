#!/usr/bin/env node
// Inspeccionar pasajes pendientes (tanda 5) en Firestore en vivo.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

(async () => {
  const jobs = [
    ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', ['outline'], ['Meta', 'Keyword', '95', '65', '18', '40', 'BSI', 'Bedaux', 'Sindical', 'directivas', 'Call to Action', 'Estrategia']],
    ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', ['content'], ['(#)', '(#', 'Solicite']],
    ['articulos_cronometras', 'QUyC9hQh2fGRor81JrfU', ['outline'], ['MTM-2', 'UAS', 'Walk']],
    ['articulos_cronometras', 'a00ln2QsVgQkg2KoGe9H', ['content'], ['pasiv', 'subjetiv', 'riesgo', 'inferior', 'valoración del ritmo']],
    ['articulos_cronometras', 'en-translation-a00ln2QsVgQkg2KoGe9H', ['content'], ['passiv', 'subjectiv', 'risk', 'rating']],
    ['articulos_cronometras', 'SVgE0dA8HNcJNEvfDUc7', ['content'], ['Plantillas de toma', 'plantillas']],
    ['articulos_cronometras', 'en-translation-SVgE0dA8HNcJNEvfDUc7', ['content'], ['data capture template', 'Templates']],
    ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', ['content'], ['(#)', 'Solicite', 'Auditoría Remota', 'Kit Legal', 'MTM']],
    ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', ['content'], ['(#)', 'Remote Audit', 'Legal Kit', 'Certified']],
  ];
  for (const [coll, doc, fields, needles] of jobs) {
    const snap = await db.collection(coll).doc(doc).get();
    const d = snap.data() || {};
    for (const field of fields) {
      const v = d[field];
      if (typeof v !== 'string') { console.log('##', doc, field, 'NO STRING'); continue; }
      console.log('##', doc, '|', field, '| len=', v.length);
      for (const n of needles) {
        let idx = 0, shown = 0;
        while ((idx = v.indexOf(n, idx)) !== -1 && shown < 3) {
          const s = Math.max(0, idx - 130), e = Math.min(v.length, idx + n.length + 130);
          console.log(`   [${n}] ...${v.slice(s, e).replace(/\n/g, ' ')}...`);
          idx += n.length; shown++;
        }
      }
    }
  }
  process.exit(0);
})();
