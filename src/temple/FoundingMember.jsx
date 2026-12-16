import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ArrowRight, LockKeyhole, Mail, X } from 'lucide-react';
import { Mark } from '../landing/components/Logo';
import { PLAY_STORE_URL, SUPPORT } from '../landing/config';
import { loadRazorpay, payWithRazorpay } from '../landing/supportApi';
import { inr, useContribution } from '../landing/useContribution';
import './founding.css';

const OpenMembership = createContext(null);
const amounts = [11, 21, 51, 101];

/**
 * autoOpenAfter (ms): opens the dialog once per page load after that delay, so it
 * returns on every reload. It waits while another dialog (e.g. darshan) is open and
 * skips if the visitor already opened it themselves.
 */
export function MembershipProvider({ children, autoOpenAfter }) {
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  const show = () => { shown.current = true; setOpen(true); };

  useEffect(() => {
    if (!autoOpenAfter) return undefined;
    let timer;
    const attempt = () => {
      if (shown.current) return;
      if (document.querySelector('dialog[open]')) { timer = setTimeout(attempt, 1000); return; }
      show();
    };
    timer = setTimeout(attempt, autoOpenAfter);
    return () => clearTimeout(timer);
  }, [autoOpenAfter]);

  return (
    <OpenMembership.Provider value={show}>
      {children}
      {open && <MemberDialog dismiss={() => setOpen(false)} />}
    </OpenMembership.Provider>
  );
}

export function MemberButton({ compact, className = '', onClick }) {
  const open = useContext(OpenMembership);
  return (
    <button type="button" aria-haspopup="dialog" className={`tg-btn tg-join ${className}`}
      onClick={() => { onClick?.(); open(); }}>
      <Mark />
      {compact ? 'Founding Member' : 'Become a Founding Member'}
      {!compact && <ArrowRight aria-hidden="true" />}
    </button>
  );
}

export function PlayNotice() {
  const icon = (
    <svg viewBox="0 0 24 26" aria-hidden="true">
      <path fill="#4285f4" d="M1 1L13 13 1 25Q0 24 0 22V4Q0 2 1 1" />
      <path fill="#168c52" d="M1 1Q2 0 4 1L18 9 13 14Z" />
      <path fill="#db382c" d="M1 25Q2 26 4 25L18 17 13 12Z" />
      <path fill="#f9ad13" d="M13 13L17 8.5 22 11.3Q24.5 13 22 14.7L17 17.5Z" />
    </svg>
  );
  return PLAY_STORE_URL
    ? <a className="tg-launch" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">{icon}Get it on Google Play</a>
    : <span className="tg-launch">{icon}Coming soon on the Google Play Store</span>;
}

function MemberDialog({ dismiss: unmount }) {
  const dialog = useRef(null);
  const [amount, setAmount] = useState(SUPPORT.defaultAmount);
  const [custom, setCustom] = useState('');
  const [email, setEmail] = useState('');
  const value = amount ?? Number(custom);
  const dismiss = () => {
    dialog.current.close();
    unmount();
  };

  // Razorpay attaches its own window to the body. A native modal would make it inert.
  const checkout = async order => {
    if (!dialog.current) return null;
    await loadRazorpay();
    const el = dialog.current;
    if (!el) return null;
    el.close();
    try {
      return await payWithRazorpay(order);
    } finally {
      if (el.isConnected) el.showModal();
    }
  };
  const { busy, error, thanks, contribute } = useContribution(checkout);

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  useEffect(() => {
    if (thanks) {
      dialog.current.scrollTop = 0;
      dialog.current.querySelector('h2').focus({ preventScroll: true });
    } else if (error) {
      dialog.current.querySelector('[role="alert"]').scrollIntoView({ block: 'nearest' });
    }
  }, [thanks, error]);

  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    contribute({ name: data.get('name'), email, amount: value, showName: data.has('showName') });
  };

  return (
    <dialog ref={dialog} className="tg-member" data-thanks={!!thanks} aria-labelledby="member-heading"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === dialog.current) dismiss(); }}>
      <div className="tg-member__panel">
        <button className="tg-member__close" type="button" aria-label="Close" onClick={dismiss}><X /></button>
        <header className="tg-member__banner">
          <span><Mark /> BhaktiGuru</span>
          <h2 id="member-heading" tabIndex={-1}>{thanks ? 'Dhanyavaad!' : 'Become a Founding Member'}</h2>
        </header>
        {thanks ? (
          <div className="tg-member__thanks" role="status">
            <h3>Thank you, {thanks.name.split(' ')[0]}!</h3>
            <p>We received your contribution of <strong>{inr(thanks.amount)}</strong>. Your support helps BhaktiGuru grow and brings daily prayers and aartis to more families.</p>
            <p className="tg-member__invite"><Mail aria-hidden="true" /><span>We’ll send your free beta invitation to <strong>{email.trim()}</strong> when BhaktiGuru launches on Google Play.</span></p>
            <button type="button" className="tg-btn tg-join" onClick={dismiss}>Continue the journey <ArrowRight aria-hidden="true" /></button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate aria-busy={busy}>
            <p>Help BhaktiGuru grow. Your one-time contribution brings daily bhajans and aartis to more families.</p>
            <fieldset disabled={busy}>
              <legend>Choose your contribution</legend>
              <div className="tg-member__amounts">
                {amounts.map(n => (
                  <label key={n}>
                    <input type="radio" name="amount" checked={amount === n} value={n} onChange={() => { setAmount(n); setCustom(''); }} />
                    <span>{inr(n)}</span>
                  </label>
                ))}
                <label className="tg-member__custom">
                  <input type="radio" name="amount" checked={amount === null} onChange={() => setAmount(null)} />
                  <span>Other</span>
                </label>
              </div>
              {amount === null && (
                <label className="tg-member__field">Amount in rupees
                  <input autoFocus type="number" inputMode="numeric" value={custom} min={SUPPORT.min} max={SUPPORT.max}
                    placeholder={`${inr(SUPPORT.min)} to ${inr(SUPPORT.max)}`} onChange={event => setCustom(event.target.value)} required />
                </label>
              )}
              <div className="tg-member__details">
                <label className="tg-member__field">Your name
                  <input type="text" name="name" autoComplete="name" maxLength={60} required />
                </label>
                <label className="tg-member__field">Email for your beta invite
                  <input type="email" name="email" autoComplete="email" maxLength={120} value={email} onChange={event => setEmail(event.target.value)} required />
                </label>
              </div>
              <label className="tg-member__consent"><input type="checkbox" name="showName" /> Show my name on the public leaderboard</label>
            </fieldset>
            <p className="tg-member__invite"><Mail aria-hidden="true" />We’ll email your free beta invitation when BhaktiGuru launches on Google Play.</p>
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="tg-btn tg-join" disabled={busy}>
              <LockKeyhole aria-hidden="true" /> {busy ? 'Opening secure checkout…' : `Contribute${value > 0 && Number.isFinite(value) ? ' ' + inr(value) : ''} with Razorpay`}
            </button>
            <small>Your contribution supports app development. It does not go to a temple or pay for a puja.</small>
          </form>
        )}
      </div>
    </dialog>
  );
}
