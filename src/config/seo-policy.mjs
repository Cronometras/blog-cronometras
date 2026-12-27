// Reversible SEO experiment: pause ads and exclude non-indexable routes.
export const BLOG_ADS_ENABLED = false;
export const BLOG_AD_SLOT = BLOG_ADS_ENABLED ? '5151988311' : '';

const excluded = new Set([
  '/', '/about', '/blog', '/calculadora-tiempo-estandar', '/contact',
  '/continuous', '/es/contacto', '/es/newsletter', '/es/solicitar-informacion',
  '/features', '/frequency', '/info', '/machine', '/method', '/privacy',
  '/repetitive', '/report', '/saturation', '/standard-time-calculator',
  '/supplements', '/terms', '/theme', '/confirmar-suscripcion'
]);
export function isSitemapUrl(url) {
  const path = new URL(url).pathname.replace(/\/+$/, '') || '/';
  return !excluded.has(path);
}
