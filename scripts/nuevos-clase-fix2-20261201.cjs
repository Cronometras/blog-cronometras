#!/usr/bin/env node
// Barrido de clase (2/2) 2026-12-01: fixes de patrones de fabricación/verdad de producto
// detectados hoy en otros artículos del ecosistema. Backup + assert-replace + read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261201';

const FIXES = [
  // [collection, docId, field, old, new]
  ['articulos_cronometras', 'Fc7bUofY9o8hcUX7nTEF', 'outline',
    '**Dato Clave:** El estándar MTM asume un desempeño **100 BSI / 100 LMS** (operario cualificado a ritmo normal), eliminando la subjetividad del analista.',
    '**Dato Clave:** El estándar MTM asume un desempeño de referencia (operario cualificado a ritmo normal), sin depender de la valoración del ritmo del analista.'],
  ['articulos_cronometras', 'PfLHAe64zjRNn7MYIjKS', 'content',
    'the video can be reviewed cycle by cycle, eliminating subjectivity in pace assessment.',
    'the video can be reviewed cycle by cycle, supporting the review of the pace assessment.'],
  ['articulos_cronometras', 'VK9KQejQ1vCxgnSlnlg0', 'content',
    'Respetar el techo del 85% de saturación (ISO 10075) para garantizar calidad y seguridad sostenible.',
    'Respetar un techo prudente de saturación del operario para garantizar calidad y seguridad sostenibles.'],
  ['articulos_cronometras', 'VK9KQejQ1vCxgnSlnlg0', 'content',
    'Uso de normas MOST/MTM para fijar los tiempos manuales y de desplazamiento, eliminando la subjetividad del cronometraje directo.',
    'Uso de sistemas de tiempos predeterminados (MOST/MTM) para fijar los tiempos manuales y de desplazamiento sin necesidad de cronometrar.'],
  ['articulos_cronometras', 'pr4DWm3hAAIV52C8PFIi', 'content',
    'para cruzar los tiempos teóricos con la rentabilidad en tiempo real y automatizar el cálculo del OEE sin latencia.',
    'para cruzar los tiempos teóricos con la jornada real de las personas y aportar los datos que, combinados con los de máquina, permiten calcular el OEE.'],
  ['articulos_cronometras', 'en-translation-pr4DWm3hAAIV52C8PFIi', 'content',
    'are key to cross-referencing theoretical times with profitability in real time and to automating the OEE calculation without latency.',
    'are key to cross-referencing theoretical times with the real working day and to providing the data that, combined with machine data, feeds the OEE calculation.'],
  ['articulos_cronometras', 'es-8e755e8e4d0ce262', 'content',
    'basándose en la física de los movimientos humanos, eliminando la subjetividad de la valoración.',
    'basándose en la física de los movimientos humanos, sin necesidad de valorar el ritmo.'],
  ['articulos_blog_muestreo', 'KEvajoXbLu5AJpfM0ynu', 'outline',
    'Ley 3/2024 de Eficiencia Productiva y Competitividad Industrial.',
    'El marco de apoyo público a la eficiencia productiva.'],
  ['articulos_blog_muestreo', 'KEvajoXbLu5AJpfM0ynu', 'outline',
    'Norma UNE-EN ISO 9001:2025 (énfasis en evidencia y riesgos).',
    'Norma UNE-EN ISO 9001:2015 (énfasis en evidencia y riesgos).'],
  ['articulos_fichadas', 'NJrQdbOZrE5N71XbkwWm', 'content',
    '### Cálculo de rentabilidad en tiempo real por proyecto y operario\nDejar de mirar el retrovisor. Con **[Induly](https://induly.com/)**, el gerente de planta puede ver el coste real que consume una Orden de Fabricación mientras esta sigue en la línea, permitiendo correcciones tácticas inmediatas.',
    '### Coste de la jornada por proyecto y operario\nDejar de mirar el retrovisor. Con **[Induly](https://induly.com/)**, el gerente de planta puede ver las horas imputadas a cada proyecto u orden de fabricación y estimar su coste de mano de obra, permitiendo correcciones tácticas inmediatas.'],
  ['articulos_fichadas', 'NJrQdbOZrE5N71XbkwWm', 'outline',
    '### Cálculo de rentabilidad en tiempo real por proyecto y operario',
    '### Coste de la jornada por proyecto y operario'],
  ['articulos_fichadas', 'NJrQdbOZrE5N71XbkwWm', 'outline',
    '### Cómo recuperar el 4% del margen bruto mediante la detección de costes ocultos',
    '### Cómo recuperar margen mediante la detección de costes ocultos'],
  ['articulos_fichadas', 'NJrQdbOZrE5N71XbkwWm', 'content',
    '### Cómo recuperar el 4% del margen bruto mediante la detección de costes ocultos',
    '### Cómo recuperar margen mediante la detección de costes ocultos'],
];

(async () => {
  // backup
  const backup = {};
  for (const [coll, id] of FIXES) {
    const key = coll + '/' + id;
    if (backup[key]) continue;
    const snap = await db.collection(coll).doc(id).get();
    if (!snap.exists) { console.log('FATAL missing', key); process.exit(1); }
    backup[key] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-clase2-20261201.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs');

  // agrupar updates por doc
  const byDoc = {};
  let applied = 0; const failed = [];
  for (const [coll, id, field, oldS, newS] of FIXES) {
    const key = coll + '/' + id;
    const base = byDoc[key] || (byDoc[key] = { coll, id, updates: {} });
    const before = (field in base.updates) ? base.updates[field] : backup[key][field];
    const cnt = before.split(oldS).length - 1;
    if (cnt !== 1) { failed.push([key, field, 'count=' + cnt, oldS.slice(0, 60)]); continue; }
    base.updates[field] = before.split(oldS).join(newS);
    applied++;
  }
  for (const key of Object.keys(byDoc)) {
    const { coll, id, updates } = byDoc[key];
    await db.collection(coll).doc(id).update(updates);
    console.log('updated', key, Object.keys(updates).join(','));
  }
  console.log('applied:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  // read-back
  let ok = 0, bad = 0;
  for (const [coll, id, field, oldS, newS] of FIXES) {
    const snap = await db.collection(coll).doc(id).get();
    const v = snap.data()[field] || '';
    if (v.includes(newS) && !v.includes(oldS)) ok++;
    else { bad++; console.log('READBACK FAIL', coll, id, field, JSON.stringify(oldS.slice(0, 50))); }
  }
  console.log('read-back OK:', ok, '| BAD:', bad);
  process.exit(bad === 0 && failed.length === 0 ? 0 : 2);
})();
