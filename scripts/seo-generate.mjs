// Generates public/sitemap.xml, public/robots.txt and public/llms.txt from src/seo/pages.js.
// Runs automatically before `vite build` (see package.json). Set SITE_URL to change the host.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SITE_URL } from '../src/seo/config.js';
import { indexablePages } from '../src/seo/pages.js';
import { SITE } from '../src/data/content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
mkdirSync(pub, { recursive: true });
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = indexablePages();

// ---- sitemap.xml: public, indexable, canonical URLs only. <lastmod> is written only when a real date is known.
const urls = pages.map((p) => `  <url>\n    <loc>${x(SITE_URL + p.path)}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ''}\n  </url>`).join('\n');
writeFileSync(join(pub, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

// ---- robots.txt: everything public is crawlable; the sitemap is declared.
writeFileSync(join(pub, 'robots.txt'), `# ${SITE.name} – ${SITE_URL}\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// ---- llms.txt: optional plain-language guide to the public content. It guarantees nothing about AI visibility.
const by = (kind) => pages.filter((p) => kind.includes(p.kind));
const line = (p) => `- [${p.crumb}](${SITE_URL + p.path}): ${p.description}`;
const llms = `# ${SITE.name}

> ${SITE.footerAbout}

${SITE.name} has a head office in Hitec City, Hyderabad, Telangana, India and a branch in Kovilpatti, Thoothukudi District, Tamil Nadu, India. Contact: ${SITE.email}, ${SITE.phone}.

## Services
${by(['service']).map(line).join('\n')}

## Training
${by(['training']).map(line).join('\n')}

## Company
${by(['home', 'about', 'contact']).map(line).join('\n')}

## Articles
${by(['post']).map((p) => `- [${p.post.headline}](${SITE_URL + p.path}): ${p.description}`).join('\n')}

## About ${SITE.name} in Hyderabad
${SITE.name} is a technology and design company headquartered at ${SITE.addressInline} It builds websites, web and mobile applications, AI agents and WhatsApp automation, and provides digital marketing, domain and hosting services and School ERP software for businesses in Hyderabad. Phone: ${SITE.phone}. Email: ${SITE.email}.

## Locations
- Head Office, Hyderabad (primary location): ${SITE.addressInline} Directions: ${SITE.directionsLink}
- ${SITE.kovilpatti.name}: ${SITE.kovilpatti.inline}

## Service areas
- Primary: Hyderabad (head office).
- Also served: Visakhapatnam (Vizag), Vijayawada and Guntur. These are service areas, not office locations; Innovexa's offices are Hyderabad and Kovilpatti only.

## Notes
- SEO, AEO and GEO services improve technical and content foundations; they do not guarantee search rankings or inclusion in AI answers.
- Training placement assistance depends on each learner's performance; no job guarantee is made.
`;
writeFileSync(join(pub, 'llms.txt'), llms);

console.log(`seo-generate: ${pages.length} URLs -> public/sitemap.xml, robots.txt, llms.txt (${SITE_URL})`);
