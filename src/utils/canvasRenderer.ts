import { characterCutout } from './characterCutouts';
import { drawWaveArtwork } from './waveArtwork';
import { spiderPanel, memeLettering, thronePanel, drawEdgeIllustrations, drawCherries, drawMargins, windowPath, galleryLabel, doomPanel } from './printDetails';
import { frameLayout, PHOTO_FILTERS } from '../data/frames';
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


let typeReady: Promise<unknown> | undefined;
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
  const spec = frameLayout(frame);
  const width = Math.round(spec.width * scale);
  const height = Math.round(spec.height * scale);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  typeReady ??= Promise.allSettled([
    document.fonts.load('700 48px Caveat'),
    document.fonts.load('italic 600 48px "Bodoni Moda"'),
    document.fonts.load('800 48px "Barlow Condensed"'),
  ]);
  await typeReady;
  ctx.imageSmoothingQuality = 'high';
  const cherry = frame.id === 'w2e-cherry';
  const single = cherry || frame.id === 'w2e-love';
  const waveArt = single ? await Promise.all([
    loadImage(cherry ? '/wave/highway.jpg' : '/wave/diner.jpg'),
    loadImage(cherry ? '/wave/bad-pieces.jpg' : '/real-art/album-w2e-flaws.jpg'),
  ]).catch(() => null) : null;
  const spider = frame.id.startsWith('movie-bnd-');
  const plain = single || spider || !!frame.memes;
  if (frame.memes || spider) {
    ctx.fillStyle=frame.backgroundColor;
    ctx.fillRect(0,0,width,height);
    if(frame.memes){
      ctx.fillStyle='#100f11';
      ctx.fillRect(width/2,0,width/2,height);
    }
  }
  else if (waveArt) drawWaveArtwork(ctx,frame,spec,scale,waveArt,'background');
  else drawRichFrameBackground(ctx, frame, width, height);
  const painting = frame.paintingUrl ? await loadImage(frame.paintingUrl).catch(() => null) : null;
  if (painting) drawCoverImage(ctx, painting, -width*.035, -height*.035, width*1.07, height*1.07);
  if (painting && frame.id.startsWith('vg-') && frame.layout==='grid-2x2') {
    // Frame a wide detail above the portraits so the horizon stays intact.
    const band=height*.259;
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,width,band); ctx.clip();
    drawCoverImage(ctx,painting,0,0,width,band);
    ctx.restore();
    ctx.fillStyle='#ffecb8';
    ctx.fillRect(0,band,width,5*scale);
  }
  if (!frame.overlayUrl && !plain) drawMargins(ctx, frame, spec, scale);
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

  const doom = frame.pattern === 'movie-doomsday';

  // Draw each slot
  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const x = Math.round(slot.x * width);
    const y = Math.round(slot.y * height);
    const w = Math.round(slot.w * width);
    const h = Math.round(slot.h * height);
    const radius = (slot.radius ?? 8) * scale;

    ctx.save();
    if (plain) drawRoundedRectPath(ctx, x, y, w, h, 3 * scale);
    else if (frame.overlayUrl) drawRoundedRectPath(ctx, x, y, w, h, radius);
    else windowPath(ctx,frame,i,x,y,w,h,scale);
    if (!frame.overlayUrl && !plain) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = frame.paintingUrl ? '#fbe8b3' : frame.accentColor;
      ctx.lineWidth = scale * (frame.paintingUrl ? 18 : 12);
      ctx.globalAlpha = frame.paintingUrl || doom ? 1 : .66;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = doom ? '#d1ffe9' : frame.backgroundColor;
      ctx.lineWidth = scale * 6;
      ctx.stroke();
    }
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
      ctx.fillStyle = doom ? '#dce1db' : '#f1efeb';
      ctx.fillRect(x, y, w, h);
    }

    ctx.restore();

  }

  const userCaption = caption && caption.trim() ? caption.trim() : '';
  const date = showDate ? new Date().toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' }) : '';
  const note=[userCaption,date].filter(Boolean).join('   /   ');
  if (frame.memes) {
    const images=await Promise.all(frame.memes.map(src=>loadImage(src)));
    images.forEach((image,i)=>{
      const slot=spec.slots[i];
      const w=slot.w*width, h=slot.h*height;
      const x=width*(1-slot.x-slot.w), y=slot.y*height;
      ctx.save();
      ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
      drawCoverImage(ctx,image,x,y,w,h);
      ctx.restore();
    });
    memeLettering(ctx,frame,scale,note);
    return;
  }
  if (spider) {
    const sunset=frame.id==='movie-bnd-sunset';
    const [suit,scene]=await Promise.all([
      loadImage('/characters/bnd-suit.jpg'),
      loadImage('/characters/bnd-'+(sunset ? 'sunset' : 'skyline')+'.jpg'),
    ]);
    spiderPanel(ctx,scale,suit,scene,sunset,note);
    return;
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
    drawCherries(ctx,frame,spec,scale);
    if (!frame.playerWidget && frame.genre !== 'disney') drawRichFrameForeground(ctx, frame, width, height);
  }

  // Optional stylized editorial top header lockup
  if (frame.headerTitle && !frame.overlayUrl && !frame.paintingUrl) {
    const firstSlotTop = spec.slots[0]?.y ?? 0.05;
    const stripe = frame.pattern === 'movie-clapper' ? 38 * width / 900 : 0;
    const headerY = (firstSlotTop * height + stripe) / 2;
    ctx.save();
    ctx.fillStyle = frame.textColor;
    const casual = ['cute','music-band','animals','disney','playful'].includes(frame.genre);
    const font = casual ? 'Caveat' : 'Barlow Condensed';
    ctx.font = `${casual ? 700 : 800} ${Math.round((stripe ? 42 : 57) * scale)}px "${font}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.92;
    ctx.fillText(casual ? frame.headerTitle : frame.headerTitle.toUpperCase(), width / 2, headerY, width * .55);
    ctx.restore();
  }

  if (!frame.overlayUrl) drawEdgeIllustrations(ctx,frame,spec,scale);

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
      const cutout = characterCutout(st,img);
      const source = cutout ?? img;
      const aspect = source.height / source.width;
      const grid = spec.width > 900;
      const maxHeight = cutout ? (grid ? .32 : .52) : (grid ? .18 : .27);
      const target = cutout ? (grid ? .222 : .32) : st.w;
      const drawW = Math.min(target, maxHeight / aspect) * width * stickerScale;
      const drawH = drawW * aspect;
      const angle = (st.rotate ?? 0) * Math.PI / (cutout ? 325 : 180);
      const insetX = (drawW*Math.cos(angle) + drawH*Math.abs(Math.sin(angle))) / 2 + 5*scale;
      const insetY = (drawH*Math.cos(angle) + drawW*Math.abs(Math.sin(angle))) / 2 + 5*scale;
      const cx = cutout ? (st.x < .5 ? insetX*.91 : width-insetX*.91) : Math.max(insetX, Math.min(width-insetX, st.x * width));
      const cy = Math.min(height-insetY,Math.max(insetY, st.y * height));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      if (st.opacity !== undefined) {
        ctx.globalAlpha = st.opacity;
      }
      if (st.shadow !== false) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = Math.max(4, 14 * scale);
        ctx.shadowOffsetY = Math.max(2, 5 * scale);
      }
      if (cutout) {
        ctx.shadowColor = 'rgba(8, 11, 24, .44)';
        ctx.shadowBlur = 17*scale;
        ctx.shadowOffsetY = 10*scale;
      }
      ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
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
  if (waveArt) {
    drawWaveArtwork(ctx,frame,spec,scale,waveArt,'foreground',[userCaption,date].filter(Boolean).join('   /   '));
    return;
  }
  if (frame.paintingUrl) {
    galleryLabel(ctx, frame, spec, scale, userCaption, date, painting);
    return;
  }
  if (frame.id === 'movie-doomsday-throne') {
    const [scene,logo] = await Promise.all([
      loadImage('/characters/doom-throne.jpg'),loadImage('/characters/avengers-doomsday.png'),
    ]);
    thronePanel(ctx,scale,scene,logo,[userCaption,date].filter(Boolean).join('   /   '));
    return;
  }
  if (doom) {
    const art = await Promise.all([loadImage(frame.layout==='strip-4' ? '/characters/doom-arrival.jpg' : '/characters/doom-mask.jpg'),loadImage('/characters/avengers-doomsday.png')]).catch(()=>null);
    if (art) {
      doomPanel(ctx, spec, scale, art[0], art[1], [userCaption,date].filter(Boolean).join('   /   '));
      return;
    }
  }
  const footerText = userCaption || (!frame.overlayUrl && !hasPlayerWidget ? frame.footerLabel : '');
  const slotEnd = Math.max(...spec.slots.map(s => s.y + s.h));
  const bottomY = frame.overlayUrl
    ? height - (1 - slotEnd) * height * 0.235
    : hasPlayerWidget ? height * slotEnd + 30 * scale : height * (1 + slotEnd) / 2;

  if (footerText) {
    ctx.save();
    ctx.fillStyle = frame.textColor;
    const handwritten = userCaption || ['cute','animals','vintage','disney','playful'].includes(frame.genre);
    ctx.font = handwritten
      ? `700 ${Math.round((userCaption ? 44 : 64)*scale)}px Caveat, cursive`
      : `800 ${Math.round(57*scale)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footerText, width / 2, bottomY - (showDate && !hasPlayerWidget ? 14 * scale : 0), width * 0.62);
    ctx.restore();
  }

  if (showDate && !hasPlayerWidget) {
    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.globalAlpha = 0.72;
    ctx.font = `500 ${Math.round(19 * scale)}px "Instrument Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(date, width / 2, bottomY + (footerText ? 30 * scale : 0));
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
