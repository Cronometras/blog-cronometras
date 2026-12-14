// Barridos tanda 15 — 2026-12-14
// (d2) vocabulario suave en articulos_fichadas: inalterable/inmutable/inquebrantable/irrefutable/certifica/no repudio
// (a)  notacion EN: coma decimal / punto de millares en docs EN de las 4 colecciones
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261214';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

// patrones de vocabulario suave (d2)
const VOCAB = [/inalterabl\w*/gi, /inmutable/gi, /inquebrantabl\w*/gi, /irrefutabl\w*/gi, /no repudio/gi, /certific\w*/gi];

// patrones de notacion espanola en texto EN (a)
const EN_NUM = [/\b\d+,\d+\b/g, /\b\d{1,3}(?:\.\d{3})+\b/g];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const report = { d2: [], a: [] };
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    for (const x of snap.docs) {
      const d = x.data();
      const fields = { content: d.content || '', outline: d.outline || '', description: d.description || '', descripcion: d.descripcion || '' };
      // (d2) solo articulos_fichadas
      if (c === 'articulos_fichadas') {
        for (const [f, txt] of Object.entries(fields)) {
          if (!txt) continue;
          for (const re of VOCAB) {
            re.lastIndex = 0;
            let m;
            while ((m = re.exec(txt)) !== null) {
              const s = Math.max(0, m.index - 90), e = Math.min(txt.length, m.index + m[0].length + 90);
              report.d2.push({ id: x.id, field: f, hit: m[0], ctx: txt.slice(s, e).replace(/\n/g, ' ') });
            }
          }
        }
      }
      // (a) docs EN (language en o id en-translation) — campos de prosa
      const isEn = (d.language === 'en') || String(x.id).startsWith('en-translation');
      if (isEn) {
        for (const [f, txt] of Object.entries(fields)) {
          if (!txt) continue;
          for (const re of EN_NUM) {
            re.lastIndex = 0;
            let m;
            while ((m = re.exec(txt)) !== null) {
              // excluir URLs, fechas tipo 2026.12.14 o versiones
              const s = Math.max(0, m.index - 60), e = Math.min(txt.length, m.index + m[0].length + 60);
              const ctx = txt.slice(s, e).replace(/\n/g, ' ');
              if (/https?:|www\.|\d{4}\.\d{2}/.test(ctx)) continue;
              report.a.push({ id: x.id, coll: c, field: f, hit: m[0], ctx });
            }
          }
        }
      }
    }
    console.log('scanned', c);
  }
  fs.writeFileSync(path.join(OUT, 'barridos-t15.json'), JSON.stringify(report, null, 1));
  console.log('d2 hits:', report.d2.length, '| a hits:', report.a.length);
  for (const h of report.d2) console.log('D2', h.id, h.field, '|', h.hit, '|', h.ctx.slice(0, 140));
  process.exit(0);
})();
