import type {
  FrameLayout,
  FramePlayerWidget,
  FrameQuoteBadge,
  FrameSticker,
  FrameTemplate,
  FrameTexture,
} from '../types/booth';

interface DecorationPreset {
  texture: FrameTexture;
  headerTitle?: string;
  quoteBadge?: FrameQuoteBadge;
  lyricPills?: FrameQuoteBadge[];
  playerWidget?: FramePlayerWidget;
  stickers: FrameSticker[];
}

/**
 * Distributes 5-6 crisp, proportional Life4Cuts-style stickers rhythmically along
 * slot borders & dividers (alternating left/right edges like real Korean photostrips)
 * so every slot feels framed by artwork without ever covering faces.
 */
function buildRhythmicStickers(
  layout: FrameLayout,
  items: [string, string, string, string?],
  opts?: { peekingTop?: boolean; keepBottomClear?: boolean }
): FrameSticker[] {
  const [a, b, c, d] = items;
  const s4 = d ?? a;
  const peek = Boolean(opts?.peekingTop);
  const clearBottom = Boolean(opts?.keepBottomClear);

  if (layout === 'strip-4') {
    const list: FrameSticker[] = [
      { src: a, x: 0.13, y: peek ? 0.045 : 0.055, w: 0.19, rotate: peek ? 0 : -10, shadow: true },
      { src: b, x: 0.87, y: 0.248, w: 0.18, rotate: 9, shadow: true },
      { src: c, x: 0.13, y: 0.472, w: 0.18, rotate: -8, shadow: true },
      { src: s4, x: 0.87, y: 0.695, w: 0.19, rotate: 7, shadow: true },
    ];
    if (!clearBottom) {
      list.push(
        { src: b, x: 0.15, y: 0.905, w: 0.17, rotate: -6, shadow: true },
        { src: a, x: 0.84, y: 0.905, w: 0.19, rotate: 8, shadow: true }
      );
    }
    return list;
  }

  if (layout === 'strip-3') {
    const list: FrameSticker[] = [
      { src: a, x: 0.14, y: peek ? 0.052 : 0.06, w: 0.20, rotate: peek ? 0 : -9, shadow: true },
      { src: b, x: 0.86, y: 0.322, w: 0.19, rotate: 10, shadow: true },
      { src: c, x: 0.14, y: 0.612, w: 0.19, rotate: -8, shadow: true },
      { src: s4, x: 0.86, y: 0.88, w: 0.19, rotate: 6, shadow: true },
    ];
    if (!clearBottom) {
      list.push({ src: b, x: 0.15, y: 0.895, w: 0.17, rotate: -7, shadow: true });
    }
    return list;
  }

  if (layout === 'strip-2') {
    const list: FrameSticker[] = [
      { src: a, x: 0.14, y: peek ? 0.06 : 0.072, w: 0.20, rotate: peek ? 0 : -8, shadow: true },
      { src: b, x: 0.86, y: 0.46, w: 0.19, rotate: 9, shadow: true },
      { src: c, x: 0.14, y: 0.465, w: 0.17, rotate: -10, shadow: true },
    ];
    if (!clearBottom) {
      list.push({ src: s4, x: 0.85, y: 0.865, w: 0.20, rotate: 6, shadow: true });
    }
    return list;
  }

  // Wide grid layouts: grid-2x2, grid-5, grid-6
  const list: FrameSticker[] = [
    { src: a, x: 0.10, y: peek ? 0.052 : 0.065, w: 0.15, rotate: peek ? 0 : -8, shadow: true },
    { src: b, x: 0.90, y: 0.07, w: 0.14, rotate: 9, shadow: true },
    { src: c, x: 0.50, y: layout === 'grid-6' ? 0.315 : 0.445, w: 0.13, rotate: -7, shadow: true },
    { src: s4, x: 0.90, y: layout === 'grid-6' ? 0.60 : 0.835, w: 0.15, rotate: 7, shadow: true },
  ];
  if (!clearBottom) {
    list.push({ src: b, x: 0.10, y: 0.855, w: 0.14, rotate: -8, shadow: true });
  }
  return list;
}

const FRAME_DECORATIONS: Record<string, (layout: FrameLayout) => DecorationPreset> = {
  // =========================================================================
  // MUSIC / BAND (Wave to Earth Real Album Art + Lyric & Music Player Strips)
  // =========================================================================
  'w2e-seasons-cassette': (l) => ({
    texture: 'coastal',
    headerTitle: 'wave to earth',
    playerWidget: {
      title: 'seasons',
      artist: 'wave to earth',
      coverUrl: '/real-art/album-w2e-summer.jpg',
      progress: 0.58,
      theme: 'blue',
    },
    lyricPills: [
      { text: 'I fondly hold your hands', x: 0.66, y: 0.248, bg: '#DCEBFF', color: '#133262', rotate: -1.5 },
      { text: 'how could my day be bad?', x: 0.35, y: 0.471, bg: '#FFFFFF', color: '#133262', rotate: 1.5 },
      { text: "when I'm with you", x: 0.66, y: 0.695, bg: '#DCEBFF', color: '#133262', rotate: -1 },
    ],
    stickers: [
      { src: '/stickers/w2e-wave.png', x: 0.13, y: 0.055, w: 0.20, rotate: -8, shadow: true },
      { src: '/stickers/w2e-daisies.png', x: 0.14, y: 0.248, w: 0.17, rotate: -12, shadow: true },
      { src: '/stickers/w2e-cassette.png', x: 0.84, y: 0.471, w: 0.23, rotate: 7, shadow: true },
      { src: '/stickers/w2e-headphones.png', x: 0.14, y: 0.695, w: 0.17, rotate: -9, shadow: true },
    ].map((s) => (l.startsWith('grid') ? { ...s, w: s.w * 0.78 } : s)),
  }),
  'w2e-bad-tape': () => ({
    texture: 'coastal',
    headerTitle: 'wave to earth',
    playerWidget: {
      title: 'bad',
      artist: 'wave to earth',
      coverUrl: '/real-art/album-w2e-flaws.jpg',
      progress: 0.44,
      theme: 'light',
    },
    lyricPills: [
      { text: 'how could my day be bad?', x: 0.50, y: 0.445, bg: '#EAF3FF', color: '#102C5C', rotate: -1.5 },
    ],
    stickers: [
      { src: '/stickers/w2e-cassette.png', x: 0.11, y: 0.065, w: 0.17, rotate: -8, shadow: true },
      { src: '/stickers/w2e-wave.png', x: 0.90, y: 0.07, w: 0.15, rotate: 8, shadow: true },
      { src: '/stickers/w2e-daisies.png', x: 0.09, y: 0.445, w: 0.13, rotate: -10, shadow: true },
      { src: '/stickers/w2e-headphones.png', x: 0.90, y: 0.445, w: 0.14, rotate: 9, shadow: true },
    ],
  }),
  'w2e-flaws-all': () => ({
    texture: 'coastal',
    headerTitle: '0.1 flaws and all.',
    playerWidget: {
      title: 'love.',
      artist: 'wave to earth',
      coverUrl: '/real-art/album-w2e-flaws.jpg',
      progress: 0.68,
      theme: 'blue',
    },
    lyricPills: [
      { text: 'between people and love', x: 0.66, y: 0.322, bg: '#FFFFFF', color: '#16376B', rotate: -1.5 },
      { text: 'love.', x: 0.30, y: 0.612, bg: '#DCEBFF', color: '#16376B', rotate: 2 },
    ],
    stickers: [
      { src: '/stickers/w2e-daisies.png', x: 0.14, y: 0.055, w: 0.19, rotate: -10, shadow: true },
      { src: '/stickers/w2e-wave.png', x: 0.14, y: 0.322, w: 0.19, rotate: -6, shadow: true },
      { src: '/stickers/w2e-cassette.png', x: 0.83, y: 0.612, w: 0.23, rotate: 6, shadow: true },
    ],
  }),
  'music-am-arctic': (l) => ({
    texture: 'grunge',
    headerTitle: 'ARCTIC MONKEYS • AM',
    playerWidget: {
      title: 'Do I Wanna Know?',
      artist: 'Arctic Monkeys',
      coverUrl: '/real-art/album-arctic-am.jpg',
      progress: 0.52,
      theme: 'dark',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/music-vinyl.png', '/stickers/music-guitar.png', '/stickers/music-mic.png', '/stickers/music-cd.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-1975-box': (l) => ({
    texture: 'paper',
    headerTitle: 'THE 1975',
    playerWidget: {
      title: 'About You',
      artist: 'The 1975',
      coverUrl: '/real-art/album-1975.jpg',
      progress: 0.64,
      theme: 'light',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/music-cd.png', '/stickers/music-mic.png', '/stickers/w2e-headphones.png', '/stickers/music-vinyl.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-radiohead-ok': (l) => ({
    texture: 'halftone',
    headerTitle: 'OK COMPUTER',
    playerWidget: {
      title: 'No Surprises',
      artist: 'Radiohead',
      coverUrl: '/real-art/album-radiohead.jpg',
      progress: 0.38,
      theme: 'blue',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/music-cd.png', '/stickers/w2e-cassette.png', '/stickers/w2e-headphones.png', '/stickers/music-vinyl.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-coldplay-moon': (l) => ({
    texture: 'sparkle',
    headerTitle: 'MOON MUSIC',
    playerWidget: {
      title: 'Sparks',
      artist: 'Coldplay',
      coverUrl: '/real-art/album-coldplay.jpg',
      progress: 0.71,
      theme: 'dark',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/art-vangogh.png', '/stickers/music-vinyl.png', '/stickers/y2k-stars.png', '/stickers/music-cd.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-niki-buzz': (l) => ({
    texture: 'film',
    headerTitle: 'NIKI • BUZZ',
    playerWidget: {
      title: 'Backburner',
      artist: 'NIKI',
      coverUrl: '/real-art/album-niki.jpg',
      progress: 0.49,
      theme: 'dark',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/music-vinyl.png', '/stickers/music-mic.png', '/stickers/music-guitar.png', '/stickers/music-cd.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-lany-malibu': (l) => ({
    texture: 'coastal',
    headerTitle: 'MALIBU NIGHTS',
    playerWidget: {
      title: 'Malibu Nights',
      artist: 'LANY',
      coverUrl: '/real-art/album-lany.jpg',
      progress: 0.56,
      theme: 'blue',
    },
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/w2e-wave.png', '/stickers/music-cd.png', '/stickers/w2e-headphones.png', '/stickers/y2k-stars.png'],
      { keepBottomClear: true }
    ),
  }),
  'music-vinyl-session': (l) => ({
    texture: 'paper',
    headerTitle: 'SIDE A • 33 RPM',
    stickers: buildRhythmicStickers(l, [
      '/stickers/music-vinyl.png',
      '/stickers/music-mic.png',
      '/stickers/music-guitar.png',
      '/stickers/w2e-headphones.png',
    ]),
  }),
  'band-gig-poster': (l) => ({
    texture: 'grunge',
    headerTitle: 'LIVE GIG POSTER',
    lyricPills: [{ text: 'ALL ACCESS PASS', x: 0.50, y: 0.60, bg: '#E3645A', color: '#FFFFFF', rotate: -2 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/music-guitar.png',
      '/stickers/music-mic.png',
      '/stickers/music-vinyl.png',
      '/stickers/y2k-stars.png',
    ]),
  }),

  // =========================================================================
  // ANIME (Real Iconic Character Renders + Emblems!)
  // =========================================================================
  'anime-aot-scout': () => ({
    texture: 'grunge',
    headerTitle: 'ATTACK ON TITAN',
    lyricPills: [{ text: 'SHINZO WO SASAGEYO', x: 0.50, y: 0.471, bg: '#1B2D47', color: '#F3EFE6', rotate: -1.5 }],
    stickers: [
      { src: '/stickers/anime-wings.png', x: 0.14, y: 0.055, w: 0.18, rotate: -8, shadow: true },
      { src: '/real-art/char-aot-eren.png', x: 0.84, y: 0.248, w: 0.20, rotate: 6, shadow: true, badge: true },
      { src: '/real-art/char-aot-levi.png', x: 0.15, y: 0.472, w: 0.19, rotate: -6, shadow: true, badge: true },
      { src: '/real-art/char-aot-mikasa.png', x: 0.84, y: 0.695, w: 0.19, rotate: 5, shadow: true, badge: true },
      { src: '/stickers/anime-wings.png', x: 0.84, y: 0.905, w: 0.17, rotate: 6, shadow: true },
    ],
  }),
  'anime-aot-manga': () => ({
    texture: 'halftone',
    headerTitle: 'SHINGEKI NO KYOJIN',
    lyricPills: [{ text: 'TATAKAE.', x: 0.50, y: 0.445, bg: '#111111', color: '#FFFFFF', rotate: -2 }],
    stickers: [
      { src: '/real-art/char-aot-levi.png', x: 0.11, y: 0.068, w: 0.16, rotate: -6, shadow: true, badge: true },
      { src: '/stickers/anime-wings.png', x: 0.90, y: 0.07, w: 0.13, rotate: 8, shadow: true },
      { src: '/real-art/char-aot-eren.png', x: 0.10, y: 0.85, w: 0.16, rotate: -5, shadow: true, badge: true },
      { src: '/real-art/char-aot-mikasa.png', x: 0.89, y: 0.85, w: 0.16, rotate: 6, shadow: true, badge: true },
    ],
  }),
  'anime-jujutsu-cursed': () => ({
    texture: 'metallic',
    headerTitle: 'JUJUTSU KAISEN',
    lyricPills: [{ text: 'RYOIKI TENKAI', x: 0.64, y: 0.471, bg: '#0A1024', color: '#8AE2FF', rotate: 2 }],
    stickers: [
      { src: '/real-art/char-jjk-gojo.png', x: 0.86, y: 0.215, w: 0.17, rotate: 3, shadow: true },
      { src: '/stickers/anime-cursed.png', x: 0.13, y: 0.055, w: 0.17, rotate: -10, shadow: true },
      { src: '/real-art/char-jjk-yuji.png', x: 0.14, y: 0.68, w: 0.19, rotate: -4, shadow: true },
      { src: '/stickers/anime-cursed.png', x: 0.85, y: 0.905, w: 0.18, rotate: 8, shadow: true },
    ],
  }),
  'anime-demon-haori': () => ({
    texture: 'paper',
    headerTitle: 'KIMETSU NO YAIBA',
    stickers: [
      { src: '/real-art/char-kny-tanjiro.png', x: 0.85, y: 0.29, w: 0.22, rotate: 4, shadow: true },
      { src: '/real-art/char-kny-nezuko.png', x: 0.15, y: 0.59, w: 0.21, rotate: -4, shadow: true },
      { src: '/stickers/anime-katana.png', x: 0.14, y: 0.055, w: 0.19, rotate: -12, shadow: true },
      { src: '/stickers/anime-sakura.png', x: 0.84, y: 0.89, w: 0.20, rotate: 10, shadow: true },
    ],
  }),
  'anime-ghibli-meadow': () => ({
    texture: 'coastal',
    headerTitle: 'STUDIO GHIBLI',
    stickers: [
      { src: '/real-art/char-ghibli-totoro.png', x: 0.15, y: 0.065, w: 0.18, rotate: -5, shadow: true, badge: true },
      { src: '/stickers/anime-ghibli.png', x: 0.85, y: 0.248, w: 0.20, rotate: 6, shadow: true },
      { src: '/real-art/char-ghibli-noface.png', x: 0.14, y: 0.695, w: 0.17, rotate: -5, shadow: true, badge: true },
      { src: '/stickers/anime-ghibli.png', x: 0.84, y: 0.905, w: 0.21, rotate: 5, shadow: true },
    ],
  }),
  'anime-chainsaw-street': () => ({
    texture: 'halftone',
    headerTitle: 'CHAINSAW MAN',
    lyricPills: [{ text: 'POCHITA!', x: 0.50, y: 0.322, bg: '#FF4E1B', color: '#FFFFFF', rotate: -2 }],
    stickers: [
      { src: '/real-art/char-csm-pochita.png', x: 0.11, y: 0.065, w: 0.15, rotate: -7, shadow: true },
      { src: '/real-art/char-csm-denji.png', x: 0.89, y: 0.33, w: 0.16, rotate: 5, shadow: true },
      { src: '/real-art/char-csm-pochita.png', x: 0.88, y: 0.85, w: 0.16, rotate: 8, shadow: true },
      { src: '/stickers/y2k-stars.png', x: 0.10, y: 0.86, w: 0.13, rotate: -8, shadow: true },
    ],
  }),
  'anime-sakura-scene': (l) => ({
    texture: 'paper',
    headerTitle: 'SAKURA SEASON',
    stickers: buildRhythmicStickers(l, [
      '/stickers/anime-sakura.png',
      '/stickers/cute-bow.png',
      '/stickers/anime-sakura.png',
      '/stickers/cute-bow.png',
    ]),
  }),
  'anime-neo-tokyo': (l) => ({
    texture: 'grunge',
    headerTitle: 'NEO TOKYO 2099',
    stickers: buildRhythmicStickers(l, [
      '/stickers/anime-cursed.png',
      '/stickers/y2k-stars.png',
      '/stickers/y2k-glasses.png',
      '/stickers/anime-cursed.png',
    ]),
  }),

  // =========================================================================
  // MOVIE (Real Official Avengers: Doomsday Logo + Doctor Doom + Dune + Cinema)
  // =========================================================================
  'movie-doomsday-emerald': () => ({
    texture: 'metallic',
    headerTitle: 'DOOMSDAY',
    quoteBadge: { text: "I think we're\ndoomed.", x: 0.72, y: 0.595, bg: '#F4F7F5', color: '#0B1A14', rotate: -2 },
    stickers: [
      { src: '/real-art/char-doom.jpg', x: 0.13, y: 0.068, w: 0.18, rotate: -4, shadow: true, badge: true },
      { src: '/stickers/doomsday-crest.svg', x: 0.89, y: 0.072, w: 0.14, rotate: 8, shadow: true },
      { src: '/stickers/doomsday-crest.svg', x: 0.49, y: 0.59, w: 0.12, rotate: -6, shadow: true },
      { src: '/stickers/doomsday-mask.svg', x: 0.87, y: 0.84, w: 0.19, rotate: 4, shadow: true },
      { src: '/real-art/logo-doomsday.png', x: 0.50, y: 0.92, w: 0.42, rotate: 0, shadow: true, invert: true },
    ],
  }),
  'movie-dune-arrakis': () => ({
    texture: 'grunge',
    headerTitle: 'DUNE • ARRAKIS',
    lyricPills: [{ text: 'FEAR IS THE MIND-KILLER', x: 0.50, y: 0.471, bg: '#2A160B', color: '#F5D6A8', rotate: 0 }],
    stickers: [
      { src: '/real-art/movie-dune-poster.jpg', x: 0.15, y: 0.062, w: 0.17, rotate: -5, shadow: true, badge: true },
      { src: '/stickers/dune-eclipse.svg', x: 0.85, y: 0.248, w: 0.20, rotate: 6, shadow: true },
      { src: '/stickers/dune-eclipse.svg', x: 0.15, y: 0.695, w: 0.20, rotate: -5, shadow: true },
      { src: '/real-art/movie-dune-poster.jpg', x: 0.84, y: 0.90, w: 0.17, rotate: 5, shadow: true, badge: true },
    ],
  }),
  'movie-interstellar': () => ({
    texture: 'sparkle',
    headerTitle: 'INTERSTELLAR',
    lyricPills: [{ text: 'STAY.', x: 0.74, y: 0.322, bg: '#161C2E', color: '#F5D28E', rotate: 2 }],
    stickers: [
      { src: '/real-art/movie-interstellar-real.jpg', x: 0.15, y: 0.065, w: 0.17, rotate: -5, shadow: true, badge: true },
      { src: '/stickers/movie-gargantua.png', x: 0.85, y: 0.322, w: 0.21, rotate: 8, shadow: true },
      { src: '/stickers/movie-gargantua.png', x: 0.15, y: 0.612, w: 0.20, rotate: -7, shadow: true },
      { src: '/stickers/y2k-stars.png', x: 0.85, y: 0.89, w: 0.18, rotate: 5, shadow: true },
    ],
  }),
  'movie-lalaland': () => ({
    texture: 'sparkle',
    headerTitle: 'CITY OF STARS',
    lyricPills: [{ text: "Here's to the fools who dream.", x: 0.50, y: 0.445, bg: '#2A1F4A', color: '#FFE08A', rotate: -1 }],
    stickers: [
      { src: '/real-art/movie-lalaland-real.jpg', x: 0.11, y: 0.07, w: 0.15, rotate: -6, shadow: true, badge: true },
      { src: '/stickers/movie-lamp.png', x: 0.90, y: 0.07, w: 0.15, rotate: 7, shadow: true },
      { src: '/stickers/art-vangogh.png', x: 0.10, y: 0.85, w: 0.15, rotate: -6, shadow: true },
      { src: '/stickers/y2k-stars.png', x: 0.90, y: 0.85, w: 0.14, rotate: 8, shadow: true },
    ],
  }),
  'movie-cinema-slate': (l) => ({
    texture: 'film',
    headerTitle: 'SCENE 01 • TAKE 04',
    stickers: buildRhythmicStickers(l, [
      '/stickers/movie-clapper.svg',
      '/stickers/movie-popcorn.png',
      '/stickers/retro-film.png',
      '/stickers/movie-clapper.svg',
    ]),
  }),
  'movie-wes-pastel': (l) => ({
    texture: 'paper',
    headerTitle: 'GRAND HOTEL',
    stickers: buildRhythmicStickers(l, [
      '/stickers/movie-clapper.svg',
      '/stickers/vintage-stamp.png',
      '/stickers/art-filigree.png',
      '/stickers/vintage-wax.png',
    ]),
  }),
  'movie-wkw-hongkong': (l) => ({
    texture: 'film',
    headerTitle: 'CHUNGKING 1994',
    stickers: buildRhythmicStickers(l, [
      '/stickers/movie-lamp.png',
      '/stickers/retro-film.png',
      '/stickers/movie-popcorn.png',
      '/stickers/movie-lamp.png',
    ]),
  }),

  // =========================================================================
  // ANIMALS (Peeking Cats & Cute Critters along Slot Dividers!)
  // =========================================================================
  'animal-cat-mochi': (l) => ({
    texture: 'paper',
    headerTitle: 'MOCHI CAT CLUB',
    lyricPills: [{ text: 'meow?', x: 0.72, y: 0.471, bg: '#FFF3E4', color: '#3E2D24', rotate: 3 }],
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/cat-mochi.png', '/stickers/cute-bow.png', '/stickers/cat-mochi.png', '/stickers/w2e-daisies.png'],
      { peekingTop: true }
    ),
  }),
  'animal-cat-calico': (l) => ({
    texture: 'paper',
    headerTitle: 'CALICO CORNER',
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/cat-calico.png', '/stickers/w2e-daisies.png', '/stickers/cat-calico.png', '/stickers/cute-bow.png'],
      { peekingTop: true }
    ),
  }),
  'animal-cat-tuxedo': (l) => ({
    texture: 'grunge',
    headerTitle: 'TUXEDO CAT CLUB',
    lyricPills: [{ text: 'purr-fect.', x: 0.50, y: 0.445, bg: '#FFFFFF', color: '#14171F', rotate: -1.5 }],
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/cat-tuxedo.png', '/stickers/y2k-stars.png', '/stickers/cat-tuxedo.png', '/stickers/y2k-stars.png'],
      { peekingTop: true }
    ),
  }),
  'animal-shiba-sunny': (l) => ({
    texture: 'paper',
    headerTitle: 'SHIBA SUNNY DAY',
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/animal-shiba.png', '/stickers/w2e-daisies.png', '/stickers/animal-shiba.png', '/stickers/cute-bow.png'],
      { peekingTop: true }
    ),
  }),
  'animal-bunny-cloud': (l) => ({
    texture: 'coastal',
    headerTitle: 'BUNNY CLOUD',
    stickers: buildRhythmicStickers(
      l,
      ['/stickers/animal-bunny.png', '/stickers/cute-bow.png', '/stickers/anime-sakura.png', '/stickers/animal-bunny.png'],
      { peekingTop: true }
    ),
  }),
  'animal-capybara-chill': (l) => ({
    texture: 'paper',
    headerTitle: 'CAPYBARA SPA',
    lyricPills: [{ text: 'stay chill.', x: 0.50, y: 0.322, bg: '#FFF7E8', color: '#3E2F20', rotate: 1.5 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/animal-capybara.png',
      '/stickers/vintage-botanical.png',
      '/stickers/animal-capybara.png',
      '/stickers/w2e-daisies.png',
    ]),
  }),

  // =========================================================================
  // ART
  // =========================================================================
  'art-starry-night': (l) => ({
    texture: 'canvas',
    headerTitle: 'STARRY NIGHT',
    stickers: buildRhythmicStickers(l, [
      '/stickers/art-vangogh.png',
      '/stickers/art-filigree.png',
      '/stickers/art-vangogh.png',
      '/stickers/art-filigree.png',
    ]),
  }),
  'art-monet-lilies': (l) => ({
    texture: 'canvas',
    headerTitle: 'MONET • WATER LILIES',
    stickers: buildRhythmicStickers(l, [
      '/stickers/art-monet.png',
      '/stickers/w2e-daisies.png',
      '/stickers/art-monet.png',
      '/stickers/art-filigree.png',
    ]),
  }),
  'art-kintsugi-gold': (l) => ({
    texture: 'canvas',
    headerTitle: 'KINTSUGI CERAMIC',
    stickers: buildRhythmicStickers(l, [
      '/stickers/art-kintsugi.png',
      '/stickers/art-filigree.png',
      '/stickers/art-kintsugi.png',
      '/stickers/art-filigree.png',
    ]),
  }),
  'art-bauhaus-grid': (l) => ({
    texture: 'paper',
    headerTitle: 'BAUHAUS ARCHIVE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/art-filigree.png',
      '/stickers/y2k-stars.png',
      '/stickers/vintage-stamp.png',
      '/stickers/art-kintsugi.png',
    ]),
  }),
  'art-louvre-gold': (l) => ({
    texture: 'canvas',
    headerTitle: 'GALERIE DU LOUVRE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/art-filigree.png',
      '/stickers/vintage-wax.png',
      '/stickers/art-filigree.png',
      '/stickers/art-monet.png',
    ]),
  }),

  // =========================================================================
  // CUTE, PLAYFUL, RETRO, VINTAGE, FUN, MINIMAL
  // =========================================================================
  'cute-coquette-ribbon': (l) => ({
    texture: 'paper',
    headerTitle: 'COQUETTE RIBBON',
    stickers: buildRhythmicStickers(l, [
      '/stickers/cute-bow.png',
      '/stickers/anime-sakura.png',
      '/stickers/cute-bow.png',
      '/stickers/cute-strawberry.png',
    ]),
  }),
  'cute-strawberry-milk': (l) => ({
    texture: 'paper',
    headerTitle: 'STRAWBERRY MILK',
    lyricPills: [{ text: 'sweet moment', x: 0.50, y: 0.445, bg: '#FFFFFF', color: '#8A2844', rotate: -1.5 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/cute-strawberry.png',
      '/stickers/cute-bow.png',
      '/stickers/cute-strawberry.png',
      '/stickers/cute-bow.png',
    ]),
  }),
  'cute-cloud-diary': (l) => ({
    texture: 'coastal',
    headerTitle: 'CLOUD DIARY',
    stickers: buildRhythmicStickers(l, [
      '/stickers/anime-ghibli.png',
      '/stickers/animal-bunny.png',
      '/stickers/w2e-daisies.png',
      '/stickers/cute-bow.png',
    ]),
  }),
  'playful-y2k-chrome': (l) => ({
    texture: 'metallic',
    headerTitle: 'Y2K CHROME CLUB',
    lyricPills: [{ text: '2000s VIBES', x: 0.50, y: 0.445, bg: '#D6E4FF', color: '#101830', rotate: -1.5 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/y2k-stars.png',
      '/stickers/y2k-butterfly.png',
      '/stickers/y2k-glasses.png',
      '/stickers/y2k-stars.png',
    ]),
  }),
  'playful-bubblegum': (l) => ({
    texture: 'sparkle',
    headerTitle: 'BUBBLEGUM POP',
    stickers: buildRhythmicStickers(l, [
      '/stickers/y2k-butterfly.png',
      '/stickers/cute-strawberry.png',
      '/stickers/y2k-stars.png',
      '/stickers/cute-bow.png',
    ]),
  }),
  'playful-pixel-grid': (l) => ({
    texture: 'halftone',
    headerTitle: 'PIXEL ARCADE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/y2k-glasses.png',
      '/stickers/y2k-stars.png',
      '/stickers/fun-disco.png',
      '/stickers/y2k-butterfly.png',
    ]),
  }),
  'retro-35mm-film': (l) => ({
    texture: 'film',
    headerTitle: 'KODAK 400TX • 35MM',
    stickers: buildRhythmicStickers(l, [
      '/stickers/retro-film.png',
      '/stickers/vintage-stamp.png',
      '/stickers/retro-film.png',
      '/stickers/vintage-botanical.png',
    ]),
  }),
  'retro-kodak-warm': (l) => ({
    texture: 'film',
    headerTitle: 'PORTRA 400',
    stickers: buildRhythmicStickers(l, [
      '/stickers/retro-film.png',
      '/stickers/vintage-stamp.png',
      '/stickers/vintage-botanical.png',
      '/stickers/retro-film.png',
    ]),
  }),
  'retro-vhs-98': (l) => ({
    texture: 'grunge',
    headerTitle: 'PLAY ▸ VHS 1998',
    stickers: buildRhythmicStickers(l, [
      '/stickers/w2e-cassette.png',
      '/stickers/y2k-glasses.png',
      '/stickers/retro-film.png',
      '/stickers/y2k-stars.png',
    ]),
  }),
  'vintage-sepia-journal': (l) => ({
    texture: 'paper',
    headerTitle: 'BOTANICAL JOURNAL',
    stickers: buildRhythmicStickers(l, [
      '/stickers/vintage-botanical.png',
      '/stickers/vintage-wax.png',
      '/stickers/vintage-stamp.png',
      '/stickers/vintage-botanical.png',
    ]),
  }),
  'vintage-newspaper': (l) => ({
    texture: 'paper',
    headerTitle: 'THE DAILY EDITION',
    lyricPills: [{ text: 'EXTRA! EXTRA!', x: 0.50, y: 0.445, bg: '#1E1D1B', color: '#F2EFE9', rotate: -1 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/vintage-stamp.png',
      '/stickers/vintage-wax.png',
      '/stickers/vintage-botanical.png',
      '/stickers/retro-film.png',
    ]),
  }),
  'vintage-lace-letter': (l) => ({
    texture: 'paper',
    headerTitle: 'AIRMAIL LETTER',
    stickers: buildRhythmicStickers(l, [
      '/stickers/vintage-wax.png',
      '/stickers/vintage-botanical.png',
      '/stickers/vintage-stamp.png',
      '/stickers/cute-bow.png',
    ]),
  }),
  'fun-confetti-night': (l) => ({
    texture: 'sparkle',
    headerTitle: 'DISCO NIGHT',
    lyricPills: [{ text: 'PARTY MODE ON', x: 0.50, y: 0.445, bg: '#FFD84D', color: '#141B36', rotate: 1.5 }],
    stickers: buildRhythmicStickers(l, [
      '/stickers/fun-disco.png',
      '/stickers/y2k-glasses.png',
      '/stickers/y2k-stars.png',
      '/stickers/fun-disco.png',
    ]),
  }),
  'fun-bestie-collage': (l) => ({
    texture: 'sparkle',
    headerTitle: 'BESTIE COLLAGE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/fun-disco.png',
      '/stickers/cute-bow.png',
      '/stickers/y2k-butterfly.png',
      '/stickers/y2k-stars.png',
    ]),
  }),
  'fun-weekend-trip': (l) => ({
    texture: 'coastal',
    headerTitle: 'WEEKEND ESCAPE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/w2e-wave.png',
      '/stickers/y2k-glasses.png',
      '/stickers/vintage-stamp.png',
      '/stickers/w2e-daisies.png',
    ]),
  }),
  'minimal-ivory': (l) => ({
    texture: 'paper',
    headerTitle: 'RAFLASE STUDIO',
    stickers: buildRhythmicStickers(l, [
      '/stickers/vintage-botanical.png',
      '/stickers/w2e-daisies.png',
      '/stickers/vintage-stamp.png',
      '/stickers/vintage-botanical.png',
    ]),
  }),
  'minimal-midnight': (l) => ({
    texture: 'metallic',
    headerTitle: 'MIDNIGHT STUDIO',
    stickers: buildRhythmicStickers(l, [
      '/stickers/y2k-stars.png',
      '/stickers/art-filigree.png',
      '/stickers/y2k-stars.png',
      '/stickers/art-filigree.png',
    ]),
  }),
  'minimal-slate-duo': (l) => ({
    texture: 'coastal',
    headerTitle: 'DUO ARCHIVE',
    stickers: buildRhythmicStickers(l, [
      '/stickers/w2e-daisies.png',
      '/stickers/vintage-stamp.png',
      '/stickers/w2e-wave.png',
      '/stickers/w2e-daisies.png',
    ]),
  }),
  'minimal-noir-grid': (l) => ({
    texture: 'metallic',
    headerTitle: 'STUDIO GLACIAL',
    stickers: buildRhythmicStickers(l, [
      '/stickers/y2k-stars.png',
      '/stickers/w2e-wave.png',
      '/stickers/vintage-stamp.png',
      '/stickers/y2k-stars.png',
    ]),
  }),

  // =========================================================================
  // DISNEY (Real Disney Character Art!)
  // =========================================================================
  'disney-mickey-classic': () => ({
    texture: 'paper',
    headerTitle: 'DISNEY CLASSIC',
    lyricPills: [{ text: 'Oh boy!', x: 0.72, y: 0.471, bg: '#D62828', color: '#FFFFFF', rotate: 2 }],
    stickers: [
      { src: '/real-art/char-disney-mickey.png', x: 0.14, y: 0.055, w: 0.19, rotate: -6, shadow: true },
      { src: '/real-art/char-disney-minnie.png', x: 0.86, y: 0.248, w: 0.19, rotate: 6, shadow: true },
      { src: '/stickers/cute-bow.png', x: 0.14, y: 0.695, w: 0.17, rotate: -8, shadow: true },
      { src: '/real-art/char-disney-mickey.png', x: 0.85, y: 0.905, w: 0.18, rotate: 5, shadow: true },
    ],
  }),
  'disney-stitch-aloha': () => ({
    texture: 'coastal',
    headerTitle: 'LILO & STITCH',
    lyricPills: [
      { text: 'Ohana means family', x: 0.66, y: 0.248, bg: '#FFFFFF', color: '#13315C', rotate: -1.5 },
      { text: 'Aloha!', x: 0.30, y: 0.695, bg: '#D6EAFF', color: '#13315C', rotate: 2 },
    ],
    stickers: [
      { src: '/real-art/char-disney-stitch.jpg', x: 0.14, y: 0.058, w: 0.18, rotate: -6, shadow: true, badge: true },
      { src: '/stickers/w2e-wave.png', x: 0.86, y: 0.471, w: 0.20, rotate: 7, shadow: true },
      { src: '/stickers/w2e-daisies.png', x: 0.14, y: 0.471, w: 0.17, rotate: -9, shadow: true },
      { src: '/real-art/char-disney-stitch.jpg', x: 0.85, y: 0.90, w: 0.18, rotate: 5, shadow: true, badge: true },
    ],
  }),
  'disney-pooh-honey': () => ({
    texture: 'paper',
    headerTitle: 'WINNIE THE POOH',
    lyricPills: [{ text: 'sweet as honey', x: 0.66, y: 0.322, bg: '#FFFDF5', color: '#6E420A', rotate: -1.5 }],
    stickers: [
      { src: '/real-art/char-disney-pooh.png', x: 0.15, y: 0.055, w: 0.21, rotate: -5, shadow: true },
      { src: '/stickers/w2e-daisies.png', x: 0.85, y: 0.612, w: 0.19, rotate: 9, shadow: true },
      { src: '/real-art/char-disney-pooh.png', x: 0.84, y: 0.89, w: 0.20, rotate: 6, shadow: true },
    ],
  }),
  'disney-frozen-ice': () => ({
    texture: 'sparkle',
    headerTitle: 'FROZEN',
    lyricPills: [{ text: 'Let it go', x: 0.68, y: 0.471, bg: '#FFFFFF', color: '#1E528C', rotate: -1.5 }],
    stickers: [
      { src: '/real-art/char-disney-elsa.jpg', x: 0.15, y: 0.06, w: 0.17, rotate: -5, shadow: true, badge: true },
      { src: '/stickers/y2k-stars.png', x: 0.86, y: 0.248, w: 0.17, rotate: 8, shadow: true },
      { src: '/stickers/y2k-stars.png', x: 0.14, y: 0.695, w: 0.17, rotate: -6, shadow: true },
      { src: '/real-art/char-disney-elsa.jpg', x: 0.85, y: 0.90, w: 0.17, rotate: 5, shadow: true, badge: true },
    ],
  }),
  'disney-toystory-space': () => ({
    texture: 'coastal',
    headerTitle: 'TOY STORY',
    lyricPills: [{ text: 'To infinity & beyond!', x: 0.50, y: 0.445, bg: '#FFFFFF', color: '#1A2D52', rotate: -1 }],
    stickers: [
      { src: '/real-art/char-disney-buzz.jpg', x: 0.11, y: 0.07, w: 0.16, rotate: -6, shadow: true, badge: true },
      { src: '/stickers/y2k-stars.png', x: 0.90, y: 0.07, w: 0.14, rotate: 8, shadow: true },
      { src: '/stickers/anime-ghibli.png', x: 0.10, y: 0.85, w: 0.16, rotate: -5, shadow: true },
      { src: '/real-art/char-disney-buzz.jpg', x: 0.89, y: 0.85, w: 0.16, rotate: 6, shadow: true, badge: true },
    ],
  }),
  'disney-zootopia-duo': () => ({
    texture: 'paper',
    headerTitle: 'ZOOTOPIA',
    lyricPills: [{ text: 'Try everything!', x: 0.50, y: 0.445, bg: '#FFF8EE', color: '#1D293D', rotate: 1.5 }],
    stickers: [
      { src: '/real-art/char-disney-judy.jpg', x: 0.11, y: 0.07, w: 0.16, rotate: -6, shadow: true, badge: true },
      { src: '/real-art/char-disney-nick.jpg', x: 0.89, y: 0.07, w: 0.16, rotate: 6, shadow: true, badge: true },
      { src: '/stickers/vintage-stamp.png', x: 0.10, y: 0.85, w: 0.14, rotate: -8, shadow: true },
      { src: '/stickers/y2k-stars.png', x: 0.90, y: 0.85, w: 0.13, rotate: 8, shadow: true },
    ],
  }),
};

const GENRE_FALLBACK_STICKERS: Record<string, [string, string, string, string]> = {
  'music-band': ['/stickers/w2e-cassette.png', '/stickers/music-vinyl.png', '/stickers/w2e-headphones.png', '/stickers/w2e-wave.png'],
  anime: ['/stickers/anime-wings.png', '/stickers/anime-sakura.png', '/stickers/anime-ghibli.png', '/stickers/anime-katana.png'],
  disney: ['/real-art/char-disney-mickey.png', '/real-art/char-disney-pooh.png', '/stickers/y2k-stars.png', '/stickers/cute-bow.png'],
  movie: ['/stickers/movie-clapper.svg', '/stickers/movie-popcorn.png', '/stickers/movie-gargantua.png', '/stickers/movie-lamp.png'],
  animals: ['/stickers/cat-mochi.png', '/stickers/cat-calico.png', '/stickers/animal-capybara.png', '/stickers/animal-shiba.png'],
  art: ['/stickers/art-vangogh.png', '/stickers/art-monet.png', '/stickers/art-filigree.png', '/stickers/art-kintsugi.png'],
  cute: ['/stickers/cute-bow.png', '/stickers/cute-strawberry.png', '/stickers/anime-sakura.png', '/stickers/animal-bunny.png'],
  playful: ['/stickers/y2k-stars.png', '/stickers/y2k-butterfly.png', '/stickers/y2k-glasses.png', '/stickers/fun-disco.png'],
  retro: ['/stickers/retro-film.png', '/stickers/vintage-stamp.png', '/stickers/w2e-cassette.png', '/stickers/vintage-botanical.png'],
  vintage: ['/stickers/vintage-botanical.png', '/stickers/vintage-wax.png', '/stickers/vintage-stamp.png', '/stickers/retro-film.png'],
  fun: ['/stickers/fun-disco.png', '/stickers/y2k-glasses.png', '/stickers/y2k-stars.png', '/stickers/y2k-butterfly.png'],
  minimal: ['/stickers/vintage-botanical.png', '/stickers/w2e-daisies.png', '/stickers/y2k-stars.png', '/stickers/vintage-stamp.png'],
};

export function applyFrameDecorations(frames: FrameTemplate[]): FrameTemplate[] {
  return frames.map((frame) => {
    const factory = FRAME_DECORATIONS[frame.id];
    if (factory) {
      const dec = factory(frame.layout);
      return {
        ...frame,
        texture: dec.texture,
        headerTitle: dec.headerTitle,
        quoteBadge: dec.quoteBadge,
        lyricPills: dec.lyricPills,
        playerWidget: dec.playerWidget,
        stickers: dec.stickers,
      };
    }
    const items = GENRE_FALLBACK_STICKERS[frame.genre] ?? GENRE_FALLBACK_STICKERS.minimal;
    return {
      ...frame,
      texture: 'paper',
      headerTitle: frame.name.toUpperCase(),
      stickers: buildRhythmicStickers(frame.layout, items),
    };
  });
}
