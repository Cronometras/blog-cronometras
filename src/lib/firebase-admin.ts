import { initializeApp, cert, getApps } from 'firebase-admin/app';
import type { App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import type { Firestore } from 'firebase-admin/firestore';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

let cachedDb: Firestore | null = null;

// Parse tolerante: una fuente con JSON corrupto (p. ej. una env var malmacheada)
// no debe tumbar la carga de artículos si hay otra fuente válida.
function safeParse(json: string, label: string): any | null {
  try {
    return JSON.parse(json);
  } catch (e) {
    console.warn(
      `[firebase-admin] ${label} no es JSON válido, se ignora: ${(e as Error).message} (len=${json.length}, primeros2=${JSON.stringify(json.slice(0, 2))})`
    );
    return null;
  }
}

function readServiceAccount(): any {
  // Source 1: FIREBASE_SERVICE_ACCOUNT_PATH (path to JSON file)
  const envPath = (import.meta.env.FIREBASE_SERVICE_ACCOUNT_PATH
    || process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim();
  if (envPath) {
    const abs = resolve(process.cwd(), envPath);
    if (existsSync(abs)) {
      const parsed = safeParse(readFileSync(abs, 'utf8'), 'FIREBASE_SERVICE_ACCOUNT_PATH');
      if (parsed) return parsed;
    }
  }

  // Source 2: FIREBASE_SERVICE_ACCOUNT_JSON (raw JSON, possibly one-line)
  const envJson = (import.meta.env.FIREBASE_SERVICE_ACCOUNT_JSON
    || process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (envJson) {
    if (envJson.startsWith('{')) {
      const parsed = safeParse(envJson, 'FIREBASE_SERVICE_ACCOUNT_JSON');
      if (parsed) return parsed;
    } else {
      // Could be a path that doesn't start with {
      const abs = resolve(process.cwd(), envJson);
      if (existsSync(abs)) {
        const parsed = safeParse(readFileSync(abs, 'utf8'), 'FIREBASE_SERVICE_ACCOUNT_JSON(file)');
        if (parsed) return parsed;
      }
    }
  }

  // Source 3: FIREBASE_SERVICE_ACCOUNT (alt name used by some hosting
  // providers, e.g. Cloudflare Pages env vars panel accepts a short name
  // without the _JSON suffix). Treated as raw JSON only.
  const envAlt = (import.meta.env.FIREBASE_SERVICE_ACCOUNT
    || process.env.FIREBASE_SERVICE_ACCOUNT || '').trim();
  if (envAlt) {
    if (envAlt.startsWith('{')) {
      const parsed = safeParse(envAlt, 'FIREBASE_SERVICE_ACCOUNT');
      if (parsed) return parsed;
    } else {
      const abs = resolve(process.cwd(), envAlt);
      if (existsSync(abs)) {
        const parsed = safeParse(readFileSync(abs, 'utf8'), 'FIREBASE_SERVICE_ACCOUNT(file)');
        if (parsed) return parsed;
      }
    }
  }

  // Source 4: ./sa.json in project root (local dev convenience)
  const localPath = resolve(process.cwd(), 'sa.json');
  if (existsSync(localPath)) {
    const parsed = safeParse(readFileSync(localPath, 'utf8'), 'sa.json');
    if (parsed) return parsed;
  }

  throw new Error(
    'Firebase admin service account not found. Provide one of:\n' +
    '  - FIREBASE_SERVICE_ACCOUNT_PATH=/abs/path/to/sa.json\n' +
    '  - FIREBASE_SERVICE_ACCOUNT_JSON={"type":...}\n' +
    '  - FIREBASE_SERVICE_ACCOUNT={"type":...}  (Cloudflare Pages naming)\n' +
    '  - ./sa.json in project root'
  );
}

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  return initializeApp({ credential: cert(readServiceAccount()) });
}

export function getAdminFirestore(): Firestore {
  if (cachedDb) return cachedDb;
  cachedDb = getFirestore(getAdminApp());
  return cachedDb;
}
