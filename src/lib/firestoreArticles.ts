// Utility to fetch articles from Firestore collection "articulos_cronometras"
// Uses firebase-admin (server-side, build-time). The previous firebase client SDK
// raised INVALID_ARGUMENT during Astro SSR because it tries to keep a gRPC Listen
// stream open — not viable in a build context.
//
// i18n: each doc has a `language` field ('es' | 'en'). We fetch and return
// only docs for the requested language. The `slug` field is the canonical
// slug (e.g. "es/5-metodos-de-medicion-del-trabajo" or "en/5-work-measurement-methods").
// When the `slug` field is missing (legacy docs from the generator), we fall
// back to slugify(topic) for ES only.
import { getAdminFirestore } from "./firebase-admin";
import { slugify } from "@/utils/slugify";
import { resolveArticleImage } from "./articleImages";
import { addContextualResourceLink } from "./contextualResourceLinks.mjs";

// Type definition for Firestore article
export interface FirestoreArticle {
    id: string;
    content: string;
    createdAt: number;
    imageUrl: string;
    keywords: string[];
    outline: string;
    projectId: string;
    researchData: string;
    status: string;
    topic: string;
    topicId: string;
    // Curated meta description (manually written, ~150c). Not always present on
    // legacy docs from the generator; in that case transformToBlogPost falls
    // back to extracting from content.
    description?: string;
    // Custom fields (may be missing on legacy docs from the generator)
    language?: 'es' | 'en';
    slug?: string;
    migratedFromMDX?: boolean;
    needsSpanishTranslation?: boolean;
    categoria?: string;
    draft?: boolean;
}

// Type definition for blog post format (compatible with Astro content collection)
export interface BlogPost {
    id: string;
    slug: string;
    data: {
        title: string;
        description: string;
        pubDate: Date;
        heroImage: string;
        category: string;
        tags: string[];
        author: string;
        draft: boolean;
        canonical_url?: string;
        noindex?: boolean;
    };
    body: string;
    source: 'firestore' | 'mdx';
    render?: () => Promise<{ Content: any }>;
}

/**
 * Extract title from Markdown content (first H1 heading)
 */
function extractTitle(content: string): string {
    const h1Match = content.match(/^#\s+(.+)$/m);
    if (h1Match) {
        return h1Match[1].trim();
    }
    const firstLine = content.split('\n')[0];
    return firstLine.replace(/^#+\s*/, '').trim() || 'Artículo sin título';
}

/**
 * Extract description from Markdown content (first paragraph after title)
 */
function extractDescription(content: string): string {
    const contentWithoutTitle = content.replace(/^#\s+.+$/m, '').trim();
    const paragraphs = contentWithoutTitle.split('\n\n');
    for (const para of paragraphs) {
        const trimmed = para.trim();
        if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('---') && trimmed.length > 50) {
            return trimmed
                .replace(/\*\*/g, '')
                .replace(/\*/g, '')
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                .substring(0, 200) + '...';
        }
    }
    return 'Artículo sobre cronometraje industrial y productividad.';
}

function extractCategory(article: FirestoreArticle): string {
    // Prefer the explicit `categoria` field (Spanish), then fall back to
    // legacy projectId-based default.
    if (article.categoria) return article.categoria.replace(/^[\s\["']+|[\s\]"']+$/g, '').trim() || 'General';
    if (article.projectId === 'cronometras') {
        return 'Cronometraje Industrial';
    }
    return 'General';
}

// Detecta el idioma del contenido (heurística de palabras clave + ratio).
function isEnglishContent(text: string): boolean {
    const englishHints = (text.match(/\b(the|and|with|for|from|time|motion|study|work|standard|operator|process|industrial)\b/gi) || []).length;
    const spanishHints = (text.match(/\b(estudio|tiempos|métodos|operario|proceso|industrial|trabajo|para|desde)\b/gi) || []).length;
    return englishHints > spanishHints && englishHints >= 6;
}

// CTA a la calculadora de tiempo estándar (lead-gate, 2026-11-30).
// Idempotencia: si el contenido ya enlaza a la calculadora, no se añade.
function appendCalcCta(text: string, isEnglish: boolean): string {
    if (/calculadora-tiempo-estandar|standard-time-calculator/.test(text)) return text;
    if (isEnglish) {
        return text + `

---

### Free standard-time calculator

Get the standard time of your operation from the observed time, the pace rating and the applicable allowances.

[Try the standard-time calculator](/en/standard-time-calculator)
`;
    }
    return text + `

---

### Calculadora de tiempo estándar gratuita

Obtén el tiempo estándar de tu operación a partir del tiempo observado, la valoración del ritmo y los suplementos aplicables.

[Probar la calculadora de tiempo estándar](/es/calculadora-tiempo-estandar)
`;
}

function processCTAs(content: string): string {
    const processedContent = content.replace(
        /\[([^\]]*(?:Demo|Prueba|Solicitar|Accede|Contacta)[^\]]*)\]/gi,
        '<a href="#demo" class="cta-link inline-block px-6 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors cursor-pointer" onclick="if(typeof window.openRequestDemoModal === \'function\') { window.openRequestDemoModal(); return false; }">$1</a>'
    );
    const withFinalCta = processedContent.replace(
        /\*\*CTA[^:]*:\*\*\s*([^\n]+)/gi,
        '<div class="cta-box my-8 p-6 bg-gradient-to-r from-accent/10 to-accent/5 border-l-4 border-accent rounded-r-lg"><p class="font-semibold mb-2">¡Actúa ahora!</p><a href="#demo" class="cta-link inline-block px-6 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors cursor-pointer" onclick="if(typeof window.openRequestDemoModal === \'function\') { window.openRequestDemoModal(); return false; }">$1</a></div>'
    );

    const isEnglish = isEnglishContent(withFinalCta);
    const withCalcCta = appendCalcCta(withFinalCta, isEnglish);

    // CTA fijo al estudio de 800 € (Micaot 2026-08-31).
    // Detectamos si el contenido ya menciona el precio del estudio para no duplicar.
    if (!/estudio desde 800 €/i.test(withFinalCta) && !/study from €800/i.test(withFinalCta)) {
        if (isEnglish) {
            return withCalcCta + `

---

## Don't want to do it yourself? We do it for you from €800

If you prefer to outsource it, Cronometras delivers a complete time and motion study from a single video: elemental breakdown, OIT/TAL fatigue allowances, standard time with tolerances, and a report in PDF + Excel + JSON ready to present to management.

[👉 Request the study from €800](/es/estudio-metodos-tiempos) · [More about Cronometras](https://cronometras.com/en)
`;
        }
        return withCalcCta + `

---

## ¿No quieres hacerlo tú? Lo hacemos por ti desde 800 €

Si prefieres externalizarlo, en Cronometras entregamos un estudio de métodos y tiempos completo a partir de un vídeo: descomposición por elementos, suplementos OIT/TAL, tiempo estándar con tolerancias, y un informe en PDF + Excel + JSON listo para presentar a dirección.

[👉 Solicita el estudio desde 800 €](/es/estudio-metodos-tiempos) · [Más información sobre Cronometras](https://cronometras.com/es)
`;
    }
    return withCalcCta;
}

function transformToBlogPost(article: FirestoreArticle, lang: 'es' | 'en'): BlogPost {
    // Prefer the explicit `topic` field (clean title from Firestore doc).
    // Fall back to extracting from content (H1 or first line) for legacy docs.
    const title = article.topic || extractTitle(article.content);
    // Prefer the explicit `description` field (curated meta description).
    // Fall back to extracting from content (first paragraph) for legacy docs.
    const description = article.description || extractDescription(article.content);
    // Use the explicit `slug` field if present (migrated MDX have it),
    // otherwise fall back to slugify(topic) and prefix with the language.
    const slug = article.slug
        ? article.slug
        : `${lang}/${slugify(article.topic || title)}`;
    const processedContent = processCTAs(addContextualResourceLink(slug, article.content));

    return {
        id: `firestore-${article.id}`,
        slug,
        data: {
            title,
            description,
            pubDate: new Date(article.createdAt),
            heroImage: resolveArticleImage(article.imageUrl),
            category: extractCategory(article),
            tags: article.keywords || [],
            author: 'Cronometras Team',
            draft: article.draft !== undefined ? article.draft : article.status !== 'completed',
        },
        body: processedContent,
        source: 'firestore',
    };
}

// Module-level cache: the whole build (hundreds of pages) shares ONE Firestore
// fetch. Before this, every page re-fetched the full collection (2 queries),
// costing ~110k document reads per build and blowing the free daily quota.
let rawArticlesCache: FirestoreArticle[] | null = null;

async function getAllRawArticles(): Promise<FirestoreArticle[]> {
    if (rawArticlesCache) return rawArticlesCache;
    // Optional private snapshot for reproducible translation QA before publishing.
    // It is a build-time file, never copied to public/ or shipped as credentials.
    const snapshot = process.env.FIRESTORE_ARTICLES_SNAPSHOT_PATH;
    if (snapshot) {
        const { readFileSync } = await import('node:fs');
        const data = JSON.parse(readFileSync(snapshot, 'utf8').replace(/^\uFEFF/, ''));
        if (!Array.isArray(data) || data.some(article => !article.id || typeof article.content !== 'string')) {
            throw new Error('Invalid article snapshot');
        }
        rawArticlesCache = data;
        console.log(`Loaded ${data.length} articles from the private build snapshot`);
        return rawArticlesCache;
    }
    const db = getAdminFirestore();
    // NOTE: no .orderBy() — it would need a composite index we don't have.
    // Sorted by createdAt DESC client-side below (cheap for ~250 docs).
    const snap = await db.collection('articulos_cronometras').get();
    rawArticlesCache = snap.docs.map(d => {
        const data = d.data() as Omit<FirestoreArticle, 'id'>;
        return { id: d.id, ...data };
    });
    console.log(`Fetched ${rawArticlesCache.length} docs from articulos_cronometras (single fetch, cached)`);
    return rawArticlesCache;
}

async function fetchArticlesByLang(lang: 'es' | 'en'): Promise<BlogPost[]> {
    try {
        console.log(`Fetching articles from Firestore collection: articulos_cronometras (admin SDK) [lang=${lang}]`);

        // Single fetch per build, filtered in memory:
        // - lang='es': docs with language='es' PLUS legacy docs (no `language`
        //   field, created before i18n support).
        // - lang='en': only docs with language='en'.
        const all = await getAllRawArticles();
        const articles: BlogPost[] = [];
        for (const article of all) {
            const langMatches = lang === 'es'
                ? (article.language === 'es' || article.language === undefined)
                : article.language === lang;
            // Only include completed, non-draft posts
            if (langMatches && article.status === 'completed' && !article.draft && article.content) {
                articles.push(transformToBlogPost(article, lang));
            }
        }

        // Sort by createdAt DESC in JS (avoiding the need for a composite index)
        articles.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

        console.log(`Loaded ${articles.length} ${lang.toUpperCase()} articles from Firestore`);
        return articles;
    } catch (error) {
        console.error(`Error fetching Firestore articles (lang=${lang}):`, error);
        return [];
    }
}

// Backward-compatible default: Spanish (used by the legacy routing path)
export async function getFirestoreArticles(lang: 'es' | 'en' = 'es'): Promise<BlogPost[]> {
    return await fetchArticlesByLang(lang);
}

export async function getFirestoreArticleBySlug(slug: string, lang: 'es' | 'en' = 'es'): Promise<BlogPost | null> {
    const articles = await getFirestoreArticles(lang);
    const article = articles.find(a => {
        // Accept slugs with or without the language prefix
        const aSlug = a.slug.split('/').slice(1).join('/');
        const requested = slug.split('/').slice(-1)[0];
        return aSlug === requested;
    });
    return article || null;
}
