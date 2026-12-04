// Генерация sitemap.xml с hreflang LT/RU/EN.  Запуск: node scripts/generate-sitemap.mjs https://moroza.lt
// При появлении отдельных страниц авто (/auto/<id>) добавьте их в PAGES из API.
import { writeFileSync } from 'node:fs';
const BASE = (process.argv[2] || 'https://moroza.lt').replace(/\/$/, '');
const LANGS = ['lt', 'ru', 'en'];
const PAGES = [
  { path: '/', priority: 1.0, freq: 'daily', i18n: true },
  { path: '/?p=nuoma', priority: 0.9, freq: 'daily', i18n: true },
  { path: '/?p=isperkamoji-nuoma', priority: 0.9, freq: 'daily', i18n: true },
  { path: '/?p=autoparkams', priority: 0.8, freq: 'weekly', i18n: true },
  { path: '/?p=vairuotojams', priority: 0.8, freq: 'weekly', i18n: true },
  { path: '/?p=apie-mus', priority: 0.5, freq: 'monthly', i18n: true },
  { path: '/privacy.html', priority: 0.3, freq: 'yearly' }
];
const href = (p, l) => (BASE + p + (l === 'lt' ? '' : (p.includes('?') ? '&' : '?') + 'lang=' + l)).replace(/&/g, '&amp;');
const today = new Date().toISOString().slice(0, 10);
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
for (const pg of PAGES) {
  const variants = pg.i18n ? LANGS : ['lt'];
  for (const l of variants) {
    xml += `  <url>\n    <loc>${href(pg.path, l)}</loc>\n    <lastmod>${today}</lastmod>\n`;
    if (pg.i18n) {
      for (const a of LANGS) xml += `    <xhtml:link rel="alternate" hreflang="${a}" href="${href(pg.path, a)}"/>\n`;
      xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${href(pg.path, 'lt')}"/>\n`;
    }
    xml += `    <changefreq>${pg.freq}</changefreq><priority>${pg.priority}</priority>\n  </url>\n`;
  }
}
xml += '</urlset>\n';
writeFileSync(new URL('../sitemap.xml', import.meta.url), xml);
console.log('sitemap.xml written for', BASE);
