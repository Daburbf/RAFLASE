import { useState } from 'react';
import type { AppPage } from '../App';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentPage: AppPage;
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
  onNavigateStudio: () => void;
}

export function Header({
  currentPage,
  onNavigateHome,
  onNavigateCatalog,
  onNavigateStudio,
}: HeaderProps) {
  const [isSnapping, setIsSnapping] = useState(false);

  const handleShutterClick = () => {
    setIsSnapping(true);
    window.setTimeout(() => setIsSnapping(false), 380);
    onNavigateStudio();
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner header-balanced">
          {/* Left: Brand Logo */}
          <a
            href="#/"
            className="brand-mark"
            aria-label="RAFLASE Beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
          >
            <BrandLogo size="md" />
          </a>

          {/* Center: Desktop Navigation */}
          <nav className="nav-desktop nav-centered" aria-label="Navigasi utama">
            <button
              type="button"
              className={`nav-link nav-btn ${currentPage === 'home' ? 'active' : ''}`}
              onClick={onNavigateHome}
            >
              Beranda
            </button>
            <button
              type="button"
              className={`nav-link nav-btn ${currentPage === 'catalog' ? 'active' : ''}`}
              onClick={onNavigateCatalog}
            >
              Frame
            </button>
            <button
              type="button"
              className={`nav-link nav-btn ${currentPage === 'studio' ? 'active' : ''}`}
              onClick={onNavigateStudio}
            >
              Studio Foto
            </button>
          </nav>

          {/* Right: Kinetic Shutter CTA */}
          <div className="header-actions">
            <button
              type="button"
              className={`header-shutter-pill ${isSnapping ? 'is-snapping' : ''}`}
              onClick={handleShutterClick}
            >
              <span className="header-shutter-text">Mulai Foto</span>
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
                    <circle cx="17.5" cy="9.8" r="1" fill="currentColor" />
                  </svg>
                </span>
                <span className="shutter-flash-ring" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Navigasi ponsel">
        <button
          type="button"
          className={`mobile-bnav-item ${currentPage === 'home' ? 'is-active' : ''}`}
          aria-current={currentPage === 'home' ? 'page' : undefined}
          onClick={onNavigateHome}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 10.5L12 4L20 10.5V19C20 19.8 19.3 20.5 18.5 20.5H5.5C4.7 20.5 4 19.8 4 19V10.5Z"
              stroke="currentColor"
              strokeWidth="1.85"
              strokeLinejoin="round"
            />
            <path d="M9.5 20.5V14H14.5V20.5" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" />
          </svg>
          <span>Beranda</span>
        </button>

        <button
          type="button"
          className={`mobile-bnav-item ${currentPage === 'catalog' ? 'is-active' : ''}`}
          aria-current={currentPage === 'catalog' ? 'page' : undefined}
          onClick={onNavigateCatalog}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
            <rect x="13.2" y="4" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
            <rect x="4" y="13.2" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
            <rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
          </svg>
          <span>Frame</span>
        </button>

        <button
          type="button"
          className={`mobile-bnav-item ${currentPage === 'studio' ? 'is-active' : ''}`}
          aria-current={currentPage === 'studio' ? 'page' : undefined}
          onClick={onNavigateStudio}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="6.5" width="18" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.85" />
            <path d="M8.5 6.5L10 4.5H14L15.5 6.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.85" />
          </svg>
          <span>Studio</span>
        </button>
      </nav>
    </>
  );
}
