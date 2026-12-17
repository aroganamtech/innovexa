# Verification checklist (updated 26 Oct 2026)

Four separate kinds of verification. ✅ = done and observed, ⚠️ = partly / with a stated limit, ❌ = not done.

## 1. Content verification (text vs live site)
Every page's visible text was extracted from https://innovexa.in/ and compared sentence-by-sentence with this project: 354 live sentences → 0 content gaps. The 39 differences were UI labels rendered by components (nav, footer, breadcrumbs, comment-form labels), confirmed in the rendered build. 285/285 data strings found in the rendered DOM.

## 2. Asset verification
- ✅ All 31 original images (6.0 MB) fetched from innovexa.in through the built-in browser and stored in `public/uploads/` (same sub-paths as the original). Each file decodes (PNG/JPEG/WebP, correct dimensions); zip integrity test passed.
- ✅ The code defaults to `/uploads/` (no `.env` needed; the tool I use cannot write `.env` files, so I changed the default instead); the built site serves every image locally. Automated check on all 13 pages × 3 widths: **0 broken images**.
- ⚠️ `npm run assets` itself was **not** executed (my sandbox cannot reach innovexa.in and I have no shell on your PC). The images were obtained by another route; the script remains as a re-download option (syntax-checked only).
- ⚠️ Not self-hosted: Poppins (Google Fonts) and the Google Maps embed on Contact load from the internet; could not be exercised in my sandbox.

## 3. Functional testing (headless Chromium on the production build)
| Check | Result |
|---|---|
| 13 content routes + 404 route load, 1 `<h1>` each, no console errors | ✅ |
| 14 distinct internal links crawled; none lead to the 404 page | ✅ |
| Desktop Services dropdown (5 items) → navigates | ✅ |
| Mobile menu opens, Services sub-menu, navigates, menu closes | ✅ |
| Hero slider arrows/dots/autoplay (slide 1 ↔ School ERP slide) | ✅ |
| "Let's Start Our Journey", plan buttons → `/contact-us/` | ✅ |
| Blog search → finds article | ✅ |
| Comment form validation (empty, bad email) | ✅ |
| Comment form submission | ⚠️ needs backend (`VITE_COMMENT_ENDPOINT`); shows an honest "not connected" notice |
| WhatsApp / tel: / mailto: / Instagram / Facebook hrefs present and correct | ✅ (links not opened) |
| Reduced-motion respected (CSS + framer-motion) | ⚠️ implemented, not tested |

## 4. Visual verification (with real images loaded)
Reviewed screenshots of home (full length), Web Designing (pricing + logos), blog post 1 (+ sidebar, comment form), Contact, About, and mobile (375 px) home. Pages checked for overflow at 1440 / 768 / 375 px: none.

Problems found by this review and fixed:
- Dark-purple logo was nearly invisible on the dark theme → logo now sits on a light rounded chip (header and footer); logo file unchanged.
- Service-card images showed white bars above/below → cards use the images' native 3:2 ratio.
- Contact cards misaligned; WhatsApp button wrapped on phones; pricing-card headings uneven → fixed.

Compared against Aroganam (live screenshots + extracted CSS): fixed translucent blurred header with logo chip and gradient CTA, Poppins black-weight headings, gradient headline text, glow orbs, rounded bordered gradient cards with hover glow, uppercase eyebrow labels, checklist cards, arrow links, scroll-reveal. ⚠️ This is a design-language comparison made by eye and by CSS tokens, not a pixel-diff; Aroganam's own hero (framed image + pill badge) was intentionally **not** copied because it would add content Innovexa doesn't have.

Compared against innovexa.in: section order, text, images and links match (see §1). The live site is light-themed; the redesign is dark by design (Aroganam reference) with Innovexa's logo purples/crimson as accents.
⚠️ Not done: pixel-by-pixel visual diff with the live site; testing in Safari/Firefox; Lighthouse performance run.

## Per-page status
| Page | Content | Assets | Functional | Visual |
|---|---|---|---|---|
| `/` | ✅ | ✅ | ✅ | ✅ 1440/768/375 |
| `/about-us/` | ✅ | n/a | ✅ | ✅ 1440, no overflow 768/375 |
| `/website-designing-services/` | ✅ | ✅ | ✅ | ✅ 1440, 375 top |
| `/seo-services/` | ✅ | n/a | ✅ | ⚠️ no overflow at 3 widths; not eyeballed |
| `/digital-marketing-services/` | ✅ | n/a | ✅ | ⚠️ same as SEO |
| `/domain-hosting-services/` | ✅ | n/a | ✅ | ⚠️ same as SEO |
| `/school-erp-software/` (kept – exists on original; title + breadcrumb only there too) | ✅ | n/a | ✅ | ✅ 1440 |
| `/training-placement/` (title + breadcrumb only on original) | ✅ | n/a | ✅ | ⚠️ no overflow |
| `/portfolio/` (title + breadcrumb only on original) | ✅ | n/a | ✅ | ⚠️ no overflow |
| `/contact-us/` | ✅ | ⚠️ map embed untestable offline | ✅ | ✅ 1440 (map area blank in sandbox) |
| Post: how-to-choose… | ✅ | ✅ | ✅ (form needs backend) | ✅ 1440 |
| Post: insurance-habit… (“Transforming…”) | ✅ | ✅ | ✅ | ⚠️ no overflow |
| Post: start-a-better-future… (“Creating Videos…”) | ✅ | ✅ | ✅ | ✅ 1440 (post1 layout shared) |

## Remaining requirements / decisions
- Blog comments: set `VITE_COMMENT_ENDPOINT` (JSON POST `{post,comment,name,email,website,save}`) – see `.env.example`.
- The original Contact page has no form; none invented.
- Twitter/Youtube footer entries have no URL on the original (inactive labels). Pricing-plan buttons point to Contact (original target unknown).
- Template Lorem-ipsum/`example.com` text hidden behind the six service cards on the original is deliberately not shown.
- School ERP kept everywhere (nav, hero slide 2, page). Remove only on your approval.
- Housekeeping: my browser downloads left files named `innovexa-asset-*` / `innovexa-assets-bundle.zip` and some `*.tmp` files in your Downloads folder. They can be deleted.

## Functional verification: interactive features (Playwright, preview build)
- [x] Blog carousel: 3 slides, Next moves to slide 2 and updates the dot.
- [x] Service-card popup: hover overlay shows, click opens the dialog, Esc closes it, the link goes to the right page.
- [x] Contact form: empty submit shows 3 errors; valid submit opens the mail client (no endpoint). NOT tested against a real `VITE_CONTACT_ENDPOINT`.
- [x] Comments: post shows in the list, persists after reload, appears in Recent Comments. NOT tested against a real `VITE_COMMENT_ENDPOINT`.

## Client requirement update: verification (Playwright, preview build, dark and light, 1280/1024/390 wide)
- [x] No broken images or horizontal overflow on Home, About, Web Designing, Software Development, Digital Marketing, Domains & Hosting, School ERP, Training, Contact in both themes.
- [x] Mega menu opens under Services, shows 5 items with image, name and description; mobile list shows the same.
- [x] Theme toggle switches and persists (localStorage `innovexa.theme`).
- [x] `/seo-services/` redirects to Digital Marketing; Portfolio removed.
- NOT verified: client approval of the new copy; official n8n/Claude brand artwork.
