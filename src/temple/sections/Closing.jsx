import React from 'react';
import Link from 'next/link';
import { Mail, Instagram, Youtube, Twitter, Send } from 'lucide-react';
import { MemberButton, PlayNotice } from '../FoundingMember';
import { LeaderboardScene } from '../../landing/components/Support';
import { ROUTES, CONTACT_EMAIL, SOCIAL_LINKS, PLAY_STORE_URL } from '../../landing/config';
import { SUPPORT_COPY, FINALE, NAV } from '../content';
import { Chapter, Reveal, scrollToId } from '../ui';
import { Logo } from './Nav';

/* ── 11. Founding Supporters (existing Razorpay flow + leaderboard) ─── */

export function Supporters() {
  return (
    <div data-chapter="supporters" className="bg-landing tg-embed">
      <section id="supporters" className="tg-founders" aria-labelledby="support-title">
        <div className="tg-wrap">
          <h2 className="tg-display tg-display--light" id="support-title">{SUPPORT_COPY.title}</h2>
          <p>{SUPPORT_COPY.lead}</p>
          <MemberButton />
        </div>
      </section>
      <LeaderboardScene action={<MemberButton />} />
    </div>
  );
}

/* ── 12. Grand Finale ────────────────────────────────────────────────── */

export function Finale() {
  return (
    <Chapter id="finale" className="tg-finale" labelledBy="finale-title">
      <img className="tg-finale__sanctum" src="/assets/landing/tour/lotus.webp" loading="lazy" alt="A lamp-lit temple hall with a Nataraja shrine at dusk" />
      <img className="tg-finale__guide" src="/assets/landing/tour/pray.webp" loading="lazy" alt="Chhota Bhakt with folded hands" />
      <Reveal className="tg-wrap tg-finale__inner">
        <span className="tg-finale__om" aria-hidden="true">ॐ</span>
        <h2 id="finale-title" className="tg-display tg-display--light tg-display--xl">{FINALE.title}</h2>
        <p className="tg-finale__tag">{FINALE.tagline}</p>
        <div className="tg-btns tg-btns--center">
          <PlayNotice /><MemberButton />
        </div>
      </Reveal>
    </Chapter>
  );
}

const SOCIAL = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'x', label: 'X', Icon: Twitter },
  { key: 'telegram', label: 'Telegram', Icon: Send },
];

export function Footer() {
  const socials = SOCIAL.filter((s) => SOCIAL_LINKS[s.key]);
  // On the homepage these scroll in place; elsewhere (legal pages) they route to
  // "/#id" and TempleHome scrolls to the section once it mounts.
  const go = (id) => (e) => {
    if (!document.getElementById(id)) return;
    e.preventDefault();
    scrollToId(id);
  };
  return (
    <footer className="tg-foot">
      <div className="tg-wrap tg-foot__grid">
        <div className="tg-foot__brand">
          <Logo light />
          <p>Connect • Pray • Discover</p>
          <p className="tg-foot__play">{PLAY_STORE_URL ? <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Get it on Google Play</a> : 'Coming soon on the Google Play Store'}</p>
        </div>
        <nav aria-label="Explore" className="tg-foot__col">
          <h3>Explore</h3>
          {NAV.map((l) => <Link key={l.id} href={`/#${l.id}`} onClick={go(l.id)}>{l.label}</Link>)}
        </nav>
        <nav aria-label="Legal" className="tg-foot__col">
          <h3>Legal</h3>
          <Link href={ROUTES.privacy}>Privacy Policy</Link>
          <Link href={ROUTES.terms}>Terms of Service</Link>
          <Link href={ROUTES.refund}>Refunds</Link>
          <Link href={ROUTES.disclaimer}>Disclaimer</Link>
          <Link href={ROUTES.cookies}>Cookie Policy</Link>
          <Link href={ROUTES.dataDeletion}>Data Deletion</Link>
        </nav>
        <div className="tg-foot__col">
          <h3>Contact</h3>
          {CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}><Mail aria-hidden="true" /> {CONTACT_EMAIL}</a> : <span>Use the feedback form in the app</span>}
          {socials.length > 0 && (
            <ul className="tg-foot__social" aria-label="bhaktiGuru on social media">
              {socials.map(({ key, label, Icon }) => (
                <li key={key}><a href={SOCIAL_LINKS[key]} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon aria-hidden="true" /></a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="tg-wrap tg-foot__base">
        <span>© {new Date().getFullYear()} bhaktiGuru</span>
        <span>Made with devotion in India</span>
      </div>
    </footer>
  );
}
