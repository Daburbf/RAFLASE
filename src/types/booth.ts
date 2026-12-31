export type FrameGenre =
  | 'anime'
  | 'disney'
  | 'playful'
  | 'music-band'
  | 'fun'
  | 'retro'
  | 'vintage'
  | 'cute'
  | 'animals'
  | 'art'
  | 'movie'
  | 'minimal';

export type FrameLayout =
  | 'strip-2'
  | 'strip-3'
  | 'strip-4'
  | 'grid-2x2'
  | 'grid-5'
  | 'grid-6';

export type FramePattern =
  | 'solid'
  | 'manga-lines'
  | 'confetti-dots'
  | 'band-poster'
  | 'vinyl-grooves'
  | 'checker'
  | 'film-sprockets'
  | 'stamp-border'
  | 'ribbon-scallop'
  | 'wave-cassette'
  | 'indie-cd'
  | 'cat-paws'
  | 'anime-scout'
  | 'anime-cursed'
  | 'anime-haori'
  | 'anime-ghibli'
  | 'movie-dune'
  | 'movie-doomsday'
  | 'movie-clapper'
  | 'art-museum'
  | 'y2k-chrome';

export interface FrameSlotRect {
  /** Normalized 0..1 coordinates relative to final canvas width/height */
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
}

export type FrameTexture =
  | 'none'
  | 'paper'
  | 'grunge'
  | 'halftone'
  | 'metallic'
  | 'film'
  | 'canvas'
  | 'coastal'
  | 'sparkle';

export interface FrameSticker {
  /** Transparent PNG/SVG/JPG artwork path in /stickers/... or /real-art/... */
  src: string;
  /** Normalized 0..1 center X coordinate */
  x: number;
  /** Normalized 0..1 center Y coordinate */
  y: number;
  /** Normalized 0..1 width relative to frame width */
  w: number;
  /** Rotation in degrees */
  rotate?: number;
  /** Optional opacity 0..1 */
  opacity?: number;
  /** Subtle drop shadow for die-cut depth */
  shadow?: boolean;
  /** Optional rounded sticker badge border (great for portrait/poster art) */
  badge?: boolean;
  /** Optional invert filter for dark monochrome logos on dark frames */
  invert?: boolean;
}

export interface FrameQuoteBadge {
  text: string;
  /** Normalized 0..1 center X */
  x: number;
  /** Normalized 0..1 center Y */
  y: number;
  bg?: string;
  color?: string;
  rotate?: number;
}

export interface FramePlayerWidget {
  title: string;
  artist: string;
  /** Optional real album cover image URL */
  coverUrl?: string;
  /** 0..1 progress bar fill */
  progress?: number;
  /** Dark or light frosted player bar */
  theme?: 'dark' | 'blue' | 'light';
}

export interface FrameTemplate {
  id: string;
  name: string;
  genre: FrameGenre;
  layout: FrameLayout;
  description: string;
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  footerLabel: string;
  pattern: FramePattern;
  /** Rich surface texture layered over the frame background */
  texture?: FrameTexture;
  /** Bold stylized editorial header text lockup */
  headerTitle?: string;
  /** Optional comic/editorial quote cutout badge between slots */
  quoteBadge?: FrameQuoteBadge;
  /** Optional multiple delicate lyric/caption pills tucked on slot dividers */
  lyricPills?: FrameQuoteBadge[];
  /** Optional mini music player widget at the bottom of the strip */
  playerWidget?: FramePlayerWidget;
  /** Real illustrated transparent PNG stickers layered over the frame & slot corners */
  stickers?: FrameSticker[];
  /** Marks frames highlighted in the "Lagi Ramai" section on the home page */
  isFeatured?: boolean;
  /**
   * Optional transparent PNG/SVG overlay URL (e.g. '/frames/anime-01.png').
   * Drawn cleanly on top of the photos in the final canvas export.
   */
  overlayUrl?: string;
  /** Optional flag for user-uploaded custom PNG frames in the current session */
  isCustomUpload?: boolean;
}

export type PhotoFilterId =
  | 'none'
  | 'bw'
  | 'warm-film'
  | 'vintage'
  | 'cool'
  | 'high-contrast';

export interface PhotoFilter {
  id: PhotoFilterId;
  label: string;
  cssFilter: string;
}

export type CameraEffectId =
  | 'none'
  | 'rosy-glow'
  | 'peach-blush'
  | 'sunkissed'
  | 'cheek-glitter'
  | 'eye-pearls'
  | 'soft-contour'
  | 'berry-lips'
  | 'cheek-heart'
  | 'crying'
  | 'anime-blush'
  | 'anime-angry'
  | 'studio-shades'
  | 'y2k-shades'
  | 'clear-glasses'
  | 'cateye-shades'
  | 'christmas-velvet'
  | 'knit-beanie'
  | 'satin-ribbon'
  | 'gold-crown';

export interface CameraEffect {
  id: CameraEffectId;
  label: string;
  category: 'none' | 'face';
}

export interface PhotoAdjustment {
  /** 0.75..2.2 scale (below 1 shows wide/un-cropped framing) */
  zoom: number;
  /** -50..50 horizontal pan percentage */
  offsetX: number;
  /** -50..50 vertical pan percentage */
  offsetY: number;
  /** -25..25 subtle tilt or 90-degree rotation in degrees */
  rotate: number;
}

export interface LayoutSpec {
  id: FrameLayout;
  label: string;
  shortLabel: string;
  shotCount: number;
  width: number;
  height: number;
  slots: FrameSlotRect[];
}
