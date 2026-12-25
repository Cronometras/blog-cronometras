import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

// NEWSCAN t26 (2026-12-25) — SA canónica micaot-com
const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();

const cols = ["articulos_cronometras", "articulos_blog_muestreo", "articulos_fichadas", "articulos_asetemyt"];
const full = {};
for (const c of cols) {
  const snap = await db.collection(c).get();
  console.log("COUNT", c, snap.size);
  const rows = snap.docs.map(d => {
    const data = d.data();
    let ts = data.publishedAt || data.createdAt || "";
    if (ts && typeof ts.toDate === "function") ts = ts.toDate().toISOString();
    else if (typeof ts === "object" && ts !== null && ts.seconds) ts = new Date(ts.seconds * 1000).toISOString();
    return { id: d.id, slug: String(data.slug || data.topic || "").slice(0, 70), ts: String(ts).slice(0, 19) };
  });
  rows.sort((a, b) => b.ts.localeCompare(a.ts));
  full[c] = rows;
  console.log("TOP3", c, JSON.stringify(rows.slice(0, 3)));
}
writeFileSync("/home/ubuntu/.hermes/cache/scratch/newscan-t26-full.json", JSON.stringify(full, null, 1));

// Dump the two new docs for review
for (const [col, id] of [["articulos_fichadas", "articulo-57-fichaje-industria-metal"], ["articulos_asetemyt", "articulo-58-estudios-de-tiempos-en-autom"]]) {
  const doc = await db.collection(col).doc(id).get();
  if (!doc.exists) { console.log("MISSING", col, id); continue; }
  const data = doc.data();
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = typeof v === "string" ? v : JSON.stringify(v).slice(0, 500);
  }
  writeFileSync(`/home/ubuntu/.hermes/cache/scratch/dump-${id}.json`, JSON.stringify(out, null, 1));
  console.log("DUMPED", id, "fields:", Object.keys(data).join(","));
}
console.log("DONE");
