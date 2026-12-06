#!/usr/bin/env node
// Verificacion tanda 7 (2026-12-05): URLs de los 20 docs en dist local y en produccion.
// Fase 1 (local): deriva URL por doc (slug field o slugify(topic)), elige marcador
//   'new' presente en el HTML y fragmento 'old' ausente.
// Fase 2 (--prod): 200 + marcador presente + old ausente + imagenes 200 + sitemap.
const fs = require('fs');
const path = require('path');

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261205';
const ROOT = '/home/ubuntu/projects/blog-cronometras';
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

function slugify(text) {
  return text.toString().toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

function plain(s) {
  return s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>#]/g, '').replace(/\s+/g, ' ').trim();
}

function fragCandidates(finding, want) {
  // want: 'new' | 'old' -> fragmentos planos de 40-90 chars
  const t = plain(finding[want] || '');
  const out = [];
  const parts = t.split(/(?<=[.;:?])\s+/);
  for (const p of parts) {
    const s = p.trim();
    if (s.length >= 40 && !/[<>{}\\]/.test(s)) out.push(s.slice(0, 90));
    if (out.length >= 3) break;
  }
  return out;
}

(async () => {
  const findings = [];
  for (const t of ['findings-a.json', 'findings-b.json', 'findings-c.json', 'findings-d.json', 'findings-e.json']) {
    findings.push(...JSON.parse(fs.readFileSync(path.join(OUT, t), 'utf8')));
  }
  const byDoc = {};
  for (const f of findings) (byDoc[f.doc_id] = byDoc[f.doc_id] || []).push(f);

  const backup = JSON.parse(fs.readFileSync(path.join(OUT, 'backup-apply-20261205.json'), 'utf8'));
  const plan = [];
  for (const id of DOCS) {
    const isEN = id.startsWith('en-translation-');
    const d = backup[id];
    const slugPart = isEN ? (d.slug || '').replace(/^en\//, '') : slugify(d.topic || d.titulo || '');
    const lang = isEN ? 'en' : 'es';
    const url = `https://cronometras.com/${lang}/blog/${slugPart}/`;
    const localHtmlPath = path.join(ROOT, 'dist', lang, 'blog', slugPart, 'index.html');
    let marker = null, oldFrag = null;
    const html = fs.existsSync(localHtmlPath) ? fs.readFileSync(localHtmlPath, 'utf8') : null;
    if (html) {
      for (const f of (byDoc[id] || [])) {
        for (const c of fragCandidates(f, 'new')) {
          if (html.includes(c)) { marker = c; break; }
        }
        if (marker) {
          for (const c of fragCandidates(f, 'old')) {
            if (!html.includes(c)) { oldFrag = c; break; }
          }
          break;
        }
      }
    }
    plan.push({ id, url, localHtmlPath, localExists: !!html, marker, oldFrag });
    console.log(id, '|', url, '| local=', !!html, '| marker=', marker ? 'OK' : 'NONE', '| oldFrag=', oldFrag ? 'OK' : 'NONE');
  }
  fs.writeFileSync(path.join(OUT, 'prod-urls-tanda7.json'), JSON.stringify(plan, null, 1));

  if (!process.argv.includes('--prod')) {
    const bad = plan.filter(p => !p.localExists || !p.marker).length;
    console.log('LOCAL: urls=', plan.length, 'problematicas=', bad);
    process.exit(0);
  }

  // ---- fase produccion ----
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  let ok = 0, fail = 0;
  for (const p of plan) {
    await sleep(300);
    try {
      const r = await fetch(p.url + '?cb=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const html = await r.text();
      const markerOK = p.marker ? html.includes(p.marker) : false;
      const oldGone = p.oldFrag ? !html.includes(p.oldFrag) : true;
      // imagenes
      const imgs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m => m[1])
        .filter(s => (s.startsWith('/') || s.startsWith('http')) && !s.includes('${') && !s.includes('`'));
      let imgBad = [];
      for (const src of [...new Set(imgs)].slice(0, 8)) {
        const abs = src.startsWith('http') ? src : 'https://cronometras.com' + src;
        try {
          const ir = await fetch(abs + (abs.includes('?') ? '&' : '?') + 'cb=' + Date.now(), { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } });
          const ct = ir.headers.get('content-type') || '';
          if (ir.status !== 200 || !ct.startsWith('image')) imgBad.push(src + ' -> ' + ir.status + ' ' + ct);
        } catch (e) { imgBad.push(src + ' ERR ' + e.message); }
      }
      const pass = r.status === 200 && markerOK && oldGone && imgBad.length === 0;
      console.log(pass ? 'PROD-OK ' : 'PROD-FAIL', p.url, 'status=' + r.status, 'marker=' + markerOK, 'oldGone=' + oldGone, 'imgs=' + (imgBad.length ? imgBad.join(' ; ') : 'ok'));
      pass ? ok++ : fail++;
    } catch (e) { console.log('PROD-FAIL', p.url, 'ERR', e.message); fail++; }
  }
  // sitemap
  const sm = await fetch('https://cronometras.com/sitemap-0.xml?cb=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const smText = await sm.text();
  const smCT = sm.headers.get('content-type') || '';
  let inSitemap = 0;
  for (const p of plan) if (smText.includes(p.url)) inSitemap++;
  console.log('SITEMAP status=' + sm.status, 'contentType=' + smCT, 'urls en sitemap=' + inSitemap + '/' + plan.length);
  console.log('RESUMEN prod: ok=' + ok, 'fail=' + fail);
  process.exit(fail === 0 && inSitemap === plan.length ? 0 : 1);
})();
