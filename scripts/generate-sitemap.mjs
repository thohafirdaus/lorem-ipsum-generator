import { writeFileSync } from 'node:fs';

const base = (process.env.SITE_URL || 'https://thohafirdaus.github.io/lorem-ipsum-generator/').replace(
  /\/?$/,
  '/',
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), sitemap);
writeFileSync(new URL('../public/robots.txt', import.meta.url), robots);

console.log(`Generated sitemap and robots.txt for ${base}`);
