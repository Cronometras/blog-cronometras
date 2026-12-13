#!/usr/bin/env node
// Newscan 2026-12-13 (tanda 14 de plan_nuevos): inventario de las 4 colecciones
// + diff contra el inventario de la tanda 13 (revision-20261212).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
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

  try {
    const prev = JSON.parse(fs.readFileSync('/home/ubuntu/.hermes/cache/scratch/revision-20261212/newscan-inventory.json', 'utf8'));
    for (const c of COLL) {
      const prevIds = new Set((prev[c] || []).map(x => x.id));
      const nuevos = (inv[c] || []).filter(x => !prevIds.has(x.id));
      console.log('DIFF', c, 'nuevos=' + nuevos.length);
      for (const n of nuevos) console.log('  NUEVO', n.id, '|', String(n.topic || '').slice(0, 70), '| status=', n.status);
    }
    // docs que DESAPARECIERON (retirados por otros jobs) — solo informativo
    for (const c of COLL) {
      const nowIds = new Set((inv[c] || []).map(x => x.id));
      const gone = (prev[c] || []).filter(x => !nowIds.has(x.id));
      if (gone.length) {
        console.log('GONE', c, gone.length);
        for (const g of gone) console.log('  DESAPARECIDO', g.id, '|', String(g.topic || '').slice(0, 60));
      }
    }
  } catch (e) { console.log('sin inventario previo para diff:', e.message); }
  process.exit(0);
})();
