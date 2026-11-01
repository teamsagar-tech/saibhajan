import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import toast from 'react-hot-toast';
import { Camera, SwitchCamera, CheckCircle2, AlertCircle, X, Search, Sparkles, Volume2, VolumeX, Sun, Moon, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function AttendanceScanner({
  selectedYear,
  token,
  currentDay,
  currentSession,
  onDayChange,
  onSessionChange,
  onAttendanceMarked,
  totalDays = 10,
  autoOpen = false
}) {
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [facingMode, setFacingMode] = useState('user'); // Default to FRONT camera as requested
  const [scannerActive, setScannerActive] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [processingManual, setProcessingManual] = useState(false);
  const [lastScanned, setLastScanned] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraError, setCameraError] = useState(null);

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const scannerContainerId = 'qr-attendance-reader';

  // Play audio chime on successful scan
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {
      // Audio context might be restricted before user gesture
    }
  };

  const startScanner = async (facing = facingMode) => {
    setCameraError(null);
    try {
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
        } catch (e) {}
      }

      const html5QrCode = new Html5Qrcode(scannerContainerId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
      });
      scannerRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 260, height: 260 },
        aspectRatio: 1.0
      };

      await html5QrCode.start(
        { facingMode: facing },
        config,
        onScanSuccess,
        onScanFailure
      );

      setScannerActive(true);
    } catch (err) {
      console.error('Camera start error:', err);
      setCameraError(err.message || 'Could not start camera. Please ensure camera permissions are allowed.');
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerActive) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    setScannerActive(false);
  };

  useEffect(() => {
    if (isOpen) {
      // Start camera after DOM element renders
      const timer = setTimeout(() => {
        startScanner(facingMode);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      stopScanner();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const toggleFacingMode = async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (scannerActive) {
      await stopScanner();
      await startScanner(nextFacing);
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (isScanningRef.current) return; // Prevent duplicate rapid scans
    isScanningRef.current = true;

    try {
      playBeep();
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

      const res = await fetch('/api/admin/attendance/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          scanData: decodedText,
          day: currentDay,
          session: currentSession,
          year: selectedYear
        })
      });

      const data = await res.json();

      if (data.success) {
        setLastScanned({
          registration: data.registration,
          message: data.message,
          alreadyMarked: data.alreadyMarked,
          timestamp: new Date().toLocaleTimeString()
        });

        if (data.alreadyMarked) {
          toast(data.message, { icon: 'ℹ️' });
        } else {
          toast.success(data.message);
          if (onAttendanceMarked) {
            onAttendanceMarked(data.registration, currentDay, currentSession);
          }
        }
      } else {
        toast.error(data.message || 'Scanned ID not recognized');
      }
    } catch (err) {
      toast.error('Network error during scan verification');
    } finally {
      // Cooldown delay so next devotee can scan
      setTimeout(() => {
        isScanningRef.current = false;
      }, 1800);
    }
  };

  const onScanFailure = (error) => {
    // Normal continuous searching frame, ignore
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setProcessingManual(true);
    try {
      const res = await fetch('/api/admin/attendance/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          scanData: manualInput.trim(),
          day: currentDay,
          session: currentSession,
          year: selectedYear
        })
      });
      const data = await res.json();
      if (data.success) {
        playBeep();
        setLastScanned({
          registration: data.registration,
          message: data.message,
          alreadyMarked: data.alreadyMarked,
          timestamp: new Date().toLocaleTimeString()
        });
        toast.success(data.message);
        setManualInput('');
        if (onAttendanceMarked) {
          onAttendanceMarked(data.registration, currentDay, currentSession);
        }
      } else {
        toast.error(data.message || 'Pilgrim not found');
      }
    } catch (err) {
      toast.error('Error processing manual entry');
    } finally {
      setProcessingManual(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
      {/* Top Banner & Mode Toggle */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Camera className="w-6 h-6 text-amber-200" />
            <h3 className="text-lg font-black tracking-wide">Live Attendance & QR Scanner</h3>
            <span className="bg-white/20 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Front Camera Mode
            </span>
          </div>
          <p className="text-xs text-amber-100 mt-1">
            Devotees show their ID card QR code to the camera for instant attendance check-in.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            onClick={() => window.open('/attendance-scanner', '_blank')}
            variant="outline"
            className="font-bold rounded-xl text-xs h-10 px-3.5 bg-white/10 hover:bg-white/20 text-white border-white/20 shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
            title="Open in dedicated fullscreen window"
          >
            <ExternalLink size={14} /> Pop-out Scanner Window ↗
          </Button>

          <Button
            onClick={() => setIsOpen(!isOpen)}
            className={`font-bold rounded-xl text-xs h-10 px-5 shadow-md cursor-pointer transition-all ${
              isOpen 
                ? 'bg-slate-900 text-white hover:bg-slate-800' 
                : 'bg-white text-orange-600 hover:bg-orange-50'
            }`}
          >
            {isOpen ? <><X size={15} className="mr-1.5" /> Close Scanner</> : <><Camera size={15} className="mr-1.5" /> Open Front Camera Scanner</>}
          </Button>
        </div>
      </div>

      {/* Session & Day Controls */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        {/* Day Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-full">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1 shrink-0">Padyatra Day:</span>
          {Array.from({ length: totalDays }, (_, i) => i + 1).map(day => (
            <button
              key={day}
              onClick={() => onDayChange(day)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                currentDay === day
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Day {day}
            </button>
          ))}
        </div>

        {/* Morning / Evening Session Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase shrink-0">Session:</span>
          <div className="bg-slate-200/80 p-1 rounded-xl flex items-center gap-1">
            <button
              onClick={() => onSessionChange('Morning')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentSession === 'Morning'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sun size={13} /> Morning (सकाळ)
            </button>
            <button
              onClick={() => onSessionChange('Evening')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentSession === 'Evening'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon size={13} /> Evening (संध्याकाळ)
            </button>
          </div>
        </div>
      </div>

      {/* Camera Scanner View Area */}
      {isOpen && (
        <div className="p-4 sm:p-6 bg-slate-50 text-slate-800 border-t border-slate-200 animate-in fade-in duration-300">
          <div className="max-w-2xl mx-auto flex flex-col items-center">
            {/* Camera Control Bar */}
            <div className="w-full flex items-center justify-between pb-3 mb-2 border-b border-slate-200 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Active: <b>Day {currentDay} • {currentSession} Session</b></span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={toggleFacingMode}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-slate-100 text-slate-700 cursor-pointer text-xs font-bold transition-colors border border-slate-200 shadow-xs"
                >
                  <SwitchCamera size={14} />
                  <span>{facingMode === 'user' ? 'Switch to Rear' : 'Switch to Front'}</span>
                </button>

                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 cursor-pointer transition-colors border border-slate-200 shadow-xs"
                  title={soundEnabled ? 'Mute Chime' : 'Unmute Chime'}
                >
                  {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
              </div>
            </div>

            {/* Viewfinder Frame */}
            <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden bg-black border-2 border-orange-500 shadow-xl flex items-center justify-center">
              <div id={scannerContainerId} className="w-full h-full"></div>

              {/* Animated Corner Marks */}
              <div className="pointer-events-none absolute inset-4 border border-white/20 rounded-xl flex items-center justify-center">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-amber-400"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-amber-400"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-amber-400"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-amber-400"></div>

                <div className="text-center px-4 py-1.5 bg-black/60 backdrop-blur-xs rounded-full border border-white/10 text-[11px] font-medium text-amber-200">
                  Align ID Card QR within frame
                </div>
              </div>

              {cameraError && (
                <div className="absolute inset-0 bg-white/95 p-4 flex flex-col items-center justify-center text-center">
                  <AlertCircle size={32} className="text-rose-500 mb-2" />
                  <p className="text-xs text-rose-600">{cameraError}</p>
                  <Button size="sm" onClick={() => startScanner(facingMode)} className="mt-3 bg-orange-600 hover:bg-orange-700 text-white text-xs">
                    Retry Camera
                  </Button>
                </div>
              )}
            </div>

            {/* Real-time Verification Feedback Box */}
            {lastScanned && (
              <div className={`w-full max-w-md mt-4 p-4 rounded-xl border animate-in zoom-in-95 duration-200 flex items-center gap-3.5 shadow-md ${
                lastScanned.alreadyMarked 
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900'
              }`}>
                {lastScanned.registration.photoUrl ? (
                  <img
                    src={lastScanned.registration.photoUrl}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-200 shrink-0 shadow-xs"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 shrink-0">
                    {lastScanned.registration.fullName?.charAt(0) || 'P'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-slate-200 px-2 py-0.5 rounded text-slate-800">
                      #{lastScanned.registration.formNumber}
                    </span>
                    <span className="font-bold text-sm truncate text-slate-900">
                      {lastScanned.registration.fullName}
                    </span>
                  </div>
                  <div className="text-xs mt-0.5 font-medium text-slate-600 truncate">
                    {lastScanned.message}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Recorded at {lastScanned.timestamp}
                  </div>
                </div>
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manual Search / Fallback Entry Strip */}
      <div className="p-4 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          <b>Damaged Card or No Camera?</b> Enter Form Number or Mobile below to mark attendance manually:
        </div>

        <form onSubmit={handleManualSubmit} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <Input
              placeholder="Form No (e.g. 142) or Mobile"
              value={manualInput}
              onChange={e => setManualInput(e.target.value)}
              className="pl-9 h-9 text-xs bg-slate-50"
            />
          </div>
          <Button
            type="submit"
            disabled={processingManual || !manualInput.trim()}
            className="h-9 px-4 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            {processingManual ? 'Marking...' : 'Mark Present'}
          </Button>
        </form>
      </div>
    </div>
  );
}
