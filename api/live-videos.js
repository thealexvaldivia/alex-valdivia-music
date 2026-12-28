/**
 * The live feed behind "Watch the shows". Browsers may not read YouTube's feed directly, so the host reads it for them.
 * Each answer is kept for ten minutes, then fetched again.
 */
import { liveShows } from '../scripts/playlist.mjs';

export async function GET() {
  try {
    return Response.json(await liveShows(), {
      headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' },
    });
  } catch {
    return Response.json({ error: 'YouTube could not be reached' }, { status: 502 });
  }
}
