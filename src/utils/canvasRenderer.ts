import { LAYOUT_SPECS, PHOTO_FILTERS } from '../data/frames';
import type { FrameTemplate, PhotoFilterId } from '../types/booth';

export interface RenderStripOptions {
  frame: FrameTemplate;
  photos: Array<string | null>;
  filterId: PhotoFilterId;
  caption?: string;
  showDate?: boolean;
  scale?: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      reject(new Error(`Gagal memuat gambar: ${src}`));
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawFramePattern(
  ctx: CanvasRenderingContext2D,
  frame: FrameTemplate,
  width: number,
  height: number
) {
  ctx.save();
  ctx.fillStyle = frame.backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const unit = width / 900;

  switch (frame.pattern) {
    case 'solid': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 3 * unit;
      ctx.strokeRect(20 * unit, 20 * unit, width - 40 * unit, height - 40 * unit);
      break;
    }

    case 'manga-lines': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 2 * unit;
      for (let y = 0; y < height; y += 22 * unit) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 8 * unit;
      ctx.strokeRect(18 * unit, 18 * unit, width - 36 * unit, height - 36 * unit);
      break;
    }

    case 'confetti-dots': {
      const colors = [frame.accentColor, '#7F011F', '#E29D3E', '#2A6F68'];
      const step = 64 * unit;
      let idx = 0;
      for (let y = 26 * unit; y < height; y += step) {
        for (let x = 24 * unit; x < width; x += step) {
          ctx.fillStyle = colors[idx % colors.length];
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          const offsetX = ((idx % 3) - 1) * 10 * unit;
          const radius = (6 + (idx % 4) * 3) * unit;
          ctx.arc(x + offsetX, y, radius, 0, Math.PI * 2);
          ctx.fill();
          idx += 1;
        }
      }
      break;
    }

    case 'band-poster': {
      ctx.strokeStyle = frame.accentColor;
      ctx.lineWidth = 10 * unit;
      ctx.strokeRect(18 * unit, 18 * unit, width - 36 * unit, height - 36 * unit);

      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2 * unit;
      ctx.strokeRect(36 * unit, 36 * unit, width - 72 * unit, height - 72 * unit);

      // Corner registration marks
      const mark = 26 * unit;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = frame.accentColor;
      ctx.fillRect(18 * unit, 18 * unit, mark, mark);
      ctx.fillRect(width - 18 * unit - mark, 18 * unit, mark, mark);
      ctx.fillRect(18 * unit, height - 18 * unit - mark, mark, mark);
      ctx.fillRect(width - 18 * unit - mark, height - 18 * unit - mark, mark, mark);
      break;
    }

    case 'vinyl-grooves': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2 * unit;
      const cx = width / 2;
      const cy = height - 120 * unit;
      for (let r = 80 * unit; r < width * 0.9; r += 26 * unit) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 3 * unit;
      ctx.strokeRect(24 * unit, 24 * unit, width - 48 * unit, height - 48 * unit);
      break;
    }

    case 'checker': {
      const size = 28 * unit;
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.18;
      // Top and bottom checker strip
      for (let row = 0; row < 2; row += 1) {
        for (let x = 0; x < width; x += size) {
          const col = Math.floor(x / size);
          if ((row + col) % 2 === 0) {
            ctx.fillRect(x, row * size, size, size);
            ctx.fillRect(x, height - (row + 1) * size, size, size);
          }
        }
      }
      // Left and right checker edge
      for (let y = size * 2; y < height - size * 2; y += size) {
        const row = Math.floor(y / size);
        if (row % 2 === 0) {
          ctx.fillRect(0, y, size, size);
          ctx.fillRect(width - size, y, size, size);
        }
      }
      break;
    }

    case 'film-sprockets': {
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.42;
      const holeW = 24 * unit;
      const holeH = 38 * unit;
      const gap = 74 * unit;
      for (let y = 40 * unit; y < height - 60 * unit; y += gap) {
        drawRoundedRectPath(ctx, 18 * unit, y, holeW, holeH, 5 * unit);
        ctx.fill();
        drawRoundedRectPath(ctx, width - 18 * unit - holeW, y, holeW, holeH, 5 * unit);
        ctx.fill();
      }
      break;
    }

    case 'stamp-border': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([12 * unit, 10 * unit]);
      ctx.lineWidth = 4 * unit;
      ctx.strokeRect(22 * unit, 22 * unit, width - 44 * unit, height - 44 * unit);
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2 * unit;
      ctx.strokeRect(36 * unit, 36 * unit, width - 72 * unit, height - 72 * unit);
      break;
    }

    case 'ribbon-scallop': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3 * unit;
      const r = 18 * unit;
      for (let x = r * 2; x < width - r; x += r * 2) {
        ctx.beginPath();
        ctx.arc(x, 22 * unit, r, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, height - 22 * unit, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

export async function renderPhotoStripToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderStripOptions
): Promise<void> {
  const { frame, photos, filterId, caption, showDate = true, scale = 1 } = options;
  const spec = LAYOUT_SPECS[frame.layout];
  const width = Math.round(spec.width * scale);
  const height = Math.round(spec.height * scale);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawFramePattern(ctx, frame, width, height);

  const filterObj = PHOTO_FILTERS.find((f) => f.id === filterId);
  const cssFilter = filterObj?.cssFilter ?? 'none';

  // Draw each slot
  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const x = Math.round(slot.x * width);
    const y = Math.round(slot.y * height);
    const w = Math.round(slot.w * width);
    const h = Math.round(slot.h * height);
    const radius = (slot.radius ?? 8) * scale;

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();

    const photoSrc = photos[i];
    if (photoSrc) {
      try {
        const img = await loadImage(photoSrc);
        ctx.filter = cssFilter;
        drawCoverImage(ctx, img, x, y, w, h);
        ctx.filter = 'none';
      } catch {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.fillRect(x, y, w, h);
      }
    } else {
      // Clean empty slot placeholder
      ctx.fillStyle = 'rgba(42, 8, 16, 0.09)';
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = frame.textColor;
      ctx.globalAlpha = 0.45;
      ctx.font = `500 ${Math.round(28 * scale)}px "Instrument Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Foto ${i + 1}`, x + w / 2, y + h / 2);
    }

    ctx.restore();

    // Subtle crisp frame outline around each photo slot
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.strokeStyle = frame.accentColor;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.stroke();
    ctx.restore();
  }

  // Draw optional custom transparent PNG/SVG overlay on top of photos
  if (frame.overlayUrl) {
    try {
      const overlayImg = await loadImage(frame.overlayUrl);
      ctx.drawImage(overlayImg, 0, 0, width, height);
    } catch {
      // Ignore overlay failure cleanly so photos remain visible
    }
  }

  // Footer branding / user caption + date stamp (skip if custom PNG already handles full layout unless user typed a caption)
  const footerText = (caption && caption.trim()) || (!frame.overlayUrl ? frame.footerLabel : '');
  const bottomY = height - Math.round(height * 0.042);

  if (footerText) {
    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.font = `700 ${Math.round(30 * scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footerText, width / 2, bottomY - (showDate ? 14 * scale : 0));
    ctx.restore();
  }

  if (showDate) {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.globalAlpha = 0.72;
    ctx.font = `500 ${Math.round(19 * scale)}px "Instrument Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formattedDate, width / 2, bottomY + (footerText ? 22 * scale : 0));
    ctx.restore();
  }
}

export async function downloadPhotoStrip(
  options: RenderStripOptions,
  format: 'png' | 'jpeg'
): Promise<void> {
  const offscreen = document.createElement('canvas');
  await renderPhotoStripToCanvas(offscreen, { ...options, scale: 1 });

  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = format === 'jpeg' ? 0.94 : undefined;
  const dataUrl = offscreen.toDataURL(mime, quality);

  const safeName = options.frame.id.replace(/[^a-z0-9-_]/gi, '-');
  const timestamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `raflase-${safeName}-${timestamp}.${format === 'png' ? 'png' : 'jpg'}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
