#!/usr/bin/env node
// Barrido de ecosistema 2026-12-01: patrones de clase detectados hoy en las 4 colecciones
// (solo reporta; el fix se decide según el contexto).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const PATTERNS = [
  'BSI 0-100', 'BSI 0/100', 'TiemposPredetPro', 'ISO 9001:2025',
  'rentabilidad en tiempo real', 'profitability in real time',
  'eliminando la subjetividad', 'eliminating subjectivity',
  'Directiva Europea 2023/1234',
];
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

(async () => {
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    for (const doc of snap.docs) {
      const d = doc.data();
      for (const [field, val] of Object.entries(d)) {
        if (field === 'researchData') continue; // campos internos no renderizados
        if (typeof val !== 'string') continue;
        for (const p of PATTERNS) {
          if (val.includes(p)) console.log(c, doc.id, field, '|', p);
        }
      }
    }
    console.log('scanned', c, snap.size);
  }
  process.exit(0);
})();
