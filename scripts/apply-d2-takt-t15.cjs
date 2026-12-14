// Aplicacion barrido (d2) t15 + fixes del articulo takt — articulos_fichadas
// Patron: backup previo -> assert-replace acumulativo (UN update por doc) -> read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261214';
const TAKT = 'articulo-53-takt-time-que-es-como-se-cal';

// [docId, oldString, newString]
const FIXES = [
  // --- articulo takt (novedad del cron editorial 2026-12-14) ---
  [TAKT, 'sin contar la penalización por agotar el límite de horas extraordinarias a mitad de trimestre.',
        'sin contar el sobrecoste que el convenio colectivo pueda fijar para las horas extraordinarias ni el riesgo de exceder el límite legal anual.'],
  [TAKT, '[directorio de Asetemyt](https://asetemyt.com/directorio)',
        '[directorio de Asetemyt](https://asetemyt.com/directorio/)'],
  // --- barrido (d2): claims «inalterable/inmutable» sobre producto -> sellado/detectable ---
  ['424cwFG1ZHIixoZb3KWG', 'No existe un registro inmutable de quién, cuándo y por qué se modificó un cuadrante.',
        'No existe un registro sellado de quién, cuándo y por qué se modificó un cuadrante.'],
  ['6sfXNO1zYp535meURox0', 'Generamos una trazabilidad digital inmutable.',
        'Generamos una trazabilidad digital sellada, en la que cualquier alteración queda detectada.'],
  ['8aaF68lBVVn7zAfbqxD8', 'es demostrar que ese dato es veraz e inalterable.',
        'es demostrar que ese dato es veraz y que cualquier alteración quedaría detectada.'],
  ['8aaF68lBVVn7zAfbqxD8', 'El resultado es una **trazabilidad digital inalterable**.',
        'El resultado es una **trazabilidad digital sellada**, en la que cualquier alteración queda detectada.'],
  ['BJrgIpTUsdIuUA7Hv0it', 'confían en los datos de productividad porque saben que son inalterables.',
        'confían en los datos de productividad porque cualquier alteración queda detectada.'],
  ['Cbpik2GXviOwzLZI074z', 'La tendencia regulatoria y jurisprudencial avanza hacia la exigencia de que los registros sean **inmutables**.',
        'La tendencia regulatoria y jurisprudencial avanza hacia la exigencia de registros íntegros y trazables.'],
  ['Cbpik2GXviOwzLZI074z', '### ¿Qué es la huella digital SHA-256 y por qué es inmutable?',
        '### ¿Qué es la huella digital SHA-256 y por qué permite detectar alteraciones?'],
  ['Cbpik2GXviOwzLZI074z', 'al blindar a la empresa con registros inmutables SHA-256.',
        'al blindar a la empresa con registros sellados mediante SHA-256.'],
  ['DR6rmZoeqTGHUJqnW0GZ', 'No solo gestiona la eficiencia, sino que asegura que la priorización de tareas sea inmutable.',
        'No solo gestiona la eficiencia, sino que deja sellada la priorización de tareas.'],
  ['DR6rmZoeqTGHUJqnW0GZ', 'la empresa puede presentar un registro técnico inalterable que demuestra que las decisiones',
        'la empresa puede presentar un registro técnico sellado que permite demostrar que las decisiones'],
  ['DnwHYWchr5pcXEEdodR8', 'Esto convierte al sistema en una auténtica **"caja negra" inmutable**.',
        'Esto convierte al sistema en una auténtica **"caja negra" sellada**.'],
  ['DnwHYWchr5pcXEEdodR8', 'a favor de un sistema criptográfico inmutable no es una simple actualización',
        'a favor de un sistema de sellado criptográfico no es una simple actualización'],
  ['FDCON677a6tjgMRM9GLY', 'por qué la productividad real hoy requiere datos inmutables (SHA-256)',
        'por qué la productividad real hoy requiere datos sellados (SHA-256)'],
  ['FDCON677a6tjgMRM9GLY', 'Con un sistema inmutable, cuenta con un elemento de prueba sólido',
        'Con un sistema de sellado criptográfico, cuenta con un elemento de prueba sólido'],
  ['GnRoQdDfHp9BdmmP4RI3', '### Audit Trail (Pista de Auditoría) Inmutable',
        '### Audit Trail (Pista de Auditoría) Sellada'],
  ['GnRoQdDfHp9BdmmP4RI3', 'falta de huella digital (logs inmutables)',
        'falta de huella digital (logs sellados)'],
  ['IsoKIZyxcxtOV6fVo9h7', 'Un registro inalterable es lo que permite sostener la posición de la empresa.',
        'Un registro sellado, en el que cualquier alteración queda detectada, es lo que permite sostener la posición de la empresa.'],
  ['N0sRWLfewijyiUQklpiz', 'Registro de auditoría inmutable\n\nCada operación',
        'Registro de auditoría sellado\n\nCada operación'],
  ['OjqQYHjdqSzEhVRvCMRO', 'Este historial inmutable es exactamente lo que exige la Inspección de Trabajo para validar la fiabilidad del sistema.',
        'Este historial de cambios, sellado y comprobable, es lo que permite a la Inspección de Trabajo validar la fiabilidad del sistema.'],
  ['Z6Ub3xIkucM6Rk3DW1pM', 'a sistemas digitales inmutables.',
        'a sistemas digitales sellados.'],
  ['ZV5pnMVSUeJvEJTsSiGj', 'se basa en datos inmutables y sellados, eliminando',
        'se basa en datos sellados, eliminando'],
  ['hbFV9bfVFNJZQKD7msvz', 'La Inspección de Trabajo exige bajo el artículo 34.9 del Estatuto de los Trabajadores que los registros sean veraces e inalterables.',
        'La Inspección de Trabajo exige, bajo el artículo 34.9 del Estatuto de los Trabajadores, el registro diario de jornada con el horario concreto de inicio y finalización, conservado durante cuatro años.'],
  ['hbFV9bfVFNJZQKD7msvz', 'Induly genera un **Audit Trail (rastro de auditoría)** inmutable.',
        'Induly genera un **Audit Trail (rastro de auditoría)** sellado.'],
  ['pGTi93gK9aYFicsd5SDP', 'Lo que su planta necesita es visibilidad inmediata y datos inalterables.',
        'Lo que su planta necesita es visibilidad inmediata y datos sellados.'],
  ['pGTi93gK9aYFicsd5SDP', 'con certificación de inmutabilidad del dato.',
        'con sellado criptográfico del dato.'],
  ['pGTi93gK9aYFicsd5SDP', 'con certificación de inmutabilidad.',
        'con sellado criptográfico.'],
  ['r6u1TzbpYHduRDZDmotH', 'Integridad Inmutable con Hash SHA-256**',
        'Integridad Comprobable con Hash SHA-256**'],
  ['r6u1TzbpYHduRDZDmotH', 'Este hash actúa como una huella digital única e inalterable.',
        'Este hash actúa como una huella digital única que hace detectable cualquier alteración posterior.'],
  ['rHrZxQT3a2TWZ3AQNdio', '**Trazabilidad inalterable:** Los registros no pueden ser modificados retroactivamente sin dejar constancia',
        '**Trazabilidad sellada:** Los registros no pueden ser modificados retroactivamente sin dejar constancia'],
  ['rHrZxQT3a2TWZ3AQNdio', '**No Repudio (Identificación Inequívoca):**',
        '**Identificación Inequívoca (Atribución de Autoría):**'],
  ['rHrZxQT3a2TWZ3AQNdio', 'el sistema debe guardar un registro inalterable del dato original',
        'el sistema debe guardar un registro sellado del dato original'],
  ['s6t3SyAwo8Cbxi37jw87', '### **El sello digital inalterable**',
        '### **El sello digital que detecta alteraciones**'],
  ['s6t3SyAwo8Cbxi37jw87', 'crea un **sello digital único e inalterable** para el conjunto de datos',
        'crea un **sello digital único** para el conjunto de datos'],
  ['s6t3SyAwo8Cbxi37jw87', 'poder presentar un certificado de trazabilidad completa e inalterable de todo el proceso',
        'poder presentar una trazabilidad completa y sellada de todo el proceso'],
  ['u7dmCwZC1MrTDaWYrxj5', 'ha evolucionado sus criterios: los datos deben ser **inmutables, accesibles y trazables**.',
        'ha evolucionado sus criterios: los registros deben ser fiables, accesibles y trazables, y su integridad poder comprobarse.'],
  ['xxzievwBPlOWpMHy1TCg', 'sino *cómo* se garantiza que ese registro es inalterable y fiable.',
        'sino *cómo* se garantiza la integridad y la fiabilidad de ese registro.'],
  ['xxzievwBPlOWpMHy1TCg', 'se resuelve consultando una única fuente de verdad, con datos inmutables.',
        'se resuelve consultando una única fuente de verdad, con datos sellados.'],
  ['Eqy8ZUGt68rW3HNxXdZQ', 'Sin un registro robusto e inmutable, la empresa se expone',
        'Sin un registro robusto y sellado, la empresa se expone'],
  ['Eqy8ZUGt68rW3HNxXdZQ', '**Audit Trail (rastro de auditoría)** inmutable.',
        '**Audit Trail (rastro de auditoría)** sellado.'],
  ['tFdzSYTkyMfTh5HcXFEs', 'La seguridad jurídica es binaria: o el dato es inalterable, o no lo es.',
        'La seguridad jurídica es binaria: o la integridad del dato es comprobable, o no lo es.'],
  ['wwBWraPZqHNEysTbBvNi', 'Para que un registro sea prueba válida en un juicio, debe ser inalterable.',
        'Para que un registro sea prueba válida en un juicio, debe estar sellado y permitir comprobar su integridad.'],
  ['5e4BRLJr72Oqf7XWjKXu', 'que exige un registro diario de jornada que sea objetivo, fiable y, sobre todo, inmutable.',
        'que exige un registro diario de jornada con el horario concreto de inicio y finalización de cada persona trabajadora.'],
  ['5e4BRLJr72Oqf7XWjKXu', 'Los datos no pueden ser modificables',
        'Los datos no pueden alterarse sin que la alteración quede detectada'],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const byDoc = {};
  for (const [id, oldS, newS] of FIXES) (byDoc[id] = byDoc[id] || []).push([oldS, newS]);

  // 1) BACKUP de todos los docs afectados
  const backup = {};
  for (const id of Object.keys(byDoc)) {
    const doc = await db.collection('articulos_fichadas').doc(id).get();
    if (!doc.exists) { console.log('MISSING DOC', id); process.exit(1); }
    backup[id] = doc.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-fichadas-t15-20261214.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs');

  // 2) ASSERT-REPLACE acumulativo, UN update por doc
  const results = [];
  for (const [id, pairs] of Object.entries(byDoc)) {
    let cur = backup[id].content || '';
    const applied = [];
    for (const [oldS, newS] of pairs) {
      const n = cur.split(oldS).length - 1;
      if (n === 0) { results.push({ id, old: oldS.slice(0, 60), status: 'MISS' }); continue; }
      if (n > 1) results.push({ id, old: oldS.slice(0, 60), status: 'MULTI:' + n });
      cur = cur.split(oldS).join(newS);
      applied.push([oldS, newS]);
    }
    if (applied.length) {
      await db.collection('articulos_fichadas').doc(id).update({ content: cur });
      results.push({ id, status: 'UPDATED', n: applied.length });
    }
  }

  // 3) READ-BACK
  let ok = 0, bad = 0;
  for (const [id, pairs] of Object.entries(byDoc)) {
    const doc = await db.collection('articulos_fichadas').doc(id).get();
    const cur = doc.data().content || '';
    for (const [oldS, newS] of pairs) {
      const hasNew = cur.includes(newS);
      const hasOld = cur.includes(oldS);
      if (hasNew && !hasOld) ok++;
      else { bad++; results.push({ id, old: oldS.slice(0, 60), status: 'READBACK_FAIL new=' + hasNew + ' old=' + hasOld }); }
    }
  }
  fs.writeFileSync(path.join(OUT, 'apply-t15-results.json'), JSON.stringify(results, null, 1));
  console.log('READ-BACK ok:', ok, 'bad:', bad);
  for (const r of results) {
    if (r.status !== 'UPDATED') console.log('RES', r.id, '|', r.status, '|', r.old);
  }
  const upd = results.filter(r => r.status === 'UPDATED');
  console.log('DOCS UPDATED:', upd.length);
  process.exit(bad ? 2 : 0);
})();
