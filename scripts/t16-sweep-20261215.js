// Tanda 16 (2026-12-15) — fixes de rigor en articulos_cronometras
// (A) barrido d2-ext: vocabulario hash/absolutista (irrefutable/inalterable/inmutable)
// (B) A11 valoración sintética: framing «subjetiva/inferior» de PTS vs apreciación del ritmo
// (C) A4 oferta: CTAs de auditorías/diagnósticos PMTS/«ingenieros certificados» → estudio de tiempos (ProdCont)
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const OUT = '/home/ubuntu/.hermes/cache/scratch/revision-20261215';
const C = 'articulos_cronometras';

// [docId, oldString, newString]
const FIXES = [
  // ---------- (A) vocabulario hash/absolutista ----------
  ['1VQyV54dvMoBHMO6gZbd', 'para trabajar con datos irrefutables, facilitando', 'para trabajar con datos objetivos y reproducibles, facilitando'],
  ['en-translation-1VQyV54dvMoBHMO6gZbd', 'to work with irrefutable data, enabling', 'to work with objective, reproducible data, enabling'],
  ['3QxDh2dOOaU1Avq4Y4ww', 'la matemática es irrefutable:', 'la cifra resulta elocuente:'],
  ['en-translation-3QxDh2dOOaU1Avq4Y4ww', 'the math is irrefutable:', 'the arithmetic speaks for itself:'],
  ['EYiY7mahhg8p1ZIAYFhF', 'convirtiéndose en el denominador irrefutable para tu fórmula de OEE', 'convirtiéndose en el denominador de referencia para tu fórmula de OEE'],
  ['Eyn063q4RGNVRtCdFjat', 'costes de fabricación en tiempo real sin desviaciones, requieren un estándar inmutable.', 'costes de fabricación en tiempo real sin desviaciones, requieren un estándar estable y bien controlado.'],
  ['Eyn063q4RGNVRtCdFjat', 'es la cimentación de un terreno validado, estadísticamente puro e inmutable, listo para volcarse', 'es la cimentación de una base de tiempos validada y estable, lista para volcarse'],
  ['en-translation-Eyn063q4RGNVRtCdFjat', 'real time without deviations, an immutable standard is required.', 'real time without deviations, a stable, well-controlled standard is required.'],
  ['en-translation-Eyn063q4RGNVRtCdFjat', 'it is the foundation of validated, statistically pure and immutable ground, ready to be exported', 'it is the foundation of a validated, stable base of times, ready to be exported'],
  ['m9pRTSf30G5s6ey5LIXd', 'podría usarse para certificar el origen, modificación y aprobación de un tiempo estándar, creando un registro inmutable y fiable.', 'podría usarse para acreditar el origen, la modificación y la aprobación de un tiempo estándar, creando un registro sellado y fiable.'],
  ['en-translation-m9pRTSf30G5s6ey5LIXd', 'could be used to certify the origin, modification and approval of a standard time, creating an immutable and reliable record.', 'could be used to attest to the origin, modification and approval of a standard time, creating a sealed and reliable record.'],

  // ---------- (B) framing de la valoración del ritmo ----------
  ['EYiY7mahhg8p1ZIAYFhF', '**Resultado:** Se elimina la subjetividad del analista y del operario. Se obtiene el tiempo que *debería* tardar el proceso con el método correcto,', '**Resultado:** El tiempo se deriva de las tablas del sistema. Se obtiene el tiempo que *debería* tardar el proceso con el método correcto,'],
  ['DH4wn0RcAqkU0l90O6Af', '### Digital Twins y captura de movimiento: El fin del "rating factor bias"', '### Digital Twins y captura de movimiento: reducir el "rating factor bias"'],
  ['DH4wn0RcAqkU0l90O6Af', 'La valoración del ritmo (Actividad Normal vs. Óptima) siempre ha sido subjetiva. La tendencia es el uso de *Digital Twins* y captura de movimiento (*Motion Capture*) para objetivar la velocidad de ejecución, eliminando el sesgo del analista (*rating factor bias*) y proporcionando datos irrefutables ante comités de empresa.', 'La valoración del ritmo (Actividad Normal vs. Óptima) exige entrenamiento y criterio del analista, y conlleva cierta variabilidad. La tendencia es el uso de *Digital Twins* y captura de movimiento (*Motion Capture*) para objetivar la velocidad de ejecución, reduciendo el sesgo del analista (*rating factor bias*) y proporcionando datos objetivos ante comités de empresa.'],
  ['en-translation-DH4wn0RcAqkU0l90O6Af', '### Digital Twins and motion capture: The end of "rating factor bias"', '### Digital Twins and motion capture: reducing "rating factor bias"'],
  ['en-translation-DH4wn0RcAqkU0l90O6Af', 'Performance rating (Normal vs. Optimum Pace) has always been subjective. The trend is the use of *Digital Twins* and motion capture (*Motion Capture*) to objectify execution speed, eliminating analyst bias (*rating factor bias*) and providing irrefutable data before works councils.', 'Performance rating (Normal vs. Optimum Pace) requires analyst training and judgement, and carries some variability. The trend is the use of *Digital Twins* and motion capture (*Motion Capture*) to objectify execution speed, reducing analyst bias (*rating factor bias*) and providing objective data before works councils.'],
  ['YeRz1LStiFdrE3eqqf7Q', '### Error 4: Valoración del Ritmo Subjetiva o Inconsistente', '### Error 4: Valoración del Ritmo Inconsistente o sin Entrenamiento'],
  ['YeRz1LStiFdrE3eqqf7Q', 'La valoración del ritmo (juzgar la velocidad/esfuerzo del operario respecto al ritmo normal del 100%) es la parte más subjetiva y, por tanto, una de las mayores fuentes de **errores en el cronometraje industrial**.', 'La valoración del ritmo (juzgar la velocidad/esfuerzo del operario respecto al ritmo normal del 100%) exige entrenamiento y criterio, y hecha sin ellos es una de las mayores fuentes de **errores en el cronometraje industrial**.'],

  // ---------- BrHz ES: framing + pilares + CTA ----------
  ['BrHzAm6GXmAOAJO9rTLJ', 'La ingeniería moderna exige eliminar la subjetividad inherente a la "apreciación del ritmo" (Juicio de Actividad - Escala Bedaux/OIT) del analista. La solución es el uso de **Sistemas de Tiempos Predeterminados (PTS)**.', 'La valoración del ritmo (Juicio de Actividad - Escala Bedaux/OIT) es una apreciación del técnico que exige entrenamiento y criterio, como también los exige cualquier otro sistema de valoración. Cuando se busca un tiempo derivado directamente del método, una vía contrastada es el uso de **Sistemas de Tiempos Predeterminados (PTS)**.'],
  ['BrHzAm6GXmAOAJO9rTLJ', '### Por qué los PTS son superiores en Almacén', '### Por qué los PTS encajan bien en Almacén'],
  ['BrHzAm6GXmAOAJO9rTLJ', '**Nuestra propuesta de valor técnica se centra en tres pilares:**\n\n1.  **Auditoría Técnica de LMS:** Validamos sus tiempos estándar actuales utilizando **MaxiMOST** para detectar desviaciones entre el algoritmo y la realidad física.\n2.  **Parametrización Científica:** Ajustamos los tiempos base de su sistema considerando variables matriciales: peso, volumen, tipo de *packaging* y antropometría.\n3.  **Tercero Neutral:** Actuamos como árbitro técnico objetivo entre la Dirección y el Comité de Empresa. Aportamos datos irrefutables basados en normas internacionales para garantizar la "Paz Social" en negociaciones de convenios y primas de productividad.', '**Un estudio de tiempos del almacén se centra en tres pilares:**\n\n1.  **Método documentado:** Se describe cómo se realiza realmente la operación y se detectan las desviaciones entre el método prescrito y la realidad física.\n2.  **Tiempos por elemento:** Se miden los tiempos de cada elemento del ciclo considerando variables como peso, volumen, tipo de *packaging* y antropometría.\n3.  **Tiempo estándar y referencia objetiva:** El estándar resultante sirve de referencia compartida entre la Dirección y el Comité de Empresa, con datos sólidos basados en normas internacionales que ayudan a sostener la "Paz Social" en negociaciones de convenios y primas de productividad.'],
  ['BrHzAm6GXmAOAJO9rTLJ', '> **Solicite una Auditoría de Tiempos de Picking.**\n> Nuestros ingenieros certificados en MTM y MOST validarán sus estándares para un 2025 eficiente y normativo.\n>\n> **[Contactar con Ingeniería CRONOMETRAS]**', '> **Solicite un estudio de tiempos de picking.**\n> En [ProdCont](https://prodcont.com/) hacemos el estudio de tiempos de su proceso: método documentado, tiempos por elemento y tiempo estándar.\n>\n> [**> Solicitar estudio de tiempos (ProdCont)**](https://prodcont.com/)'],

  // ---------- en-BrHz ----------
  ['en-translation-BrHzAm6GXmAOAJO9rTLJ', 'Modern engineering demands eliminating the subjectivity inherent in the analyst\'s "pace appraisal" (Performance Rating - Bedaux/ILO Scale). The solution is the use of **Predetermined Time Systems (PTS)**.', 'The analyst\'s "pace appraisal" (Performance Rating - Bedaux/ILO Scale) is a judgement that requires training and consistency, as any rating system does. When you want a time derived directly from the method, a well-established option is the use of **Predetermined Time Systems (PTS)**.'],
  ['en-translation-BrHzAm6GXmAOAJO9rTLJ', '### Why PTS Are Superior in Warehousing', '### Why PTS Fit Warehousing Well'],
  ['en-translation-BrHzAm6GXmAOAJO9rTLJ', '**Our technical value proposition focuses on three pillars:**\n\n1.  **Technical LMS Audit:** We validate your current standard times using **MaxiMOST** to detect deviations between the algorithm and physical reality.\n2.  **Scientific Parameterization:** We adjust your system\'s base times considering matrix variables: weight, volume, *packaging* type and anthropometry.\n3.  **Neutral Third Party:** We act as an objective technical arbitrator between Management and the Works Council. We provide irrefutable data based on international standards to ensure "Industrial Peace" in collective agreement and productivity bonus negotiations.', '**A warehouse time study focuses on three pillars:**\n\n1.  **Documented method:** The operation is described as it is really performed, detecting deviations between the prescribed method and physical reality.\n2.  **Element times:** The times of each element of the cycle are measured considering variables such as weight, volume, *packaging* type and anthropometry.\n3.  **Standard time and objective reference:** The resulting standard serves as a shared reference between Management and the Works Council, with solid data based on international standards that help sustain "Industrial Peace" in collective agreement and productivity bonus negotiations.'],
  ['en-translation-BrHzAm6GXmAOAJO9rTLJ', '> **Request a Picking Time Study Audit.**\n> Our engineers certified in MTM and MOST will validate your standards for an efficient and compliant 2025.\n>\n> **[Contact CRONOMETRAS Engineering]**', '> **Request a picking time study.**\n> At [ProdCont](https://prodcont.com/) we carry out the time study of your process: documented method, element times and standard time.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],

  // ---------- NWcL (EN gemelo) ----------
  ['NWcLcfNV4XNAgjoiuBBA', '**Our technical value proposition focuses on three pillars:**\n\n1.  **LMS Technical Audit:** We validate your current standard times using **MaxiMOST** to detect deviations between algorithm and physical reality.\n2.  **Scientific Parameterization:** We adjust your system base times considering matrix variables: weight, volume, *packaging* type, and anthropometry.\n3.  **Neutral Third Party:** We act as objective technical arbitrator between Management and Works Council. We provide irrefutable data based on international standards to guarantee "Social Peace" in agreement and productivity bonus negotiations.', '**A warehouse time study focuses on three pillars:**\n\n1.  **Documented method:** The operation is described as it is really performed, detecting deviations between the prescribed method and physical reality.\n2.  **Element times:** The times of each element of the cycle are measured considering variables such as weight, volume, *packaging* type and anthropometry.\n3.  **Standard time and objective reference:** The resulting standard serves as a shared reference between Management and the Works Council, with solid data based on international standards that help sustain "Social Peace" in agreement and productivity bonus negotiations.'],
  ['NWcLcfNV4XNAgjoiuBBA', '> **Request a Picking Time Audit.**\n> Our engineers certified in MTM and MOST will validate your standards for an efficient and regulatory 2025.\n>\n> **[Contact CRONOMETRAS Engineering]**', '> **Request a picking time study.**\n> At [ProdCont](https://prodcont.com/) we carry out the time study of your process: documented method, element times and standard time.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],

  // ---------- a00l ES ----------
  ['a00ln2QsVgQkg2KoGe9H', 'Si el método se cumple, el tiempo es irrefutable.', 'Si el método se cumple, el tiempo queda bien fundamentado.'],
  ['a00ln2QsVgQkg2KoGe9H', '> **¿Tus estándares de producción soportarían una auditoría técnica hoy?**\n>\n> ¿Busca estándares que no dependan de la valoración del ritmo? Solicite hoy un **diagnóstico de viabilidad MOST** con nuestros consultores expertos y convierta su medición del trabajo en una ventaja competitiva.\n>\n> **[Contactar con Ingeniería Cronometras](https://prodcont.com/)**', '> **¿Sus estándares de producción están bien fundamentados?**\n>\n> ¿Busca estándares construidos sobre un método documentado y tiempos por elemento? Solicite un estudio de tiempos con **[ProdCont](https://prodcont.com/)** y convierta su medición del trabajo en una ventaja competitiva.\n>\n> [**> Solicitar estudio de tiempos (ProdCont)**](https://prodcont.com/)'],

  // ---------- en-a00l / dO0 (MOST EN) ----------
  ['en-translation-a00ln2QsVgQkg2KoGe9H', '> **Would your production standards withstand a technical audit today?**\n>\n> Looking for standards that do not depend on performance rating? Request a **MOST feasibility diagnosis** today with our expert consultants and turn your work measurement into a competitive advantage.\n>\n> **[Contact Cronometras Engineering](https://prodcont.com/)**', '> **Are your production standards well founded?**\n>\n> Do you want standards built on a documented method and element times? Order a time study from **[ProdCont](https://prodcont.com/)** and turn your work measurement into a competitive advantage.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],
  ['dO0MYuSp0J7tCyfgHUeC', '> **Would your production standards withstand a technical audit today?**\n>\n> Subjectivity is a risk your plant cannot afford. Request a **work measurement feasibility diagnosis** today with our expert consultants and transform your work measurement into a competitive advantage.\n>\n> **[Contact Cronometras Engineering]**', '> **Are your production standards well founded?**\n>\n> Do you want standards built on a documented method and element times? Order a time study from **[ProdCont](https://prodcont.com/)** and transform your work measurement into a competitive advantage.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],

  // ---------- VK9KQejQ (Técnica #15) ----------
  ['VK9KQejQ1vCxgnSlnlg0', 'Solicite una auditoría técnica de saturación y métodos con **ProdCont** (https://prodcont.com).', 'Solicite un estudio de tiempos con **ProdCont** ([https://prodcont.com/](https://prodcont.com/)): método documentado, tiempos por elemento y tiempo estándar.'],

  // ---------- z6pzvt4 (Therbligs) ----------
  ['z6pzvt4LZhotOeygYsIG', 'Solicite hoy un estudio de tiempos al equipo de **Cronometras**.\n\n[**>> Contactar con Ingeniería de Métodos**]', 'Solicite hoy un estudio de tiempos a **[ProdCont](https://prodcont.com/)**: método documentado, tiempos por elemento y tiempo estándar.\n\n[**>> Solicitar estudio de tiempos (ProdCont)**](https://prodcont.com/)'],

  // ---------- nHvtmoM4 (Técnica #16) ----------
  ['nHvtmoM4kcmmJBjC0X0u', '2.  **Simulación de Escenarios de Costes:** Calculamos el "Punto de Equilibrio": ¿En qué momento cuesta más la mano de obra parada que la máquina parada? (High Capex vs. High Opex).\n3.  **Reducción del $To$:** Si la tabla de Ashcroft indica saturación, nuestros ingenieros aplican SMED y mejoras de métodos para bajar el tiempo de servicio, haciendo viable la asignación de esa máquina extra sin quemar al equipo.', '2.  **Simulación de Escenarios de Costes:** El "Punto de Equilibrio" compara cuándo cuesta más la mano de obra parada que la máquina parada (High Capex vs. High Opex).\n3.  **Reducción del $To$:** Si la tabla de Ashcroft indica saturación, la vía es bajar el tiempo de servicio —por ejemplo con SMED y mejoras del método— para hacer viable la asignación de esa máquina extra sin quemar al equipo.'],
  ['nHvtmoM4kcmmJBjC0X0u', '> Una saturación mal calculada es el enemigo silencioso de su OEE. Solicite una **Auditoría de Cargas de Trabajo con Técnica Ashcroft**.\n>\n> [**Contactar con Ingeniería Cronometras**]', '> Una saturación mal calculada es el enemigo silencioso de su OEE. Solicite un estudio de tiempos con **[ProdCont](https://prodcont.com/)**: método documentado, tiempos por elemento y tiempo estándar.\n>\n> [**> Solicitar estudio de tiempos (ProdCont)**](https://prodcont.com/)'],

  // ---------- en-nHvtmoM4 ----------
  ['en-translation-nHvtmoM4kcmmJBjC0X0u', '2.  **Cost Scenario Simulation:** We calculate the "Break-even Point": at what point does idle labor cost more than idle machine? (High Capex vs. High Opex).\n3.  **$To$ Reduction:** If the Ashcroft table indicates saturation, our engineers apply SMED and methods improvements to lower the service time, making the assignment of that extra machine viable without burning out the team.', '2.  **Cost Scenario Simulation:** The "Break-even Point" compares at what point idle labor costs more than idle machine (High Capex vs. High Opex).\n3.  **$To$ Reduction:** If the Ashcroft table indicates saturation, the way forward is to lower the service time —for example with SMED and method improvements— making the assignment of that extra machine viable without burning out the team.'],
  ['en-translation-nHvtmoM4kcmmJBjC0X0u', '> Poorly calculated saturation is the silent enemy of your OEE. Request a **Workload Audit with the Ashcroft Technique**.\n>\n> [**Contact Cronometras Engineering**]', '> Poorly calculated saturation is the silent enemy of your OEE. Order a time study from **[ProdCont](https://prodcont.com/)**: documented method, element times and standard time.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],

  // ---------- RIMjjMoj (Ashcroft EN) ----------
  ['RIMjjMoj7WQxcJKl0SCB', '2.  **Cost Scenario Simulation:** We calculate the "Break-even Point": At what moment does idle labor cost more than idle machine? (High Capex vs. High Opex).\n3.  **$To$ Reduction:** If the Ashcroft table indicates saturation, our engineers apply SMED and methods improvements to lower service time, making assigning that extra machine viable without burning out the team.', '2.  **Cost Scenario Simulation:** The "Break-even Point" compares at what moment idle labor costs more than idle machine (High Capex vs. High Opex).\n3.  **$To$ Reduction:** If the Ashcroft table indicates saturation, the way forward is to lower the service time —for example with SMED and method improvements— making assigning that extra machine viable without burning out the team.'],
  ['RIMjjMoj7WQxcJKl0SCB', '> Poorly calculated saturation is the silent enemy of your OEE. Request a **Workload Audit with Ashcroft Technique**.\n>\n> [**Contact Cronometras Engineering**]', '> Poorly calculated saturation is the silent enemy of your OEE. Order a time study from **[ProdCont](https://prodcont.com/)**: documented method, element times and standard time.\n>\n> [**> Request a Time Study (ProdCont)**](https://prodcont.com/)'],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const byDoc = {};
  for (const [id, oldS, newS] of FIXES) (byDoc[id] = byDoc[id] || []).push([oldS, newS]);

  // 1) BACKUP
  const backup = {};
  for (const id of Object.keys(byDoc)) {
    const doc = await db.collection(C).doc(id).get();
    if (!doc.exists) { console.log('MISSING DOC', id); process.exit(1); }
    backup[id] = doc.data();
  }
  fs.writeFileSync(path.join(OUT, 'backup-t16-20261215.json'), JSON.stringify(backup, null, 1));
  console.log('backup ok:', Object.keys(backup).length, 'docs');

  // 2) ASSERT-REPLACE acumulativo, UN update por doc
  const results = [];
  for (const [id, pairs] of Object.entries(byDoc)) {
    let cur = backup[id].content || '';
    const applied = [];
    for (const [oldS, newS] of pairs) {
      const n = cur.split(oldS).length - 1;
      if (n === 0) { results.push({ id, old: oldS.slice(0, 70), status: 'MISS' }); continue; }
      if (n > 1) results.push({ id, old: oldS.slice(0, 70), status: 'MULTI:' + n });
      cur = cur.split(oldS).join(newS);
      applied.push([oldS, newS]);
    }
    if (applied.length) {
      await db.collection(C).doc(id).update({ content: cur, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      results.push({ id, status: 'UPDATED', n: applied.length });
    }
  }

  // 3) READ-BACK (marcador positivo del nuevo + fragmento distintivo del viejo ausente)
  let ok = 0, bad = 0;
  for (const [id, pairs] of Object.entries(byDoc)) {
    const doc = await db.collection(C).doc(id).get();
    const cur = doc.data().content || '';
    for (const [oldS, newS] of pairs) {
      const hasNew = cur.includes(newS);
      const oldFrag = oldS.slice(0, 40);
      const hasOld = cur.includes(oldFrag);
      if (hasNew && !hasOld) ok++;
      else { bad++; results.push({ id, old: oldS.slice(0, 70), status: 'READBACK_FAIL new=' + hasNew + ' old=' + hasOld }); }
    }
  }
  fs.writeFileSync(path.join(OUT, 'apply-t16-results.json'), JSON.stringify(results, null, 1));
  console.log('READ-BACK ok:', ok, 'bad:', bad);
  for (const r of results) if (r.status !== 'UPDATED') console.log('RES', r.id, '|', r.status, '|', r.old);
  const upd = results.filter(r => r.status === 'UPDATED');
  console.log('DOCS UPDATED:', upd.length, '/', Object.keys(byDoc).length);
  process.exit(bad ? 2 : 0);
})();
