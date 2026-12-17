// Auto-scrolling logo strip. The list is rendered twice so the loop is seamless.
// Pauses on hover/focus; with reduced-motion it becomes a horizontally scrollable row.
export default function TechMarquee({ items }) {
  const row = (hidden) => items.map((t, i) => (
    <li key={(hidden ? 'b' : 'a') + i} className="marquee__item" aria-hidden={hidden || undefined}>
      <img src={t.src} alt={hidden ? '' : t.alt} draggable="false" />
    </li>
  ));
  return (
    <div className="marquee" role="region" aria-label="Technologies we work with">
      <ul className="marquee__track">{row(false)}{row(true)}</ul>
    </div>
  );
}
