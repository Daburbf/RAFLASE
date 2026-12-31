import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CAMERA_EFFECTS } from '../data/effects';
import { GENRE_LABELS, LAYOUT_SPECS, PHOTO_FILTERS } from '../data/frames';
import type { CameraEffectId, FrameTemplate, PhotoFilterId } from '../types/booth';
import { downloadPhotoStrip } from '../utils/canvasRenderer';
import { drawCameraEffect } from '../utils/effectRenderer';
import { detectTrackedFaces, getFaceLandmarker } from '../utils/faceTracker';
import { CameraEffectTray } from './CameraEffectTray';
import { CustomSelect } from './CustomSelect';
import { FramePreviewCanvas } from './FramePreviewCanvas';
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
}

interface ExtendedTrackConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean;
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

  // Hardware LED torch support + Screen flash option
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [screenFlashEnabled, setScreenFlashEnabled] = useState(true);
  const [screenFlashBurst, setScreenFlashBurst] = useState(false);

  const [photos, setPhotos] = useState<Array<string | null>>(() => Array(shotCount).fill(null));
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
    async (requestedFacing: 'user' | 'environment' = facingMode) => {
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
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: requestedFacing,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
        streamRef.current = stream;

        // Detect hardware LED flash (torch) capability on active camera track
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const capabilities = videoTrack.getCapabilities() as ExtendedTrackCapabilities;
          setTorchSupported(Boolean(capabilities.torch));
        } else {
          setTorchSupported(false);
        }
        setTorchEnabled(false);

        // Detect if device has more than one camera (e.g. phone front + rear)
        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === 'videoinput');
            setHasMultipleCameras(videoInputs.length > 1);
          } catch {
            setHasMultipleCameras(false);
          }
        }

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
    setActiveSlot(index);
  };

  const handleResetAll = () => {
    setPhotos(Array(shotCount).fill(null));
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

            {mode === 'camera' ? (
              <>
                <div className="camera-viewport">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="camera-video"
                    style={{
                      filter: activeFilter.cssFilter,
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
                    <div className="slot-actions">
                      <button
                        type="button"
                        className="slot-mini-btn"
                        disabled={mode === 'camera' && (cameraState !== 'active' || isCapturingSequence)}
                        onClick={() => {
                          setActiveSlot(index);
                          if (mode === 'upload') {
                            pendingUploadSlotRef.current = index;
                            slotFileInputRef.current?.click();
                          } else {
                            void handleCaptureSlot(index);
                          }
                        }}
                      >
                        {photo ? (mode === 'upload' ? 'Ganti' : 'Foto Ulang') : mode === 'upload' ? 'Pilih' : 'Foto'}
                      </button>
                      {photo && (
                        <button
                          type="button"
                          className="slot-mini-btn slot-mini-danger"
                          onClick={() => handleClearSlot(index)}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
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

          {/* Right Panel: Live Strip Preview & Local Export */}
          <aside className="studio-preview-panel" aria-label="Pratinjau dan simpan hasil">
            <div className="preview-canvas-wrap">
              <FramePreviewCanvas
                frame={selectedFrame}
                photos={photos}
                filterId={filterId}
                caption={caption}
                showDate={showDate}
                scale={0.42}
                className="preview-canvas"
                ariaLabel={`Pratinjau strip foto dengan frame ${selectedFrame.name}`}
              />
            </div>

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
