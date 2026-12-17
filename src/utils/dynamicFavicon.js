/**
 * Dynamic Favicon Switcher
 * - On Innovexa home / public website routes: displays the Innovexa logo favicon.
 * - On /erp routes: displays the Data Bank 'B' logo favicon.
 */
export function updateFavicon(pathname = '') {
  if (typeof document === 'undefined') return;

  const path = pathname || (typeof window !== 'undefined' ? window.location.pathname : '');
  const isErp = path.startsWith('/erp');
  const prefix = isErp ? '/favicon-databank' : '/favicon-innovexa';
  const appleTouch = isErp ? '/apple-touch-icon-databank.png' : '/apple-touch-icon-innovexa.png';

  const targets = [
    { rel: 'icon', sizes: '32x32', type: 'image/png', href: `${prefix}-32x32.png` },
    { rel: 'icon', sizes: '16x16', type: 'image/png', href: `${prefix}-16x16.png` },
    { rel: 'icon', sizes: null, type: 'image/png', href: `${prefix}.png` },
    { rel: 'shortcut icon', sizes: null, type: 'image/x-icon', href: `${prefix}.ico` },
    { rel: 'apple-touch-icon', sizes: '180x180', type: null, href: appleTouch },
  ];

  targets.forEach(({ rel, sizes, type, href }) => {
    let selector = `link[rel="${rel}"]`;
    if (sizes) selector += `[sizes="${sizes}"]`;
    const el = document.querySelector(selector);
    if (!el) {
      const newEl = document.createElement('link');
      newEl.rel = rel;
      if (sizes) newEl.sizes = sizes;
      if (type) newEl.type = type;
      newEl.href = href;
      document.head.appendChild(newEl);
    } else if (el.getAttribute('href') !== href) {
      const next = el.cloneNode(true);
      next.href = href;
      el.parentNode.replaceChild(next, el);
    }
  });
}
