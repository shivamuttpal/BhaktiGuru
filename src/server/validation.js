import { z } from 'zod';
import { SUPPORT_MIN_RUPEES, SUPPORT_MAX_RUPEES } from './constants';

// Letters in any script (so Hindi names work), spaces and . ' -
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;

export const createOrderSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(60).regex(NAME_PATTERN, 'Please use letters only in your name'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email').max(120),
  amount: z
    .number({ invalid_type_error: 'Please enter an amount' })
    .int('Please enter a whole rupee amount')
    .min(SUPPORT_MIN_RUPEES, `The smallest contribution is ₹${SUPPORT_MIN_RUPEES}`)
    .max(SUPPORT_MAX_RUPEES, `The largest contribution is ₹${SUPPORT_MAX_RUPEES.toLocaleString('en-IN')}`),
  showName: z.boolean().default(false),
});

export const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().min(1).max(200),
});
