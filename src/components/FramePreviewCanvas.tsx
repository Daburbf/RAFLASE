import { useEffect, useRef } from 'react';
import { LAYOUT_SPECS } from '../data/frames';
import type { FrameTemplate, PhotoAdjustment, PhotoFilterId } from '../types/booth';
import { renderPhotoStripToCanvas } from '../utils/canvasRenderer';

interface FramePreviewCanvasProps {
  frame: FrameTemplate;
  photos?: Array<string | null>;
  filterId?: PhotoFilterId;
  photoAdjustments?: Array<PhotoAdjustment | undefined>;
  stickerScale?: number;
  caption?: string;
  showDate?: boolean;
  scale?: number;
  className?: string;
  ariaLabel?: string;
}

export function FramePreviewCanvas({
  frame,
  photos = [],
  filterId = 'none',
  photoAdjustments,
  stickerScale = 1,
  caption,
  showDate = true,
  scale = 0.25,
  className,
  ariaLabel,
}: FramePreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = LAYOUT_SPECS[frame.layout];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    void renderPhotoStripToCanvas(canvas, {
      frame,
      photos,
      filterId,
      photoAdjustments,
      stickerScale,
      caption,
      showDate,
      scale,
    }).catch(() => {
      if (!cancelled) {
        // Keep previous canvas state if an image fails to load
      }
    });

    return () => {
      cancelled = true;
    };
  }, [frame, photos, filterId, photoAdjustments, stickerScale, caption, showDate, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={Math.round(spec.width * scale)}
      height={Math.round(spec.height * scale)}
      className={className}
      role="img"
      aria-label={ariaLabel ?? `Pratinjau frame ${frame.name}`}
    />
  );
}
