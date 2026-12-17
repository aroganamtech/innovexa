// Validates the built site in dist/: metadata, headings, images, structured data, sitemap.xml, robots.txt, llms.txt.
// Exits non-zero on errors; warnings are informational. Run automatically at the end of `npm run build`.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SITE_URL } from '../src/seo/config.js';
import { ALL_PAGES, indexablePages } from '../src/seo/pages.js';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const errors = [], warns = [];
const err = (m) => errors.push(m), warn = (m) => warns.push(m);
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const meta = (html, attr, name) => { const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`)); return m ? unesc(m[1]) : null; };
const file = (p) => join(dist, p === '/' ? '' : p, 'index.html');

const titles = new Map(), descs = new Map();
for (const p of indexablePages()) {
  const f = file(p.path);
  if (!existsSync(f)) { err(`${p.path}: missing ${f}`); continue; }
  const html = readFileSync(f, 'utf8');
  const tag = (m) => `${p.path}: ${m}`;
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  if (!title) err(tag('no <title>')); else { const t = unesc(title); if (t.length > 65) err(tag(`title ${t.length} chars (max 65)`)); if (titles.has(t)) err(tag(`duplicate title with ${titles.get(t)}`)); titles.set(t, p.path); if (t !== p.title) err(tag('title differs from config')); }
  const d = meta(html, 'name', 'description');
  if (!d) err(tag('no meta description')); else { if (d.length < 70 || d.length > 170) err(tag(`description ${d.length} chars (70-170)`)); if (descs.has(d)) err(tag(`duplicate description with ${descs.get(d)}`)); descs.set(d, p.path); }
  if ((html.match(/<link rel="canonical"/g) || []).length !== 1) err(tag('expected exactly one canonical'));
  const c = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (c !== SITE_URL + p.path) err(tag(`canonical ${c} != ${SITE_URL + p.path}`));
  const robots = meta(html, 'name', 'robots'); if (!robots || /noindex/i.test(robots)) err(tag('robots missing or noindex on an indexable page'));
  for (const k of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image', 'og:site_name']) if (!meta(html, 'property', k)) err(tag(`missing ${k}`));
  for (const k of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) if (!meta(html, 'name', k)) err(tag(`missing ${k}`));
  if (meta(html, 'property', 'og:url') !== SITE_URL + p.path) err(tag('og:url != canonical'));
  // body content present in initial HTML
  const h1s = html.match(/<h1[\s>]/g) || [];
  if (h1s.length !== 1) err(tag(`expected 1 <h1>, found ${h1s.length}`));
  if (!/<h2[\s>]/.test(html)) err(tag('no <h2>'));
  // heading order
  const lv = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  for (let i = 1; i < lv.length; i++) if (lv[i] - lv[i - 1] > 1) { warn(tag(`heading level jumps h${lv[i - 1]} -> h${lv[i]}`)); break; }
  // images
  for (const m of html.matchAll(/<img\b[^>]*>/g)) { if (!/\balt=/.test(m[0])) err(tag(`<img> without alt: ${m[0].slice(0, 90)}`)); }
  // JSON-LD
  const ld = html.match(/<script type="application\/ld\+json" id="seo-jsonld">([\s\S]*?)<\/script>/);
  if (!ld) { err(tag('no JSON-LD')); continue; }
  let g; try { g = JSON.parse(ld[1]); } catch (e) { err(tag('JSON-LD does not parse: ' + e.message)); continue; }
  const nodes = g['@graph'] || [];
  const types = nodes.flatMap((n) => [].concat(n['@type']));
  for (const need of ['Organization', 'WebSite', 'WebPage', ...(p.path !== '/' ? ['BreadcrumbList'] : [])]) if (!types.some((t) => t === need || (need === 'WebPage' && /Page$/.test(t)))) err(tag(`JSON-LD missing ${need}`));
  const ids = nodes.map((n) => n['@id']).filter(Boolean); if (new Set(ids).size !== ids.length) err(tag('duplicate @id in JSON-LD'));
  // FAQ structured data must equal the visible FAQ
  const faq = nodes.find((n) => n['@type'] === 'FAQPage');
  const visibleQs = [...html.matchAll(/<summary><h3 class="faq__q">([\s\S]*?)<\/h3><\/summary><p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => [unesc(m[1].replace(/<!-- -->/g, '')), unesc(m[2].replace(/<!-- -->/g, ''))]);
  if (faq) {
    const qs = faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]);
    if (JSON.stringify(qs) !== JSON.stringify(visibleQs)) err(tag(`FAQPage (${qs.length}) does not match visible FAQ (${visibleQs.length})`));
  } else if (visibleQs.length) err(tag('visible FAQ without FAQPage JSON-LD'));
  if (/aggregateRating|"review"/i.test(ld[1])) err(tag('JSON-LD contains rating/review data'));
  // Hyderabad-first local SEO checks
  if (/Telangana,\d/.test(html)) err(tag('address formatting: "Telangana,<digits>" without a space'));
  if (p.kind === 'service' || p.kind === 'training') {
    if (!/Hyderabad/.test(p.title)) err(tag('service title lacks Hyderabad'));
    if (!/Hyderabad/.test(p.description)) err(tag('service description lacks Hyderabad'));
    if (!nodes.some((n) => n['@type'] === 'Service' || n['@type'] === 'Course')) err(tag('no Service/Course node'));
    if (!(p.faq || []).some((f) => /Hyderabad/.test(f.q))) err(tag('no Hyderabad-specific FAQ question'));
  }
  const org = nodes.find((n) => [].concat(n['@type']).includes('ProfessionalService'));
  if (!org || org.address.addressLocality !== 'Hyderabad' || (org.areaServed || [])[0]?.name !== 'Hyderabad' || !org.hasMap) err(tag('Organization must be Hyderabad-primary with hasMap'));
  { const names = (org?.areaServed || []).map((a) => a.name);
    for (const c of ['Hyderabad', 'Visakhapatnam', 'Vijayawada', 'Guntur']) if (!names.includes(c)) err(tag('Organization areaServed missing ' + c));
    const svc = nodes.find((n) => n['@type'] === 'Service');
    if (svc && (svc.areaServed || []).length !== 4) err(tag('Service areaServed must list the 4 target cities'));
    const offices = nodes.filter((n) => /LocalBusiness|Place|PostalAddress/.test([].concat(n['@type']).join()) && /Visakhapatnam|Vijayawada|Guntur/.test(JSON.stringify(n.address || {})));
    if (offices.length) err(tag('office/address node found for an Andhra Pradesh service-area city'));
    if (/(office|branch|located|address)[^.<]{0,40}(Vizag|Visakhapatnam|Vijayawada|Guntur)/i.test(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/[^.]*(not office|service area|No\.)[^.]*\./gi, ''))) err(tag('copy implies an office in Vizag/Vijayawada/Guntur'));
    if (['/', '/website-designing-services/', '/software-development/', '/ai-agents-whatsapp-automation/', '/digital-marketing-services/'].includes(p.path) && !/Vizag|Visakhapatnam/.test(p.description)) err(tag('description lacks Vizag/Visakhapatnam')); }
  const kov = nodes.find((n) => n['@id'] === SITE_URL + '/#kovilpatti');
  if (!kov || kov['@type'] !== 'LocalBusiness' || kov.parentOrganization?.['@id'] !== org['@id'] || kov.address.postalCode !== '628502' || kov.address.addressLocality !== 'Kovilpatti') err(tag('Kovilpatti LocalBusiness node missing or wrong'));
  else {
    if (kov.telephone !== org.telephone || kov.email !== org.email) err(tag('Kovilpatti phone/email differs from the main business'));
    if (!(org.subOrganization || []).some((x) => x['@id'] === kov['@id']) || !org.location.some((l) => l['@id'] === kov['@id'])) err(tag('Organization does not link to the Kovilpatti location'));
  }
  { const have = new Set(nodes.map((n) => n['@id']).filter(Boolean)); const refs = [...ld[1].matchAll(/"@id":"([^"]+)"/g)].map((m) => m[1]);
    // every reference must resolve to a node in the same graph (nodes themselves are also listed)
    for (const r of new Set(refs)) if (!have.has(r)) err(tag('unresolved @id reference ' + r)); }
  if (/"India"/.test(JSON.stringify(nodes.filter((n) => n['@type'] === 'Service')))) err(tag('Service node targets India'));
  if ((p.path === '/' || p.path === '/contact-us/') && !html.includes('google.com/maps/dir/?api=1&amp;destination=17.446')) err(tag('missing Google Maps directions link'));
}

// sitemap
const smPath = join(dist, 'sitemap.xml');
if (!existsSync(smPath)) err('dist/sitemap.xml missing'); else {
  const sm = readFileSync(smPath, 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => unesc(m[1]));
  if (new Set(locs).size !== locs.length) err('sitemap has duplicate URLs');
  const want = indexablePages().map((p) => SITE_URL + p.path);
  for (const w of want) if (!locs.includes(w)) err(`sitemap missing ${w}`);
  for (const l of locs) { if (!want.includes(l)) err(`sitemap has non-indexable/unknown URL ${l}`); if (!l.endsWith('/')) err(`sitemap URL without trailing slash ${l}`); }
  for (const m of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1]) || new Date(m[1]) > new Date()) err(`bad lastmod ${m[1]}`);
  if (!/xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(sm)) err('sitemap namespace missing');
  if (locs.length > 50000) err('sitemap over 50,000 URLs');
}
// robots
const rb = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!rb.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) err('robots.txt missing Sitemap line');
if (/^Disallow:\s*\/\s*$/m.test(rb)) err('robots.txt blocks the whole site');
if (!existsSync(join(dist, 'llms.txt'))) err('dist/llms.txt missing');
// 404
if (!existsSync(join(dist, '404.html')) || !/noindex/.test(readFileSync(join(dist, '404.html'), 'utf8'))) err('404.html missing or not noindex');

console.log(`seo-validate: ${indexablePages().length} pages checked, ${errors.length} errors, ${warns.length} warnings`);
warns.forEach((w) => console.log('  warn  ' + w));
errors.forEach((e) => console.log('  ERROR ' + e));
process.exit(errors.length ? 1 : 0);
