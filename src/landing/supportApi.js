/**
 * Founding Supporter calls. Plain fetch on purpose: the shared axios client in
 * src/utils/api.js redirects to /login on a 401, which the landing page must
 * never do.
 */
import { API_URL } from './config';

export const SUPPORTED_EVENT = 'bhaktiguru:supported';

async function call(path, options = {}) {
  const res = await fetch(`${API_URL}/api/supporters${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    const error = new Error(body.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }
  return body.data;
}

export const getLeaderboard = () => call('/leaderboard');

export const createOrder = (details) =>
  call('/order', { method: 'POST', body: JSON.stringify(details) });

export const verifyPayment = (response) =>
  call('/verify', { method: 'POST', body: JSON.stringify(response) });

let checkoutScript;
/** Loads Razorpay Checkout only when someone actually presses Support. */
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!checkoutScript) {
    checkoutScript = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Razorpay unavailable')));
      s.onerror = () => {
        checkoutScript = null;
        reject(new Error('Could not load the payment window. Check your connection and try again.'));
      };
      document.body.appendChild(s);
    });
  }
  return checkoutScript;
}

/**
 * Opens Razorpay Checkout for an order and resolves with the verified
 * thank-you details, or null if the visitor closed the window.
 */
export async function payWithRazorpay(order) {
  const Razorpay = await loadRazorpay();
  return new Promise((resolve, reject) => {
    const rzp = new Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amountMinor,
      currency: order.currency,
      name: 'BhaktiGuru',
      description: 'Founding Supporter',
      prefill: order.prefill,
      theme: { color: '#5A1534' },
      handler: (response) => verifyPayment(response).then(resolve, reject),
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.on('payment.failed', (r) => {
      // Checkout lets the visitor retry inside the same window; only report it.
      console.warn('[Support] Payment attempt failed:', r?.error?.description);
    });
    rzp.open();
  });
}
