import { useEffect, useMemo, useRef, useState } from 'react';
import { GENRE_LABELS, GENRE_ORDER, LAYOUT_ORDER, LAYOUT_SPECS } from '../data/frames';
import type { FrameGenre, FrameLayout, FrameTemplate } from '../types/booth';
import { CustomSelect } from './CustomSelect';
import { FrameCard } from './FrameCard';
import { SlidingTabs } from './SlidingTabs';

interface FramesCatalogPageProps {
  frames: FrameTemplate[];
  selectedFrameId: string;
  initialGenre: 'all' | FrameGenre;
  onGenreChange: (genre: 'all' | FrameGenre) => void;
  onSelectFrameAndGoStudio: (frame: FrameTemplate) => void;
  onAddCustomFrame: (frame: FrameTemplate) => void;
}

type SortOption = 'featured' | 'name-asc' | 'newest';

export function FramesCatalogPage({
  frames,
  selectedFrameId,
  initialGenre,
  onGenreChange,
  onSelectFrameAndGoStudio,
  onAddCustomFrame,
}: FramesCatalogPageProps) {
  const [activeGenre, setActiveGenre] = useState<'all' | FrameGenre>(initialGenre);
  const [activeLayout, setActiveLayout] = useState<'all' | FrameLayout>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [modalOpen, setModalOpen] = useState(false);

  // Custom PNG frame modal state
  const [customName, setCustomName] = useState('');
  const [customGenre, setCustomGenre] = useState<FrameGenre>('minimal');
  const [customLayout, setCustomLayout] = useState<FrameLayout>('strip-4');
  const [customFileUrl, setCustomFileUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const catalogLayoutRef = useRef<HTMLDivElement>(null);

  const resetScrollToCatalogTop = () => {
    const layoutEl = catalogLayoutRef.current;
    if (!layoutEl) return;
    const rect = layoutEl.getBoundingClientRect();
    if (rect.top < 86) {
      const targetTop = Math.max(0, window.scrollY + rect.top - 86);
      window.scrollTo({ top: targetTop, behavior: 'instant' });
    }
  };

  useEffect(() => {
    setActiveGenre(initialGenre);
  }, [initialGenre]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleSelectGenre = (genre: 'all' | FrameGenre) => {
    resetScrollToCatalogTop();
    setActiveGenre(genre);
    onGenreChange(genre);
  };

  const filteredFrames = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase().replace(/\bw2e\b/g, 'wave to earth');

    const matches = frames.filter((frame) => {
      const matchesGenre = activeGenre === 'all' || frame.genre === activeGenre;
      const matchesLayout = activeLayout === 'all' || frame.layout === activeLayout;
      const matchesSearch =
        normalizedQuery.length === 0 ||
        frame.name.toLowerCase().includes(normalizedQuery) ||
        frame.headerTitle?.toLowerCase().includes(normalizedQuery) ||
        frame.description.toLowerCase().includes(normalizedQuery) ||
        GENRE_LABELS[frame.genre].toLowerCase().includes(normalizedQuery);
      return matchesGenre && matchesLayout && matchesSearch;
    });

    if (sortBy === 'name-asc') {
      return [...matches].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    }
    if (sortBy === 'newest') {
      return [...matches].reverse();
    }
    // 'featured': featured first, then catalog order
    return [...matches].sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
  }, [frames, activeGenre, activeLayout, searchQuery, sortBy]);

  const processUploadedFrameFile = (file: File | undefined) => {
    setCustomError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setCustomError('Pilih file gambar PNG, SVG, atau WebP yang valid.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomFileUrl(reader.result);
        setCustomFileName(file.name);
      }
    };
    reader.onerror = () => {
      setCustomError('File gagal dibaca. Coba pilih ulang.');
    };
    reader.readAsDataURL(file);
  };

  const handleCustomFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processUploadedFrameFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDropFile = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDraggingFile(false);
    processUploadedFrameFile(event.dataTransfer.files?.[0]);
  };

  const handleSaveCustomFrame = (event: React.FormEvent) => {
    event.preventDefault();
    if (!customFileUrl) {
      setCustomError('Unggah file frame terlebih dahulu.');
      return;
    }

    const name = customName.trim() || 'Frame Kustom';
    const newFrame: FrameTemplate = {
      id: `custom-${Date.now()}`,
      name,
      genre: customGenre,
      layout: customLayout,
      description: 'Frame kustom yang dimuat langsung dari perangkat Anda.',
      backgroundColor: '#D9D9D8',
      accentColor: '#2A4D88',
      textColor: '#2A4D88',
      footerLabel: '',
      pattern: 'solid',
      overlayUrl: customFileUrl,
      isCustomUpload: true,
    };

    onAddCustomFrame(newFrame);
    setModalOpen(false);
    setCustomName('');
    setCustomFileUrl(null);
    setCustomFileName(null);
    setCustomError(null);
  };

  const resetAllFilters = () => {
    handleSelectGenre('all');
    setActiveLayout('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section className="catalog-page" aria-labelledby="catalog-heading">
      <div className="container">
        <div className="catalog-topbar">
          <div className="catalog-title-group">
            <div>
              <h1 id="catalog-heading" className="catalog-title">
                Katalog Frame
              </h1>

            </div>
          </div>
        </div>

        <div className="catalog-layout" ref={catalogLayoutRef}>
          {/* Sidebar / Genre navigation */}
          <aside className="catalog-sidebar" aria-label="Daftar genre frame">
            <span className="control-label catalog-sidebar-title">Genre Frame</span>
            <div className="catalog-genre-list" role="tablist" aria-label="Filter genre">
              {GENRE_ORDER.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  role="tab"
                  aria-selected={activeGenre === genre}
                  className={`catalog-genre-item ${activeGenre === genre ? 'active' : ''}`}
                  onClick={() => handleSelectGenre(genre)}
                >
                  <span>{GENRE_LABELS[genre]}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Catalog Content */}
          <div className="catalog-main">
            <div className="catalog-filter-bar">
              <div className="catalog-search-wrap">
                <label htmlFor="frame-search-input" className="sr-only">
                  Cari nama frame atau genre
                </label>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="search-icon-left"
                >
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 20L16.2 16.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  id="frame-search-input"
                  type="text"
                  className="text-input catalog-search-input"
                  placeholder="Cari frame"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    aria-label="Hapus pencarian"
                    onClick={() => setSearchQuery('')}
                  >
                    &times;
                  </button>
                )}
              </div>

              <div className="catalog-controls-right">
                <CustomSelect
                  id="catalog-sort-select"
                  ariaLabel="Urutkan frame"

                  value={sortBy}
                  options={[
                    { value: 'featured', label: 'Paling Populer' },
                    { value: 'name-asc', label: 'Nama A-Z' },
                    { value: 'newest', label: 'Terbaru' },
                  ]}
                  onChange={(val) => setSortBy(val as SortOption)}
                />
              </div>
            </div>

            <div className="gallery-subbar catalog-layout-bar">
              <SlidingTabs
                ariaLabel="Filter ukuran layout"
                variant="light-pill"
                value={activeLayout}
                options={[
                  { value: 'all', label: 'Semua Layout' },
                  ...LAYOUT_ORDER.map((layoutId) => ({
                    value: layoutId,
                    label: LAYOUT_SPECS[layoutId].shortLabel,
                  })),
                ]}
                onChange={(val) => {
                  resetScrollToCatalogTop();
                  setActiveLayout(val as 'all' | FrameLayout);
                }}
              />

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(true)}
              >
                Pakai Frame Sendiri
              </button>
            </div>

            {filteredFrames.length === 0 ? (
              <div className="empty-state-box">
                <p>
                  Tidak ada frame yang cocok dengan pencarian atau filter saat ini.
                </p>
                <button type="button" className="btn btn-secondary" onClick={resetAllFilters}>
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="frame-grid">
                {filteredFrames.map((frame) => (
                  <FrameCard
                    key={frame.id}
                    frame={frame}
                    isSelected={frame.id === selectedFrameId}
                    onSelect={onSelectFrameAndGoStudio}
                    headingLevel="h2"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-frame-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form className="modal-card" onSubmit={handleSaveCustomFrame}>
            <div className="modal-header">
              <div>
                <h2 id="custom-frame-title" className="modal-title">
                  Pakai Frame Sendiri
                </h2>
                <p className="modal-subtitle">
                  Unggah desain transparan agar foto terlihat di balik jendela frame.
                </p>
              </div>
            </div>

            <div className="studio-field">
              <span className="control-label">File Frame</span>
              <label
                htmlFor="custom-frame-file"
                className={`file-dropzone ${isDraggingFile ? 'is-dragging' : ''} ${
                  customFileUrl ? 'has-file' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={handleDropFile}
              >
                {customFileUrl ? (
                  <div className="file-dropzone-preview">
                    <img src={customFileUrl} alt="Pratinjau frame kustom" />
                    <div className="file-dropzone-meta">
                      <strong>{customFileName ?? 'Frame dipilih'}</strong>
                      <span>Klik untuk mengganti file</span>
                    </div>
                  </div>
                ) : (
                  <div className="file-dropzone-empty">
                    <span className="file-dropzone-icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                        <rect
                          x="3.5"
                          y="4.5"
                          width="17"
                          height="15"
                          rx="3.5"
                          fill="currentColor"
                          fillOpacity="0.14"
                          stroke="currentColor"
                          strokeWidth="1.75"
                        />
                        <path
                          d="M12 15V8.5M12 8.5L9 11.5M12 8.5L15 11.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <strong>Klik atau tarik file frame ke sini</strong>
                    <span>Mendukung PNG transparan, SVG, atau WebP</span>
                  </div>
                )}
              </label>
              <input
                id="custom-frame-file"
                type="file"
                accept="image/png,image/svg+xml,image/webp"
                className="sr-only"
                onChange={handleCustomFileChange}
              />
            </div>

            <div className="studio-field">
              <label htmlFor="custom-frame-name" className="control-label">
                Nama Frame
              </label>
              <input
                id="custom-frame-name"
                type="text"
                className="text-input"
                placeholder="Misal: Frame Band Indie 2026"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>

            <div className="modal-two-col">
              <div className="studio-field">
                <label htmlFor="custom-frame-genre" className="control-label">
                  Genre
                </label>
                <CustomSelect
                  id="custom-frame-genre"
                  ariaLabel="Pilih genre frame"
                  value={customGenre}
                  options={GENRE_ORDER.filter((g): g is FrameGenre => g !== 'all').map((genre) => ({
                    value: genre,
                    label: GENRE_LABELS[genre],
                  }))}
                  onChange={(val) => setCustomGenre(val as FrameGenre)}
                />
              </div>

              <div className="studio-field">
                <label htmlFor="custom-frame-layout" className="control-label">
                  Ukuran Layout
                </label>
                <CustomSelect
                  id="custom-frame-layout"
                  ariaLabel="Pilih ukuran layout"
                  value={customLayout}
                  options={LAYOUT_ORDER.filter(id => id !== 'meme-4').map((layoutId) => ({
                    value: layoutId,
                    label: LAYOUT_SPECS[layoutId].label,
                    meta: `${LAYOUT_SPECS[layoutId].width} Ã— ${LAYOUT_SPECS[layoutId].height} px`,
                  }))}
                  onChange={(val) => setCustomLayout(val as FrameLayout)}
                />
              </div>
            </div>

            {customError && <div className="status-banner">{customError}</div>}

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalOpen(false)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary modal-submit-btn" disabled={!customFileUrl}>
                Gunakan di Studio
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
