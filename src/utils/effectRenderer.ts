import type { CameraEffectId } from '../types/booth';
import type { TrackedFace } from './faceTracker';

export interface EffectRenderOptions {
  effectId: CameraEffectId;
  faces: TrackedFace[];
  timeMs?: number;
}

function drawRealisticBlush(
  ctx: CanvasRenderingContext2D,
  face: TrackedFace,
  colorRgb: string,
  intensity = 0.32
) {
  const radius = face.faceWidth * 0.24;
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  for (const cheek of [face.leftCheek, face.rightCheek]) {
    const grad = ctx.createRadialGradient(cheek.x, cheek.y, 0, cheek.x, cheek.y, radius);
    grad.addColorStop(0, `rgba(${colorRgb}, ${intensity})`);
    grad.addColorStop(0.55, `rgba(${colorRgb}, ${intensity * 0.45})`);
    grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cheek.x, cheek.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawNoseHighlighter(ctx: CanvasRenderingContext2D, face: TrackedFace) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const r = face.faceWidth * 0.1;
  const grad = ctx.createRadialGradient(
    face.noseTip.x,
    face.noseTip.y,
    0,
    face.noseTip.x,
    face.noseTip.y,
    r
  );
  grad.addColorStop(0, 'rgba(255, 248, 240, 0.32)');
  grad.addColorStop(1, 'rgba(255, 248, 240, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(face.noseTip.x, face.noseTip.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFaceEffect(
  ctx: CanvasRenderingContext2D,
  effectId: CameraEffectId,
  face: TrackedFace,
  timeMs: number
) {
  const fw = face.faceWidth;

  switch (effectId) {
    case 'rosy-glow': {
      drawRealisticBlush(ctx, face, '235, 92, 126', 0.46);
      drawNoseHighlighter(ctx, face);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const cheek of [face.leftCheek, face.rightCheek]) {
        const hx = cheek.x;
        const hy = cheek.y - fw * 0.09;
        const hr = fw * 0.12;
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
        g.addColorStop(0, 'rgba(255, 250, 248, 0.25)');
        g.addColorStop(1, 'rgba(255, 250, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'peach-blush': {
      // Korean / Igari warm peach-coral blush across cheeks & nose bridge
      drawRealisticBlush(ctx, face, '245, 130, 96', 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      const nr = fw * 0.18;
      const ng = ctx.createRadialGradient(face.noseTip.x, face.noseTip.y, 0, face.noseTip.x, face.noseTip.y, nr);
      ng.addColorStop(0, 'rgba(245, 130, 96, 0.4)');
      ng.addColorStop(1, 'rgba(245, 130, 96, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(face.noseTip.x, face.noseTip.y, nr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawNoseHighlighter(ctx, face);
      break;
    }

    case 'eye-pearls': {
      drawRealisticBlush(ctx, face, '232, 118, 148', 0.3);
      // Editorial iridescent micro-pearls along outer eye corners
      const drawPearl = (x: number, y: number, r: number) => {
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.65, '#E2E8F0');
        g.addColorStop(1, '#94A3B8');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      };

      const offsets = [
        [0, 0, 0.024],
        [0.055, -0.025, 0.018],
        [0.035, 0.04, 0.016],
      ];
      for (const [ox, oy, rad] of offsets) {
        drawPearl(face.leftEye.x - ox * fw, face.leftEye.y + oy * fw, rad * fw);
        drawPearl(face.rightEye.x + ox * fw, face.rightEye.y + oy * fw, rad * fw);
      }
      break;
    }

    case 'soft-contour': {
      // Subtle sculpted warm bronzer under cheekbones + bright nose bridge
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const cr = fw * 0.24;
      for (const [idx, cheek] of [face.leftCheek, face.rightCheek].entries()) {
        const dir = idx === 0 ? -1 : 1;
        const cx = cheek.x + dir * fw * 0.07;
        const cy = cheek.y + fw * 0.09;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        g.addColorStop(0, 'rgba(138, 92, 66, 0.22)');
        g.addColorStop(1, 'rgba(138, 92, 66, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawNoseHighlighter(ctx, face);
      break;
    }

    case 'berry-lips': {
      drawRealisticBlush(ctx, face, '210, 78, 114', 0.26);
      if (face.lipsOuter.length > 3) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.filter = `blur(${Math.max(1.2, fw * 0.012)}px)`;
        ctx.beginPath();
        face.lipsOuter.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(168, 32, 72, 0.42)';
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'cheek-heart': {
      drawRealisticBlush(ctx, face, '235, 102, 134', 0.36);
      // Tiny minimal editorial heart stamp on right cheekbone
      ctx.save();
      ctx.translate(face.rightCheek.x + fw * 0.04, face.rightCheek.y - fw * 0.06);
      ctx.rotate(face.roll + 0.14);
      const s = fw * 0.09;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 0.55, -s * 0.25, -s, s * 0.35, 0, s);
      ctx.bezierCurveTo(s, s * 0.35, s * 0.55, -s * 0.25, 0, s * 0.35);
      ctx.closePath();
      ctx.fillStyle = 'rgba(190, 24, 93, 0.85)';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'crying': {
      // Subtle rosy flush around nose tip & under-eyes
      drawRealisticBlush(ctx, face, '230, 96, 118', 0.34);
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      const nr = fw * 0.14;
      const ng = ctx.createRadialGradient(
        face.noseTip.x,
        face.noseTip.y,
        0,
        face.noseTip.x,
        face.noseTip.y,
        nr
      );
      ng.addColorStop(0, 'rgba(225, 86, 108, 0.5)');
      ng.addColorStop(1, 'rgba(225, 86, 108, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(face.noseTip.x, face.noseTip.y, nr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Glossy wet waterline & animated glossy teardrops from both lower eyelids
      const t = (timeMs * 0.00055) % 1;
      const drawTeardrop = (x: number, y: number, r: number, alpha: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(face.roll);
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.45);
        ctx.bezierCurveTo(r * 0.95, -r * 0.2, r * 1.05, r * 0.95, 0, r * 1.05);
        ctx.bezierCurveTo(-r * 1.05, r * 0.95, -r * 0.95, -r * 0.2, 0, -r * 1.45);
        ctx.closePath();

        const tearGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.1, r * 0.08, 0, r * 0.15, r * 1.25);
        tearGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * alpha})`);
        tearGrad.addColorStop(0.45, `rgba(186, 230, 253, ${0.65 * alpha})`);
        tearGrad.addColorStop(1, `rgba(125, 211, 252, ${0.22 * alpha})`);
        ctx.fillStyle = tearGrad;
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * alpha})`;
        ctx.lineWidth = Math.max(0.8, r * 0.12);
        ctx.stroke();
        ctx.restore();
      };

      const sinR = Math.sin(face.roll);
      const cosR = Math.cos(face.roll);

      for (const [eyeIdx, origin] of [face.leftEyeLower, face.rightEyeLower].entries()) {
        // Wet glistening pool along lower eyelid
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const poolR = fw * 0.11;
        const pool = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, poolR);
        pool.addColorStop(0, 'rgba(224, 244, 255, 0.72)');
        pool.addColorStop(0.6, 'rgba(186, 230, 253, 0.28)');
        pool.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, poolR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle wet streak down the cheek
        const streakLen = fw * 0.42;
        const endX = origin.x - sinR * streakLen;
        const endY = origin.y + cosR * streakLen;
        ctx.save();
        const streakGrad = ctx.createLinearGradient(origin.x, origin.y, endX, endY);
        streakGrad.addColorStop(0, 'rgba(224, 244, 255, 0.42)');
        streakGrad.addColorStop(0.65, 'rgba(186, 230, 253, 0.2)');
        streakGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = Math.max(2, fw * 0.032);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.restore();

        // Two staggered animated falling teardrops per eye
        for (const phaseShift of [0, 0.5]) {
          const p = (t + phaseShift + eyeIdx * 0.18) % 1;
          const distDown = p * streakLen;
          const dx = origin.x - sinR * distDown;
          const dy = origin.y + cosR * distDown;
          const alpha = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
          drawTeardrop(dx, dy, fw * 0.038 * (0.85 + p * 0.25), alpha);
        }
      }
      break;
    }

    case 'anime-blush': {
      // Soft pink anime blush oval + crisp diagonal anime hatch lines (///) on both cheeks
      drawRealisticBlush(ctx, face, '244, 102, 134', 0.54);
      for (const cheek of [face.leftCheek, face.rightCheek]) {
        ctx.save();
        ctx.translate(cheek.x, cheek.y - fw * 0.02);
        ctx.rotate(face.roll);

        // Soft rosy pill base
        const rx = fw * 0.16;
        const ry = fw * 0.085;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, 'rgba(244, 96, 132, 0.44)');
        g.addColorStop(1, 'rgba(244, 96, 132, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4 diagonal anime blush lines (///)
        ctx.strokeStyle = 'rgba(219, 39, 98, 0.78)';
        ctx.lineWidth = Math.max(1.6, fw * 0.017);
        ctx.lineCap = 'round';
        const spacing = fw * 0.052;
        const lineH = fw * 0.055;
        for (let i = -1.5; i <= 1.5; i += 1) {
          const lx = i * spacing;
          ctx.beginPath();
          ctx.moveTo(lx + fw * 0.018, -lineH);
          ctx.lineTo(lx - fw * 0.018, lineH);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case 'anime-angry': {
      // Pulsing anime anger vein mark on the upper-right forehead/temple
      const pulse = 1 + 0.14 * Math.sin(timeMs * 0.012);
      ctx.save();
      ctx.translate(face.foreheadTop.x, face.foreheadTop.y);
      ctx.rotate(face.roll);

      // Subtle angry brow shadow across upper forehead
      const shadowGrad = ctx.createLinearGradient(0, -fw * 0.05, 0, fw * 0.34);
      shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
      shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(0, fw * 0.14, fw * 0.44, fw * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anchor on upper-right temple
      ctx.translate(fw * 0.27, fw * 0.06);
      ctx.rotate(0.18);
      ctx.scale(pulse, pulse);

      const s = fw * 0.11;
      const drawVeinArcs = (strokeColor: string, lineWidth: number) => {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // 4 opposing curved corners forming the classic anime anger vein
        const corners: Array<[number, number]> = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ];
        for (const [sx, sy] of corners) {
          ctx.beginPath();
          ctx.moveTo(sx * s * 1.05, sy * s * 0.22);
          ctx.quadraticCurveTo(sx * s * 0.24, sy * s * 0.24, sx * s * 0.22, sy * s * 1.05);
          ctx.stroke();
        }
      };

      // White crisp outline + vivid crimson inner vein
      drawVeinArcs('rgba(255, 255, 255, 0.92)', Math.max(4, fw * 0.044));
      drawVeinArcs('#DC2626', Math.max(2.2, fw * 0.024));
      ctx.restore();
      break;
    }

    case 'clear-glasses': {
      ctx.save();
      ctx.translate(face.eyeCenter.x, face.eyeCenter.y);
      ctx.rotate(face.roll);
      const u = fw * 0.88;
      const r = u * 0.22;
      const cxOffset = u * 0.29;

      // Soft shadow on cheeks
      ctx.save();
      ctx.filter = `blur(${Math.max(1.5, u * 0.02)}px)`;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = u * 0.03;
      ctx.beginPath();
      ctx.arc(-cxOffset, u * 0.03, r, 0, Math.PI * 2);
      ctx.moveTo(cxOffset + r, u * 0.03);
      ctx.arc(cxOffset, u * 0.03, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Thin champagne-gold optical frames
      ctx.strokeStyle = '#C9A96E';
      ctx.lineWidth = u * 0.024;
      ctx.beginPath();
      ctx.moveTo(-cxOffset + r, -u * 0.02);
      ctx.quadraticCurveTo(0, -u * 0.08, cxOffset - r, -u * 0.02);
      ctx.stroke();

      for (const lx of [-cxOffset, cxOffset]) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(235, 245, 255, 0.14)';
        ctx.fill();
        ctx.strokeStyle = '#C9A96E';
        ctx.lineWidth = u * 0.024;
        ctx.stroke();

        // Crisp subtle glass glare
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(lx - r * 0.4, -r);
        ctx.lineTo(lx - r * 0.1, -r);
        ctx.lineTo(lx - r * 0.65, r);
        ctx.lineTo(lx - r * 0.9, r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'cateye-shades': {
      ctx.save();
      ctx.translate(face.eyeCenter.x, face.eyeCenter.y);
      ctx.rotate(face.roll);
      const u = fw * 0.9;
      const gap = u * 0.065;

      // Bridge
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = u * 0.036;
      ctx.beginPath();
      ctx.moveTo(-gap, -u * 0.04);
      ctx.quadraticCurveTo(0, -u * 0.09, gap, -u * 0.04);
      ctx.stroke();

      const drawWing = (dir: -1 | 1) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(gap, -u * 0.06);
        ctx.lineTo(u * 0.56, -u * 0.16);
        ctx.quadraticCurveTo(u * 0.5, u * 0.16, u * 0.24, u * 0.14);
        ctx.quadraticCurveTo(gap, u * 0.12, gap, -u * 0.06);
        ctx.closePath();

        const g = ctx.createLinearGradient(gap, -u * 0.16, u * 0.56, u * 0.16);
        g.addColorStop(0, 'rgba(20, 20, 26, 0.92)');
        g.addColorStop(1, 'rgba(42, 42, 54, 0.78)');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = u * 0.026;
        ctx.strokeStyle = '#09090B';
        ctx.stroke();
        ctx.restore();
      };
      drawWing(-1);
      drawWing(1);
      ctx.restore();
      break;
    }

    case 'knit-beanie': {
      ctx.save();
      ctx.translate(face.foreheadTop.x, face.foreheadTop.y);
      ctx.rotate(face.roll);
      const u = fw * 1.04;

      // Soft forehead shadow
      ctx.save();
      ctx.filter = `blur(${Math.max(2, u * 0.03)}px)`;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.roundRect(-u * 0.55, u * 0.01, u * 1.1, u * 0.1, u * 0.05);
      ctx.fill();
      ctx.restore();

      // Dome of ribbed beanie in coastal Deep Blue
      const domeGrad = ctx.createLinearGradient(-u * 0.5, -u * 0.55, u * 0.5, u * 0.05);
      domeGrad.addColorStop(0, '#3B5E98');
      domeGrad.addColorStop(0.55, '#243F70');
      domeGrad.addColorStop(1, '#15284A');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.54, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      // Folded ribbed cuff
      const cuffGrad = ctx.createLinearGradient(0, -u * 0.14, 0, u * 0.08);
      cuffGrad.addColorStop(0, '#2E508A');
      cuffGrad.addColorStop(1, '#1B3460');
      ctx.fillStyle = cuffGrad;
      ctx.beginPath();
      ctx.roundRect(-u * 0.58, -u * 0.13, u * 1.16, u * 0.22, u * 0.08);
      ctx.fill();

      // Subtle vertical knit ribs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = u * 0.015;
      for (let rx = -0.46; rx <= 0.46; rx += 0.115) {
        ctx.beginPath();
        ctx.moveTo(rx * u, -u * 0.12);
        ctx.lineTo(rx * u, u * 0.08);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'satin-ribbon': {
      ctx.save();
      ctx.translate(face.foreheadTop.x, face.foreheadTop.y);
      ctx.rotate(face.roll);
      const u = fw * 0.94;

      const bandGrad = ctx.createLinearGradient(-u * 0.5, -u * 0.1, u * 0.5, u * 0.1);
      bandGrad.addColorStop(0, '#9D174D');
      bandGrad.addColorStop(0.5, '#EC4899');
      bandGrad.addColorStop(1, '#9D174D');
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = u * 0.075;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, u * 0.45, u * 0.62, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      // Satin bow
      ctx.save();
      ctx.translate(u * 0.28, -u * 0.1);
      ctx.rotate(0.24);
      const bowGrad = ctx.createLinearGradient(-u * 0.2, -u * 0.1, u * 0.2, u * 0.1);
      bowGrad.addColorStop(0, '#F472B6');
      bowGrad.addColorStop(0.5, '#DB2777');
      bowGrad.addColorStop(1, '#9D174D');
      ctx.fillStyle = bowGrad;
      ctx.beginPath();
      ctx.ellipse(-u * 0.17, 0, u * 0.19, u * 0.11, -0.15, 0, Math.PI * 2);
      ctx.ellipse(u * 0.17, 0, u * 0.19, u * 0.11, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#831843';
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      drawRealisticBlush(ctx, face, '235, 102, 146', 0.34);
      break;
    }

    case 'gold-crown': {
      ctx.save();
      ctx.translate(face.foreheadTop.x, face.foreheadTop.y);
      ctx.rotate(face.roll);
      const u = fw * 0.88;

      const grad = ctx.createLinearGradient(-u * 0.45, -u * 0.5, u * 0.45, 0);
      grad.addColorStop(0, '#FEF08A');
      grad.addColorStop(0.45, '#EAB308');
      grad.addColorStop(1, '#A16207');

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#713F12';
      ctx.lineWidth = u * 0.02;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-u * 0.44, -u * 0.05);
      ctx.lineTo(-u * 0.5, -u * 0.42);
      ctx.lineTo(-u * 0.18, -u * 0.2);
      ctx.lineTo(0, -u * 0.52);
      ctx.lineTo(u * 0.18, -u * 0.2);
      ctx.lineTo(u * 0.5, -u * 0.42);
      ctx.lineTo(u * 0.44, -u * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'sunkissed': {
      drawRealisticBlush(ctx, face, '224, 118, 84', 0.44);
      drawNoseHighlighter(ctx, face);
      // Subtle natural translucent freckles across nose bridge & upper cheeks
      ctx.save();
      ctx.translate(face.noseTip.x, face.noseTip.y - fw * 0.02);
      ctx.rotate(face.roll);
      const freckleOffsets = [
        [-0.28, 0.02, 1.3],
        [-0.22, -0.04, 1.1],
        [-0.17, 0.05, 1.4],
        [-0.11, -0.01, 1.0],
        [-0.04, 0.03, 1.2],
        [0.03, -0.02, 1.1],
        [0.09, 0.02, 1.3],
        [0.16, -0.03, 1.1],
        [0.21, 0.04, 1.4],
        [0.27, 0.0, 1.2],
        [-0.24, 0.08, 1.0],
        [0.24, 0.08, 1.0],
      ];
      for (const [ox, oy, sz] of freckleOffsets) {
        ctx.fillStyle = 'rgba(116, 64, 38, 0.36)';
        ctx.beginPath();
        ctx.arc(ox * fw, oy * fw, (sz / 160) * fw, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'cheek-glitter': {
      drawRealisticBlush(ctx, face, '232, 110, 152', 0.34);
      const t = timeMs * 0.004;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const specks = [
        [-0.08, -0.06],
        [0.02, -0.09],
        [0.09, -0.03],
        [-0.04, 0.02],
        [0.06, 0.04],
        [-0.11, 0.0],
      ];
      for (const [cIdx, cheek] of [face.leftCheek, face.rightCheek].entries()) {
        specks.forEach(([sx, sy], idx) => {
          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t + idx * 1.3 + cIdx * 2));
          const x = cheek.x + sx * fw;
          const y = cheek.y - fw * 0.05 + sy * fw;
          const r = fw * 0.018 * (0.7 + twinkle * 0.6);
          const color = idx % 2 === 0 ? `rgba(255, 250, 220, ${twinkle})` : `rgba(215, 236, 255, ${twinkle})`;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
      break;
    }

    case 'studio-shades': {
      ctx.save();
      ctx.translate(face.eyeCenter.x, face.eyeCenter.y);
      ctx.rotate(face.roll);
      const u = fw * 0.88;
      const lensW = u * 0.47;
      const lensH = u * 0.29;
      const gap = u * 0.075;

      // Soft cast shadow on face for realism
      ctx.save();
      ctx.filter = `blur(${Math.max(2, u * 0.035)}px)`;
      ctx.fillStyle = 'rgba(10, 14, 24, 0.34)';
      ctx.beginPath();
      ctx.roundRect(-gap - lensW, -lensH / 2 + u * 0.05, lensW, lensH, [u * 0.05, u * 0.05, u * 0.16, u * 0.16]);
      ctx.roundRect(gap, -lensH / 2 + u * 0.05, lensW, lensH, [u * 0.05, u * 0.05, u * 0.16, u * 0.16]);
      ctx.fill();
      ctx.restore();

      // Metallic double bridge
      const metalGrad = ctx.createLinearGradient(0, -lensH / 2, 0, 0);
      metalGrad.addColorStop(0, '#CBD5E1');
      metalGrad.addColorStop(0.5, '#64748B');
      metalGrad.addColorStop(1, '#1E293B');
      ctx.strokeStyle = metalGrad;
      ctx.lineWidth = u * 0.026;
      ctx.beginPath();
      ctx.moveTo(-gap, -lensH * 0.28);
      ctx.quadraticCurveTo(0, -lensH * 0.36, gap, -lensH * 0.28);
      ctx.moveTo(-gap, -lensH * 0.08);
      ctx.quadraticCurveTo(0, -lensH * 0.15, gap, -lensH * 0.08);
      ctx.stroke();

      const drawRealisticLens = (x: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, -lensH / 2, lensW, lensH, [u * 0.05, u * 0.05, u * 0.16, u * 0.16]);
        // Realistic smoked gradient glass
        const glass = ctx.createLinearGradient(x, -lensH / 2, x, lensH / 2);
        glass.addColorStop(0, 'rgba(15, 22, 36, 0.92)');
        glass.addColorStop(0.6, 'rgba(22, 30, 46, 0.82)');
        glass.addColorStop(1, 'rgba(34, 46, 68, 0.68)');
        ctx.fillStyle = glass;
        ctx.fill();

        // Thin titanium rim
        ctx.lineWidth = u * 0.024;
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        // Realistic soft sky reflection sheen
        ctx.clip();
        const glare = ctx.createLinearGradient(x, -lensH / 2, x + lensW * 0.7, lensH * 0.3);
        glare.addColorStop(0, 'rgba(226, 238, 255, 0.34)');
        glare.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
        glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glare;
        ctx.beginPath();
        ctx.ellipse(x + lensW * 0.3, -lensH * 0.25, lensW * 0.55, lensH * 0.4, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawRealisticLens(-gap - lensW);
      drawRealisticLens(gap);
      ctx.restore();
      break;
    }

    case 'y2k-shades': {
      ctx.save();
      ctx.translate(face.eyeCenter.x, face.eyeCenter.y);
      ctx.rotate(face.roll);
      const u = fw * 0.9;
      const lensW = u * 0.46;
      const lensH = u * 0.24;
      const gap = u * 0.07;

      // Sleek silver bridge
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = u * 0.024;
      ctx.beginPath();
      ctx.moveTo(-gap, -lensH * 0.1);
      ctx.quadraticCurveTo(0, -lensH * 0.2, gap, -lensH * 0.1);
      ctx.stroke();

      const drawTintedLens = (x: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, -lensH / 2, lensW, lensH, u * 0.08);
        const tint = ctx.createLinearGradient(x, -lensH / 2, x, lensH / 2);
        tint.addColorStop(0, 'rgba(56, 106, 184, 0.62)');
        tint.addColorStop(0.55, 'rgba(124, 148, 184, 0.38)');
        tint.addColorStop(1, 'rgba(240, 171, 200, 0.28)');
        ctx.fillStyle = tint;
        ctx.fill();
        ctx.lineWidth = u * 0.014;
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.68)';
        ctx.stroke();

        // Crisp specular diagonal reflection
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.moveTo(x + lensW * 0.15, -lensH);
        ctx.lineTo(x + lensW * 0.32, -lensH);
        ctx.lineTo(x + lensW * 0.04, lensH);
        ctx.lineTo(x - lensW * 0.1, lensH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      drawTintedLens(-gap - lensW);
      drawTintedLens(gap);
      ctx.restore();
      break;
    }

    case 'christmas-velvet': {
      ctx.save();
      ctx.translate(face.foreheadTop.x, face.foreheadTop.y);
      ctx.rotate(face.roll);
      const u = fw * 0.94;

      // Soft forehead contact shadow
      ctx.save();
      ctx.filter = `blur(${Math.max(2, u * 0.03)}px)`;
      ctx.strokeStyle = 'rgba(20, 8, 8, 0.28)';
      ctx.lineWidth = u * 0.09;
      ctx.beginPath();
      ctx.arc(0, u * 0.49, u * 0.62, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.restore();

      // 3D Velvet red headband
      const bandGrad = ctx.createLinearGradient(0, -u * 0.2, 0, u * 0.1);
      bandGrad.addColorStop(0, '#E11D48');
      bandGrad.addColorStop(0.5, '#9F1239');
      bandGrad.addColorStop(1, '#580B20');
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = u * 0.09;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, u * 0.45, u * 0.62, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      // Shaded 3D antlers
      for (const dir of [-1, 1] as const) {
        const baseX = dir * u * 0.3;
        const baseY = -u * 0.06;
        const antlerGrad = ctx.createLinearGradient(baseX, baseY, baseX + dir * u * 0.25, baseY - u * 0.55);
        antlerGrad.addColorStop(0, '#5C331A');
        antlerGrad.addColorStop(0.6, '#8B5A36');
        antlerGrad.addColorStop(1, '#B8845A');

        ctx.strokeStyle = antlerGrad;
        ctx.lineWidth = u * 0.075;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(baseX + dir * u * 0.12, baseY - u * 0.34, baseX + dir * u * 0.28, baseY - u * 0.54);
        ctx.moveTo(baseX + dir * u * 0.11, baseY - u * 0.21);
        ctx.lineTo(baseX - dir * u * 0.05, baseY - u * 0.4);
        ctx.moveTo(baseX + dir * u * 0.19, baseY - u * 0.36);
        ctx.lineTo(baseX + dir * u * 0.37, baseY - u * 0.33);
        ctx.stroke();
      }

      // Soft holly & berries
      ctx.fillStyle = '#14532D';
      ctx.beginPath();
      ctx.ellipse(-u * 0.12, -u * 0.15, u * 0.14, u * 0.058, -0.38, 0, Math.PI * 2);
      ctx.ellipse(u * 0.12, -u * 0.15, u * 0.14, u * 0.058, 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(0, -u * 0.15, u * 0.052, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawRealisticBlush(ctx, face, '220, 72, 92', 0.34);
      break;
    }

    default:
      break;
  }
}

/**
 * Renders realistic & anime multi-face AR filters onto ALL tracked faces (up to 5 people).
 */
export function drawCameraEffect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: EffectRenderOptions
) {
  const { effectId, faces, timeMs = 0 } = options;
  if (effectId === 'none') return;

  ctx.save();

  for (const face of faces) {
    drawFaceEffect(ctx, effectId, face, timeMs);
  }

  if (effectId === 'sunkissed') {
    ctx.globalCompositeOperation = 'screen';
    const warm = ctx.createRadialGradient(width * 0.15, height * 0.12, 0, width * 0.15, height * 0.12, width * 0.7);
    warm.addColorStop(0, 'rgba(255, 198, 128, 0.26)');
    warm.addColorStop(1, 'rgba(255, 198, 128, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
