import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildHead, applyHead } from '../seo/head.js';

// Keeps the document head in sync with the current route. Titles, descriptions, canonical, robots,
// Open Graph, Twitter and JSON-LD come from src/seo/pages.js. The arguments are only a fallback for
// routes that have no SEO entry.
export default function usePageMeta(title, description) {
  const { pathname } = useLocation();
  useEffect(() => {
    const h = buildHead(pathname);
    if (h.page.key === 'notfound' && title && pathname !== '/') {
      // unknown route: keep the page-supplied title but never index it
      applyHead({ ...h, title });
    } else {
      applyHead(h);
    }
  }, [pathname, title, description]);
}
