// Extraer oraciones completas que contienen los terminos objetivo en los docs a tocar
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const SA = JSON.parse(fs.readFileSync(path.join('/home/ubuntu/projects/blog-cronometras', 'sa.json'), 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA) });
const db = admin.firestore();

const DOCS = ['424cwFG1ZHIixoZb3KWG','6sfXNO1zYp535meURox0','8aaF68lBVVn7zAfbqxD8','BJrgIpTUsdIuUA7Hv0it',
  'Cbpik2GXviOwzLZI074z','DR6rmZoeqTGHUJqnW0GZ','DnwHYWchr5pcXEEdodR8','FDCON677a6tjgMRM9GLY',
  'GnRoQdDfHp9BdmmP4RI3','IsoKIZyxcxtOV6fVo9h7','N0sRWLfewijyiUQklpiz','OjqQYHjdqSzEhVRvCMRO',
  'Z6Ub3xIkucM6Rk3DW1pM','ZV5pnMVSUeJvEJTsSiGj','hbFV9bfVFNJZQKD7msvz','pGTi93gK9aYFicsd5SDP',
  'r6u1TzbpYHduRDZDmotH','rHrZxQT3a2TWZ3AQNdio','s6t3SyAwo8Cbxi37jw87','u7dmCwZC1MrTDaWYrxj5',
  'xxzievwBPlOWpMHy1TCg','Eqy8ZUGt68rW3HNxXdZQ','tFdzSYTkyMfTh5HcXFEs','wwBWraPZqHNEysTbBvNi','5e4BRLJr72Oqf7XWjKXu'];
const RE = /(inalterabl\w*|inmutable\w*|Inmutable|No Repudio|no repudio|inquebrantabl\w*|irrefutabl\w*)/;

(async () => {
  for (const id of DOCS) {
    const doc = await db.collection('articulos_fichadas').doc(id).get();
    if (!doc.exists) { console.log('MISSING', id); continue; }
    const d = doc.data();
    const txt = d.content || '';
    // dividir en oraciones conservando el texto exacto
    const parts = txt.split(/(?<=[.!?])\s+/);
    let printed = 0;
    for (const p of parts) {
      if (RE.test(p) && p.length < 600) {
        console.log(`### ${id}`);
        console.log(JSON.stringify(p));
        printed++;
      }
    }
    if (!printed) console.log(`### ${id} (sin oraciones cortas con match)`);
  }
  process.exit(0);
})();
