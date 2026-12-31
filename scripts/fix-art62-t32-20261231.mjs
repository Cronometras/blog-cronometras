import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

// t32: fixes art-62 (induly) — P1 «partes de trabajo digitales» (t25 class), «control de producción»,
// LISOS «por empresa», aritmética 980/940, «imputación de horas a producción»
const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();

const col = "articulos_fichadas";
const id = "articulo-62-fichaje-automocion";
const ref = db.collection(col).doc(id);
const snap = await ref.get();
if (!snap.exists) { console.log("NOT FOUND"); process.exit(1); }
const data = snap.data();

writeFileSync("/home/ubuntu/.hermes/cache/scratch/backup-art62-t32-20261231.json", JSON.stringify(data, null, 1));
console.log("BACKUP OK");

const fixes = [
  [
    "el fichaje alimenta partes de trabajo digitales, órdenes de trabajo con órdenes hijas en cascada para descomponer una referencia en conjuntos y piezas, imputación de horas y piezas por orden y centros de coste por familia de trabajo.",
    "el fichaje alimenta las órdenes de trabajo —con órdenes hijas en cascada para descomponer una referencia en conjuntos y piezas—, la imputación de horas y piezas por orden y el análisis por centros de coste."
  ],
  [
    "se puede ver cómo encajan registro horario y control de producción en una sola herramienta.",
    "se puede ver cómo encajan registro horario y control del rendimiento en una sola herramienta."
  ],
  [
    "El fichaje digital de Induly reúne el registro legal y la imputación de horas a producción en una sola herramienta, con cada jornada sellada para que las alteraciones queden detectadas.",
    "El fichaje digital de Induly reúne el registro legal y la imputación de horas a las órdenes de trabajo en una sola herramienta, con cada jornada sellada para que las alteraciones queden detectadas."
  ],
  [
    "la tipifica como infracción grave en su artículo 7.5, con sanciones de 751 a 7.500 euros por empresa.",
    "la tipifica como infracción grave en su artículo 7.5, con multas de 751 a 7.500 euros según su graduación."
  ],
  [
    "una desviación del 17 % que se repite en la orden siguiente (980 horas registradas frente a 940 previstas).",
    "una desviación del 17 %, y la orden siguiente vuelve a salir por encima de lo previsto, aunque menos (980 horas registradas frente a 940, un 4 % de desviación)."
  ]
];

const fields = ["content", "descripcion", "outline", "topic", "palabras_clave", "keywords", "categoria"];
const orig = JSON.parse(JSON.stringify(data));
let cur = { ...data };
let applied = 0;
for (const [OLD, NEW] of fixes) {
  let hit = false;
  for (const f of fields) {
    if (typeof cur[f] === "string" && cur[f].includes(OLD)) {
      const n = cur[f].split(OLD).length - 1;
      if (n !== 1) { console.log("ABORT: occurrences", n, "for fix:", OLD.slice(0, 60)); process.exit(1); }
      cur[f] = cur[f].replace(OLD, NEW);
      hit = true;
    }
  }
  if (!hit) { console.log("ABORT: OLD not found:", OLD.slice(0, 70)); process.exit(1); }
  applied++;
}

const upd = {};
for (const f of fields) if (cur[f] !== data[f]) upd[f] = cur[f];
await ref.update(upd);
console.log("UPDATED fields:", Object.keys(upd).join(","), "| fixes applied:", applied);

const snap2 = await ref.get();
const c2 = String(snap2.data().content || "");
for (const [OLD, NEW] of fixes) {
  console.log("READBACK | new present:", c2.includes(NEW) || JSON.stringify(snap2.data()).includes(NEW), "| old absent:", !JSON.stringify(snap2.data()).includes(OLD));
}
