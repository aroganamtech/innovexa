// Builds the <head> metadata for a route and applies it in the browser. The same builder is used at build time
// (scripts/prerender.mjs) so the initial HTML and the client-side navigation always agree.
import { SITE_URL, BRAND, OG_LOCALE, ROBOTS_INDEX, ROBOTS_NOINDEX, abs } from './config.js';
import { getPage, normalizePath, NOT_FOUND } from './pages.js';
import { buildGraph } from './schema.js';

export function buildHead(pathname) {
  const page = getPage(pathname);
  if (!page) {
    return { page: NOT_FOUND, title: NOT_FOUND.title, description: NOT_FOUND.description, robots: ROBOTS_NOINDEX, canonical: null, og: {}, twitter: {}, jsonld: null };
  }
  const canonical = SITE_URL + page.path;
  const image = page.image ? abs(page.image) : null;
  const og = {
    'og:type': page.kind === 'post' ? 'article' : 'website', 'og:site_name': BRAND, 'og:locale': OG_LOCALE, 'og:title': page.title,
    'og:description': page.description, 'og:url': canonical,
    ...(image ? { 'og:image': image, 'og:image:alt': page.imageAlt || page.title } : {}),
    ...(page.kind === 'post' ? { 'article:published_time': page.published, 'article:modified_time': page.lastmod, 'article:section': page.post.section } : {}),
  };
  const twitter = {
    'twitter:card': image ? 'summary_large_image' : 'summary', 'twitter:title': page.title, 'twitter:description': page.description,
    ...(image ? { 'twitter:image': image, 'twitter:image:alt': page.imageAlt || page.title } : {}),
  };
  return { page, title: page.title, description: page.description, robots: ROBOTS_INDEX, canonical, og, twitter, jsonld: buildGraph(page) };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// HTML string for the head block (build time).
export function headToHtml(h) {
  const t = [`<title>${escText(h.title)}</title>`, `<meta name="description" content="${esc(h.description)}" />`, `<meta name="robots" content="${esc(h.robots)}" />`];
  if (h.canonical) t.push(`<link rel="canonical" href="${esc(h.canonical)}" />`);
  for (const [k, v] of Object.entries(h.og)) t.push(`<meta property="${k}" content="${esc(v)}" />`);
  for (const [k, v] of Object.entries(h.twitter)) t.push(`<meta name="${k}" content="${esc(v)}" />`);
  if (h.jsonld) t.push(`<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(h.jsonld).replace(/</g, '\\u003c')}</script>`);
  return t.join('\n    ');
}

// Browser: update the managed tags in place after client-side navigation.
export function applyHead(h) {
  if (typeof document === 'undefined') return;
  document.title = h.title;
  document.head.querySelectorAll('meta[name="description"],meta[name="robots"],link[rel="canonical"],meta[property^="og:"],meta[property^="article:"],meta[name^="twitter:"],script#seo-jsonld').forEach((n) => n.remove());
  const add = (tag, attrs, text) => { const el = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); if (text) el.textContent = text; document.head.appendChild(el); };
  add('meta', { name: 'description', content: h.description });
  add('meta', { name: 'robots', content: h.robots });
  if (h.canonical) add('link', { rel: 'canonical', href: h.canonical });
  Object.entries(h.og).forEach(([k, v]) => add('meta', { property: k, content: v }));
  Object.entries(h.twitter).forEach(([k, v]) => add('meta', { name: k, content: v }));
  if (h.jsonld) add('script', { type: 'application/ld+json', id: 'seo-jsonld' }, JSON.stringify(h.jsonld));
}

export { normalizePath };
