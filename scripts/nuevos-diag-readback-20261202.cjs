#!/usr/bin/env node
// Diagnostico de los 8 read-back "FAIL" de tanda 4: distinguir
// 'el nuevo contiene al viejo' (falso positivo) de fallo real.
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
function docIdFor(target) {
  const [id, lang] = target.split('.');
  return lang === 'EN' ? 'en-translation-' + id : id;
}
const CHECK = [
  ['ErSfTg1jIK0wbvzuVTNB.ES', 'content', '### Capacidad de captura'],
  ['ErSfTg1jIK0wbvzuVTNB.ES', 'outline', 'H3 — Capacidad de captura de elementos ir'],
  ['ErSfTg1jIK0wbvzuVTNB.EN', 'content', '### Capture capability'],
  ['H2VVqYmToTVQHH0SrE54.ES', 'content', '[Solicitar Demo de Cronometras]'],
  ['H2VVqYmToTVQHH0SrE54.ES', 'outline', '- Análisis ergonómico'],
  ['H2VVqYmToTVQHH0SrE54.EN', 'content', '[Request a Cronometras Demo]'],
  ['IqyQN5aZFBm49MOM2IPZ.ES', 'outline', '- **Fase 4: Estandarización y mejora continua del nuevo proc'],
  ['IqyQN5aZFBm49MOM2IPZ.ES', 'outline', '- **Cronometraje predictivo mediante inteligencia artificial'],
];
(async () => {
  for (const [target, field, oldPrefix] of CHECK) {
    const f = findings.find(x => x.target === target && x.field === field && x.old.startsWith(oldPrefix));
    if (!f) { console.log('FINDING NOT FOUND for', target, field, oldPrefix.slice(0, 40)); continue; }
    const docId = docIdFor(target);
    const snap = await db.collection('articulos_cronometras').doc(docId).get();
    const v = snap.data()[field] || '';
    const oldCount = v.split(f.old).length - 1;
    const newCount = v.split(f.new).length - 1;
    const newContainsOld = f.new.includes(f.old);
    // fragmento distintivo del viejo que NO esté en el nuevo
    let frag = '';
    if (newContainsOld) {
      // tomar el trozo del old que sobresale del new (sufijo o prefijo)
      const idx = f.new.indexOf(f.old);
      frag = idx === 0 ? f.old.slice(0, 20) : f.old.slice(-20);
      // buscar un fragmento del old que no aparezca en new
      for (let L = f.old.length; L > 8; L--) {
        for (let s = 0; s + L <= f.old.length; s++) {
          const cand = f.old.slice(s, s + L);
          if (!f.new.includes(cand)) { frag = cand; L = 0; break; }
        }
      }
    }
    const fragGone = frag ? !v.includes(frag) : true;
    console.log('=====', target, field);
    console.log('  old count:', oldCount, '| new count:', newCount, '| newContainsOld:', newContainsOld);
    if (frag) console.log('  frag distinto del viejo:', JSON.stringify(frag.slice(0, 60)), '| ausente en doc:', fragGone);
    console.log('  VERDICTO:', (newCount >= 1 && (oldCount === 0 || (newContainsOld && fragGone))) ? 'OK (falso positivo del read-back)' : (newCount >= 1 && oldCount >= 1 ? 'REVISAR: old y new coexisten' : 'FALLO REAL'));
    console.log('  old:', JSON.stringify(f.old.slice(0, 100)));
    console.log('  new:', JSON.stringify(f.new.slice(0, 100)));
  }
  process.exit(0);
})();
