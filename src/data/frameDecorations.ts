import type { FrameTemplate, FrameTexture, LayoutSpec, FrameLayout, FramePlayerWidget, FrameSticker } from '../types/booth';

// Artwork is ordered along the actual row dividers, from top to bottom.
type Recipe = [heading: string, texture: FrameTexture, artwork: string, backdrop?: string];
const recipes: Record<string, Recipe> = {
  'w2e-seasons-cassette': ['wave to earth', 'coastal', 'w2e-wave w2e-daisies w2e-cassette w2e-wave'],
  'w2e-bad-tape': ['wave to earth', 'coastal', 'w2e-cassette w2e-wave w2e-daisies'],
  'w2e-sunny-grid': ['Sunny Days', 'coastal', 'w2e-daisies w2e-wave w2e-cassette'],
  'band-am-monochrome': ['Arctic Monkeys', 'grunge', 'music-vinyl music-guitar music-mic music-cd'],
  'band-1975-tape': ['The 1975', 'paper', 'music-cd w2e-cassette music-mic'],
  'band-radiohead-ok': ['Radiohead', 'halftone', 'music-cd w2e-cassette music-vinyl'],
  'band-coldplay-moon': ['Coldplay', 'sparkle', 'art-kintsugi y2k-stars music-cd'],
  'band-niki-nicole': ['NIKI', 'film', 'music-vinyl music-guitar vintage-stamp'],
  'band-lany-malibu': ['LANY', 'coastal', 'music-cd music-mic w2e-wave'],
  'music-band-gig': ['Backstage Pass', 'grunge', 'music-guitar music-mic music-vinyl music-cd'],
  'music-vinyl-club': ['Vinyl Club', 'film', 'music-vinyl music-mic music-guitar'],

  'anime-aot-survey': ['Attack on Titan', 'grunge', 'anime-wings char-aot-eren char-aot-levi char-aot-mikasa anime-wings'],
  'anime-aot-wings-grid': ['Attack on Titan', 'halftone', 'char-aot-levi anime-wings char-aot-eren char-aot-mikasa'],
  'anime-jjk-shibuya': ['Jujutsu Kaisen', 'metallic', 'anime-cursed char-jjk-gojo anime-cursed char-jjk-yuji'],
  'anime-ds-haori': ['Kimetsu no Yaiba', 'paper', 'anime-katana char-kny-tanjiro anime-sakura char-kny-nezuko'],
  'anime-ghibli-sky': ['Studio Ghibli', 'coastal', 'anime-ghibli char-ghibli-totoro char-ghibli-noface anime-ghibli'],
  'anime-manga-panel': ['Manga', 'halftone', 'char-csm-pochita char-csm-denji char-csm-pochita'],
  'anime-shonen-grid': ['Shonen', 'halftone', 'char-csm-pochita char-csm-denji char-csm-pochita'],
  'anime-sakura-duo': ['Sakura', 'paper', 'anime-sakura anime-sakura anime-sakura'],

  'movie-dune-arrakis': ['Dune', 'grunge', 'dune-eclipse.svg movie-dune-poster.jpg dune-eclipse.svg'],
  'movie-dune-spice': ['Arrakis', 'grunge', 'movie-dune-poster.jpg dune-eclipse.svg'],
  'movie-doomsday-strip': ['Latveria', 'none', ''],
  'movie-doomsday-grid6': ['Victor von Doom', 'none', ''],
  'movie-interstellar-70mm': ['Interstellar', 'sparkle', 'movie-gargantua movie-interstellar-real.jpg y2k-stars movie-gargantua'],
  'movie-lalaland-3': ['La La Land', 'sparkle', 'movie-lamp movie-lalaland-real.jpg y2k-stars'],
  'movie-director-duo': ['Take Two', 'film', 'movie-clapper.svg movie-popcorn retro-film'],

  'animals-mochi-cat': ['Mochi', 'paper', 'cat-mochi w2e-daisies cat-mochi cute-bow'],
  'animals-milk-cat-duo': ['Milk', 'paper', 'cat-mochi cute-bow cat-mochi'],
  'animals-black-cat': ['Midnight', 'sparkle', 'cat-tuxedo art-kintsugi cat-tuxedo y2k-stars'],
  'animals-calico-grid': ['Calico', 'paper', 'cat-calico cute-bow cat-calico'],
  'animals-paw-5': ['Kittens', 'paper', 'cat-mochi cat-tuxedo cat-calico cute-bow'],
  'animals-safari-grid': ['Safari', 'canvas', 'animal-capybara animal-bunny animal-shiba vintage-botanical'],

  'art-starry-night': ['Vincent van Gogh', 'canvas', '', 'starry'],
  'art-monet-lilies': ['Claude Monet', 'canvas', 'art-monet art-monet', 'lilies'],
  'art-gallery-canvas': ['Vincent van Gogh', 'canvas', 'anime-sakura', 'almond'],
  'art-oil-frame': ['Katsushika Hokusai', 'canvas', 'w2e-wave', 'wave'],
  'art-gold-museum': ['Johannes Vermeer', 'canvas', 'art-filigree', 'pearl'],

  'cute-y2k-blue': ['Y2K', 'sparkle', 'y2k-butterfly y2k-stars y2k-glasses y2k-butterfly'],
  'cute-ribbon-berry': ['Berry Ribbon', 'paper', 'cute-bow cute-strawberry cute-bow cute-strawberry'],
  'cute-milk-tea-4': ['Milk Tea', 'paper', 'cute-bow animal-bunny w2e-daisies cute-bow'],
  'cute-cherry-grid': ['Cherry Box', 'paper', 'cute-bow anime-sakura cute-bow'],
  'playful-confetti': ['Pop!', 'sparkle', 'y2k-stars fun-disco y2k-glasses y2k-stars'],
  'playful-soda-3': ['Cream Soda', 'paper', 'cute-strawberry y2k-glasses cute-strawberry'],
  'playful-party-grid': ['Weekend', 'sparkle', 'fun-disco y2k-glasses y2k-stars fun-disco'],
  'retro-35mm-film': ['35mm', 'film', 'retro-film movie-clapper.svg'],
  'retro-y2k-chrome': ['Cyber 2000', 'metallic', 'y2k-butterfly music-cd y2k-glasses y2k-stars'],
  'retro-contact-grid': ['RAFLASE 400', 'film', 'retro-film'],
  'vintage-post-stamp': ['Postcard', 'paper', 'vintage-stamp vintage-wax vintage-botanical'],
  'vintage-archive-4': ['Sepia', 'film', 'vintage-botanical retro-film vintage-stamp vintage-wax'],
  'vintage-letter-3': ['Letterpress', 'canvas', 'vintage-wax vintage-botanical vintage-stamp vintage-wax'],
  'fun-checker-booth': ['Checker Arcade', 'halftone', 'y2k-glasses y2k-stars fun-disco'],
  'fun-diner-grid': ['Midnight Diner', 'paper', 'y2k-glasses cute-strawberry fun-disco'],
  'fun-arcade-3': ['Token Booth', 'halftone', 'y2k-stars y2k-glasses y2k-stars'],
  'minimal-wine-sand': ['Signature', 'paper', ''],
  'minimal-sand-paper': ['Concerto', 'canvas', ''],
  'minimal-noir-grid': ['Glacial', 'metallic', ''],
  'disney-mickey-classic': ['Mickey & Minnie', 'paper', 'char-disney-mickey cute-bow char-disney-minnie cute-bow'],
  'disney-stitch-aloha': ['Lilo & Stitch', 'coastal', 'w2e-wave char-disney-stitch.jpg w2e-daisies'],
  'disney-pooh-honey': ['Winnie the Pooh', 'paper', 'w2e-daisies char-disney-pooh'],
  'disney-frozen-ice': ['Frozen', 'sparkle', 'y2k-stars char-disney-elsa.jpg y2k-stars'],
  'disney-toystory-space': ['Toy Story', 'sparkle', 'y2k-stars char-disney-buzz.jpg'],
  'disney-zootopia-duo': ['Zootopia', 'paper', 'char-disney-judy.jpg vintage-stamp char-disney-nick.jpg'],
};

const records: Record<string, [string, string, string, FramePlayerWidget['theme']]> = {
  'w2e-seasons-cassette': ['seasons','wave to earth','w2e-summer','blue'],
  'w2e-bad-tape': ['bad','wave to earth','w2e-flaws','light'],
  'w2e-sunny-grid': ['sunny days','wave to earth','w2e-play','blue'],
  'band-am-monochrome': ['AM','Arctic Monkeys','arctic-am','dark'],
  'band-1975-tape': ['About You','The 1975','1975','light'],
  'band-radiohead-ok': ['OK Computer','Radiohead','radiohead','blue'],
  'band-coldplay-moon': ['Moon Music','Coldplay','coldplay','dark'],
  'band-niki-nicole': ['Nicole','NIKI','niki','light'],
  'band-lany-malibu': ['Malibu Nights','LANY','lany','blue'],
};

function placeArt(names: string, spec: LayoutSpec, player: boolean): FrameSticker[] {
  const rows = [...new Map(spec.slots.map(s => [s.y,s])).values()];
  const grid = spec.width > 900;
  const seams = rows.map((s,i) => i ? (rows[i-1].y + rows[i-1].h + s.y) / 2 : s.y);
  const last = rows[rows.length-1];
  if (!player) seams.push(last.y + last.h);
  return names.split(' ').filter(Boolean).map((name,i) => {
    const extra = i >= seams.length;
    const left = extra ? seams.length % 2 === 0 : i % 2 === 0;
    const edge = grid ? .089 : .117;
    const real = name.startsWith('char-') || name.endsWith('.jpg');
    const src = (real ? '/real-art/' : '/stickers/') + name + (name.includes('.') ? '' : '.png');
    return {
      src, x: left ? edge : 1-edge, y: extra ? seams[0] : seams[i],
      w: (grid ? .158 : .215) * (i===0 || real ? 1.1 : .93),
      rotate: left ? -7 : 7,
    };
  });
}

// Place larger silhouettes on divider ends, leaving the centre of each photo open.
const anchors: Record<string, Record<string, [number,number,number]>> = {
  'disney-stitch-aloha': { 'char-disney-stitch.jpg':[.88,.699,13] },
  'disney-frozen-ice': { 'char-disney-elsa.jpg':[.88,.47,6] },
  'disney-pooh-honey': { 'char-disney-pooh.png':[.88,.612,10] },
  'disney-zootopia-duo': { 'char-disney-judy.jpg':[.11,.86,-6], 'char-disney-nick.jpg':[.89,.85,6], 'vintage-stamp.png':[.89,.066,6] },
  'movie-lalaland-3': { 'movie-lalaland-real.jpg':[.86,.872,0], 'movie-lamp.png':[.12,.89,-6] },
  'movie-interstellar-70mm': { 'movie-interstellar-real.jpg':[.88,.476,18] },
  'movie-dune-arrakis': { 'movie-dune-poster.jpg':[.86,.693,5] },
  'anime-jjk-shibuya': { 'char-jjk-yuji.png':[.12,.696,-5] },
  'anime-ds-haori': { 'char-kny-nezuko.png':[.11,.697,-8] },
};

export function applyFrameDecorations(frames: FrameTemplate[], layouts: Record<FrameLayout, LayoutSpec>): FrameTemplate[] {
  return frames.map(frame => {
    const recipe = recipes[frame.id];
    if (!recipe || frame.overlayUrl) return frame;
    const [headerTitle,texture,names,painting] = recipe;
    const record = records[frame.id];
    const playerWidget = record && {
      title:record[0], artist:record[1], coverUrl:'/real-art/album-'+record[2]+'.jpg', theme:record[3], progress:.42,
    };
    return {
      ...frame, texture, headerTitle, playerWidget,
      paintingUrl: painting && '/gallery/'+painting+'.jpg',
      stickers: placeArt(names, layouts[frame.layout], Boolean(playerWidget)).map(sticker => {
        const anchor = anchors[frame.id]?.[sticker.src.split('/').pop()!];
        return anchor ? { ...sticker, x:anchor[0], y:anchor[1], rotate:anchor[2] } : sticker;
      }),
    };
  });
}
