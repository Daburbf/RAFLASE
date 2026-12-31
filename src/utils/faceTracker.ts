import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export interface Point2D {
  x: number;
  y: number;
}

export interface TrackedFace {
  /** Center between both eyes */
  eyeCenter: Point2D;
  /** Left & right eye outer corners (in screen space after mirror/flip) */
  leftEye: Point2D;
  rightEye: Point2D;
  /** Lower eyelid centers for crying / under-eye effects */
  leftEyeLower: Point2D;
  rightEyeLower: Point2D;
  /** Top of forehead */
  foreheadTop: Point2D;
  /** Tip of nose */
  noseTip: Point2D;
  /** Midpoint between nose base and upper lip (mustache anchor) */
  mustacheAnchor: Point2D;
  /** Left and right cheek centers */
  leftCheek: Point2D;
  rightCheek: Point2D;
  /** Outer lip contour points for natural lip tint */
  lipsOuter: Point2D[];
  /** Face width in canvas pixels */
  faceWidth: number;
  /** Face height in canvas pixels */
  faceHeight: number;
  /** Head roll angle in radians */
  roll: number;
}

let landmarkerPromise: Promise<FaceLandmarker> | null = null;
let lastVideoTime = -1;

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';

async function createLandmarker(): Promise<FaceLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);

  try {
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numFaces: 5,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  } catch {
    // Graceful CPU fallback when GPU WebGL delegate is unavailable
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numFaces: 5,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  }
}

export function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = createLandmarker().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

export interface VideoProjection {
  canvasWidth: number;
  canvasHeight: number;
  videoWidth: number;
  videoHeight: number;
  isMirrored: boolean;
  isFlippedVertical: boolean;
  /** True for object-fit: cover live viewfinder; false for full raw capture canvas */
  useCoverFit: boolean;
}

function projectPoint(
  normX: number,
  normY: number,
  proj: VideoProjection
): Point2D {
  const { canvasWidth, canvasHeight, videoWidth, videoHeight, isMirrored, isFlippedVertical, useCoverFit } =
    proj;

  const rawX = isMirrored ? 1 - normX : normX;
  const rawY = isFlippedVertical ? 1 - normY : normY;

  if (!useCoverFit || videoWidth === 0 || videoHeight === 0) {
    return {
      x: rawX * canvasWidth,
      y: rawY * canvasHeight,
    };
  }

  // Exact object-fit: cover mapping so overlay locks pixel-perfect onto the cropped <video>
  const scale = Math.max(canvasWidth / videoWidth, canvasHeight / videoHeight);
  const renderedW = videoWidth * scale;
  const renderedH = videoHeight * scale;
  const offsetX = (canvasWidth - renderedW) / 2;
  const offsetY = (canvasHeight - renderedH) / 2;

  return {
    x: offsetX + rawX * renderedW,
    y: offsetY + rawY * renderedH,
  };
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Extracts up to 5 tracked faces with projected pixel landmarks for AR rendering.
 */
export function detectTrackedFaces(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestampMs: number,
  proj: VideoProjection
): TrackedFace[] {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return [];
  }

  // Avoid passing duplicate timestamps to MediaPipe VIDEO mode
  const safeTs = video.currentTime === lastVideoTime ? timestampMs + 1 : timestampMs;
  lastVideoTime = video.currentTime;

  const result = landmarker.detectForVideo(video, safeTs);
  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return [];
  }

  return result.faceLandmarks.map((lm) => {
    const p = (idx: number) => projectPoint(lm[idx].x, lm[idx].y, proj);

    const rawLeftEye = p(33);
    const rawRightEye = p(263);
    // Ensure leftEye is always the visually leftmost eye on screen so roll angle stays upright
    const isSwapped = rawLeftEye.x > rawRightEye.x;
    const leftEye = isSwapped ? rawRightEye : rawLeftEye;
    const rightEye = isSwapped ? rawLeftEye : rawRightEye;
    const leftEyeLower = isSwapped ? p(374) : p(145);
    const rightEyeLower = isSwapped ? p(145) : p(374);

    const eyeCenter = {
      x: (leftEye.x + rightEye.x) / 2,
      y: (leftEye.y + rightEye.y) / 2,
    };

    const foreheadTop = p(10);
    const chin = p(152);
    const leftTemple = p(234);
    const rightTemple = p(454);
    const noseTip = p(1);
    const noseBase = p(2);
    const upperLip = p(13);

    const mustacheAnchor = {
      x: (noseBase.x + upperLip.x) / 2,
      y: (noseBase.y + upperLip.y) / 2,
    };

    const leftCheek = p(205);
    const rightCheek = p(425);

    // MediaPipe outer lip contour landmark loop
    const lipIndices = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
    const lipsOuter = lipIndices.map((idx) => p(idx));

    const faceWidth = dist(leftTemple, rightTemple);
    const faceHeight = dist(foreheadTop, chin);
    let roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
    if (proj.isFlippedVertical) {
      roll += Math.PI;
    }

    return {
      eyeCenter,
      leftEye,
      rightEye,
      leftEyeLower,
      rightEyeLower,
      foreheadTop,
      noseTip,
      mustacheAnchor,
      leftCheek,
      rightCheek,
      lipsOuter,
      faceWidth,
      faceHeight,
      roll,
    };
  });
}
