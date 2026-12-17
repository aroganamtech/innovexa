import { motion, useReducedMotion } from 'framer-motion';
export default function Reveal({ children, delay = 0, y = 24, as = 'div', className, ...rest }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.div;
  if (reduce) { const T = as; return <T className={className} {...rest}>{children}</T>; }
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
       viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay, ease: 'easeOut' }} {...rest}>
      {children}
    </M>
  );
}
