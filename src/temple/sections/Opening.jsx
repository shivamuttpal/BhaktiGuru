import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Maximize2, X, Image as ImageIcon, Music2, Flame, AlarmClock, Moon, BookOpen } from 'lucide-react';
import { HERO, COURTYARD } from '../content';
import '../darshan.css';
import { alignShrine } from '../world/framing';
import { scrollToShrine } from '../useJourney';
import { MemberButton, PlayNotice } from '../FoundingMember';
import { Btn, Chapter, scrollToId } from '../ui';

export { default as Gates } from './Gates';

const ICONS = { wallpapers: ImageIcon, tunes: Music2, aarti: Flame, alarms: AlarmClock, rashifal: Moon, knowledge: BookOpen };

/* ── 1. The Mysterious Temple ────────────────────────────────────────── */

export function Hero() {
  const reduced = useReducedMotion();
  const item = (d) => (reduced ? {} : { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] } });
  return (
    <Chapter id="home" className="tg-hero" labelledBy="hero-title">
      <img className="tg-hero__photo" src="/assets/landing/dawn.webp" alt="Chhota Bhakt welcomes you at the temple steps at sunrise" fetchPriority="high" />
      <div className="tg-wrap tg-hero__inner">
        <div className="tg-hero__copy">
          <motion.div {...item(0.15)}><PlayNotice /></motion.div>
          <motion.h1 id="hero-title" className="tg-display tg-hero__title" {...item(0.3)}>
            Enter the World <em>of Bhakti</em>
          </motion.h1>
          <motion.p className="tg-lead tg-hero__lead" {...item(0.45)}>{HERO.lead}</motion.p>
          <motion.div className="tg-btns" {...item(0.6)}>
            <MemberButton />
            <Btn scroll="gates" variant="secondary" arrow>{HERO.primary}</Btn>
          </motion.div>
        </div>
      </div>
      <button type="button" className="tg-cue" onClick={() => scrollToId('gates')}>
        <span>{HERO.cue}</span>
        <ArrowDown aria-hidden="true" />
      </button>
    </Chapter>
  );
}

const shrines = COURTYARD.destinations;

// Native modal keeps keyboard focus inside and returns it to the trigger.
function Darshan({ index, onClose }) {
  const dialog = useRef(null);
  const [current, setCurrent] = useState(index);
  const shrine = shrines[current];
  const move = delta => setCurrent(i => (i + delta + shrines.length) % shrines.length);

  useEffect(() => {
    const el = dialog.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog className="tg-darshan" ref={dialog} aria-labelledby="darshan-name"
      onClose={e => { if (!e.currentTarget.open) onClose(); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}>
      <button type="button" className="tg-darshan__close" aria-label="Close darshan" onClick={() => dialog.current.close()}><X /></button>
      <img src={shrine.img} alt={shrine.alt} />
      <div className="tg-darshan__controls">
        <button type="button" aria-label="Previous shrine" onClick={() => move(-1)}><ArrowLeft /></button>
        <div id="darshan-name" aria-live="polite">{shrine.deity} <span lang="hi">{shrine.nameHi}</span></div>
        <button type="button" aria-label="Next shrine" onClick={() => move(1)}><ArrowRight /></button>
      </div>
    </dialog>
  );
}

export function Courtyard({ shrine }) {
  const reduced = useReducedMotion();
  const [viewing, setViewing] = useState(false);
  const track = useRef(null);
  const strip = useRef(null);
  const view = useRef(null);
  const nearby = useInView(track, { margin: '100% 0px', once: true });
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const camera = useTransform(scrollYProgress, [0, 1], [1, 1.055]);
  // The real first shrine is already behind the doors during the last viewport of the approach.
  const { scrollYProgress: arrival } = useScroll({ target: track, offset: ['start end', 'start start'] });
  const center = useTransform(arrival, [.66, 1], [1, 0]);
  const reveal = useTransform(arrival, [.8, 1], [0, 1]);

  useEffect(() => {
    if (!nearby || reduced) return;
    const el = view.current;
    const observer = new ResizeObserver(() => alignShrine(el));
    observer.observe(el);
    observer.observe(el.parentElement);
    return () => observer.disconnect();
  }, [nearby, reduced]);

  // Tab can move straight from the entrance to controls still behind the doors.
  const showControls = () => {
    if (track.current.getBoundingClientRect().top > 1) track.current.scrollIntoView({ behavior: 'instant' });
  };
  const d = shrines[shrine];
  const Icon = ICONS[d.key];

  useEffect(() => {
    const row = strip.current;
    const tab = row.children[shrine];
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2, behavior: reduced ? 'instant' : 'smooth' });
  }, [shrine, reduced]);

  return (
    <Chapter id="courtyard" className="tg-court" labelledBy="court-title">
      <div ref={track} className="tg-court__track">
        <div className="tg-court__pin">
          <motion.div className="tg-court__stage" style={reduced ? undefined : { '--center': center, '--reveal': reveal }}>
            <div ref={view} className="tg-court__view">
              {nearby && shrines.map((item, i) => (
                <motion.img key={item.key} className={i === shrine ? 'is-active' : ''}
                  src={item.img} alt={item.alt} aria-hidden={i !== shrine}
                  fetchPriority={i === shrine ? 'high' : 'low'} style={reduced ? undefined : { scale: camera }} />
              ))}
            </div>
            <img className="tg-court__guide" src="/assets/landing/tour/pray.webp" loading="lazy" alt="" />
            <div className="tg-wrap tg-court__grid" onFocusCapture={showControls}>
              <div className="tg-court__copy">
                <h2 id="court-title" className="tg-eyebrow tg-eyebrow--light">{COURTYARD.title}</h2>
                <article key={d.key} aria-live="polite">
                  <h3 className="tg-display tg-display--light">{d.deity}</h3>
                  <p className="tg-court__hindi" lang="hi">{d.nameHi}</p>
                  <h4><Icon aria-hidden="true" />{d.title}</h4>
                  <p className="tg-court__body">{d.body}</p>
                </article>
                <div className="tg-btns">
                  <button type="button" className="tg-btn tg-btn--gold" aria-haspopup="dialog"
                    onClick={() => setViewing(true)}><Maximize2 size={17} />View darshan</button>
                  <Btn scroll={d.to} variant="text" arrow>{d.cta}</Btn>
                </div>
              </div>
              <div className="tg-shrines" ref={strip} role="group" aria-label="Choose a shrine">
                {shrines.map((item, i) => {
                  const Symbol = ICONS[item.key];
                  return (
                    <button key={item.key} type="button" className="tg-shrine"
                      aria-pressed={i === shrine} onClick={() => scrollToShrine(i)}>
                      <Symbol aria-hidden="true" />
                      <span>{item.deity}<small>{item.title}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      {viewing && <Darshan index={shrine} onClose={() => setViewing(false)} />}
    </Chapter>
  );
}
