// Downloads every image referenced in src/data/content.js into public/uploads/ (same sub-paths as the original site).
// Usage: npm run assets   then set VITE_ASSET_BASE=/uploads/ in .env
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync(new URL('../src/data/content.js', import.meta.url), 'utf8');
const BASE = 'https://innovexa.in/wp-content/uploads/';
const found = new Set();
for (const m of src.matchAll(/U \+ '([^']+\.(?:png|jpe?g|webp))'/g)) found.add(m[1]);
for (const m of src.matchAll(/'((?:20\d\d\/\d\d\/)?[\w-]+\.(?:png|jpe?g|webp))'/g)) if (m[1].includes('/')) found.add(m[1]);
// files built from a folder prefix + filename
const groups = [
  ['2025/12/', ['1.jpg','2.jpg','3.jpg','4.jpg','5.jpg','6.jpg','7.jpg','8.jpg']],
  ['2026/02/', ['html5.webp','css.webp','wordpress.webp','js.webp','bootstrap.webp']],
];
for (const [d, fs_] of groups) fs_.forEach((f) => found.add(d + f));
let ok = 0, fail = 0;
for (const rel of found) {
  const out = new URL('../public/uploads/' + rel, import.meta.url);
  fs.mkdirSync(path.dirname(out.pathname.replace(/^\/([A-Za-z]:)/, '$1')), { recursive: true });
  try {
    const r = await fetch(BASE + rel);
    if (!r.ok) throw new Error(r.status);
    fs.writeFileSync(out.pathname.replace(/^\/([A-Za-z]:)/, '$1'), Buffer.from(await r.arrayBuffer()));
    ok++; console.log('ok  ', rel);
  } catch (e) { fail++; console.log('FAIL', rel, e.message); }
}
console.log(`${ok} downloaded, ${fail} failed`);
