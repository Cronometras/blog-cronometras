#!/usr/bin/env node
// Newscan + dump 2026-12-03 (tanda 5 de plan_nuevos): inventario de las 4 colecciones
// + dump de los 10 siguientes docs en-translation con sus gemelos ES.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261203';
const COLL = ['articulos_cronometras', 'articulos_blog_muestreo', 'articulos_fichadas', 'articulos_asetemyt'];

const TANDA = [
  'en-translation-PoNPLQRzrJ1cSx2lLL7G',
  'en-translation-QUyC9hQh2fGRor81JrfU',
  'en-translation-REvamlqHVcpJ8faA75Bt',
  'en-translation-SVgE0dA8HNcJNEvfDUc7',
  'en-translation-SqEEUp8uCyzraeGQ3R5C',
  'en-translation-VK9KQejQ1vCxgnSlnlg0',
  'en-translation-VtgXCcGH6hthmS6a5XkQ',
  'en-translation-WZ2LymhV9tSeBDh2hWzP',
  'en-translation-ZWH0wN3iInG5G8P2pmQK',
  'en-translation-a00ln2QsVgQkg2KoGe9H',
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

  // --- diff contra el inventario de ayer ---
  try {
    const prev = JSON.parse(fs.readFileSync('/home/ubuntu/.hermes/cache/scratch/revision-20261202/newscan-inventory.json', 'utf8'));
    for (const c of COLL) {
      const prevIds = new Set((prev[c] || []).map(x => x.id));
      const nuevos = (inv[c] || []).filter(x => !prevIds.has(x.id));
      console.log('DIFF', c, 'nuevos=' + nuevos.length);
      for (const n of nuevos) console.log('  NUEVO', n.id, '|', (n.topic || '').slice(0, 70), '| status=', n.status);
    }
  } catch (e) { console.log('sin inventario previo para diff:', e.message); }

  // --- dump de la tanda ---
  for (const id of TANDA) {
    const twin = id.replace(/^en-translation-/, '');
    for (const [tag, docId] of [['EN', id], ['ES', twin]]) {
      const snap = await db.collection('articulos_cronometras').doc(docId).get();
      if (!snap.exists) { console.log('MISSING', tag, docId); continue; }
      const d = snap.data();
      fs.writeFileSync(path.join(OUT, `${docId}.${tag}.fields.json`), JSON.stringify(d, null, 1));
      for (const f of ['content', 'outline', 'description', 'topic', 'titulo', 'title', 'author', 'keywords', 'categoria']) {
        if (typeof d[f] === 'string' && d[f].length) {
          fs.writeFileSync(path.join(OUT, `${docId}.${tag}.${f}.txt`), d[f]);
        }
      }
      console.log(tag, docId, '| topic=', (d.topic || d.titulo || '').slice(0, 60), '| words=', (d.content ? d.content.split(/\s+/).length : 0), '| slug=', d.slug || '-', '| author=', d.author || '-');
    }
  }
  process.exit(0);
})();
