import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import toast from 'react-hot-toast';
import { 
  Camera, 
  SwitchCamera, 
  CheckCircle2, 
  AlertCircle, 
  PackageCheck, 
  Package, 
  Search, 
  Volume2, 
  VolumeX, 
  Download, 
  Send, 
  Mail, 
  MessageSquare, 
  BellOff, 
  Check, 
  RotateCcw,
  Clock,
  UserCheck,
  Sparkles
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function KitDeliveryScanner({ selectedYear, token }) {
  const [facingMode, setFacingMode] = useState('environment'); // back camera default for scanning ID cards
  const [scannerActive, setScannerActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraError, setCameraError] = useState(null);

  // Runtime Channel Selection (WHATSAPP, EMAIL, BOTH, NONE)
  const [channel, setChannel] = useState('WHATSAPP');

  // Manual input
  const [manualInput, setManualInput] = useState('');
  const [processingManual, setProcessingManual] = useState(false);

  // Last scanned devotee
  const [lastScanned, setLastScanned] = useState(null);

  // Registrations & stats
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ totalDevotees: 0, deliveredCount: 0, pendingCount: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('ALL'); // ALL, DELIVERED, PENDING

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const scannerContainerId = 'qr-kit-reader';

  // Play audio beep on scan
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {}
  };

  const fetchKitData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/kit-distribution?year=${selectedYear}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRegistrations(data.data || []);
        setStats(data.stats || { totalDevotees: 0, deliveredCount: 0, pendingCount: 0 });
      }
    } catch (err) {
      toast.error('Failed to load kit distribution list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitData();
  }, [selectedYear]);

  const startScanner = async (facing = facingMode) => {
    setCameraError(null);
    try {
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
          scannerRef.current.clear();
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

      try {
        await html5QrCode.start(
          { facingMode: facing },
          config,
          onScanSuccess,
          () => {}
        );
      } catch (primaryErr) {
        // Fallback: enumerate cameras and pick matching rear/front camera deviceId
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
      setCameraError(err.message || 'Could not start camera. Please verify camera permissions.');
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {}
    }
    setScannerActive(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const switchCameraMode = async (targetFacing) => {
    const nextFacing = targetFacing || (facingMode === 'user' ? 'environment' : 'user');
    setFacingMode(nextFacing);
    if (scannerActive) {
      await stopScanner();
      await startScanner(nextFacing);
    }
  };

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
        setLastScanned({
          registration: data.registration,
          message: data.message,
          alreadyDelivered: data.alreadyDelivered,
          timestamp: new Date().toLocaleTimeString('en-IN')
        });

        if (data.alreadyDelivered) {
          toast(data.message, { icon: 'ℹ️' });
        } else {
          toast.success(data.message);
          // Refresh list & stats
          fetchKitData();
        }
      } else {
        toast.error(data.message || 'Scanned ID not recognized');
      }
    } catch (err) {
      toast.error('Network error during scan verification');
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (isScanningRef.current) return;
    isScanningRef.current = true;
    await handleScanData(decodedText);
    setTimeout(() => {
      isScanningRef.current = false;
    }, 2000); // 2s debounce
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setProcessingManual(true);
    await handleScanData(manualInput.trim());
    setManualInput('');
    setProcessingManual(false);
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
        toast.error(data.message || 'Failed to update kit status');
      }
    } catch (e) {
      toast.error('Error toggling kit status');
    }
  };

  const handleExportCSV = () => {
    window.open(`/api/admin/kit-delivery/export-csv?year=${selectedYear}&token=${token}`, '_blank');
  };

  // Filter registrations
  const filteredRegistrations = registrations.filter(r => {
    const matchesFilter = 
      filterTab === 'ALL' ? true :
      filterTab === 'DELIVERED' ? r.kitDelivered :
      !r.kitDelivered;

    if (!matchesFilter) return false;
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase().trim();
    return (
      (r.formNumber && String(r.formNumber).includes(q)) ||
      (r.fullName && r.fullName.toLowerCase().includes(q)) ||
      (r.marathiName && r.marathiName.toLowerCase().includes(q)) ||
      (r.mobileNumber && r.mobileNumber.includes(q)) ||
      (r.idNumber && r.idNumber.includes(q))
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Top Hero Banner & Stats */}
      <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-700 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-red-950/10 flex flex-col md:flex-row items-center justify-between gap-6 border border-amber-400/30">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
            <PackageCheck className="w-4 h-4 text-amber-200" />
            Padyatri Kit Distribution • किट वाटप प्रणाली
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">
            पदयात्रा किट वाटप व स्कॅनर
          </h2>
          <p className="text-amber-100 text-xs md:text-sm mt-1 max-w-xl">
            पदयात्रींचे ओळखपत्र (ID Card) स्कॅन करून किट सुपूर्द करा. तारीख व वेळ स्वयंचलितपणे नोंदवली जाईल आणि निवडलेल्या माध्यमातून पोहोच पावती पाठवली जाईल.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleExportCSV}
            className="bg-white text-red-700 hover:bg-amber-50 font-bold shadow-md cursor-pointer h-11 px-5 rounded-xl text-xs md:text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            तपशीलवार रिपोर्ट (Export CSV)
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">एकूण पदयात्री (Total Devotees)</div>
            <div className="text-3xl font-black text-slate-800 mt-1">{stats.totalDevotees}</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">किट सुपूर्द (Kits Delivered)</div>
            <div className="text-3xl font-black text-emerald-700 mt-1">{stats.deliveredCount}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              {stats.totalDevotees > 0 ? Math.round((stats.deliveredCount / stats.totalDevotees) * 100) : 0}% पूर्ण
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">बाकी पदयात्री (Kits Pending)</div>
            <div className="text-3xl font-black text-amber-700 mt-1">{stats.pendingCount}</div>
            <div className="text-[11px] text-amber-600 font-semibold mt-0.5">
              प्रतिक्षेत
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Live Scanner + Runtime Channel Selector */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          
          <div>
            {/* Header & Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-red-600" />
                  लाईव्ह कॅमेरा स्कॅनर (QR / Barcode)
                </h3>
                <p className="text-xs text-slate-500">पदयात्रीचे ओळखपत्र कॅमेऱ्यासमोर धरा.</p>
              </div>

              <div className="flex items-center gap-1.5">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  onClick={() => setSoundEnabled(!soundEnabled)} 
                  className="rounded-full h-9 w-9 text-slate-500"
                  title={soundEnabled ? 'Mute Beep' : 'Unmute Beep'}
                >
                  {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => switchCameraMode()} 
                  className="rounded-full h-9 px-3 border-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Switch Front/Back Camera"
                >
                  <SwitchCamera size={15} className="text-red-600" />
                  <span>{facingMode === 'environment' ? 'Back Cam' : 'Front Cam'}</span>
                </Button>
              </div>
            </div>

            {/* Camera Selection Pill Bar (Back Camera / Front Camera) */}
            <div className="mb-4 flex items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 rounded-2xl border border-slate-200/80">
              <span className="text-xs font-bold text-slate-700">कॅमेरा निवडा (Camera):</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => switchCameraMode('environment')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    facingMode === 'environment'
                      ? 'bg-red-600 text-white border-red-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Back Camera (मागील)
                </button>
                <button
                  type="button"
                  onClick={() => switchCameraMode('user')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    facingMode === 'user'
                      ? 'bg-red-600 text-white border-red-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Front Camera (समोरचा)
                </button>
              </div>
            </div>

            {/* RUNTIME COMMUNICATION CHANNEL SELECTOR */}
            <div className="mb-5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                वितरण पोहोच संदेश पाठवा (Runtime Confirmation Channel):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setChannel('WHATSAPP')}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    channel === 'WHATSAPP'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <MessageSquare size={14} />
                  WhatsApp
                </button>

                <button
                  type="button"
                  onClick={() => setChannel('EMAIL')}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    channel === 'EMAIL'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Mail size={14} />
                  Email
                </button>

                <button
                  type="button"
                  onClick={() => setChannel('BOTH')}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    channel === 'BOTH'
                      ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Send size={14} />
                  Both
                </button>

                <button
                  type="button"
                  onClick={() => setChannel('NONE')}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    channel === 'NONE'
                      ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <BellOff size={14} />
                  None
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                * स्कॅन होताच निवडलेल्या पर्यायानुसार पदयात्रीला थेट किट वाटपाचा संदेश पाठवला जाईल.
              </p>
            </div>

            {/* Video Viewfinder */}
            <div className="relative aspect-square max-h-[320px] mx-auto w-full bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border-2 border-slate-800 shadow-inner">
              <div id={scannerContainerId} className="w-full h-full object-cover"></div>
              
              {!scannerActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900/90 text-white z-10">
                  <Camera className="w-12 h-12 text-slate-400 mb-3 animate-pulse" />
                  <p className="text-sm font-semibold text-slate-200 mb-4">कॅमेरा बंद आहे. स्कॅनिंग सुरू करण्यासाठी बटण दाबा.</p>
                  <Button 
                    onClick={() => startScanner(facingMode)}
                    className="bg-red-600 hover:bg-red-700 font-bold px-6 py-2 rounded-xl text-sm cursor-pointer"
                  >
                    {facingMode === 'environment' ? 'मागील कॅमेरा सुरू करा (Start Back Camera)' : 'समोरचा कॅमेरा सुरू करा (Start Front Camera)'}
                  </Button>
                </div>
              )}

              {scannerActive && (
                <div className="absolute bottom-3 right-3 z-10">
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    onClick={stopScanner}
                    className="text-xs h-8 bg-red-600/90 backdrop-blur-xs font-bold"
                  >
                    थांबवा (Stop)
                  </Button>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>

          {/* Quick Manual Entry */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <Input
                placeholder="फॉर्म क्रं. / १२-अंकी आधार / १०-अंकी मोबाईल..."
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="bg-slate-50 focus-visible:ring-red-500 text-xs md:text-sm h-11"
              />
              <Button
                type="submit"
                disabled={!manualInput.trim() || processingManual}
                className="bg-red-600 hover:bg-red-700 shrink-0 font-bold h-11 px-5"
              >
                {processingManual ? 'नोंद होत आहे...' : 'सुपूर्द करा'}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Last Scanned Confirmation Card & Instructions */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Last Scanned Live Feedback Card */}
          <div className={`rounded-3xl p-6 border transition-all ${
            lastScanned 
              ? (lastScanned.alreadyDelivered ? 'bg-amber-50/80 border-amber-200' : 'bg-emerald-50/80 border-emerald-200')
              : 'bg-white border-slate-100'
          } shadow-sm`}>
            
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center justify-between">
              <span>शेवटचे स्कॅनिंग (Last Scanned Pilgrim)</span>
              {lastScanned && (
                <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {lastScanned.timestamp}
                </span>
              )}
            </h3>

            {lastScanned ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {lastScanned.registration.profilePhotoUrl ? (
                    <img 
                      src={lastScanned.registration.profilePhotoUrl} 
                      alt="Profile" 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xl shadow-inner">
                      {lastScanned.registration.fullName?.charAt(0) || '#'}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-red-100 text-red-800 text-xs font-black px-2.5 py-0.5 rounded-full">
                        फॉर्म #{lastScanned.registration.formNumber}
                      </span>
                      {lastScanned.alreadyDelivered ? (
                        <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <AlertCircle size={12} /> यापूर्वीच दिलेले
                        </span>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 size={12} /> किट यशस्वीरीत्या सुपूर्द
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mt-1">
                      {lastScanned.registration.fullName}
                      {lastScanned.registration.marathiName && (
                        <span className="text-slate-500 text-sm ml-1.5 font-normal">
                          ({lastScanned.registration.marathiName})
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-600">
                      मोबाईल: <strong>{lastScanned.registration.mobileNumber}</strong> • आधार: {lastScanned.registration.idNumber ? `••••${lastScanned.registration.idNumber.slice(-4)}` : '—'}
                    </p>
                  </div>
                </div>

                <div className={`p-3 rounded-xl text-xs font-medium ${
                  lastScanned.alreadyDelivered ? 'bg-amber-100/70 text-amber-900' : 'bg-emerald-100/70 text-emerald-900'
                }`}>
                  {lastScanned.message}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400">
                <Package className="w-12 h-12 mx-auto text-slate-300 mb-2 opacity-50" />
                <p className="text-sm">अद्याप कोणताही आयडी स्कॅन केलेला नाही.</p>
                <p className="text-xs text-slate-400 mt-0.5">कॅमेरा सुरू करून आयडी कार्ड स्कॅन करा.</p>
              </div>
            )}
          </div>

          {/* Quick Guide Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
            <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wide">मार्गदर्शक सूचना (Instructions)</h4>
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center shrink-0 text-[10px]">१</span>
                <span>पदयात्रीचा फॉर्म नंबर किंवा आयडी कार्डवरील QR कोड स्कॅन करा.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center shrink-0 text-[10px]">२</span>
                <span>स्कॅन झाल्यावर सिस्टीममध्ये किट वितरणाची अचूक तारीख व वेळ नोंदवली जाईल.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center shrink-0 text-[10px]">३</span>
                <span>वर निवडलेल्या चॅनेलनूसार (WhatsApp / Email) पदयात्रीला थेट पोहोच पावती मिळेल.</span>
              </li>
            </ul>
          </div>
        </div>

      </div>

      {/* Devotees List & Delivery Tracker Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              पदयात्री किट वितरण यादी व वेळ (Delivery Tracker Table)
            </h3>
            <p className="text-xs text-slate-500">प्रत्येक पदयात्रीच्या किट वितरणाची तारीख आणि वेळ येथे तपासा.</p>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-200/70 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setFilterTab('ALL')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  filterTab === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                सर्व ({stats.totalDevotees})
              </button>
              <button
                onClick={() => setFilterTab('DELIVERED')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  filterTab === 'DELIVERED' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                सुपूर्द ({stats.deliveredCount})
              </button>
              <button
                onClick={() => setFilterTab('PENDING')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  filterTab === 'PENDING' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                बाकी ({stats.pendingCount})
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <Input
                placeholder="नाव, फॉर्म #, मोबाईल..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs w-48 md:w-64 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">फॉर्म #</th>
                <th className="px-5 py-3.5">पदयात्रीचे नाव</th>
                <th className="px-5 py-3.5">मोबाईल / आधार</th>
                <th className="px-5 py-3.5">किट स्थिती (Status)</th>
                <th className="px-5 py-3.5">सुपूर्द तारीख व वेळ (Delivery Time)</th>
                <th className="px-5 py-3.5">सुपूर्द करणारा</th>
                <th className="px-5 py-3.5 text-right">कृती (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    माहिती लोड होत आहे...
                  </td>
                </tr>
              ) : filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    कोणतीही नोंद आढळली नाही.
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 font-mono font-bold text-red-600">
                      #{reg.formNumber}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-900">{reg.fullName}</div>
                      {reg.marathiName && (
                        <div className="text-[11px] text-slate-500">{reg.marathiName}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-600">
                      <div>{reg.mobileNumber}</div>
                      {reg.idNumber && (
                        <div className="text-[10px] text-slate-400">••••{reg.idNumber.slice(-4)}</div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {reg.kitDelivered ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={12} /> सुपूर्द (Delivered)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Package size={12} /> बाकी (Pending)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-700">
                      {reg.kitDelivered && reg.kitDeliveredAt ? (
                        <div className="flex flex-col font-mono text-[11px]">
                          <span className="font-bold text-slate-900">
                            {new Date(reg.kitDeliveredAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="text-slate-500 text-[10px]">
                            {new Date(reg.kitDeliveredAt).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {reg.kitDeliveredBy || '—'}
                      {reg.kitDeliveryChannel && (
                        <span className="ml-1.5 text-[10px] text-slate-400 font-mono">
                          ({reg.kitDeliveryChannel})
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="sm"
                        variant={reg.kitDelivered ? "outline" : "default"}
                        onClick={() => handleToggleDelivery(reg.id)}
                        className={`text-xs h-8 px-3 cursor-pointer ${
                          reg.kitDelivered 
                            ? 'text-slate-600 border-slate-200 hover:bg-slate-100' 
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold'
                        }`}
                      >
                        {reg.kitDelivered ? (
                          <>
                            <RotateCcw size={12} className="mr-1" /> पूर्ववत
                          </>
                        ) : (
                          <>
                            <Check size={12} className="mr-1" /> किट द्या
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
