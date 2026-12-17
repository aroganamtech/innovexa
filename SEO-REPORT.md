# Innovexa – SEO, AEO, GEO & Sitemap Implementation Report

Scope: technical and on-page SEO added to the existing React (Vite + React Router) site. No redesign: layout, components, styling, routes and functionality are unchanged. Additions are listed under "What changed".

## How it works

| Piece | Location |
|---|---|
| Per-page title, description, keywords, image, lastmod, FAQ source | `src/seo/pages.js` |
| Site URL, robots values, organisation facts | `src/seo/config.js` (host from `SITE_URL` env, default `https://innovexa.in`) |
| JSON-LD builder (Organization, WebSite, WebPage, BreadcrumbList, Service, Course, BlogPosting, FAQPage) | `src/seo/schema.js` |
| Head tags (canonical, robots, Open Graph, Twitter) for build and browser | `src/seo/head.js`, `src/hooks/usePageMeta.js` |
| sitemap.xml, robots.txt, llms.txt generator | `scripts/seo-generate.mjs` |
| Static HTML per route (metadata and content in the initial HTML) | `src/entry-server.jsx`, `scripts/prerender.mjs` |
| Build-time validator | `scripts/seo-validate.mjs` |

`npm run build` now runs: generate sitemap/robots/llms → Vite build → SSR bundle → prerender every route → validate. The build fails if validation finds an error.

## What changed

**SEO**
- Unique `<title>` and meta description for all 13 public pages (3 blog posts, 10 site pages); lengths enforced by the validator (title ≤ 65, description 70–170).
- Self-referencing canonical on every page; `robots` meta (`index, follow, max-image-preview:large`); the 404 page is `noindex`.
- Open Graph and Twitter Card tags with absolute image URLs.
- Metadata is written into each page's HTML at build time (`dist/<route>/index.html`, plus `404.html`), so it is present before JavaScript runs. The page body is also pre-rendered so non-JS crawlers can read headings and text.
- Headings: exactly one `<h1>` per page. The Home page previously lost its H1 whenever the hero slider moved past slide 1; it now has one stable H1 (visually hidden) and the slide titles are `<h2>`. Footer headings changed from `h4` to `h3` to remove level jumps (same look).
- Alt text: logo, footer thumbnails (decorative), contact QR code and the technology-logo strip now have accurate alt text; typos in older alt text were fixed ("Pythan", "Hyderaabad", "Innoexa").
- Internal linking: an "Explore Related Services" row (existing chip styling) with descriptive anchor text on every service, About, Contact and blog page (`src/seo/related.js`).

**AEO**
- Visible FAQ sections (existing FAQ styling) on Home, About, Contact, Website Design, Web & Mobile Application, Digital Marketing, Domains & Hosting, School ERP and Training; the AI Agents page already had one. Questions are `<h3>` headings inside the accordion summary.
- `FAQPage` JSON-LD is generated from the same data as the visible FAQ; the validator fails the build if they differ.
- Answers use only facts already on the site. No prices, timelines, ratings or guarantees were added; ranking and placement disclaimers were kept.

**GEO**
- Consistent entity data (name, logo, phone, email, both office addresses, Hyderabad coordinates from the site's own map, social profiles) in a single `Organization` / `ProfessionalService` node linked from every page by `@id`.
- `Service` nodes with offer catalogues built from each service page's own sections; `Course` nodes on the Training page; `BlogPosting` on posts.
- `public/llms.txt`: optional plain-language map of the public pages, offices and the key disclaimers. It does not guarantee any AI visibility.

**sitemap.xml / robots.txt**
- `sitemap.xml` lists the 13 public, indexable, canonical URLs. `<lastmod>` is a real date: blog posts use their publish date; site pages use the date their metadata/FAQ copy last changed (`UPDATED` in `pages.js`, update it when you edit a page). `/seo-services/` is excluded because it redirects.
- `robots.txt` allows crawling and declares `Sitemap: https://innovexa.in/sitemap.xml`.
- `/seo-services/` now has a real 301 to `/digital-marketing-services/` in `vercel.json` and `public/_redirects` (the in-app redirect remains as a fallback).

## Metadata per page
| Page | Title (chars) | Meta description (chars) |
|---|---|---|
| `/` | Innovexa – Website Design & App Development, Hyderabad (54) | Innovexa is a Hyderabad technology company building websites, web and mobile apps, AI agents and WhatsApp automation, plus digital marketing and hosting. (153) |
| `/about-us/` | About Innovexa – Web & Mobile App Development Company (53) | About Innovexa: a web and mobile application development and web design company with offices in Hitec City, Hyderabad and Kovilpatti, Tamil Nadu. (145) |
| `/website-designing-services/` | Website Design & Development in Hyderabad – Innovexa (52) | AI-powered website design and development in Hyderabad: responsive React websites with SEO, AEO and GEO foundations, an AI agent and WhatsApp automation. (153) |
| `/software-development/` | Web & Mobile App Development Company – Innovexa (47) | Custom web applications, Android and iOS apps, AI automation and ERP systems built with React, Node.js, Python, .NET and Flutter by Innovexa, Hyderabad. (152) |
| `/ai-agents-whatsapp-automation/` | AI Agents & WhatsApp Automation for Business – Innovexa (55) | Build AI agents, agentic AI workflows and WhatsApp Business automation with human handover that answer enquiries, capture leads and run business tasks. (151) |
| `/digital-marketing-services/` | SEO, AEO & GEO Digital Marketing Services – Innovexa (52) | Digital marketing by Innovexa: SEO, AEO and GEO, social media, Google Ads and content to help your business get found on search engines and AI answers. (151) |
| `/domain-hosting-services/` | Domain Registration & Web Hosting Services – Innovexa (53) | Domain registration, shared, cloud and VPS hosting, SSL, business email and backups, set up and managed for you on GoDaddy, Hostinger and cloud servers. (152) |
| `/school-erp-software/` | School ERP Software with WhatsApp Automation – Innovexa (55) | School ERP, AI training and WhatsApp automation for schools: attendance alerts, fee reminders, circulars, admission enquiries and an admin dashboard. (149) |
| `/training-placement/` | Full Stack Development & AI Automation Training – Innovexa (58) | Hands-on full stack development and AI automation training with live projects, resume building and mock interviews. Placement support from Innovexa. (148) |
| `/contact-us/` | Contact Innovexa – Hyderabad & Kovilpatti Offices (49) | Contact Innovexa in Hitec City, Hyderabad or Kovilpatti, Tamil Nadu. Call +91 7396494242, email info@innovexa.in or send an enquiry about your project. (151) |
| `/2026/02/25/how-to-choose-the-best-website-designing-company-in-india/` | How to Choose the Best Website Designing Company in India (57) | A practical guide to choosing a website designing company in India: check the portfolio, SEO and technical expertise, pricing transparency and reviews. (151) |
| `/2021/01/04/insurance-habit-among-people/` | Transforming the Way We Live and Work – Innovexa (48) | How artificial intelligence is changing business, healthcare and education, and why responsible, human-supervised AI use matters. (129) |
| `/2021/01/04/start-a-better-future-with-our-policy/` | Creating Videos Using AI – Innovexa (35) | How AI video creation tools turn text, images and voice into videos faster, and where human creativity still matters for marketing and training. (144) |


## Keyword plan

Keywords come from Innovexa's actual services, locations (Hitec City, Hyderabad; Kovilpatti, Tamil Nadu) and audiences (businesses, schools, learners). **No search-volume, difficulty or ranking numbers are included** because none were supplied; treat this as a starting hypothesis and re-rank it with Google Search Console data after a few weeks. The meta keywords tag is not used (search engines ignore it); keywords are applied through titles, descriptions, FAQ questions/answers, alt text and headings.


| Page | Primary keyword | Secondary keywords | Long-tail keywords |
|---|---|---|---|
| `/` | website designing company in Hyderabad | web and mobile application development; AI agents and WhatsApp automation; digital marketing services in Hyderabad; domain and hosting services | software development company in Hitec City Hyderabad; website design company with SEO and AI agent |
| `/about-us/` | about Innovexa | web design company Hyderabad; mobile app development company Hyderabad; software company Kovilpatti | web and mobile app development company in Kovilpatti Tamil Nadu |
| `/website-designing-services/` | website design and development in Hyderabad | AI-powered website design; SEO-friendly website development; responsive website design; website with WhatsApp automation | website design company with AI agent and WhatsApp automation; React website development company in Hyderabad |
| `/software-development/` | web and mobile application development company | custom software development Hyderabad; Flutter mobile app development; React web application development; custom business application development | web and mobile app development company in Hyderabad; cross-platform Android and iOS app development |
| `/ai-agents-whatsapp-automation/` | WhatsApp automation for business | AI agent development; agentic AI solutions; n8n workflow automation; WhatsApp Business API automation | AI agent for customer support with human handover; WhatsApp lead capture automation for small business |
| `/digital-marketing-services/` | digital marketing services in Hyderabad | SEO services; answer engine optimization; generative engine optimization; social media marketing; Google Ads management | SEO AEO and GEO services for small business; local SEO and Google Business Profile optimization |
| `/domain-hosting-services/` | domain registration and web hosting services | website hosting setup; GoDaddy domain and hosting; Hostinger hosting setup; VPS and cloud server setup; website migration | domain and hosting provider in Hyderabad; managed website hosting with SSL and backups |
| `/school-erp-software/` | school ERP software | school WhatsApp automation; school admission enquiry automation; AI training for school students; school parent communication app | school ERP with WhatsApp attendance and fee reminders; AI automation for schools in India |
| `/training-placement/` | full stack development training | AI automation course; placement support training; n8n and Claude training; React and Node.js course | full stack development course with live projects and placement support; AI automation training for students in Tamil Nadu |
| `/contact-us/` | contact Innovexa | web design company contact Hyderabad; software company Hitec City Hyderabad; Innovexa Kovilpatti office | website design enquiry Hyderabad |
| `/2026/02/25/how-to-choose-the-best-website-designing-company-in-india/` | website designing company in India | how to choose a web design company; SEO-friendly website design; website designing company pricing | best website designing company in India checklist |
| `/2021/01/04/insurance-habit-among-people/` | artificial intelligence in business | AI in healthcare and education; AI automation for business; responsible AI | how AI is transforming work and daily life |
| `/2021/01/04/start-a-better-future-with-our-policy/` | AI video creation | create videos using AI; AI video tools for marketing; AI explainer videos | how to create marketing videos with AI tools |

## Validation results (13 pages + 404)

- `npm run build`: sitemap/robots/llms generated, 13 pages + 404.html prerendered, `seo-validate`: **0 errors, 0 warnings**.
- Checked on every page: unique title/description, one canonical equal to the sitemap URL, robots meta, OG/Twitter set, exactly one H1, no skipped heading levels, every `<img>` has `alt`, JSON-LD parses with unique `@id`s, FAQPage equals the visible FAQ, no rating/review data anywhere.
- Browser test (Chromium): every route loads without script errors; client-side navigation updates title, canonical and JSON-LD; the Home H1 stays after the slider rotates; `/seo-services/` redirects; unknown URLs show `noindex`. The only console errors in the sandbox were blocked external font requests.

## Remaining recommendations

1. **Submit the sitemap** in Google Search Console and Bing Webmaster Tools (`https://innovexa.in/sitemap.xml`) and verify the property.
2. **Hosting rewrite:** unknown URLs still return the SPA shell with HTTP 200 (soft 404). Pages are `noindex` once rendered, but a real 404 needs a host rule (e.g. Firebase: serve `404.html` for unmatched paths). If you use Firebase, also add a 301 from `/seo-services/` to `/digital-marketing-services/` in `firebase.json`.
3. **Real reviews:** Google/Justdial ratings are intentionally not marked up. Add `aggregateRating` only after real, visible review data exists.
4. **Founding date:** the About page says "established in 2026" while the stats say "20+ Experience"; this is left untouched but an inconsistency like this weakens trust signals. Fix it, then add `foundingDate` to the Organization node.
5. **Images:** add `width`/`height` to the remaining `<img>` tags (Home hero cards, blog images) to reduce layout shift, and consider serving WebP.
6. **Content depth:** the site's blog has three posts; steady publishing on the long-tail topics above (for example "WhatsApp automation for schools", "SEO vs AEO vs GEO") is the biggest remaining lever.
7. **Social profiles / citations:** keep name, address and phone identical on Google Business Profile, Justdial, Instagram and Facebook; Twitter/X and YouTube links in the footer have no URL yet.
8. **Product facts to confirm before relying on them:** FAQ answers were written from existing site copy; have the team read them once for accuracy.
9. Rankings and AI-answer inclusion cannot be guaranteed; measure with Search Console and re-check in 4–8 weeks.

---

# Update: Hyderabad-first local SEO (before / after)

**Approved decisions applied:** H1s and UI labels unchanged; Hyderabad is the primary location and the only primary service area; no India-wide primary keywords; no invented details, ratings or reviews. The Kovilpatti branch was later confirmed as a staffed, customer-facing office and added (see "Final update" below).

## Titles and primary keywords

| Page | Before (title) | After (title) | After primary keyword |
|---|---|---|---|
| `/` | Innovexa – Website Design & App Development, Hyderabad | Innovexa – Website Design & App Development, Hyderabad (54) | website designing company in Hyderabad |
| `/about-us/` | About Innovexa – Web & Mobile App Development Company | About Innovexa – Software Company in Hitec City, Hyderabad (58) | software company in Hitec City Hyderabad |
| `/website-designing-services/` | Website Design & Development in Hyderabad – Innovexa | Website Design & Development in Hyderabad – Innovexa (52) | website design company in Hyderabad |
| `/software-development/` | Web & Mobile App Development Company – Innovexa | Mobile & Web App Development Company in Hyderabad (49) | mobile app development company in Hyderabad |
| `/ai-agents-whatsapp-automation/` | AI Agents & WhatsApp Automation for Business – Innovexa | AI Agents & WhatsApp Automation in Hyderabad – Innovexa (55) | AI automation company in Hyderabad |
| `/digital-marketing-services/` | SEO, AEO & GEO Digital Marketing Services – Innovexa | Digital Marketing & SEO Company in Hyderabad – Innovexa (55) | digital marketing company in Hyderabad |
| `/domain-hosting-services/` | Domain Registration & Web Hosting Services – Innovexa | Domain & Web Hosting Services in Hyderabad – Innovexa (53) | web hosting services in Hyderabad |
| `/school-erp-software/` | School ERP Software with WhatsApp Automation – Innovexa | School ERP & WhatsApp Automation, Hyderabad – Innovexa (54) | school ERP software in Hyderabad |
| `/training-placement/` | Full Stack Development & AI Automation Training – Innovexa | Full Stack & AI Training in Hyderabad – Innovexa (48) | full stack development training in Hyderabad |
| `/contact-us/` | Contact Innovexa – Hyderabad & Kovilpatti Offices | Contact Innovexa – Hyderabad & Kovilpatti Offices (49) | contact Innovexa Hyderabad |

Meta descriptions on every service page now start with the service and "Hyderabad" (Hitec City where it fits) and stay under 160 characters.

## Measured before / after (rendered page text)

| Page | Hyderabad in title (before → after) | "Hyderabad" mentions (before → after) | Hyderabad FAQ questions (before → after) |
|---|---|---|---|
| Home | yes → yes | 10 → 25 | 0 → 2 |
| About | no → yes | 3 → 13 | 0 → 1 |
| Website Design | yes → yes | 5 → 12 | 1 → 2 |
| Web & Mobile Application | no → yes | 2 → 12 | 0 → 2 |
| AI Agents & WhatsApp | no → yes | 2 → 11 | 0 → 1 |
| Digital Marketing | no → yes | 2 → 12 | 0 → 1 |
| Domains & Hosting | no → yes | 2 → 9 | 0 → 1 |
| School ERP | no → yes | 2 → 9 | 0 → 1 |
| Training | no → yes | 2 → 10 | 0 → 1 |
| Contact | yes → yes | 6 → 11 | 0 → 1 |

Mention counts include the footer address, FAQ text and related-link anchors; each page has one Hyderabad phrase in its title, one in its meta description, one in a new intro paragraph and one or two in FAQs.

## What changed
- **Intro copy:** a one-paragraph Hyderabad introduction on every service page, About and Home (H1 unchanged).
- **FAQs:** 1–2 Hyderabad questions per service page, plus Home, About and Contact; FAQPage JSON-LD is generated from the same text and the build fails if they differ.
- **Structured data:** Organization / ProfessionalService is Hyderabad-primary (`areaServed: Hyderabad`, India removed from Organization and all Service nodes), with `hasMap` pointing to the office on Google Maps.
- **Directions:** "Get Directions" links on Home and Contact, built from the coordinates already used by the site's embedded map.
- **Internal links:** related-link anchors now read e.g. "Mobile & Web App Development in Hyderabad"; the Home accordion's "Learn More" buttons carry visually hidden descriptive text.
- **Address consistency:** `Telangana,500081` fixed to `Telangana, 500081` (footer, Home); the validator now fails the build on that pattern.
- **llms.txt:** adds an "About Innovexa in Hyderabad" block, marks Hyderabad as the primary location and includes the directions link.
- **Validator:** new checks (Hyderabad in every service title and description, a Hyderabad FAQ per service page, Hyderabad-primary Organization, no India targeting in Service nodes, directions links present).

## Results
`npm run build`: 13 pages + 404 prerendered, validator 0 errors / 0 warnings. Browser check: every route loads, one H1 each, no missing alt text, no horizontal scroll, client-side navigation and the Home H1 behave as before.

## Open items
1. **Kovilpatti:** confirm it is a staffed, customer-facing office and give its phone number if different, then I will add it as a separate location node.
2. **Training location:** the approved title says "Training in Hyderabad". Please confirm classes or sessions actually run in Hyderabad (the gallery shows events in Tamil Nadu); FAQ and intro copy are deliberately neutral.
3. **Blog post:** the existing post title still says "in India". Its metadata is unchanged to match its H1; consider a Hyderabad-angle article.
4. **Google Business Profile:** verify the Hitec City listing (same name, address, phone, `https://innovexa.in/` as website), pick the closest primary category, list services, add photos, and collect genuine reviews. Keep NAP identical on Justdial, Facebook and Instagram.

---

# Final update: Kovilpatti location and training confirmation

**Confirmed by the business:** Kovilpatti is a staffed, customer-facing office and uses the same office phone as Hyderabad; training is delivered in Hyderabad.

## Structured data (all 13 pages, via `src/seo/schema.js`)
- **Primary:** `https://innovexa.in/#organization` stays the Hyderabad `Organization` / `ProfessionalService` (Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081; coordinates; `hasMap`; `areaServed: Hyderabad`).
- **Secondary:** new `LocalBusiness` node `https://innovexa.in/#kovilpatti` named "Innovexa – Kovilpatti Branch" with the project's existing address (1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti, Tamil Nadu 628502), the same telephone (+91 7396494242) and email, and `parentOrganization` pointing to the main Organization.
- **Linking:** the Organization lists the branch under `subOrganization` and `location`; the branch points back through `parentOrganization`. No coordinates, hours or separate phone were added because none were provided.
- **Training:** the approved title "Full Stack & AI Training in Hyderabad" is kept; the Training intro now says the training is offered in Hyderabad, and the related-link anchor reads "Full Stack & AI Training in Hyderabad".

## Validation
`npm run build`: 13 pages + 404 prerendered; validator **0 errors, 0 warnings**. New checks: Kovilpatti node present with the correct address, same phone/email as the main business, two-way link to the Organization, and every `@id` reference in each page's JSON-LD resolves. Browser check on all routes: one H1, no missing alt text, no horizontal scroll.

## Remaining (offsite)
Verify the Google Business Profile for Hitec City, and create a separate profile for Kovilpatti only with its own verification; keep name, address and phone identical across Justdial, Facebook and Instagram; collect genuine reviews. Rankings and AI-answer inclusion cannot be guaranteed.

---

# Preview verification report (Firebase preview channel)

**Preview URL:** https://innovexademo--preview-vcr3sph3.web.app (project `innovexademo`, expires 2026-11-19). Production was not deployed and the live site was not changed.

| # | Check | Status | Evidence / notes |
|---|---|---|---|
| 1 | n8n Webhook CORS updated (Allowed Origins) | **NOT VERIFIED – manual step required** | The n8n cloud workspace asks for a login in the browser pane; credentials were not entered. See "Manual n8n steps" below. |
| 2 | `/seo-services/` returns 301 to `/digital-marketing-services/` | **NOT VERIFIED (exact code)** | curl from the build sandbox is blocked (HTTP 403 on CONNECT). In the browser, `fetch(..., {redirect:'manual'})` returns `opaqueredirect` (a 3xx redirect, not a rewrite) and the browser lands on `/digital-marketing-services/`. The same `firebase.json` returned 301 in the local Firebase emulator. Confirm with `curl -I` on your machine. |
| 3 | `/seo-services` returns 301 to `/digital-marketing-services/` | **NOT VERIFIED (exact code)** | Same as above. |
| 4 | `/about-us` returns 301 to `/about-us/` | **NOT VERIFIED (exact code)** | Same as above. Redirect itself: PASS. |
| 5 | Chat widget opens on the preview and stays on the site (Home) | **PASS** | Header "Chat On WhatsApp" opens the Innovexa chat panel, no navigation to wa.me. |
| 6 | Chat widget on two service pages | **PASS (opens)** | Tested on Software and AI Agents pages locally and the Home page on the preview; widget script is served on all 13 pages. |
| 7 | n8n webhook receives the request and the reply renders | **FAIL** | Browser resource timing shows `POST https://aroganam2026.app.n8n.cloud/webhook/innovexa-chat` returned **HTTP 500** from the preview origin, and the widget shows its fallback message. The request reaches n8n, so the workflow/webhook is erroring on n8n's side (check the workflow's Executions tab) in addition to any CORS setting. |
| 8 | 13 public pages, direct URL (200, title ≤ 65, description 70–170, canonical `https://innovexa.in/…`, unique, one H1, alt on all images, FAQ schema = visible FAQ) | **PASS (13/13)** | |
| 9 | Hyderabad primary + Kovilpatti LocalBusiness structured data | **PASS (13/13)** | Hyderabad 500081 `ProfessionalService`; Kovilpatti 628502 `LocalBusiness`, same phone, `parentOrganization` link. |
| 10 | `sitemap.xml`, `robots.txt`, `llms.txt` | **PASS** | 13 URLs, all `https://innovexa.in/`; robots has the Sitemap line; correct content types. |
| 11 | Genuine 404 | **PASS** | `/nope-xyz/` and `/nope/a/b` return 404 with the custom page and `noindex`; `/_redirects` returns 404. |
| 12 | Mobile (390 px): no horizontal scroll, no broken images | **PASS (13/13)** | |
| 13 | Navigation, contact form validation, Get Directions link, map embed | **PASS** | Directions link: `https://www.google.com/maps/dir/?api=1&destination=17.44600,78.38469`. |
| 14 | Contact form delivery (real submission) | **NOT VERIFIED** | Needs a real submission with the Web3Forms key. |
| 15 | JavaScript errors / broken assets on the preview | **PASS** | No script errors; no failed asset requests. The only failing requests are the two chat-webhook 500s (item 7). |
| 16 | Build validator (`npm run build`) | **PASS** | 13 pages + 404, 0 errors, 0 warnings. |

## Manual n8n steps (could not be done from here)
1. Sign in to https://aroganam2026.app.n8n.cloud and open the chat workflow (webhook path `innovexa-chat`).
2. Click the **Webhook** node, then **Add option → Allowed Origins (CORS)** and enter exactly: `https://innovexademo--preview-vcr3sph3.web.app,https://innovexa.in,https://www.innovexa.in,http://localhost:3000,http://localhost:5173` (no wildcard).
3. Make sure the node uses the **Production** URL (`/webhook/innovexa-chat`, not `/webhook-test/`), then **Save** and switch the workflow **Active**.
4. Open **Executions** and look at the failed run from the website's "Hi" message. The HTTP 500 means the workflow itself failed, so fix the failing node there. Common causes are a missing field in the incoming body (`phone`, `message`, `name`, `interactiveId`) or a missing credential.
5. Hard-refresh the preview and send a message; the bot reply should appear instead of the fallback message.

## Remaining issues
- Chat webhook returns HTTP 500 (item 7): needs the n8n steps above.
- Exact redirect status codes need a `curl -I` from your machine (items 2–4).
- Real contact-form submission not tested (item 14).

---

# Final SEO / AEO / GEO audit (scope: SEO, AEO and GEO only)

**Scope note:** the n8n chatbot, chat widget, n8n webhook, contact form / Web3Forms, other integrations, UI and design were not touched in this round. The chatbot is temporarily unavailable because its credits expired; that is expected and was left as it is. No source files were changed in this audit round (no SEO issue needed fixing). Nothing was deployed and the production site was not changed.

Status legend: **PASS**, **FAIL**, **NOT VERIFIED**.

## Completed work
- **SEO:** unique Hyderabad-first titles and descriptions; self-referencing canonicals on `https://innovexa.in`; robots meta; Open Graph and Twitter tags; prerendered HTML per route so metadata and text are in the initial response; one H1 per page with no skipped levels; alt text on every image; related-service links with descriptive anchors; generated `sitemap.xml`, `robots.txt`, 301 redirect for `/seo-services/`, genuine 404 handling (Firebase config, no catch-all rewrite).
- **AEO:** visible FAQ sections (Hyderabad-specific questions first) on Home, About, Contact and all service/training pages; FAQPage JSON-LD generated from the same data as the visible text; no FAQ on blog posts, no filler questions.
- **GEO:** consistent business facts (name, address, phone, email) from one source; Organization + ProfessionalService (Hyderabad primary), separate Kovilpatti LocalBusiness linked to it, Service/Course/BlogPosting nodes; `hasMap` and Get Directions link; `llms.txt` with company facts, both offices and disclaimers.

## Final validation results

| Check | Status | Evidence |
|---|---|---|
| `npm run build` | **PASS** | 13 pages + 404 prerendered; validator 0 errors, 0 warnings |
| Unique titles (≤ 65 chars) and descriptions (70–170) | **PASS** | 13/13 |
| Canonical URLs (`https://innovexa.in/...`, equal to sitemap and og:url) | **PASS** | 13/13 |
| Heading hierarchy, exactly one H1 | **PASS** | 13/13, no skipped levels |
| Image alt text | **PASS** | every `<img>` has `alt` |
| Internal links | **PASS** | 395 internal links checked, 0 broken |
| Assets referenced in HTML exist | **PASS** | 0 missing |
| Hyderabad keyword coverage | **PASS** | Hyderabad in title and description of all 10 site pages; primary keyword per page in `src/seo/pages.js`; 9–25 mentions per page including footer, FAQs and links, no stuffed phrases |
| Hyderabad = primary location | **PASS** | Organization/ProfessionalService: Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad 500081, `areaServed: Hyderabad`, `hasMap` |
| Kovilpatti = secondary location | **PASS** | LocalBusiness `#kovilpatti`: 1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti 628502; same phone and email; parent link to the Organization; two-way references resolve |
| Service / Course / BlogPosting structured data | **PASS** | Service on 6 pages, Course on Training, BlogPosting on 3 posts; no ratings or reviews anywhere |
| FAQ markup equals visible FAQ | **PASS** | checked on every page with an FAQ |
| `sitemap.xml` | **PASS** | 13 canonical URLs, valid namespace, real lastmod dates only |
| `robots.txt` | **PASS** | allows crawling, Sitemap line present |
| `llms.txt` | **PASS** | 13 links, all resolve; both offices; disclaimers present; no ranking claims |
| Consistent company info (name, phone, address format) | **PASS** | phone on all pages; no `Telangana,500081` formatting errors |
| Redirects (local Firebase emulator) | **PASS** | `/seo-services/` 301 → `/digital-marketing-services/`; `/seo-services` 301 → same; `/about-us` 301 → `/about-us/` |
| Redirects on the preview URL (exact code) | **NOT VERIFIED** | curl blocked from the test environment; browser confirms a redirect and the correct landing page. Confirm with `curl -I` from your computer |
| Genuine 404 | **PASS** | unknown URLs return 404 with the custom page and `noindex` (emulator and preview) |
| Mobile responsiveness (390 px, 13 pages) | **PASS** | no horizontal scroll, no broken images, no script errors |
| Claims review | **PASS** | no guarantee of rankings or AI visibility; the text that mentions guarantees is a disclaimer |
| Google Rich Results Test / Search Console | **NOT VERIFIED** | external tools, not run |
| Chatbot, n8n, contact form delivery | **NOT VERIFIED (out of scope)** | intentionally not touched or tested |

## Remaining external tasks
1. Submit `https://innovexa.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
2. Run the structured data through Google's Rich Results Test and the Schema.org validator after production deploy.
3. Verify the Google Business Profile (Hitec City) with the same name, address, phone and website; create a separate verified profile for Kovilpatti; keep details identical on Justdial, Facebook and Instagram; collect genuine reviews.
4. Confirm the exact 301 codes with `curl -I` on the preview or production URL.
5. Optional copy review: existing client copy says "Rank higher on Google" (Digital Marketing) and "SEO-friendly designs to boost Google rankings" (Home). These are not guarantees, but you may want softer wording; they were left unchanged.
6. Rankings and visibility in Google or AI answer engines cannot be guaranteed. Re-check Search Console data in 4–8 weeks.

---

## Four-city update (Hyderabad, Vizag, Vijayawada, Guntur)

**Scope:** SEO, AEO, GEO copy/metadata/structured data only. No UI, chat widget, n8n, Web3Forms or routing changes. Not deployed.

**Location model**
- Hyderabad (Hitec City): primary business location and head office.
- Kovilpatti: secondary office (unchanged).
- Visakhapatnam (Vizag), Vijayawada, Guntur: target service areas only. No address, office, branch or LocalBusiness node is created for them, and no new city pages (no duplicate/doorway pages).

**Changes**
| Area | Change |
|---|---|
| Titles | Unchanged (Hyderabad-primary). Four-city titles would look stuffed and dilute the primary location; the cities are carried in descriptions, copy, FAQs and schema instead. |
| Descriptions | Home, Website, Software, AI, Marketing, Hosting, School now name the service areas (all 147-164 chars). Training stays Hyderabad-only (training confirmed only there). About/Contact stay office-focused. |
| Keywords | City long-tail keywords added to Website, Software, AI, Marketing (no search-volume claims). |
| Content | One natural sentence added to Home, About, Website, Software, AI, Marketing and School intros. |
| FAQs (visible + FAQPage schema, kept identical) | Home "Which cities does Innovexa serve?", Contact "Does Innovexa have offices in Vizag, Vijayawada or Guntur?" (No), plus one city question each for Website, Software, AI, Marketing. |
| Structured data | Organization and Service `areaServed` now a list of 4 City nodes (Hyderabad first, Visakhapatnam with alternateName Vizag). |
| llms.txt | New "Service areas" section; offices section unchanged. |
| Validator | Fixed areaServed check (now array); new checks: all 4 areas in Organization and Service, no office/address node for Andhra cities, no copy implying an office there, Vizag in key descriptions. |

**Results**
- `npm run build`: PASS (13 pages + 404, seo-validate 0 errors, 0 warnings).
- Chat widget tags in dist/index.html: present and untouched.
- Local browser/emulator re-test, redirect status codes and live indexing: NOT VERIFIED in this update.
- No ranking or AI-visibility outcome is guaranteed.

---

## Final validation – four target locations (2026-11-12)

Hyderabad = primary office; Kovilpatti = secondary office; Visakhapatnam (Vizag), Vijayawada, Guntur = service areas only.

| Check | Result |
|---|---|
| `npm run build` (generate, vite, SSR, prerender, validate) | PASS – 13 pages + 404.html, 0 errors, 0 warnings |
| Metadata (13 pages) | PASS – titles 35–59 chars, descriptions 129–164 chars, one canonical each = https://innovexa.in + path, index,follow |
| Canonicals | PASS – all absolute, trailing slash, match sitemap |
| FAQs | PASS – FAQPage generated from visible FAQ text; validator confirms equality on every page |
| Structured data | PASS – Organization (Hyderabad primary, 4 City areaServed), Kovilpatti LocalBusiness, WebSite, WebPage, Breadcrumb, Service/Course, BlogPosting, FAQPage; all @ids resolve; no office node for Andhra cities; no ratings/reviews |
| sitemap.xml | PASS – 13 URLs, public indexable pages only |
| robots.txt | PASS – allows all, references sitemap |
| llms.txt | PASS – 13 links resolve, both offices, "Service areas" section, no guarantee claims |
| Claim scan | PASS – only "cannot guarantee rankings" disclaimers found |
| Internal links / assets / NAP | PASS – 0 broken links, 0 missing assets, phone consistent |
| Browser smoke test (desktop 1280 + mobile 390, 13 routes) | PASS – HTTP 200, exactly one H1, no horizontal overflow, 0 JS errors |
| Chat widget / n8n / contact form / UI | Untouched (widget tags present in dist) |
| Firebase 301 status codes, live indexing, rankings | NOT VERIFIED (needs live/preview curl; no outcome guaranteed) |
| Deployment | NOT DEPLOYED – awaiting approval |

---

## Final corrections: image alt text and Firebase redirects/404 (2026-11-12)

**Changed**
- `src/components/Footer.jsx` and `src/pages/BlogPost.jsx`: blog thumbnails (recent posts / more articles) changed from `alt=""` to the post's existing `imageAlt`. No image, size, path or layout change.
- `firebase.json`: no change from the previous version (see redirect note).

**Image alt audit (13 pages, prerendered HTML)** – PASS
- Remaining `alt=""` images are decorative only: (a) the `aria-hidden` second copy of the technology logo marquee on the home page (each logo already has alt text in the visible copy); (b) the small service thumbnails inside navigation links, whose adjacent link label and description already name the service (empty alt avoids duplicate screen-reader output).
- No `<img>` is missing an alt attribute. Content images (hero/service, office, founder, blog cards) have descriptive alt text.

**Firebase Hosting emulator test (firebase-tools emulator, hosting only)** – PASS
| Request | Result |
|---|---|
| `/seo-services/` | 301 → `/digital-marketing-services/` |
| `/seo-services` | 301 → `/digital-marketing-services/` |
| `/about-us` | 301 → `/about-us/` |
| `/about-us/`, `/` , `/digital-marketing-services/` | 200 |
| `/contact-us` | 301 → `/contact-us/` |
| `/nope/`, `/nope.html`, `/blog/` | 404 with custom `404.html` ("Page Not Found – Innovexa") |

Notes: `/about-us` → `/about-us/` is handled by `"trailingSlash": true`. An explicit rule for it was tried and removed because Firebase matches it with or without the slash and it caused `/about-us/` to redirect to itself (loop). There is no catch-all rewrite, so unknown URLs never serve the homepage. React Router routes are unaffected (all pages are prerendered static files). Emulator results only; the live preview/production status codes are NOT VERIFIED until tested with `curl -I` after deployment.

**Build and checks**: `npm run build` PASS (13 pages + 404.html, seo-validate 0 errors, 0 warnings). 395 internal links, 0 broken; 0 missing assets; NAP consistent.
**Not modified**: chat widget files, n8n webhook/integration, contact form/Web3Forms, UI/layout. **Not deployed.**
