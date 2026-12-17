import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import FeatureSections from '../components/FeatureSections.jsx';
import Button from '../components/Button.jsx';
import { ArrowRight } from 'lucide-react';
import ContactForm from '../components/ContactForm.jsx';
import FaqSection from '../components/FaqSection.jsx';
import RelatedServices from '../components/RelatedServices.jsx';

export default function SimplePage({ page }) {
  usePageMeta(page.metaTitle);
  const img = page.image || page.extra?.image;
  const imgAlt = page.imageAlt || page.extra?.imageAlt || '';
  const ex = page.extra || (page.sections ? { heading: page.sectionsHeading, sections: page.sections } : null);
  return (
    <>
      <PageHero title={page.title} crumbs={[{ label: 'Innovexa', to: '/' }, { label: page.crumb }]} />
      {page.paras.length > 0 && (
        <section className="section">
          <div className={'container' + (img ? ' split' : '')}>
            <Reveal className="prose" style={img ? { margin: 0 } : undefined}>{page.paras.map((p, i) => <p key={i}>{p}</p>)}</Reveal>
            {img && <Reveal className="frame" delay={0.1}><img src={img} alt={imgAlt} width="1200" height="800" loading="lazy" /></Reveal>}
          </div>
        </section>
      )}
      {ex && <FeatureSections heading={ex.heading} sub={ex.sub} sections={ex.sections} />}
      {page.steps && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHeading title={page.stepsHeading} center />
            <ol className="steps">
              {page.steps.map(([t, d], n) => (
                <Reveal as="li" key={t} delay={n * 0.07} className="card step"><span className="step__no">0{n + 1}</span><h3 className="h-md">{t}</h3><p>{d}</p></Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}
      {page.gallery && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHeading title={page.gallery.heading} center><p className="lead">{page.gallery.text}</p></SectionHeading>
            <div className="gallery">
              {page.gallery.photos.map((g, n) => (
                <Reveal as="figure" key={g.src} delay={(n % 3) * 0.06} className={'gallery__item' + (n === page.gallery.photos.length - 1 && page.gallery.photos.length % 3 === 1 ? ' is-wide' : '')}>
                  <img src={g.src} alt={g.alt} width="1200" height="900" loading="lazy" />
                  <figcaption>{g.cap}</figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      {page.enquiry && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container" style={{ maxWidth: 860 }}>
            <SectionHeading title={page.enquiry.heading} center><p className="lead">{page.enquiry.text}</p></SectionHeading>
            <Reveal><ContactForm courses={page.enquiry.courses} /></Reveal>
          </div>
        </section>
      )}
      {page.note && <div className="container"><p className="renewal" style={{ marginTop: 0 }}>{page.note}</p></div>}
      <FaqSection heading={page.faq?.heading} items={page.faq?.items} />
      <RelatedServices />
      {page.cta && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="cta">
              <h2 className="h-lg">{page.cta.heading}</h2><p>{page.cta.text}</p>
              <Button to="/contact-us/" icon={<ArrowRight size={16} />}>{page.cta.button}</Button>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
