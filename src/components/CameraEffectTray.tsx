import { useState } from 'react';
import { CAMERA_EFFECTS } from '../data/effects';
import type { CameraEffectId } from '../types/booth';

interface CameraEffectTrayProps {
  activeEffectId: CameraEffectId;
  onSelectEffect: (id: CameraEffectId) => void;
  trackerStatus: 'idle' | 'loading' | 'ready' | 'error';
  detectedFaceCount: number;
}

function EffectBubbleVisual({ id }: { id: CameraEffectId }) {
  switch (id) {
    case 'none':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="#F4F6F9" strokeWidth="1.9" />
          <path d="M6.5 17.5L17.5 6.5" stroke="#F4F6F9" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'rosy-glow':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 38% 38%, #FFE4EC 0%, #F47296 58%, #BE185D 100%)' }}
        />
      );
    case 'peach-blush':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 38% 38%, #FFEDD5 0%, #FB923C 56%, #C2410C 100%)' }}
        />
      );
    case 'sunkissed':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 30% 30%, #FEF3C7 0%, #F59E0B 52%, #B45309 100%)' }}
        />
      );
    case 'cheek-glitter':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 40% 35%, #FFFFFF 0%, #C4B5FD 48%, #4F46E5 100%)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4L13.5 9.5L19 11L13.5 12.5L12 18L10.5 12.5L5 11L10.5 9.5L12 4Z" fill="#FFFFFF" />
          </svg>
        </span>
      );
    case 'eye-pearls':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #334155 0%, #1E293B 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="9.5" cy="12" r="3" fill="#F8FAFC" />
            <circle cx="15" cy="9" r="2" fill="#E2E8F0" />
            <circle cx="14.5" cy="15" r="1.7" fill="#CBD5E1" />
          </svg>
        </span>
      );
    case 'soft-contour':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #F5E6D3 0%, #B47B56 60%, #5C3A21 100%)' }}
        />
      );
    case 'berry-lips':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 40% 35%, #FDA4AF 0%, #BE123C 62%, #4C0519 100%)' }}
        />
      );
    case 'cheek-heart':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #FCE7F3 0%, #F472B6 100%)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 18.2C12 18.2 5.5 14 5.5 9.8C5.5 7.7 7.1 6.2 9.1 6.2C10.4 6.2 11.4 6.9 12 7.8C12.6 6.9 13.6 6.2 14.9 6.2C16.9 6.2 18.5 7.7 18.5 9.8C18.5 14 12 18.2 12 18.2Z"
              fill="#9D174D"
            />
          </svg>
        </span>
      );
    case 'crying':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #BAE6FD 0%, #38BDF8 55%, #1D4ED8 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 4.5C12 4.5 6.5 11.2 6.5 14.8C6.5 17.8 9 20 12 20C15 20 17.5 17.8 17.5 14.8C17.5 11.2 12 4.5 12 4.5Z"
              fill="#F0F9FF"
              fillOpacity="0.9"
            />
          </svg>
        </span>
      );
    case 'anime-blush':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'radial-gradient(circle at 50% 50%, #FBCFE8 0%, #F472B6 75%, #DB2777 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7.5 15L9.5 9M11.5 15L13.5 9M15.5 15L17.5 9"
              stroke="#9D174D"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    case 'anime-angry':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #FEE2E2 0%, #F87171 55%, #B91C1C 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5.5 10.5Q10.5 10.5 10.5 5.5M18.5 10.5Q13.5 10.5 13.5 5.5M18.5 13.5Q13.5 13.5 13.5 18.5M5.5 13.5Q10.5 13.5 10.5 18.5"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    case 'studio-shades':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #334155 0%, #0F172A 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2.5" y="9" width="8" height="6" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="13.5" y="9" width="8" height="6" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1.2" />
            <path d="M10.5 11H13.5" stroke="#CBD5E1" strokeWidth="1.3" />
          </svg>
        </span>
      );
    case 'y2k-shades':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #60A5FA 0%, #7C94B8 55%, #F472B6 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2.5" y="9.5" width="8" height="5" rx="1.8" fill="rgba(255,255,255,0.28)" stroke="#FFFFFF" strokeWidth="1.2" />
            <rect x="13.5" y="9.5" width="8" height="5" rx="1.8" fill="rgba(255,255,255,0.28)" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M10.5 11.5H13.5" stroke="#FFFFFF" strokeWidth="1.2" />
          </svg>
        </span>
      );
    case 'clear-glasses':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="7.5" cy="12" r="3.6" stroke="#A16207" strokeWidth="1.5" />
            <circle cx="16.5" cy="12" r="3.6" stroke="#A16207" strokeWidth="1.5" />
            <path d="M11.1 12H12.9" stroke="#A16207" strokeWidth="1.4" />
          </svg>
        </span>
      );
    case 'cateye-shades':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #27272A 0%, #09090B 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2.5 9.5L10.2 11L9.4 14.5C7 15.2 4.2 13.8 2.5 9.5Z" fill="#F8FAFC" fillOpacity="0.22" stroke="#F8FAFC" strokeWidth="1.2" />
            <path d="M21.5 9.5L13.8 11L14.6 14.5C17 15.2 19.8 13.8 21.5 9.5Z" fill="#F8FAFC" fillOpacity="0.22" stroke="#F8FAFC" strokeWidth="1.2" />
            <path d="M10.2 11.2H13.8" stroke="#F8FAFC" strokeWidth="1.2" />
          </svg>
        </span>
      );
    case 'christmas-velvet':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #E11D48 0%, #881337 100%)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 17C6 13.4 8.7 11 12 11C15.3 11 18 13.4 18 17" stroke="#FDA4AF" strokeWidth="2" strokeLinecap="round" />
            <path d="M8.8 11.5L6.8 6.5M15.2 11.5L17.2 6.5" stroke="#FDE68A" strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        </span>
      );
    case 'knit-beanie':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #3B5E98 0%, #162B50 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 14C5 9.8 8.1 7 12 7C15.9 7 19 9.8 19 14H5Z" fill="#CBD5E1" fillOpacity="0.3" stroke="#F8FAFC" strokeWidth="1.5" />
            <rect x="4" y="13.5" width="16" height="3.8" rx="1.6" fill="#F8FAFC" />
          </svg>
        </span>
      );
    case 'satin-ribbon':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #F472B6 0%, #9D174D 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <ellipse cx="8.5" cy="12" rx="4" ry="2.5" transform="rotate(-14 8.5 12)" fill="#FCE7F3" />
            <ellipse cx="15.5" cy="12" rx="4" ry="2.5" transform="rotate(14 15.5 12)" fill="#FCE7F3" />
            <circle cx="12" cy="12" r="1.8" fill="#831843" />
          </svg>
        </span>
      );
    case 'gold-crown':
      return (
        <span
          className="ig-swatch-fill"
          style={{ background: 'linear-gradient(135deg, #FDE047 0%, #B45309 100%)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 17L4 9L9 12L12 7L15 12L20 9L19 17H5Z" fill="#FEF9C3" stroke="#713F12" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        </span>
      );
  }
}

export function CameraEffectTray({
  activeEffectId,
  onSelectEffect,
  trackerStatus,
  detectedFaceCount,
}: CameraEffectTrayProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeEffect = CAMERA_EFFECTS.find((e) => e.id === activeEffectId);

  return (
    <div className={`ig-effect-dock ${isOpen ? 'is-open' : 'is-collapsed'}`} aria-label="Pilih filter wajah">
      <div className="ig-effect-bar-top">
        <button
          type="button"
          className="ig-effect-toggle-btn"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`ig-toggle-chevron ${isOpen ? 'is-down' : ''}`}
          >
            <path
              d="M6 15L12 9L18 15"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {isOpen
              ? 'Tutup'
              : activeEffectId !== 'none'
                ? `Filter Wajah: ${activeEffect?.label}`
                : 'Filter Wajah'}
          </span>
        </button>

        {activeEffectId !== 'none' && (
          <span className="ig-effect-pill">
            {trackerStatus === 'loading' && 'Menyiapkan pelacak...'}
            {trackerStatus === 'ready' &&
              detectedFaceCount > 0 &&
              `${activeEffect?.label} · ${detectedFaceCount} wajah`}
            {trackerStatus === 'ready' &&
              detectedFaceCount === 0 &&
              `${activeEffect?.label} · Arahkan wajah`}
            {trackerStatus === 'error' && 'Pelacak gagal dimuat'}
          </span>
        )}
      </div>

      <div className="ig-effect-drawer" aria-hidden={!isOpen}>
        <div className="ig-effect-scroll" role="listbox" aria-label="Daftar filter wajah">
          {CAMERA_EFFECTS.map((effect) => {
            const isActive = effect.id === activeEffectId;
            return (
              <button
                key={effect.id}
                type="button"
                role="option"
                tabIndex={isOpen ? 0 : -1}
                aria-selected={isActive}
                aria-label={effect.label}
                title={effect.label}
                className={`ig-effect-bubble ${isActive ? 'is-active' : ''} ${
                  effect.id === 'none' ? 'is-none' : ''
                }`}
                onClick={() => onSelectEffect(effect.id)}
              >
                <EffectBubbleVisual id={effect.id} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
