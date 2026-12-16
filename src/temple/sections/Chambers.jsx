import React, { useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Orbit, Compass, HeartHandshake, Leaf, CalendarClock, Home, Gem, Store, ScrollText } from 'lucide-react';
import { MAHARISHI, KUNDLI, MUHURAT } from '../content';
import { APP_PAGES_ENABLED } from '../../config/launch';
import { Btn, Chapter, Eyebrow, Reveal } from '../ui';

/* ── 4. The Secret Chamber: Maharishi AI ─────────────────────────────── */

const INSIGHT_ICONS = [Sparkles, Orbit, Compass, HeartHandshake, Leaf, CalendarClock];

function Phone({ children, className = '', label }) {
  return (
    <div className={`tg-phone ${className}`} role="img" aria-label={label}>
      <div className="tg-phone__screen">{children}</div>
    </div>
  );
}

function ChatPreview() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className="tg-chatwrap">
      <Phone className="tg-phone--chat" label={`${MAHARISHI.chatLabel} with Maharishi AI`}>
        <div className="tg-chat__top">
          <img src="/assets/landing/maharishi.webp" alt="" width="40" height="40" />
          <div><strong>Maharishi</strong><small>Vedic guide · Hindi / English</small></div>
        </div>
        <div className="tg-chat__body">
          <div className="tg-chat__card">
            <span>Birth details</span>
            <b>6:20 am · Jaipur</b>
          </div>
          {MAHARISHI.chat.map((m, i) => (
            <motion.p
              key={i}
              className={`tg-bubble tg-bubble--${m.from}`}
              initial={reduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
              animate={inView || reduced ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ delay: 0.3 + i * 0.9, duration: 0.45 }}
            >
              {m.text}
            </motion.p>
          ))}
          <motion.div
            className="tg-typing"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: [0, 1, 1, 1] } : {}}
            transition={{ delay: 0.3 + MAHARISHI.chat.length * 0.9, duration: 0.6 }}
            aria-hidden="true"
          ><span /><span /><span /></motion.div>
        </div>
        <div className="tg-chat__input"><span>Ask Maharishi…</span><i aria-hidden="true" /></div>
      </Phone>
      <p className="tg-sample">{MAHARISHI.chatLabel}</p>
    </div>
  );
}

export function Maharishi() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [60, -60]);
  const cta = APP_PAGES_ENABLED ? { to: '/chat' } : { scroll: 'supporters' };
  return (
    <Chapter id="maharishi" className="tg-sage" labelledBy="sage-title">
      <div ref={ref} className="tg-wrap tg-sage__grid">
        <div className="tg-sage__copy">
          <Reveal><Eyebrow light>{MAHARISHI.eyebrow}</Eyebrow></Reveal>
          <div className="tg-sage__intro">
            <motion.figure className="tg-arch" style={{ y }}>
              <img src="/assets/landing/maharishi.webp" alt="Maharishi, an elderly sage, teaching Chhota Bhakt from an open book" width="410" height="410" loading="lazy" />
            </motion.figure>
            <Reveal delay={0.1}>
              <h2 id="sage-title" className="tg-display tg-display--light">{MAHARISHI.title}</h2>
              <p className="tg-lead tg-lead--light">{MAHARISHI.lead}</p>
            </Reveal>
          </div>
          <ul className="tg-insights">
            {MAHARISHI.insights.map((x, i) => {
              const I = INSIGHT_ICONS[i];
              return (
                <Reveal as="li" key={x.title} delay={0.05 * i} className="tg-insight">
                  <I aria-hidden="true" />
                  <div><h3>{x.title}</h3><p>{x.body}</p></div>
                </Reveal>
              );
            })}
          </ul>
          <div className="tg-btns">
            <Btn {...cta} variant="gold" arrow>{MAHARISHI.cta}</Btn>
          </div>
          <p className="tg-fine tg-fine--light">{MAHARISHI.note}</p>
        </div>
        <ChatPreview />
      </div>
    </Chapter>
  );
}

/* ── 5. The Hall of Kundli and Compatibility ─────────────────────────── */

const HOUSES = [[100, 52], [52, 26], [26, 52], [52, 100], [26, 148], [52, 174], [100, 148], [148, 174], [174, 148], [148, 100], [174, 52], [148, 26]];
const LAGNA = 12; // Meena
const PLANETS = { 1: 'Ju', 3: 'Mo', 4: 'Ma', 6: 'Ra', 9: 'Sa', 10: 'Su Me', 11: 'Ve', 12: 'Ke' };

function KundliChart() {
  const [hover, setHover] = useState(null);
  return (
    <svg className="tg-kundli" viewBox="0 0 200 200" role="img" aria-label="Sample North Indian kundli chart with twelve houses">
      <defs>
        <linearGradient id="kgold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#F6CB6A" /><stop offset="1" stopColor="#D99A2B" /></linearGradient>
      </defs>
      <rect x="4" y="4" width="192" height="192" rx="4" fill="rgba(255,249,242,.04)" />
      <g fill="none" stroke="url(#kgold)" strokeWidth="1.4" strokeLinejoin="round" className="tg-kundli__lines">
        <rect x="4" y="4" width="192" height="192" rx="4" pathLength="1" />
        <path d="M4 4 L196 196 M196 4 L4 196" pathLength="1" />
        <path d="M100 4 L196 100 L100 196 L4 100 Z" pathLength="1" />
      </g>
      {HOUSES.map(([x, y], i) => {
        const house = i + 1;
        const rashi = ((LAGNA - 1 + i) % 12) + 1;
        return (
          <g key={i} onMouseEnter={() => setHover(house)} onMouseLeave={() => setHover(null)} className={hover === house ? 'is-on' : ''}>
            <circle cx={x} cy={y} r="17" fill={hover === house ? 'rgba(246,203,106,.16)' : 'transparent'} />
            <text x={x} y={y - 6} textAnchor="middle" className="tg-kundli__rashi">{rashi}</text>
            {PLANETS[house] && <text x={x} y={y + 8} textAnchor="middle" className="tg-kundli__planet">{PLANETS[house]}</text>}
          </g>
        );
      })}
    </svg>
  );
}

function GunMilan() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [sel, setSel] = useState(7);
  const total = KUNDLI.kootas.reduce((s, k) => s + k.got, 0);
  const R = 70, C = 2 * Math.PI * R;
  const shown = inView || reduced;
  return (
    <div ref={ref} className="tg-milan">
      <div className="tg-milan__pair">
        <span>{KUNDLI.partners[0]}</span><i aria-hidden="true">♥</i><span>{KUNDLI.partners[1]}</span>
      </div>
      <div className="tg-milan__gauge">
        <svg viewBox="0 0 180 180" aria-hidden="true">
          <circle cx="90" cy="90" r={R} className="tg-milan__track" />
          <motion.circle
            cx="90" cy="90" r={R} className="tg-milan__value"
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: shown ? C * (1 - total / 36) : C }}
            transition={{ duration: reduced ? 0 : 1.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="tg-milan__score"><b>{total}</b><span>of 36 gunas</span></div>
      </div>
      <p className="tg-milan__verdict">A good match by tradition: 18 or more gunas is the usual threshold.</p>
      <ul className="tg-kootas">
        {KUNDLI.kootas.map((k, i) => (
          <li key={k.name}>
            <button type="button" className={`tg-koota ${sel === i ? 'is-on' : ''} ${k.got === 0 ? 'is-zero' : ''}`} onClick={() => setSel(i)} aria-pressed={sel === i}>
              <span className="tg-koota__name">{k.name}</span>
              <span className="tg-koota__bar"><motion.span initial={{ width: 0 }} animate={{ width: shown ? `${(k.got / k.max) * 100}%` : 0 }} transition={{ delay: reduced ? 0 : 0.3 + i * 0.08, duration: reduced ? 0 : 0.7 }} /></span>
              <span className="tg-koota__val">{k.got}/{k.max}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="tg-koota__about" aria-live="polite"><b>{KUNDLI.kootas[sel].name}:</b> {KUNDLI.kootas[sel].about}{KUNDLI.kootas[sel].got === 0 ? ' A zero here is a dosha that astrologers look at closely.' : ''}</p>
    </div>
  );
}

export function Kundli() {
  return (
    <Chapter id="kundli" className="tg-stars" labelledBy="kundli-title">
      <div className="tg-wrap">
        <Reveal className="tg-center tg-stars__head">
          <Eyebrow light>{KUNDLI.eyebrow}</Eyebrow>
          <h2 id="kundli-title" className="tg-display tg-display--light">{KUNDLI.title}</h2>
          <p className="tg-lead tg-lead--light">{KUNDLI.lead}</p>
        </Reveal>
        <div className="tg-stars__grid">
          <Reveal className="tg-glass tg-glass--night">
            <h3 className="tg-card-title">Your kundli</h3>
            <KundliChart />
            <dl className="tg-rashi">
              {KUNDLI.rashi.map((r) => <div key={r.k}><dt>{r.k}</dt><dd>{r.v}</dd></div>)}
            </dl>
          </Reveal>
          <Reveal className="tg-glass tg-glass--night" delay={0.12}>
            <h3 className="tg-card-title">Kundli Milan · Ashtakoot</h3>
            <GunMilan />
          </Reveal>
        </div>
        <p className="tg-sample tg-sample--light tg-center">{KUNDLI.sample}</p>
      </div>
    </Chapter>
  );
}

/* ── 6. The Chamber of Auspicious Beginnings ─────────────────────────── */

const KIND_ICONS = { griha: Home, vivah: Gem, business: Store, panchang: ScrollText };
const VAAR = ['Ravivaar', 'Somvaar', 'Mangalvaar', 'Budhvaar', 'Guruvaar', 'Shukravaar', 'Shanivaar'];
const EXAMPLE = { Tithi: 'Shukla Panchami', Nakshatra: 'Rohini', Yoga: 'Siddhi', Karana: 'Bava' };

export function Muhurat() {
  const [kind, setKind] = useState(0);
  const k = MUHURAT.kinds[kind];
  const [day, setDay] = useState(k.days[0]);
  const { year, month, label, first, count } = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    return {
      year: y, month: m,
      label: now.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
      first: new Date(y, m, 1).getDay(),
      count: new Date(y, m + 1, 0).getDate(),
    };
  }, []);
  const days = k.days.filter((d) => d <= count);
  const pick = (i) => { setKind(i); setDay(MUHURAT.kinds[i].days[0]); };
  const weekday = VAAR[new Date(year, month, day).getDay()];

  return (
    <Chapter id="muhurat" className="tg-muhurat" labelledBy="muhurat-title">
      <div className="tg-wrap tg-split">
        <Reveal className="tg-split__text">
          <Eyebrow>{MUHURAT.eyebrow}</Eyebrow>
          <h2 id="muhurat-title" className="tg-display">{MUHURAT.title}</h2>
          <p className="tg-lead">{MUHURAT.lead}</p>
          <div className="tg-kinds" role="tablist" aria-label="Kinds of muhurat">
            {MUHURAT.kinds.map((x, i) => {
              const I = KIND_ICONS[x.key];
              return (
                <button key={x.key} type="button" role="tab" aria-selected={kind === i} className={`tg-kind ${kind === i ? 'is-on' : ''}`} onClick={() => pick(i)}>
                  <I aria-hidden="true" />
                  <span><b>{x.title}</b><small>{x.body}</small></span>
                </button>
              );
            })}
          </div>
        </Reveal>
        <Reveal className="tg-calendar" delay={0.1}>
          <div className="tg-calendar__arch" aria-hidden="true" />
          <header className="tg-calendar__head">
            <span>{label}</span>
            <b>{k.title}</b>
          </header>
          <div className="tg-calendar__grid" role="grid" aria-label={`${label}, example ${k.title} dates`}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="tg-calendar__dow" aria-hidden="true">{d}</span>)}
            {Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: count }, (_, i) => {
              const n = i + 1;
              const good = days.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  className={`tg-day ${good ? 'is-good' : ''} ${n === day ? 'is-on' : ''}`}
                  disabled={!good}
                  onClick={() => setDay(n)}
                  aria-label={good ? `${n}, example ${k.title} date` : String(n)}
                >{n}</button>
              );
            })}
          </div>
          <div className="tg-panchang">
            <p className="tg-panchang__date"><b>{day} {label.split(' ')[0]}</b> · {weekday}</p>
            <p className="tg-panchang__window">Example window <b>07:12 – 09:48</b></p>
            <dl>
              {MUHURAT.panchang.map((p) => <div key={p}><dt>{p}</dt><dd>{p === 'Vaar' ? weekday : EXAMPLE[p]}</dd></div>)}
            </dl>
          </div>
          <p className="tg-sample">{MUHURAT.disclaimer}</p>
        </Reveal>
      </div>
    </Chapter>
  );
}
