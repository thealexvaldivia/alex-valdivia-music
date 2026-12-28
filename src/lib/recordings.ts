import { getCollection, type CollectionEntry } from 'astro:content';

export type Release = CollectionEntry<'releases'>;
export interface Recording {
  release: Release;
  number: number;
  track: Release['data']['tracks'][number];
}

const RANK = { album: 0, project: 1, single: 2, guest: 3 };
export const time = ({ data }: Release) => (data.date ?? new Date(Date.UTC(data.year, 0))).getTime();

/** Bandcamp-only recordings give way to ones on the other services. */
const narrow = ({ track }: Recording) => Number(Object.keys(track.links).length < 2);

/** Every recording of every song, by song id. Albums come first, then the widely available, then the newest. */
export async function getRecordings() {
  const bySong = new Map<string, Recording[]>();
  for (const release of await getCollection('releases')) {
    release.data.tracks.forEach((track, i) => {
      const list = bySong.get(track.song.id) ?? [];
      bySong.set(track.song.id, [...list, { release, number: i + 1, track }]);
    });
  }
  for (const list of bySong.values()) {
    list.sort((a, b) => RANK[a.release.data.type] - RANK[b.release.data.type] || narrow(a) - narrow(b) || time(b.release) - time(a.release));
  }
  return bySong;
}

/** A song's page opens on its first recording; every other recording has a page of its own under it. */
export const songPath = (list: Recording[], release: Release) => {
  const { track } = list[0];
  return `/lyrics/${track.song.id}` + (list[0].release.id === release.id ? '' : `/${release.id}`);
};

const seconds = (length: string) => length.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
export const isSingle = ({ data }: Release) => data.tracks.length === 1;

/** One link per service. An album track and its own single are the same recording, so each fills the other's gaps. */
export function songLinks(list: Recording[], current: Recording) {
  const same = list.filter(
    (r) =>
      isSingle(r.release) !== isSingle(current.release) &&
      Math.abs(seconds(r.track.length) - seconds(current.track.length)) <= 2,
  );
  return Object.assign({}, ...same.map((r) => r.track.links), current.track.links) as Recording['track']['links'];
}
