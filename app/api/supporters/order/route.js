/** POST /api/supporters/order — step 1: create a Razorpay order for the amount the visitor chose. */
import { createOrder } from '@/src/server/supporter.service';
import { createOrderSchema } from '@/src/server/validation';
import { ok, fail, handleError, readJson, rateLimited, TOO_MANY } from '@/src/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (rateLimited(req)) return TOO_MANY();
  const parsed = createOrderSchema.safeParse(await readJson(req));
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || 'Invalid details', 400, parsed.error.flatten());
  }
  try {
    return ok(await createOrder(parsed.data), 'Order created');
  } catch (error) {
    return handleError(error, 'order');
  }
}
