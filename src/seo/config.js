// Central SEO configuration. Works in the browser (Vite) and in Node (build scripts).
// Set SITE_URL (or VITE_SITE_URL) at build time to change the canonical host; default is the live site.
import { SITE } from '../data/content.js';

const envUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  (typeof process !== 'undefined' && process.env && (process.env.SITE_URL || process.env.VITE_SITE_URL)) ||
  'https://innovexa.in';

export const SITE_URL = String(envUrl).replace(/\/+$/, '');
export const BRAND = 'Innovexa';
export const LOCALE = 'en-IN';
export const OG_LOCALE = 'en_IN';
export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

export const abs = (u) => (/^https?:\/\//i.test(u) ? u : SITE_URL + (u.startsWith('/') ? '' : '/') + u);

export const ORG_ID = SITE_URL + '/#organization';
export const KOVILPATTI_ID = SITE_URL + '/#kovilpatti';
export const WEBSITE_ID = SITE_URL + '/#website';

// Coordinates come from the site's own map embed: 17°26'45.6"N 78°23'04.9"E
export const HYD_GEO = { lat: 17 + 26 / 60 + 45.6 / 3600, lng: 78 + 23 / 60 + 4.9 / 3600 };

// Target service areas (client-confirmed). Hyderabad is the primary location; the Andhra Pradesh cities are service
// areas only, not office locations. Offices: Hyderabad (head office) and Kovilpatti.
export const SERVICE_AREAS = ['Hyderabad', 'Visakhapatnam', 'Vijayawada', 'Guntur'];
export const SERVICE_AREAS_ALT = { Visakhapatnam: 'Vizag' };
export const MAPS_LINK = SITE.mapsLink;
export const ORG = {
  name: SITE.name,
  logo: abs(SITE.logo),
  email: SITE.email,
  phone: '+917396494242',
  description: SITE.footerAbout,
  sameAs: [SITE.instagram, SITE.facebook],
  offices: [
    { name: SITE.hydName, streetAddress: 'Plot 20, HUDA Techno Enclave, Hitec City', locality: 'Hyderabad', region: 'Telangana', postalCode: '500081', geo: HYD_GEO },
    { name: SITE.kovilpatti.name, streetAddress: '1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road', locality: 'Kovilpatti', region: 'Tamil Nadu', postalCode: '628502' },
  ],
  knowsAbout: [
    'Website design and development', 'Web application development', 'Mobile app development', 'AI agents', 'WhatsApp Business automation',
    'Search engine optimization', 'Answer engine optimization', 'Generative engine optimization', 'Digital marketing', 'Domain registration and web hosting',
    'School ERP software', 'Full stack development training',
  ],
};
