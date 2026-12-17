import Reveal from './Reveal.jsx';
export default function SectionHeading({ tag, title, children, center, as: H = 'h2' }) {
  return (
    <Reveal className={'sec-head' + (center ? ' sec-head--center' : '')}>
      {tag && <span className="eyebrow">{tag}</span>}
      <H className="h-lg">{title}</H>
      {children}
    </Reveal>
  );
}
