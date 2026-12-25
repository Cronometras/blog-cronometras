import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

// T25 fixes de rigor — art-57 (fichadas) + art58 (asetemyt): backup + assert-replace + read-back
const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();

const backup = {};
const jobs = [
  {
    col: "articulos_fichadas", id: "articulo-57-fichaje-industria-metal", field: "content",
    repl: [
      ["con sanciones de 751 a 7.500 euros por empresa.", "con sanciones de 751 a 7.500 euros."],
      ["el registro es lo único que prueba qué horario siguió cada quien", "el registro es lo único que prueba qué horario siguió cada cual"],
      ["No corresponde a una implantación real de Induly.", "No corresponde a una implantación real de Induly ni a un cliente concreto."],
    ],
  },
  {
    col: "articulos_asetemyt", id: "articulo-58-estudios-de-tiempos-en-autom", field: "content",
    repl: [
      ["trabajan directamente sobre el registro de rondas", "trabajan directamente sobre el registro de observaciones"],
    ],
  },
];

for (const job of jobs) {
  const ref = db.collection(job.col).doc(job.id);
  const doc = await ref.get();
  if (!doc.exists) { console.log("MISSING", job.id); continue; }
  const data = doc.data();
  backup[job.id] = { field: job.field, before: data[job.field], author: data.author };
  let cur = data[job.field];
  for (const [oldS, newS] of job.repl) {
    const count = cur.split(oldS).length - 1;
    if (count !== 1) { console.log("ABORT", job.id, "count", count, "for:", oldS.slice(0, 50)); process.exit(1); }
    cur = cur.replace(oldS, newS);
  }
  const upd = { [job.field]: cur };
  if (job.id.startsWith("articulo-58")) upd.author = "";
  await ref.update(upd);
  // read-back
  const after = (await ref.get()).data();
  let ok = true;
  for (const [oldS, newS] of job.repl) {
    if (after[job.field].includes(oldS) || !after[job.field].includes(newS)) ok = false;
  }
  console.log("FIXED", job.id, "read-back:", ok ? "OK" : "FAIL", "author:", JSON.stringify(after.author ?? null));
}

writeFileSync("/home/ubuntu/.hermes/cache/scratch/backup-t25-firestore-20261225.json", JSON.stringify(backup, null, 1));
console.log("BACKUP written");
