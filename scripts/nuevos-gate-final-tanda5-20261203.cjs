#!/usr/bin/env node
// Gate final tanda 5: grep de patrones prohibidos sobre los 21 docs tocados (en vivo).
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const DOCS = [];
for (const base of ['PoNPLQRzrJ1cSx2lLL7G','QUyC9hQh2fGRor81JrfU','REvamlqHVcpJ8faA75Bt','SVgE0dA8HNcJNEvfDUc7','SqEEUp8uCyzraeGQ3R5C','VK9KQejQ1vCxgnSlnlg0','VtgXCcGH6hthmS6a5XkQ','WZ2LymhV9tSeBDh2hWzP','ZWH0wN3iInG5G8P2pmQK','a00ln2QsVgQkg2KoGe9H']) {
  DOCS.push(['articulos_cronometras', base]);
  DOCS.push(['articulos_cronometras', 'en-translation-' + base]);
}
DOCS.push(['articulos_fichadas', 'articulo-49-fichaje-industria-farmaceuti']);

const PATS = [
  ['OLTA', /OLTA/],
  ['TribunalArbitraje', /Tribunal de Arbitraje/],
  ['MTM90120', /90\s*\/\s*120/],
  ['pasivosTecnicos', /pasivos técnicos/],
  ['subjetividadRiesgo', /[Ll]a subjetividad es un riesgo/],
  ['CTAvacia', /\]\(#\)/],
  ['byline', /Cronometras\s+[Tt]eam/],
  ['MTMcertif', /certificados MTM|MTM-certified/],
  ['metaDesc', /Meta Descripción|Meta Título|Meta Description/],
  ['keywordColon', /\*\*Keyword/],
  ['callToAction', /Call to Action/],
  ['http200', /HTTP\s*200/],
  ['curl', /curl/],
  ['qaOK', /[✅❌]/],
  ['anonimizad', /anonimizad/],
  ['MiguelCano', /Miguel Cano/],
  ['fundador', /fundador/],
  ['OITv4', /OIT v4/],
  ['verifEjecutada', /VERIFICACIÓN EJECUTADA|verificación ejecutada/],
  ['crossSelling', /[Cc]ross-[Ss]elling/],
  ['frontmatterWord', /Frontmatter/],
  ['19checks', /19 checks/],
  ['estudioSimuladoMal', /caso anonimizado/],
  ['tomasFijas', /1\.111 tomas|1,111 tomas|400 tomas/],
  ['ModoMTM', /Modo MTM/],
];

(async () => {
  let totalHits = 0;
  for (const [coll, doc] of DOCS) {
    const snap = await db.collection(coll).doc(doc).get();
    const d = snap.data() || {};
    for (const field of ['content', 'outline', 'description', 'topic', 'titulo', 'title']) {
      const v = d[field];
      if (typeof v !== 'string' || !v.length) continue;
      for (const [name, re] of PATS) {
        const m = v.match(new RegExp(re.source, 'g'));
        if (m) {
          totalHits += m.length;
          const i = v.search(re);
          console.log(`HIT ${doc}|${field}|${name} x${m.length}: ...${v.slice(Math.max(0, i-60), i+80).replace(/\n/g, ' ')}...`);
        }
      }
    }
  }
  console.log('TOTAL HITS:', totalHits);
  process.exit(0);
})();
