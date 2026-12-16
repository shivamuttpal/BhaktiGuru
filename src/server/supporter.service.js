import { connectDB } from './db';
import { Supporter } from './supporter.model';
import { razorpayClient } from './razorpay';
import { SUPPORT_CURRENCY, LEADERBOARD_MAX_ROWS } from './constants';

export class SupporterError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'SupporterError';
    this.statusCode = statusCode;
  }
}

const toRupees = (minor) => Math.round(minor) / 100;

/**
 * Step 1: record the intent and create a Razorpay order for the exact amount.
 * The amount is fixed on the order server-side, so the browser cannot pay
 * less than the row says.
 */
export async function createOrder({ name, email, amount, showName }) {
  if (!razorpayClient.isConfigured()) {
    throw new SupporterError('Online contributions are not open yet. Please check back soon.', 503);
  }
  await connectDB();

  const supporter = await Supporter.create({
    name,
    email,
    showName,
    amountMinor: Math.round(amount * 100),
    currency: SUPPORT_CURRENCY,
    status: 'created',
  });

  try {
    const order = await razorpayClient.createOrder({
      amountMinor: supporter.amountMinor,
      currency: SUPPORT_CURRENCY,
      receipt: `sup_${supporter.id}`,
      notes: { kind: 'founding_supporter', supporterId: supporter.id },
    });
    supporter.razorpayOrderId = order.id;
    await supporter.save();

    return {
      orderId: order.id,
      amountMinor: supporter.amountMinor,
      currency: SUPPORT_CURRENCY,
      keyId: razorpayClient.publicKeyId(),
      prefill: { name: supporter.name, email: supporter.email },
    };
  } catch (error) {
    supporter.status = 'failed';
    await supporter.save().catch(() => undefined);
    throw error;
  }
}

/**
 * Step 2 (browser): Razorpay Checkout hands back order id, payment id and a
 * signature. Only a valid signature marks the row paid.
 */
export async function confirmFromCheckout({ orderId, paymentId, signature }) {
  if (!razorpayClient.verifyPaymentSignature(orderId, paymentId, signature)) {
    throw new SupporterError('We could not verify this payment. If money was taken, it will be confirmed shortly.', 400);
  }
  const supporter = await markPaid(orderId, paymentId);
  if (!supporter) throw new SupporterError('Contribution not found.', 404);
  return thankYou(supporter);
}

/**
 * Idempotent: the checkout callback and the webhook may both arrive, in
 * either order. Whichever is first marks the row; the second is a no-op.
 */
export async function markPaid(orderId, paymentId, amountMinor) {
  await connectDB();
  const existing = await Supporter.findOne({ razorpayOrderId: orderId });
  if (!existing) return null;
  if (existing.status === 'paid' || existing.status === 'refunded') return existing;

  if (amountMinor !== undefined && amountMinor !== existing.amountMinor) {
    console.error(`[Supporters] Amount mismatch on ${orderId}: paid ${amountMinor}, expected ${existing.amountMinor}`);
    return existing;
  }

  const updated = await Supporter.findOneAndUpdate(
    { _id: existing._id, status: { $in: ['created', 'failed'] } },
    { status: 'paid', razorpayPaymentId: paymentId, paidAt: new Date() },
    { new: true }
  );
  return updated ?? Supporter.findById(existing._id);
}

export async function markFailed(orderId) {
  await connectDB();
  await Supporter.updateOne({ razorpayOrderId: orderId, status: 'created' }, { status: 'failed' });
}

export async function markRefunded(paymentId) {
  await connectDB();
  await Supporter.updateOne({ razorpayPaymentId: paymentId, status: 'paid' }, { status: 'refunded', refundedAt: new Date() });
}

/** Paid supporters, biggest contribution first; ties go to whoever supported first. */
export async function leaderboard(limit = LEADERBOARD_MAX_ROWS) {
  await connectDB();
  const rows = await Supporter.find({ status: 'paid' })
    .sort({ amountMinor: -1, paidAt: 1 })
    .limit(Math.min(limit, LEADERBOARD_MAX_ROWS))
    .select('name showName nameHidden amountMinor paidAt')
    .lean();

  const [totals] = await Supporter.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: null, count: { $sum: 1 }, totalMinor: { $sum: '$amountMinor' } } },
  ]);

  return {
    open: razorpayClient.isConfigured(),
    supporters: totals?.count ?? 0,
    totalAmount: toRupees(totals?.totalMinor ?? 0),
    currency: SUPPORT_CURRENCY,
    entries: rows.map((row, i) => ({
      rank: i + 1,
      // null when the supporter chose not to show their name (the page shows "A devotee").
      name: row.showName && !row.nameHidden ? row.name : null,
      amount: toRupees(row.amountMinor),
      paidAt: row.paidAt ?? null,
    })),
  };
}

/** What the thank-you card needs. No email or payment ids go back to the page. */
async function thankYou(supporter) {
  const ahead = await Supporter.countDocuments({
    status: 'paid',
    $or: [
      { amountMinor: { $gt: supporter.amountMinor } },
      { amountMinor: supporter.amountMinor, paidAt: { $lt: supporter.paidAt ?? new Date() } },
    ],
  });
  return {
    name: supporter.name,
    amount: toRupees(supporter.amountMinor),
    showName: supporter.showName,
    rank: supporter.status === 'paid' ? ahead + 1 : null,
  };
}
