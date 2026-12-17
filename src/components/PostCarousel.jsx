import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PostCard from './PostCard.jsx';

export default function PostCarousel({ posts }) {
  const track = useRef(null);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = (i) => {
    const el = track.current; if (!el) return;
    const n = posts.length;
    const k = (i + n) % n;
    const slide = el.children[k];
    el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: 'smooth' });
    setIdx(k);
  };
  const onScroll = () => {
    const el = track.current; if (!el) return;
    let best = 0, d = Infinity;
    [...el.children].forEach((c, i) => { const x = Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft); if (x < d) { d = x; best = i; } });
    setIdx(best);
  };
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => go(idx + 1), 6000);
    return () => clearInterval(t);
  }); // re-armed each render so it always uses the current index

  return (
    <div className="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} role="region" aria-roledescription="carousel" aria-label="Blog">
      <div className="carousel__track" ref={track} onScroll={onScroll}>
        {posts.map((p, i) => (
          <div className="carousel__slide" key={p.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${posts.length}`}><PostCard post={p} /></div>
        ))}
      </div>
      <div className="carousel__ctrl">
        <button type="button" className="carousel__btn" aria-label="Previous" onClick={() => go(idx - 1)}><ChevronLeft size={20} /></button>
        <div className="carousel__dots">
          {posts.map((p, i) => <button type="button" key={p.slug} aria-label={`Go to ${i + 1}`} aria-current={i === idx} className={i === idx ? 'on' : ''} onClick={() => go(i)} />)}
        </div>
        <button type="button" className="carousel__btn" aria-label="Next" onClick={() => go(idx + 1)}><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}
