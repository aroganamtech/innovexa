import { ABOUT } from '../data/content.js';
import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import FaqSection from '../components/FaqSection.jsx';
import RelatedServices from '../components/RelatedServices.jsx';

export default function About() {
  usePageMeta('About Us – Innovexa');
  const a = ABOUT;
  return (
    <>
      <PageHero title={a.pageTitle} bg={a.heroBg}><p className="lead" style={{ marginTop: 14 }}>{a.tagline}</p></PageHero>
      <section className="section">
        <div className="container">
          <Reveal className="prose">
            <span className="eyebrow">{a.tag}</span>
            <h2 className="h-lg">{a.heading[0]}<br /><span className="grad-text">{a.heading[1]}</span></h2>
            {a.intro.map((p, i) => <p key={i}>{p}</p>)}
          </Reveal>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))' }}>
          {[a.vision, a.mission].map((b, n) => (
            <Reveal key={b.title} delay={n * 0.1} className="card point">
              <h2 className="h-md">{b.title}</h2>
              {b.paras.map((p, i) => <p key={i}>{p}</p>)}
            </Reveal>
          ))}
        </div>
      </section>
      <FaqSection heading={a.faq.heading} items={a.faq.items} />
      <RelatedServices />
    </>
  );
}
