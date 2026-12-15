// Read-back limpio t16: newS presente + oldS COMPLETO ausente por par
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const C = 'articulos_cronometras';
const src = fs.readFileSync('/home/ubuntu/.hermes/cache/scratch/revision-20261215/apply-t16.cjs', 'utf8');
const body = src.split('const FIXES = [')[1].split('\n];')[0];
const FIXES = eval('[' + body + ']');
(async () => {
  let ok = 0, bad = 0;
  const byDoc = {};
  for (const [id, oldS, newS] of FIXES) (byDoc[id] = byDoc[id] || []).push([oldS, newS]);
  for (const [id, pairs] of Object.entries(byDoc)) {
    const doc = await db.collection(C).doc(id).get();
    const cur = doc.data().content || '';
    for (const [oldS, newS] of pairs) {
      const hasNew = cur.includes(newS);
      const hasOldFull = cur.includes(oldS);
      if (hasNew && !hasOldFull) ok++;
      else { bad++; console.log('FAIL', id, 'new=' + hasNew, 'oldFull=' + hasOldFull, '|', oldS.slice(0, 60)); }
    }
  }
  console.log('READBACK CLEAN ok:', ok, 'bad:', bad, '(total pares:', FIXES.length + ')');
  process.exit(bad ? 2 : 0);
})();
