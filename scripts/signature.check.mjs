/**
 * Offline check of Razorpay signature verification (no network, no database).
 * Run: npm run check:razorpay
 */
import crypto from 'node:crypto';

process.env.RAZORPAY_KEY_ID = 'rzp_test_check';
process.env.RAZORPAY_KEY_SECRET = 'test_secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'wh_secret';

const { razorpayClient } = await import('../src/server/razorpay.js');

const h = (k, p) => crypto.createHmac('sha256', k).update(p).digest('hex');
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'} ${m}`); if (!c) process.exitCode = 1; };

ok(razorpayClient.isConfigured(), 'configured with test keys');
ok(razorpayClient.verifyPaymentSignature('order_1', 'pay_1', h('test_secret', 'order_1|pay_1')), 'valid checkout signature accepted');
ok(!razorpayClient.verifyPaymentSignature('order_1', 'pay_2', h('test_secret', 'order_1|pay_1')), 'swapped payment id rejected');
ok(!razorpayClient.verifyPaymentSignature('order_1', 'pay_1', 'short'), 'malformed signature rejected');
const body = '{"event":"payment.captured"}';
ok(razorpayClient.verifyWebhookSignature(body, h('wh_secret', body)), 'valid webhook signature accepted');
ok(!razorpayClient.verifyWebhookSignature('{"event":"x"}', h('wh_secret', body)), 'tampered webhook body rejected');
