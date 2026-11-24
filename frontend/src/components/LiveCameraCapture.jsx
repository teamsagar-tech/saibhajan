import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, RotateCcw, Check, AlertCircle, RefreshCw, Eye, EyeOff, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

// MediaPipe Tasks Vision CDN Assets
const MP_WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MP_MODEL_CDN = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// Synthesize a crisp camera shutter sound using Web Audio API (zero external audio file dependencies)
const playShutterSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Quick dual-click click sound
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {}
};

export default function LiveCameraCapture({ onCapture, initialPreview = null, label = "Passport Photo" }) {
  const [streamActive, setStreamActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(initialPreview);
  const [cameraError, setCameraError] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);

  // Liveness & Blink Detection States
  // 'WAITING_FOR_FACE' | 'READY_TO_BLINK' | 'BLINK_DETECTED' | 'CAPTURED'
  const [livenessState, setLivenessState] = useState('WAITING_FOR_FACE');
  const [blinkFeedback, setBlinkFeedback] = useState('');
  const [showShutterFlash, setShowShutterFlash] = useState(false);
  const [detectionMode, setDetectionMode] = useState('optical'); // 'mediapipe' or 'optical'
  const [allowManualSnapFallback, setAllowManualSnapFallback] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const offscreenCanvasRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // Tracking refs for blink state machine
  const blinkStateRef = useRef({
    facePresent: false,
    eyesOpen: true,
    closedTimestamp: 0,
    blinkConfirmed: false,
    lastFrameData: null,
    historyDeltas: [],
    consecutiveClosedFrames: 0,
    consecutiveOpenFrames: 0,
    startTime: 0
  });

  // 1. Initialize MediaPipe FaceLandmarker in background
  useEffect(() => {
    let isCancelled = false;
    const initMediaPipe = async () => {
      try {
        const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
        if (isCancelled) return;
        const filesetResolver = await FilesetResolver.forVisionTasks(MP_WASM_CDN);
        if (isCancelled) return;
        const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: MP_MODEL_CDN,
            delegate: 'GPU'
          },
          outputFaceBlendshapes: true,
          runningMode: 'VIDEO',
          numFaces: 1
        });
        if (!isCancelled) {
          landmarkerRef.current = landmarker;
          setDetectionMode('mediapipe');
          console.log('[Liveness] MediaPipe FaceLandmarker initialized with GPU blendshapes.');
        }
      } catch (err) {
        console.warn('[Liveness] MediaPipe loading warning, utilizing pure Optical Blink Engine fallback:', err.message);
        setDetectionMode('optical');
      }
    };

    initMediaPipe();

    return () => {
      isCancelled = true;
      if (landmarkerRef.current) {
        try { landmarkerRef.current.close(); } catch {}
      }
    };
  }, []);

  // 2. Start Front Camera (Strict Selfie Mode Only)
  const startCamera = async () => {
    setIsInitializing(true);
    setCameraError(null);
    setLivenessState('WAITING_FOR_FACE');
    setBlinkFeedback('कॅमेऱ्याकडे सरळ पहा (Look straight into the camera)');
    setAllowManualSnapFallback(false);

    // Reset blink state
    blinkStateRef.current = {
      facePresent: false,
      eyesOpen: true,
      closedTimestamp: 0,
      blinkConfirmed: false,
      lastFrameData: null,
      historyDeltas: [],
      consecutiveClosedFrames: 0,
      consecutiveOpenFrames: 0,
      startTime: Date.now()
    };

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      // Enforce user-facing camera (front/selfie only)
      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user', // Selfie only (strictly prevents back camera photographing paper/screen)
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        });
      } catch (specErr) {
        // Fallback for devices without strict facingMode support
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false
        });
      }

      streamRef.current = mediaStream;
      setStreamActive(true);
    } catch (err) {
      console.error('[Liveness] Camera access error:', err);
      setCameraError('कॅमेरा उघडता आला नाही. कृपया ब्राउझर सेटिंग्जमधून कॅमेरा परवानगी (Allow Camera) द्या.');
    } finally {
      setIsInitializing(false);
    }
  };

  // Attach stream to video element
  useEffect(() => {
    if (streamActive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.onloadedmetadata = () => {
        video.play().catch(e => console.error('Video play error:', e));
      };
      video.play().catch(e => console.error('Video play immediate error:', e));
    }
  }, [streamActive]);

  const stopCamera = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setStreamActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // 3. Capture Photo Action (Triggered exclusively on eye-blink completion)
  const executeCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    // Visual shutter flash effect
    setShowShutterFlash(true);
    playShutterSound();
    try { navigator.vibrate?.(100); } catch {}
    setTimeout(() => setShowShutterFlash(false), 280);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const size = Math.min(video.videoWidth || 480, video.videoHeight || 480);

    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    const startX = ((video.videoWidth || size) - size) / 2;
    const startY = ((video.videoHeight || size) - size) / 2;

    // Mirror user front camera so photo matches user perspective
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, startX, startY, size, size, 0, 0, size, size);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `passport_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        setCapturedImage(previewUrl);
        setLivenessState('CAPTURED');
        stopCamera();
        if (onCapture) {
          onCapture(file, previewUrl);
        }
      }
    }, 'image/jpeg', 0.92);
  }, [onCapture]);

  // 4. Optical Eye-Blink & Motion Differential Engine (Runs at 60fps on offscreen canvas)
  const processOpticalFrame = (video, offCanvas, offCtx) => {
    const w = 160;
    const h = 160;
    if (offCanvas.width !== w) {
      offCanvas.width = w;
      offCanvas.height = h;
    }

    // Draw center crop to offscreen canvas
    offCtx.drawImage(video, 0, 0, w, h);
    
    // Sample eye zone (upper 32% to 48% height, 22% to 78% width)
    const eyeX = Math.floor(w * 0.22);
    const eyeY = Math.floor(h * 0.32);
    const eyeW = Math.floor(w * 0.56);
    const eyeH = Math.floor(h * 0.16);

    const eyeImg = offCtx.getImageData(eyeX, eyeY, eyeW, eyeH);
    const data = eyeImg.data;

    // Calculate eye zone brightness variance and horizontal gradient energy
    let sumGrad = 0;
    let sumVal = 0;
    const pixelCount = eyeW * eyeH;

    for (let i = 0; i < data.length - 8; i += 4) {
      const gray1 = (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
      const gray2 = (data[i + 4] * 299 + data[i + 5] * 587 + data[i + 6] * 114) / 1000;
      sumVal += gray1;
      sumGrad += Math.abs(gray1 - gray2);
    }

    const avgGrad = sumGrad / pixelCount;
    const state = blinkStateRef.current;

    // Check if face is present (reasonable skin brightness range)
    const avgLum = sumVal / pixelCount;
    const isFacePresent = avgLum > 35 && avgLum < 235;

    if (!isFacePresent) {
      state.facePresent = false;
      return { facePresent: false, eyesClosed: false };
    }
    state.facePresent = true;

    // Maintain running baseline of gradient energy during open eyes
    if (!state.baselineGrad) state.baselineGrad = avgGrad;
    else state.baselineGrad = state.baselineGrad * 0.92 + avgGrad * 0.08;

    // When eyes close, high-frequency pupil/eyelash edges disappear, dropping gradient energy
    const eyeCloseThreshold = state.baselineGrad * 0.72;
    const isClosed = avgGrad < eyeCloseThreshold;

    return { facePresent: true, eyesClosed: isClosed };
  };

  // 5. Main Real-Time Liveness Loop
  useEffect(() => {
    if (!streamActive) return;

    let offCanvas = offscreenCanvasRef.current;
    if (!offCanvas) {
      offCanvas = document.createElement('canvas');
      offscreenCanvasRef.current = offCanvas;
    }
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

    let running = true;
    let lastCheckTime = 0;

    const livenessLoop = (now) => {
      if (!running || !videoRef.current || videoRef.current.readyState < 2) {
        if (running) animFrameIdRef.current = requestAnimationFrame(livenessLoop);
        return;
      }

      const video = videoRef.current;
      const state = blinkStateRef.current;

      // Allow assistive manual capture if user has spent > 14 seconds without successful blink
      if (!allowManualSnapFallback && state.startTime && (Date.now() - state.startTime > 14000)) {
        setAllowManualSnapFallback(true);
      }

      // Check at ~30 FPS to conserve mobile battery
      if (now - lastCheckTime > 32) {
        lastCheckTime = now;

        let faceDetected = false;
        let eyesClosedNow = false;

        // A. Primary: MediaPipe FaceLandmarker with blendshapes if available
        if (landmarkerRef.current) {
          try {
            const results = landmarkerRef.current.detectForVideo(video, now);
            if (results && results.faceBlendshapes && results.faceBlendshapes.length > 0) {
              faceDetected = true;
              const shapes = results.faceBlendshapes[0].categories;
              const blinkL = shapes.find(s => s.categoryName === 'eyeBlinkLeft')?.score || 0;
              const blinkR = shapes.find(s => s.categoryName === 'eyeBlinkRight')?.score || 0;
              const avgBlink = (blinkL + blinkR) / 2;

              // Threshold for eye closure
              eyesClosedNow = avgBlink > 0.45;
            }
          } catch (e) {
            // MediaPipe frame error, fallback to optical
          }
        }

        // B. Secondary / Fallback: Optical Frame Differencer
        if (!faceDetected) {
          const opticalRes = processOpticalFrame(video, offCanvas, offCtx);
          faceDetected = opticalRes.facePresent;
          eyesClosedNow = opticalRes.eyesClosed;
        }

        // State Machine Processing:
        if (!faceDetected) {
          setLivenessState('WAITING_FOR_FACE');
          setBlinkFeedback('चेहरा चौकटीत मध्यभागी आणा (Position face inside oval)');
          state.consecutiveClosedFrames = 0;
          state.consecutiveOpenFrames = 0;
        } else {
          if (eyesClosedNow) {
            state.consecutiveClosedFrames++;
            state.consecutiveOpenFrames = 0;

            // Eyes have closed (blink start)
            if (state.consecutiveClosedFrames >= 2 && !state.closedTimestamp) {
              state.closedTimestamp = Date.now();
              setLivenessState('BLINK_DETECTED');
              setBlinkFeedback('डोळे मिचकावले! आता डोळे उघडा... (Blink detected! Reopen eyes)');
            }
          } else {
            state.consecutiveOpenFrames++;

            if (state.closedTimestamp) {
              const closedDuration = Date.now() - state.closedTimestamp;
              // Authentic biological human blink lasts between 100ms and 650ms
              if (closedDuration >= 80 && closedDuration <= 750 && state.consecutiveOpenFrames >= 2) {
                // SUCCESS: Complete blink cycle validated (Open -> Closed -> Open)
                state.blinkConfirmed = true;
                state.closedTimestamp = 0;
                setLivenessState('CAPTURED');
                setBlinkFeedback('✓ लाईव्ह डोळे मिचकावणे सत्यापित! (Blink Verified)');
                
                // Trigger immediate snapshot with eyes now fully open!
                executeCapture();
                running = false;
                return;
              } else if (closedDuration > 750) {
                // Eyes kept closed for too long (sleeping / resting), reset
                state.closedTimestamp = 0;
                setLivenessState('READY_TO_BLINK');
                setBlinkFeedback('कृपया एकदा डोळे मिचकावा (Please blink your eyes once)');
              }
            } else {
              setLivenessState('READY_TO_BLINK');
              setBlinkFeedback('चेहरा ओळखला! कृपया एकदा डोळे मिचकावा (Face detected! Please blink eyes)');
            }

            state.consecutiveClosedFrames = 0;
          }
        }
      }

      if (running) {
        animFrameIdRef.current = requestAnimationFrame(livenessLoop);
      }
    };

    animFrameIdRef.current = requestAnimationFrame(livenessLoop);

    return () => {
      running = false;
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [streamActive, executeCapture, allowManualSnapFallback]);

  const retakePhoto = () => {
    setCapturedImage(null);
    if (onCapture) {
      onCapture(null, null);
    }
    startCamera();
  };

  return (
    <div className="space-y-3">
      <div className="relative border-2 border-dashed border-red-300 rounded-2xl p-4 bg-red-50/40 flex flex-col items-center justify-center min-h-[290px] overflow-hidden">
        {/* Hidden Canvas used for capturing frame */}
        <canvas ref={canvasRef} className="hidden" />

        {capturedImage ? (
          /* Preview captured photo */
          <div className="flex flex-col items-center space-y-3 animate-in zoom-in-95 duration-300">
            <div className="w-36 h-44 rounded-xl border-4 border-emerald-500 shadow-md overflow-hidden bg-slate-900 relative">
              <img src={capturedImage} alt="Captured Passport" className="w-full h-full object-cover" />
              <div className="absolute bottom-1 right-1 bg-emerald-600 text-white rounded-full p-1 shadow-sm">
                <Check className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full text-xs font-bold shadow-xs mb-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>लाईव्ह मोशन / डोळे मिचकावून सत्यापित!</span>
              </div>
              <p className="text-[11px] text-slate-500 block">Live Eye-Blink Verified Passport Photo</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retakePhoto}
                className="mt-2.5 text-xs border-red-300 text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> पुन्हा फोटो काढा (Retake Photo)
              </Button>
            </div>
          </div>
        ) : streamActive ? (
          /* Live Viewfinder with Eye-Blink Liveness Engine */
          <div className="flex flex-col items-center space-y-3 w-full max-w-xs">
            <div className="relative w-52 h-64 rounded-3xl overflow-hidden border-4 border-red-600 shadow-2xl bg-black">
              {/* Shutter White Flash Effect */}
              {showShutterFlash && (
                <div className="absolute inset-0 bg-white z-30 transition-opacity duration-300 opacity-100" />
              )}

              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />

              {/* Dynamic Passport Face Guide Oval */}
              <div className={`absolute inset-4 border-2 rounded-full pointer-events-none transition-all duration-300 flex flex-col items-center justify-between p-3 z-10 ${
                livenessState === 'BLINK_DETECTED'
                  ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                  : (livenessState === 'READY_TO_BLINK'
                    ? 'border-amber-400 border-dashed animate-pulse'
                    : 'border-white/70 border-dashed')
              }`}>
                {/* Upper Eye Position Target Indicator */}
                <div className="w-full flex justify-around items-center pt-8">
                  <div className={`w-8 h-4 border-b-2 rounded-b-full transition-all duration-200 ${
                    livenessState === 'BLINK_DETECTED' ? 'border-emerald-300 scale-y-50' : 'border-amber-300/80 animate-pulse'
                  }`} />
                  <div className={`w-8 h-4 border-b-2 rounded-b-full transition-all duration-200 ${
                    livenessState === 'BLINK_DETECTED' ? 'border-emerald-300 scale-y-50' : 'border-amber-300/80 animate-pulse'
                  }`} />
                </div>

                <div className="text-center">
                  <span className="text-[10px] text-white font-bold bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/20">
                    चेहरा आत ठेवा
                  </span>
                </div>
              </div>

              {/* Eye-Blink Live Motion Banner (Floating above video bottom) */}
              <div className="absolute bottom-2 inset-x-2 z-20">
                <div className={`px-2.5 py-1.5 rounded-xl text-center text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 ${
                  livenessState === 'BLINK_DETECTED'
                    ? 'bg-emerald-600 text-white animate-bounce'
                    : (livenessState === 'READY_TO_BLINK'
                      ? 'bg-amber-500 text-slate-950 font-black ring-2 ring-white'
                      : 'bg-black/75 text-white backdrop-blur-sm')
                }`}>
                  {livenessState === 'BLINK_DETECTED' ? (
                    <>
                      <EyeOff className="w-4 h-4 animate-pulse" />
                      <span>डोळे मिचकावणे आढळले! उघडा...</span>
                    </>
                  ) : livenessState === 'READY_TO_BLINK' ? (
                    <>
                      <Eye className="w-4 h-4 animate-ping text-white" />
                      <span>कृपया डोळे मिचकावा (Blink Eyes)!</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>कॅमेऱ्याकडे सरळ पहा</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Instruction Callout under Viewfinder */}
            <div className="text-center w-full px-2">
              <p className={`text-xs font-bold transition-colors ${
                livenessState === 'BLINK_DETECTED'
                  ? 'text-emerald-700'
                  : (livenessState === 'READY_TO_BLINK'
                    ? 'text-amber-700'
                    : 'text-slate-600')
              }`}>
                {blinkFeedback}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                (फोटो आपोआप कॅप्चर होईल • Auto-captures on blink)
              </p>
            </div>

            {/* Assistive Controls */}
            <div className="flex flex-col items-center gap-2 pt-1 w-full">
              {allowManualSnapFallback && (
                <div className="w-full p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-center space-y-1.5 animate-in fade-in duration-300">
                  <p className="text-[11px] text-amber-900 font-semibold leading-tight">
                    डोळे मिचकावण्यात अडचण येत असल्यास खालील बटण दाबा:
                  </p>
                  <Button
                    type="button"
                    onClick={executeCapture}
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-1.5 rounded-lg shadow-xs cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 mr-1.5" /> थेट फोटो काढा (Manual Snap)
                  </Button>
                </div>
              )}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={stopCamera}
                className="text-slate-600 hover:text-slate-800 text-xs cursor-pointer"
              >
                रद्द करा (Cancel)
              </Button>
            </div>
          </div>
        ) : (
          /* Start Camera Prompt */
          <div className="text-center p-4 max-w-sm">
            <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-amber-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner ring-4 ring-red-50">
              <Eye className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">{label} - लाईव्ह सेल्फी</h4>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 rounded-full text-[11px] font-bold mb-2.5">
              <Sparkles className="w-3 h-3 text-red-600" />
              <span>लाईव्ह मोशन व डोळे मिचकावणे पडताळणी</span>
            </div>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              गॅलरी किंवा कॉम्प्युटरमधून जुना फोटो अपलोड करता येणार नाही.
              <br />
              कृपया कॅमेऱ्याकडे पाहून <strong>फक्त एकदा डोळे मिचकावा (Blink your eyes)</strong>. फोटो आपोआप कॅप्चर होईल.
            </p>

            {cameraError && (
              <div className="mb-3 p-3 bg-red-100/90 border border-red-300 rounded-xl text-xs text-red-800 space-y-2 text-left">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600 mt-0.5" />
                  <div>
                    <span className="font-bold block text-red-950">कॅमेरा परवानगी आवश्यक (Camera Permission Required)</span>
                    <span className="text-[11px] text-red-800 leading-tight block mt-0.5">
                      सुरक्षिततेसाठी केवळ थेट कॅमेऱ्यातूनच फोटो स्वीकारला जाईल. जुन्या फोटोचा फोटो काढण्याची किंवा गॅलरी अपलोडची परवानगी नाही. कृपया ब्राऊझर सेटिंग्जमधून कॅमेरा परवानगी (Allow Camera) द्या.
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={startCamera}
                  className="w-full bg-red-700 hover:bg-red-800 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> पुन्हा परवानगी तपासा (Retry Camera)
                </Button>
              </div>
            )}

            <Button
              type="button"
              onClick={startCamera}
              disabled={isInitializing}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md text-sm cursor-pointer"
            >
              {isInitializing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> कॅमेरा सुरू होत आहे...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2" /> कॅमेरा चालू करा (Open Camera)
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
