import { useState } from 'react';
import { SUPPORT } from './config';
import { SUPPORTERS } from './content';
import { createOrder, payWithRazorpay, SUPPORTED_EVENT } from './supportApi';

export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ amount, name, email }) {
  if (!Number.isInteger(amount)) return 'Please enter a whole rupee amount.';
  if (amount < SUPPORT.min) return `The smallest contribution is ${inr(SUPPORT.min)}.`;
  if (amount > SUPPORT.max) return `The largest contribution is ${inr(SUPPORT.max)}.`;
  if (name.trim().length < 2) return 'Please enter your name.';
  if (!EMAIL.test(email.trim())) return 'Please enter a valid email so we can send your beta invitation.';
  return '';
}

export function useContribution(checkout = payWithRazorpay) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [thanks, setThanks] = useState(null);

  const contribute = async ({ amount, name, email, showName }) => {
    if (busy) return;
    const problem = validate({ amount, name, email });
    if (problem) { setError(problem); return; }
    setError('');
    setBusy(true);
    try {
      const order = await createOrder({ name: name.trim(), email: email.trim(), amount, showName });
      if (!order?.orderId || !order.keyId) throw new Error(SUPPORTERS.closed);
      const result = await checkout(order);
      if (result !== null && (!result?.name || !Number.isInteger(result.amount) || result.rank === null)) {
        throw new Error('We couldn’t confirm this payment. Please check your payment status before trying again.');
      }
      if (result) {
        setThanks(result);
        window.dispatchEvent(new Event(SUPPORTED_EVENT));
      }
    } catch (err) {
      setError(err.status === 503 ? SUPPORTERS.closed : err.message);
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, thanks, contribute, resetThanks: () => setThanks(null) };
}
