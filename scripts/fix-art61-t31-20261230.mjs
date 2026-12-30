import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const ref = db.collection("articulos_blog_muestreo").doc("articulo-61-muestreo-textil-confeccion");
const snap = await ref.get();
const data = snap.data();

// backup
writeFileSync("/home/ubuntu/.hermes/cache/scratch/backup-art61-t31-20261230.json", JSON.stringify(data, null, 1));

const fixes = [
  [
    "«Statistical Methods in Textile Research. Part 3—A Snap-Reading Method of Making Time Studies of Machines and Operatives»",
    "«Statistical Methods in Textile Research. Part 3—A Snap-Reading Method of Making Time-Studies of Machines and Operatives in Factory Surveys»"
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
