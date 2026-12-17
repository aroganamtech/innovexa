import { ArrowRight, Check, Sparkles, Eye, Target, Phone, MapPin, Mail } from 'lucide-react';
import { HOME, POSTS, SITE } from '../data/content.js';
import { MAIN_GOAL, HOME_SERVICES, EXPERTISE_STRIP, REVIEWS } from '../data/offerings.js';
import ServiceAccordion from '../components/ServiceAccordion.jsx';
import Testimonials from '../components/Testimonials.jsx';
import TechMarquee from '../components/TechMarquee.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import HeroSlider from '../components/HeroSlider.jsx';
import Button from '../components/Button.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Counter from '../components/Counter.jsx';
import PostCarousel from '../components/PostCarousel.jsx';
import ServiceCards from '../components/ServiceCards.jsx';
import FaqSection from '../components/FaqSection.jsx';
import { PAGES } from '../seo/pages.js';

const ICONS = [Sparkles, Eye, Target];

export default function Home() {
  usePageMeta('Innovexa – Leading Website Designing & SEO Company in India', SITE.footerAbout);
  const h = HOME;
  return (
    <>
      <h1 className="sr-only">{PAGES[0].h1}</h1>
      <HeroSlider />

      {/* Intro: heading, CTA, Why Us / Vision / Mission */}
      <section className="section">
        <div className="container">
          <SectionHeading title={h.intro.heading} center as="h2">
            <div><Button to="/contact-us/" icon={<ArrowRight size={16} />}>{h.intro.button}</Button></div>
          </SectionHeading>
          <div className="grid-3">
            {h.intro.points.map((p, n) => {
              const Icon = ICONS[n];
              return (
                <Reveal key={p.title} delay={n * 0.08} className="card point">
                  <span className="point__icon"><Icon size={22} /></span>
                  <h3 className="h-md">{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main business goal: Software Development */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split">
          <Reveal className="stack">
            <span className="eyebrow">{MAIN_GOAL.tag}</span>
            <h2 className="h-lg">{MAIN_GOAL.heading}</h2>
            {MAIN_GOAL.paras.map((p, i) => <p key={i} className="lead">{p}</p>)}
            <div><Button to="/software-development/" icon={<ArrowRight size={16} />}>{MAIN_GOAL.button}</Button></div>
          </Reveal>
          <Reveal className="frame" delay={0.1}><img src={MAIN_GOAL.img} alt={MAIN_GOAL.imgAlt} loading="lazy" /></Reveal>
        </div>
      </section>

      {/* All services — accordion */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHeading tag={HOME_SERVICES.tag} title={HOME_SERVICES.heading} center><p className="lead">{HOME_SERVICES.text}</p></SectionHeading>
          <Reveal><ServiceAccordion items={HOME_SERVICES.items} /></Reveal>
        </div>
      </section>

      {/* About */}
      <section className="section">
        <div className="container">
          <Reveal className="stack about-center">
            <span className="eyebrow">{h.about.tag}</span>
            <h2 className="h-lg">{h.about.heading}</h2>
            {h.about.paras.map((p, i) => <p key={i} className="lead">{p}</p>)}
            <div><Button to="/about-us/" variant="ghost">{h.about.button}</Button></div>
          </Reveal>
        </div>
      </section>

      {/* What we're best at */}
      <section className="section">
        <div className="container">
          <SectionHeading tag={h.best.tag} title={h.best.heading} center />
          <ServiceCards cards={h.best.cards} />
        </div>
      </section>

      {/* Expertise */}
      <section className="section">
        <div className="container">
          <div className="split">
            <Reveal className="stack">
              <span className="eyebrow">{h.expertise.tag}</span>
              <h2 className="h-lg">{h.expertise.heading}</h2>
              <p className="lead">{h.expertise.para}</p>
            </Reveal>
            <Reveal className="frame" delay={0.1}><img src={h.expertise.image} alt={h.expertise.imageAlt} loading="lazy" /></Reveal>
          </div>
          <div style={{ marginTop: 56 }}>
            <SectionHeading tag={EXPERTISE_STRIP.tag} title={EXPERTISE_STRIP.heading} center><p className="lead">{EXPERTISE_STRIP.text}</p></SectionHeading>
            <TechMarquee items={h.expertise.tech} />
          </div>
        </div>
      </section>

      {/* Counters */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container stats">
          {h.counters.map((c) => <Counter key={c.label} {...c} />)}
        </div>
      </section>

      <Testimonials data={REVIEWS} />

      {/* Why choose + services list */}
      <section className="section">
        <div className="container split" style={{ alignItems: 'start' }}>
          <Reveal className="stack">
            <h2 className="h-lg">{h.why.heading}</h2>
            <ul className="check-list">{h.why.items.map((t) => <li key={t}><Check size={18} />{t}</li>)}</ul>
          </Reveal>
          <Reveal className="stack" delay={0.1}>
            <h2 className="h-lg">{h.servicesList.heading}</h2>
            <ul className="check-list">
              {h.servicesList.items.map(([a, b]) => <li key={a}><Check size={18} /><span><b>{a}</b> {b}</span></li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <FaqSection heading={h.faq.heading} items={h.faq.items} />

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="cta">
            <h2 className="h-lg">{h.cta.heading}</h2>
            <p>{h.cta.text}</p>
            <Button to="/contact-us/" icon={<ArrowRight size={16} />}>{h.cta.button}</Button>
          </Reveal>
        </div>
      </section>

      {/* Blog */}
      <section className="section">
        <div className="container">
          <SectionHeading tag={h.blog.tag} title={h.blog.heading} center><p className="lead">{h.blog.text}</p></SectionHeading>
          <PostCarousel posts={POSTS} />
        </div>
      </section>

      {/* Contact strip */}
      <section className="section">
        <div className="container">
          <SectionHeading tag={h.contact.tag} title={h.contact.heading} center />
          <div className="contact-grid">
            <Reveal className="card contact-item"><Phone color="#d28bff" /><h3>{h.contact.phoneLabel}</h3><p>{h.contact.phoneText}</p></Reveal>
            <Reveal className="card contact-item" delay={0.08}><MapPin color="#d28bff" /><h3>{h.contact.addressLabel}</h3><p><b>{SITE.hydName}</b><br />{SITE.address.map((l, i) => <span key={i}>{l}<br /></span>)}<br /><b>{SITE.kovilpatti.name}</b><br />{SITE.kovilpatti.lines.map((l, i) => <span key={i}>{l}<br /></span>)}</p><a className="link-arrow" href={SITE.directionsLink} target="_blank" rel="noopener noreferrer">Get Directions to Our Hyderabad Office</a></Reveal>
            <Reveal className="card contact-item" delay={0.16}><Mail color="#d28bff" /><h3>{h.contact.emailLabel}</h3><a href={'mailto:' + SITE.email}>{SITE.email}</a></Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
