/** POST /api/supporters/verify — step 2: called by the page after Razorpay Checkout succeeds. */
import { confirmFromCheckout } from '@/src/server/supporter.service';
import { verifySchema } from '@/src/server/validation';
import { ok, fail, handleError, readJson, rateLimited, TOO_MANY } from '@/src/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (rateLimited(req)) return TOO_MANY();
  const parsed = verifySchema.safeParse(await readJson(req));
  if (!parsed.success) return fail('Invalid payment details', 400);
  try {
    const thanks = await confirmFromCheckout({
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
    });
    return ok(thanks, 'Thank you for your support');
  } catch (error) {
    return handleError(error, 'verify');
  }
}
