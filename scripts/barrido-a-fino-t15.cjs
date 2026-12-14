// Barrido (a) fino t15: notacion espanola REAL en texto EN (docs en-translation / language=en)
// (1) coma decimal EN incorrecta: \d,\d{1,2}\b (no miles \d,\d{3})
// (2) punto de millares EN incorrecto: [1-9]\d{0,2}\.\d{3}\b sin digitos adyacentes (revisar a mano)
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261214';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];
const DEC_COMMA = /(?<![\d,.])\d+,\d{1,2}(?!\d)/g;
const THOUSAND_DOT = /(?<![\d,.])[1-9]\d{0,2}\.\d{3}(?![\d,.])/g;

(async () => {
  const hits = [];
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    for (const x of snap.docs) {
      const d = x.data();
      const isEn = (d.language === 'en') || String(x.id).startsWith('en-translation');
      if (!isEn) continue;
      for (const f of ['content', 'description', 'outline']) {
        const txt = d[f] || '';
        for (const [kind, re] of [['DEC_COMMA', DEC_COMMA], ['THOUSAND_DOT', THOUSAND_DOT]]) {
          re.lastIndex = 0;
          let m;
          while ((m = re.exec(txt)) !== null) {
            const s = Math.max(0, m.index - 70), e = Math.min(txt.length, m.index + m[0].length + 70);
            const ctx = txt.slice(s, e).replace(/\n/g, ' ');
            if (/https?:|www\.|\d{4}[.,]\d{2}/.test(ctx)) continue;
            hits.push({ id: x.id, coll: c, field: f, kind, hit: m[0], ctx });
          }
        }
      }
    }
    console.log('scanned', c);
  }
  fs.writeFileSync(path.join(OUT, 'barrido-a-fino-t15.json'), JSON.stringify(hits, null, 1));
  console.log('HITS:', hits.length);
  for (const h of hits) console.log(h.kind, '|', h.id, h.field, '|', h.hit, '|', h.ctx.slice(0, 130));
  process.exit(0);
})();
