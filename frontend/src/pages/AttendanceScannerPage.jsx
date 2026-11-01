import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import toast from 'react-hot-toast';
import { 
  Camera, 
  SwitchCamera, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Unlock, 
  Maximize2, 
  Minimize2, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  Search, 
  Calendar,
  Delete,
  ArrowRight,
  Settings2,
  ChevronDown,
  UserCheck
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function AttendanceScannerPage() {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('attendanceScannerToken') || localStorage.getItem('adminToken') || '');

  // Step state: false = Setup/Selection Screen, true = Camera Active Screen
  const [isConfigured, setIsConfigured] = useState(false);

  // Attendance Day & Session
  const [attendanceDay, setAttendanceDay] = useState(1);
  const [attendanceSession, setAttendanceSession] = useState(() => (new Date().getHours() < 14 ? 'Morning' : 'Evening'));
  const [selectedYear, setSelectedYear] = useState(2026);
  const [totalDays, setTotalDays] = useState(10);

  // Scanner hardware state
  const [facingMode, setFacingMode] = useState('user'); // Default to FRONT camera as requested
  const [scannerActive, setScannerActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Counts & feedback
  const [presentCount, setPresentCount] = useState(0);
  const [lastScanned, setLastScanned] = useState(null);

  // Manual fallback toggle
  const [showManual, setShowManual] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [processingManual, setProcessingManual] = useState(false);

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const scannerContainerId = 'attendance-kiosk-viewfinder';

  // Always require PIN on direct page open
  useEffect(() => {
    document.title = "Attendance Scanner - Shri Sai Bhajan";
    setIsLocked(true);
    setToken('');
    localStorage.removeItem('attendanceScannerToken');
  }, []);

  // Fetch initial stats when unlocked
  useEffect(() => {
    if (!isLocked && token) {
      fetchQuickStats(attendanceDay, attendanceSession, selectedYear);
    }
  }, [isLocked, token, attendanceDay, attendanceSession, selectedYear]);

  // Manage camera lifecycle: only run when NOT locked and IS configured
  useEffect(() => {
    if (!isLocked && isConfigured) {
      const timer = setTimeout(() => {
        startScanner(facingMode);
      }, 350);
      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    } else {
      stopScanner();
    }
  }, [isLocked, isConfigured]);

  const fetchQuickStats = async (day = attendanceDay, session = attendanceSession, year = selectedYear) => {
    try {
      const res = await fetch(`/api/admin/attendance?day=${day}&session=${session}&year=${year}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401) {
        handleLock();
        return;
      }
      const data = await res.json();
      if (data.success) {
        const payload = data.data || data;
        if (payload.totalDays) setTotalDays(Number(payload.totalDays));
        const map = payload.attendanceMap || {};
        let count = 0;
        Object.values(map).forEach(st => {
          if (st === 'Present') count++;
        });
        setPresentCount(count);
      }
    } catch (e) {
      console.error('Failed to load stats:', e);
    }
  };

  // Play audio chime
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {
      // Audio context restricted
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
        qrbox: { width: 280, height: 280 },
        aspectRatio: 1.0
      };

      await html5QrCode.start(
        { facingMode: facing },
        config,
        onScanSuccess,
        () => {}
      );

      setScannerActive(true);
    } catch (err) {
      console.error('Camera startup error:', err);
      setCameraError(err.message || 'Could not start camera. Please verify camera permissions in your browser.');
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

  const toggleFacingMode = async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (scannerActive) {
      await stopScanner();
      await startScanner(nextFacing);
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (isScanningRef.current) return;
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
          day: attendanceDay,
          session: attendanceSession,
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
          setPresentCount(prev => prev + 1);
        }
      } else {
        toast.error(data.message || 'Scanned ID not recognized');
      }
    } catch (err) {
      toast.error('Network error during scan verification');
    } finally {
      setTimeout(() => {
        isScanningRef.current = false;
      }, 1800);
    }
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
          day: attendanceDay,
          session: attendanceSession,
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
        if (data.alreadyMarked) {
          toast(data.message, { icon: 'ℹ️' });
        } else {
          toast.success(data.message);
          setPresentCount(prev => prev + 1);
        }
        setManualInput('');
        setShowManual(false);
      } else {
        toast.error(data.message || 'Registration not found');
      }
    } catch (err) {
      toast.error('Error processing manual entry');
    } finally {
      setProcessingManual(false);
    }
  };

  // PIN Verification
  const verifyPin = async (inputPin) => {
    setVerifyingPin(true);
    setPinError('');
    try {
      const res = await fetch('/api/admin/attendance/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: inputPin.trim() })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('attendanceScannerToken', data.token);
        localStorage.setItem('adminRole', 'AttendanceTaker');
        setToken(data.token);
        setIsLocked(false);
        setIsConfigured(false); // Let them verify day/session first
        setPin('');
        toast.success('PIN Verified!');
      } else {
        setPinError(data.message || 'Incorrect PIN');
        setPin('');
      }
    } catch (err) {
      setPinError('Connection error. Please try again.');
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleKeypadPress = (digit) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      if (nextPin.length === 4) {
        setTimeout(() => {
          verifyPin(nextPin);
        }, 150);
      }
    }
  };

  const handleLock = () => {
    stopScanner();
    localStorage.removeItem('attendanceScannerToken');
    setToken('');
    setIsLocked(true);
    setIsConfigured(false);
    setPin('');
    setPinError('');
    toast('Scanner locked.', { icon: '🔒' });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  // -------------------------------------------------------------
  // VIEW 1: LIGHT THEME PIN LOCK SCREEN
  // -------------------------------------------------------------
  if (isLocked) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans text-slate-800">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col items-center animate-in zoom-in-95 duration-300">
          
          <div className="bg-slate-50 p-3 rounded-2xl shadow-xs border border-slate-100 mb-4">
            <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-14 w-auto object-contain" />
          </div>

          <div className="text-center mb-6">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Attendance Scanner</h1>
            <p className="text-xs text-orange-600 font-bold mt-0.5">श्री साईभजन सांस्कृतिक मंडळ</p>
            <p className="text-xs text-slate-500 mt-2">Enter 4-digit PIN to access camera</p>
          </div>

          {/* 4-Digit Indicator */}
          <div className="flex items-center gap-3.5 mb-6">
            {[0, 1, 2, 3].map(idx => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  pin.length > idx 
                    ? 'bg-orange-600 border-orange-600 scale-110 shadow-sm' 
                    : 'border-slate-300 bg-slate-100'
                }`}
              />
            ))}
          </div>

          {pinError && (
            <div className="mb-4 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl text-center">
              {pinError}
            </div>
          )}

          {/* Virtual Numeric Keypad (Light Theme) */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[260px] mb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => handleKeypadPress(String(n))}
                disabled={verifyingPin}
                className="h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-95 text-lg font-bold text-slate-800 transition-all border border-slate-200 shadow-xs cursor-pointer"
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPin('')}
              className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-500 active:scale-95 transition-all border border-slate-200 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleKeypadPress('0')}
              disabled={verifyingPin}
              className="h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-95 text-lg font-bold text-slate-800 transition-all border border-slate-200 shadow-xs cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPin(prev => prev.slice(0, -1))}
              className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center active:scale-95 transition-all border border-slate-200 cursor-pointer"
            >
              <Delete size={18} />
            </button>
          </div>

          {/* Fallback keyboard input & Unlock button */}
          <form onSubmit={(e) => { e.preventDefault(); if (pin.length >= 4) verifyPin(pin); }} className="w-full space-y-3">
            <Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={pin}
              onChange={e => {
                const val = e.target.value.replace(/[^0-9]/g, '');
                setPin(val);
                if (val.length === 4) verifyPin(val);
              }}
              placeholder="Or type PIN..."
              className="text-center font-mono tracking-widest bg-slate-50 border-slate-200 text-slate-900 h-10 rounded-xl text-sm"
            />

            <Button
              type="submit"
              disabled={verifyingPin || pin.length < 4}
              className="w-full h-11 bg-orange-600 hover:bg-orange-700 font-bold text-white rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              {verifyingPin ? 'Verifying PIN...' : <><Unlock size={16} /> Unlock Scanner</>}
            </Button>
          </form>

          <p className="text-[11px] text-slate-400 mt-4 text-center">
            Default PIN: <b className="text-slate-600 font-mono">1234</b>
          </p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: LIGHT THEME SELECTION SCREEN ("LET THEM SELECT")
  // -------------------------------------------------------------
  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
        
        {/* Simple Light Header */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="bg-orange-50 p-1.5 rounded-xl border border-orange-100">
              <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-8 w-auto object-contain" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 leading-tight">श्री साईभजन</h1>
              <p className="text-[11px] text-orange-600 font-semibold">Live Attendance Setup</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLock}
            className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold rounded-xl h-9 px-3"
          >
            <Lock size={13} className="mr-1.5" /> Lock / PIN
          </Button>
        </header>

        {/* Selection Form Card */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 animate-in fade-in duration-300">
            
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-2">
                <Calendar size={13} /> Step 1: Select Session
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Padyatra Attendance</h2>
              <p className="text-xs text-slate-500 mt-1">
                Select the day and session. Once selected, only the camera will be displayed for scanning.
              </p>
            </div>

            {/* 1. Day Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider block">
                Select Padyatra Day (दिवस):
              </label>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: totalDays }, (_, i) => i + 1).map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setAttendanceDay(day)}
                    className={`h-11 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      attendanceDay === day
                        ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-200 scale-102'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Day {day}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Session Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider block">
                Select Session (सत्र):
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAttendanceSession('Morning')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                    attendanceSession === 'Morning'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${attendanceSession === 'Morning' ? 'bg-white/20' : 'bg-amber-100 text-amber-700'}`}>
                    <Sun size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-black">Morning</div>
                    <div className={`text-xs ${attendanceSession === 'Morning' ? 'text-amber-100' : 'text-slate-500'}`}>सकाळ सत्र</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAttendanceSession('Evening')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                    attendanceSession === 'Evening'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${attendanceSession === 'Evening' ? 'bg-white/20' : 'bg-indigo-100 text-indigo-700'}`}>
                    <Moon size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-black">Evening</div>
                    <div className={`text-xs ${attendanceSession === 'Evening' ? 'text-indigo-100' : 'text-slate-500'}`}>संध्याकाळ सत्र</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Launch Camera Button */}
            <Button
              onClick={() => {
                fetchQuickStats(attendanceDay, attendanceSession, selectedYear);
                setIsConfigured(true);
              }}
              className="w-full h-13 bg-orange-600 hover:bg-orange-700 font-black text-white text-base rounded-2xl shadow-lg shadow-orange-600/30 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <Camera size={20} />
              <span>Start Camera (हजेरी सुरू करा)</span>
              <ArrowRight size={18} />
            </Button>

            <div className="text-center text-xs text-slate-400">
              Selected: <b>Day {attendanceDay}</b> • <b>{attendanceSession === 'Morning' ? 'Morning (सकाळ)' : 'Evening (संध्याकाळ)'}</b>
            </div>
          </div>
        </main>

        <footer className="py-3 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          श्री साईभजन सांस्कृतिक मंडळ • Padyatra Live Attendance Kiosk
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 3: ACTIVE SCANNER VIEW ("ONLY CAMERA WILL BE SHOWN")
  // Clean Light Theme, Full Camera View, Minimal Distraction
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans select-none">
      
      {/* Sleek Minimal Light Header */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-4 py-2.5 sticky top-0 z-30 flex items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="bg-orange-50 p-1 rounded-xl border border-orange-100 shrink-0">
            <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-7 w-auto object-contain" />
          </div>
          
          {/* Active Session Pill with Change Option */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
            <span className="text-xs font-black text-slate-800">
              Day {attendanceDay} • {attendanceSession === 'Morning' ? 'सकाळ' : 'संध्याकाळ'}
            </span>
            <button
              onClick={() => setIsConfigured(false)}
              className="text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer ml-1 underline"
            >
              Change
            </button>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Present Count Pill */}
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1">
            <UserCheck size={14} />
            <span>{presentCount} Present</span>
          </div>

          {/* Toggle Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          {/* Lock / PIN */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleLock}
            className="border-slate-200 hover:bg-rose-50 text-slate-600 hover:text-rose-600 hover:border-rose-200 text-xs font-bold rounded-xl h-8 px-2.5 cursor-pointer"
          >
            <Lock size={12} className="mr-1" /> Lock
          </Button>
        </div>
      </header>

      {/* Main Area: Dedicated Camera Window */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-4 max-w-xl mx-auto w-full">
        
        {/* Camera Container Card (Light Theme Card) */}
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-3 sm:p-4 shadow-xl flex flex-col items-center relative overflow-hidden">
          
          {/* Camera Sub-Bar */}
          <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Front Camera Scanning</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleFacingMode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors border border-slate-200"
              >
                <SwitchCamera size={13} />
                <span>{facingMode === 'user' ? 'Rear' : 'Front'}</span>
              </button>

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer border border-slate-200"
                title={soundEnabled ? 'Mute Chime' : 'Unmute Chime'}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} className="text-rose-500" />}
              </button>
            </div>
          </div>

          {/* Camera Viewfinder (Large Square Filling Mobile Screen) */}
          <div className="relative w-full aspect-square max-h-[65vh] rounded-2xl overflow-hidden bg-black border-2 border-orange-500 shadow-md flex items-center justify-center">
            <div id={scannerContainerId} className="w-full h-full"></div>

            {/* Glowing Corner Frame */}
            <div className="pointer-events-none absolute inset-4 border border-white/20 rounded-xl flex items-center justify-center">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-500 rounded-tl-lg"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-500 rounded-tr-lg"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-500 rounded-bl-lg"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-500 rounded-br-lg"></div>

              <div className="text-center px-4 py-1.5 bg-black/60 backdrop-blur-xs rounded-full border border-white/10 text-xs font-bold text-amber-200 tracking-wide">
                Show ID Card QR Here
              </div>
            </div>

            {cameraError && (
              <div className="absolute inset-0 bg-white/95 p-6 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-12 h-12 text-rose-500 mb-2" />
                <h4 className="text-sm font-bold text-slate-800 mb-1">Camera Permission Required</h4>
                <p className="text-xs text-slate-500 mb-4 max-w-xs">{cameraError}</p>
                <Button
                  onClick={() => startScanner(facingMode)}
                  className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs h-9 px-4 font-bold"
                >
                  Retry Camera
                </Button>
              </div>
            )}
          </div>

          {/* Last Scanned Feedback Card (Appears seamlessly below camera) */}
          {lastScanned && (
            <div className={`w-full mt-3 p-3.5 rounded-2xl border transition-all animate-in slide-in-from-bottom-2 ${
              lastScanned.alreadyMarked 
                ? 'bg-amber-50 border-amber-200 text-amber-900' 
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}>
              <div className="flex items-center gap-3">
                {lastScanned.alreadyMarked ? (
                  <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-slate-900 truncate">
                      {lastScanned.registration?.fullName || 'Pilgrim'}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">{lastScanned.timestamp}</span>
                  </div>
                  <div className="text-xs mt-0.5 flex flex-wrap items-center gap-1.5 font-medium text-slate-600">
                    <span className="font-bold text-orange-600 font-mono">
                      Form #{lastScanned.registration?.formNumber !== undefined ? lastScanned.registration.formNumber : lastScanned.registration?.id}
                    </span>
                    <span>•</span>
                    <span>{lastScanned.message}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fallback Manual Search Toggle */}
          <div className="w-full mt-3 pt-2 border-t border-slate-100 flex flex-col items-center">
            {!showManual ? (
              <button
                type="button"
                onClick={() => setShowManual(true)}
                className="text-xs text-slate-500 hover:text-orange-600 flex items-center gap-1 font-semibold cursor-pointer py-1"
              >
                <Search size={13} /> Damaged QR? Click for manual check-in
              </button>
            ) : (
              <form onSubmit={handleManualSubmit} className="w-full flex items-center gap-2 pt-1 animate-in fade-in">
                <Input
                  autoFocus
                  placeholder="Form # or Mobile..."
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  className="bg-slate-50 border-slate-200 text-slate-900 h-9 rounded-xl text-xs flex-1"
                />
                <Button
                  type="submit"
                  disabled={processingManual || !manualInput.trim()}
                  className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold h-9 px-3 shrink-0"
                >
                  {processingManual ? '...' : 'Mark'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowManual(false)}
                  className="text-xs text-slate-500 hover:text-slate-700 h-9 px-2 rounded-xl"
                >
                  Cancel
                </Button>
              </form>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
