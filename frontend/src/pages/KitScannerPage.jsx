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
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2,
  BarChart3, 
  Settings, 
  Download, 
  Search, 
  Delete, 
  X, 
  PackageCheck, 
  Send, 
  MessageSquare, 
  Mail, 
  BellOff, 
  Clock, 
  UserCheck,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function KitScannerPage() {
  // 1. PIN Lock State
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [token, setToken] = useState('');

  // 2. Camera & Scanner State
  const [facingMode, setFacingMode] = useState('environment'); // back camera default for scanning ID cards
  const [scannerActive, setScannerActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [startingCamera, setStartingCamera] = useState(false);

  // 3. Runtime Channel & Event Year
  const [channel, setChannel] = useState('WHATSAPP'); // WHATSAPP, EMAIL, BOTH, NONE
  const [selectedYear, setSelectedYear] = useState(2026);

  // 4. Feedback on Scan (Temporary Alert Banner)
  const [lastScanAlert, setLastScanAlert] = useState(null);

  // 5. Manual Entry State
  const [manualInput, setManualInput] = useState('');
  const [processingManual, setProcessingManual] = useState(false);

  // 6. Secondary PIN Protection for Stats & Settings Modal
  const [showStatsPinModal, setShowStatsPinModal] = useState(false);
  const [statsPin, setStatsPin] = useState('');
  const [statsPinError, setStatsPinError] = useState('');
  const [verifyingStatsPin, setVerifyingStatsPin] = useState(false);
  const [showProtectedDrawer, setShowProtectedDrawer] = useState(false);

  // 7. Protected Data (Stats, Devotees List)
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ totalDevotees: 0, deliveredCount: 0, pendingCount: 0 });
  const [loadingData, setLoadingData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('ALL');

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const scannerContainerId = 'kit-camera-viewfinder';

  // Always start locked when page is opened directly
  useEffect(() => {
    document.title = "Kit Delivery Scanner - Shri Sai Bhajan";
    setIsLocked(true);
    setToken('');
    localStorage.removeItem('kitScannerToken');
  }, []);

  // Auto-start camera when unlocked
  useEffect(() => {
    if (!isLocked && token) {
      const timer = setTimeout(() => {
        startScanner(facingMode);
      }, 300);
      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    } else {
      stopScanner();
    }
  }, [isLocked, token]);

  // Audio Beep
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.22);
    } catch (e) {}
  };

  // Start Camera
  const startScanner = async (facing = facingMode) => {
    setCameraError(null);
    setStartingCamera(true);
    try {
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
        } catch (e) {}
      }

      const html5QrCode = new Html5Qrcode(scannerContainerId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.CODE_39
        ]
      });
      scannerRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 260, height: 260 },
        aspectRatio: 1.0
      };

      try {
        await html5QrCode.start(
          { facingMode: facing },
          config,
          onScanSuccess,
          () => {} // silent on failed frame
        );
      } catch (primaryErr) {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) throw primaryErr;
        const targetPattern = facing === 'environment' ? /back|rear|environment/i : /front|user|facetime/i;
        const matched = cameras.find((c) => targetPattern.test(c.label || '')) || (facing === 'environment' ? cameras[cameras.length - 1] : cameras[0]);
        await html5QrCode.start(
          matched.id,
          config,
          onScanSuccess,
          () => {}
        );
      }

      setScannerActive(true);
    } catch (err) {
      console.error('Camera start error:', err);
      setCameraError(err.message || 'Could not access camera. Please allow camera permissions.');
      setScannerActive(false);
    } finally {
      setStartingCamera(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerActive) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {}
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

  // Main PIN Verification (Page Unlock)
  const verifyPin = async (inputPin) => {
    setVerifyingPin(true);
    setPinError('');
    try {
      const res = await fetch('/api/admin/kit-delivery/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: inputPin.trim() })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('kitScannerToken', data.token);
        setToken(data.token);
        setIsLocked(false);
        setPin('');
        toast.success('Scanner Ready!');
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
        setTimeout(() => verifyPin(nextPin), 150);
      }
    }
  };

  // Full Lock
  const handleLock = () => {
    stopScanner();
    localStorage.removeItem('kitScannerToken');
    setToken('');
    setIsLocked(true);
    setShowProtectedDrawer(false);
    setShowStatsPinModal(false);
    setPin('');
    setPinError('');
    toast('Scanner locked.', { icon: '🔒' });
  };

  // Handle Scan Data
  const handleScanData = async (rawScanData) => {
    try {
      playBeep();
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

      const res = await fetch('/api/admin/kit-delivery/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          scanData: rawScanData,
          channel,
          year: selectedYear
        })
      });

      const data = await res.json();
      if (data.success) {
        setLastScanAlert({
          type: data.alreadyDelivered ? 'warning' : 'success',
          name: data.registration?.marathiName || data.registration?.fullName,
          formNumber: data.registration?.formNumber,
          alreadyDelivered: data.alreadyDelivered,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          channel: channel
        });

        if (data.alreadyDelivered) {
          toast(data.message, { icon: 'ℹ️' });
        } else {
          toast.success(data.message);
        }

        // Auto-dismiss alert after 6 seconds
        setTimeout(() => {
          setLastScanAlert(prev => (prev?.time === lastScanAlert?.time ? null : prev));
        }, 6000);
      } else {
        toast.error(data.message || 'Scanned ID not recognized');
      }
    } catch (err) {
      toast.error('Scan verification error');
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (isScanningRef.current) return;
    isScanningRef.current = true;
    await handleScanData(decodedText);
    setTimeout(() => {
      isScanningRef.current = false;
    }, 2000);
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setProcessingManual(true);
    await handleScanData(manualInput.trim());
    setManualInput('');
    setProcessingManual(false);
  };

  // Secondary PIN Verification (For Statistics & Settings Icon)
  const verifyStatsPin = async (inputPin) => {
    setVerifyingStatsPin(true);
    setStatsPinError('');
    try {
      const res = await fetch('/api/admin/kit-delivery/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: inputPin.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setShowStatsPinModal(false);
        setStatsPin('');
        setShowProtectedDrawer(true);
        fetchKitData();
        toast.success('Access Granted!');
      } else {
        setStatsPinError(data.message || 'Incorrect PIN');
        setStatsPin('');
      }
    } catch (err) {
      setStatsPinError('Connection error. Please try again.');
    } finally {
      setVerifyingStatsPin(false);
    }
  };

  const handleStatsKeypadPress = (digit) => {
    if (statsPin.length < 4) {
      const next = statsPin + digit;
      setStatsPin(next);
      if (next.length === 4) {
        setTimeout(() => verifyStatsPin(next), 150);
      }
    }
  };

  // Fetch Protected Data
  const fetchKitData = async () => {
    try {
      setLoadingData(true);
      const res = await fetch(`/api/admin/kit-distribution?year=${selectedYear}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRegistrations(data.data || []);
        setStats(data.stats || { totalDevotees: 0, deliveredCount: 0, pendingCount: 0 });
      }
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggleDelivery = async (id) => {
    try {
      const res = await fetch(`/api/admin/kit-delivery/toggle/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ channel })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        fetchKitData();
      } else {
        toast.error(data.message || 'Failed to update');
      }
    } catch (e) {
      toast.error('Error toggling status');
    }
  };

  const handleExportCSV = () => {
    window.open(`/api/admin/kit-delivery/export-csv?year=${selectedYear}&token=${token}`, '_blank');
  };

  // Filter registrations for drawer
  const filteredRegistrations = registrations.filter(r => {
    const matchesFilter = 
      filterTab === 'ALL' ? true :
      filterTab === 'DELIVERED' ? r.kitDelivered :
      !r.kitDelivered;

    if (!matchesFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(r.formNumber || '').includes(q) ||
      (r.fullName && r.fullName.toLowerCase().includes(q)) ||
      (r.marathiName && r.marathiName.toLowerCase().includes(q)) ||
      (r.mobileNumber && r.mobileNumber.includes(q)) ||
      (r.idNumber && r.idNumber.toLowerCase().includes(q))
    );
  });

  // =========================================================================
  // VIEW 1: INITIAL PIN LOCK SCREEN
  // =========================================================================
  if (isLocked) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans text-slate-800">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col items-center animate-in zoom-in-95 duration-300">
          
          <div className="bg-slate-50 p-3 rounded-2xl shadow-xs border border-slate-100 mb-4">
            <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-14 w-auto object-contain" />
          </div>

          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-2">
              <PackageCheck size={14} /> Kit Distribution Desk
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Kit Delivery Scanner</h1>
            <p className="text-xs text-orange-600 font-bold mt-0.5">श्री साईभजन सांस्कृतिक मंडळ (रजि. नं. M-960/99)</p>
            <p className="text-xs text-slate-500 mt-2">Enter 4-digit PIN to access camera / कॅमेरा सुरू करण्यासाठी पिन टाका</p>
          </div>

          {/* 4-Digit Indicator */}
          <div className="flex items-center gap-3.5 mb-6">
            {[0, 1, 2, 3].map(idx => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  pin.length > idx 
                    ? 'bg-amber-500 border-amber-500 scale-110 shadow-sm' 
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

          {verifyingPin && (
            <p className="text-xs text-amber-600 font-bold mb-4 animate-pulse">
              Verifying PIN...
            </p>
          )}

          {/* Keypad */}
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

          <form onSubmit={(e) => { e.preventDefault(); if (pin.length >= 4) verifyPin(pin); }} className="w-full space-y-3">
            <Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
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
              className="w-full h-11 bg-amber-500 hover:bg-amber-600 font-bold text-white rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              {verifyingPin ? 'Verifying PIN...' : <><Unlock size={16} /> Unlock Scanner</>}
            </Button>
          </form>

          <p className="text-[11px] text-slate-400 mt-4 text-center">
            Configurable by Superadmin • Default: <b className="text-slate-600 font-mono">1234</b>
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ULTRA-MINIMAL CAMERA-ONLY KIOSK (SHOWS ONLY CAMERA)
  // Protected for public / borrowed devices with zero statistics on front page
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* Minimal Top Header Bar */}
      <header className="bg-slate-900/95 border-b border-slate-800 px-3 sm:px-4 py-2.5 sticky top-0 z-30 flex items-center justify-between gap-2 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500/10 p-1.5 rounded-xl border border-amber-500/30 shrink-0">
            <PackageCheck className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white leading-tight">किट वाटप स्कॅनर</h1>
            <p className="text-[10px] text-slate-400 font-medium">Camera Scanner Desk • {selectedYear}</p>
          </div>
        </div>

        {/* Minimal Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border text-xs transition-colors cursor-pointer ${
              soundEnabled 
                ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700' 
                : 'bg-rose-950/60 text-rose-300 border-rose-800'
            }`}
            title={soundEnabled ? 'Mute Chime' : 'Unmute Chime'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Switch Camera (Front/Rear) */}
          <button
            onClick={toggleFacingMode}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700 cursor-pointer"
            title="Switch between Front and Back camera"
          >
            <SwitchCamera size={15} />
            <span className="text-[11px] hidden sm:inline">{facingMode === 'user' ? 'Rear' : 'Front'}</span>
          </button>

          {/* PROTECTED STATS & SETTINGS ICON (ASKS PIN AGAIN) */}
          <button
            onClick={() => {
              setStatsPin('');
              setStatsPinError('');
              setShowStatsPinModal(true);
            }}
            className="p-2 rounded-xl bg-indigo-600/30 text-indigo-300 hover:bg-indigo-600/50 border border-indigo-500/40 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
            title="View Statistics & Settings (PIN Protected)"
          >
            <BarChart3 size={16} />
            <span className="text-[11px] hidden md:inline">Stats & List</span>
          </button>

          {/* Lock Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLock}
            className="text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 text-xs font-bold rounded-xl h-9 px-2.5 cursor-pointer border border-transparent hover:border-rose-900"
            title="Lock Scanner Session"
          >
            <Lock size={14} className="mr-1" />
            <span className="hidden sm:inline">Lock</span>
          </Button>
        </div>
      </header>

      {/* Main Container: ONLY CAMERA & MINIMAL SCANNER */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 max-w-lg mx-auto w-full">
        
        {/* Real-time Immediate Scan Feedback Alert Banner */}
        {lastScanAlert && (
          <div className={`w-full mb-3 p-3.5 rounded-2xl border text-sm font-bold flex items-center justify-between shadow-lg animate-in slide-in-from-top-3 duration-300 ${
            lastScanAlert.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/80 text-emerald-200'
              : 'bg-amber-950/90 border-amber-500/80 text-amber-200'
          }`}>
            <div className="flex items-center gap-2.5 truncate">
              {lastScanAlert.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <div className="truncate">
                <div className="truncate text-white font-black text-sm">
                  {lastScanAlert.name}
                </div>
                <div className="text-xs opacity-90 font-medium">
                  {lastScanAlert.type === 'success' ? '✓ किट वाटप नोंदवले (Kit Delivered)' : 'ℹ अगोदरच किट दिले आहे'} • फॉर्म #{lastScanAlert.formNumber}
                </div>
              </div>
            </div>
            <button
              onClick={() => setLastScanAlert(null)}
              className="text-slate-400 hover:text-white p-1 ml-2 shrink-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Camera Viewfinder Card */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-3 sm:p-4 shadow-2xl flex flex-col items-center relative overflow-hidden">
          
          {/* Top Sub-Bar showing active camera status & switch button */}
          <div className="w-full flex items-center justify-between pb-2.5 mb-2 border-b border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${scannerActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`}></span>
              <span className="font-semibold text-slate-300">
                {scannerActive ? `${facingMode === 'user' ? 'Front' : 'Rear'} Camera Live` : 'Camera Idle'}
              </span>
            </div>

            <button
              onClick={toggleFacingMode}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer transition-colors shadow-xs"
            >
              <SwitchCamera size={13} />
              <span>Switch to {facingMode === 'user' ? 'Rear (मागील)' : 'Front (पुढील)'}</span>
            </button>
          </div>

          {/* HTML5 Camera Viewfinder Box */}
          <div className="w-full aspect-square max-w-[360px] bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-800/80 flex items-center justify-center">
            
            {/* Target ID for html5-qrcode */}
            <div id={scannerContainerId} className="w-full h-full object-cover"></div>

            {/* Offline or Error Overlay */}
            {!scannerActive && (
              <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-10">
                <Camera className="w-14 h-14 text-slate-600 mb-3 animate-pulse" />
                <p className="text-sm font-bold text-slate-300 mb-4">
                  {cameraError ? cameraError : 'Camera is not active. Click below to start.'}
                </p>
                <Button
                  onClick={() => startScanner(facingMode)}
                  disabled={startingCamera}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl px-6 h-11 cursor-pointer"
                >
                  {startingCamera ? 'Starting Camera...' : 'कॅमेरा सुरू करा (Start Camera)'}
                </Button>
              </div>
            )}
          </div>

          {/* Minimal Instruction */}
          <p className="text-[11px] text-slate-400 mt-2.5 text-center font-medium">
            Scan Devotee ID Card QR / Barcode • Front & Rear Camera Supported
          </p>
        </div>

        {/* Minimal Fallback Manual Entry (Under Camera) */}
        <form onSubmit={handleManualSubmit} className="w-full mt-3 flex gap-2">
          <Input
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Manual: Form # / Aadhaar / Mobile..."
            className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500 h-12 rounded-2xl font-mono text-sm px-4 focus-visible:ring-amber-500"
          />
          <Button
            type="submit"
            disabled={processingManual || !manualInput.trim()}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black h-12 px-5 rounded-2xl shrink-0 cursor-pointer shadow-md"
          >
            {processingManual ? '...' : 'सुपूर्द करा'}
          </Button>
        </form>

        <p className="text-[10px] text-slate-500 mt-3 text-center">
          Privacy-Safe Kiosk Mode • Tap <BarChart3 className="inline w-3 h-3 text-indigo-400" /> icon to view metrics (PIN required)
        </p>
      </main>

      {/* ===================================================================== */}
      {/* SECONDARY PIN MODAL: ASKS FOR PIN AGAIN TO VIEW STATS & SETTINGS       */}
      {/* ===================================================================== */}
      {showStatsPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center">
            
            <div className="w-full flex justify-end">
              <button
                onClick={() => setShowStatsPinModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3 shadow-xs">
              <Lock size={22} />
            </div>

            <h3 className="text-base font-black text-white text-center">Protected Data Access</h3>
            <p className="text-xs text-slate-400 text-center mt-1 mb-4">
              Enter 4-digit PIN to view Statistics, Devotee List & Settings
            </p>

            {/* 4 Dots */}
            <div className="flex items-center gap-3 mb-5">
              {[0, 1, 2, 3].map(idx => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    statsPin.length > idx 
                      ? 'bg-indigo-500 border-indigo-500 scale-110 shadow-xs' 
                      : 'border-slate-700 bg-slate-800'
                  }`}
                />
              ))}
            </div>

            {statsPinError && (
              <div className="mb-3 text-xs font-bold text-rose-400 bg-rose-950/50 border border-rose-800 px-3 py-1 rounded-xl text-center w-full">
                {statsPinError}
              </div>
            )}

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-[240px] mb-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleStatsKeypadPress(String(n))}
                  disabled={verifyingStatsPin}
                  className="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-base font-bold text-white transition-all border border-slate-700 cursor-pointer"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setStatsPin('')}
                className="h-11 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-bold text-slate-400 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleStatsKeypadPress('0')}
                disabled={verifyingStatsPin}
                className="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-base font-bold text-white cursor-pointer border border-slate-700"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setStatsPin(prev => prev.slice(0, -1))}
                className="h-11 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <Delete size={16} />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); if (statsPin.length >= 4) verifyStatsPin(statsPin); }} className="w-full space-y-2">
              <Input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={statsPin}
                onChange={e => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setStatsPin(val);
                  if (val.length === 4) verifyStatsPin(val);
                }}
                placeholder="Or type PIN..."
                className="bg-slate-950 border-slate-800 text-white text-center font-mono tracking-widest h-9 text-xs"
              />
              <Button
                type="submit"
                disabled={verifyingStatsPin || statsPin.length < 4}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded-xl cursor-pointer"
              >
                {verifyingStatsPin ? 'Verifying...' : 'Unlock Data'}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PROTECTED MODAL / DRAWER: STATISTICS, CHANNEL SETTINGS & DEVOTEE LIST */}
      {/* ===================================================================== */}
      {showProtectedDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-4xl max-h-[92vh] bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
            
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-xs">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">Kit Delivery Statistics & Controls</h3>
                  <p className="text-xs text-slate-500">Protected Organizers View • Year {selectedYear}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  size="sm"
                  className="border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs h-8 px-3 cursor-pointer"
                >
                  <Download size={13} className="mr-1" /> Export CSV
                </Button>
                <button
                  onClick={() => setShowProtectedDrawer(false)}
                  className="text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
              
              {/* 1. Statistics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Total Devotees</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">{stats.totalDevotees}</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                  <span className="text-xs font-bold text-emerald-800 uppercase">Kits Delivered</span>
                  <div className="text-2xl font-black text-emerald-700 mt-1">{stats.deliveredCount}</div>
                </div>
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl">
                  <span className="text-xs font-bold text-amber-800 uppercase">Pending Kits</span>
                  <div className="text-2xl font-black text-amber-700 mt-1">{stats.pendingCount}</div>
                </div>
                <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl">
                  <span className="text-xs font-bold text-indigo-800 uppercase">Delivery %</span>
                  <div className="text-2xl font-black text-indigo-700 mt-1">
                    {stats.totalDevotees > 0 ? Math.round((stats.deliveredCount / stats.totalDevotees) * 100) : 0}%
                  </div>
                </div>
              </div>

              {/* 2. Runtime Confirmation Channel Configuration */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="text-xs font-black uppercase text-slate-700 tracking-wide block">
                  वितरण पोच संदेश चॅनेल (Runtime Confirmation Channel):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                      channel === 'WHATSAPP' 
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <MessageSquare size={14} /> WhatsApp
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('EMAIL')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                      channel === 'EMAIL' 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Mail size={14} /> Email
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('BOTH')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                      channel === 'BOTH' 
                        ? 'bg-purple-600 text-white border-purple-600 shadow-sm' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Send size={14} /> Both
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('NONE')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                      channel === 'NONE' 
                        ? 'bg-slate-800 text-white border-slate-800 shadow-sm' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <BellOff size={14} /> Silent (None)
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  * All future scans on this device will use this confirmation channel.
                </p>
              </div>

              {/* 3. Devotees List & Search Table */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Devotee Records</span>
                    <span className="text-xs text-slate-400">({filteredRegistrations.length})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Tabs */}
                    <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
                      {['ALL', 'DELIVERED', 'PENDING'].map(t => (
                        <button
                          key={t}
                          onClick={() => setFilterTab(t)}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                            filterTab === t ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, form #..."
                      className="bg-slate-50 text-xs h-8 max-w-[180px]"
                    />
                  </div>
                </div>

                {loadingData ? (
                  <div className="py-12 text-center text-slate-400 text-xs">Loading records...</div>
                ) : filteredRegistrations.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">No records found.</div>
                ) : (
                  <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-80 overflow-y-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">Form #</th>
                          <th className="py-2.5 px-3">Name</th>
                          <th className="py-2.5 px-3">Mobile</th>
                          <th className="py-2.5 px-3">Kit Status</th>
                          <th className="py-2.5 px-3">Delivered At</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredRegistrations.map(r => (
                          <tr key={r.id} className="hover:bg-slate-50/80">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                              #{r.formNumber}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900">{r.fullName}</div>
                              {r.marathiName && <div className="text-[10px] text-slate-400">{r.marathiName}</div>}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600">{r.mobileNumber || '-'}</td>
                            <td className="py-2.5 px-3">
                              {r.kitDelivered ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  ✓ Delivered
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                              {r.kitDeliveredAt ? new Date(r.kitDeliveredAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' }) : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() => handleToggleDelivery(r.id)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                                  r.kitDelivered 
                                    ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' 
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                }`}
                              >
                                {r.kitDelivered ? 'Undo' : 'Mark Delivered'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-400">
                Changes apply immediately. Close to return to camera scanner.
              </span>
              <Button
                onClick={() => setShowProtectedDrawer(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl h-8 px-4 cursor-pointer"
              >
                Close View
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
