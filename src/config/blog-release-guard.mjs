import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const requiredRoutes = JSON.parse(readFileSync(new URL('./required-blog-routes.json', import.meta.url), 'utf8'));

// Baseline captured from the live sitemap on 2026-12-27. If an intentional
// migration removes an article, update this baseline after reviewing redirects.
export function missingPublishedArticles(outputDir, routes = requiredRoutes) {
  return routes.filter(route => !existsSync(resolve(outputDir, route.slice(1), 'index.html')));
}
export function verifyPublishedArticles(outputDir) {
  const missing = missingPublishedArticles(outputDir);
  if (missing.length) {
    throw new Error(`Incomplete production blog build: ${missing.length}/${requiredRoutes.length} existing articles missing. ${missing.slice(0, 5).join(', ')}. Check the Firestore build credentials. Deployment must not proceed.`);
  }
}
export function blogReleaseGuard() {
  return {
    name: 'blog-release-guard',
    hooks: {
      'astro:build:done': ({ dir }) => {
        if (process.env.CF_PAGES === '1' || process.env.CONTEXT === 'production' || process.env.VERIFY_PUBLISHED_ARTICLES === '1') {
          if (process.env.FIRESTORE_ARTICLES_SNAPSHOT_PATH) {
            throw new Error('Production article verification cannot use a local test snapshot');
          }
          verifyPublishedArticles(fileURLToPath(dir));
        }
      }
    }
  };
}
