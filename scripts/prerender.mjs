// Writes one static HTML file per public route into dist/ with the page's metadata, JSON-LD and rendered content,
// so crawlers that do not run JavaScript still see titles, descriptions, canonical URLs, headings and text.
// The browser app still boots normally (createRoot replaces the pre-rendered markup), so UI and routing are unchanged.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { buildHead, headToHtml } from '../src/seo/head.js';
import { ALL_PAGES, NOT_FOUND } from '../src/seo/pages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--SEO:START-->')) throw new Error('index.html is missing the <!--SEO:START--> markers');
const { render } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

function page(path, h, withBody = true) {
  let body = '';
  if (withBody) {
    try { body = render(path); } catch (e) { console.warn(`prerender: body skipped for ${path}: ${e.message}`); }
  }
  let html = template.replace(/<!--SEO:START-->[\s\S]*?<!--SEO:END-->/, `<!--SEO:START-->\n    ${headToHtml(h)}\n    <!--SEO:END-->`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

let n = 0;
for (const p of ALL_PAGES) {
  const html = page(p.path, buildHead(p.path));
  const dir = p.path === '/' ? dist : join(dist, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  n++;
}
// 404 page (noindex) for hosts that serve /404.html
writeFileSync(join(dist, '404.html'), page('/__not-found__/', buildHead('/__not-found__/')));
rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${n} pages + 404.html`);
