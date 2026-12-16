import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Navigation, Users, Image as ImageIcon, Music2, Flame, AlarmClock, Moon, BellRing, Play, Pause, SkipBack, SkipForward, Check, Globe2 } from 'lucide-react';
import { TEMPLES, COMPANION, APP_SCREENS, PHILOSOPHY, COMMUNITY } from '../content';
import { MemberButton, PlayNotice } from '../FoundingMember';
import { getLeaderboard, SUPPORTED_EVENT } from '../../landing/supportApi';
import { Btn, Chapter, Eyebrow, Reveal } from '../ui';

/* ── 7. The Sacred Temple Map ────────────────────────────────────────── */

const CAT_COLORS = { 'Char Dham': '#C2410C', Jyotirlinga: '#5A1534', Shaktipeeth: '#BE185D', ISKCON: '#2563EB', Temples: '#8A5A10' };
const proj = (lat, lon) => [20 + ((lon - 67) / 31) * 560, 20 + ((37.6 - lat) / 31.6) * 620];
const CHAR_DHAM_LOOP = ['Badrinath', 'Jagannath', 'Ramanathaswamy', 'Dwarkadhish'];

function km(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
const directions = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`;
const NEARBY = 'https://www.google.com/maps/search/?api=1&query=hindu+temples+near+me';

export function TempleMap() {
  const [filter, setFilter] = useState('All');
  const [sel, setSel] = useState('Kashi Vishwanath');
  const [me, setMe] = useState(null);
  const [geo, setGeo] = useState('idle');
  const sites = TEMPLES.sites.filter((s) => filter === 'All' || s.cat === filter);
  const current = TEMPLES.sites.find((s) => s.name === sel) || sites[0];
  const loop = CHAR_DHAM_LOOP.map((n) => TEMPLES.sites.find((s) => s.name === n)).map((s) => proj(s.lat, s.lon));

  const locate = () => {
    if (!navigator.geolocation) { setGeo('error'); return; }
    setGeo('busy');
    navigator.geolocation.getCurrentPosition(
      (p) => { setMe({ lat: p.coords.latitude, lon: p.coords.longitude }); setGeo('ok'); },
      () => setGeo('error'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  return (
    <Chapter id="temples" className="tg-map" labelledBy="map-title">
      <div className="tg-wrap">
        <div className="tg-map__head">
          <Reveal>
            <Eyebrow>{TEMPLES.eyebrow}</Eyebrow>
            <h2 id="map-title" className="tg-display">{TEMPLES.title}</h2>
            <p className="tg-lead">{TEMPLES.lead}</p>
          </Reveal>
          <Reveal className="tg-btns tg-map__actions" delay={0.1}>
            <Btn href={NEARBY} arrow>{TEMPLES.cta}</Btn>
            <Btn variant="secondary" onClick={locate} disabled={geo === 'busy'}>
              {geo === 'busy' ? 'Finding you…' : geo === 'ok' ? 'Distances shown' : TEMPLES.distance}
            </Btn>
          </Reveal>
        </div>
        {geo === 'error' && <p className="tg-fine" role="alert">We couldn’t get your location. You can still open directions for any temple.</p>}

        <div className="tg-filters" role="tablist" aria-label="Temple types">
          {TEMPLES.filters.map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} className={`tg-chip ${filter === f ? 'is-on' : ''}`} onClick={() => setFilter(f)} style={{ '--accent': CAT_COLORS[f] || '#5A1534' }}>{f}</button>
          ))}
        </div>

        <div className="tg-map__grid">
          <Reveal className="tg-map__canvas">
            <svg viewBox="0 0 600 660" role="img" aria-label="Constellation map of sacred sites across India">
              <defs>
                <pattern id="tgdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="rgba(138,90,16,.18)" /></pattern>
                <radialGradient id="tgglow"><stop offset="0" stopColor="#FFE2A8" stopOpacity=".9" /><stop offset="1" stopColor="#FFE2A8" stopOpacity="0" /></radialGradient>
              </defs>
              <rect width="600" height="660" fill="url(#tgdots)" />
              <circle cx="300" cy="300" r="300" fill="url(#tgglow)" opacity=".7" />
              {[10, 20, 30].map((lat) => { const [, y] = proj(lat, 70); return <g key={lat}><line x1="0" x2="600" y1={y} y2={y} className="tg-map__lat" /><text x="8" y={y - 4} className="tg-map__deg">{lat}°N</text></g>; })}
              <polygon points={loop.map((p) => p.join(',')).join(' ')} className="tg-map__loop" />
              <text {...(() => { const [x, y] = proj(21.5, 79.5); return { x, y }; })()} textAnchor="middle" className="tg-map__loop-label">Char Dham yatra</text>
              {TEMPLES.sites.map((s) => {
                const [x, y] = proj(s.lat, s.lon);
                const on = sites.includes(s);
                const active = s.name === current?.name;
                return (
                  <g
                    key={s.name}
                    className={`tg-pin ${on ? '' : 'is-off'} ${active ? 'is-on' : ''}`}
                    style={{ '--accent': CAT_COLORS[s.cat] }}
                    transform={`translate(${x} ${y})`}
                    role="button"
                    tabIndex={on ? 0 : -1}
                    aria-label={`${s.name}, ${s.place}`}
                    aria-pressed={active}
                    onClick={() => on && setSel(s.name)}
                    onKeyDown={(e) => { if (on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setSel(s.name); } }}
                  >
                    <circle r="18" className="tg-pin__hit" />
                    <circle r="16" className="tg-pin__pulse" />
                    <circle r="6.5" className="tg-pin__dot" />
                    {(active || ['Kedarnath', 'Kashi Vishwanath', 'Jagannath', 'Dwarkadhish', 'Ramanathaswamy', 'Kamakhya'].includes(s.name)) && on && (
                      <text x={s.lon > 86 ? -12 : 12} y="4" textAnchor={s.lon > 86 ? 'end' : 'start'} className="tg-pin__label">{s.name}</text>
                    )}
                  </g>
                );
              })}
            </svg>
            {current && (
              <div className="tg-site" style={{ '--accent': CAT_COLORS[current.cat] }}>
                <span className="tg-site__cat">{current.cat}</span>
                <h3>{current.name}</h3>
                <p>{current.place}{me ? ` · ${km(me, current).toLocaleString('en-IN')} km from you` : ''}</p>
                <a className="tg-site__go" href={directions(current)} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" /> Directions</a>
              </div>
            )}
          </Reveal>

          <div className="tg-map__side">
            <ul className="tg-sites">
              {sites.map((s) => (
                <li key={s.name}>
                  <button type="button" className={`tg-siterow ${s.name === current?.name ? 'is-on' : ''}`} onClick={() => setSel(s.name)} style={{ '--accent': CAT_COLORS[s.cat] }}>
                    <MapPin aria-hidden="true" />
                    <span><b>{s.name}</b><small>{s.place}</small></span>
                    {me && <em>{km(me, s).toLocaleString('en-IN')} km</em>}
                  </button>
                </li>
              ))}
            </ul>
            <div className="tg-world-list">
              <h3><Globe2 aria-hidden="true" /> Temples worldwide</h3>
              <ul>
                {TEMPLES.worldwide.map((s) => (
                  <li key={s.name}>
                    <a href={directions(s)} target="_blank" rel="noopener noreferrer">
                      <span><b>{s.name}</b><small>{s.place}</small></span>
                      {me ? <em>{km(me, s).toLocaleString('en-IN')} km</em> : <Navigation aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

/* ── 8. Your Daily Bhakti Companion ──────────────────────────────────── */

const FEATURE_ICONS = [ImageIcon, Music2, Flame, AlarmClock, Moon, BellRing];

function Screen({ kind }) {
  const [playing, setPlaying] = useState(true);
  if (kind === 'wallpapers') {
    return (
      <div className="tg-scr tg-scr--walls">
        <p className="tg-scr__h"><small>Somvaar</small>Today’s darshan</p>
        <div className="tg-scr__walls">
          {['dawn', 'temples', 'dusk', 'daily'].map((n) => <img key={n} src={`/assets/landing/${n}.webp`} alt="" loading="lazy" />)}
        </div>
        <span className="tg-scr__pill">Set as wallpaper</span>
      </div>
    );
  }
  if (kind === 'music') {
    return (
      <div className="tg-scr tg-scr--music">
        <img className="tg-scr__cover" src="/assets/landing/tunes.webp" alt="" loading="lazy" />
        <p className="tg-scr__h"><small>Evening aarti</small>Om Jai Jagdish Hare</p>
        <div className="tg-scr__bar"><span style={{ width: '38%' }} /></div>
        <div className="tg-scr__controls">
          <SkipBack aria-hidden="true" />
          <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Pause preview' : 'Play preview'}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
          <SkipForward aria-hidden="true" />
        </div>
        <p className="tg-scr__lyrics">Words on screen · Hindi / English</p>
      </div>
    );
  }
  return (
    <div className="tg-scr tg-scr--daily">
      <p className="tg-scr__h"><small>Alarms</small>Wake with devotion</p>
      {[['4:48', 'Brahma muhurat · Shankh', true], ['6:30', 'Morning aarti · Bell', true], ['19:00', 'Sandhya · Gayatri', false]].map(([t, l, on]) => (
        <div key={t} className="tg-scr__alarm"><b>{t}</b><span>{l}</span><i className={on ? 'is-on' : ''} /></div>
      ))}
      <div className="tg-scr__rashi">
        <small>Rashifal · Vrishabha</small>
        <p>A steady day for family matters. Begin new work after noon.</p>
      </div>
    </div>
  );
}

export function Companion() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [90, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [20, -20]);
  const y3 = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [130, -100]);
  return (
    <Chapter id="companion" className="tg-app" labelledBy="app-title">
      <div ref={ref} className="tg-wrap tg-split tg-split--app">
        <div className="tg-phones" aria-label="Previews of the bhaktiGuru app" role="group">
          <motion.div className="tg-phone tg-phone--a" style={{ y: y1 }}><div className="tg-phone__screen"><Screen kind="wallpapers" /></div></motion.div>
          <motion.div className="tg-phone tg-phone--b" style={{ y: y2 }}><div className="tg-phone__screen"><Screen kind="music" /></div></motion.div>
          <motion.div className="tg-phone tg-phone--c" style={{ y: y3 }}><div className="tg-phone__screen"><Screen kind="daily" /></div></motion.div>
        </div>
        <div className="tg-split__text">
          <Reveal>
            <Eyebrow>{COMPANION.eyebrow}</Eyebrow>
            <h2 id="app-title" className="tg-display">{COMPANION.title}</h2>
            <p className="tg-lead">{COMPANION.lead}</p>
          </Reveal>
          <ul className="tg-features">
            {COMPANION.features.map((f, i) => {
              const I = FEATURE_ICONS[i];
              return (
                <Reveal as="li" key={f.title} delay={i * 0.05} className="tg-feature">
                  <I aria-hidden="true" />
                  <div><h3>{f.title}</h3><p>{f.body}</p></div>
                </Reveal>
              );
            })}
          </ul>
          <div className="tg-btns"><PlayNotice /><MemberButton /></div>
        </div>
      </div>
      <AppScreens />
    </Chapter>
  );
}

/* Real app screenshots: a swipeable row inside the Companion chapter, so the
   chapter count (and the 3D choreography keyed to it) stays the same. */
function AppScreens() {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () => setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  const move = (dir) => {
    const el = track.current;
    const item = el?.querySelector('.tg-shot');
    if (!el || !item) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (item.offsetWidth + 28) * 2, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="tg-shots">
      <div className="tg-wrap tg-shots__head">
        <Reveal>
          <Eyebrow>{APP_SCREENS.eyebrow}</Eyebrow>
          <h3 id="screens-title" className="tg-shots__title">{APP_SCREENS.title}</h3>
          <p className="tg-shots__lead">{APP_SCREENS.lead}</p>
        </Reveal>
        <div className="tg-shots__arrows">
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous screens"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Next screens"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      <ul ref={track} className="tg-shots__track" aria-labelledby="screens-title">
        {APP_SCREENS.screens.map((s, i) => (
          <Reveal as="li" key={s.key} delay={Math.min(i, 3) * 0.06} className="tg-shot">
            <figure>
              <div className="tg-shot__phone">
                <img src={`/assets/landing/app/${s.key}.webp`} width="540" height="1200" loading="lazy" decoding="async" alt={s.alt} />
              </div>
              <figcaption><strong>{s.title}</strong><span>{s.body}</span></figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>
      <div className="tg-wrap tg-shots__foot">
        <MemberButton />
        <p>{APP_SCREENS.member}</p>
      </div>
    </div>
  );
}

/* ── 9. Our Philosophy ───────────────────────────────────────────────── */

const ValueIcon = ({ k }) => {
  const common = { viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'tg-value__icon' };
  if (k === 'tradition') return <svg {...common}><path d="M24 6c4 5 5 8 0 13-5-5-4-8 0-13Z" /><path d="M8 28h32c-2 8-8 12-16 12S10 36 8 28Z" /><path d="M14 28c2-3 6-5 10-5s8 2 10 5" /></svg>;
  if (k === 'tech') return <svg {...common}><path d="M24 8c-6 6-6 14 0 20 6-6 6-14 0-20Z" /><path d="M10 18c0 9 6 14 14 14s14-5 14-14" /><path d="M24 32v8M16 40h16M8 12h4M36 12h4M12 6l2 3M36 6l-2 3" /></svg>;
  if (k === 'language') return <svg {...common}><text x="5" y="30" fontSize="20" fill="currentColor" stroke="none" fontFamily="'Noto Sans Devanagari', sans-serif">अ</text><text x="27" y="38" fontSize="18" fill="currentColor" stroke="none" fontFamily="Inter, sans-serif">A</text><path d="M26 10h14v10M22 38H8V28" /></svg>;
  return <svg {...common}><circle cx="16" cy="14" r="5" /><circle cx="32" cy="14" r="5" /><path d="M6 40c0-7 4-12 10-12s10 5 10 12M22 40c0-7 4-12 10-12s10 5 10 12" /></svg>;
};

export function Philosophy() {
  return (
    <Chapter id="philosophy" className="tg-values" labelledBy="values-title">
      <div className="tg-wrap tg-values__grid">
        <Reveal className="tg-values__head">
          <Eyebrow>{PHILOSOPHY.eyebrow}</Eyebrow>
          <h2 id="values-title" className="tg-display tg-display--xl">Ancient Wisdom.<br /><em>Modern Experience.</em></h2>
        </Reveal>
        <ul className="tg-values__list">
          {PHILOSOPHY.values.map((v, i) => (
            <Reveal as="li" key={v.key} className="tg-value" delay={i * 0.08}>
              <ValueIcon k={v.key} />
              <h3>{v.title}</h3>
              <p>{v.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </Chapter>
  );
}

/* ── 10. Join the bhaktiGuru Community ───────────────────────────────── */

export function Community() {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let live = true;
    const load = () => getLeaderboard().then((d) => live && setCount(d?.supporters ?? null)).catch(() => {});
    load();
    window.addEventListener(SUPPORTED_EVENT, load);
    return () => { live = false; window.removeEventListener(SUPPORTED_EVENT, load); };
  }, []);
  const steps = useMemo(() => COMMUNITY.steps, []);
  return (
    <Chapter id="community" className="tg-community" labelledBy="community-title">
      <div className="tg-wrap">
        <div className="tg-community__head">
          <Reveal>
            <Eyebrow>{COMMUNITY.eyebrow}</Eyebrow>
            <h2 id="community-title" className="tg-display">{COMMUNITY.title}</h2>
            <p className="tg-lead">{COMMUNITY.lead}</p>
          </Reveal>
          <img className="tg-community__guide" src="/assets/landing/tour/wave.webp" alt="Chhota Bhakt waving" width="416" height="606" loading="lazy" />
        </div>
        <ol className="tg-steps">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} className="tg-step" delay={i * 0.1}>
              <span className="tg-step__n">{['१', '२', '३'][i]}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <div className="tg-community__foot">
          <ul className="tg-ticks">
            {COMMUNITY.benefits.map((b) => <li key={b}><Check aria-hidden="true" />{b}</li>)}
          </ul>
          <div className="tg-community__cta">
            {count > 0 && <p className="tg-counter"><Users aria-hidden="true" />{COMMUNITY.counter(count)}</p>}
            <MemberButton />
          </div>
        </div>
      </div>
    </Chapter>
  );
}
