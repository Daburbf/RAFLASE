import { GENRE_LABELS, LAYOUT_SPECS } from '../data/frames';
import type { FrameGenre, FrameTemplate } from '../types/booth';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface FeaturedFramesSectionProps {
  frames: FrameTemplate[];
  onSelectFrame: (frame: FrameTemplate) => void;
  onOpenCatalog: (initialGenre?: 'all' | FrameGenre) => void;
}

export function FeaturedFramesSection({
  frames,
  onSelectFrame,
  onOpenCatalog,
}: FeaturedFramesSectionProps) {
  const popularFrames = frames.filter((f) => f.isFeatured).slice(0, 6);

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
              Frame Populer
            </h2>
            <p className="section-desc">
              Pilihan frame paling populer yang siap langsung dipakai untuk sesi fotomu.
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
          {popularFrames.map((frame) => {
            const layoutSpec = LAYOUT_SPECS[frame.layout];

            return (
              <button
                key={frame.id}
                type="button"
                className="genre-showcase-card"
                onClick={() => onSelectFrame(frame)}
              >
                <div className="genre-fan-backdrop">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={`${frame.id}-${idx}`}
                      className={`genre-fan-item genre-fan-pos-${idx}`}
                    >
                      <FramePreviewCanvas
                        frame={frame}
                        scale={0.18}
                        showDate={false}
                        ariaLabel={`Pratinjau frame ${frame.name}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="genre-showcase-footer">
                  <div className="genre-showcase-text">
                    <strong className="genre-showcase-title">{frame.name}</strong>
                    <span className="genre-showcase-desc">
                      {GENRE_LABELS[frame.genre]} • {layoutSpec.shortLabel} ({layoutSpec.shotCount} Slot)
                    </span>
                  </div>
                  <span className="genre-showcase-cta">Pakai Frame</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
