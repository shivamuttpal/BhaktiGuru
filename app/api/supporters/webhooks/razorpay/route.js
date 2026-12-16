/**
 * POST /api/supporters/webhooks/razorpay
 *
 * Backup path for when the visitor closes the tab before the page calls
 * /verify. In the Razorpay Dashboard → Webhooks, subscribe to:
 *   payment.captured, payment.failed, refund.processed
 */
import { NextResponse } from 'next/server';
import { razorpayClient } from '@/src/server/razorpay';
import { markPaid, markFailed, markRefunded } from '@/src/server/supporter.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  // Razorpay signs the exact raw bytes, so read text before parsing JSON.
  const raw = await req.text();
  const signature = req.headers.get('x-razorpay-signature');
  if (!raw || !signature || !razorpayClient.verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  const payment = event?.payload?.payment?.entity;
  try {
    switch (event?.event) {
      case 'payment.captured':
        if (payment?.order_id) await markPaid(payment.order_id, payment.id, payment.amount);
        break;
      case 'payment.failed':
        if (payment?.order_id) await markFailed(payment.order_id);
        break;
      case 'refund.processed':
        // Only a full refund removes someone from the leaderboard.
        if (payment?.id && payment.amount_refunded >= payment.amount) await markRefunded(payment.id);
        break;
      default:
        break;
    }
  } catch (error) {
    // Acknowledge anyway: a bug here would fail identically on every retry.
    console.error(`[Supporters Webhook] ${event?.event} failed:`, error);
  }
  return NextResponse.json({ received: true });
}
