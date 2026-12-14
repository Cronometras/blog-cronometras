// Dry-run barrido (d2) t15: frases curadas de claims «inalterable/inmutable» sobre producto
// en campos content/descripcion de articulos_fichadas. Solo reporta.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

// frases candidatas (multi-palabra, unicas por contexto)
const FRASES = [
  'trazabilidad digital inalterable',
  'trazabilidad digital inmutable',
  'trazabilidad inalterable',
  'trazabilidad inmutable',
  'registro inalterable',
  'registro inmutable',
  'registro técnico inalterable',
  'historial inmutable',
  'datos inalterables',
  'datos inmutables',
  'datos inmutables y sellados',
  'sello digital único e inalterable',
  'huella digital única e inalterable',
  'caja negra" inmutable',
  'sistema criptográfico inmutable',
  'sistemas digitales inmutables',
  'Audit Trail (rastro de auditoría) inmutable',
  'Audit Trail (Pista de Auditoría) Inmutable',
  'Registro de auditoría inmutable',
  'certificación de inmutabilidad',
  'certificado de trazabilidad completa e inalterable',
  'prueba judicial irrefutable',
  'prueba pericial inalterable',
  'prueba es irrefutable',
  'veraces e inalterables',
  'priorización de tareas sea inmutable',
  'Trazabilidad Total:** Logs inmutables',
  'Integridad Inmutable con Hash SHA-256',
  'datos deben ser **inmutables',
  'huella digital SHA-256 y por qué es inmutable',
  'veraz e inalterable',
  'son inalterables',
  'No Repudio',
  'no repudio',
];

(async () => {
  const snap = await db.collection('articulos_fichadas').get();
  let total = 0;
  for (const x of snap.docs) {
    const d = x.data();
    for (const f of ['content', 'descripcion', 'description']) {
      const txt = d[f] || '';
      for (const frase of FRASES) {
        let i = txt.indexOf(frase);
        while (i !== -1) {
          total++;
          const s = Math.max(0, i - 100), e = Math.min(txt.length, i + frase.length + 100);
          console.log(`DOC ${x.id} | ${f} | FRASE: ${frase}`);
          console.log('   CTX:', txt.slice(s, e).replace(/\n/g, ' '));
          i = txt.indexOf(frase, i + frase.length);
        }
      }
    }
  }
  console.log('TOTAL OCURRENCIAS:', total);
  process.exit(0);
})();
