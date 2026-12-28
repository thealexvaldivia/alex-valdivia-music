import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const bilingual = z.object({ en: z.string(), es: z.string() });

/** Listening links. Add one only after checking it opens this exact release or song. */
const links = {
  spotify: z.url().optional(),
  apple: z.url().optional(),
  youtubeMusic: z.url().optional(),
  amazonMusic: z.url().optional(),
  tidal: z.url().optional(),
  deezer: z.url().optional(),
  pandora: z.url().optional(),
  bandcamp: z.url().optional(),
};

/** `songs` lists the songs a guest is on. Without it, the credit covers the whole release. */
const credit = z.object({
  name: z.string(),
  role: bilingual.optional(),
  songs: z.array(reference('songs')).optional(),
});

const releases = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/releases' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      year: z.number(),
      /** Full release date, once confirmed. */
      date: z.coerce.date().optional(),
      type: z.enum(['album', 'single', 'project', 'guest']),
      credit: z.string().default('Alex Valdivia'),
      cover: image().optional(),
      coverCredit: z.string().optional(),
      note: bilingual.optional(),
      ...links,
      tags: z.array(z.string()).default([]),
      tracks: z
        .array(
          z.object({
            title: z.string(),
            feat: z.string().optional(),
            length: z.string(),
            /** The song's own page. Two recordings of one song share it. */
            song: reference('songs'),
            /** The same services as above, opening this song. */
            links: z.object(links).default({}),
            /** Who played on this song, where it is known song by song. Used instead of the release's credits. */
            credits: z.array(credit).optional(),
          }),
        )
        .default([]),
      recordedAt: z.string().optional(),
      credits: z.array(credit).default([]),
      /** Shown first under "More music"; the nearest releases in time fill the rest. */
      related: z.array(reference('releases')).default([]),
    }),
});

const songs = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/songs' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    language: z.enum(['en', 'es']),
    instrumental: z.boolean().default(false),
    writers: z.array(z.string()).default([]),
    /** Stanzas, each a list of lines. Empty until the words are found. */
    lyrics: z.array(z.array(z.string())).default([]),
    /** Videos of this song on YouTube: the id from the address, the thumbnail, and where or how it was filmed. The main one first. */
    videos: z.array(z.object({ id: z.string(), image: image(), caption: bilingual })).default([]),
  }),
});

const shows = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/shows' }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    who: z.string(),
    place: z.string(),
    venue: z.string().optional(),
    tickets: z.url().optional(),
  }),
});

/** The newest videos of the YouTube playlist "Live shows". Written by scripts/live-videos.mjs, not by hand. */
const liveVideos = defineCollection({
  loader: file('src/content/live-videos.json'),
  schema: ({ image }) => z.object({ position: z.number(), title: z.string(), image: image() }),
});

export const collections = { releases, songs, shows, liveVideos };
