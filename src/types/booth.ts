export type FrameGenre =
  | 'anime'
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
  | 'ribbon-scallop';

export interface FrameSlotRect {
  /** Normalized 0..1 coordinates relative to final canvas width/height */
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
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

export interface LayoutSpec {
  id: FrameLayout;
  label: string;
  shortLabel: string;
  shotCount: number;
  width: number;
  height: number;
  slots: FrameSlotRect[];
}
