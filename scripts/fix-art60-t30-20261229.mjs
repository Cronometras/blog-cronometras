import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const ref = db.collection("articulos_cronometras").doc("articulo-60-cronoanalisis-industria-plas");
const snap = await ref.get();
const data = snap.data();

// backup
writeFileSync("/home/ubuntu/.hermes/cache/scratch/backup-art60-t30-20261229.json", JSON.stringify(data, null, 1));

const fixes = [
  [
    "La diferencia es de unas 69,5 h, un 33 % más de horas de las que la cotización contemplaba.",
    "La diferencia es de unas 69,4 h, un 33 % más de horas de las que la cotización contemplaba."
  ],
  [
    "El tiempo observado por la valoración da el tiempo normal de cada elemento.",
    "El tiempo observado, corregido por la valoración, da el tiempo normal de cada elemento."
  ],
  [
    "Las herramientas de gestión modernas permiten aplicar estos suplementos de forma configurable por actividad y condición ambiental, como hace Cronometras, que trabaja con los suplementos OIT y TAL.",
    "Las herramientas de gestión modernas permiten aplicar estos suplementos de forma configurable factor a factor —peso manipulado, postura, carga mental—, como hace Cronometras, que trabaja con los suplementos OIT y TAL."
  ]
];

let cur = data.content;
for (const [oldS, newS] of fixes) {
  const count = cur.split(oldS).length - 1;
  if (count !== 1) {
    console.log("ABORT count", count, "for:", oldS.slice(0, 60));
    process.exit(1);
  }
  cur = cur.replace(oldS, newS);
}
await ref.update({ content: cur });

// read-back
const rb = (await ref.get()).data();
for (const [oldS, newS] of fixes) {
  console.log("READBACK new:", rb.content.includes(newS) ? "PRESENT" : "MISSING", "| old absent:", rb.content.includes(oldS) ? "STILL-THERE" : "GONE", "|", newS.slice(0, 50));
}
console.log("DONE len", rb.content.length);
