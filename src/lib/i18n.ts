export type Lang = 'en' | 'es';

/** English lives at the root, Spanish under /es. */
export const langPaths = () => [
  { params: { lang: undefined }, props: { lang: 'en' as Lang } },
  { params: { lang: 'es' }, props: { lang: 'es' as Lang } },
];

export const href = (lang: Lang, path = '/') => (lang === 'es' ? `/es${path}` : path);

export const links = {
  duoVideo: 'https://www.youtube.com/watch?v=LetKVmdNteA',
  liveShows: 'https://www.youtube.com/playlist?list=PLq1Or-RolXXd_xnReBXgMMSCgzJLM_4OR',
  releaseShow:
    'https://www.rwcpulse.com/ae/features/2026/03/05/unique-album-release-show-takes-special-measures/',
  exhibition: 'https://www.rwccfc.org/exhibitions/growing-in-the-silence-2026',
  spotify: 'https://open.spotify.com/artist/50s8tiJA5mOwMB1tlD4R5Q',
  apple: 'https://music.apple.com/us/artist/alex-valdivia/990352352',
  bandcamp: 'https://alexvaldivia.bandcamp.com/',
  instagram: 'https://www.instagram.com/alexvaldiviamusic/',
  youtube: 'https://www.youtube.com/channel/UCuhd-eXgZaFXQuUmDh3kNhw',
  email: 'alexvaldiviamusic@gmail.com',
};

const en = {
  skip: 'Skip to content',
  menu: 'Main',
  nav: { duo: 'Alex + Maya', records: 'Records', singles: 'Singles', lyrics: 'Lyrics', live: 'Live', about: 'About' },
  siteTitle: 'Alex Valdivia | Songwriter, San Francisco Bay Area',
  description:
    'Alex Valdivia is a Cuban-born songwriter in the San Francisco Bay Area, writing in English and Spanish.',
  listen: 'Listen',
  listenAlbum: 'Listen to the album',
  readLyrics: 'Read the lyrics',
  medida:
    'The stars don’t care. I do. A song in Spanish about wanting more from life, and wanting a hand in making it.',
  listenSingle: 'Listen to the single',
  duoText:
    'I play guitar and sing. Maya plays piano, sings, and finds harmonies I wouldn’t have heard on my own. Sometimes it’s just the two of us; on Measure the Silence, those two voices sit at the center of a full band.',
  watch: 'Watch us live',
  watchVideo: 'Watch on YouTube',
  duoMore: 'More about the duo',
  together: 'Recorded together',
  records: 'The records',
  singles: 'The singles',
  recordsText:
    'Home recordings and full-band records. Songs in English and Spanish. Pick a cover and start anywhere.',
  allRecords: 'All albums, singles & projects',
  wordsText:
    'For reading the songs without the sound. Start with “Tether,” the last song on Measure the Silence.',
  readTether: 'Read “Tether”',
  browseLyrics: 'Browse all the lyrics',
  live: 'Live',
  liveText:
    'Sometimes it’s guitar and voice. Sometimes it’s piano, harmonies, and the whole band. Follow on Instagram for new dates.',
  venueSoon: 'Venue and time to be announced.',
  tickets: 'Tickets',
  follow: 'Follow for show announcements',
  liveVideos: 'Watch the shows',
  allLive: 'All live shows on YouTube',
  show: 'Measure the Silence release show',
  showPlace: 'Little Green, March 13, 2026. Read the story in Redwood City Pulse',
  aboutTitle: 'From Sancti Spíritus to the Bay.',
  aboutText:
    'I was born in Sancti Spíritus, Cuba, and live in the San Francisco Bay Area. I write in English and Spanish. Cuban trova and folk are at the root of what I do, though the sound changes from record to record. The attention to the words doesn’t.',
  booking: 'Booking & contact',
  spotlight: 'Growing in the Silence',
  spotlightText:
    'Measure the Silence inspired Stacey Ardelean and Fuse Theatre’s mask exhibition at the Center for Creativity in Redwood City. We performed at the opening in September 2026.',
  spotlightLink: 'See the exhibition',
  performance: 'At the Center for Creativity',
  duoBooking: 'To book the duo, write to',
  tracklist: 'Tracklist',
  song: 'The song',
  videos: 'Videos',
  moreMusic: 'More music',
  tracksHint: 'Choose a song to hear it or read its lyrics.',
  noLyrics: 'The words to this one aren’t here yet.',
  instrumental: 'This one is instrumental.',
  credits: 'Credits',
  on: 'on',
  released: 'Released',
  recordedAt: 'Recorded at',
  track: 'Track',
  single: 'Single',
  alsoOn: 'Other recordings',
  lyrics: 'Lyrics',
  lyricsText: 'The words to the songs, album by album, newest first.',
  back: 'Back',
  scrollDown: 'Scroll down',
  backLyrics: 'All lyrics',
  backMusic: 'All music',
  written: 'Written by',
  discography: 'Music',
  discographyText: 'Every release, newest first. Pick one to see its songs and where to hear it.',
  types: { album: 'Albums', single: 'Singles', project: 'Early releases & projects', guest: 'Guest appearances' },
  photoCourtesy: 'Photo courtesy of Alex Valdivia',
  altDuo: 'Alex Valdivia with an acoustic guitar beside Maya Valdivia',
  altDuoLive: 'Maya at the keyboard and Alex on guitar, performing outdoors',
  altSolo: 'Alex Valdivia singing at a microphone with an acoustic guitar',
  cover: 'cover',
  coverDesign: 'Cover design',
};

const es: typeof en = {
  skip: 'Saltar al contenido',
  menu: 'Principal',
  nav: { duo: 'Alex + Maya', records: 'Discos', singles: 'Sencillos', lyrics: 'Letras', live: 'En vivo', about: 'Sobre mí' },
  siteTitle: 'Alex Valdivia | Cantautor cubano, Área de la Bahía',
  description:
    'Alex Valdivia es un cantautor cubano del Área de la Bahía de San Francisco que escribe en inglés y en español.',
  listen: 'Escuchar',
  listenAlbum: 'Escuchar el álbum',
  readLyrics: 'Leer las letras',
  medida:
    'A los astros no les importa. A mí sí. Una canción sobre querer más de la vida y saberme su autor.',
  listenSingle: 'Escuchar el sencillo',
  duoText:
    'Yo toco la guitarra y canto. Maya toca el piano, canta y encuentra armonías que a mí no se me habrían ocurrido. A veces tocamos solo los dos; en Measure the Silence, esas dos voces son el centro de una banda entera.',
  watch: 'Vernos en vivo',
  watchVideo: 'Ver en YouTube',
  duoMore: 'Más sobre el dúo',
  together: 'Grabado juntos',
  records: 'Los discos',
  singles: 'Los sencillos',
  recordsText:
    'Canciones íntimas y discos con toda la banda. En inglés y en español. Elige una portada y empieza por ahí.',
  allRecords: 'Ver todos los discos, sencillos y proyectos',
  wordsText:
    'Para leer las canciones sin el sonido. Empieza por «Tether», la última canción de Measure the Silence.',
  readTether: 'Leer «Tether»',
  browseLyrics: 'Ver todas las letras',
  live: 'En vivo',
  liveText:
    'A veces guitarra y voz. A veces piano, armonías y toda la banda. Para fechas nuevas, sígueme en Instagram.',
  venueSoon: 'Lugar y hora por anunciar.',
  tickets: 'Entradas',
  follow: 'Seguir para nuevas fechas',
  liveVideos: 'Ver los conciertos',
  allLive: 'Todos los conciertos en YouTube',
  show: 'Presentación de Measure the Silence',
  showPlace: 'Little Green, 13 de marzo de 2026. Leer la nota en Redwood City Pulse',
  aboutTitle: 'De Sancti Spíritus a la Bahía.',
  aboutText:
    'Nací en Sancti Spíritus, Cuba, y vivo en el Área de la Bahía de San Francisco. Escribo en inglés y en español. La trova cubana y el folk están en la raíz de lo que hago, aunque el sonido cambia de un disco a otro. Lo que no cambia es la atención a las palabras.',
  booking: 'Contacto y conciertos',
  spotlight: 'Growing in the Silence',
  spotlightText:
    'Measure the Silence inspiró la exposición de máscaras de Stacey Ardelean y Fuse Theatre en el Center for Creativity de Redwood City. Tocamos en la inauguración, en septiembre de 2026.',
  spotlightLink: 'Ver la exposición',
  performance: 'En el Center for Creativity',
  duoBooking: 'Para contratar al dúo, escribe a',
  tracklist: 'Canciones',
  song: 'La canción',
  videos: 'Videos',
  moreMusic: 'Más música',
  tracksHint: 'Elige una canción para escucharla o leer la letra.',
  noLyrics: 'La letra de esta canción todavía no está aquí.',
  instrumental: 'Esta pieza es instrumental.',
  credits: 'Créditos',
  on: 'en',
  released: 'Publicado el',
  recordedAt: 'Grabado en',
  track: 'Canción',
  single: 'Sencillo',
  alsoOn: 'Otras grabaciones',
  lyrics: 'Letras',
  lyricsText: 'Las letras de las canciones, disco por disco, de lo más nuevo a lo más antiguo.',
  back: 'Volver',
  scrollDown: 'Bajar',
  backLyrics: 'Todas las letras',
  backMusic: 'Toda la música',
  written: 'Escrita por',
  discography: 'Música',
  discographyText: 'Todo lo publicado, de lo más nuevo a lo más antiguo. Elige uno para ver sus canciones y dónde escucharlo.',
  types: { album: 'Álbumes', single: 'Sencillos', project: 'Primeros discos y proyectos', guest: 'Colaboraciones' },
  photoCourtesy: 'Foto cortesía de Alex Valdivia',
  altDuo: 'Alex Valdivia con una guitarra acústica junto a Maya Valdivia',
  altDuoLive: 'Maya al teclado y Alex con la guitarra, tocando al aire libre',
  altSolo: 'Alex Valdivia canta frente a un micrófono con una guitarra acústica',
  cover: 'portada',
  coverDesign: 'Diseño de portada',
};

export const copy = { en, es };

export const formatDate = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
