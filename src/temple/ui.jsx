import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { scrollToId } from '../landing/ui';

export { scrollToId };

/** One button system: primary (burgundy), secondary (ivory glass), gold (on dark). */
export function Btn({ to, href, scroll, onClick, variant = 'primary', arrow = false, children, className = '', ...rest }) {
  const cls = `tg-btn tg-btn--${variant} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="tg-btn__arrow" aria-hidden="true" />}
    </>
  );
  if (to) return <Link className={cls} href={to} {...rest}>{inner}</Link>;
  if (href) return <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...rest}>{inner}</a>;
  if (scroll) {
    return (
      <a className={cls} href={`#${scroll}`} onClick={(e) => { e.preventDefault(); scrollToId(scroll); if (onClick) onClick(e); }} {...rest}>
        {inner}
      </a>
    );
  }
  return <button type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

const ease = [0.22, 1, 0.36, 1];

/** Fades and lifts content in once, when it enters the viewport. */
export function Reveal({ as = 'div', delay = 0, y = 24, className = '', children, ...rest }) {
  const reduced = useReducedMotion();
  const Comp = motion[as];
  if (reduced) {
    const Plain = as;
    return <Plain className={className} {...rest}>{children}</Plain>;
  }
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function Eyebrow({ children, light = false }) {
  return <p className={`tg-eyebrow ${light ? 'tg-eyebrow--light' : ''}`}><span aria-hidden="true" className="tg-eyebrow__mark">✦</span>{children}</p>;
}

/** A section of the journey. `chapter` feeds the 3D world. */
export function Chapter({ id, chapter, className = '', labelledBy, children, style }) {
  return (
    <section id={id} data-chapter={chapter || id} className={`tg-ch tg-ch--${chapter || id} ${className}`} aria-labelledby={labelledBy} style={style}>
      {children}
    </section>
  );
}
