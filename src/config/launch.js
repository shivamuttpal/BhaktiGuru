/**
 * Pre-launch switch.
 *
 * While the Android app is "coming soon", the website shows only the landing
 * page (with Founding Supporters and the leaderboard) and the legal pages.
 * Sign-up, login and every app page redirect to "/". The page code and the
 * backend are untouched, so turning this on restores the full web app.
 *
 * To open the web app: set NEXT_PUBLIC_APP_PAGES_ENABLED=true in .env.local
 * (or in Vercel → Settings → Environment Variables) and rebuild.
 */
export const APP_PAGES_ENABLED = process.env.NEXT_PUBLIC_APP_PAGES_ENABLED === 'true';
