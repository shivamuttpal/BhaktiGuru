import React, { useCallback, useEffect, useState } from 'react';
import { Check, Crown, Heart, Loader2, Lock } from 'lucide-react';
import { Scene, Layer } from '../journey';
import { Om } from '../art/Scenery';
import { SUPPORTERS, LEADERBOARD } from '../content';
import { SUPPORT } from '../config';
import { Btn, Head } from '../ui';
import { getLeaderboard, SUPPORTED_EVENT } from '../supportApi';
import { inr, useContribution } from '../useContribution';

/* ── Founding Supporters ─────────────────────────────────────────────────── */

/**
 * Optional props let another page reuse this form with its own heading and
 * preset amounts; the backend still enforces SUPPORT.min and SUPPORT.max.
 */
export function SupportersScene({
  title = SUPPORTERS.title,
  lead = SUPPORTERS.lead,
  presets = SUPPORT.presets,
  defaultAmount = SUPPORT.defaultAmount,
} = {}) {
  const [preset, setPreset] = useState(defaultAmount);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showName, setShowName] = useState(true);
  const { busy, error, thanks, contribute, resetThanks } = useContribution();
  const amount = custom !== '' ? Number(custom) : preset;
  const submit = (event) => {
    event.preventDefault();
    contribute({ amount, name, email, showName });
  };
  const reset = () => { resetThanks(); setCustom(''); setPreset(defaultAmount); };

  return (
    <Scene id="supporters" className="s-support" labelledBy="support-title">
      <Layer speed={25} className="s-support__om"><Om /></Layer>
      <div className="wrap split">
        <div className="split__text">
          <Head id="support-title" title={title} lead={lead} className="head--light" />
          <p className="s-support__program">{SUPPORTERS.program}</p>
          <ul className="ticks ticks--light">
            {SUPPORTERS.benefits.map((b) => <li key={b}><Check aria-hidden="true" />{b}</li>)}
          </ul>
        </div>
        <div className="split__art">
          {thanks ? (
            <div className="support-card support-card--thanks" role="status" aria-live="polite">
              <Heart className="support-thanks__icon" aria-hidden="true" />
              <h3 className="support-thanks__title">{SUPPORTERS.thanks.title}, {thanks.name.split(' ')[0]}!</h3>
              <p className="support-thanks__amount">{inr(thanks.amount)} received{thanks.rank ? ` · #${thanks.rank} on the leaderboard` : ''}</p>
              <p className="support-thanks__body">{SUPPORTERS.thanks.body}</p>
              <div className="btn-row">
                <Btn scroll="leaderboard" variant="gold" arrow>See the leaderboard</Btn>
                <button type="button" className="support-thanks__again" onClick={reset}>{SUPPORTERS.thanks.again}</button>
              </div>
            </div>
          ) : (
            <form className="support-card" onSubmit={submit} noValidate>
              <fieldset className="amounts">
                <legend className="amounts__legend">{SUPPORTERS.legend}</legend>
                <div className="amounts__row">
                  {presets.map((a) => (
                    <label key={a} className={`amount ${custom === '' && preset === a ? 'is-on' : ''}`}>
                      <input
                        type="radio"
                        name="amount"
                        value={a}
                        checked={custom === '' && preset === a}
                        onChange={() => { setPreset(a); setCustom(''); }}
                      />
                      <span>{inr(a)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="field">
                <span className="field__label">{SUPPORTERS.customLabel}</span>
                <span className={`field__money ${custom !== '' ? 'is-on' : ''}`}>
                  <span aria-hidden="true">₹</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={SUPPORT.min}
                    max={SUPPORT.max}
                    step="1"
                    placeholder={`${SUPPORT.min} or more`}
                    value={custom}
                    onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                  />
                </span>
              </label>

              <div className="field-row">
                <label className="field">
                  <span className="field__label">{SUPPORTERS.nameLabel}</span>
                  <input type="text" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} required />
                </label>
                <label className="field">
                  <span className="field__label">{SUPPORTERS.emailLabel}</span>
                  <input type="email" autoComplete="email" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
              </div>

              <label className="consent">
                <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} />
                <span>{SUPPORTERS.consent}</span>
              </label>

              {error && <p className="support-card__error" role="alert">{error}</p>}

              <button type="submit" className="btn btn--gold support-card__cta" disabled={busy}>
                {busy ? <Loader2 className="spin" aria-hidden="true" /> : <Lock aria-hidden="true" />}
                <span>{busy ? 'Opening secure payment…' : `${SUPPORTERS.cta} ${Number.isFinite(amount) && amount > 0 ? inr(amount) : ''}`}</span>
              </button>
              <p className="support-card__note">{SUPPORTERS.disclaimer}</p>
            </form>
          )}
        </div>
      </div>
    </Scene>
  );
}

/* ── Leaderboard ─────────────────────────────────────────────────────────── */

const PREVIEW_ROWS = 10;
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function LeaderboardScene({ action } = {}) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [all, setAll] = useState(false);

  const load = useCallback(() => {
    getLeaderboard()
      .then((d) => { setData(d); setFailed(false); })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(SUPPORTED_EVENT, load);
    return () => window.removeEventListener(SUPPORTED_EVENT, load);
  }, [load]);

  const entries = data?.entries ?? [];
  const shown = all ? entries : entries.slice(0, PREVIEW_ROWS);

  return (
    <Scene id="leaderboard" className="s-board" labelledBy="board-title">
      <div className="wrap">
        <div className="split-head">
          <Head id="board-title" title={LEADERBOARD.title} lead={LEADERBOARD.lead} />
          {data && data.supporters > 0 && (
            <dl className="board-totals">
              <div><dt>Supporters</dt><dd>{data.supporters.toLocaleString('en-IN')}</dd></div>
              <div><dt>Raised</dt><dd>{inr(data.totalAmount)}</dd></div>
            </dl>
          )}
        </div>

        {!data && !failed && (
          <ol className="board" aria-busy="true" aria-label="Loading leaderboard">
            {Array.from({ length: 4 }, (_, i) => <li key={i} className="board__row board__row--skeleton" />)}
          </ol>
        )}

        {failed && !data && (
          <p className="board-empty">{LEADERBOARD.error} <button type="button" className="link-btn" onClick={load}>Try again</button></p>
        )}

        {data && entries.length === 0 && (
          <div className="board-empty">
            <p>{LEADERBOARD.empty}</p>
            {action || <Btn scroll="supporters" arrow>{LEADERBOARD.cta}</Btn>}
          </div>
        )}

        {entries.length > 0 && (
          <>
            <ol className="board">
              {shown.map((e) => (
                <li key={e.rank} className={`board__row ${e.rank <= 3 ? `board__row--top board__row--${e.rank}` : ''}`}>
                  <span className="board__rank">{e.rank <= 3 ? <Crown aria-hidden="true" /> : null}#{e.rank}</span>
                  <span className={`board__name ${e.name ? '' : 'is-anon'}`}>{e.name || LEADERBOARD.anonymous}</span>
                  <span className="board__date">{e.paidAt ? dateFmt.format(new Date(e.paidAt)) : ''}</span>
                  <span className="board__amount">{inr(e.amount)}</span>
                </li>
              ))}
            </ol>
            <div className="btn-row">
              {entries.length > PREVIEW_ROWS && (
                <Btn variant="secondary" onClick={() => setAll((v) => !v)}>
                  {all ? 'Show top 10' : `Show all ${entries.length}`}
                </Btn>
              )}
              {action || <Btn scroll="supporters" arrow>{LEADERBOARD.cta}</Btn>}
            </div>
          </>
        )}
      </div>
    </Scene>
  );
}
