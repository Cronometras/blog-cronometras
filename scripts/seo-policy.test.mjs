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
