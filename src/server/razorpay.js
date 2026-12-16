/**
 * Minimal Razorpay client over the REST API.
 *
 * Only two things are needed for Founding Supporters: create an order, and
 * verify signatures. Doing that with `fetch` and `crypto` avoids adding the
 * Razorpay SDK as a dependency.
 *
 * Docs: https://razorpay.com/docs/api/orders/create/
 *       https://razorpay.com/docs/payments/server-integration/nodejs/integration-steps/#verify-payment-signature
 *       https://razorpay.com/docs/webhooks/validate-test/
 */
import crypto from 'node:crypto';

const API_BASE = 'https://api.razorpay.com/v1';

const keys = () => ({
  keyId: process.env.RAZORPAY_KEY_ID || '',
  keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
});

export class RazorpayError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = 'RazorpayError';
    this.statusCode = statusCode;
  }
}

function safeEqual(a, b) {
  const left = Buffer.from(a || '', 'utf8');
  const right = Buffer.from(b || '', 'utf8');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

const hmac = (secret, payload) => crypto.createHmac('sha256', secret).update(payload).digest('hex');

export const razorpayClient = {
  /** True once RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set. */
  isConfigured() {
    const { keyId, keySecret } = keys();
    return Boolean(keyId && keySecret);
  },

  /** The publishable key the browser needs to open Checkout. Never the secret. */
  publicKeyId() {
    return keys().keyId;
  },

  async createOrder({ amountMinor, currency, receipt, notes }) {
    const { keyId, keySecret } = keys();
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amountMinor, currency, receipt: receipt.slice(0, 40), notes }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body?.id) {
      console.error('[Razorpay] Order creation failed:', body?.error?.description || `HTTP ${res.status}`);
      throw new RazorpayError('Could not start the payment. Please try again.');
    }
    return body;
  },

  /** Signature Razorpay Checkout returns to the browser after a successful payment. */
  verifyPaymentSignature(orderId, paymentId, signature) {
    const { keySecret } = keys();
    if (!keySecret) return false;
    return safeEqual(hmac(keySecret, `${orderId}|${paymentId}`), signature);
  },

  /** X-Razorpay-Signature on webhooks, computed over the RAW request body. */
  verifyWebhookSignature(rawBody, signature) {
    const { webhookSecret } = keys();
    if (!webhookSecret) return false;
    return safeEqual(hmac(webhookSecret, rawBody), signature);
  },
};
