#!/usr/bin/env node
// Tanda 8 (2026-12-06): crear el espejo Firestore faltante del artículo
// «Consultoría estratégica para empresas industriales» (publicado por el cron
// editorial solo en public/data/articles.json). Esquema = doc reciente de la
// colección. Read-back posterior.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const articles = JSON.parse(fs.readFileSync('/home/ubuntu/projects/asetemyt/public/data/articles.json', 'utf8'));
const entry = articles.find(a => a.slug === 'consultoria-estrategica-empresas-industriales');
if (!entry) { console.log('FATAL: entrada no encontrada en articles.json'); process.exit(1); }
console.log('entrada encontrada:', entry.title.slice(0, 60), '| content words:', entry.content.split(/\s+/).length);

const docId = 'consultoria-estrategica-empresas-industriales';

(async () => {
  const ref = db.collection('articulos_asetemyt').doc(docId);
  const exists = await ref.get();
  if (exists.exists) { console.log('YA EXISTE, no se toca:', docId); process.exit(1); }

  const doc = {
    title: entry.title,
    topic: entry.topic || entry.title,
    content: entry.content,
    excerpt: entry.excerpt || '',
    status: entry.status || 'published',
    projectId: 'asetemyt',
    createdAt: entry.createdAt || Date.now(),
    publishedAt: admin.firestore.Timestamp.fromDate(new Date(entry.publishedAt)),
    keywords: entry.keywords || [],
    tags: entry.tags || [],
    slug: entry.slug,
    coverImage: entry.coverImage || '',
    imageUrl: entry.imageUrl || '',
  };
  await ref.set(doc);
  console.log('doc creado:', docId);

  const rb = await ref.get();
  const d = rb.data();
  const okTitle = d.title === doc.title;
  const okContent = d.content === doc.content;
  const okSlug = d.slug === doc.slug;
  console.log('read-back: title=' + okTitle, 'content=' + okContent, 'slug=' + okSlug, 'status=' + d.status, 'words=' + d.content.split(/\s+/).length);
  const snap = await db.collection('articulos_asetemyt').get();
  console.log('total articulos_asetemyt tras crear:', snap.size);
  process.exit(okTitle && okContent && okSlug ? 0 : 1);
})();
