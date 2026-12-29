# Alex Valdivia Music website

Read `README.md` first: it covers the content files, the video feed, the design system and going live.

## How changes go out

- Every push to `main` goes live at https://www.alexvaldiviamusic.com in about a minute. There is no separate test site, so check before pushing.
- Check with `npx astro check` and `npm run build`, then look at the page at 390 px and 1360 px wide, in English and Spanish.
- This repository is public. Never commit private details, contact information, unannounced shows or notes about people.
- Ask before changing the domain (alexvaldiviamusic.com) or anything in the Vercel account.

## Rules for the site

- Everything exists in English and Spanish. A change to one language goes into the other too.
- Use the colors and type sizes in `src/styles/tokens.css` and the parts in `src/styles/components.css`. Don't add one-off values. `/design-system` shows them all.
- Album, single and song pages share one layout: words or tracklist on the right; cover, credits, then videos on the left. Albums also have a grid of all their songs' videos.
- The menu has six links (Alex + Maya, Records, Singles, Lyrics, Live, About) and stays on one line on phones. On the homepage it scrolls to the section; elsewhere it opens the page.
- Text and buttons line up on phones and desktop. Photos are shown in black and white (one rule in components.css; the files keep their color), with no zoom and no other filters. The moving sunlight over them stays golden. Album covers and video thumbnails keep their color. The opening, Alex + Maya and Live photos fill the whole screen on every size, and both people stay in view on phones. Their titles (Alex + Maya, Live) sit across the top of the photo in the same black lettering as Alex's name on the opening one, centered at the top, clear of faces. Each full-screen photo has a chevron at the bottom that scrolls to what comes next. They are 100vh tall, not 100svh, so they still fill a phone after its browser bars tuck away. The menu stays visible while scrolling: a slim black bar, on phones only the one-line menu. These photos start right under it. The top menu and the footer menu use the same links and must land in the same place. The opening photo has moving clouds; the other two have a slow ray of sun.
- Buttons for a song open that song on each streaming service; buttons for an album open the album. Don't link the Deezer or Tidal artist pages, because another artist with the same name is mixed into them.
- Lyrics start every line with a capital. Don't guess an unclear word: ask Alex.
- Credits come from Alex. Don't invent roles or names.
- A video in the YouTube playlist "Live shows" appears under Live by itself. A song's own videos are listed by hand in that song's file, with official videos first.
