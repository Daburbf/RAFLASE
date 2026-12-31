import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CAMERA_EFFECTS } from '../data/effects';
import { GENRE_LABELS, LAYOUT_SPECS, PHOTO_FILTERS } from '../data/frames';
import type { CameraEffectId, FrameTemplate, PhotoAdjustment, PhotoFilterId } from '../types/booth';
import { downloadPhotoStrip } from '../utils/canvasRenderer';
import { drawCameraEffect } from '../utils/effectRenderer';
import { detectTrackedFaces, getFaceLandmarker } from '../utils/faceTracker';
import { CameraEffectTray } from './CameraEffectTray';
import { CustomSelect } from './CustomSelect';
import { InteractiveStripPreview } from './InteractiveStripPreview';
import { SlidingTabs } from './SlidingTabs';

interface PhotoboothStudioProps {
  frames: FrameTemplate[];
  selectedFrame: FrameTemplate;
  onSelectFrame: (frame: FrameTemplate) => void;
  onOpenCatalog: () => void;
}

type CaptureMode = 'camera' | 'upload';
type CameraState = 'idle' | 'loading' | 'active' | 'error';

interface ExtendedTrackCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
  zoom?: { min: number; max: number; step: number };
}

interface ExtendedTrackConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean;
  zoom?: number;
}

interface ExtendedTrackSettings extends MediaTrackSettings {
  zoom?: number;
}

interface CameraLensOption {
  id: string;
  label: string;
  kind: 'zoom' | 'device';
  zoomValue?: number;
  deviceId?: string;
}

const DEFAULT_ADJUSTMENT: PhotoAdjustment = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  rotate: 0,
};

const DEFAULT_LENS_OPTIONS: CameraLensOption[] = [
  { id: 'zoom-1', label: '1x', kind: 'zoom', zoomValue: 1 },
];

function formatZoomLabel(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}x`;
}

function buildZoomStops(min: number, max: number): number[] {
  const stops: number[] = [];
  const pushUnique = (val: number) => {
    const clamped = Math.max(min, Math.min(max, val));
    const lbl = formatZoomLabel(clamped);
    if (!stops.some((existing) => formatZoomLabel(existing) === lbl)) {
      stops.push(clamped);
    }
  };

  if (min <= 0.85) {
    pushUnique(min);
  }
  if (min <= 1.05 && max >= 0.95) {
    pushUnique(1);
  } else {
    pushUnique(min);
  }

  for (const standard of [1.5, 2, 3, 5, 10]) {
    if (standard <= max + 0.05 && standard >= min - 0.05) {
      pushUnique(standard);
    }
  }

  const highest = stops[stops.length - 1] ?? min;
  if (max - highest >= 0.4 && stops.length < 6) {
    pushUnique(max);
  }

  return stops.sort((a, b) => a - b);
}

function classifyDeviceFacing(label: string): 'user' | 'environment' | 'unknown' {
  if (/back|rear|environment|belakang/i.test(label)) return 'environment';
  if (/front|user|facetime|selfie|truedepth|depan/i.test(label)) return 'user';
  return 'unknown';
}

function getPhysicalLensMeta(label: string, fallbackIndex: number): { label: string; order: number } {
  if (/ultra\s*wide|0\.5|0\.6|super\s*wide/i.test(label)) return { label: '0.5x', order: 0 };
  if (/wide|main|normal|standard|default/i.test(label) && !/ultra/i.test(label)) {
    return { label: '1x', order: 1 };
  }
  if (/tele|periscope|zoom/i.test(label)) return { label: '2x', order: 2 };
  if (/macro/i.test(label)) return { label: 'Macro', order: 3 };
  return {
    label: fallbackIndex === 0 ? '1x' : `Lensa ${fallbackIndex + 1}`,
    order: 1 + fallbackIndex,
  };
}

function buildLensOptionsForCamera(params: {
  videoInputs: MediaDeviceInfo[];
  activeDeviceId?: string;
  requestedFacing: 'user' | 'environment';
  hwZoomRange: { min: number; max: number } | null;
  currentZoom?: number;
}): { options: CameraLensOption[]; activeId: string } {
  const { videoInputs, activeDeviceId, requestedFacing, hwZoomRange, currentZoom } = params;
  const sameSideDevices = videoInputs.filter(
    (d) => d.deviceId && classifyDeviceFacing(d.label) === requestedFacing
  );

  if (hwZoomRange && hwZoomRange.max > hwZoomRange.min + 0.05) {
    const stops = buildZoomStops(hwZoomRange.min, hwZoomRange.max);
    const options: CameraLensOption[] = stops.map((z) => ({
      id: `zoom-${formatZoomLabel(z)}`,
      label: formatZoomLabel(z),
      kind: 'zoom',
      zoomValue: z,
      deviceId: activeDeviceId,
    }));

    // If main camera zoom starts at 1x but device exposes a separate ultrawide physical lens
    if (hwZoomRange.min >= 0.95) {
      const ultraWide = sameSideDevices.find(
        (d) => d.deviceId !== activeDeviceId && /ultra\s*wide|0\.5|0\.6|super\s*wide/i.test(d.label)
      );
      if (ultraWide) {
        options.unshift({
          id: `device-${ultraWide.deviceId}`,
          label: '0.5x',
          kind: 'device',
          deviceId: ultraWide.deviceId,
        });
      }
    }

    const targetZoom = typeof currentZoom === 'number' ? currentZoom : 1;
    let closest = options.find((o) => o.kind === 'zoom') ?? options[0];
    let bestDiff = Infinity;
    for (const opt of options) {
      if (opt.kind === 'zoom' && opt.zoomValue !== undefined) {
        const diff = Math.abs(opt.zoomValue - targetZoom);
        if (diff < bestDiff) {
          bestDiff = diff;
          closest = opt;
        }
      }
    }

    return { options, activeId: closest.id };
  }

  if (sameSideDevices.length > 1) {
    const usedLabels = new Set<string>();
    const mapped = sameSideDevices.slice(0, 4).map((d, idx) => {
      const meta = getPhysicalLensMeta(d.label, idx);
      let finalLabel = meta.label;
      if (usedLabels.has(finalLabel)) {
        finalLabel = `Lensa ${idx + 1}`;
      }
      usedLabels.add(finalLabel);
      return {
        option: {
          id: `device-${d.deviceId}`,
          label: finalLabel,
          kind: 'device' as const,
          deviceId: d.deviceId,
        },
        order: meta.order,
      };
    });

    mapped.sort((a, b) => a.order - b.order);
    const options = mapped.map((m) => m.option);
    const activeMatch = options.find((o) => o.deviceId === activeDeviceId) ?? options[0];
    return { options, activeId: activeMatch.id };
  }

  return {
    options: [
      {
        id: 'zoom-1',
        label: '1x',
        kind: 'zoom',
        zoomValue: 1,
        deviceId: activeDeviceId,
      },
    ],
    activeId: 'zoom-1',
  };
}

const TIMER_OPTIONS = [
  { value: 0, label: '0d' },
  { value: 3, label: '3d' },
  { value: 5, label: '5d' },
  { value: 10, label: '10d' },
];

export function PhotoboothStudio({
  frames,
  selectedFrame,
  onSelectFrame,
  onOpenCatalog,
}: PhotoboothStudioProps) {
  const spec = LAYOUT_SPECS[selectedFrame.layout];
  const shotCount = spec.shotCount;

  const [mode, setMode] = useState<CaptureMode>('camera');
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [isFlippedVertical, setIsFlippedVertical] = useState(false);
  const [lensOptions, setLensOptions] = useState<CameraLensOption[]>(DEFAULT_LENS_OPTIONS);
  const [activeLensId, setActiveLensId] = useState<string>(DEFAULT_LENS_OPTIONS[0].id);
  const [hwZoomRange, setHwZoomRange] = useState<{ min: number; max: number } | null>(null);
  const [liveZoom, setLiveZoom] = useState<number>(1);
  const [showZoomBadge, setShowZoomBadge] = useState<boolean>(false);

  // Hardware LED torch support + Screen flash option
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [screenFlashEnabled, setScreenFlashEnabled] = useState(true);
  const [screenFlashBurst, setScreenFlashBurst] = useState(false);

  const [photos, setPhotos] = useState<Array<string | null>>(() => Array(shotCount).fill(null));
  const [photoAdjustments, setPhotoAdjustments] = useState<PhotoAdjustment[]>(() =>
    Array.from({ length: shotCount }, () => ({ ...DEFAULT_ADJUSTMENT }))
  );
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [filterId, setFilterId] = useState<PhotoFilterId>('none');
  const [effectId, setEffectId] = useState<CameraEffectId>('none');
  const [trackerStatus, setTrackerStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [detectedFaceCount, setDetectedFaceCount] = useState<number>(0);
  const [timerSeconds, setTimerSeconds] = useState<number>(3);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturingSequence, setIsCapturingSequence] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  const [caption, setCaption] = useState('');
  const [showDate, setShowDate] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const effectOverlayRef = useRef<HTMLCanvasElement | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const activeDeviceIdRef = useRef<string | undefined>(undefined);
  const liveZoomRef = useRef<number>(1);
  const cameraPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; startZoom: number } | null>(null);
  const isApplyingZoomRef = useRef<boolean>(false);
  const pendingZoomRef = useRef<number | null>(null);
  const zoomBadgeTimerRef = useRef<number | null>(null);
  const cancelCaptureRef = useRef(false);
  const slotFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadSlotRef = useRef<number>(0);

  useEffect(() => {
    setPhotos((prev) => {
      const next = Array<string | null>(shotCount).fill(null);
      for (let i = 0; i < Math.min(prev.length, shotCount); i += 1) {
        next[i] = prev[i];
      }
      return next;
    });
    setPhotoAdjustments((prev) =>
      Array.from({ length: shotCount }, (_, i) => prev[i] ?? { ...DEFAULT_ADJUSTMENT })
    );
    setActiveSlot((prev) => Math.min(prev, shotCount - 1));
  }, [shotCount]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchSupported(false);
    setTorchEnabled(false);
    setCameraState('idle');
  }, []);

  const startCamera = useCallback(
    async (
      requestedFacing: 'user' | 'environment' = facingMode,
      options?: {
        deviceId?: string;
        targetZoom?: number;
        preserveLenses?: boolean;
        targetLensId?: string;
      }
    ) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState('error');
        setCameraError(
          'Browser ini tidak mendukung akses kamera. Gunakan mode Unggah Foto di sebelah kanan.'
        );
        return;
      }

      stopCamera();
      setCameraState('loading');
      setCameraError(null);

      try {
        const videoConstraints: MediaTrackConstraints = options?.deviceId
          ? {
              deviceId: { exact: options.deviceId },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            }
          : {
              facingMode: requestedFacing,
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });
        streamRef.current = stream;

        // Detect hardware LED flash (torch) and hardware zoom capability on active camera track
        const videoTrack = stream.getVideoTracks()[0];
        const trackSettings = (
          videoTrack && typeof videoTrack.getSettings === 'function'
            ? videoTrack.getSettings()
            : {}
        ) as ExtendedTrackSettings;
        activeDeviceIdRef.current = trackSettings.deviceId;

        let detectedZoomRange: { min: number; max: number } | null = null;
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const capabilities = videoTrack.getCapabilities() as ExtendedTrackCapabilities;
          setTorchSupported(Boolean(capabilities.torch));
          if (capabilities.zoom && typeof capabilities.zoom.min === 'number') {
            detectedZoomRange = { min: capabilities.zoom.min, max: capabilities.zoom.max };
            setHwZoomRange(detectedZoomRange);
          } else {
            setHwZoomRange(null);
          }
        } else {
          setTorchSupported(false);
          setHwZoomRange(null);
        }
        setTorchEnabled(false);

        // Apply requested hardware zoom if switching back to a zoom-capable lens
        if (
          videoTrack &&
          detectedZoomRange &&
          typeof options?.targetZoom === 'number'
        ) {
          const clamped = Math.max(
            detectedZoomRange.min,
            Math.min(detectedZoomRange.max, options.targetZoom)
          );
          try {
            const constraint: ExtendedTrackConstraintSet = { zoom: clamped };
            await videoTrack.applyConstraints({ advanced: [constraint] });
          } catch {
            // Ignore if device rejects immediate zoom constraint
          }
        }

        // Detect available cameras & native lenses on this device
        let videoInputs: MediaDeviceInfo[] = [];
        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            videoInputs = devices.filter((d) => d.kind === 'videoinput');
            setHasMultipleCameras(videoInputs.length > 1);
          } catch {
            setHasMultipleCameras(false);
          }
        }

        if (options?.preserveLenses && options.targetLensId) {
          setActiveLensId(options.targetLensId);
        } else {
          const detected = buildLensOptionsForCamera({
            videoInputs,
            activeDeviceId: trackSettings.deviceId,
            requestedFacing,
            hwZoomRange: detectedZoomRange,
            currentZoom: options?.targetZoom ?? trackSettings.zoom,
          });
          setLensOptions(detected.options);
          setActiveLensId(detected.activeId);
        }

        const initialZoom =
          typeof options?.targetZoom === 'number'
            ? options.targetZoom
            : typeof trackSettings.zoom === 'number'
              ? trackSettings.zoom
              : 1;
        liveZoomRef.current = initialZoom;
        setLiveZoom(initialZoom);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraState('active');
      } catch (err) {
        setCameraState('error');
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Aktifkan izin kamera di browser atau pindah ke mode Unggah Foto.'
            : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain. Anda tetap bisa memakai mode Unggah Foto.';
        setCameraError(message);
      }
    },
    [facingMode, stopCamera]
  );

  const flashZoomBadge = useCallback(() => {
    setShowZoomBadge(true);
    if (zoomBadgeTimerRef.current !== null) {
      window.clearTimeout(zoomBadgeTimerRef.current);
    }
    zoomBadgeTimerRef.current = window.setTimeout(() => {
      setShowZoomBadge(false);
    }, 1100);
  }, []);

  const applyHardwareZoom = useCallback(
    async (rawZoom: number) => {
      if (!streamRef.current || !hwZoomRange) return;
      const clamped = Math.max(hwZoomRange.min, Math.min(hwZoomRange.max, rawZoom));
      const rounded = Math.round(clamped * 20) / 20;
      liveZoomRef.current = rounded;
      setLiveZoom(rounded);
      flashZoomBadge();

      // Sync active lens pill to the closest zoom stop
      let closestId: string | null = null;
      let bestDiff = Infinity;
      for (const opt of lensOptions) {
        if (opt.kind === 'zoom' && opt.zoomValue !== undefined) {
          const diff = Math.abs(opt.zoomValue - rounded);
          if (diff < bestDiff) {
            bestDiff = diff;
            closestId = opt.id;
          }
        }
      }
      if (closestId) {
        setActiveLensId(closestId);
      }

      if (isApplyingZoomRef.current) {
        pendingZoomRef.current = rounded;
        return;
      }

      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (!videoTrack) return;

      isApplyingZoomRef.current = true;
      try {
        const constraint: ExtendedTrackConstraintSet = { zoom: rounded };
        await videoTrack.applyConstraints({ advanced: [constraint] });
      } catch {
        // Ignore if track rejects zoom constraint
      } finally {
        isApplyingZoomRef.current = false;
        const nextPending = pendingZoomRef.current;
        if (nextPending !== null && Math.abs(nextPending - rounded) >= 0.02) {
          pendingZoomRef.current = null;
          void applyHardwareZoom(nextPending);
        } else {
          pendingZoomRef.current = null;
        }
      }
    },
    [flashZoomBadge, hwZoomRange, lensOptions]
  );

  const handleCameraPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cameraState !== 'active' || !hwZoomRange || hwZoomRange.max <= hwZoomRange.min + 0.05) {
      return;
    }
    cameraPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cameraPointersRef.current.size === 2) {
      const pts = Array.from(cameraPointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist: Math.max(10, dist), startZoom: liveZoomRef.current };
    }
  };

  const handleCameraPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cameraPointersRef.current.has(e.pointerId)) return;
    cameraPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cameraPointersRef.current.size >= 2 && pinchStartRef.current && hwZoomRange) {
      const pts = Array.from(cameraPointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (dist > 10) {
        const ratio = dist / pinchStartRef.current.dist;
        const nextZoom = pinchStartRef.current.startZoom * ratio;
        void applyHardwareZoom(nextZoom);
      }
    }
  };

  const handleCameraPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    cameraPointersRef.current.delete(e.pointerId);
    if (cameraPointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
  };

  const handleSelectLens = async (lensId: string) => {
    const selected = lensOptions.find((opt) => opt.id === lensId);
    if (!selected) return;

    // Switching to a different physical lens device
    if (selected.deviceId && selected.deviceId !== activeDeviceIdRef.current) {
      await startCamera(facingMode, {
        deviceId: selected.deviceId,
        targetZoom: selected.zoomValue,
        preserveLenses: true,
        targetLensId: selected.id,
      });
      return;
    }

    // Applying hardware optical/digital zoom on current camera track
    setActiveLensId(selected.id);
    if (selected.kind !== 'zoom' || selected.zoomValue === undefined) return;
    await applyHardwareZoom(selected.zoomValue);
  };

  const updateSlotAdjustment = (index: number, patch: Partial<PhotoAdjustment>) => {
    setPhotoAdjustments((prev) => {
      const next = [...prev];
      const current = next[index] ?? { ...DEFAULT_ADJUSTMENT };
      next[index] = { ...current, ...patch };
      return next;
    });
  };

  const resetSlotAdjustment = (index: number) => {
    setPhotoAdjustments((prev) => {
      const next = [...prev];
      next[index] = { ...DEFAULT_ADJUSTMENT };
      return next;
    });
  };

  const toggleHardwareTorch = async () => {
    if (!streamRef.current || !torchSupported) return;
    const videoTrack = streamRef.current.getVideoTracks()[0];
    if (!videoTrack) return;

    const nextState = !torchEnabled;
    try {
      const constraint: ExtendedTrackConstraintSet = { torch: nextState };
      await videoTrack.applyConstraints({ advanced: [constraint] });
      setTorchEnabled(nextState);
    } catch {
      setTorchSupported(false);
      setTorchEnabled(false);
    }
  };

  useEffect(() => {
    if (mode === 'upload') {
      cancelCaptureRef.current = true;
      setCountdown(null);
      setIsCapturingSequence(false);
      stopCamera();
    }
  }, [mode, stopCamera]);

  useEffect(() => {
    return () => {
      cancelCaptureRef.current = true;
      stopCamera();
    };
  }, [stopCamera]);

  const activeFilter = PHOTO_FILTERS.find((f) => f.id === filterId) ?? PHOTO_FILTERS[0];
  const activeEffectObj = CAMERA_EFFECTS.find((e) => e.id === effectId) ?? CAMERA_EFFECTS[0];
  const filledCount = photos.filter(Boolean).length;

  // Lazily load MediaPipe FaceLandmarker only when a face-tracked effect is chosen
  useEffect(() => {
    if (cameraState !== 'active' || activeEffectObj.category !== 'face') {
      return;
    }
    if (landmarkerRef.current) {
      setTrackerStatus('ready');
      return;
    }

    let cancelled = false;
    setTrackerStatus('loading');
    void getFaceLandmarker()
      .then((instance) => {
        if (cancelled) return;
        landmarkerRef.current = instance;
        setTrackerStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setTrackerStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [cameraState, activeEffectObj.category]);

  // Live 60fps multi-face tracking & AR overlay loop
  useEffect(() => {
    const canvas = effectOverlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (cameraState !== 'active' || effectId === 'none') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setDetectedFaceCount(0);
      return;
    }

    let rafId = 0;
    let lastCountReport = -1;

    const render = (now: number) => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 480;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let faces = [] as ReturnType<typeof detectTrackedFaces>;
      if (activeEffectObj.category === 'face' && landmarkerRef.current && videoRef.current) {
        faces = detectTrackedFaces(landmarkerRef.current, videoRef.current, now, {
          canvasWidth: canvas.width,
          canvasHeight: canvas.height,
          videoWidth: videoRef.current.videoWidth,
          videoHeight: videoRef.current.videoHeight,
          isMirrored,
          isFlippedVertical,
          useCoverFit: true,
        });
        if (faces.length !== lastCountReport) {
          lastCountReport = faces.length;
          setDetectedFaceCount(faces.length);
        }
      }

      drawCameraEffect(ctx, canvas.width, canvas.height, {
        effectId,
        faces,
        timeMs: now,
      });

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [cameraState, effectId, activeEffectObj.category, isMirrored, isFlippedVertical, trackerStatus]);

  const triggerShutterFeedback = async () => {
    if (screenFlashEnabled && !torchEnabled) {
      setScreenFlashBurst(true);
      await new Promise((resolve) => window.setTimeout(resolve, 140));
    }
    setFlashActive(true);
    window.setTimeout(() => {
      setFlashActive(false);
      setScreenFlashBurst(false);
    }, 200);
  };

  const captureSingleFrameFromVideo = (): string | null => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    const scaleX = isMirrored ? -1 : 1;
    const scaleY = isFlippedVertical ? -1 : 1;
    ctx.translate(isMirrored ? canvas.width : 0, isFlippedVertical ? canvas.height : 0);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    if (effectId !== 'none') {
      let faces = [] as ReturnType<typeof detectTrackedFaces>;
      if (activeEffectObj.category === 'face' && landmarkerRef.current) {
        faces = detectTrackedFaces(landmarkerRef.current, video, performance.now(), {
          canvasWidth: canvas.width,
          canvasHeight: canvas.height,
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight,
          isMirrored,
          isFlippedVertical,
          useCoverFit: false,
        });
      }
      drawCameraEffect(ctx, canvas.width, canvas.height, {
        effectId,
        faces,
        timeMs: performance.now(),
      });
    }

    return canvas.toDataURL('image/jpeg', 0.92);
  };

  const runCountdown = async (seconds: number): Promise<boolean> => {
    if (seconds <= 0) return true;
    for (let s = seconds; s > 0; s -= 1) {
      if (cancelCaptureRef.current) {
        setCountdown(null);
        return false;
      }
      setCountdown(s);
      await new Promise((resolve) => window.setTimeout(resolve, 1000));
    }
    setCountdown(null);
    return !cancelCaptureRef.current;
  };

  const handleCaptureSlot = async (targetIndex: number) => {
    if (cameraState !== 'active' || isCapturingSequence) return;
    setActiveSlot(targetIndex);
    cancelCaptureRef.current = false;
    setIsCapturingSequence(true);
    setStatusMessage(null);

    const ok = await runCountdown(timerSeconds);
    if (ok) {
      await triggerShutterFeedback();
      const dataUrl = captureSingleFrameFromVideo();
      if (dataUrl) {
        setPhotos((prev) => {
          const next = [...prev];
          next[targetIndex] = dataUrl;
          return next;
        });
        updateSlotAdjustment(targetIndex, {
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          rotate: 0,
        });
        setActiveSlot((prev) => (prev + 1 < shotCount ? prev + 1 : prev));
      }
    }
    setIsCapturingSequence(false);
  };

  const handleCaptureOne = () => handleCaptureSlot(activeSlot);

  const handleCaptureAutoSequence = async () => {
    if (cameraState !== 'active' || isCapturingSequence) return;
    cancelCaptureRef.current = false;
    setIsCapturingSequence(true);
    setStatusMessage(null);

    let targetSlots: number[] = [];
    for (let i = 0; i < shotCount; i += 1) {
      if (!photos[i]) targetSlots.push(i);
    }
    if (targetSlots.length === 0) {
      targetSlots = Array.from({ length: shotCount }, (_, i) => i);
    }

    for (const slotIndex of targetSlots) {
      if (cancelCaptureRef.current) break;
      setActiveSlot(slotIndex);
      const ok = await runCountdown(timerSeconds);
      if (!ok) break;

      await triggerShutterFeedback();
      const dataUrl = captureSingleFrameFromVideo();
      if (dataUrl) {
        setPhotos((prev) => {
          const next = [...prev];
          next[slotIndex] = dataUrl;
          return next;
        });
        updateSlotAdjustment(slotIndex, {
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          rotate: 0,
        });
      }
      await new Promise((resolve) => window.setTimeout(resolve, 450));
    }

    setCountdown(null);
    setIsCapturingSequence(false);
  };

  const handleCancelCapture = () => {
    cancelCaptureRef.current = true;
    setCountdown(null);
    setIsCapturingSequence(false);
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    setIsMirrored(nextFacing === 'user');
    if (cameraState === 'active') {
      void startCamera(nextFacing);
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Format file tidak valid'));
      };
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.readAsDataURL(file);
    });

  const handleMultiUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    event.target.value = '';
    if (files.length === 0) return;

    const loaded = await Promise.all(files.slice(0, shotCount).map(readFileAsDataUrl));
    setPhotos((prev) => {
      const next = [...prev];
      let writeIdx = 0;
      for (const dataUrl of loaded) {
        const emptyIdx = next.findIndex((item) => item === null);
        if (emptyIdx !== -1) {
          next[emptyIdx] = dataUrl;
        } else {
          next[writeIdx % shotCount] = dataUrl;
          writeIdx += 1;
        }
      }
      return next;
    });
    setStatusMessage(`${loaded.length} foto dimuat dari perangkat Anda.`);
  };

  const handleReplaceSingleSlot = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    const dataUrl = await readFileAsDataUrl(file);
    const targetIdx = pendingUploadSlotRef.current;
    setPhotos((prev) => {
      const next = [...prev];
      next[targetIdx] = dataUrl;
      return next;
    });
    setActiveSlot(targetIdx);
  };

  const handleClearSlot = (index: number) => {
    setPhotos((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    resetSlotAdjustment(index);
    setActiveSlot(index);
  };

  const handleResetAll = () => {
    setPhotos(Array(shotCount).fill(null));
    setPhotoAdjustments(Array.from({ length: shotCount }, () => ({ ...DEFAULT_ADJUSTMENT })));
    setActiveSlot(0);
    setStatusMessage(null);
  };

  const handleExport = async (format: 'png' | 'jpeg') => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true);
    setStatusMessage(null);
    try {
      await downloadPhotoStrip(
        {
          frame: selectedFrame,
          photos,
          filterId,
          photoAdjustments,
          stickerScale: 1,
          caption,
          showDate,
        },
        format
      );
      setStatusMessage(
        `Strip ${format === 'png' ? 'PNG' : 'JPG'} berhasil disimpan ke perangkat Anda.`
      );
    } catch {
      setStatusMessage('Gagal menyimpan gambar. Coba ulangi sekali lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section id="studio" className="section-block section-glacial" aria-labelledby="studio-heading">
      {/* Full-screen white flash burst when Screen Flash is enabled */}
      <div className={`screen-flash-burst ${screenFlashBurst ? 'active' : ''}`} aria-hidden="true" />

      <div className="container">
        <div className="section-header">
          <div>
            <h1 id="studio-heading" className="section-title">
              Studio Foto
            </h1>
            <p className="section-desc">
              Frame aktif: <strong>{selectedFrame.name}</strong>. Ambil foto lewat kamera atau
              unggah dari galeri perangkat.
            </p>
          </div>
        </div>

        <div className="studio-workspace">
          {/* Left Panel: Camera / Upload + Tactile Dock + Filters + Slots */}
          <div className="studio-stage-panel">
            <div className="studio-mode-bar">
              <SlidingTabs
                ariaLabel="Sumber foto"
                variant="light-pill"
                value={mode}
                options={[
                  { value: 'camera', label: 'Kamera Langsung' },
                  { value: 'upload', label: 'Unggah Foto' },
                ]}
                onChange={(val) => setMode(val as CaptureMode)}
              />

              <span className="slot-progress-pill">
                Terisi {filledCount} / {shotCount}
              </span>
            </div>

            {selectedFrame.memes && (
              <div className="meme-cue">
                <img src={selectedFrame.memes[activeSlot]} alt={`Contoh pose ${activeSlot+1}`} />
                <div>
                  <strong>Pose {activeSlot+1} dari 4</strong>
                  <p>Tiru ekspresi ini bareng temanmu. Foto kalian akan muncul di sebelah kiri meme.</p>
                </div>
              </div>
            )}
            {mode === 'camera' ? (
              <>
                <div
                  className={`camera-viewport ${cameraState === 'active' && hwZoomRange && hwZoomRange.max > hwZoomRange.min + 0.05 ? 'is-zoomable' : ''}`}
                  onPointerDown={handleCameraPointerDown}
                  onPointerMove={handleCameraPointerMove}
                  onPointerUp={handleCameraPointerUp}
                  onPointerCancel={handleCameraPointerUp}
                >
                  {cameraState === 'active' && showZoomBadge && (
                    <div className="camera-zoom-badge" aria-live="polite">
                      {formatZoomLabel(liveZoom)}
                    </div>
                  )}
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="camera-video"
                    style={{
                      filter: activeFilter.cssFilter,
                      objectFit: 'cover',
                      transform: `scale(${isMirrored ? -1 : 1}, ${isFlippedVertical ? -1 : 1})`,
                      display: cameraState === 'active' ? 'block' : 'none',
                    }}
                  />

                  <canvas
                    ref={effectOverlayRef}
                    className="camera-effect-overlay"
                    aria-hidden="true"
                  />

                  {cameraState === 'idle' && (
                    <div className="camera-overlay-state">
                      <p>
                        Kamera belum aktif. Tekan tombol di bawah untuk mulai mengambil foto di
                        browser Anda.
                      </p>
                      <button
                        type="button"
                        className="studio-shutter-btn"
                        onClick={() => void startCamera(facingMode)}
                      >
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <rect x="3" y="6.5" width="18" height="13" rx="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
                          <path d="M8.5 6.5L10 4.5H14L15.5 6.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="13" r="3.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
                        </svg>
                        <span>Aktifkan Kamera</span>
                      </button>
                    </div>
                  )}

                  {cameraState === 'loading' && (
                    <div className="camera-overlay-state" role="status">
                      <p>Menghubungkan ke kamera perangkat Anda...</p>
                    </div>
                  )}

                  {cameraState === 'error' && (
                    <div className="camera-overlay-state" role="alert">
                      <p>{cameraError}</p>
                      <div className="control-group">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => void startCamera(facingMode)}
                        >
                          Coba Lagi
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setMode('upload')}
                        >
                          Pindah ke Unggah Foto
                        </button>
                      </div>
                    </div>
                  )}

                  {countdown !== null && (
                    <div className="countdown-overlay" aria-live="assertive">
                      <span className="countdown-number">{countdown}</span>
                      <span className="countdown-caption">Foto ke-{activeSlot + 1}</span>
                    </div>
                  )}

                  <div className={`shutter-flash ${flashActive ? 'active' : ''}`} aria-hidden="true" />

                  {/* WA / IG floating circular visual effect picker right inside the viewfinder */}
                  {cameraState === 'active' && (
                    <CameraEffectTray
                      activeEffectId={effectId}
                      onSelectEffect={setEffectId}
                      trackerStatus={trackerStatus}
                      detectedFaceCount={detectedFaceCount}
                    />
                  )}
                </div>

                {/* Tactile Camera Control Dock */}
                <div className="studio-dock">
                  <div className="studio-dock-tools">
                    <SlidingTabs
                      ariaLabel="Pilih timer"
                      variant="compact-blue"
                      prefixLabel="Timer"
                      value={String(timerSeconds)}
                      disabled={isCapturingSequence}
                      options={TIMER_OPTIONS.map((opt) => ({
                        value: String(opt.value),
                        label: opt.label,
                      }))}
                      onChange={(val) => setTimerSeconds(Number(val))}
                    />

                    <SlidingTabs
                      ariaLabel="Pilih lensa kamera"
                      variant="compact-blue"
                      prefixLabel="Lensa"
                      value={activeLensId}
                      disabled={cameraState !== 'active' || isCapturingSequence || lensOptions.length <= 1}
                      options={lensOptions.map((opt) => ({
                        value: opt.id,
                        label: opt.label,
                      }))}
                      onChange={(val) => void handleSelectLens(val)}
                    />

                    <div className="studio-toggle-row">
                      <button
                        type="button"
                        className={`studio-tool-btn ${isMirrored ? 'is-on' : ''}`}
                        onClick={() => setIsMirrored((prev) => !prev)}
                        disabled={cameraState !== 'active'}
                        aria-pressed={isMirrored}
                        title="Balik kiri-kanan"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M12 4V20" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 3" />
                          <path d="M8 7L4 12L8 17V7Z" fill="currentColor" />
                          <path d="M16 7L20 12L16 17V7Z" stroke="currentColor" strokeWidth="1.7" />
                        </svg>
                        <span>Cermin</span>
                      </button>

                      <button
                        type="button"
                        className={`studio-tool-btn ${isFlippedVertical ? 'is-on' : ''}`}
                        onClick={() => setIsFlippedVertical((prev) => !prev)}
                        disabled={cameraState !== 'active'}
                        aria-pressed={isFlippedVertical}
                        title="Balik atas-bawah"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M4 12H20" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 3" />
                          <path d="M7 8L12 4L17 8H7Z" fill="currentColor" />
                          <path d="M7 16L12 20L17 16H7Z" stroke="currentColor" strokeWidth="1.7" />
                        </svg>
                        <span>Atas-Bawah</span>
                      </button>

                      {hasMultipleCameras && (
                        <button
                          type="button"
                          className="studio-tool-btn"
                          onClick={handleSwitchCamera}
                          disabled={cameraState !== 'active' || isCapturingSequence}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M17 4L20 7L17 10M7 20L4 17L7 14"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M20 7H9C6.8 7 5 8.8 5 11M4 17H15C17.2 17 19 15.2 19 13"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span>Ganti Kamera</span>
                        </button>
                      )}

                      {torchSupported ? (
                        <button
                          type="button"
                          className={`studio-tool-btn ${torchEnabled ? 'is-on' : ''}`}
                          onClick={() => void toggleHardwareTorch()}
                          disabled={cameraState !== 'active'}
                          aria-pressed={torchEnabled}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M13 2L5 13H11.5L10.5 22L19 11H12.5L13 2Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                              fill={torchEnabled ? 'currentColor' : 'none'}
                            />
                          </svg>
                          <span>{torchEnabled ? 'Flash LED Aktif' : 'Flash LED'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`studio-tool-btn ${screenFlashEnabled ? 'is-on' : ''}`}
                          onClick={() => setScreenFlashEnabled((prev) => !prev)}
                          disabled={cameraState !== 'active'}
                          aria-pressed={screenFlashEnabled}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M13 2L5 13H11.5L10.5 22L19 11H12.5L13 2Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                              fill={screenFlashEnabled ? 'currentColor' : 'none'}
                            />
                          </svg>
                          <span>{screenFlashEnabled ? 'Flash Layar' : 'Flash Mati'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="studio-capture-bar">
                    {isCapturingSequence ? (
                      <button
                        type="button"
                        className="studio-secondary-btn"
                        onClick={handleCancelCapture}
                      >
                        Batalkan Sesi
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="studio-secondary-btn"
                          onClick={() => void handleCaptureOne()}
                          disabled={cameraState !== 'active'}
                        >
                          Foto Slot {activeSlot + 1}
                        </button>
                        <button
                          type="button"
                          className="studio-shutter-btn"
                          onClick={() => void handleCaptureAutoSequence()}
                          disabled={cameraState !== 'active'}
                        >
                          <span className="shutter-ring" aria-hidden="true" />
                          <span>
                            {filledCount === shotCount ? 'Foto Ulang Semua' : 'Foto Otomatis'}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="upload-panel">
                <p>
                  Pilih sampai {shotCount} foto dari galeri perangkat Anda. Foto tidak dikirim ke
                  mana pun dan langsung digabung ke frame.
                </p>
                <label htmlFor="multi-photo-upload" className="studio-shutter-btn">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 16V4M12 4L7.5 8.5M12 4L16.5 8.5M4 17V18.5C4 19.6 4.9 20.5 6 20.5H18C19.1 20.5 20 19.6 20 18.5V17"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Pilih Foto dari Perangkat</span>
                </label>
                <input
                  id="multi-photo-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => void handleMultiUpload(e)}
                />
              </div>
            )}

            {/* Filter selector */}
            <div className="studio-field">
              <span className="control-label">Filter Warna</span>
              <SlidingTabs
                ariaLabel="Pilih filter warna"
                variant="blue-pill"
                value={filterId}
                options={PHOTO_FILTERS.map((f) => ({ value: f.id, label: f.label }))}
                onChange={(val) => setFilterId(val as PhotoFilterId)}
              />
            </div>

            {/* Individual slot manager */}
            <div className="studio-field">
              <span className="control-label">Daftar Slot Foto (pilih untuk ganti atau hapus)</span>
              <div className="slots-grid">
                {photos.map((photo, index) => (
                  <div
                    key={index}
                    className={`slot-tile ${activeSlot === index ? 'active-target' : ''}`}
                    onClick={() => {
                      setActiveSlot(index);
                      if (!photo && mode === 'upload') {
                        pendingUploadSlotRef.current = index;
                        slotFileInputRef.current?.click();
                      }
                    }}
                  >
                    <div className="slot-thumb">
                      {photo ? (
                        <img
                          src={photo}
                          alt={`Hasil foto slot ${index + 1}`}
                          style={{ filter: activeFilter.cssFilter }}
                        />
                      ) : (
                        <span>Slot {index + 1}</span>
                      )}
                    </div>
                    {photo && (
                      <div className="slot-actions">
                        <button
                          type="button"
                          className="slot-mini-btn is-retake"
                          disabled={mode === 'camera' && (cameraState !== 'active' || isCapturingSequence)}
                          aria-label={
                            mode === 'upload'
                              ? `Ganti foto slot ${index + 1}`
                              : `Ulang foto slot ${index + 1}`
                          }
                          title={
                            mode === 'upload'
                              ? `Ganti foto slot ${index + 1}`
                              : `Ulang foto slot ${index + 1}`
                          }
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveSlot(index);
                            if (mode === 'upload') {
                              pendingUploadSlotRef.current = index;
                              slotFileInputRef.current?.click();
                            } else {
                              handleClearSlot(index);
                              void handleCaptureSlot(index);
                            }
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M4 12A8 8 0 0 1 18.2 7M20 4V8.5H15.5M20 12A8 8 0 0 1 5.8 17M4 20V15.5H8.5"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="slot-icon-danger"
                          aria-label={`Hapus foto slot ${index + 1}`}
                          title={`Hapus foto slot ${index + 1}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleClearSlot(index);
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M5 7H19M9 7V5.5C9 4.7 9.7 4 10.5 4H13.5C14.3 4 15 4.7 15 5.5V7M8 7L8.6 18.5C8.7 19.4 9.4 20 10.3 20H13.7C14.6 20 15.3 19.4 15.4 18.5L16 7"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <input
                ref={slotFileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void handleReplaceSingleSlot(e)}
              />
            </div>
          </div>

          {/* Right Panel: Interactive Live Strip Preview (Touch/Drag/Pinch) & Local Export */}
          <aside className="studio-preview-panel" aria-label="Pratinjau dan simpan hasil">
            <InteractiveStripPreview
              frame={selectedFrame}
              photos={photos}
              filterId={filterId}
              photoAdjustments={photoAdjustments}
              activeSlot={activeSlot}
              stickerScale={1}
              caption={caption}
              showDate={showDate}
              onSelectSlot={setActiveSlot}
              onUpdateAdjustment={updateSlotAdjustment}
              onResetAdjustment={resetSlotAdjustment}
            />

            <div className="studio-field">
              <div className="studio-field-header">
                <label htmlFor="quick-frame-select" className="control-label">
                  Ganti Frame Cepat
                </label>
                <button type="button" className="text-action-btn" onClick={onOpenCatalog}>
                  Buka Katalog
                </button>
              </div>
              <CustomSelect
                id="quick-frame-select"
                ariaLabel="Ganti frame cepat"
                value={selectedFrame.id}
                options={frames.map((frame) => ({
                  value: frame.id,
                  label: frame.name,
                  meta: `${GENRE_LABELS[frame.genre]} · ${LAYOUT_SPECS[frame.layout].shortLabel}`,
                }))}
                onChange={(val) => {
                  const found = frames.find((f) => f.id === val);
                  if (found) onSelectFrame(found);
                }}
              />
            </div>

            <div className="studio-field">
              <label htmlFor="strip-caption-input" className="control-label">
                Teks Bawah Strip (opsional)
              </label>
              <input
                id="strip-caption-input"
                type="text"
                maxLength={36}
                className="text-input"
                placeholder={selectedFrame.footerLabel || 'Tulis catatan singkat'}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={showDate}
                onChange={(e) => setShowDate(e.target.checked)}
              />
              <span>Tampilkan tanggal hari ini di bawah strip</span>
            </label>

            <div className="export-actions">
              <button
                type="button"
                className="export-btn export-btn-primary"
                disabled={filledCount === 0 || isExporting}
                onClick={() => void handleExport('png')}
              >
                <span className="export-icon-wrap" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="4" y="3.5" width="16" height="17" rx="3" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
                    <path d="M12 8V15M12 15L9 12M12 15L15 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="export-btn-text">
                  <strong>{isExporting ? 'Memproses...' : 'Simpan PNG'}</strong>
                  <small>Kualitas penuh</small>
                </span>
              </button>

              <button
                type="button"
                className="export-btn export-btn-secondary"
                disabled={filledCount === 0 || isExporting}
                onClick={() => void handleExport('jpeg')}
              >
                <span className="export-icon-wrap" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
                    <circle cx="9" cy="10" r="1.5" fill="currentColor" />
                    <path d="M4.5 17L9.5 12.5L13 15.5L15.8 13L19.5 16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="export-btn-text">
                  <strong>Simpan JPG</strong>
                  <small>Ukuran ringan</small>
                </span>
              </button>
            </div>

            {filledCount === 0 && (
              <p className="frame-card-desc">
                Ambil atau unggah minimal 1 foto untuk mengaktifkan tombol simpan ke perangkat Anda.
              </p>
            )}

            {filledCount > 0 && (
              <button
                type="button"
                className="slot-reset-all-btn"
                onClick={handleResetAll}
              >
                Hapus Semua Foto
              </button>
            )}

            {statusMessage && (
              <div className="status-banner" role="status">
                {statusMessage}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
