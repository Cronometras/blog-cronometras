import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";
const sa = JSON.parse(readFileSync("/home/ubuntu/.hermes/.env.micaot.firebase-sa.json", "utf8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const doc = await db.collection("articulos_fichadas").doc("articulo-62-fichaje-automocion").get();
const data = doc.data();
const out = { id: doc.id, keys: Object.keys(data) };
for (const k of Object.keys(data)) {
  const v = data[k];
  if (typeof v === "string" && v.length < 600) out[k] = v;
  else if (typeof v !== "string") out[k] = String(v).slice(0, 300);
  else out[k] = `<string ${v.length} chars>`;
}
writeFileSync("/home/ubuntu/.hermes/cache/scratch/art62-t32-meta.json", JSON.stringify(out, null, 1));
writeFileSync("/home/ubuntu/.hermes/cache/scratch/art62-t32-content.md", String(data.content || ""));
writeFileSync("/home/ubuntu/.hermes/cache/scratch/art62-t32-outline.md", String(data.outline || ""));
writeFileSync("/home/ubuntu/.hermes/cache/scratch/art62-t32-desc.md", String(data.description || ""));
if (data._en) writeFileSync("/home/ubuntu/.hermes/cache/scratch/art62-t32-en.md", String(data._en.content_en || ""));
console.log("meta ok", doc.id, "content_len", String(data.content||"").length, "en", data._en ? String(data._en.content_en||"").length : "none");
