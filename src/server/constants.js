/**
 * Founding Supporter limits.
 *
 * The page shows the same numbers (src/landing/config.js → SUPPORT), but these
 * are the ones that count: the browser only suggests an amount, and the server
 * decides whether it is acceptable before creating a Razorpay order.
 */
export const SUPPORT_CURRENCY = 'INR';
export const SUPPORT_MIN_RUPEES = 11;
export const SUPPORT_MAX_RUPEES = 100000;

/** Hard cap on leaderboard rows returned in one response. */
export const LEADERBOARD_MAX_ROWS = 500;
