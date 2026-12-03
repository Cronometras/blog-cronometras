#!/usr/bin/env node
// Tanda 5 — fixes de seguimiento (pendientes accionables de los revisores):
// verdad de producto (app sin video/MTM como oferta), CTA "(#)" -> prodcont.com,
// outline meta de REvamlq ES, outline QUyC ES (MTM-2/UAS), plantillas SVgE.
// Patron: backup -> assert-replace (old count==1) -> read-back.
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();
const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261203';

const REPLACES = [
  // a00ln ES — la valoración del ritmo no es inferior (regla 2026-10-06)
  ['articulos_cronometras', 'a00ln2QsVgQkg2KoGe9H', 'content',
    'En este contexto, el uso del cronómetro manual y la valoración subjetiva del ritmo de trabajo ("Rating") se han convertido en pasivos técnicos y legales.',
    'En este contexto, los estándares que exigen la máxima repetibilidad y defensa técnica se levantan a menudo con sistemas de tiempos predeterminados como MOST, que prescinden de la valoración del ritmo; esta última sigue siendo un método válido y ágil, aunque requiere cierto entrenamiento y criterio, como también lo requieren otros sistemas.',
    'La valoración del ritmo (apreciación sintética) no puede presentarse como pasivo ni como inferior (regla 2026-10-06).'],
  ['articulos_cronometras', 'a00ln2QsVgQkg2KoGe9H', 'content',
    '> La subjetividad es un riesgo que tu planta no puede permitirse. Solicita hoy un **diagnóstico de viabilidad MOST** con nuestros consultores expertos y transforma tu medición del trabajo en una ventaja competitiva.',
    '> ¿Busca estándares que no dependan de la valoración del ritmo? Solicite hoy un **diagnóstico de viabilidad MOST** con nuestros consultores expertos y convierta su medición del trabajo en una ventaja competitiva.',
    'Ídem: la valoración del ritmo no es un «riesgo»; además el tuteo choca con el registro de usted del ecosistema.'],
  ['articulos_cronometras', 'en-translation-a00ln2QsVgQkg2KoGe9H', 'content',
    'In this context, the use of the manual stopwatch and the subjective performance rating of work ("Rating") have become technical and legal liabilities.',
    'In this context, standards that demand maximum repeatability and technical defensibility are often built with predetermined time systems such as MOST, which dispense with performance rating; rating remains a valid and agile method, although it requires some training and judgment, as other systems do.',
    'Espejo EN: la valoración del ritmo no es pasivo ni inferior.'],
  ['articulos_cronometras', 'en-translation-a00ln2QsVgQkg2KoGe9H', 'content',
    '> Subjectivity is a risk your plant cannot afford. Request a **MOST feasibility diagnosis** today with our expert consultants and turn your work measurement into a competitive advantage.',
    '> Looking for standards that do not depend on performance rating? Request a **MOST feasibility diagnosis** today with our expert consultants and turn your work measurement into a competitive advantage.',
    'Espejo EN del CTA.'],

  // REvamlq ES — verdad de producto (Cronometras = app, sin video ni servicios MTM) + CTA
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content',
    'En **Cronometras**, integramos la captura de video directamente con plataformas de ingeniería de videoanálisis. Esto permite vincular el código de tiempo directamente al fragmento de video, creando una trazabilidad total. No hay "cajas negras"; cada segundo del tiempo estándar está respaldado por evidencia visual.',
    'En los estudios de video-análisis, la captura de video se vincula a plataformas de ingeniería de videoanálisis. Esto permite asociar el código de tiempo directamente al fragmento de video, creando una trazabilidad total. No hay "cajas negras"; cada segundo del tiempo estándar queda respaldado por evidencia visual.',
    'P1: la app Cronometras no integra captura de video ni plataformas de videoanálisis; se describe el flujo del estudio, no una función de la app.'],
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content',
    '*   **Cronometras** analiza y codifica remotamente.',
    '*   El equipo de ProdCont analiza y codifica remotamente.',
    'Cronometras es la app; el servicio de análisis remoto lo presta el equipo de consultoría (ProdCont).'],
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content',
    '*   Validación por analistas certificados MTM.',
    '*   Validación por analistas expertos en métodos y tiempos.',
    'Ofrecer validación «certificada MTM» = oferta comercial de PMTS (prohibida); se genériciza.'],
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content',
    '*   Entrega de un **"Kit Legal de Cumplimiento"** para blindar el estudio ante inspecciones o reclamaciones sindicales.',
    '*   Entrega de un **dossier documental** que respalda el estudio ante posibles requerimientos.',
    'El «Kit Legal» prometía blindaje legal sin fuente; se suaviza a entregable documental.'],
  ['articulos_cronometras', 'REvamlqHVcpJ8faA75Bt', 'content',
    '> [**Solicite una Auditoría Piloto de Ritmos mediante Video-Análisis con Cronometras**](#) y descubra el potencial oculto en sus procesos.',
    '> [**Solicite una Auditoría Piloto de Ritmos mediante Video-Análisis**](https://prodcont.com/) y descubra el potencial oculto en sus procesos.',
    'CTA con URL vacía "(#)" y atribución a la app; el servicio es de ProdCont.'],

  // REvamlq EN — espejos
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content',
    'At **Cronometras**, we integrate video capture directly with video-analysis engineering platforms. This makes it possible to link the time code directly to the video fragment, creating total traceability. There are no "black boxes"; every second of the standard time is backed by visual evidence.',
    'In video-analysis studies, the video capture is linked to video-analysis engineering platforms. This makes it possible to link the time code directly to the video fragment, creating total traceability. There are no "black boxes"; every second of the standard time is backed by visual evidence.',
    'P1 espejo EN: la app no integra captura de video.'],
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content',
    '*   **Cronometras** analyzes and codes remotely.',
    '*   The ProdCont team analyzes and codes remotely.',
    'Espejo EN: servicio de ProdCont, no de la app.'],
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content',
    '*   Validation by MTM-certified analysts.',
    '*   Validation by analysts expert in methods and time studies.',
    'Espejo EN: sin oferta «certificada MTM».'],
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content',
    '*   Delivery of a **"Legal Compliance Kit"** to protect the study against inspections or trade union claims.',
    '*   Delivery of a **documentation dossier** supporting the study against possible requirements.',
    'Espejo EN: sin promesa de blindaje legal.'],
  ['articulos_cronometras', 'en-translation-REvamlqHVcpJ8faA75Bt', 'content',
    '> [**Request a Pilot Audit of Times Using Video Analysis with Cronometras**](#) and discover the hidden potential in your processes.',
    '> [**Request a Pilot Audit of Times Using Video Analysis**](https://prodcont.com/) and discover the hidden potential in your processes.',
    'CTA con URL vacía; destino prodcont.com.'],

  // QUyC ES outline — mismo fix que en content
  ['articulos_cronometras', 'QUyC9hQh2fGRor81JrfU', 'outline',
    "### Eliminación de movimientos 'Caminar' (W) en análisis MTM-2 y MTM-UAS",
    "### Eliminación de movimientos 'Caminar' (W) en análisis MTM",
    'El código W no existe en MTM-2/UAS (fix ya aplicado en content).'],

  // SVgE ES — matiz de capacidad (plantillas: reutilizables, no «de toma de datos»)
  ['articulos_cronometras', 'SVgE0dA8HNcJNEvfDUc7', 'content',
    'La app permite crear **plantillas de toma de datos** que se ajustan a cada tipo de operación.',
    'La app permite crear **plantillas reutilizables** que se ajustan a cada tipo de operación.',
    'Capacidad no concluyente (hay plantillas de importación/BD, no «de toma de datos»): se matiza.'],
];

// outline ES de REvamlq: reescritura limpia (meta-editorial + cifras fabricadas)
const OUTLINE_REVA = `# Técnica Especializada #17: Video-análisis Industrial y Auditoría Forense de Tiempos (El Fin del Cronómetro Clásico)

## Del "Efecto Hawthorne" a la Precisión Digital: ¿Por qué Evolucionar?
### El Fin de la Subjetividad en el Ritmo de Trabajo (Rating)

## Integración Técnica: Video-Cronometría y Sistemas de Tiempos Predeterminados (STP)
### Análisis *Frame-by-Frame* y Therbligs
### Integración con Software de Fase 2 y 3

## Marco Legal y Normativo en España (Proyección 2025)
### RGPD y Principio de Proporcionalidad
### Transparencia Algorítmica y Ley Rider

## Impacto Directo en OEE y Productividad Técnica

## Implementación de la Técnica #17: La Solución CRONOMETRAS
### Fase 1: Captura POV (Point of View)
### Fase 2: Digitalización del Know-How
### Fase 3: Auditoría Remota Certificada

## Conclusiones: El Video como Activo Documental`;

(async () => {
  const keys = [...new Set(REPLACES.map(r => r[0] + '/' + r[1]))];
  keys.push('articulos_cronometras/REvamlqHVcpJ8faA75Bt');
  const backup = {};
  for (const key of [...new Set(keys)]) {
    const [coll, doc] = key.split('/');
    const snap = await db.collection(coll).doc(doc).get();
    if (!snap.exists) { console.log('FATAL missing', key); process.exit(1); }
    backup[key] = snap.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-followup-20261203.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs');

  let applied = 0; const failed = [];
  const byDoc = {};
  for (const [coll, doc, field, oldS, newS, reason] of REPLACES) {
    (byDoc[coll + '/' + doc] = byDoc[coll + '/' + doc] || { coll, doc, updates: {} });
    const b = backup[coll + '/' + doc];
    const before = (field in byDoc[coll + '/' + doc].updates) ? byDoc[coll + '/' + doc].updates[field] : b[field];
    if (typeof before !== 'string') { failed.push([doc, field, 'not a string', oldS.slice(0, 40)]); continue; }
    const cnt = before.split(oldS).length - 1;
    if (cnt !== 1) { failed.push([doc, field, 'count=' + cnt, oldS.slice(0, 60)]); continue; }
    byDoc[coll + '/' + doc].updates[field] = before.split(oldS).join(newS);
    applied++;
  }
  // reescritura del outline ES de REvamlq
  byDoc['articulos_cronometras/REvamlqHVcpJ8faA75Bt'].updates['outline'] = OUTLINE_REVA;

  for (const key of Object.keys(byDoc)) {
    const { coll, doc, updates } = byDoc[key];
    if (Object.keys(updates).length) await db.collection(coll).doc(doc).update(updates);
    console.log('updated', key, Object.keys(updates).join(','));
  }
  console.log('applied:', applied, '| failed:', failed.length);
  for (const f of failed) console.log('FAIL', JSON.stringify(f));

  // read-back
  let ok = 0, bad = 0;
  for (const [coll, doc, field, oldS, newS] of REPLACES) {
    const snap = await db.collection(coll).doc(doc).get();
    const v = (snap.data() || {})[field] || '';
    const newOk = newS === '' ? !v.includes(oldS) : v.includes(newS);
    const oldGone = !v.includes(oldS);
    if (newOk && oldGone) ok++;
    else { bad++; console.log('READBACK-FAIL', doc, field, JSON.stringify(oldS.slice(0, 50))); }
  }
  const snapO = await db.collection('articulos_cronometras').doc('REvamlqHVcpJ8faA75Bt').get();
  const o = snapO.data().outline || '';
  if (o === OUTLINE_REVA && !o.includes('Keyword') && !o.includes('Meta')) ok++;
  else { bad++; console.log('READBACK-FAIL outline REvamlq'); }
  console.log('read-back OK:', ok, '| BAD:', bad);
  process.exit(failed.length || bad ? 1 : 0);
})();
