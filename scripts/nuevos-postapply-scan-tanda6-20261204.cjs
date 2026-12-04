#!/usr/bin/env node
// Tanda 6 (2026-12-04): (a) dump de los 20 docs tocados tras apply; (b) scan de
// patrones de CLASE descubiertos hoy en TODAS las colecciones (sin tocar nada).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261204';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];
const DOCS = [
  'articulo-14-comparativa-pmts-mtm-most-mt', 'en-translation-articulo-14-comparativa-pmts-mtm-most-mt',
  'articulo-17-cronoanalisis-envasado-bebid', 'en-translation-articulo-17-cronoanalisis-envasado-bebid',
  'articulo-19-cronoanalisis-paradas-progra', 'en-translation-articulo-19-cronoanalisis-paradas-progra',
  'articulo-22-cronoanalisis-centros-datos-', 'en-translation-articulo-22-cronoanalisis-centros-datos-',
  'articulo-27-cronoanalisis-cooperativas-a', 'en-translation-articulo-27-cronoanalisis-cooperativas-a',
  'articulo-5-cronoanalisis-mantenimiento-a', 'en-translation-articulo-5-cronoanalisis-mantenimiento-a',
  'articulo-6-cronoanalisis-mantenimiento-f', 'en-translation-articulo-6-cronoanalisis-mantenimiento-f',
  'articulo-7-cronoanalisis-baterias-litio', 'en-translation-articulo-7-cronoanalisis-baterias-litio',
  'articulo-8-cronoanalisis-mantenimiento-s', 'en-translation-articulo-8-cronoanalisis-mantenimiento-s',
  'articulo_55_1780041846', 'en-translation-articulo_55_1780041846',
];

// patrones de clase descubiertos hoy (hallazgos P1/P2 de los revisores)
const CLASS_PATTERNS = [
  'MTS Canada', 'MTS Pro', 'MTM-H', 'IEC 62271-102:2021', 'M.A.602',
  'Tippett (1935)', 'Gran Revisión de Serie', 'MTM 90/120',
  'Inspección Técnica del Vehículo ferroviario', '385 observaciones como mínimo',
];

(async () => {
  // (a) dump post-apply
  const dump = {};
  for (const id of DOCS) {
    const snap = await db.collection('articulos_cronometras').doc(id).get();
    if (!snap.exists) { console.log('MISSING', id); continue; }
    const d = snap.data();
    dump[id] = { topic: d.topic, slug: d.slug, description: d.description || '', content: d.content || '', outline: d.outline || '' };
    fs.writeFileSync(path.join(OUT, `postapply-${id}.content.txt`), d.content || '');
    if (d.description) fs.writeFileSync(path.join(OUT, `postapply-${id}.description.txt`), d.description);
    if (d.outline) fs.writeFileSync(path.join(OUT, `postapply-${id}.outline.txt`), d.outline);
  }
  fs.writeFileSync(path.join(OUT, 'postapply-dump.json'), JSON.stringify(dump, null, 1));
  console.log('dump post-apply:', Object.keys(dump).length, 'docs');

  // (b) scan de patrones de clase en TODAS las colecciones
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    for (const doc of snap.docs) {
      const d = doc.data();
      const text = [d.content, d.description, d.outline, d.topic, d.titulo].filter(x => typeof x === 'string').join('\n');
      for (const p of CLASS_PATTERNS) {
        const cnt = text.split(p).length - 1;
        if (cnt > 0) console.log('CLASS-HIT', c, doc.id, '|', p, '| count=' + cnt);
      }
    }
  }
  console.log('scan de clase terminado');
  process.exit(0);
})();
