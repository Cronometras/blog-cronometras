// Barrido (a) t15 — aplicar correccion de notacion numerica EN en docs en-translation
// Patron: backup -> assert-replace/regex acumulativo -> UN update por doc -> read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261214';

// docId -> lista de [old, new] literales (ademas de transformaciones por regex indicadas)
const LITERAL = {
  'en-translation-articulo-14-comparativa-pmts-mtm-most-mt': [
    ['> 4.000 € per analyst', '> 4,000 € per analyst'],
  ],
  'en-translation-articulo-17-cronoanalisis-envasado-bebid': [
    ['30.000-80.000 BPH', '30,000-80,000 BPH'],
  ],
  'en-translation-articulo-19-cronoanalisis-paradas-progra': [
    ['\\approx 1.111 \\text{ observations}', '\\approx 1,111 \\text{ observations}'],
    ['1.111 observations take', '1,111 observations take'],
  ],
  'en-translation-articulo-8-cronoanalisis-mantenimiento-s': [
    ['**14.000 €**', '**14,000 €**'],
  ],
};
// docs con transformacion global coma decimal -> punto (solo en-translation-articulo-38-*)
const DEC_COMMA_DOCS = ['en-translation-articulo-38-cronoanalisis-industria-del-'];
const THOUSANDS = [['5.300 €', '5,300 €']];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ids = [...Object.keys(LITERAL), ...DEC_COMMA_DOCS];
  const backup = {};
  for (const id of ids) {
    const doc = await db.collection('articulos_cronometras').doc(id).get();
    if (!doc.exists) { console.log('MISSING DOC', id); process.exit(1); }
    backup[id] = doc.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-cronometras-en-t15-20261214.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', ids.length, 'docs');

  const results = [];
  for (const id of ids) {
    let cur = backup[id].content || '';
    const before = cur;
    for (const [oldS, newS] of (LITERAL[id] || [])) {
      const n = cur.split(oldS).length - 1;
      if (n === 0) { results.push({ id, old: oldS, status: 'MISS' }); continue; }
      cur = cur.split(oldS).join(newS);
    }
    if (DEC_COMMA_DOCS.includes(id)) {
      const re = /(\d+),(\d{1,2})\b/g;
      let count = 0;
      cur = cur.replace(re, (m, a, b) => { count++; return a + '.' + b; });
      results.push({ id, status: 'DEC_COMMA_CONVERTED', n: count });
      for (const [oldS, newS] of THOUSANDS) {
        const n = cur.split(oldS).length - 1;
        if (n === 0) results.push({ id, old: oldS, status: 'MISS' });
        else cur = cur.split(oldS).join(newS);
      }
    }
    if (cur !== before) {
      await db.collection('articulos_cronometras').doc(id).update({ content: cur });
      results.push({ id, status: 'UPDATED' });
    }
  }

  // READ-BACK: sin comas decimales en los docs convertidos; literales nuevos presentes y viejos ausentes
  let ok = 0, bad = 0;
  for (const id of ids) {
    const doc = await db.collection('articulos_cronometras').doc(id).get();
    const cur = doc.data().content || '';
    if (DEC_COMMA_DOCS.includes(id)) {
      const re = /(\d+),(\d{1,2})\b/g;
      const rest = (cur.match(re) || []).length;
      if (rest === 0 && !cur.includes('5.300 €') && cur.includes('5,300 €')) ok++;
      else { bad++; results.push({ id, status: 'READBACK_FAIL dec_rest=' + rest }); }
    }
    for (const [oldS, newS] of (LITERAL[id] || [])) {
      if (cur.includes(newS) && !cur.includes(oldS)) ok++;
      else { bad++; results.push({ id, old: oldS, status: 'READBACK_FAIL' }); }
    }
    // la transformacion de miles de articulo-38
    if (DEC_COMMA_DOCS.includes(id)) {
      if (cur.includes('5,300 €')) ok++;
    }
  }
  fs.writeFileSync(path.join(OUT, 'apply-a-t15-results.json'), JSON.stringify(results, null, 1));
  console.log('READ-BACK ok:', ok, 'bad:', bad);
  for (const r of results) console.log('RES', r.id.slice(0, 45), '|', r.status, r.n !== undefined ? '| n=' + r.n : '', r.old ? '| ' + r.old : '');
  process.exit(bad ? 2 : 0);
})();
