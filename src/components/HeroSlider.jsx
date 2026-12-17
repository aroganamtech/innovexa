import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HOME } from '../data/content.js';

export default function HeroSlider() {
  const slides = HOME.slides;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (paused || reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [paused, reduce, slides.length]);
  const s = slides[i];
  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((sl, n) => (
        <div key={n} className={'hero__slide' + (n === i ? ' is-on' : '')} style={{ backgroundImage: `url(${sl.bg})` }} aria-hidden />
      ))}
      <div className="hero__orb hero__orb--a" /><div className="hero__orb hero__orb--b" />
      <div className="container hero__inner">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="hero__inner" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5 }} aria-live="polite">
            <h2 className="h-xl hero__title">{s.title}</h2>
            <p className="hero__sub grad-text" style={{ margin: 0 }}>{s.subtitle}</p>
            <p className="hero__desc">{s.desc}</p>
            {s.to && <Link className="btn btn--primary" to={s.to}>{s.cta}</Link>}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
