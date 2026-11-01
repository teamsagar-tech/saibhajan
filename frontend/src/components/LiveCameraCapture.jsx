import React, { useState, useRef, useEffect } from 'react';
import { Camera, RotateCcw, Check, AlertCircle, RefreshCw, SwitchCamera } from 'lucide-react';
import { Button } from './ui/button';

export default function LiveCameraCapture({ onCapture, initialPreview = null, label = "Passport Photo" }) {
  const [streamActive, setStreamActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(initialPreview);
  const [cameraError, setCameraError] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' (front) or 'environment' (back)

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = async (mode = facingMode) => {
    setIsInitializing(true);
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        });
      } catch (specErr) {
        // Fallback for devices that don't support specific ideal constraints
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode },
          audio: false
        });
      }

      streamRef.current = mediaStream;
      setStreamActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      try {
        // Final fallback: any video stream
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = fallbackStream;
        setStreamActive(true);
      } catch (finalErr) {
        console.error('Camera final fallback error:', finalErr);
        setCameraError('कॅमेरा उघडता आला नाही. कृपया ब्राउझरमध्ये कॅमेरा परवानगी (Camera Permission) द्या.');
      }
    } finally {
      setIsInitializing(false);
    }
  };

  // Ensure mediaStream is immediately attached to video element once it mounts
  useEffect(() => {
    if (streamActive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.onloadedmetadata = () => {
        video.play().catch(err => console.error('Video play error on metadata:', err));
      };
      video.play().catch(err => console.error('Video play immediate error:', err));
    }
  }, [streamActive, facingMode]);

  const switchCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const stopCamera = () => {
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

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const size = Math.min(video.videoWidth || 480, video.videoHeight || 480);

    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    const startX = ((video.videoWidth || size) - size) / 2;
    const startY = ((video.videoHeight || size) - size) / 2;

    if (facingMode === 'user') {
      // Mirror the user front camera photo so it matches viewfinder
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, startX, startY, size, size, 0, 0, size, size);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `passport_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        setCapturedImage(previewUrl);
        stopCamera();
        if (onCapture) {
          onCapture(file, previewUrl);
        }
      }
    }, 'image/jpeg', 0.9);
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    if (onCapture) {
      onCapture(null, null);
    }
    startCamera(facingMode);
  };

  return (
    <div className="space-y-3">
      <div className="relative border-2 border-dashed border-red-300 rounded-2xl p-4 bg-red-50/40 flex flex-col items-center justify-center min-h-[260px] overflow-hidden">
        {/* Hidden Canvas used for capturing frame */}
        <canvas ref={canvasRef} className="hidden" />

        {capturedImage ? (
          /* Preview captured photo */
          <div className="flex flex-col items-center space-y-3">
            <div className="w-36 h-44 rounded-xl border-4 border-emerald-500 shadow-md overflow-hidden bg-slate-900 relative">
              <img src={capturedImage} alt="Captured Passport" className="w-full h-full object-cover" />
              <div className="absolute bottom-1 right-1 bg-emerald-600 text-white rounded-full p-1 shadow-sm">
                <Check className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-emerald-700">फोटो यशस्वीरित्या काढला (Photo Captured)</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retakePhoto}
                className="mt-2 text-xs border-red-300 text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> पुन्हा फोटो काढा (Retake Photo)
              </Button>
            </div>
          </div>
        ) : streamActive ? (
          /* Live Viewfinder */
          <div className="flex flex-col items-center space-y-3 w-full max-w-xs">
            <div className="relative w-48 h-56 rounded-2xl overflow-hidden border-4 border-red-600 shadow-xl bg-black">
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : 'scale-x-100'}`}
              />
              {/* Passport Face Guide Oval */}
              <div className="absolute inset-4 border-2 border-dashed border-white/60 rounded-full pointer-events-none flex items-center justify-center">
                <span className="text-[10px] text-white/90 bg-black/40 px-2 py-0.5 rounded-full font-medium">चेहरा मध्यभागी ठेवा</span>
              </div>
            </div>

            {/* Controls: Snap, Switch Camera, Cancel */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                onClick={takePhoto}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-5 py-2 rounded-xl shadow-md cursor-pointer flex items-center gap-2"
              >
                <Camera className="w-4 h-4" /> फोटो काढा (Snap Photo)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={switchCamera}
                className="border-slate-300 text-slate-700 bg-white hover:bg-slate-100 text-xs cursor-pointer flex items-center gap-1.5"
                title="कॅमेरा बदला (Switch Camera)"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {facingMode === 'user' ? 'मागील कॅमेरा (Back)' : 'पुढील कॅमेरा (Front)'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={stopCamera}
                className="text-slate-600 hover:text-slate-800 text-xs cursor-pointer"
              >
                रद्द करा
              </Button>
            </div>
          </div>
        ) : (
          /* Start Camera Prompt */
          <div className="text-center p-4 max-w-sm">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Camera className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-slate-800 text-sm mb-1">{label} - लाईव्ह कॅमेरा</h4>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              गॅलरी अपलोड पर्याय उपलब्ध नाही. कृपया थेट कॅमेऱ्यातून स्वतःचा पासपोर्ट फोटो काढा.
              <br />
              <span className="text-[11px] text-red-600 font-semibold">(Live camera capture only • No gallery picker)</span>
            </p>

            {cameraError && (
              <div className="mb-3 p-2 bg-red-100 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-1.5 text-left">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                <span>{cameraError}</span>
              </div>
            )}

            <Button
              type="button"
              onClick={() => startCamera('user')}
              disabled={isInitializing}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md text-sm cursor-pointer"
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
