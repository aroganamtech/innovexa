import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X, ArrowRight } from 'lucide-react';
import Reveal from './Reveal.jsx';

// Where each card leads. Cards without a dedicated page lead to Contact.
const LINKS = {
  'Web & Mobile Application': '/software-development/',
  'Web Designing': '/website-designing-services/',
  'Web Applications': '/software-development/',
  'SEO & GEO': '/digital-marketing-services/',
  'Digital Marketing': '/digital-marketing-services/',
  'Mobile Apps': '/software-development/',
};

export default function ServiceCards({ cards }) {
  const [open, setOpen] = useState(null);
  const closeBtn = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener.current?.focus();
    };
  }, [open]);

  const c = open === null ? null : cards[open];
  return (
    <>
      <div className="grid-3">
        {cards.map((s, n) => (
          <Reveal key={s.title} delay={(n % 3) * 0.08} className="card svc">
            <button type="button" className="svc__btn" aria-haspopup="dialog" aria-label={s.title}
              onClick={(e) => { opener.current = e.currentTarget; setOpen(n); }}>
              <span className="svc__img">
                <img src={s.img} alt={s.alt} loading="lazy" />
                <span className="svc__overlay"><span className="svc__plus"><Plus size={26} /></span></span>
              </span>
              <span className="svc__body"><span className="h-md" style={{ fontSize: 19 }}>{s.title}</span><span className="svc__no">0{n + 1}</span></span>
            </button>
          </Reveal>
        ))}
      </div>
      {c && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={c.title} onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <div className="modal__box">
            <button ref={closeBtn} type="button" className="modal__close" aria-label="Close" onClick={() => setOpen(null)}><X size={20} /></button>
            <div className="modal__img"><img src={c.img} alt={c.alt} /></div>
            <div className="modal__body">
              <h3 className="h-md">{c.title}</h3>
              <Link className="btn btn--primary btn--sm" to={LINKS[c.title] || '/contact-us/'} onClick={() => setOpen(null)}>
                {c.title}<ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
