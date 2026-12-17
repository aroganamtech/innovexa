import { Link } from 'react-router-dom';
export default function Button({ to, href, variant = 'primary', size, children, icon, ...rest }) {
  const cls = `btn btn--${variant}${size ? ' btn--' + size : ''}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}{icon}</Link>;
  if (href) return <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>{children}{icon}</a>;
  return <button className={cls} {...rest}>{children}{icon}</button>;
}
