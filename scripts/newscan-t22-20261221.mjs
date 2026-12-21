import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";

const sa = JSON.parse(readFileSync("/home/ubuntu/projects/blog-cronometras/sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();

// 1) Counts of the 4 collections (newscan baseline t21: 310/96/77/34)
const cols = ["articulos_cronometras", "articulos_blog_muestreo", "articulos_fichadas", "articulos_asetemyt"];
for (const c of cols) {
  const snap = await db.collection(c).get();
  console.log("COUNT", c, snap.size);
}

// 2) Find the new asetemyt article doc by slug fragment
const snap = await db.collection("articulos_asetemyt").get();
let found = false;
for (const d of snap.docs) {
  const data = d.data();
  const s = String(data.slug || data.topic || "");
  if (s.includes("cuando-necesita")) {
    found = true;
    const out = { id: d.id, slug: String(data.slug || ""), title: data.title || data.titulo || "", topic: data.topic || "", status: data.status || "", contentLen: String(data.content || "").length, keys: Object.keys(data) };
    writeFileSync("/home/ubuntu/.hermes/cache/scratch/asetemyt-n55-doc-micaot.json", JSON.stringify({ ...out, content: data.content || "", excerpt: data.excerpt || data.description || "" }, null, 1));
    console.log("DOC_FOUND", JSON.stringify(out));
  }
}
if (!found) console.log("DOC_NOT_FOUND cuando-necesita in articulos_asetemyt");

// 3) Newest 5 docs per collection (id+slug+ts) to detect novelties vs inventory
for (const c of cols) {
  const snap2 = await db.collection(c).get();
  const rows = snap2.docs.map(d => {
    const data = d.data();
    let ts = data.publishedAt || data.createdAt || "";
    if (ts && typeof ts.toDate === "function") ts = ts.toDate().toISOString();
    else if (typeof ts === "object" && ts !== null && ts.seconds) ts = new Date(ts.seconds * 1000).toISOString();
    return { id: d.id, slug: String(data.slug || data.topic || "").slice(0, 60), ts: String(ts).slice(0, 19) };
  });
  rows.sort((a, b) => b.ts.localeCompare(a.ts));
  console.log("TOP5", c, JSON.stringify(rows.slice(0, 5)));
}
