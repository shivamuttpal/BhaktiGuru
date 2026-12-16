import { useEffect, useRef, useState } from 'react';
import { COURTYARD } from './content';

const lastShrine = COURTYARD.destinations.length - 1;

/**
 * Turns scroll position into the journey value for the 3D world.
 * Every section on the page carries data-chapter; section i covers [i, i+1).
 * Also reports the active chapter and, inside the pinned courtyard, which
 * shrine is in focus (0–5, continuous).
 */
export default function useJourney(onFrame) {
  const [chapter, setChapter] = useState(0);
  const [shrine, setShrine] = useState(0);
  const cb = useRef(onFrame);
  cb.current = onFrame;

  useEffect(() => {
    let raf = 0;
    let last = { chapter: -1, shrine: -1 };
    const measure = () => {
      raf = 0;
      const sections = document.querySelectorAll('[data-chapter]');
      if (!sections.length) return;
      const vh = window.innerHeight;
      const center = window.scrollY + vh * 0.5;
      let journey = 0;
      let focus = 0;
      sections.forEach((el, i) => {
        const top = el.offsetTop;
        const h = el.offsetHeight;
        if (center >= top && center < top + h) journey = i + (center - top) / h;
        else if (i === sections.length - 1 && center >= top + h) journey = i + 0.999;
        if (el.dataset.chapter === 'courtyard') {
          const range = Math.max(1, h - vh);
          const p = Math.min(1, Math.max(0, (window.scrollY - top) / range));
          focus = Math.min(lastShrine, Math.max(0, (p - 0.04) / 0.92 * lastShrine));
        }
      });
      const c = Math.min(sections.length - 1, Math.floor(journey));
      const s = Math.round(focus);
      if (c !== last.chapter) { last.chapter = c; setChapter(c); }
      if (s !== last.shrine) { last.shrine = s; setShrine(s); }
      if (cb.current) cb.current(journey, focus);
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return { chapter, shrine };
}

/** Scrolls the pinned courtyard so shrine i is in focus. */
export function scrollToShrine(i) {
  const el = document.querySelector('[data-chapter="courtyard"]');
  if (!el) return;
  const range = Math.max(1, el.offsetHeight - window.innerHeight);
  const p = 0.04 + (i / lastShrine) * 0.92;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.offsetTop + range * p + 1, behavior: reduced ? 'auto' : 'smooth' });
}
