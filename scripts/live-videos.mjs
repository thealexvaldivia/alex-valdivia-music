/**
 * Copies the newest videos of the YouTube playlist "Live shows", with their thumbnails, into the site.
 * Runs before every build, so the page has videos to show before the live feed (api/live-videos.js) answers.
 * If YouTube can't be reached, the site keeps the videos it already has.
 */
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { get, liveShows } from './playlist.mjs';

const root = new URL('../src/', import.meta.url);

/** The largest thumbnail YouTube has for a video. Older videos only have the last one. */
async function thumbnail(id) {
  const file = new URL(`assets/videos/${id}.jpg`, root);
  if (existsSync(file)) return;
  const image = await get(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`).catch(() =>
    get(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`),
  );
  await writeFile(file, Buffer.from(await image.arrayBuffer()));
}

try {
  const videos = (await liveShows()).map(({ id, title }, position) => ({
    id,
    position,
    title,
    image: `../assets/videos/${id}.jpg`,
  }));
  await Promise.all(videos.map(({ id }) => thumbnail(id)));
  await writeFile(new URL('content/live-videos.json', root), JSON.stringify(videos, null, 2) + '\n');
  console.log(`Live shows: ${videos.length} videos`);
} catch (error) {
  console.warn(`Live shows not updated, keeping the saved videos: ${error.message}`);
}
