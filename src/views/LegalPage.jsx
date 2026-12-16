'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail } from 'lucide-react';
import '../landing/landing.css';
import '../temple/temple.css';
import '../temple/legal.css';
import { MembershipProvider, MemberButton } from '../temple/FoundingMember';
import { Logo } from '../temple/sections/Nav';
import { Footer } from '../temple/sections/Closing';
import { CONTACT_EMAIL } from '../landing/config';

/**
 * Renders a legal document. The Markdown is read on the server (app/[slug]/page.jsx)
 * and passed in as `content`.
 *
 * A small, dependency-free Markdown renderer handles the subset of Markdown used
 * in our legal docs: headings, bold, links, unordered lists, GFM tables,
 * blockquotes, horizontal rules, and paragraphs.
 */

// ── Inline formatting: **bold**, [text](url), `code` ────────────────────────
function renderInline(text, keyPrefix) {
  const nodes = [];
  let remaining = text;
  let i = 0;
  // Ordered by scan; regex finds the earliest of the three token types.
  const tokenRe = /(\*\*([^*]+)\*\*)|(\[([^\]]+)\]\(([^)]+)\))|(`([^`]+)`)/;
  let match;
  while ((match = tokenRe.exec(remaining))) {
    const before = remaining.slice(0, match.index);
    if (before) nodes.push(<React.Fragment key={`${keyPrefix}-t${i++}`}>{before}</React.Fragment>);

    if (match[1]) {
      nodes.push(<strong key={`${keyPrefix}-b${i++}`} className="font-semibold text-maroon-700">{match[2]}</strong>);
    } else if (match[3]) {
      const url = match[5];
      const internal = url.startsWith('/');
      nodes.push(
        <a
          key={`${keyPrefix}-a${i++}`}
          href={url}
          {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          className="text-gold underline decoration-gold/40 hover:decoration-gold"
        >
          {match[4]}
        </a>
      );
    } else if (match[6]) {
      nodes.push(
        <code key={`${keyPrefix}-c${i++}`} className="px-1 py-0.5 rounded bg-amber-50 text-maroon-700 text-[0.9em]">
          {match[7]}
        </code>
      );
    }
    remaining = remaining.slice(match.index + match[0].length);
  }
  if (remaining) nodes.push(<React.Fragment key={`${keyPrefix}-t${i++}`}>{remaining}</React.Fragment>);
  return nodes;
}

// ── Block-level parser ──────────────────────────────────────────────────────
function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let idx = 0;

  const isTableSep = (s) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(s);
  // Captures the first number so an interrupted list can resume its count.
  const ORDERED_ITEM_RE = /^\s*(\d{1,3})[.)]\s+/;
  // An indented, non-blank line that is not itself a list item continues the item above.
  const isContinuation = (s) => /^\s{2,}\S/.test(s) && !/^\s*[-*]\s+/.test(s) && !ORDERED_ITEM_RE.test(s);
  const splitRow = (s) =>
    s.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

  let key = 0;
  while (idx < lines.length) {
    let line = lines[idx];

    // Blank
    if (!line.trim()) { idx++; continue; }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={key++} className="my-8 border-t border-amber-200" />);
      idx++;
      continue;
    }

    // Headings
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const content = renderInline(h[2], `h${key}`);
      if (level === 1) blocks.push(<h1 key={key++} className="text-3xl sm:text-4xl font-bold font-playfair text-maroon-700 mt-2 mb-4">{content}</h1>);
      else if (level === 2) blocks.push(<h2 key={key++} className="text-2xl font-bold font-playfair text-maroon-700 mt-10 mb-3">{content}</h2>);
      else if (level === 3) blocks.push(<h3 key={key++} className="text-xl font-semibold text-maroon-600 mt-6 mb-2">{content}</h3>);
      else blocks.push(<h4 key={key++} className="text-lg font-semibold text-maroon-600 mt-4 mb-2">{content}</h4>);
      idx++;
      continue;
    }

    // Blockquote (collect consecutive)
    if (line.trim().startsWith('>')) {
      const quote = [];
      while (idx < lines.length && lines[idx].trim().startsWith('>')) {
        quote.push(lines[idx].replace(/^\s*>\s?/, ''));
        idx++;
      }
      blocks.push(
        <blockquote key={key++} className="my-4 border-l-4 border-gold bg-amber-50/60 px-4 py-3 rounded-r-lg text-sm text-gray-600">
          {quote.map((q, qi) => <p key={qi} className="mb-1 last:mb-0">{renderInline(q, `bq${key}-${qi}`)}</p>)}
        </blockquote>
      );
      continue;
    }

    // Table (header row followed by separator)
    if (line.trim().startsWith('|') && idx + 1 < lines.length && isTableSep(lines[idx + 1])) {
      const header = splitRow(line);
      idx += 2; // skip header + separator
      const rows = [];
      while (idx < lines.length && lines[idx].trim().startsWith('|')) {
        rows.push(splitRow(lines[idx]));
        idx++;
      }
      blocks.push(
        <div key={key++} className="my-5 overflow-x-auto">
          <table className="w-full text-sm border border-amber-200 rounded-lg overflow-hidden">
            <thead className="bg-maroon-700 text-white">
              <tr>{header.map((c, ci) => <th key={ci} className="text-left px-3 py-2 font-semibold">{renderInline(c, `th${key}-${ci}`)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className={ri % 2 ? 'bg-amber-50/40' : 'bg-white'}>
                  {r.map((c, ci) => <td key={ci} className="px-3 py-2 align-top border-t border-amber-100 text-gray-700">{renderInline(c, `td${key}-${ri}-${ci}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list (collect consecutive `- ` items)
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (idx < lines.length) {
        if (/^\s*[-*]\s+/.test(lines[idx])) items.push(lines[idx].replace(/^\s*[-*]\s+/, ''));
        else if (isContinuation(lines[idx])) items[items.length - 1] += ` ${lines[idx].trim()}`;
        else break;
        idx++;
      }
      blocks.push(
        <ul key={key++} className="my-4 ml-5 list-disc space-y-1.5 text-gray-700">
          {items.map((it, ii) => <li key={ii} className="leading-relaxed">{renderInline(it, `li${key}-${ii}`)}</li>)}
        </ul>
      );
      continue;
    }

    // Ordered list (`1. `, `2. ` …).
    //
    // Without this branch numbered lines fall through to the paragraph
    // collector below, which joins consecutive lines with a space — so the
    // account-deletion steps rendered as one run-on sentence reading
    // "1. Open the app 2. Tap Profile 3. …". Google Play requires that page to
    // "prominently feature the steps", and a wall of text does not.
    if (ORDERED_ITEM_RE.test(line)) {
      const items = [];
      const start = parseInt(line.match(ORDERED_ITEM_RE)[1], 10);
      while (idx < lines.length) {
        if (ORDERED_ITEM_RE.test(lines[idx])) items.push(lines[idx].replace(ORDERED_ITEM_RE, ''));
        else if (isContinuation(lines[idx])) items[items.length - 1] += ` ${lines[idx].trim()}`;
        else break;
        idx++;
      }
      blocks.push(
        <ol
          key={key++}
          // `start` is honoured so a list broken by a paragraph can resume its
          // numbering rather than silently restarting at 1.
          start={Number.isFinite(start) ? start : 1}
          className="my-4 ml-5 list-decimal space-y-1.5 text-gray-700 marker:font-semibold marker:text-maroon-700"
        >
          {items.map((it, ii) => <li key={ii} className="leading-relaxed pl-1">{renderInline(it, `oli${key}-${ii}`)}</li>)}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive non-blank, non-special lines)
    const para = [];
    while (
      idx < lines.length &&
      lines[idx].trim() &&
      !/^(#{1,4})\s+/.test(lines[idx]) &&
      !/^---+$/.test(lines[idx].trim()) &&
      !lines[idx].trim().startsWith('>') &&
      !lines[idx].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[idx]) &&
      // Without this the paragraph run would absorb a numbered list that
      // follows straight after a line of prose, and the branch above would
      // never see it.
      !ORDERED_ITEM_RE.test(lines[idx])
    ) {
      para.push(lines[idx]);
      idx++;
    }
    blocks.push(
      <p key={key++} className="my-3 leading-relaxed text-gray-700">{renderInline(para.join(' '), `p${key}`)}</p>
    );
  }

  return blocks;
}

const LEGAL_DOCS = [
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'terms', label: 'Terms' },
  { slug: 'refund', label: 'Refunds' },
  { slug: 'disclaimer', label: 'Disclaimer' },
  { slug: 'cookies', label: 'Cookies' },
  { slug: 'data-deletion', label: 'Data Deletion' },
];

const HOME_LINKS = [
  { id: 'companion', label: 'The App' },
  { id: 'supporters', label: 'Support Us' },
];

/** Splits the document's own "# Title" and "Last updated" lines out for the page header. */
function splitDoc(md) {
  let body = md.replace(/\r\n/g, '\n');
  let updated = null;
  body = body.replace(/^\s*#\s+.*\n/, '');
  body = body.replace(/^\s*Last updated:\s*(.+)\n/, (_, d) => { updated = d.trim(); return ''; });
  return { body, updated };
}

function LegalNav() {
  return (
    <header className="tg-nav tg-nav--solid tg-legal__nav">
      <div className="tg-wrap tg-nav__row">
        <Link href="/" aria-label="bhaktiGuru home"><Logo /></Link>
        <nav aria-label="Site" className="tg-nav__links">
          <Link href="/">Home</Link>
          {HOME_LINKS.map((l) => <Link key={l.id} href={`/#${l.id}`}>{l.label}</Link>)}
        </nav>
        <div className="tg-nav__end">
          <MemberButton compact className="tg-nav__cta" />
        </div>
      </div>
    </header>
  );
}

const LegalPage = ({ slug, title, content }) => {
  const { body, updated } = content ? splitDoc(content) : {};

  // Switching between documents should start at the top of the new one.
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  return (
    <div className="tg tg-legal">
      <MembershipProvider>
        <a className="tg-skip" href="#main">Skip to content</a>
        <LegalNav />
        <main id="main">
          <section className="tg-legal__hero" aria-labelledby="legal-title">
            <div className="tg-wrap">
              <Link href="/" className="tg-legal__back"><ArrowLeft aria-hidden="true" /> Back to bhaktiGuru</Link>
              <p className="tg-eyebrow tg-eyebrow--light"><span className="tg-eyebrow__mark" aria-hidden="true">◆</span> Legal</p>
              <h1 id="legal-title" className="tg-display tg-display--light">{title}</h1>
              {updated && <p className="tg-legal__updated">Last updated: {updated}</p>}
              <nav aria-label="Legal documents" className="tg-legal__tabs">
                <ul>
                  {LEGAL_DOCS.map((d) => (
                    <li key={d.slug}>
                      <Link href={`/${d.slug}`} aria-current={d.slug === slug ? 'page' : undefined}>{d.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>

          <div className="tg-wrap tg-legal__body">
            {!content ? (
              <div className="tg-legal__card tg-legal__missing">
                <p>This document could not be found.</p>
                <Link href="/">Return home</Link>
              </div>
            ) : (
              <article className="tg-legal__card legal-prose">{renderMarkdown(body)}</article>
            )}
            {CONTACT_EMAIL && (
              <aside className="tg-legal__help" aria-label="Questions">
                <p><strong>Questions about this policy?</strong> We reply to every message.</p>
                <a href={`mailto:${CONTACT_EMAIL}`}><Mail aria-hidden="true" /> {CONTACT_EMAIL}</a>
              </aside>
            )}
          </div>
        </main>
        <Footer />
      </MembershipProvider>
    </div>
  );
};

export default LegalPage;
