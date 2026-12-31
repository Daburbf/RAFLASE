import { DEFAULT_FRAMES } from '../data/frames';
import type { FrameGenre } from '../types/booth';
import { BrandLogo } from './BrandLogo';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface FooterProps {
  showClosingCta?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateCatalog: (genre?: 'all' | FrameGenre) => void;
  onNavigateStudio: () => void;
}

const POPULAR_GENRES: Array<{ id: FrameGenre; label: string }> = [
  { id: 'meme', label: 'Meme' },
  { id: 'anime', label: 'Anime' },
  { id: 'music-band', label: 'Music / Band' },
  { id: 'retro', label: 'Retro' },
  { id: 'art', label: 'Art' },
  { id: 'movie', label: 'Movie' },
];

const MORE_GENRES: Array<{ id: FrameGenre; label: string }> = [
  { id: 'playful', label: 'Playful' },
  { id: 'cute', label: 'Cute' },
  { id: 'animals', label: 'Animals' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'minimal', label: 'Minimal' },
];

export function Footer({
  showClosingCta = true,
  onNavigateHome,
  onNavigateCatalog,
  onNavigateStudio,
}: FooterProps) {
  const stripPrimary = DEFAULT_FRAMES[0];
  const stripSecondary = DEFAULT_FRAMES.find((f) => f.id === 'retro-35mm-film') ?? DEFAULT_FRAMES[1];

  return (
    <>
      {showClosingCta && (
        <section className="cta-editorial-band" aria-labelledby="cta-closing-heading">
          <div className="container">
            <div className="cta-editorial-grid">
              <div className="cta-editorial-copy">
                <h2 id="cta-closing-heading" className="cta-editorial-title">
                  Mulai sesi fotomu di RAFLASE.
                </h2>
                <p className="cta-editorial-desc">
                  Pilih frame, atur timer atau unggah dari galeri, lalu simpan hasilnya langsung ke
                  perangkat Anda.
                </p>
                <div className="cta-editorial-actions">
                  <button
                    type="button"
                    className="header-shutter-pill"
                    onClick={onNavigateStudio}
                  >
                    <span>Buka Studio Foto</span>
                    <span className="header-shutter-badge" aria-hidden="true">
                      <span className="shutter-icon-stack">
                        <svg className="shutter-icon-default" width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
                          <circle cx="12" cy="12" r="3" fill="currentColor" />
                        </svg>
                        <svg className="shutter-icon-camera" width="15" height="15" viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="6.5" width="18" height="13" rx="3.5" stroke="currentColor" strokeWidth="2" />
                          <path d="M8.5 6.5L10 4.5H14L15.5 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="13" r="3" fill="currentColor" />
                        </svg>
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="cta-text-link"
                    onClick={() => onNavigateCatalog('all')}
                  >
                    Lihat koleksi frame
                  </button>
                </div>
              </div>

              <div className="cta-strips-visual" aria-hidden="true">
                <div className="cta-strip-card cta-strip-back">
                  <FramePreviewCanvas frame={stripSecondary} scale={0.16} showDate={false} />
                </div>
                <div className="cta-strip-card cta-strip-front">
                  <FramePreviewCanvas frame={stripPrimary} scale={0.18} showDate={false} />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <button
                type="button"
                className="footer-brand-word"
                aria-label="RAFLASE Kembali ke atas"
                onClick={() => onNavigateHome('top')}
              >
                <BrandLogo size="lg" />
              </button>
              <p className="footer-brand-desc">
                Studio photobooth online dengan beragam pilihan frame dan filter wajah, siap pakai
                langsung dari browser.
              </p>
              <div className="footer-social-row" aria-label="Media sosial RAFLASE">
                {/* TODO: Ganti URL dengan tautan akun resmi RAFLASE */}
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Instagram RAFLASE"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href="https://threads.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Threads RAFLASE"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M15.8 11.4C15.5 8.9 14.1 7.6 11.9 7.6C10.1 7.6 8.9 8.5 8.4 9.7M16.1 12.1C16.1 15.2 14.4 16.9 11.8 16.9C9.8 16.9 8.4 15.8 8.4 14.2C8.4 12.6 9.8 11.6 12.1 11.6C13.6 11.6 14.9 11.9 16.1 12.5M19.8 12C19.8 16.4 16.4 20 12 20C7.6 20 4.2 16.5 4.2 12C4.2 7.5 7.6 4 12 4C16.2 4 19.5 7.1 19.8 11.3C19.9 13.6 18.6 15.2 17 15.2C16.3 15.2 15.9 14.8 15.9 14.1"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="X RAFLASE"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M4.5 4L10.7 12.6L4.2 20H6.7L11.9 14.1L16.2 20H19.8L13.2 10.9L19.2 4H16.8L12.1 9.4L8.1 4H4.5Z"
                      fill="currentColor"
                    />
                  </svg>
                </a>
              </div>
            </div>

            <div className="footer-links-cols">
              <div className="footer-col">
                <h3 className="footer-col-title">Navigasi</h3>
                <ul className="footer-col-list">
                  <li>
                    <button
                      type="button"
                      className="footer-link-btn"
                      onClick={() => onNavigateHome('top')}
                    >
                      Beranda
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="footer-link-btn"
                      onClick={() => onNavigateCatalog('all')}
                    >
                      Frame
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="footer-link-btn"
                      onClick={onNavigateStudio}
                    >
                      Studio Foto
                    </button>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h3 className="footer-col-title">Genre Populer</h3>
                <ul className="footer-col-list">
                  {POPULAR_GENRES.map((genre) => (
                    <li key={genre.id}>
                      <button
                        type="button"
                        className="footer-link-btn"
                        onClick={() => onNavigateCatalog(genre.id)}
                      >
                        {genre.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="footer-col">
                <h3 className="footer-col-title">Genre Lainnya</h3>
                <ul className="footer-col-list">
                  {MORE_GENRES.map((genre) => (
                    <li key={genre.id}>
                      <button
                        type="button"
                        className="footer-link-btn"
                        onClick={() => onNavigateCatalog(genre.id)}
                      >
                        {genre.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© 2026 RAFLASE.</span>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => onNavigateHome('top')}
            >
              Kembali ke atas
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
