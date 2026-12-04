#!/usr/bin/env node
// Newscan + dump 2026-12-04 (tanda 6 de plan_nuevos): inventario de las 4 colecciones
// + dump de los 10 siguientes docs en-translation con sus gemelos ES.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261204';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

const TANDA = [
  'en-translation-articulo-14-comparativa-pmts-mtm-most-mt',
  'en-translation-articulo-17-cronoanalisis-envasado-bebid',
  'en-translation-articulo-19-cronoanalisis-paradas-progra',
  'en-translation-articulo-22-cronoanalisis-centros-datos-',
  'en-translation-articulo-27-cronoanalisis-cooperativas-a',
  'en-translation-articulo-5-cronoanalisis-mantenimiento-a',
  'en-translation-articulo-6-cronoanalisis-mantenimiento-f',
  'en-translation-articulo-7-cronoanalisis-baterias-litio',
  'en-translation-articulo-8-cronoanalisis-mantenimiento-s',
  'en-translation-articulo_55_1780041846',
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  // --- newscan: ids + campos cortos de todas las colecciones ---
  const inv = {};
  for (const c of COLL) {
    const snap = await db.collection(c).get();
    inv[c] = snap.docs.map(x => {
      const d = x.data();
      return { id: x.id, topic: d.topic || d.titulo || null, slug: d.slug || null, status: d.status || null, createdAt: d.createdAt || null };
    });
    console.log(c, 'total=' + snap.size);
  }
  fs.writeFileSync(path.join(OUT, 'newscan-inventory.json'), JSON.stringify(inv, null, 1));

  // --- diff contra el inventario previo ---
  try {
    const prev = JSON.parse(fs.readFileSync('/home/ubuntu/.hermes/cache/scratch/revision-20261203/newscan-inventory.json', 'utf8'));
    for (const c of COLL) {
      const prevIds = new Set((prev[c] || []).map(x => x.id));
      const nuevos = (inv[c] || []).filter(x => !prevIds.has(x.id));
      console.log('DIFF', c, 'nuevos=' + nuevos.length);
      for (const n of nuevos) console.log('  NUEVO', n.id, '|', (n.topic || '').slice(0, 70), '| status=', n.status);
    }
  } catch (e) { console.log('sin inventario previo para diff:', e.message); }

  // --- dump de la tanda (con fallback por prefijo si el id literal no existe) ---
  const all = await db.collection('articulos_cronometras').get();
  const byId = new Map(all.docs.map(x => [x.id, x]));
  for (const id of TANDA) {
    const twin = id.replace(/^en-translation-/, '');
    for (const [tag, docId] of [['EN', id], ['ES', twin]]) {
      let snap = byId.get(docId);
      let realId = docId;
      if (!snap) {
        const cand = all.docs.filter(x => x.id.startsWith(docId.slice(0, 40)));
        if (cand.length === 1) { snap = cand[0]; realId = cand[0].id; }
        else { console.log('MISSING', tag, docId, 'candidatos=', cand.map(x => x.id)); continue; }
      }
      const d = snap.data();
      fs.writeFileSync(path.join(OUT, `${realId}.${tag}.fields.json`), JSON.stringify(d, null, 1));
      for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'author', 'keywords', 'categoria']) {
        if (typeof d[f] === 'string' && d[f].length) {
          fs.writeFileSync(path.join(OUT, `${realId}.${tag}.${f}.txt`), d[f]);
        }
      }
      console.log(tag, realId, '| topic=', (d.topic || d.titulo || '').slice(0, 60), '| words=', (d.content ? d.content.split(/\s+/).length : 0), '| slug=', d.slug || '-', '| author=', d.author || '-');
    }
  }
  process.exit(0);
})();
