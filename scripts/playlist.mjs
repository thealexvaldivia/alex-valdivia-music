/** The newest videos of the YouTube playlist "Live shows". Used by the build and by the live feed in api/. */
const PLAYLIST = 'PLq1Or-RolXXd_xnReBXgMMSCgzJLM_4OR';
const COUNT = 8;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => ENTITIES[name]);

export const get = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
};

export async function liveShows() {
  /* YouTube keeps old copies of a feed's address for a while. The time in the address asks for a fresh one. */
  const url = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}&t=${Date.now()}`;
  const feed = await (await get(url)).text();
  const videos = [...feed.matchAll(/<yt:videoId>([\w-]+)<\/yt:videoId>[\s\S]*?<title>(.*?)<\/title>/g)]
    .slice(0, COUNT)
    .map(([, id, title]) => ({ id, title: decode(title) }));
  if (videos.length === 0) throw new Error('the playlist feed is empty');
  return videos;
}
