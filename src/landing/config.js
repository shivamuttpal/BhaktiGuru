/**
 * Integration points for the bhaktiGuru landing page.
 *
 * Everything here is either a real route in this app or an empty value that a
 * person must fill in. Nothing on the page simulates a payment or invents data;
 * supporters and the leaderboard come from the backend.
 */

// Public routes. While the app is pre-launch (src/config/launch.js) these are
// the only pages besides "/"; sign-up and app pages are not linked anywhere.
export const ROUTES = {
  privacy: '/privacy',
  terms: '/terms',
  refund: '/refund',
  disclaimer: '/disclaimer',
  cookies: '/cookies',
  dataDeletion: '/data-deletion',
};

/**
 * Backend that records supporters and serves the leaderboard. Empty = same
 * origin, i.e. the Next.js API routes in app/api/supporters/* of this project.
 */
export const API_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/$/, '');

/**
 * Founding Supporter amounts in rupees. The backend enforces the same min and
 * max (src/server/constants.js); change both together.
 * Payments go through Razorpay Checkout; keys live only on the backend.
 */
export const SUPPORT = {
  presets: [21, 51, 101, 251, 501],
  defaultAmount: 51,
  min: 11,
  max: 100000,
};

/**
 * Google Play listing. Leave empty while the app is not published: the page
 * then shows "Coming soon on Google Play" without a link.
 */
export const PLAY_STORE_URL = '';

/**
 * Contact and social accounts. Leave a value empty and its link is not shown,
 * so the footer never points at an account that does not exist.
 */
export const CONTACT_EMAIL = 'contact@bhaktiguru.in';
export const SOCIAL_LINKS = {
  instagram: '',
  youtube: '',
  x: '',
  telegram: '',
};
