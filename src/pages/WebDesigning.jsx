import { Link } from 'react-router-dom';
import { WEB } from '../data/content.js';
import { WEB_EXTRA } from '../data/offerings.js';
import FeatureSections from '../components/FeatureSections.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Button from '../components/Button.jsx';

export default function WebDesigning() {
  usePageMeta(WEB.metaTitle);
  return (
    <>
      <PageHero title={WEB.title} />
      <section className="section">
        <div className="container split">
          <Reveal className="prose" style={{ margin: 0 }}>{WEB.paras.map((p, i) => <p key={i}>{p}</p>)}</Reveal>
          <Reveal className="frame" delay={0.1}><img src={WEB_EXTRA.image} alt={WEB_EXTRA.imageAlt} width="1200" height="800" loading="lazy" /></Reveal>
        </div>
      </section>

      <FeatureSections heading={WEB_EXTRA.heading} sections={WEB_EXTRA.sections} />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHeading tag={WEB.kicker} title={WEB.heading} center><p className="lead">{WEB.sub}</p></SectionHeading>
          <Reveal><h3 className="h-lg" style={{ textAlign: 'center', marginBottom: 36 }}>{WEB.pricingHeading}</h3></Reveal>
          <div className="plans">
            {WEB.plans.map((pl, n) => (
              <Reveal key={pl.name} delay={n * 0.08} className={'card plan' + (pl.badge ? ' plan--pop' : '')}>
                {pl.badge && <span className="plan__badge">{pl.badge}</span>}
                <h4 className="h-md"><span aria-hidden>{pl.emoji}</span> {pl.name}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{pl.blurb}</p>
                <div className="plan__price grad-text">{pl.price}</div>
                <div className="plan__note">{pl.note}</div>
                <dl>
                  {WEB.rowLabels.map((label, r) => {
                    const v = pl.values[r];
                    return <div key={label}><dt>{label}</dt><dd className={v === '—' ? 'no' : v === '✓' ? 'yes' : ''}>{v}</dd></div>;
                  })}
                </dl>
                <Button to="/contact-us/" variant={pl.badge ? 'primary' : 'ghost'}>{pl.cta}</Button>
              </Reveal>
            ))}
          </div>
          <Reveal className="renewal">{WEB.renewal}</Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHeading title={WEB.expertiseHeading} center />
          <div className="tech" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
            {WEB.expertise.map((t) => <Reveal key={t.src} className="tech__item"><img src={t.src} alt={t.alt} loading="lazy" /></Reveal>)}
          </div>
        </div>
      </section>
    </>
  );
}
