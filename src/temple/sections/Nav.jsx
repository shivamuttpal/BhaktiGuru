import React, { useEffect, useState } from 'react';
import { ChevronRight, Menu, X } from 'lucide-react';
import { Mark } from '../../landing/components/Logo';
import { NAV } from '../content';
import { CHAPTERS } from '../chapters';
import { MemberButton } from '../FoundingMember';
import { scrollToId } from '../ui';

export function Logo({ light = false }) {
  return (
    <span className={`tg-logo ${light ? 'tg-logo--light' : ''}`}>
      <Mark className="tg-logo__mark" />
      <span className="tg-logo__name">bhakti<span>Guru</span></span>
    </span>
  );
}

const DARK_CHAPTERS = new Set([1, 2, 3, 4, 10, 11]);

export default function Nav({ chapter }) {
  const [open, setOpen] = useState(false);
  // Immersive chapters keep a transparent bar; editorial chapters get an ivory one.
  const dark = DARK_CHAPTERS.has(chapter);
  const solid = !dark && chapter >= 5;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desktop = window.matchMedia('(min-width: 1181px)');
    const close = () => setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        close();
        document.querySelector('.tg-nav__toggle')?.focus();
      }
    };
    desktop.addEventListener('change', close);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      desktop.removeEventListener('change', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (id) => (e) => { e.preventDefault(); setOpen(false); scrollToId(id); };
  const active = CHAPTERS[chapter]?.id;

  return (
    <>
      <a className="tg-skip" href="#main">Skip to content</a>
      <header className={`tg-nav ${open ? 'tg-nav--open' : ''} ${solid ? 'tg-nav--solid' : ''} ${dark ? 'tg-nav--dark' : ''}`}>
        <div className="tg-wrap tg-nav__row">
          <a href="#home" onClick={go('home')} aria-label="bhaktiGuru home"><Logo light={dark} /></a>
          <nav aria-label="Sections" className="tg-nav__links">
            {NAV.map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} aria-current={active === l.id ? 'true' : undefined}>{l.label}</a>
            ))}
          </nav>
          <div className="tg-nav__end">
            <MemberButton compact className="tg-nav__cta" />
            <button type="button" className="tg-nav__toggle" aria-expanded={open} aria-controls="tg-sheet" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile sections" id="tg-sheet" className="tg-sheet">
            <ul>
              {NAV.map((l) => <li key={l.id}><a href={`#${l.id}`} onClick={go(l.id)} aria-current={active === l.id ? 'location' : undefined}>{l.label}<ChevronRight aria-hidden="true" /></a></li>)}
            </ul>
            <MemberButton className="tg-sheet__cta" onClick={() => setOpen(false)} />
          </nav>
        )}
      </header>

      {/* Chapter indicator: where you are in the temple */}
      <div className={`tg-chapter ${dark ? 'tg-chapter--light' : ''} ${solid || chapter === 10 || chapter === 1 || chapter === 2 ? 'tg-chapter--hide' : ''}`} aria-hidden="true">
        <span className="tg-chapter__n">{CHAPTERS[chapter]?.n}</span>
        <span className="tg-chapter__name" key={chapter}>{CHAPTERS[chapter]?.name}</span>
      </div>
      <nav className={`tg-rail ${dark ? 'tg-rail--light' : ''}`} aria-label="Chapters">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} onClick={go(c.id)} className={i === chapter ? 'is-on' : ''} aria-label={`Chapter ${i + 1}: ${c.name}`} aria-current={i === chapter ? 'step' : undefined}>
            <span />
          </a>
        ))}
      </nav>
    </>
  );
}
