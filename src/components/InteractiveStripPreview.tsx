import { useRef, useState } from 'react';
import { frameLayout } from '../data/frames';
import type { FrameTemplate, PhotoAdjustment, PhotoFilterId } from '../types/booth';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface InteractiveStripPreviewProps {
  frame: FrameTemplate;
  photos: Array<string | null>;
  filterId: PhotoFilterId;
  photoAdjustments: PhotoAdjustment[];
  activeSlot: number;
  stickerScale: number;
  caption: string;
  showDate: boolean;
  onSelectSlot: (index: number) => void;
  onUpdateAdjustment: (index: number, patch: Partial<PhotoAdjustment>) => void;
  onResetAdjustment: (index: number) => void;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function InteractiveStripPreview({
  frame,
  photos,
  filterId,
  photoAdjustments,
  activeSlot,
  stickerScale,
  caption,
  showDate,
  onSelectSlot,
  onUpdateAdjustment,
  onResetAdjustment,
}: InteractiveStripPreviewProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const spec = frameLayout(frame);
  const hasAnyPhoto = photos.some(Boolean);
  const activeHasPhoto = Boolean(photos[activeSlot]);

  const [isDragging, setIsDragging] = useState(false);

  // Track active pointers for smooth 1-finger drag + 2-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    slotIndex: number;
    startX: number;
    startY: number;
    startOffsetX: number;
    startOffsetY: number;
    startZoom: number;
    startPinchDist: number;
    slotWpx: number;
    slotHpx: number;
  } | null>(null);

  const findSlotAtPoint = (clientX: number, clientY: number): number => {
    const el = stageRef.current;
    if (!el) return -1;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return -1;
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;

    for (let i = 0; i < spec.slots.length; i += 1) {
      const s = spec.slots[i];
      if (nx >= s.x && nx <= s.x + s.w && ny >= s.y && ny <= s.y + s.h) {
        return i;
      }
    }
    return -1;
  };

  const getPinchDistance = () => {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;

    const hitSlot = findSlotAtPoint(e.clientX, e.clientY);
    if (frame.memes && (hitSlot < 0 || !photos[hitSlot])) {
      if (hitSlot >= 0) onSelectSlot(hitSlot);
      return;
    }
    const targetSlot = hitSlot >= 0 && photos[hitSlot] ? hitSlot : activeHasPhoto ? activeSlot : -1;
    if (targetSlot < 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (hitSlot >= 0 && photos[hitSlot]) {
      onSelectSlot(hitSlot);
    }

    const rect = el.getBoundingClientRect();
    const slotSpec = spec.slots[targetSlot];
    const adj = photoAdjustments[targetSlot] ?? { zoom: 1, offsetX: 0, offsetY: 0, rotate: 0 };

    gestureRef.current = {
      slotIndex: targetSlot,
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: adj.offsetX,
      startOffsetY: adj.offsetY,
      startZoom: adj.zoom,
      startPinchDist: getPinchDistance(),
      slotWpx: Math.max(40, slotSpec.w * rect.width),
      slotHpx: Math.max(40, slotSpec.h * rect.height),
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId) || !gestureRef.current) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const g = gestureRef.current;
    if (pointersRef.current.size >= 2) {
      const dist = getPinchDistance();
      if (g.startPinchDist > 10 && dist > 10) {
        const ratio = dist / g.startPinchDist;
        const nextZoom = clamp(Math.round(g.startZoom * ratio * 20) / 20, 0.75, 2.2);
        onUpdateAdjustment(g.slotIndex, { zoom: nextZoom });
      }
      return;
    }

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const nextX = clamp(Math.round(g.startOffsetX + (dx / g.slotWpx) * 100), -45, 45);
    const nextY = clamp(Math.round(g.startOffsetY + (dy / g.slotHpx) * 100), -45, 45);
    onUpdateAdjustment(g.slotIndex, { offsetX: nextX, offsetY: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      setIsDragging(false);
    } else if (gestureRef.current) {
      const remaining = Array.from(pointersRef.current.values())[0];
      const adj = photoAdjustments[gestureRef.current.slotIndex] ?? {
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        rotate: 0,
      };
      gestureRef.current = {
        ...gestureRef.current,
        startX: remaining.x,
        startY: remaining.y,
        startOffsetX: adj.offsetX,
        startOffsetY: adj.offsetY,
        startZoom: adj.zoom,
        startPinchDist: 0,
      };
    }
  };

  const currentAdj = photoAdjustments[activeSlot] ?? { zoom: 1, offsetX: 0, offsetY: 0, rotate: 0 };
  const isModified =
    currentAdj.zoom !== 1 ||
    currentAdj.offsetX !== 0 ||
    currentAdj.offsetY !== 0 ||
    currentAdj.rotate !== 0;

  return (
    <div className="interactive-preview-shell">
      <div className="preview-canvas-wrap">
        <div
          ref={stageRef}
          className={`preview-touch-stage ${hasAnyPhoto ? 'is-interactive' : ''} ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <FramePreviewCanvas
            frame={frame}
            photos={photos}
            filterId={filterId}
            photoAdjustments={photoAdjustments}
            stickerScale={stickerScale}
            caption={caption}
            showDate={showDate}
            scale={0.42}
            className="preview-canvas"
            ariaLabel={`Pratinjau strip foto dengan frame ${frame.name}`}
          />

          {!frame.isCustomUpload && !frame.memes && frame.genre !== 'minimal' && (
            <span className="print-lights" aria-hidden="true" data-genre={frame.genre}
              style={{ color: frame.paintingUrl ? '#fff0a6' : frame.accentColor }}>
              {Array.from({ length: 10 }, (_, index) => (
                <i key={index} style={{
                  left: index % 2 ? '95%' : '2%',
                  top: (7 + (index * 37) % 83) + '%',
                  animationDelay: (-index * .71) + 's',
                }} />
              ))}
            </span>
          )}

          {/* Subtle active slot highlight ring so user sees which photo they are adjusting */}
          {activeHasPhoto && spec.slots[activeSlot] && (
            <div
              className="preview-slot-focus-ring"
              aria-hidden="true"
              style={{
                left: `${spec.slots[activeSlot].x * 100}%`,
                top: `${spec.slots[activeSlot].y * 100}%`,
                width: `${spec.slots[activeSlot].w * 100}%`,
                height: `${spec.slots[activeSlot].h * 100}%`,
              }}
            />
          )}
        </div>

        {hasAnyPhoto && (
          <p className="preview-touch-hint">
            Sentuh &amp; geser foto di frame (atau cubit di HP) untuk atur posisi
          </p>
        )}
      </div>

      {/* Compact, sleek adjustment bar positioned directly below the live strip */}
      {activeHasPhoto && (
        <div className="preview-adjust-bar" aria-label={`Atur posisi foto slot ${activeSlot + 1}`}>
          <div className="preview-adjust-top">
            <div className="preview-slot-pills" role="tablist" aria-label="Pilih slot untuk diatur">
              {photos.map((photo, idx) =>
                photo ? (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={activeSlot === idx}
                    className={`preview-slot-pill ${activeSlot === idx ? 'active' : ''}`}
                    onClick={() => onSelectSlot(idx)}
                  >
                    Slot {idx + 1}
                  </button>
                ) : null
              )}
            </div>

            {isModified && (
              <button
                type="button"
                className="preview-reset-pill"
                onClick={() => onResetAdjustment(activeSlot)}
              >
                Reset
              </button>
            )}
          </div>

          <div className="preview-adjust-sliders">
            <div className="studio-range-row">
              <span className="studio-range-label">Zoom</span>
              <button
                type="button"
                className="range-step-btn"
                aria-label="Perkecil zoom"
                onClick={() =>
                  onUpdateAdjustment(activeSlot, {
                    zoom: clamp(Math.round((currentAdj.zoom - 0.1) * 100) / 100, 0.75, 2.2),
                  })
                }
              >
                -
              </button>
              <input
                type="range"
                className="studio-range"
                aria-label="Zoom foto"
                min={0.75}
                max={2.2}
                step={0.05}
                value={currentAdj.zoom}
                onChange={(e) => onUpdateAdjustment(activeSlot, { zoom: Number(e.target.value) })}
              />
              <button
                type="button"
                className="range-step-btn"
                aria-label="Perbesar zoom"
                onClick={() =>
                  onUpdateAdjustment(activeSlot, {
                    zoom: clamp(Math.round((currentAdj.zoom + 0.1) * 100) / 100, 0.75, 2.2),
                  })
                }
              >
                +
              </button>
              <strong className="studio-range-val">{Math.round(currentAdj.zoom * 100)}%</strong>
            </div>

            <div className="studio-range-row">
              <span className="studio-range-label">Kiri-Kanan</span>
              <input
                type="range"
                className="studio-range"
                aria-label="Geser foto kiri-kanan"
                min={-45}
                max={45}
                step={1}
                value={currentAdj.offsetX}
                onChange={(e) => onUpdateAdjustment(activeSlot, { offsetX: Number(e.target.value) })}
              />
              <strong className="studio-range-val">
                {currentAdj.offsetX > 0 ? `+${currentAdj.offsetX}` : currentAdj.offsetX}%
              </strong>
            </div>

            <div className="studio-range-row">
              <span className="studio-range-label">Atas-Bawah</span>
              <input
                type="range"
                className="studio-range"
                aria-label="Geser foto atas-bawah"
                min={-45}
                max={45}
                step={1}
                value={currentAdj.offsetY}
                onChange={(e) => onUpdateAdjustment(activeSlot, { offsetY: Number(e.target.value) })}
              />
              <strong className="studio-range-val">
                {currentAdj.offsetY > 0 ? `+${currentAdj.offsetY}` : currentAdj.offsetY}%
              </strong>
            </div>

            <div className="studio-range-row">
              <span className="studio-range-label">Putar</span>
              <input
                type="range"
                className="studio-range"
                aria-label="Putar halus foto"
                min={-20}
                max={20}
                step={1}
                value={currentAdj.rotate}
                onChange={(e) => onUpdateAdjustment(activeSlot, { rotate: Number(e.target.value) })}
              />
              <strong className="studio-range-val">{currentAdj.rotate}°</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
