import mongoose, { Schema } from 'mongoose';

/**
 * One Founding Supporter contribution.
 *
 * A row is created as `created` when the visitor presses "Contribute", before
 * any money moves. It becomes `paid` only after a Razorpay signature has been
 * verified (checkout callback or webhook), so the leaderboard never shows an
 * unpaid or forged entry.
 *
 * Same collection and fields as the original Express backend, so both can
 * point at the same database.
 */
const supporterSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    /** The supporter agreed to show their name on the public leaderboard. */
    showName: { type: Boolean, default: false },
    /** Set by the team to hide an inappropriate name; the row still counts, shown as anonymous. */
    nameHidden: { type: Boolean, default: false },
    amountMinor: { type: Number, required: true, min: 1 }, // paise
    currency: { type: String, required: true, default: 'INR' },
    status: { type: String, enum: ['created', 'paid', 'failed', 'refunded'], default: 'created', index: true },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    paidAt: { type: Date, default: null },
    refundedAt: { type: Date, default: null },
    /** When free beta access was granted to this email (filled in when the app launches). */
    betaGrantedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Leaderboard query: paid rows, biggest first, earliest first on a tie.
supporterSchema.index({ status: 1, amountMinor: -1, paidAt: 1 });
supporterSchema.index({ email: 1 });

// Reuse the compiled model across hot reloads / warm invocations.
export const Supporter = mongoose.models.Supporter || mongoose.model('Supporter', supporterSchema);
