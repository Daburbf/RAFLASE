import { useEffect, useRef, useState } from 'react';
import { GENRE_LABELS, LAYOUT_SPECS } from '../data/frames';
import type { FrameTemplate } from '../types/booth';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface CurvedFrameCarouselProps {
  frames: FrameTemplate[];
  selectedFrameId: string;
  onSelectFrame: (frame: FrameTemplate) => void;
}

/**
 * 3D Concave Panoramic Carousel:
 * - Outer left/right cards angle inward and scale taller (matching the concave ribbon silhouette).
 * - Smooth continuous rotation with Pause/Play control (R-39) and prefers-reduced-motion respect.
 * - Hovering or focusing any card pauses rotation and pops that card forward facing the user.
 */
export function CurvedFrameCarousel({
  frames,
  selectedFrameId,
  onSelectFrame,
}: CurvedFrameCarouselProps) {
  const count = frames.length;
  const [phase, setPhase] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const lastTimeRef = useRef<number | null>(null);
  const isPausedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setIsReducedMotion(mq.matches);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    isPausedRef.current = hoveredIndex !== null || isReducedMotion;
  }, [hoveredIndex, isReducedMotion]);

  useEffect(() => {
    if (count === 0) return;
    let rafId = 0;

    const tick = (now: number) => {
      if (lastTimeRef.current !== null && !isPausedRef.current) {
        const dt = Math.min((now - lastTimeRef.current) / 1000, 0.08);
        setPhase((prev) => (prev + dt * 0.26) % count);
      }
      lastTimeRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [count]);

  // Compute signed shortest circular offset in [-count/2, count/2]
  const getSignedOffset = (index: number): number => {
    let diff = (index - phase) % count;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div
      className="curved-carousel-root"
      aria-roledescription="carousel"
      aria-label="Frame paling populer"
    >
      <div className="curved-stage-viewport">
        <div className="curved-stage-track">
          {frames.map((frame, index) => {
            const offset = getSignedOffset(index);
            const absOffset = Math.abs(offset);
            const isHovered = hoveredIndex === index;
            const isSelected = frame.id === selectedFrameId;
            const isVisible = absOffset <= 3.6;

            // Concave cylinder geometry:
            // Keep all cards strictly at positive Z (> 0) so center cards are always clickable in 3D hit-testing
            const spacingX = 192;
            const translateX = offset * spacingX;
            const curveFactor = Math.min(absOffset, 3.5);
            const rotateY = -offset * 12.5;
            const translateZ = 24 + curveFactor * curveFactor * 22;
            const baseScale = 0.88 + curveFactor * 0.085;
            const opacity = absOffset > 3.15 ? Math.max(0, 1 - (absOffset - 3.15) * 2.2) : 1;

            const baseTransform = `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${baseScale})`;
            const hoverTransform = `translate3d(${translateX}px, -14px, 260px) rotateY(0deg) scale(1.06)`;

            const zIndex = isHovered ? 80 : Math.round(20 + curveFactor * 4);

            return (
              <button
                key={frame.id}
                type="button"
                className={`curved-card ${isHovered ? 'is-hovered' : ''} ${
                  isSelected ? 'is-selected' : ''
                }`}
                style={{
                  transform: isHovered ? hoverTransform : baseTransform,
                  opacity: isVisible ? opacity : 0,
                  zIndex,
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex((prev) => (prev === index ? null : prev))}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex((prev) => (prev === index ? null : prev))}
                onClick={() => onSelectFrame(frame)}
                aria-label={`Pakai frame ${frame.name}, genre ${GENRE_LABELS[frame.genre]}`}
              >
                <span className="curved-card-notch">{LAYOUT_SPECS[frame.layout].shortLabel}</span>

                <div className="curved-card-canvas">
                  <FramePreviewCanvas
                    frame={frame}
                    scale={0.18}
                    showDate={false}
                    ariaLabel={`Pratinjau ${frame.name}`}
                  />
                </div>

                <div className="curved-card-overlay">
                  <span className="curved-card-genre">{GENRE_LABELS[frame.genre]}</span>
                  <strong className="curved-card-title">{frame.name}</strong>
                  <span className="curved-card-cta">
                    {isSelected ? 'Sedang Dipakai' : 'Pakai Frame'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
