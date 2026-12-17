# Innovexa – content inventory (audit of https://innovexa.in/, 26 Oct 2026)

Source CMS: WordPress 7.1.3 + Elementor + "bosa" theme. All text lives in `src/data/content.js` (single source of truth).

## Pages (all accessible URLs; paths preserved)
| # | Original URL | React route | Status |
|---|---|---|---|
| 1 | `/` | `/` | Full: 2-slide hero, Why Us/Vision/Mission, Web Designing intro, About, What We're Best At (6), Expertise + 8 tech logos, counters (10 / 20+ / 3 / 1), Why Choose (5), Services list (4), CTA, 3 blog cards, contact strip |
| 2 | `/about-us/` | same | Full |
| 3 | `/website-designing-services/` | same | Full: 4 paragraphs, 3 pricing plans (19 rows each), renewal line, 5 expertise logos |
| 4 | `/seo-services/` | same | Full (4 paragraphs) |
| 5 | `/digital-marketing-services/` | same | Full (4 paragraphs) |
| 6 | `/domain-hosting-services/` | same | Full (4 paragraphs) |
| 7 | `/school-erp-software/` | same | **Original contains only title + breadcrumb** – reproduced as-is |
| 8 | `/training-placement/` | same | **Original contains only title + breadcrumb** – reproduced as-is |
| 9 | `/portfolio/` | same | **Original contains only title + breadcrumb** – reproduced as-is |
| 10 | `/contact-us/` | same | Full (address, phone, email, Google map embed). No form exists on the original page |
| 11 | `/2026/02/25/how-to-choose-the-best-website-designing-company-in-india/` | same | Full article + sidebar + comment form |
| 12 | `/2021/01/04/insurance-habit-among-people/` | same | Article body only (the live page renders no title/meta) |
| 13 | `/2021/01/04/start-a-better-future-with-our-policy/` | same | Full article (Jan 4, 2021; tags AI, Ai Videos, Create Videos) |

Header: Home · About Us · Services (Web Designing, Search Engine Optimisation, Digital Marketing, Domains & Hosting, School ERP Software) · Training & Placements · Portfolio · Contact Us · "Chat On WhatsApp" (wa.me/917396494242).
Footer: About Innovexa, social (Instagram, Facebook, Twitter, Youtube), 4 service links, Recent Posts, Location/Call/E-Mail, ©2026.

## Brand colours (sampled from `logo-final.png` pixels)
- Dominant purple ≈ `#682898` (verified, ~90% of logo pixels) → `--brand`
- Vivid purple ≈ `#A000FF` (verified) → `--brand-vivid`
- Crimson ≈ `#C80850` (verified, small accent) → `--accent`
- Live-site buttons use `#783B9E` / `#700DB0` (verified computed styles).
- Dark surfaces (`#0D0716` etc.) are NOT original brand colours: they are purple-tinted neutrals chosen to reproduce Aroganam's dark theme. The live Innovexa site is light-themed.

## Aroganam reference (aroganam.com) – design tokens reproduced
Poppins 400–900, near-black page background, fixed translucent blurred header with rounded nav pills, black-weight headings, gradient-clipped headline text, blurred glow orbs, glowing gradient pill buttons, rounded-3xl bordered gradient cards with border/glow hover, uppercase eyebrow labels, scroll-reveal motion.

## Items NOT reproduced / needing your decision
1. **Placeholder text on the 6 "What We're Best At" cards**: the live HTML contains template Lorem-ipsum text ("A small river named Duden…") plus `+1 (859) 254-6589` and `info@example.com`. Not displayed (you asked for no placeholders / invented content). Titles and images kept.
2. **Twitter / Youtube** footer entries have no URL on the original; rendered as inactive labels.
3. **Original `#` links** ("LET'S START OUR JOURNEY", "More About Us", pricing buttons): pointed to `/contact-us/` and `/about-us/` so every button works. Original destinations for the pricing buttons are unknown.
4. **Images are hot-linked** from innovexa.in (the build sandbox cannot download from that host). Download `wp-content/uploads/...` files into `src/assets/` for self-hosting.
5. **Comments**: form + validation built; submission requires a backend (`VITE_COMMENT_ENDPOINT`). Not claimed to work.
6. Original blog page structure of post 2 is broken on the live site (no heading); kept as found.

## Change log: client requirement update
Original SEO page text and Portfolio page were removed at the client's request. New sections are authored copy in `src/data/offerings.js` (not original Innovexa content).
