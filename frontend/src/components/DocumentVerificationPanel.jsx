import React, { useMemo, useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Button } from './ui/button';
import {
  CheckCircle2,
  XCircle,
  FileWarning,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Copy,
  Send,
  ShieldCheck,
  Image as ImageIcon,
  FileText,
  X,
  Camera,
  Upload,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { compressImageFile } from '../utils/imageCompress';

const parseDyn = (reg) => {
  if (!reg?.dynamicData) return {};
  if (typeof reg.dynamicData === 'string') {
    try { return JSON.parse(reg.dynamicData); } catch { return {}; }
  }
  return reg.dynamicData;
};

const withAuthUrl = (url, token, updatedAt, bustKey) => {
  if (!url) return '';
  const sep = url.includes('?') ? '&' : '?';
  const v = updatedAt ? `&v=${encodeURIComponent(new Date(updatedAt).getTime())}` : '';
  const b = bustKey ? `&t=${encodeURIComponent(bustKey)}` : '';
  return `${url}${sep}session=${encodeURIComponent(token || '')}${v}${b}`;
};

export default function DocumentVerificationPanel({
  registrations = [],
  token,
  onUpdated,
  initialRegistrationId = null,
  onClearInitial
}) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(initialRegistrationId);
  const [submitting, setSubmitting] = useState(false);
  const [lastSentInfo, setLastSentInfo] = useState(null);

  // Direct Admin Document / Photo Upload State
  const aadharFileInputRef = useRef(null);
  const photoFileInputRef = useRef(null);
  const [uploadingAadhar, setUploadingAadhar] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [selectedAadharFile, setSelectedAadharFile] = useState(null);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [cacheBustKey, setCacheBustKey] = useState(Date.now());
  const [localOverrides, setLocalOverrides] = useState({});

  const getDocStatus = (reg) => {
    if (!reg) return 'pending';
    const override = localOverrides[reg.id];
    const dv = override?.docVerification || parseDyn(reg)?.docVerification;
    if (dv?.status === 'verified') return 'verified';
    if (dv?.status === 'reuploaded') return 'reuploaded';
    if (dv?.status === 'rejected') return 'rejected';
    if (dv?.status === 'pending' || dv?.status === 'review') return 'pending';
    if (!reg.idProofUrl || !reg.photoUrl) return 'missing';
    return 'pending';
  };

  useEffect(() => {
    if (initialRegistrationId) {
      setActiveId(initialRegistrationId);
      setLastSentInfo(null);
      if (onClearInitial) onClearInitial();
    }
  }, [initialRegistrationId, onClearInitial]);

  const devoteeRegs = useMemo(() => {
    return registrations
      .filter((r) => Number(r.formNumber) !== 0 && r.fullName !== 'Volunteer Reserved')
      .sort((a, b) => Number(a.formNumber || 0) - Number(b.formNumber || 0));
  }, [registrations]);

  const counts = useMemo(() => {
    const c = { ALL: devoteeRegs.length, pending: 0, reuploaded: 0, missing: 0, rejected: 0, verified: 0 };
    devoteeRegs.forEach((r) => {
      const s = getDocStatus(r);
      if (c[s] !== undefined) c[s]++;
    });
    return c;
  }, [devoteeRegs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devoteeRegs.filter((r) => {
      const st = getDocStatus(r);
      if (filter !== 'ALL' && st !== filter) return false;
      if (!q) return true;
      return (
        String(r.formNumber || '').includes(q) ||
        String(r.fullName || '').toLowerCase().includes(q) ||
        String(r.marathiName || '').toLowerCase().includes(q)
      );
    });
  }, [devoteeRegs, filter, search]);

  const activeIndex = useMemo(
    () => filtered.findIndex((r) => Number(r.id) === Number(activeId)),
    [filtered, activeId]
  );

  const activeReg = useMemo(() => {
    if (!activeId) return null;
    return devoteeRegs.find((r) => Number(r.id) === Number(activeId)) || null;
  }, [devoteeRegs, activeId]);

  useEffect(() => {
    if (!activeReg) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        setLastSentInfo(null);
      } else if (e.key === 'ArrowRight' && activeIndex >= 0 && activeIndex < filtered.length - 1) {
        setActiveId(filtered[activeIndex + 1].id);
        setLastSentInfo(null);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        setActiveId(filtered[activeIndex - 1].id);
        setLastSentInfo(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeReg, activeIndex, filtered]);

  // Clear selected files when active registration changes
  useEffect(() => {
    setSelectedAadharFile(null);
    setSelectedPhotoFile(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
  }, [activeId]);

  const handleAadharSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedAadharFile(file);
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
  };

  const handleCancelAadhar = () => {
    setSelectedAadharFile(null);
    if (aadharFileInputRef.current) aadharFileInputRef.current.value = '';
  };

  const handleCancelPhoto = () => {
    setSelectedPhotoFile(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    if (photoFileInputRef.current) photoFileInputRef.current.value = '';
  };

  const handleDirectUpload = async (docType) => {
    if (!activeReg) return;
    const file = docType === 'photo' ? selectedPhotoFile : selectedAadharFile;
    if (!file) {
      toast.error('कृपया प्रथम फाइल निवडा (Please select a file)');
      return;
    }

    if (docType === 'photo') setUploadingPhoto(true);
    else setUploadingAadhar(true);

    try {
      let processedFile = file;
      if (docType === 'photo') {
        processedFile = await compressImageFile(file, { maxDimension: 1000, quality: 0.85 });
      } else if (file.type?.startsWith('image/')) {
        processedFile = await compressImageFile(file, { maxDimension: 1400, quality: 0.85 });
      }

      const fd = new FormData();
      if (docType === 'photo') {
        fd.append('photoUrl', processedFile);
      } else {
        fd.append('idProofUrl', processedFile);
      }

      const res = await fetch(`/api/admin/registrations/${activeReg.id}/upload-documents`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || 'कागदपत्र / फोटो यशस्वीरित्या अपडेट केले!');
        
        if (docType === 'photo' && data.data?.photoUrl) {
          activeReg.photoUrl = data.data.photoUrl;
          setSelectedPhotoFile(null);
          if (photoPreview) URL.revokeObjectURL(photoPreview);
          setPhotoPreview(null);
          if (photoFileInputRef.current) photoFileInputRef.current.value = '';
        }
        if (docType === 'aadhar' && data.data?.idProofUrl) {
          activeReg.idProofUrl = data.data.idProofUrl;
          setSelectedAadharFile(null);
          if (aadharFileInputRef.current) aadharFileInputRef.current.value = '';
        }
        if (data.data?.dynamicData) {
          activeReg.dynamicData = data.data.dynamicData;
        }
        setCacheBustKey(Date.now());
        setLocalOverrides((prev) => ({
          ...prev,
          [activeReg.id]: {
            ...parseDyn(activeReg),
            docVerification: {
              status: 'verified',
              verifiedAt: new Date().toISOString(),
              verifiedBy: 'Admin'
            }
          }
        }));

        if (onUpdated) await onUpdated();
      } else {
        toast.error(data.message || 'अपलोड अयशस्वी (Upload failed)');
      }
    } catch (err) {
      console.error('Direct upload error:', err);
      toast.error('सर्व्हर एरर: कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setUploadingPhoto(false);
      setUploadingAadhar(false);
    }
  };

  const handleRejectAndSend = async (reg, docType) => {
    if (!reg) return;
    setSubmitting(true);
    setLastSentInfo(null);
    try {
      const res = await fetch(`/api/admin/registrations/${reg.id}/request-reupload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ docType })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'मराठी व्हॉट्सॲप संदेश पाठवला!');
        setLastSentInfo({
          regId: reg.id,
          docType,
          reuploadUrl: data.reuploadUrl,
          channel: data.whatsappResult?.channel || 'whatsapp'
        });
        setLocalOverrides((prev) => ({
          ...prev,
          [reg.id]: {
            ...parseDyn(reg),
            docVerification: {
              status: 'rejected',
              docType,
              requestedAt: new Date().toISOString()
            }
          }
        }));
        if (onUpdated) await onUpdated();
      } else {
        toast.error(data.message || 'Failed to send re-upload request');
      }
    } catch {
      toast.error('Network error while sending WhatsApp request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (reg) => {
    if (!reg) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/registrations/${reg.id}/verify-documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Form #${reg.formNumber} कागदपत्रे पडताळली (Verified)!`);

        // Immediately update local status override to 'verified'
        setLocalOverrides((prev) => ({
          ...prev,
          [reg.id]: {
            ...parseDyn(reg),
            docVerification: {
              status: 'verified',
              verifiedAt: new Date().toISOString(),
              verifiedBy: 'Admin'
            }
          }
        }));

        if (onUpdated) await onUpdated();
      } else {
        toast.error(data.message || 'Failed to verify documents');
      }
    } catch {
      toast.error('Network error verifying documents');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'verified':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">✓ Verified</span>;
      case 'reuploaded':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-300 animate-pulse">↑ Re-uploaded</span>;
      case 'rejected':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">✗ Re-upload Requested</span>;
      case 'missing':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">⚠ Missing Doc</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Pending Review</span>;
    }
  };

  const isPdf = (url) => String(url || '').toLowerCase().endsWith('.pdf');

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Document Verification (कागदपत्र पडताळणी)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any devotee card to inspect Aadhaar &amp; Photo in a clean popup (ID + Name only) and reject/request re-upload via Marathi WhatsApp.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Form # or Name..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'ALL', label: `All (${counts.ALL})` },
            { key: 'pending', label: `Pending Review (${counts.pending})` },
            { key: 'reuploaded', label: `Re-uploaded (${counts.reuploaded})` },
            { key: 'missing', label: `Missing Docs (${counts.missing})` },
            { key: 'rejected', label: `Re-upload Sent (${counts.rejected})` },
            { key: 'verified', label: `Verified (${counts.verified})` }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                filter === tab.key
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Document Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          No registrations match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((reg) => {
            const st = getDocStatus(reg);
            const aadharSrc = withAuthUrl(reg.idProofUrl, token, reg.updatedAt);
            const photoSrc = withAuthUrl(reg.photoUrl, token, reg.updatedAt);

            return (
              <div
                key={reg.id}
                onClick={() => {
                  setActiveId(reg.id);
                  setLastSentInfo(null);
                }}
                className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all p-3.5 cursor-pointer flex flex-col justify-between gap-3"
              >
                {/* ID + Name + Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm px-2 py-0.5 rounded-lg bg-red-50 text-red-700 border border-red-200">
                        #{reg.formNumber}
                      </span>
                      {renderStatusBadge(st)}
                    </div>
                    <div className="font-bold text-slate-900 text-sm mt-1.5 truncate" title={reg.fullName}>
                      {reg.fullName}
                    </div>
                    {reg.marathiName && (
                      <div className="text-xs text-slate-500 truncate">{reg.marathiName}</div>
                    )}
                  </div>
                </div>

                {/* Side-by-side Document Thumbnails */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden aspect-[4/3] flex flex-col items-center justify-center relative">
                    {reg.idProofUrl ? (
                      isPdf(reg.idProofUrl) ? (
                        <div className="flex flex-col items-center text-indigo-700 p-2 text-center">
                          <FileText className="w-7 h-7 mb-1" />
                          <span className="text-[10px] font-bold">Aadhaar PDF</span>
                        </div>
                      ) : (
                        <img
                          src={aadharSrc}
                          alt={`Aadhaar #${reg.formNumber}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <div className="flex flex-col items-center text-rose-600 p-2 text-center">
                        <FileWarning className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">No Aadhaar</span>
                      </div>
                    )}
                    <span className="absolute bottom-1 left-1 bg-slate-900/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      Aadhaar
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden aspect-[4/3] flex flex-col items-center justify-center relative">
                    {reg.photoUrl ? (
                      <img
                        src={photoSrc}
                        alt={`Photo #${reg.formNumber}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-rose-600 p-2 text-center">
                        <ImageIcon className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">No Photo</span>
                      </div>
                    )}
                    <span className="absolute bottom-1 left-1 bg-slate-900/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      Photo
                    </span>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-8 text-xs font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  Inspect &amp; Verify / Reject
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Focused Verification Popup — Shows ONLY Form ID & Name + Documents + Approve/Reject Actions */}
      {activeReg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 md:p-6"
          onClick={() => {
            setActiveId(null);
            setLastSentInfo(null);
          }}
        >
          <div
            className="bg-white w-full max-w-5xl max-h-[92vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Minimal Header: ONLY Form ID and Name */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono font-black text-lg md:text-xl bg-red-600 text-white px-3 py-1 rounded-xl shrink-0">
                  #{activeReg.formNumber}
                </span>
                <div className="min-w-0">
                  <div className="text-base md:text-lg font-extrabold truncate">
                    {activeReg.fullName}
                  </div>
                  {activeReg.marathiName && (
                    <div className="text-xs md:text-sm text-amber-200 font-semibold truncate">
                      {activeReg.marathiName}
                    </div>
                  )}
                </div>
                <div className="shrink-0 ml-1">
                  {renderStatusBadge(getDocStatus(activeReg))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeIndex >= 0 && (
                  <div className="hidden sm:flex items-center gap-1 mr-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={activeIndex <= 0}
                      onClick={() => {
                        setActiveId(filtered[activeIndex - 1].id);
                        setLastSentInfo(null);
                      }}
                      className="text-slate-200 hover:bg-slate-800 hover:text-white h-8 px-2 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </Button>
                    <span className="text-xs text-slate-400 font-mono px-1">
                      {activeIndex + 1}/{filtered.length}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={activeIndex >= filtered.length - 1}
                      onClick={() => {
                        setActiveId(filtered[activeIndex + 1].id);
                        setLastSentInfo(null);
                      }}
                      className="text-slate-200 hover:bg-slate-800 hover:text-white h-8 px-2 cursor-pointer"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(null);
                    setLastSentInfo(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Hidden File Inputs for Direct Admin Document / Photo Upload */}
            <input
              ref={aadharFileInputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleAadharSelect}
            />
            <input
              ref={photoFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoSelect}
            />

            {/* Document Previews Body */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                {/* Aadhaar Card (Primary Large View - 3 cols) */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-red-600" />
                      <span>आधार कार्ड (Aadhaar Document)</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {activeReg.idProofUrl && (
                        <a
                          href={withAuthUrl(activeReg.idProofUrl, token, activeReg.updatedAt, cacheBustKey)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
                        >
                          Full Size <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={uploadingAadhar}
                        onClick={() => aadharFileInputRef.current?.click()}
                        className="text-xs font-bold text-red-700 bg-red-50/70 border-red-200 hover:bg-red-100 h-7 px-2.5 cursor-pointer"
                        title="Upload / Replace Aadhaar directly from Admin"
                      >
                        <Upload className="w-3.5 h-3.5 mr-1" /> आधार बदला (Change)
                      </Button>
                    </div>
                  </div>

                  {/* Active Aadhaar Selection Confirmation Banner */}
                  {selectedAadharFile && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold text-red-950 block truncate">
                          नवीन आधार निवडले: {selectedAadharFile.name}
                        </span>
                        <span className="text-red-700 text-[11px]">
                          ({(selectedAadharFile.size / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelAadhar}
                          disabled={uploadingAadhar}
                          className="h-8 px-2 text-slate-500 hover:bg-red-100 text-xs cursor-pointer"
                        >
                          रद्द करा
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={uploadingAadhar}
                          onClick={() => handleDirectUpload('aadhar')}
                          className="h-8 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                        >
                          {uploadingAadhar ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> सेव्ह होत आहे...
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5 mr-1" /> सेव्ह करा (Save)
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 min-h-[280px] md:min-h-[380px] rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden">
                    {activeReg.idProofUrl ? (
                      isPdf(activeReg.idProofUrl) ? (
                        <iframe
                          title={`Aadhaar PDF #${activeReg.formNumber}`}
                          src={withAuthUrl(activeReg.idProofUrl, token, activeReg.updatedAt, cacheBustKey)}
                          className="w-full h-[380px] border-0"
                        />
                      ) : (
                        <img
                          src={withAuthUrl(activeReg.idProofUrl, token, activeReg.updatedAt, cacheBustKey)}
                          alt={`Aadhaar #${activeReg.formNumber}`}
                          className="max-w-full max-h-[420px] object-contain"
                        />
                      )
                    ) : (
                      <div className="text-center p-6 text-rose-600 space-y-3">
                        <FileWarning className="w-12 h-12 mx-auto" />
                        <div className="font-bold text-sm">Aadhaar Card Not Uploaded</div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => aadharFileInputRef.current?.click()}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs h-9 px-4 cursor-pointer"
                        >
                          <Upload className="w-4 h-4 mr-1.5" /> आधार फाइल निवडा (Upload Aadhaar)
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Passport Photo (2 cols) */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-indigo-600" />
                      <span>पासपोर्ट फोटो (Photo)</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {activeReg.photoUrl && (
                        <a
                          href={withAuthUrl(activeReg.photoUrl, token, activeReg.updatedAt, cacheBustKey)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
                        >
                          Full Size <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={uploadingPhoto}
                        onClick={() => photoFileInputRef.current?.click()}
                        className="text-xs font-bold text-indigo-700 bg-indigo-50/70 border-indigo-200 hover:bg-indigo-100 h-7 px-2.5 cursor-pointer"
                        title="Upload / Replace Photo directly from Admin"
                      >
                        <Camera className="w-3.5 h-3.5 mr-1" /> फोटो बदला (Change)
                      </Button>
                    </div>
                  </div>

                  {/* Active Photo Selection Confirmation Banner */}
                  {selectedPhotoFile && (
                    <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold text-indigo-950 block truncate">
                          नवीन फोटो निवडला: {selectedPhotoFile.name}
                        </span>
                        <span className="text-indigo-700 text-[11px]">
                          ({(selectedPhotoFile.size / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelPhoto}
                          disabled={uploadingPhoto}
                          className="h-8 px-2 text-slate-500 hover:bg-indigo-100 text-xs cursor-pointer"
                        >
                          रद्द करा
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={uploadingPhoto}
                          onClick={() => handleDirectUpload('photo')}
                          className="h-8 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                        >
                          {uploadingPhoto ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> सेव्ह होत आहे...
                            </>
                          ) : (
                            <>
                              <Camera className="w-3.5 h-3.5 mr-1" /> सेव्ह करा (Save)
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 min-h-[260px] md:min-h-[380px] rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden">
                    {photoPreview ? (
                      <div className="flex flex-col items-center justify-center p-2">
                        <img
                          src={photoPreview}
                          alt="New preview"
                          className="max-w-full max-h-[380px] object-contain rounded-lg border border-indigo-300"
                        />
                        <span className="text-[11px] font-bold text-indigo-700 mt-1">नवीन निवडलेला फोटो प्रिव्ह्यू</span>
                      </div>
                    ) : activeReg.photoUrl ? (
                      <img
                        src={withAuthUrl(activeReg.photoUrl, token, activeReg.updatedAt, cacheBustKey)}
                        alt={`Photo #${activeReg.formNumber}`}
                        className="max-w-full max-h-[420px] object-contain"
                      />
                    ) : (
                      <div className="text-center p-6 text-rose-600 space-y-3">
                        <ImageIcon className="w-12 h-12 mx-auto" />
                        <div className="font-bold text-sm">Passport Photo Not Uploaded</div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => photoFileInputRef.current?.click()}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4 cursor-pointer"
                        >
                          <Camera className="w-4 h-4 mr-1.5" /> फोटो निवडा (Upload Photo)
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Confirmation Bar after Sending Marathi WhatsApp */}
              {lastSentInfo && Number(lastSentInfo.regId) === Number(activeReg.id) && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-900">
                  <div className="font-bold flex items-center gap-2">
                    <Send className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>मराठी व्हॉट्सॲप संदेश पाठवला गेला! (Re-upload link sent via WhatsApp)</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(lastSentInfo.reuploadUrl);
                      toast.success('Re-upload link copied!');
                    }}
                    className="h-8 text-xs font-bold border-emerald-400 text-emerald-800 hover:bg-emerald-100 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Upload Link
                  </Button>
                </div>
              )}
            </div>

            {/* Footer Action Buttons: Approve or Reject & Send Marathi WhatsApp + Direct Admin Upload */}
            <div className="px-4 md:px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2">
                {renderStatusBadge(getDocStatus(activeReg))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Direct Admin Upload Triggers */}
                <div className="flex items-center gap-1.5 sm:border-r sm:border-slate-200 sm:pr-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => photoFileInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-bold h-10 px-3 cursor-pointer"
                    title="Upload or change photo directly from admin end"
                  >
                    <Camera className="w-4 h-4 mr-1 text-indigo-600" />
                    थेट फोटो बदला
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => aadharFileInputRef.current?.click()}
                    disabled={uploadingAadhar}
                    className="border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold h-10 px-3 cursor-pointer"
                    title="Upload or change Aadhaar directly from admin end"
                  >
                    <Upload className="w-4 h-4 mr-1 text-red-600" />
                    थेट आधार बदला
                  </Button>
                </div>

                {/* Rejection / Request Re-upload Buttons */}
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleRejectAndSend(activeReg, 'aadhar')}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs md:text-sm font-bold h-10 px-3.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4 mr-1.5" />
                  Reject Aadhaar (WhatsApp)
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handleRejectAndSend(activeReg, 'photo')}
                  className="border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-bold h-10 px-3 cursor-pointer"
                >
                  Request Photo (WhatsApp)
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handleRejectAndSend(activeReg, 'both')}
                  className="border-orange-300 text-orange-800 hover:bg-orange-50 text-xs font-bold h-10 px-3 cursor-pointer"
                >
                  Request Both
                </Button>

                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerify(activeReg)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-bold h-10 px-4 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Approve Docs
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
