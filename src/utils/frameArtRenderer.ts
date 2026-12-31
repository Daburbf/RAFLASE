import type { FrameTemplate } from '../types/booth';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPawPrint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  angle = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  // Main pad
  ctx.beginPath();
  ctx.ellipse(0, size * 0.25, size * 0.42, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  // 4 toe beans
  const toes: Array<[number, number]> = [
    [-0.42, -0.18],
    [-0.16, -0.36],
    [0.16, -0.36],
    [0.42, -0.18],
  ];
  for (const [tx, ty] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx * size, ty * size, size * 0.14, size * 0.19, tx * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCassetteTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  shellColor: string,
  accentColor: string,
  labelBg: string
) {
  ctx.save();
  ctx.translate(cx - w / 2, cy - h / 2);

  // Outer cassette body
  drawRoundedRect(ctx, 0, 0, w, h, h * 0.12);
  ctx.fillStyle = shellColor;
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.5, h * 0.032);
  ctx.stroke();

  // Inner sticker label
  drawRoundedRect(ctx, w * 0.08, h * 0.12, w * 0.84, h * 0.56, h * 0.07);
  ctx.fillStyle = labelBg;
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1, h * 0.018);
  ctx.stroke();

  // Horizontal stripe on cassette label
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.22;
  ctx.fillRect(w * 0.08, h * 0.2, w * 0.84, h * 0.12);
  ctx.globalAlpha = 1;

  // Tape window
  drawRoundedRect(ctx, w * 0.24, h * 0.34, w * 0.52, h * 0.24, h * 0.08);
  ctx.fillStyle = shellColor;
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Dual spinning tape reels
  for (const rx of [w * 0.34, w * 0.66]) {
    ctx.beginPath();
    ctx.arc(rx, h * 0.46, h * 0.085, 0, Math.PI * 2);
    ctx.fillStyle = labelBg;
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = Math.max(1.2, h * 0.02);
    ctx.stroke();

    // Reel hub teeth
    ctx.beginPath();
    ctx.arc(rx, h * 0.46, h * 0.032, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
  }

  // Bottom trapezoid tape head slot
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h);
  ctx.lineTo(w * 0.3, h * 0.78);
  ctx.lineTo(w * 0.7, h * 0.78);
  ctx.lineTo(w * 0.76, h);
  ctx.closePath();
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.18;
  ctx.fill();
  ctx.globalAlpha = 1;

  // 4 corner screws
  ctx.fillStyle = accentColor;
  for (const [sx, sy] of [
    [0.06, 0.08],
    [0.94, 0.08],
    [0.06, 0.92],
    [0.94, 0.92],
  ]) {
    ctx.beginPath();
    ctx.arc(w * sx, h * sy, h * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the rich background artwork for every custom frame pattern.
 */
export function drawRichFrameBackground(
  ctx: CanvasRenderingContext2D,
  frame: FrameTemplate,
  width: number,
  height: number
) {
  ctx.save();
  ctx.fillStyle = frame.backgroundColor;
  ctx.fillRect(0, 0, width, height);
  const u = width / 900;

  switch (frame.pattern) {
    case 'solid': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(20 * u, 20 * u, width - 40 * u, height - 40 * u);
      break;
    }

    case 'wave-cassette': {
      // Dreamy blue-white sky gradient wash + subtle notebook grid lines (Wave to Earth style)
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, frame.backgroundColor);
      sky.addColorStop(0.55, frame.backgroundColor);
      sky.addColorStop(1, frame.accentColor);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      // Subtle music-sheet horizontal rules near top & bottom
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 1.6 * u;
      for (let i = 0; i < 4; i += 1) {
        const ly = (24 + i * 11) * u;
        ctx.beginPath();
        ctx.moveTo(40 * u, ly);
        ctx.lineTo(width - 40 * u, ly);
        ctx.stroke();
      }

      // Crisp inner editorial border
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2.5 * u;
      ctx.strokeRect(22 * u, 22 * u, width - 44 * u, height - 44 * u);

      // Subtle soundwave bars on left/right margins
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = frame.accentColor;
      for (let y = 160 * u; y < height - 220 * u; y += 26 * u) {
        const barW = (8 + ((Math.round(y) * 7) % 14)) * u;
        ctx.fillRect(10 * u, y, barW, 4 * u);
        ctx.fillRect(width - 10 * u - barW, y, barW, 4 * u);
      }
      break;
    }

    case 'indie-cd': {
      // Crisp album-insert border + peeking vinyl/CD arc at bottom corners + barcode
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(22 * u, 22 * u, width - 44 * u, height - 44 * u);

      // Peeking CD disc at bottom-right
      const discX = width - 46 * u;
      const discY = height - 86 * u;
      const discR = 72 * u;
      ctx.save();
      ctx.globalAlpha = 0.28;
      const cdGrad = ctx.createConicGradient(0, discX, discY);
      cdGrad.addColorStop(0, frame.accentColor);
      cdGrad.addColorStop(0.25, '#93C5FD');
      cdGrad.addColorStop(0.5, '#F9A8D4');
      cdGrad.addColorStop(0.75, '#A7F3D0');
      cdGrad.addColorStop(1, frame.accentColor);
      ctx.fillStyle = cdGrad;
      ctx.beginPath();
      ctx.arc(discX, discY, discR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = frame.backgroundColor;
      ctx.beginPath();
      ctx.arc(discX, discY, discR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Clean mini barcode at bottom-left
      ctx.fillStyle = frame.textColor;
      ctx.globalAlpha = 0.45;
      let bx = 48 * u;
      const by = height - 110 * u;
      const widths = [3, 6, 2, 4, 7, 2, 5, 3, 2, 6, 4, 2, 5, 3];
      for (let i = 0; i < widths.length; i += 1) {
        const bw = widths[i] * u;
        if (i % 2 === 0) ctx.fillRect(bx, by, bw, 46 * u);
        bx += bw + 3 * u;
      }
      break;
    }

    case 'cat-paws': {
      // Scattered cute paw prints (toe beans) around the borders
      const pawPositions: Array<[number, number, number]> = [
        [36, 95, -0.35],
        [864, 150, 0.4],
        [34, 420, 0.25],
        [866, 520, -0.3],
        [38, 860, -0.2],
        [862, 960, 0.3],
        [36, 1340, 0.35],
        [864, 1460, -0.25],
        [38, 1860, -0.3],
        [862, 1980, 0.25],
      ];
      for (const [px, py, rot] of pawPositions) {
        if (py * u < height - 110 * u) {
          ctx.globalAlpha = 0.34;
          drawPawPrint(ctx, (px / 900) * width, py * u, 24 * u, frame.accentColor, rot);
        }
      }
      // Dashed cute border
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = frame.accentColor;
      ctx.setLineDash([10 * u, 10 * u]);
      ctx.lineWidth = 3 * u;
      drawRoundedRect(ctx, 18 * u, 18 * u, width - 36 * u, height - 36 * u, 22 * u);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }

    case 'anime-scout': {
      // Attack on Titan inspired: distressed double ink border + diagonal manga speedlines + twin-wing crest
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 2 * u;
      for (let i = -height; i < width + height; i += 34 * u) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - 140 * u, height);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 8 * u;
      ctx.strokeRect(18 * u, 18 * u, width - 36 * u, height - 36 * u);
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(32 * u, 32 * u, width - 64 * u, height - 64 * u);
      break;
    }

    case 'anime-cursed': {
      // Jujutsu / Shibuya cursed aura lines + crisp geometric seal corners
      const glow = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.1, width * 0.5, height * 0.5, height * 0.65);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
      glow.addColorStop(0.5, 'rgba(99, 102, 241, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 4 * u;
      ctx.strokeRect(20 * u, 20 * u, width - 40 * u, height - 40 * u);

      // Corner katakana-inspired bracket accents
      const bl = 46 * u;
      ctx.lineWidth = 7 * u;
      for (const [cx, cy, dx, dy] of [
        [20 * u, 20 * u, 1, 1],
        [width - 20 * u, 20 * u, -1, 1],
        [20 * u, height - 20 * u, 1, -1],
        [width - 20 * u, height - 20 * u, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * bl);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * bl, cy);
        ctx.stroke();
      }
      break;
    }

    case 'anime-haori': {
      // Iconic Ichimatsu green-black checkered margin pattern
      const sq = 34 * u;
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.42;
      for (let y = 0; y < height; y += sq) {
        const r = Math.floor(y / sq);
        for (let x = 0; x < width; x += sq) {
          const c = Math.floor(x / sq);
          const isEdge = x < sq * 2 || x >= width - sq * 2 || y < sq * 2 || y >= height - sq * 3;
          if (isEdge && (r + c) % 2 === 0) {
            ctx.fillRect(x, y, sq, sq);
          }
        }
      }
      break;
    }

    case 'anime-ghibli': {
      // Dreamy pastel sky gradient + fluffy clouds along top & bottom
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#CFE4F7');
      sky.addColorStop(0.55, '#EBF4FC');
      sky.addColorStop(1, '#DCECD8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Soft clouds at bottom
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      for (let i = 0; i < 6; i += 1) {
        const cx = (i / 5) * width;
        const r = (58 + (i % 3) * 20) * u;
        ctx.beginPath();
        ctx.arc(cx, height - 45 * u, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'movie-dune': {
      // Arrakis desert sunset gradient + sweeping layered sand dunes + twin eclipse ring
      const desert = ctx.createLinearGradient(0, 0, 0, height);
      desert.addColorStop(0, '#1B130E');
      desert.addColorStop(0.45, '#3D2516');
      desert.addColorStop(0.82, '#8F4E24');
      desert.addColorStop(1, '#C97A36');
      ctx.fillStyle = desert;
      ctx.fillRect(0, 0, width, height);

      // Layered curved dunes at bottom
      ctx.fillStyle = 'rgba(27, 19, 14, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, height - 150 * u);
      ctx.quadraticCurveTo(width * 0.35, height - 210 * u, width, height - 125 * u);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Golden eclipse ring subtle halo behind top-right
      ctx.strokeStyle = '#F2C98A';
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(width - 90 * u, 95 * u, 42 * u, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'movie-doomsday': {
      // Metallic gunmetal + deep Latverian emerald energy seams + corner rivets
      const metal = ctx.createLinearGradient(0, 0, width, height);
      metal.addColorStop(0, '#09110E');
      metal.addColorStop(0.5, '#10211A');
      metal.addColorStop(1, '#08100D');
      ctx.fillStyle = metal;
      ctx.fillRect(0, 0, width, height);

      // Emerald energy glow from edges
      const em = ctx.createRadialGradient(width * 0.5, height - 120 * u, 10 * u, width * 0.5, height - 120 * u, width * 0.65);
      em.addColorStop(0, 'rgba(16, 185, 129, 0.38)');
      em.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = em;
      ctx.fillRect(0, 0, width, height);

      // Bolted metallic border
      ctx.strokeStyle = '#10B981';
      ctx.globalAlpha = 0.68;
      ctx.lineWidth = 4 * u;
      ctx.strokeRect(22 * u, 22 * u, width - 44 * u, height - 44 * u);
      ctx.strokeStyle = '#9CA3AF';
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(34 * u, 34 * u, width - 68 * u, height - 68 * u);
      break;
    }

    case 'movie-clapper': {
      // Real cinema clapperboard diagonal black/white stripes at top + sprocket holes on sides
      const stripeH = 38 * u;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, stripeH);
      ctx.clip();
      ctx.fillStyle = '#111318';
      ctx.fillRect(0, 0, width, stripeH);
      ctx.fillStyle = '#F4F6F9';
      for (let x = -40 * u; x < width + 60 * u; x += 68 * u) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 32 * u, 0);
        ctx.lineTo(x + 12 * u, stripeH);
        ctx.lineTo(x - 20 * u, stripeH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Side 35mm film sprocket holes
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.35;
      for (let y = 64 * u; y < height - 80 * u; y += 72 * u) {
        drawRoundedRect(ctx, 16 * u, y, 20 * u, 34 * u, 4 * u);
        ctx.fill();
        drawRoundedRect(ctx, width - 36 * u, y, 20 * u, 34 * u, 4 * u);
        ctx.fill();
      }
      break;
    }

    case 'art-museum': {
      // Ornate double gold gallery frame molding + subtle painterly wash
      const wash = ctx.createLinearGradient(0, 0, width, height);
      wash.addColorStop(0, frame.backgroundColor);
      wash.addColorStop(1, frame.accentColor);
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = frame.accentColor;
      ctx.lineWidth = 10 * u;
      ctx.globalAlpha = 0.72;
      ctx.strokeRect(20 * u, 20 * u, width - 40 * u, height - 40 * u);

      ctx.lineWidth = 2.5 * u;
      ctx.globalAlpha = 0.48;
      ctx.strokeRect(36 * u, 36 * u, width - 72 * u, height - 72 * u);

      // Corner gallery rosette dots
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.8;
      for (const [cx, cy] of [
        [36 * u, 36 * u],
        [width - 36 * u, 36 * u],
        [36 * u, height - 36 * u],
        [width - 36 * u, height - 36 * u],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 7 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'y2k-chrome': {
      // Soft pastel Y2K grid + floating chrome sparkles
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 1.5 * u;
      for (let x = 0; x < width; x += 48 * u) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 48 * u) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.85;
      drawSparkleStar(ctx, 48 * u, 52 * u, 20 * u, frame.accentColor);
      drawSparkleStar(ctx, width - 48 * u, 68 * u, 16 * u, frame.accentColor);
      drawSparkleStar(ctx, 56 * u, height - 92 * u, 18 * u, frame.accentColor);
      drawSparkleStar(ctx, width - 56 * u, height - 105 * u, 22 * u, frame.accentColor);
      break;
    }

    case 'manga-lines': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 2 * u;
      for (let y = 0; y < height; y += 22 * u) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 8 * u;
      ctx.strokeRect(18 * u, 18 * u, width - 36 * u, height - 36 * u);
      break;
    }

    case 'confetti-dots': {
      const colors = [frame.accentColor, '#2A4D88', '#E29D3E', '#2A6F68'];
      const step = 64 * u;
      let idx = 0;
      for (let y = 26 * u; y < height; y += step) {
        for (let x = 24 * u; x < width; x += step) {
          ctx.fillStyle = colors[idx % colors.length];
          ctx.globalAlpha = 0.24;
          ctx.beginPath();
          const offsetX = ((idx % 3) - 1) * 10 * u;
          const radius = (6 + (idx % 4) * 3) * u;
          ctx.arc(x + offsetX, y, radius, 0, Math.PI * 2);
          ctx.fill();
          idx += 1;
        }
      }
      break;
    }

    case 'band-poster': {
      ctx.strokeStyle = frame.accentColor;
      ctx.lineWidth = 10 * u;
      ctx.strokeRect(18 * u, 18 * u, width - 36 * u, height - 36 * u);
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(36 * u, 36 * u, width - 72 * u, height - 72 * u);
      const mark = 26 * u;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = frame.accentColor;
      ctx.fillRect(18 * u, 18 * u, mark, mark);
      ctx.fillRect(width - 18 * u - mark, 18 * u, mark, mark);
      ctx.fillRect(18 * u, height - 18 * u - mark, mark, mark);
      ctx.fillRect(width - 18 * u - mark, height - 18 * u - mark, mark, mark);
      break;
    }

    case 'vinyl-grooves': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2 * u;
      const cx = width / 2;
      const cy = height - 120 * u;
      for (let r = 80 * u; r < width * 0.9; r += 26 * u) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(24 * u, 24 * u, width - 48 * u, height - 48 * u);
      break;
    }

    case 'checker': {
      const size = 28 * u;
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.2;
      for (let row = 0; row < 2; row += 1) {
        for (let x = 0; x < width; x += size) {
          const col = Math.floor(x / size);
          if ((row + col) % 2 === 0) {
            ctx.fillRect(x, row * size, size, size);
            ctx.fillRect(x, height - (row + 1) * size, size, size);
          }
        }
      }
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
      const holeW = 24 * u;
      const holeH = 38 * u;
      const gap = 74 * u;
      for (let y = 40 * u; y < height - 60 * u; y += gap) {
        drawRoundedRect(ctx, 18 * u, y, holeW, holeH, 5 * u);
        ctx.fill();
        drawRoundedRect(ctx, width - 18 * u - holeW, y, holeW, holeH, 5 * u);
        ctx.fill();
      }
      break;
    }

    case 'stamp-border': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([12 * u, 10 * u]);
      ctx.lineWidth = 4 * u;
      ctx.strokeRect(22 * u, 22 * u, width - 44 * u, height - 44 * u);
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(36 * u, 36 * u, width - 72 * u, height - 72 * u);
      break;
    }

    case 'ribbon-scallop': {
      ctx.strokeStyle = frame.accentColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3 * u;
      const r = 18 * u;
      for (let x = r * 2; x < width - r; x += r * 2) {
        ctx.beginPath();
        ctx.arc(x, 22 * u, r, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, height - 22 * u, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws crisp foreground illustrations (cassettes, peeking cats, anime wings, stars)
 * in the bottom/corner margins AFTER photos are drawn.
 */
export function drawRichFrameForeground(
  ctx: CanvasRenderingContext2D,
  frame: FrameTemplate,
  width: number,
  height: number
) {
  ctx.save();
  const u = width / 900;

  if (frame.pattern === 'wave-cassette') {
    // Signature blue-and-white detailed cassette tape on bottom-left margin + sparkle on right
    drawCassetteTape(
      ctx,
      118 * u,
      height - Math.round(height * 0.044),
      118 * u,
      74 * u,
      frame.backgroundColor,
      frame.accentColor,
      '#FFFFFF'
    );
    drawSparkleStar(ctx, width - 92 * u, height - Math.round(height * 0.044), 16 * u, frame.accentColor);
  } else if (frame.pattern === 'cat-paws') {
    // Cute peeking cat silhouette at bottom-right
    const cx = width - 102 * u;
    const cy = height - Math.round(height * 0.036);
    ctx.fillStyle = frame.accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 28 * u, Math.PI, Math.PI * 2);
    ctx.fill();
    // Cat ears
    ctx.beginPath();
    ctx.moveTo(cx - 24 * u, cy - 10 * u);
    ctx.lineTo(cx - 18 * u, cy - 34 * u);
    ctx.lineTo(cx - 4 * u, cy - 22 * u);
    ctx.moveTo(cx + 24 * u, cy - 10 * u);
    ctx.lineTo(cx + 18 * u, cy - 34 * u);
    ctx.lineTo(cx + 4 * u, cy - 22 * u);
    ctx.fill();
    // Cute eyes
    ctx.fillStyle = frame.backgroundColor;
    ctx.beginPath();
    ctx.arc(cx - 9 * u, cy - 8 * u, 3 * u, 0, Math.PI * 2);
    ctx.arc(cx + 9 * u, cy - 8 * u, 3 * u, 0, Math.PI * 2);
    ctx.fill();

    // Paw print on bottom-left
    drawPawPrint(ctx, 96 * u, height - Math.round(height * 0.045), 24 * u, frame.accentColor, -0.2);
  } else if (frame.pattern === 'anime-scout') {
    // Minimal crossed twin-wing emblem on bottom-left
    const wx = 104 * u;
    const wy = height - Math.round(height * 0.045);
    ctx.save();
    ctx.translate(wx, wy);
    // Left dark wing + right light wing
    ctx.fillStyle = frame.accentColor;
    ctx.beginPath();
    ctx.moveTo(0, 14 * u);
    ctx.quadraticCurveTo(-24 * u, -6 * u, -18 * u, -24 * u);
    ctx.quadraticCurveTo(-4 * u, -14 * u, 4 * u, 6 * u);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = frame.textColor;
    ctx.beginPath();
    ctx.moveTo(0, 14 * u);
    ctx.quadraticCurveTo(24 * u, -6 * u, 18 * u, -24 * u);
    ctx.quadraticCurveTo(4 * u, -14 * u, -4 * u, 6 * u);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
