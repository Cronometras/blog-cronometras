#!/usr/bin/env node
// Tanda 14 (2026-12-13) — barrido (d): verdad de producto (granularidad del sellado
// SHA-256 = por jornada, no por registro), «certificado»→«sellado», TSA como
// complemento opcional, vocabulario absoluto suavizado, fechas caducadas.
// Patrón: backup previo + assert-exactly-once + un update por doc + read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261213';
fs.mkdirSync(OUT, { recursive: true });
const COLL = 'articulos_fichadas';

// [id, field, old, new]
const EDITS = [
  ['424cwFG1ZHIixoZb3KWG', 'content',
   `Es un algoritmo que genera una "huella digital" única e irrepetible para cada registro de jornada (p. ej., el fichaje de entrada de un trabajador a las 06:02 del día X). Si se modifica un solo bit de ese registro (cambiar "06:02" por "06:03"), la huella hash cambia por completo.`,
   `Es un algoritmo que genera una "huella digital" única e irrepetible para el conjunto de registros de cada jornada (fichajes, tareas y partes del día X). Si se modifica un solo bit de cualquiera de esos registros (por ejemplo, cambiar "06:02" por "06:03" en un fichaje de entrada), la huella hash cambia por completo.`],
  ['424cwFG1ZHIixoZb3KWG', 'content',
   `Ante un juez o un inspector, se puede demostrar matemáticamente que el registro presentado es idéntico al original, sin alteraciones.`,
   `Ante un juez o un inspector, se puede comprobar de forma objetiva que los registros presentados son idénticos a los originales, sin alteraciones.`],
  ['424cwFG1ZHIixoZb3KWG', 'content',
   `*   **El sello de tiempo de tercera parte:** Combinado con el hash, un sello de tiempo certificado por una autoridad independiente prueba que el registro existía en una fecha y hora concretas, cerrando cualquier posibilidad de manipulación retroactiva.`,
   `*   **El sello de tiempo de tercera parte:** Como complemento del hash, cuando se busca máxima fehaciencia de la fecha, un sello de tiempo certificado por una autoridad independiente prueba que el registro existía en una fecha y hora concretas, cerrando cualquier posibilidad de manipulación retroactiva.`],
  ['tFdzSYTkyMfTh5HcXFEs', 'content',
   `Es un algoritmo criptográfico que genera una huella digital única para cada registro. Garantiza que un fichaje no ha sido modificado desde su creación, actuando como prueba técnica de integridad ante un tribunal o inspector.`,
   `Es un algoritmo criptográfico que genera una huella digital única sobre los registros de cada jornada. Permite comprobar que un fichaje no ha sido modificado desde su creación, actuando como prueba técnica de integridad ante un tribunal o inspector.`],
  ['PG5bZIKkFGWWptzfyL9W', 'content',
   `**Huella Digital:** Utiliza tecnología SHA-256 para garantizar la integridad de cada fichaje y cambio de estado, protegiendo a la empresa.`,
   `**Huella Digital:** Utiliza tecnología SHA-256 para proteger la integridad de los registros de cada jornada (fichajes y cambios de estado), dando seguridad a la empresa.`],
  ['ZPVGqSTKDjNXLIOpcIuK', 'content',
   `Contar con un registro certificado con SHA-256 protege a la empresa ante sanciones de la LISOS`,
   `Contar con un registro sellado con SHA-256 ayuda a la empresa a defenderse ante sanciones de la LISOS`],
  ['QFZFtWOlxhT8Qxk38Y3X', 'content',
   `Esto permite a Induly demostrar matemáticamente que el dato presentado al inspector hoy`,
   `Esto permite a Induly acreditar técnicamente que el dato presentado al inspector hoy`],
  ['u7dmCwZC1MrTDaWYrxj5', 'content',
   `3.  Así podemos demostrar matemáticamente que los datos guardados hoy son idénticos a los generados en el momento del fichaje.`,
   `3.  Así podemos acreditar técnicamente que los datos guardados hoy son idénticos a los generados en el momento del fichaje.`],
  ['FDCON677a6tjgMRM9GLY', 'content',
   `¿Por qué hablamos de criptografía en un entorno industrial? Porque es la única forma de garantizar el **no repudio**.`,
   `¿Por qué hablamos de criptografía en un entorno industrial? Porque es lo que permite acreditar la integridad y la autoría de los datos y detectar cualquier alteración posterior.`],
  ['FDCON677a6tjgMRM9GLY', 'content',
   `Hacia 2025, la convergencia entre RRHH y Operaciones es total.`,
   `Hoy en día, la convergencia entre RRHH y Operaciones es total.`],
  ['5e4BRLJr72Oqf7XWjKXu', 'content',
   `una tranquilidad legal y seguridad jurídica inquebrantable frente a las exigencias normativas`,
   `una tranquilidad legal y seguridad jurídica sólidas frente a las exigencias normativas`],
  ['jGIZJveak86R8DpIfBEj', 'content',
   `su compromiso inquebrantable con la integridad de datos a través de SHA-256`,
   `su compromiso firme con la integridad de datos a través de SHA-256`],
  ['26fRmxLLurafFnuPDEvB', 'content',
   `Pero la Inspección de Trabajo para 2025 ha evolucionado:`,
   `Pero la Inspección de Trabajo ha evolucionado:`],
  ['26fRmxLLurafFnuPDEvB', 'content',
   `Esto garantiza que el registro no ha sido manipulado por la empresa`,
   `Esto acredita que el registro no ha sido manipulado por la empresa`],
  ['GnRoQdDfHp9BdmmP4RI3', 'outline',
   `Cada fichaje crea una huella digital única e irreversible de 256 bits.`,
   `Cada jornada genera una huella digital única de 256 bits sobre el conjunto de sus registros.`],
  ['dWLqfflFgQH4wDIF0r0M', 'outline',
   `No espere a la inspección de 2025.`,
   `No espere a la próxima inspección.`],
  ['dWLqfflFgQH4wDIF0r0M', 'outline',
   `[Botón: Solicitar Auditoría de Tiempos y Demo Induly]`,
   `[Botón: Solicitar Demo de Induly]`],
];

(async () => {
  const ids = [...new Set(EDITS.map(e => e[0]))];
  const docs = {};
  for (const id of ids) {
    const snap = await db.collection(COLL).doc(id).get();
    if (!snap.exists) { console.log('FATAL missing doc', id); process.exit(1); }
    docs[id] = snap.data();
  }
  // 1. backup
  const backup = {};
  for (const id of ids) backup[id] = docs[id];
  fs.writeFileSync(path.join(OUT, 'backup-fichadas-t14-20261213.json'), JSON.stringify(backup, null, 1));
  console.log('backup OK:', ids.length, 'docs');

  // 2. assert + apply en memoria
  const pending = {};   // id -> { field: newValue }
  const applied = [];   // {id, field, old, new}
  const failed = [];
  for (const [id, field, oldS, newS] of EDITS) {
    const v = docs[id][field];
    if (typeof v !== 'string') { failed.push([id, field, 'campo no string']); continue; }
    const n = v.split(oldS).length - 1;
    if (n !== 1) { failed.push([id, field, `old aparece ${n} veces`]); continue; }
    pending[id] = pending[id] || {};
    const cur = pending[id][field] !== undefined ? pending[id][field] : v;
    pending[id][field] = cur.replace(oldS, newS);
    applied.push({ id, field, old: oldS, new: newS });
  }
  console.log('aplicables:', applied.length, '| fallidos:', failed.length);
  for (const f of failed) console.log('  FAIL', f[0], f[1], f[2]);

  // 3. un update por doc
  for (const id of Object.keys(pending)) {
    await db.collection(COLL).doc(id).update(pending[id]);
  }
  console.log('updates escritos:', Object.keys(pending).length);

  // 4. read-back
  let ok = 0, bad = 0;
  for (const a of applied) {
    const snap = await db.collection(COLL).doc(a.id).get();
    const v = snap.data()[a.field] || '';
    const hasNew = v.includes(a.new);
    const hasOld = v.includes(a.old);
    if (hasNew && !hasOld) { ok++; }
    else { bad++; console.log('  READBACK FAIL', a.id, a.field, 'new?', hasNew, 'old?', hasOld); }
  }
  console.log(`read-back: ${ok} OK / ${bad} FAIL de ${applied.length}`);
  process.exit(bad === 0 && failed.length === 0 ? 0 : 2);
})();
