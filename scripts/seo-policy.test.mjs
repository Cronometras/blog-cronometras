import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOG_ADS_ENABLED, BLOG_AD_SLOT, isSitemapUrl } from '../src/config/seo-policy.mjs';

test('ads paused centrally and both article templates respect it', () => {
  assert.equal(BLOG_ADS_ENABLED, false);
  assert.equal(BLOG_AD_SLOT, '');
  for (const p of ['blog/[...slug].astro', '[lang]/blog/[...slug].astro']) {
    assert.match(readFileSync('src/pages/' + p, 'utf8'), /const AD_SLOT = BLOG_AD_SLOT/);
  }
  assert.match(readFileSync('src/components/core/CookieConsent.astro','utf8'), /!BLOG_ADS_ENABLED \|\| adsLoaded/);
});
test('sitemap excludes utility and redirect paths, retains articles in both languages', () => {
  for (const route of ['/', '/features/', '/es/contacto/', '/es/newsletter/', '/es/solicitar-informacion/', '/confirmar-suscripcion/', '/theme/']) {
    assert.equal(isSitemapUrl('https://cronometras.com' + route), false, route);
  }
  for (const route of ['/es/', '/en/', '/es/blog/diagrama-bimanual-analisis-de-movimientos/', '/en/blog/bimanual-diagram-motion-analysis/', '/es/contact/', '/en/features/']) {
    assert.equal(isSitemapUrl('https://cronometras.com' + route), true, route);
  }
});
test('GA4 configuration disables automatic pageview and registrar is idempotent', () => {
  const script = readFileSync('src/components/GoogleAnalytics.astro', 'utf8');
  assert.match(script, /send_page_view: false/);
  assert.match(script, /if \(!window\.__cronoAnalyticsInitialized\)/);
  assert.match(script, /if \(page === lastPage\) return/);
});

test('production guard refuses incomplete published article builds without changing live routes', async () => {
  const { missingPublishedArticles, verifyPublishedArticles } = await import('../src/config/blog-release-guard.mjs');
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const routes = JSON.parse(readFileSync('src/config/required-blog-routes.json', 'utf8'));
  assert.equal(routes.length, 311);
  const dir = mkdtempSync(join(tmpdir(), 'crono-seo-guard-'));
  try {
    assert.equal(missingPublishedArticles(dir).length, 311);
    assert.throws(() => verifyPublishedArticles(dir), /Incomplete production blog build/);
    for (const route of routes) {
      const fileDir = join(dir, route);
      mkdirSync(fileDir, { recursive: true });
      writeFileSync(join(fileDir, 'index.html'), '<html></html>');
    }
    assert.equal(missingPublishedArticles(dir).length, 0);
    assert.doesNotThrow(() => verifyPublishedArticles(dir));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
