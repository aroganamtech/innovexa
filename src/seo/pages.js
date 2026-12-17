// Page-by-page SEO data: titles, descriptions, keyword plan, images, lastmod and FAQ sources.
// Keywords are derived from Innovexa's real services and locations. No search-volume or ranking figures are included
// because none were provided; validate priorities in Google Search Console once the site has data.
import { POSTS, SERVICE_PAGES, HOME, ABOUT, CONTACT } from '../data/content.js';
import { AI_PAGE, WEB_PAGE, SCHOOL_PAGE, SOFTWARE, MARKETING_SECTIONS, HOSTING_SECTIONS, TRAINING, MENU } from '../data/offerings.js';

const IMG = (import.meta.env?.VITE_ASSET_BASE || '/uploads/') + '2026/10/';
// Date the metadata and FAQ copy were last changed. Update when a page's content changes.
const UPDATED = '2026-11-12';

const secs = (a) => a.map((s) => ({ name: s.title, description: s.text }));
const faqItems = (f) => (f ? f.items.map(([q, a]) => ({ q, a })) : null);
const blks = (a) => a.map((b) => ({ name: b.tag, description: b.paras[0] }));

export const PAGES = [
  {
    path: '/', key: 'home', crumb: 'Home', kind: 'home', lastmod: UPDATED, image: IMG + 'photo-software.jpg',
    title: 'Innovexa – Website Design & App Development, Hyderabad',
    description: 'Hyderabad technology company building websites, mobile apps, AI agents and WhatsApp automation, plus digital marketing, for Hyderabad, Vizag, Vijayawada and Guntur.',
    h1: 'Innovexa – Website Design, Web & Mobile App Development, AI Automation and Digital Marketing in Hyderabad',
    keywords: {
      primary: 'website designing company in Hyderabad',
      secondary: ['web and mobile application development Hyderabad', 'AI agents and WhatsApp automation Hyderabad', 'digital marketing company in Hyderabad', 'domain and hosting services Hyderabad'],
      longTail: ['IT company in Hitec City Hyderabad', 'software development company in Hitec City Hyderabad'],
    },
    faq: faqItems(HOME.faq),
  },
  {
    path: '/about-us/', key: 'about', crumb: 'About Us', kind: 'about', lastmod: UPDATED, image: IMG + 'photo-software.jpg',
    title: 'About Innovexa – Software Company in Hitec City, Hyderabad',
    description: 'About Innovexa: a web and mobile app development, web design and AI automation company headquartered in Hitec City, Hyderabad, with a branch in Kovilpatti.',
    keywords: {
      primary: 'software company in Hitec City Hyderabad',
      secondary: ['about Innovexa Hyderabad', 'web design company Hyderabad', 'mobile app development company Hyderabad'],
      longTail: ['IT company in Hitec City Hyderabad'],
    },
    faq: faqItems(ABOUT.faq),
  },
  {
    path: '/website-designing-services/', key: 'website', crumb: 'Website Design & Development', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-web.jpg',
    title: 'Website Design & Development in Hyderabad – Innovexa',
    description: 'Website design company in Hitec City, Hyderabad, serving Vizag, Vijayawada and Guntur: responsive React websites with SEO, AEO and GEO foundations.',
    keywords: {
      primary: 'website design company in Hyderabad',
      secondary: ['website development company in Hyderabad', 'AI-powered website design Hyderabad', 'SEO-friendly website design Hyderabad', 'website with WhatsApp automation Hyderabad'],
      longTail: ['website design company in Hitec City Hyderabad', 'React website development Hyderabad', 'website design company in Visakhapatnam', 'website designers in Vijayawada', 'website development in Guntur'],
    },
    service: { name: 'AI-Powered Website Design & Development', type: 'Website design and development', offers: blks(WEB_PAGE.blocks) },
    faq: faqItems(WEB_PAGE.faq),
  },
  {
    path: '/software-development/', key: 'software', crumb: 'Web & Mobile Application', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-software.jpg',
    title: 'Mobile & Web App Development Company in Hyderabad',
    description: 'App development company in Hitec City, Hyderabad, serving Vizag, Vijayawada and Guntur: custom web apps, Android and iOS apps, AI automation and ERP.',
    keywords: {
      primary: 'mobile app development company in Hyderabad',
      secondary: ['web application development company in Hyderabad', 'custom software development Hyderabad', 'Flutter app development Hyderabad', 'React and Node.js development Hyderabad'],
      longTail: ['software development company in Hitec City Hyderabad', 'Android and iOS app development company Hyderabad', 'mobile app development in Vizag', 'app development company in Vijayawada', 'software development in Guntur'],
    },
    service: { name: 'Web & Mobile Application Development', type: 'Web and mobile application development', offers: secs(SOFTWARE.sections) },
    faq: faqItems(SOFTWARE.faq),
  },
  {
    path: '/ai-agents-whatsapp-automation/', key: 'ai', crumb: 'AI Agents & WhatsApp Automation', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-ai-hero.jpg',
    title: 'AI Agents & WhatsApp Automation in Hyderabad – Innovexa',
    description: 'AI automation company in Hitec City, Hyderabad, serving Vizag, Vijayawada and Guntur: AI agents, agentic workflows and WhatsApp Business automation.',
    keywords: {
      primary: 'AI automation company in Hyderabad',
      secondary: ['WhatsApp automation Hyderabad', 'AI agent development Hyderabad', 'WhatsApp Business API automation Hyderabad', 'n8n workflow automation Hyderabad'],
      longTail: ['AI chatbot and WhatsApp automation for Hyderabad businesses', 'AI agent with human handover Hyderabad', 'WhatsApp automation in Vizag', 'WhatsApp automation for businesses in Vijayawada and Guntur'],
    },
    service: { name: 'AI Agents, Agentic AI & WhatsApp Automation', type: 'AI agent development and WhatsApp automation', offers: blks(AI_PAGE.blocks) },
    faq: faqItems(AI_PAGE.faq),
  },
  {
    path: '/digital-marketing-services/', key: 'marketing', crumb: 'Digital Marketing', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-marketing.jpg',
    title: 'Digital Marketing & SEO Company in Hyderabad – Innovexa',
    description: 'Digital marketing and SEO company in Hitec City, Hyderabad, serving Vizag, Vijayawada and Guntur: SEO, AEO and GEO, social media, Google Ads and content.',
    keywords: {
      primary: 'digital marketing company in Hyderabad',
      secondary: ['SEO services in Hyderabad', 'local SEO Hyderabad', 'Google Ads management Hyderabad', 'social media marketing Hyderabad', 'AEO and GEO services Hyderabad'],
      longTail: ['Google Business Profile optimization Hyderabad', 'SEO company in Hitec City Hyderabad', 'digital marketing company in Visakhapatnam', 'SEO services in Vijayawada', 'digital marketing in Guntur'],
    },
    service: { name: 'Digital Marketing (SEO, AEO & GEO)', type: 'Digital marketing', offers: secs(MARKETING_SECTIONS.sections) },
    faq: faqItems(SERVICE_PAGES.marketing.faq),
  },
  {
    path: '/domain-hosting-services/', key: 'hosting', crumb: 'Domains & Hosting', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-hosting.jpg',
    title: 'Domain & Web Hosting Services in Hyderabad – Innovexa',
    description: 'Domain registration and web hosting from Hyderabad for businesses in Vizag, Vijayawada and Guntur too: hosting, SSL, business email and backups by Innovexa.',
    keywords: {
      primary: 'web hosting services in Hyderabad',
      secondary: ['domain registration in Hyderabad', 'GoDaddy and Hostinger setup Hyderabad', 'VPS and cloud hosting setup Hyderabad', 'website migration Hyderabad'],
      longTail: ['domain and hosting provider in Hyderabad', 'managed hosting with SSL and backups Hyderabad'],
    },
    service: { name: 'Domain & Hosting Services', type: 'Domain registration and web hosting', offers: secs(HOSTING_SECTIONS.sections) },
    faq: faqItems(SERVICE_PAGES.hosting.faq),
  },
  {
    path: '/school-erp-software/', key: 'school', crumb: 'School ERP Software', kind: 'service', lastmod: UPDATED, image: IMG + 'photo-school.jpg',
    title: 'School ERP & WhatsApp Automation, Hyderabad – Innovexa',
    description: 'School ERP and WhatsApp automation for schools in Hyderabad, Vizag, Vijayawada and Guntur: attendance alerts, fee reminders, circulars and admissions.',
    keywords: {
      primary: 'school ERP software in Hyderabad',
      secondary: ['school WhatsApp automation Hyderabad', 'school admission enquiry automation', 'AI training for school students Hyderabad', 'school parent communication app Hyderabad'],
      longTail: ['school ERP with WhatsApp attendance and fee alerts Hyderabad'],
    },
    service: { name: 'School ERP Software & WhatsApp Automation', type: 'School management software and automation', offers: blks(SCHOOL_PAGE.blocks) },
    faq: faqItems(SCHOOL_PAGE.faq),
  },
  {
    path: '/training-placement/', key: 'training', crumb: 'Training & Placements', kind: 'training', lastmod: UPDATED, image: IMG + 'photo-training.jpg',
    title: 'Full Stack & AI Training in Hyderabad – Innovexa',
    description: 'Full stack development and AI automation training with live projects, resume building and mock interviews. Placement support from Innovexa, Hyderabad.',
    keywords: {
      primary: 'full stack development training in Hyderabad',
      secondary: ['AI automation course Hyderabad', 'placement support training Hyderabad', 'React and Node.js course Hyderabad', 'n8n and Claude training'],
      longTail: ['full stack course with live projects and placement support Hyderabad'],
    },
    courses: TRAINING.sections.slice(0, 2).map((s) => ({ name: s.title, description: s.text })),
    faq: faqItems(SERVICE_PAGES.training.faq),
  },
  {
    path: '/contact-us/', key: 'contact', crumb: 'Contact Us', kind: 'contact', lastmod: UPDATED, image: IMG + 'photo-software.jpg',
    title: 'Contact Innovexa – Hyderabad & Kovilpatti Offices',
    description: 'Contact Innovexa at Hitec City, Hyderabad or our Kovilpatti branch. Call +91 7396494242, email info@innovexa.in or get directions to our Hyderabad office.',
    keywords: {
      primary: 'contact Innovexa Hyderabad',
      secondary: ['IT company contact Hitec City Hyderabad', 'website design enquiry Hyderabad', 'Innovexa Hyderabad office directions'],
      longTail: ['Innovexa Hyderabad phone number and address'],
    },
    faq: faqItems(CONTACT.faq),
  },
];

// Blog posts: titles/descriptions here; dates come from the WordPress-style permalinks (the published date).
const POST_SEO = {
  'how-to-choose': {
    title: 'How to Choose the Best Website Designing Company in India',
    description: 'A practical guide to choosing a website designing company in India: check the portfolio, SEO and technical expertise, pricing transparency and reviews.',
    keywords: { primary: 'how to choose a website designing company', secondary: ['website designing company in India', 'SEO-friendly website design', 'website designing company pricing'], longTail: ['website designing company checklist', 'choosing a web design company in Hyderabad'] },
    published: '2026-02-25',
  },
  transforming: {
    title: 'Transforming the Way We Live and Work – Innovexa',
    description: 'How artificial intelligence is changing business, healthcare and education, and why responsible, human-supervised AI use matters.',
    keywords: { primary: 'artificial intelligence in business', secondary: ['AI in healthcare and education', 'AI automation for business', 'responsible AI'], longTail: ['how AI is transforming work and daily life'] },
    published: '2021-01-04',
  },
  'creating-videos': {
    title: 'Creating Videos Using AI – Innovexa',
    description: 'How AI video creation tools turn text, images and voice into videos faster, and where human creativity still matters for marketing and training.',
    keywords: { primary: 'AI video creation', secondary: ['create videos using AI', 'AI video tools for marketing', 'AI explainer videos'], longTail: ['how to create marketing videos with AI tools'] },
    published: '2021-01-04',
  },
};

export const POST_PAGES = POSTS.map((p) => {
  const s = POST_SEO[p.slug];
  return {
    path: p.path, key: 'post-' + p.slug, crumb: p.pageTitle, kind: 'post', lastmod: s.published, published: s.published,
    image: p.heroImage || p.image, imageAlt: p.imageAlt, title: s.title, description: s.description, keywords: s.keywords,
    post: { headline: p.pageTitle, section: p.category || 'Technology' },
  };
});

export const ALL_PAGES = [...PAGES, ...POST_PAGES];

export const NOT_FOUND = {
  key: 'notfound', path: null, kind: 'notfound', title: 'Page Not Found – Innovexa',
  description: 'The page you are looking for cannot be found. Visit the Innovexa home page for our services.',
};

export const normalizePath = (p) => {
  let x = String(p || '/').split('#')[0].split('?')[0];
  if (!x.startsWith('/')) x = '/' + x;
  if (!x.endsWith('/')) x += '/';
  return x;
};
export const getPage = (p) => ALL_PAGES.find((x) => x.path === normalizePath(p)) || null;

// Pages that belong in sitemap.xml: public, indexable, canonical. /seo-services/ is a redirect and is excluded.
export const indexablePages = () => ALL_PAGES.filter((p) => !p.noindex);

export const SERVICE_LINKS = Object.fromEntries(MENU.map((m) => [m.to, m.label]));
