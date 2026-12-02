#!/usr/bin/env node
// Verificacion 2026-12-02: (1) read-back de los fixes de tanda 3 + barridos de clase,
// (2) diff de las 4 colecciones vs newscan-inventory.json (2026-12-01) para novedades.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261202';
fs.mkdirSync(OUT, { recursive: true });

// [coll, docId, field, newMarker, oldMarker] — new presente / old ausente = OK
const CHECKS = [
  // fixes pairA/pairB (apply-tanda3)
  ['articulos_cronometras', 'en-translation-9nEFdBbkqfK316b0WAV9', 'content', 'Simulated Practical Case: Variability Reduction', 'Let us look at a real case.'],
  ['articulos_cronometras', '9nEFdBbkqfK316b0WAV9', 'content', 'Caso Práctico Simulado: Reducción de Variabilidad', 'Veamos un caso real.'],
  ['articulos_cronometras', 'BrHzAm6GXmAOAJO9rTLJ', 'content', 'ejemplo orientativo', '55% y el 65% del OPEX'],
  // fixes manuales (2 nuevos)
  ['articulos_blog_muestreo', '3OgWcGuFJOJ3wLygJyCa', 'content', '179 observaciones diarias durante 20 días', '1.79 rondas diarias'],
  ['articulos_fichadas', 'zaOxY0B7hR8JhYiPhV4r', 'content', 'el cruce de los datos de jornada con los perfiles', 'cuando la ficha muestra a personas cualificadas'],
  // barrido de clase BSI (nuevos-clase-bsi)
  ['articulos_cronometras', 'Fc7bUofY9o8hcUX7nTEF', 'outline', 'El estándar MTM asume un desempeño de referencia', '100 BSI / 100 LMS'],
  // barrido de clase fix2 (nuevos-clase-fix2, sin commitear aun)
  ['articulos_cronometras', 'VK9KQejQ1vCxgnSlnlg0', 'content', 'Respetar un techo prudente de saturación', 'ISO 10075'],
  ['articulos_cronometras', 'pr4DWm3hAAIV52C8PFIi', 'content', 'combinados con los de máquina, permiten calcular el OEE', 'automatizar el cálculo del OEE sin latencia'],
  ['articulos_blog_muestreo', 'KEvajoXbLu5AJpfM0ynu', 'outline', 'UNE-EN ISO 9001:2015', 'UNE-EN ISO 9001:2025'],
  ['articulos_fichadas', 'NJrQdbOZrE5N71XbkwWm', 'content', 'Coste de la jornada por proyecto y operario', 'Cálculo de rentabilidad en tiempo real por proyecto'],
  ['articulos_cronometras', 'PfLHAe64zjRNn7MYIjKS', 'content', 'supporting the review of the pace assessment', 'eliminating subjectivity in pace assessment'],
  ['articulos_cronometras', 'es-8e755e8e4d0ce262', 'content', 'sin necesidad de valorar el ritmo', 'eliminando la subjetividad de la valoración'],
];

(async () => {
  console.log('=== READ-BACK de fixes ===');
  let ok = 0, bad = 0;
  for (const [coll, id, field, newM, oldM] of CHECKS) {
    const snap = await db.collection(coll).doc(id).get();
    if (!snap.exists) { console.log('MISSING', coll, id); bad++; continue; }
    const v = snap.data()[field] || '';
    const newOk = newM === '' ? !v.includes(oldM) : v.includes(newM);
    const oldGone = !v.includes(oldM);
    const st = (newOk && oldGone) ? 'OK' : 'BAD';
    if (st === 'OK') ok++; else bad++;
    console.log(st, coll, id, field, '| new:', newOk, '| oldGone:', oldGone);
  }
  console.log('read-back OK:', ok, 'BAD:', bad);

  console.log('=== DIFF colecciones vs newscan 2026-12-01 ===');
  const prev = JSON.parse(fs.readFileSync('/home/ubuntu/.hermes/cache/scratch/revision-20261201/newscan-inventory.json', 'utf8'));
  const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];
  const inv = {};
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    inv[c] = snap.docs.map(x => {
      const d = x.data();
      return { id: x.id, topic: d.topic || d.titulo || null, slug: d.slug || null, status: d.status || null, createdAt: d.createdAt || null };
    });
    const prevIds = new Set((prev[c] || []).map(x => x.id));
    const nuevos = inv[c].filter(x => !prevIds.has(x.id));
    console.log(c, 'total=' + snap.size, '| prev=' + (prev[c] || []).length, '| NUEVOS=' + nuevos.length);
    for (const n of nuevos) console.log('   NEW', n.id, '|', (n.topic || '').slice(0, 70), '| slug=', n.slug, '| status=', n.status);
  }
  fs.writeFileSync(path.join(OUT, 'newscan-inventory.json'), JSON.stringify(inv, null, 1));
  process.exit(bad === 0 ? 0 : 2);
})();
