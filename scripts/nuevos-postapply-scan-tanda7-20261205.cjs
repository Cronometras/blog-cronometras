#!/usr/bin/env node
// Post-apply scan tanda 7 (2026-12-05): barrido de clase + gate blacklist
// sobre los 20 docs de articulos_cronometras de la tanda.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261205';
const DOCS = [
  'eWdUxIthnDa3tKu9GUXU', 'en-translation-eWdUxIthnDa3tKu9GUXU',
  'ev0mHk7bdWDiSaIVCWkd', 'en-translation-ev0mHk7bdWDiSaIVCWkd',
  'k5ZbVPsX2YSRHUyERy3c', 'en-translation-k5ZbVPsX2YSRHUyERy3c',
  'kI3ACUgbY0Pv0Lj5jVIz', 'en-translation-kI3ACUgbY0Pv0Lj5jVIz',
  'kmgE6c7c0cNd5jHGRwvb', 'en-translation-kmgE6c7c0cNd5jHGRwvb',
  'm9pRTSf30G5s6ey5LIXd', 'en-translation-m9pRTSf30G5s6ey5LIXd',
  'nAKy6yRw6E8gVs9TqfqC', 'en-translation-nAKy6yRw6E8gVs9TqfqC',
  'nHvtmoM4kcmmJBjC0X0u', 'en-translation-nHvtmoM4kcmmJBjC0X0u',
  'nLHbmYcVZXJozAXDP31u', 'en-translation-nLHbmYcVZXJozAXDP31u',
  'ovaEyy7vUFaJOvOmguWt', 'en-translation-ovaEyy7vUFaJOvOmguWt',
];

// patrones gate blacklist (§6) + patrones de clase de hoy
const BLACK = ['verificad', 'curl', 'HTTP 200', 'Cross-selling', '✅', '❌', 'trampa', 'Frontmatter',
  'Sobre el autor', 'fundador de ProdCont', 'Miguel Cano', 'VERIFICACIÓN EJECUTADA', 'Pre-flight',
  '19 checks', 'OIT v4', 'OLTA', 'Modo MTM', 'Tribunal de Arbitraje', 'anonimizad', 'B2L',
  'Cronometras Team', 'Equipo Cronometras', 'by Industrial'];
const CLASS = ['MODAPS', 'MTM-H', '400/1.111', '1.111 tomas', 'valoración sintética inferior',
  'se integran directamente', 'integrates directly', 'integración directa con', 'integración nativa',
  'Repsol Tarragona press', 'MTS Canada', 'MTS Pro', 'IEC 62271-102:2021'];

(async () => {
  let hits = 0;
  for (const id of DOCS) {
    const snap = await db.collection('articulos_cronometras').doc(id).get();
    const d = snap.data();
    const isEN = id.startsWith('en-translation-');
    for (const f of ['content', 'outline', 'description', 'topic']) {
      const v = d[f];
      if (typeof v !== 'string' || !v.length) continue;
      for (const p of BLACK) {
        if (v.includes(p)) { console.log('BLACK', id, f, JSON.stringify(p)); hits++; }
      }
      for (const p of CLASS) {
        if (v.includes(p)) { console.log('CLASS', id, f, JSON.stringify(p)); hits++; }
      }
      if (isEN) {
        // OIT en textos EN (debe ser ILO); evitar falsos positivos en URLs
        const m = v.match(/OIT/g);
        if (m) { console.log('EN-OIT', id, f, 'count=' + m.length); hits++; }
        // coma decimal española en EN (dígito,coma,dígito)
        const dm = v.match(/\d+,\d{1,2}(?!\d)/g);
        if (dm) { console.log('EN-DECIMAL', id, f, JSON.stringify(dm.slice(0, 12)), 'count=' + dm.length); hits++; }
      }
    }
  }
  console.log('TOTAL HITS:', hits);
  process.exit(0);
})();
