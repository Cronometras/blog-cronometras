// Fix t15: notacion EN en campos titulo/descripcion de en-translation-articulo-17 (topic 30.000-80.000 BPH)
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const ID = 'en-translation-articulo-17-cronoanalisis-envasado-bebid';
const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261214';
(async () => {
  const doc = await db.collection('articulos_cronometras').doc(ID).get();
  const d = doc.data();
  fs.writeFileSync(path.join(OUT, 'backup-art17-topic-t15.json'), JSON.stringify({ [ID]: d }, null, 1));
  const upd = {};
  const report = [];
  for (const f of ['topic', 'titulo', 'description', 'descripcion', 'outline']) {
    if (typeof d[f] === 'string' && d[f].includes('30.000-80.000')) {
      upd[f] = d[f].split('30.000-80.000').join('30,000-80,000');
      report.push(f);
    }
  }
  if (!Object.keys(upd).length) { console.log('nada que cambiar'); process.exit(0); }
  await db.collection('articulos_cronometras').doc(ID).update(upd);
  const back = (await db.collection('articulos_cronometras').doc(ID).get()).data();
  let ok = true;
  for (const f of Object.keys(upd)) {
    if (back[f] !== upd[f]) ok = false;
  }
  const anyOld = ['topic', 'titulo', 'description', 'descripcion', 'outline'].some(f => typeof back[f] === 'string' && back[f].includes('30.000-80.000'));
  console.log('campos actualizados:', report.join(','), '| read-back ok:', ok, '| quedan 30.000-80.000:', anyOld);
  process.exit(ok && !anyOld ? 0 : 2);
})();
