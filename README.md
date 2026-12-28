# Alex Valdivia Music

Static bilingual site built with [Astro](https://astro.build). English lives at `/`, Spanish at `/es`.

```sh
npm install
npm run dev      # local site at localhost:4321
npm run check    # types and content
npm run build    # writes dist/
```

## Editing content

- `src/content/releases/*.json`: one file per release, each with its own page at `/music/{file-name}`. Listening links are the fields `spotify`, `apple`, `youtubeMusic`, `amazonMusic`, `tidal`, `deezer`, `pandora` and `bandcamp`. Tracklists are `tracks` (title, length, optional `feat`, the `song` it is, and `links` that open that song on each service), and `related` picks the first covers under "More music". Add a listening link only after opening it: another artist called Alex Valdivia is mixed into some services.
- `src/content/songs/*.json`: one file per song, each with its own page at `/lyrics/{file-name}`. A song released more than once opens on its album version, with one button per service; each other recording has the same page at `/lyrics/{song}/{release}`, with its own links. With `lyrics` empty the page says the words are not here yet. On a release, `credits` covers everything on it; a guest with `songs` appears only on those songs' pages. A track may carry its own `credits`. `videos` lists the song's YouTube videos, the main one first: the id from the address, a thumbnail in `src/assets/videos/`, and a caption.
- `src/content/shows/*.json`: one file per date. Past dates disappear at the next build.
- `src/lib/i18n.ts`: every line of page copy, in both languages.
- `src/assets/`: covers and photos. Resized versions are made at build time.

## Live shows feed

"Watch the shows" on the homepage follows the YouTube playlist "Live shows". `api/live-videos.js` is a small server function
(Vercel runs it as is) that reads the playlist; the page asks it on every visit, and it checks YouTube again every ten minutes.
`npm run build` also saves the current videos, so the page is never empty. A new upload shows up once it is in the playlist.

## Going live

Vercel builds and deploys every push to `main` at https://www.alexvaldiviamusic.com (the address without `www` forwards there).
The domain is registered at GoDaddy, with an A record for `@` and a CNAME for `www` that point to Vercel. If the domain is
ever removed from the Vercel project, pages ask search engines to stay away again from the next deploy.

## Search and sharing

`src/lib/seo.ts` writes what search engines and link previews read: each song page's title and description, the facts about
Alex, records, songs and shows, and the picture shown with a shared link. `/sitemap.xml` lists every page by itself, and
`public/robots.txt` points to it. New songs, records and shows need nothing extra.

## Design system

See every part at `/design-system` (not linked or indexed).

- `src/styles/tokens.css`: colors, type sizes, spacing. Change them only here.
- `src/styles/components.css`: layout, buttons, rows, covers, photographs. Everything aligns to the left edge of its column.
- `src/components/`: the building blocks, such as `Button`, `Photo`, `Listen`, `Credits`, `CoverLink` and `Video`.
- `src/lib/air.ts`: the clouds, mist and sunlight, one scene per photograph. `src/assets/masks/` marks where the people are.

## Rights

The music, lyrics, photographs and artwork in this repository belong to their owners. All rights reserved.
