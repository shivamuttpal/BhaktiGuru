import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  // Move focus for keyboard and screen-reader users without a second jump.
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/**
 * One button system: primary (burgundy, filled) and secondary (outlined).
 * `to` = app route, `href` = external, `scroll` = section id on this page.
 */
export function Btn({ to, href, scroll, onClick, variant = 'primary', arrow = false, children, className = '', ...rest }) {
  const cls = `btn btn--${variant} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="btn__arrow" aria-hidden="true" />}
    </>
  );
  if (to) return <Link className={cls} href={to} {...rest}>{inner}</Link>;
  if (href) return <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...rest}>{inner}</a>;
  if (scroll) {
    return (
      <a
        className={cls}
        href={`#${scroll}`}
        onClick={(e) => {
          e.preventDefault();
          scrollToId(scroll);
          if (onClick) onClick(e);
        }}
        {...rest}
      >
        {inner}
      </a>
    );
  }
  return <button type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

export function Head({ id, title, lead, className = '' }) {
  return (
    <div className={`head ${className}`}>
      <h2 id={id} className="head__title">{title}</h2>
      {lead && <p className="head__lead">{lead}</p>}
    </div>
  );
}

/** Staggered entrance for a group of cards. Everything stays visible under reduced motion. */
export function Stagger({ as = 'ul', className = '', children }) {
  const reduced = useReducedMotion();
  const Comp = motion[as];
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ as = 'li', className = '', children, ...rest }) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className} {...rest}>{children}</Plain>;
  }
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
