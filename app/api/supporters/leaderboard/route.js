/** GET /api/supporters/leaderboard — public list of paid supporters. */
import { leaderboard } from '@/src/server/supporter.service';
import { ok, handleError } from '@/src/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Browsers keep it 30s; Vercel's CDN serves it for 30s and refreshes in the background.
    return ok(await leaderboard(), 'Success', {
      headers: { 'Cache-Control': 'public, max-age=30, s-maxage=30, stale-while-revalidate=60' },
    });
  } catch (error) {
    return handleError(error, 'leaderboard');
  }
}
