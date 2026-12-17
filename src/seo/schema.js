// JSON-LD builder. Every node describes content that is visible on the page; nothing here is invented
// (no ratings, reviews, prices or counts). FAQPage is emitted only for FAQs that are rendered on the page.
import { SITE_URL, BRAND, LOCALE, ORG, ORG_ID, WEBSITE_ID, MAPS_LINK, KOVILPATTI_ID, SERVICE_AREAS, SERVICE_AREAS_ALT, abs } from './config.js';

const areaServed = () => SERVICE_AREAS.map((n) => ({ '@type': 'City', name: n, ...(SERVICE_AREAS_ALT[n] ? { alternateName: SERVICE_AREAS_ALT[n] } : {}) }));
const clean = (o) => JSON.parse(JSON.stringify(o));
const pageUrl = (p) => SITE_URL + p.path;

const address = (o) => ({ '@type': 'PostalAddress', streetAddress: o.streetAddress, addressLocality: o.locality, addressRegion: o.region, postalCode: o.postalCode, addressCountry: 'IN' });

export function organizationNode() {
  const [hyd, ...rest] = ORG.offices;
  return clean({
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORG_ID,
    name: ORG.name,
    url: SITE_URL + '/',
    logo: { '@type': 'ImageObject', url: ORG.logo },
    image: ORG.logo,
    description: ORG.description,
    email: ORG.email,
    telephone: ORG.phone,
    sameAs: ORG.sameAs,
    address: address(hyd),
    geo: { '@type': 'GeoCoordinates', latitude: +hyd.geo.lat.toFixed(5), longitude: +hyd.geo.lng.toFixed(5) },
    areaServed: areaServed(),
    hasMap: MAPS_LINK,
    location: [{ '@type': 'Place', name: hyd.name, address: address(hyd), geo: { '@type': 'GeoCoordinates', latitude: +hyd.geo.lat.toFixed(5), longitude: +hyd.geo.lng.toFixed(5) } }, ...rest.map((o, i) => ({ '@id': KOVILPATTI_ID }))],
    subOrganization: rest.map(() => ({ '@id': KOVILPATTI_ID })),
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: ORG.phone, email: ORG.email, areaServed: 'Hyderabad', availableLanguage: ['English'] }],
    knowsAbout: ORG.knowsAbout,
  });
}

// Secondary location: a separate LocalBusiness that belongs to the main Organization (same business phone and email).
export function branchNodes() {
  return ORG.offices.slice(1).map((o) => clean({
    '@type': 'LocalBusiness', '@id': KOVILPATTI_ID, name: BRAND + ' – ' + o.name, url: SITE_URL + '/contact-us/',
    parentOrganization: { '@id': ORG_ID }, logo: ORG.logo, image: ORG.logo, email: ORG.email, telephone: ORG.phone,
    address: address(o), areaServed: { '@type': 'City', name: o.locality },
  }));
}

export const websiteNode = () => ({ '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE_URL + '/', name: BRAND, description: ORG.description, inLanguage: LOCALE, publisher: { '@id': ORG_ID } });

const WEBPAGE_TYPE = { about: 'AboutPage', contact: 'ContactPage' };

export function buildGraph(page) {
  const url = pageUrl(page);
  const g = [organizationNode(), ...branchNodes(), websiteNode()];

  const wp = {
    '@type': WEBPAGE_TYPE[page.kind] || 'WebPage', '@id': url + '#webpage', url, name: page.title, description: page.description,
    inLanguage: LOCALE, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORG_ID },
    ...(page.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: abs(page.image) } } : {}),
    ...(page.lastmod ? { dateModified: page.lastmod } : {}),
  };
  if (page.path !== '/') wp.breadcrumb = { '@id': url + '#breadcrumb' };
  g.push(wp);

  if (page.path !== '/') {
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' }];
    items.push({ '@type': 'ListItem', position: items.length + 1, name: page.crumb, item: url });
    g.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: items });
  }

  if (page.service) {
    g.push({
      '@type': 'Service', '@id': url + '#service', name: page.service.name, serviceType: page.service.type, url,
      description: page.description, provider: { '@id': ORG_ID }, mainEntityOfPage: { '@id': url + '#webpage' },
      areaServed: areaServed(),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: page.service.name, itemListElement: page.service.offers.map((o) => ({ '@type': 'Service', name: o.name, description: o.description, provider: { '@id': ORG_ID } })) },
    });
  }

  (page.courses || []).forEach((c, i) => g.push({ '@type': 'Course', '@id': url + '#course-' + (i + 1), name: c.name, description: c.description, url, provider: { '@id': ORG_ID } }));

  if (page.kind === 'post') {
    g.push({
      '@type': 'BlogPosting', '@id': url + '#article', headline: page.post.headline, description: page.description, url,
      image: [abs(page.image)], datePublished: page.published, dateModified: page.lastmod, articleSection: page.post.section, inLanguage: LOCALE,
      keywords: [page.keywords.primary, ...page.keywords.secondary].join(', '),
      author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: { '@id': url + '#webpage' },
    });
  }

  if (page.faq && page.faq.length) {
    g.push({ '@type': 'FAQPage', '@id': url + '#faq', url, isPartOf: { '@id': url + '#webpage' }, inLanguage: LOCALE,
      mainEntity: page.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  return { '@context': 'https://schema.org', '@graph': clean(g) };
}
