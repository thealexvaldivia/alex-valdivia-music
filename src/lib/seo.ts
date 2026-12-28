/** What search engines and link previews read. Nothing here is visible on the pages. */
import { getImage } from 'astro:assets';
import { getCollection } from 'astro:content';
import { copy, href, links, type Lang } from './i18n';
import { getRecordings, isSingle, type Recording, type Release } from './recordings';

export const SITE = 'https://www.alexvaldiviamusic.com';
const url = (lang: Lang, path: string) => new URL(href(lang, path), SITE).href;
const ALEX = { '@type': 'Person', '@id': `${SITE}/#alex`, name: 'Alex Valdivia', url: `${SITE}/` };

/** The credit as an artist. Alex alone is always the same person; any other credit is a group. */
const artist = (credit: string) => (credit === 'Alex Valdivia' ? ALEX : { '@type': 'MusicGroup', name: credit });
const services = (list: Record<string, unknown>) =>
  ['spotify', 'apple', 'youtubeMusic', 'amazonMusic', 'tidal', 'deezer', 'pandora', 'bandcamp'].flatMap((key) => list[key] ?? []);
/** "4:32" as "PT4M32S" */
const duration = (length: string) => {
  const parts = length.split(':').map(Number);
  const [h, m, s] = [0, 0, ...parts].slice(-3);
  return `PT${h ? `${h}H` : ''}${m}M${s}S`;
};
const day = (date: Date) => date.toISOString().slice(0, 10);

/** The picture shown when a link is shared: a wide photo or a square cover. */
export async function shareImage(src: ImageMetadata, alt: string) {
  const square = src.width === src.height;
  const width = square ? Math.min(1000, src.width) : 1200;
  const height = square ? width : 630;
  const image = await getImage({ src, width, height, fit: 'cover', format: 'jpg', quality: 80 });
  return { src: new URL(image.src, SITE).href, width, height, alt, square };
}

/** The homepage: the site, Alex, and the coming shows. */
export async function homeData(lang: Lang, image: string) {
  const shows = (await getCollection('shows')).filter(({ data }) => data.date.getTime() > Date.now() - 864e5);
  return [
    { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Alex Valdivia Music', alternateName: 'Alex Valdivia', url: `${SITE}/`, inLanguage: ['en', 'es'] },
    {
      ...ALEX,
      jobTitle: lang === 'es' ? 'Cantautor' : 'Songwriter',
      description: copy[lang].description,
      image,
      birthPlace: { '@type': 'Place', name: 'Sancti Spíritus, Cuba' },
      homeLocation: { '@type': 'Place', name: 'San Francisco Bay Area' },
      knowsLanguage: ['es', 'en'],
      sameAs: [links.spotify, links.apple, links.bandcamp, links.instagram, links.youtube],
    },
    ...shows.map(({ data }) => ({
      '@type': 'MusicEvent',
      name: `${data.title}: ${data.who}`,
      startDate: day(data.date),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: { '@type': 'Place', name: data.venue ?? data.place, address: data.place },
      performer: { '@type': 'MusicGroup', name: data.who },
      image,
      url: url(lang, '/#live'),
      ...(data.tickets && { offers: { '@type': 'Offer', url: data.tickets } }),
    })),
  ];
}

export function releaseData(lang: Lang, { id, data }: Release, image: string) {
  return {
    '@type': 'MusicAlbum',
    '@id': url('en', `/music/${id}`),
    name: data.title,
    url: url(lang, `/music/${id}`),
    image,
    byArtist: artist(data.credit),
    datePublished: data.date ? day(data.date) : String(data.year),
    albumReleaseType: `https://schema.org/${data.tracks.length === 1 ? 'SingleRelease' : 'AlbumRelease'}`,
    ...(data.note && { description: data.note[lang] }),
    numTracks: data.tracks.length,
    track: {
      '@type': 'ItemList',
      numberOfItems: data.tracks.length,
      itemListElement: data.tracks.map((track, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'MusicRecording', name: track.title, duration: duration(track.length), url: url(lang, `/lyrics/${track.song.id}`) },
      })),
    },
    sameAs: services(data),
  };
}

export function songData(lang: Lang, { release, track }: Recording, song: { id: string; data: { title: string; language: string } }, listen: Recording['track']['links'], image: string) {
  return {
    '@type': 'MusicRecording',
    name: song.data.title,
    url: url(lang, `/lyrics/${song.id}`),
    image,
    byArtist: artist(release.data.credit),
    duration: duration(track.length),
    datePublished: release.data.date ? day(release.data.date) : String(release.data.year),
    inAlbum: { '@type': 'MusicAlbum', '@id': url('en', `/music/${release.id}`), name: release.data.title },
    recordingOf: { '@type': 'MusicComposition', name: song.data.title, inLanguage: song.data.language },
    sameAs: services(listen),
  };
}

/** The search title and description of a song page. */
export function songText(lang: Lang, { release }: Recording, { title, lyrics }: { title: string; lyrics: string[][] }) {
  const { credit, year } = release.data;
  const from = isSingle(release)
    ? { en: `released as a single in ${year}`, es: `sencillo de ${year}` }[lang]
    : { en: `from ${release.data.title} (${year})`, es: `de ${release.data.title} (${year})` }[lang];
  if (!lyrics.length) {
    return { title, description: { en: `“${title}” by ${credit}, ${from}. Listen, and see who played on it.`, es: `«${title}», ${credit}, ${from}. Escúchala y mira quién toca en ella.` }[lang] };
  }
  return {
    title: { en: `${title} lyrics`, es: `Letra de ${title}` }[lang],
    description: { en: `Lyrics to “${title}” by ${credit}, ${from}. Read the words, listen, and see the credits.`, es: `Letra de «${title}», ${credit}, ${from}. Lee la letra, escucha la canción y mira los créditos.` }[lang],
  };
}

/** Every page search engines should list. Another recording of a song points to the song's own page, so it is left out. */
export async function sitePaths() {
  const releases = (await getCollection('releases')).map(({ id }) => `/music/${id}`).sort();
  const songs = [...(await getRecordings()).keys()].map((id) => `/lyrics/${id}`).sort();
  return ['/', '/alex-maya', '/music', '/lyrics', ...releases, ...songs].map((path) => ({ en: url('en', path), es: url('es', path) }));
}
