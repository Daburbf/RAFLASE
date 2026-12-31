import { LAYOUT_SPECS, PHOTO_FILTERS } from '../data/frames';
import type {
  FramePlayerWidget,
  FrameQuoteBadge,
  FrameTemplate,
  FrameTexture,
  PhotoAdjustment,
  PhotoFilterId,
} from '../types/booth';
import { drawRichFrameBackground, drawRichFrameForeground } from './frameArtRenderer';

export interface RenderStripOptions {
  frame: FrameTemplate;
  photos: Array<string | null>;
  filterId: PhotoFilterId;
  photoAdjustments?: Array<PhotoAdjustment | undefined>;
  stickerScale?: number;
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

function drawSurfaceTexture(
  ctx: CanvasRenderingContext2D,
  texture: FrameTexture | undefined,
  accentColor: string,
  textColor: string,
  width: number,
  height: number,
  scale: number
) {
  if (!texture || texture === 'none') return;

  ctx.save();
  if (texture === 'grunge' || texture === 'metallic') {
    // Atmospheric smoky poster vignette + subtle metallic diagonal sheen
    const radial = ctx.createRadialGradient(
      width * 0.28,
      height * 0.22,
      width * 0.05,
      width * 0.5,
      height * 0.5,
      height * 0.78
    );
    radial.addColorStop(0, accentColor);
    radial.addColorStop(1, 'transparent');
    ctx.globalAlpha = texture === 'metallic' ? 0.22 : 0.16;
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // Subtle dark vignette edges for cinematic poster depth
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.28,
      width * 0.5,
      height * 0.5,
      height * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Fine metallic/grunge scratches
    ctx.strokeStyle = textColor;
    ctx.globalAlpha = 0.07;
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    for (let i = 0; i < 18; i += 1) {
      const x1 = ((i * 73) % 100) / 100 * width;
      const y1 = ((i * 41) % 100) / 100 * height;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + width * 0.22, y1 - height * 0.06);
      ctx.stroke();
    }
  } else if (texture === 'halftone') {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.14;
    const step = Math.max(8, Math.round(18 * scale));
    for (let y = 0; y < height; y += step) {
      const rowProgress = Math.abs(y / height - 0.5) * 2;
      const dotR = Math.max(0.8, rowProgress * 2.8 * scale);
      for (let x = (y % (step * 2) === 0 ? 0 : step / 2); x < width; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (texture === 'coastal') {
    // Soft dreamy coastal ocean mist gradient
    const topGlow = ctx.createLinearGradient(0, 0, width, height);
    topGlow.addColorStop(0, 'rgba(138, 198, 255, 0.26)');
    topGlow.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    topGlow.addColorStop(1, 'rgba(29, 78, 137, 0.22)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);
  } else if (texture === 'paper' || texture === 'canvas') {
    ctx.strokeStyle = textColor;
    ctx.globalAlpha = texture === 'canvas' ? 0.055 : 0.038;
    ctx.lineWidth = Math.max(0.6, scale);
    const gap = Math.max(6, Math.round(12 * scale));
    for (let y = 0; y < height; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    if (texture === 'canvas') {
      for (let x = 0; x < width; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    }
  } else if (texture === 'film') {
    // Warm analog light leak along left edge
    const leak = ctx.createLinearGradient(0, 0, width * 0.45, height * 0.4);
    leak.addColorStop(0, 'rgba(255, 138, 66, 0.16)');
    leak.addColorStop(1, 'rgba(255, 138, 66, 0)');
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, width, height);
  } else if (texture === 'sparkle') {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.24;
    for (let i = 0; i < 24; i += 1) {
      const sx = ((i * 53 + 11) % 94 + 3) / 100 * width;
      const sy = ((i * 37 + 7) % 94 + 3) / 100 * height;
      const r = ((i % 3) + 1.5) * 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawQuoteBadge(
  ctx: CanvasRenderingContext2D,
  badge: FrameQuoteBadge,
  width: number,
  height: number,
  scale: number,
  compact = false
) {
  const cx = badge.x * width;
  const cy = badge.y * height;
  const fontSize = Math.round((compact ? 17 : 20) * scale);

  ctx.save();
  ctx.translate(cx, cy);
  if (badge.rotate) {
    ctx.rotate((badge.rotate * Math.PI) / 180);
  }

  ctx.font = `${compact ? 600 : 700} ${fontSize}px "Instrument Sans", "Bricolage Grotesque", sans-serif`;
  const lines = badge.text.split('\n');
  const maxLineW = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const padX = (compact ? 14 : 16) * scale;
  const padY = (compact ? 7 : 9) * scale;
  const lineH = fontSize * 1.2;
  const boxW = maxLineW + padX * 2;
  const boxH = lines.length * lineH + padY * 2;
  const radius = compact ? boxH / 2 : 8 * scale;

  ctx.shadowColor = 'rgba(11, 22, 51, 0.2)';
  ctx.shadowBlur = 10 * scale;
  ctx.shadowOffsetY = 3 * scale;

  ctx.fillStyle = badge.bg ?? '#FFFFFF';
  drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, radius);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(11, 22, 51, 0.14)';
  ctx.lineWidth = Math.max(0.8, 1.2 * scale);
  ctx.stroke();

  ctx.fillStyle = badge.color ?? '#0B1633';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    const offsetY = (idx - (lines.length - 1) / 2) * lineH;
    ctx.fillText(line, 0, offsetY);
  });

  ctx.restore();
}

async function drawMusicPlayerWidget(
  ctx: CanvasRenderingContext2D,
  player: FramePlayerWidget,
  width: number,
  height: number,
  scale: number
) {
  const barW = Math.min(width * 0.82, 700 * scale);
  const barH = Math.round(118 * scale);
  const x = (width - barW) / 2;
  const y = height - barH - Math.round(height * 0.015);
  const radius = 14 * scale;

  const isLight = player.theme === 'light';
  const isBlue = player.theme === 'blue';

  let coverImg: HTMLImageElement | null = null;
  if (player.coverUrl) {
    try {
      coverImg = await loadImage(player.coverUrl);
    } catch {
      coverImg = null;
    }
  }

  ctx.save();
  ctx.shadowColor = 'rgba(8, 18, 40, 0.24)';
  ctx.shadowBlur = 14 * scale;
  ctx.shadowOffsetY = 4 * scale;

  if (isLight) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  } else if (isBlue) {
    const grad = ctx.createLinearGradient(x, y, x + barW, y + barH);
    grad.addColorStop(0, 'rgba(30, 62, 114, 0.93)');
    grad.addColorStop(1, 'rgba(15, 34, 68, 0.95)');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = 'rgba(15, 20, 32, 0.92)';
  }

  drawRoundedRectPath(ctx, x, y, barW, barH, radius);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = isLight ? 'rgba(42, 77, 136, 0.22)' : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.stroke();

  const pad = 16 * scale;
  let contentLeft = x + pad;

  // Draw REAL Album Cover thumbnail on the left of the Music Player bar
  if (coverImg) {
    const coverSize = barH - pad * 2;
    ctx.save();
    drawRoundedRectPath(ctx, x + pad, y + pad, coverSize, coverSize, 8 * scale);
    ctx.clip();
    drawCoverImage(ctx, coverImg, x + pad, y + pad, coverSize, coverSize);
    ctx.restore();
    contentLeft = x + pad + coverSize + 16 * scale;
  }

  const contentW = x + barW - pad - contentLeft;
  const fg = isLight ? '#102447' : '#F4F7FC';
  const fgMuted = isLight ? 'rgba(16, 36, 71, 0.64)' : 'rgba(244, 247, 252, 0.68)';

  // Title & Artist
  ctx.fillStyle = fg;
  ctx.font = `700 ${Math.round(21 * scale)}px "Bricolage Grotesque", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(player.title, contentLeft, y + 15 * scale);

  ctx.fillStyle = fgMuted;
  ctx.font = `500 ${Math.round(14 * scale)}px "Instrument Sans", sans-serif`;
  ctx.fillText(player.artist, contentLeft, y + 40 * scale);

  // Scrubber Track
  const trackY = y + 67 * scale;
  const progress = Math.max(0.08, Math.min(0.92, player.progress ?? 0.42));

  ctx.fillStyle = isLight ? 'rgba(16, 36, 71, 0.16)' : 'rgba(255, 255, 255, 0.22)';
  drawRoundedRectPath(ctx, contentLeft, trackY, contentW, 4 * scale, 2 * scale);
  ctx.fill();

  ctx.fillStyle = fg;
  drawRoundedRectPath(ctx, contentLeft, trackY, contentW * progress, 4 * scale, 2 * scale);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(contentLeft + contentW * progress, trackY + 2 * scale, 5.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Playback controls (Prev | Pause | Next)
  const ctrlY = y + 93 * scale;
  const midX = contentLeft + contentW / 2;
  ctx.fillStyle = fg;

  ctx.fillRect(midX - 6 * scale, ctrlY - 8 * scale, 4 * scale, 16 * scale);
  ctx.fillRect(midX + 2 * scale, ctrlY - 8 * scale, 4 * scale, 16 * scale);

  ctx.beginPath();
  ctx.moveTo(midX - 38 * scale, ctrlY);
  ctx.lineTo(midX - 24 * scale, ctrlY - 7 * scale);
  ctx.lineTo(midX - 24 * scale, ctrlY + 7 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(midX - 41 * scale, ctrlY - 7 * scale, 2.5 * scale, 14 * scale);

  ctx.beginPath();
  ctx.moveTo(midX + 38 * scale, ctrlY);
  ctx.lineTo(midX + 24 * scale, ctrlY - 7 * scale);
  ctx.lineTo(midX + 24 * scale, ctrlY + 7 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(midX + 38.5 * scale, ctrlY - 7 * scale, 2.5 * scale, 14 * scale);

  ctx.restore();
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
  dh: number,
  adj?: PhotoAdjustment
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;

  const zoom = adj?.zoom ?? 1;
  const offsetX = adj?.offsetX ?? 0;
  const offsetY = adj?.offsetY ?? 0;
  const rotate = adj?.rotate ?? 0;

  // Compute cover base size inside the slot
  let drawW = dw;
  let drawH = dh;
  if (imgRatio > boxRatio) {
    drawH = dh;
    drawW = dh * imgRatio;
  } else {
    drawW = dw;
    drawH = dw / imgRatio;
  }

  // If user zoomed out (< 1), paint a subtle blurred background fill so edges stay seamless
  if (zoom < 0.99) {
    ctx.save();
    ctx.filter = `${ctx.filter === 'none' ? '' : `${ctx.filter} `}blur(14px) brightness(0.88)`.trim();
    ctx.drawImage(
      img,
      dx + (dw - drawW * 1.08) / 2,
      dy + (dh - drawH * 1.08) / 2,
      drawW * 1.08,
      drawH * 1.08
    );
    ctx.restore();
  }

  ctx.save();
  const cx = dx + dw / 2 + (offsetX / 100) * dw;
  const cy = dy + dh / 2 + (offsetY / 100) * dh;
  ctx.translate(cx, cy);
  if (rotate !== 0) {
    ctx.rotate((rotate * Math.PI) / 180);
  }
  const finalW = drawW * zoom;
  const finalH = drawH * zoom;
  ctx.drawImage(img, -finalW / 2, -finalH / 2, finalW, finalH);
  ctx.restore();
}

export async function renderPhotoStripToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderStripOptions
): Promise<void> {
  const {
    frame,
    photos,
    filterId,
    photoAdjustments,
    stickerScale = 1,
    caption,
    showDate = true,
    scale = 1,
  } = options;
  const spec = LAYOUT_SPECS[frame.layout];
  const width = Math.round(spec.width * scale);
  const height = Math.round(spec.height * scale);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawRichFrameBackground(ctx, frame, width, height);
  drawSurfaceTexture(
    ctx,
    frame.texture,
    frame.accentColor,
    frame.textColor,
    width,
    height,
    scale
  );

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
        drawCoverImage(ctx, img, x, y, w, h, photoAdjustments?.[i]);
        ctx.filter = 'none';
      } catch {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.fillRect(x, y, w, h);
      }
    } else {
      // Clean empty slot placeholder with subtle recessed depth
      const slotGrad = ctx.createLinearGradient(x, y, x, y + h);
      slotGrad.addColorStop(0, 'rgba(18, 28, 46, 0.16)');
      slotGrad.addColorStop(1, 'rgba(18, 28, 46, 0.08)');
      ctx.fillStyle = slotGrad;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = frame.textColor;
      ctx.globalAlpha = 0.42;
      ctx.font = `500 ${Math.round(24 * scale)}px "Instrument Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Foto ${i + 1}`, x + w / 2, y + h / 2);
    }

    ctx.restore();

    // Subtle crisp frame outline around each photo slot
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.strokeStyle = frame.accentColor;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = Math.max(1.2, 2.5 * scale);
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
  } else {
    drawRichFrameForeground(ctx, frame, width, height);
  }

  // Optional stylized editorial top header lockup
  if (frame.headerTitle && !frame.overlayUrl) {
    const firstSlotTop = spec.slots[0]?.y ?? 0.05;
    const headerY = Math.max(height * 0.024, (firstSlotTop * height) * 0.52);
    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.font = `800 ${Math.round(24 * scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.92;
    ctx.fillText(frame.headerTitle.toUpperCase(), width / 2, headerY);
    ctx.restore();
  }

  // Draw real illustrated transparent PNG/SVG stickers layered over the frame & slot edges
  if (frame.stickers && frame.stickers.length > 0 && !frame.overlayUrl && stickerScale > 0) {
    const loadedStickers = await Promise.all(
      frame.stickers.map(async (st) => {
        try {
          const img = await loadImage(st.src);
          return { st, img };
        } catch {
          return null;
        }
      })
    );

    for (const item of loadedStickers) {
      if (!item) continue;
      const { st, img } = item;
      const aspect = img.naturalHeight > 0 && img.naturalWidth > 0
        ? img.naturalHeight / img.naturalWidth
        : 1;
      const drawW = st.w * width * stickerScale;
      const drawH = drawW * aspect;
      const cx = st.x * width;
      const cy = st.y * height;

      ctx.save();
      ctx.translate(cx, cy);
      if (st.rotate) {
        ctx.rotate((st.rotate * Math.PI) / 180);
      }
      if (st.opacity !== undefined) {
        ctx.globalAlpha = st.opacity;
      }
      if (st.shadow !== false) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = Math.max(4, 14 * scale);
        ctx.shadowOffsetY = Math.max(2, 5 * scale);
      }
      if (st.badge) {
        const bRadius = Math.min(drawW, drawH) * 0.14;
        const border = Math.max(2, 5 * scale);
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRectPath(
          ctx,
          -drawW / 2 - border,
          -drawH / 2 - border,
          drawW + border * 2,
          drawH + border * 2,
          bRadius + border * 0.5
        );
        ctx.fill();
        ctx.shadowColor = 'transparent';
        drawRoundedRectPath(ctx, -drawW / 2, -drawH / 2, drawW, drawH, bRadius);
        ctx.clip();
      }
      if (st.invert) {
        ctx.filter = 'invert(1) brightness(1.15)';
      }
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.filter = 'none';
      ctx.restore();
    }
  }

  // Optional comic/editorial quote badge cutout between slots
  if (frame.quoteBadge && !frame.overlayUrl) {
    drawQuoteBadge(ctx, frame.quoteBadge, width, height, scale, false);
  }

  // Optional multiple delicate lyric/caption pills tucked on slot dividers
  if (frame.lyricPills && frame.lyricPills.length > 0 && !frame.overlayUrl) {
    for (const pill of frame.lyricPills) {
      drawQuoteBadge(ctx, pill, width, height, scale, true);
    }
  }

  // Optional mini music player widget at the bottom of the strip
  const hasPlayerWidget = Boolean(frame.playerWidget && !frame.overlayUrl);
  if (frame.playerWidget && !frame.overlayUrl) {
    await drawMusicPlayerWidget(ctx, frame.playerWidget, width, height, scale);
  }

  // Footer branding / user caption + date stamp (skip default footer label when music player widget occupies bottom band)
  const userCaption = caption && caption.trim() ? caption.trim() : '';
  const footerText = userCaption || (!frame.overlayUrl && !hasPlayerWidget ? frame.footerLabel : '');
  const bottomY = height - Math.round(height * 0.042);

  if (footerText) {
    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.font = `700 ${Math.round(30 * scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footerText, width / 2, bottomY - (showDate && !hasPlayerWidget ? 14 * scale : 0));
    ctx.restore();
  }

  if (showDate && !hasPlayerWidget) {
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
