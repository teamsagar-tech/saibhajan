import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Download,
  Printer,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Grid,
  Magnet,
  Sparkles,
  Layers,
  Loader2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

import IDCardCanvas from '../components/idcard/IDCardCanvas';
import IDCardInspector from '../components/idcard/IDCardInspector';
import IDCardPreviewBar from '../components/idcard/IDCardPreviewBar';
import IDCardBatchModal from '../components/idcard/IDCardBatchModal';
import { DEFAULT_ID_CARD_CONFIG, SAMPLE_DEVOTEE } from '../components/idcard/idCardDefaultConfig';
import { downloadIDCardAsPNG } from '../components/idcard/IDCardExporter';

export default function IDCardStudioPage() {
  const navigate = useNavigate();

  // Core State
  const [config, setConfig] = useState(DEFAULT_ID_CARD_CONFIG);
  const [selectedElementId, setSelectedElementId] = useState('photo');
  const [registrations, setRegistrations] = useState([]);
  const [currentDevotee, setCurrentDevotee] = useState(SAMPLE_DEVOTEE);
  const [isLiveMode, setIsLiveMode] = useState(false);

  // Studio Workspace Controls
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [snapToGuides, setSnapToGuides] = useState(true);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const token = localStorage.getItem('adminToken');

  // Load Saved Configuration & Registrations
  useEffect(() => {
    loadSettings();
    loadRegistrations();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success && data.data) {
        const studioSetting = data.data.find((s) => s.key === 'ID_CARD_STUDIO_CONFIG');
        const bgSetting = data.data.find((s) => s.key === 'ID_CARD_BACKGROUND_URL');

        let loadedConfig = { ...DEFAULT_ID_CARD_CONFIG };
        if (studioSetting && studioSetting.value) {
          try {
            const parsed = JSON.parse(studioSetting.value);
            // If the saved config in DB was the obsolete 2025 cream template, automatically upgrade to official 2026 template
            if (parsed.backgroundUrl === '/id_card_template_2025.jpg') {
              loadedConfig = { ...DEFAULT_ID_CARD_CONFIG };
            } else {
              loadedConfig = {
                ...DEFAULT_ID_CARD_CONFIG,
                ...parsed,
                elements: {
                  ...DEFAULT_ID_CARD_CONFIG.elements,
                  ...(parsed.elements || {})
                }
              };
            }
          } catch (e) {
            console.warn('Failed to parse studio config from DB, using defaults');
          }
        }

        // If a custom background image was uploaded in settings, use it
        if (bgSetting && bgSetting.value) {
          loadedConfig.backgroundUrl = bgSetting.value;
        }

        setConfig(loadedConfig);
      }
    } catch (err) {
      console.warn('Could not load settings from server, using local defaults', err);
    }
  };

  const loadRegistrations = async () => {
    try {
      const res = await fetch('/api/admin/registrations', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setRegistrations(data.data);
        const approved = data.data.find((r) => r.status === 'Approved' && r.photoUrl);
        if (approved) {
          // Pre-select an approved devotee with photo for live mode
          setCurrentDevotee(approved);
        } else if (data.data.length > 0) {
          setCurrentDevotee(data.data[0]);
        }
      }
    } catch (err) {
      console.warn('Could not load registrations for live preview', err);
    }
  };

  // Change handler with dirty state
  const handleConfigChange = (newConfig) => {
    setConfig(newConfig);
    setHasUnsavedChanges(true);
  };

  // Save Layout to Backend Settings
  const handleSaveLayout = async () => {
    if (!token) {
      toast.error('बदल सेव्ह करण्यासाठी कृपया प्रथम Admin Login करा.');
      navigate('/admin/login');
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          key: 'ID_CARD_STUDIO_CONFIG',
          value: JSON.stringify(config)
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('ओळखपत्र रचना यशस्वीरित्या जतन झाली! (Layout Saved)');
        setHasUnsavedChanges(false);
      } else {
        toast.error(data.message || 'रचना जतन करण्यात त्रुटी आली');
      }
    } catch (err) {
      console.error(err);
      toast.error('सर्व्हरशी संपर्क होऊ शकला नाही');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset Layout to Recommended Defaults
  const handleResetDefaults = () => {
    if (window.confirm('तुम्हाला ओळखपत्र रचना मूळ अधिकृत स्थितीत (Default Layout) पूर्ववत करायची आहे का?')) {
      setConfig(DEFAULT_ID_CARD_CONFIG);
      setHasUnsavedChanges(true);
      toast.success('मूळ रचना लागू केली गेली आहे.');
    }
  };

  // Reset a Single Element
  const handleResetElement = (elementId) => {
    if (!DEFAULT_ID_CARD_CONFIG.elements[elementId]) return;
    setConfig({
      ...config,
      elements: {
        ...config.elements,
        [elementId]: { ...DEFAULT_ID_CARD_CONFIG.elements[elementId] }
      }
    });
    setHasUnsavedChanges(true);
    toast.success('घटक मूळ जागेवर पूर्ववत केला गेला.');
  };

  // Upload Custom Background Image
  const handleUploadBackground = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!token) {
      toast.error('बॅकग्राउंड अपलोड करण्यासाठी कृपया प्रथम Admin Login करा.');
      navigate('/admin/login');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const toastId = toast.loading('टेम्पलेट अपलोड होत आहे...');
    try {
      const res = await fetch('/api/admin/upload-background', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });
      const data = await res.json();
      if (data.success && data.url) {
        setConfig((prev) => ({
          ...prev,
          backgroundUrl: data.url
        }));
        setHasUnsavedChanges(true);
        toast.success('नवीन बॅकग्राउंड टेम्पलेट यशस्वीरित्या अपलोड झाले!', { id: toastId });
      } else {
        toast.error('अपलोड अयशस्वी झाले', { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error('अपलोड त्रुटी', { id: toastId });
    }
  };

  // Download High-Res PNG
  const handleDownloadPNG = async () => {
    setIsDownloading(true);
    const toastId = toast.loading('उच्च दर्जाचे PNG तयार होत आहे (2010x2600 px)...');
    try {
      const activeDevotee = isLiveMode ? currentDevotee : SAMPLE_DEVOTEE;
      const success = await downloadIDCardAsPNG(activeDevotee, config, config.backgroundUrl);
      if (success) {
        toast.success('ओळखपत्र डाऊनलोड झाले!', { id: toastId });
      } else {
        toast.error('डाऊनलोड अयशस्वी', { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error('इमेज तयार करताना त्रुटी आली', { id: toastId });
    } finally {
      setIsDownloading(false);
    }
  };

  // Browser Print Single Card
  const handlePrintCard = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      <Toaster position="top-right" />

      {/* ========================================================= */}
      {/* 1. TOP STUDIO HEADER TOOLBAR                              */}
      {/* ========================================================= */}
      <header className="h-14 bg-slate-950 border-b border-slate-800 px-4 flex items-center justify-between shrink-0 z-30 no-print">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/dashboard/idcards')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <ArrowLeft size={15} /> डॅशबोर्ड
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
              <Sparkles size={16} className="text-amber-400" />
              ओळखपत्र स्टुडिओ (ID Card Studio)
            </span>
            <span className="hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-mono">
              {config.canvasWidth || 1007} × {config.canvasHeight || 1538} px
            </span>
            {hasUnsavedChanges && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                बदल सेव्ह झालेले नाहीत *
              </span>
            )}
          </div>
        </div>

        {/* Center: Canvas View Controls */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(1)))}
            title="झूम कमी करा"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <ZoomOut size={15} />
          </button>
          <span className="text-xs font-mono text-slate-300 w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.1).toFixed(1)))}
            title="झूम वाढवा"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <ZoomIn size={15} />
          </button>
          <button
            onClick={() => setZoom(1)}
            title="१००% आकार"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <Maximize size={14} />
          </button>

          <div className="h-3 w-px bg-slate-800 mx-1" />

          {/* Grid Toggle */}
          <button
            onClick={() => setShowGrid(!showGrid)}
            title="ग्रिड लाईन्स"
            className={`p-1 rounded-lg transition-colors cursor-pointer ${
              showGrid ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Grid size={15} />
          </button>

          {/* Snap to Guides */}
          <button
            onClick={() => setSnapToGuides(!snapToGuides)}
            title="मॅग्नेटिक स्नॅप (Magnetic Snap to Center)"
            className={`p-1 rounded-lg transition-colors cursor-pointer ${
              snapToGuides ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Magnet size={15} />
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Reset Defaults */}
          <button
            onClick={handleResetDefaults}
            title="मूळ अधिकृत रचना पूर्ववत करा"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw size={15} />
          </button>

          {/* Batch Print Modal */}
          <button
            onClick={() => setIsBatchModalOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <Layers size={14} /> बॅच प्रिंट
          </button>

          {/* Download PNG */}
          <button
            onClick={handleDownloadPNG}
            disabled={isDownloading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            <span className="hidden sm:inline">PNG डाऊनलोड</span>
          </button>

          {/* Print Single Card */}
          <button
            onClick={handlePrintCard}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Printer size={14} />
            <span className="hidden sm:inline">प्रिंट कार्ड</span>
          </button>

          {/* Save Layout Button */}
          <button
            onClick={handleSaveLayout}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>सेव्ह रचना</span>
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. LIVE DEVOTEE PREVIEW CONTROLS BAR                      */}
      {/* ========================================================= */}
      <div className="no-print">
        <IDCardPreviewBar
          registrations={registrations}
          currentDevotee={currentDevotee}
          onSelectDevotee={(devotee) => setCurrentDevotee(devotee)}
          isLiveMode={isLiveMode}
          onToggleLiveMode={(val) => {
            setIsLiveMode(val);
            if (!val) {
              setCurrentDevotee(SAMPLE_DEVOTEE);
            } else if (registrations.length > 0) {
              setCurrentDevotee(registrations[0]);
            }
          }}
        />
      </div>

      {/* ========================================================= */}
      {/* 3. MAIN WORKSPACE (CANVAS + INSPECTOR)                    */}
      {/* ========================================================= */}
      <div className="flex-1 flex overflow-hidden relative no-print">
        {/* Canvas Scroll Area */}
        <main className="flex-1 overflow-auto bg-slate-950/90 flex flex-col items-center justify-start p-6 md:p-10 relative">
          {/* Subtle Workspace Hint */}
          <div className="mb-4 text-center">
            <span className="text-xs text-slate-400 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-full shadow-2xs">
              💡 फोटो, क्रमांक किंवा नाव ड्रॅग करून हलवा. बारीक हालचालीसाठी Keyboard <strong>Arrow Keys</strong> वापरा.
            </span>
          </div>

          {/* Interactive Canvas */}
          <div className="relative pb-16">
            <IDCardCanvas
              config={config}
              onChangeConfig={handleConfigChange}
              selectedElementId={selectedElementId}
              onSelectElement={(id) => setSelectedElementId(id)}
              devotee={isLiveMode ? currentDevotee : SAMPLE_DEVOTEE}
              zoom={zoom}
              showGrid={showGrid}
              snapToGuides={snapToGuides}
            />
          </div>
        </main>

        {/* Right Properties Inspector */}
        <aside className="shrink-0 h-full">
          <IDCardInspector
            config={config}
            onChangeConfig={handleConfigChange}
            selectedElementId={selectedElementId}
            onSelectElement={(id) => setSelectedElementId(id)}
            onResetElement={handleResetElement}
            onUploadBackground={handleUploadBackground}
          />
        </aside>
      </div>

      {/* ========================================================= */}
      {/* 4. DEDICATED PRINT STYLESHEET AREA (Visible only on print)*/}
      {/* ========================================================= */}
      <div className="hidden print:block fixed inset-0 bg-white p-0 m-0 z-50">
        <style>{`
          @media print {
            body {
              background: white !important;
              color: black !important;
              margin: 0 !important;
              padding: 0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .no-print {
              display: none !important;
            }
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
          }
        `}</style>
        <div className="w-full flex items-center justify-center min-h-screen">
          <div
            className="relative bg-white shadow-none overflow-hidden"
            style={{
              width: '85mm',
              height: '110mm',
              backgroundImage: `url(${config.backgroundUrl || '/id_2026_front.jpg'})`,
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              fontFamily: "'Poppins', 'Noto Sans Devanagari', sans-serif"
            }}
          >
            {/* Render Print Elements cleanly */}
            <IDCardCanvas
              config={config}
              onChangeConfig={() => {}}
              selectedElementId={null}
              onSelectElement={() => {}}
              devotee={isLiveMode ? currentDevotee : SAMPLE_DEVOTEE}
              zoom={1}
              showGrid={false}
              snapToGuides={false}
              isPrintMode={true}
            />
          </div>
        </div>
      </div>

      {/* Batch Print Modal */}
      <IDCardBatchModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        registrations={registrations}
        config={config}
      />
    </div>
  );
}
