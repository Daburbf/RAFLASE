import { GENRE_LABELS, GENRE_ORDER } from '../data/frames';
import type { FrameGenre, FrameTemplate } from '../types/booth';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface FeaturedFramesSectionProps {
  frames: FrameTemplate[];
  onOpenCatalog: (initialGenre?: 'all' | FrameGenre) => void;
}

const GENRE_DESCRIPTIONS: Record<FrameGenre, string> = {
  anime: 'Garis panel komik tegas dan nuansa adegan anime.',
  playful: 'Corak warna ringan dan ceria untuk foto bareng teman.',
  'music-band': 'Gaya poster konser indie, piringan hitam, dan album musik.',
  fun: 'Pola papan catur klasik bergaya photobooth jalanan.',
  retro: 'Bingkai rol film 35mm dan lembar cetak analog.',
  vintage: 'Nuansa kartu pos lama dengan tepian perangko klasik.',
  cute: 'Aksen lembut dan ornamen tepi melengkung manis.',
  animals: 'Tema hewan lucu dan corak alam yang hangat.',
  art: 'Nuansa lukisan, kanvas galeri, dan pameran seni.',
  movie: 'Gaya tiket bioskop, rol film, dan potongan layar lebar.',
  minimal: 'Garis tepi bersih dengan fokus penuh pada potret.',
};

export function FeaturedFramesSection({
  frames,
  onOpenCatalog,
}: FeaturedFramesSectionProps) {
  const genres = GENRE_ORDER.filter((g): g is FrameGenre => g !== 'all');

  return (
    <section
      id="genre-categories"
      className="section-block section-concerto"
      aria-labelledby="genres-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <h2 id="genres-heading" className="section-title">
              Frame
            </h2>
            <p className="section-desc">
              Pilih kategori frame yang sesuai dengan suasana foto Anda untuk membuka katalog lengkap.
            </p>
          </div>
          <button
            type="button"
            className="header-shutter-pill"
            onClick={() => onOpenCatalog('all')}
          >
            <span>Buka Katalog Lengkap</span>
            <span className="header-shutter-badge" aria-hidden="true">
              <span className="shutter-icon-stack">
                <svg className="shutter-icon-default" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
                  <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
                  <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
                  <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
                </svg>
                <svg className="shutter-icon-camera" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12H19M19 12L13 6M19 12L13 18"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </button>
        </div>

        <div className="genre-portrait-grid">
          {genres.map((genre) => {
            const genreFrames = frames.filter((f) => f.genre === genre).slice(0, 3);
            if (genreFrames.length === 0) return null;

            // Put wider multi-column layouts in the center when available so the fan looks balanced
            const ordered = [...genreFrames].sort((a, b) => {
              const rank = (layout: FrameTemplate['layout']) =>
                layout === 'grid-2x2' || layout === 'grid-5' || layout === 'grid-6'
                  ? 1
                  : layout === 'strip-4' || layout === 'strip-2'
                    ? 0
                    : 2;
              return rank(a.layout) - rank(b.layout);
            });

            return (
              <button
                key={genre}
                type="button"
                className="genre-showcase-card"
                onClick={() => onOpenCatalog(genre)}
              >
                <div className="genre-fan-backdrop">
                  {ordered.map((frame, idx) => (
                    <div
                      key={frame.id}
                      className={`genre-fan-item genre-fan-pos-${idx}`}
                    >
                      <FramePreviewCanvas
                        frame={frame}
                        scale={0.18}
                        showDate={false}
                        ariaLabel={`Contoh frame ${frame.name}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="genre-showcase-footer">
                  <div className="genre-showcase-text">
                    <strong className="genre-showcase-title">{GENRE_LABELS[genre]}</strong>
                    <span className="genre-showcase-desc">{GENRE_DESCRIPTIONS[genre]}</span>
                  </div>
                  <span className="genre-showcase-cta">Lihat Frame</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
