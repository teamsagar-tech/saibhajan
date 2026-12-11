import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  X,
  ArrowRight,
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  ShieldAlert,
  Hash
} from 'lucide-react';

export default function ChangeFormNumberModal({
  isOpen,
  onClose,
  initialSourceFormNumber = '',
  token,
  selectedYear = 2026,
  onSuccess
}) {
  const [sourceFormNumber, setSourceFormNumber] = useState(
    initialSourceFormNumber !== undefined && initialSourceFormNumber !== null ? String(initialSourceFormNumber) : ''
  );
  const [targetFormNumber, setTargetFormNumber] = useState('');

  const [loadingSource, setLoadingSource] = useState(false);
  const [sourceData, setSourceData] = useState(null);

  const [loadingTarget, setLoadingTarget] = useState(false);
  const [targetData, setTargetData] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialSourceFormNumber !== undefined && initialSourceFormNumber !== null && initialSourceFormNumber !== '') {
      setSourceFormNumber(String(initialSourceFormNumber));
    }
  }, [initialSourceFormNumber]);

  // Lookup Source Form Number
  useEffect(() => {
    const cleanSource = parseInt(sourceFormNumber, 10);
    if (isNaN(cleanSource) || cleanSource < 0) {
      setSourceData(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingSource(true);
      try {
        const res = await fetch(
          `/api/admin/registrations/lookup-form-number?formNumber=${cleanSource}&year=${selectedYear}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (data.success) {
          setSourceData(data);
        } else {
          setSourceData(null);
        }
      } catch (err) {
        console.error('Source lookup error:', err);
        setSourceData(null);
      } finally {
        setLoadingSource(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [sourceFormNumber, selectedYear, token]);

  // Lookup Target Form Number
  useEffect(() => {
    const cleanTarget = parseInt(targetFormNumber, 10);
    if (isNaN(cleanTarget) || cleanTarget < 0) {
      setTargetData(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingTarget(true);
      try {
        const res = await fetch(
          `/api/admin/registrations/lookup-form-number?formNumber=${cleanTarget}&year=${selectedYear}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (data.success) {
          setTargetData(data);
        } else {
          setTargetData(null);
        }
      } catch (err) {
        console.error('Target lookup error:', err);
        setTargetData(null);
      } finally {
        setLoadingTarget(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [targetFormNumber, selectedYear, token]);

  if (!isOpen) return null;

  const cleanSource = parseInt(sourceFormNumber, 10);
  const cleanTarget = parseInt(targetFormNumber, 10);

  const isSameNumber = !isNaN(cleanSource) && !isNaN(cleanTarget) && cleanSource === cleanTarget;
  const isSourceValid = sourceData && sourceData.isRegistered && sourceData.registration;
  const isTargetFilled = targetData && targetData.isRegistered && targetData.registration;
  const isTargetVacant = targetData && !targetData.isRegistered;

  const canSubmit = isSourceValid && !isSameNumber && !isNaN(cleanTarget) && cleanTarget >= 0 && !submitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/registrations/change-form-number', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          sourceFormNumber: cleanSource,
          targetFormNumber: cleanTarget,
          year: selectedYear
        })
      });

      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(result.message || 'फॉर्म क्रमांक यशस्वीरित्या अपडेट केला!');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || 'फॉर्म क्रमांक बदलताना त्रुटी आली.');
      }
    } catch (err) {
      console.error('Change form number error:', err);
      toast.error('सर्व्हर एरर: कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">फॉर्म नंबर बदला किंवा अदलाबदल करा</h3>
              <p className="text-xs text-slate-500">Change or Swap Devotee ID / Form Number</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* SOURCE FORM NUMBER */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-slate-500" />
              सध्याचा फॉर्म क्रमांक (Current Form No) <span className="text-rose-500">*</span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                min="0"
                placeholder="उदा. 1"
                value={sourceFormNumber}
                onChange={(e) => setSourceFormNumber(e.target.value)}
                className="h-11 rounded-xl text-sm font-semibold pl-9 pr-10 border-slate-200"
              />
              <span className="absolute left-3 top-3 text-slate-400 font-bold text-sm">#</span>
              {loadingSource && (
                <Loader2 className="w-4 h-4 text-amber-600 animate-spin absolute right-3 top-3.5" />
              )}
            </div>

            {/* Source Devotee Card */}
            {sourceFormNumber !== '' && (
              <div className="mt-2">
                {loadingSource ? (
                  <div className="text-xs text-slate-400 py-1 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> शोधत आहे...
                  </div>
                ) : sourceData?.isRegistered ? (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {sourceData.registration.photoUrl ? (
                        <img
                          src={sourceData.registration.photoUrl}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover border border-emerald-300"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center text-xs font-bold">
                          {sourceData.registration.fullName?.charAt(0) || 'P'}
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                          <span>{sourceData.registration.fullName}</span>
                          {sourceData.registration.marathiName && (
                            <span className="text-[11px] font-normal text-emerald-800">
                              ({sourceData.registration.marathiName})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-emerald-700">
                          मो.: {sourceData.registration.mobileNumber || 'N/A'} • पेमेंट:{' '}
                          <span className="font-semibold">{sourceData.registration.paymentStatus}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">
                      #{sourceData.registration.formNumber}
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    फॉर्म क्र. #{sourceFormNumber} ची नोंदणी झालेली नाही.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* TARGET FORM NUMBER */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-slate-500" />
              नवीन / इच्छित फॉर्म क्रमांक (Target Form No) <span className="text-rose-500">*</span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                min="0"
                placeholder="उदा. 10"
                value={targetFormNumber}
                onChange={(e) => setTargetFormNumber(e.target.value)}
                className="h-11 rounded-xl text-sm font-semibold pl-9 pr-10 border-slate-200"
              />
              <span className="absolute left-3 top-3 text-slate-400 font-bold text-sm">#</span>
              {loadingTarget && (
                <Loader2 className="w-4 h-4 text-amber-600 animate-spin absolute right-3 top-3.5" />
              )}
            </div>

            {/* Validation / Mode Preview Card */}
            {isSameNumber && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                सध्याचा आणि नवीन फॉर्म क्रमांक एकच असू शकत नाही.
              </div>
            )}

            {!isSameNumber && targetFormNumber !== '' && (
              <div className="mt-2">
                {loadingTarget ? (
                  <div className="text-xs text-slate-400 py-1 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> तपासत आहे...
                  </div>
                ) : isTargetVacant ? (
                  // SHIFT MODE PREVIEW
                  <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-sky-800 bg-sky-200/80 px-2 py-0.5 rounded-full">
                        <ArrowRight className="w-3 h-3" /> Shift Mode (स्थानांतरण)
                      </span>
                      <span className="text-xs font-bold text-sky-900">फॉर्म #{cleanTarget} रिक्त आहे</span>
                    </div>
                    <p className="text-xs text-sky-900 leading-relaxed">
                      फॉर्म क्र. <strong>#{cleanTarget}</strong> वर सध्या कोणाचीही नोंदणी नाही. कन्फर्म केल्यास{' '}
                      <strong>{sourceData?.registration?.fullName || 'devotee'}</strong> यांचा फॉर्म क्रमांक{' '}
                      <strong>#{cleanSource}</strong> वरून <strong>#{cleanTarget}</strong> वर शिफ्ट केला जाईल.
                    </p>
                  </div>
                ) : isTargetFilled ? (
                  // SWAP MODE PREVIEW
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-purple-800 bg-purple-200 px-2 py-0.5 rounded-full">
                        <ArrowLeftRight className="w-3 h-3" /> Swap Mode (अदलाबदल)
                      </span>
                      <span className="text-xs font-bold text-purple-900">फॉर्म #{cleanTarget} भरलेला आहे</span>
                    </div>
                    <div className="text-xs text-purple-900 leading-relaxed">
                      फॉर्म क्र. <strong>#{cleanTarget}</strong> आधीच{' '}
                      <span className="font-bold underline">{targetData.registration.fullName}</span> (मो.:{' '}
                      {targetData.registration.mobileNumber || 'N/A'}) यांच्या नावावर नोंदणीकृत आहे.
                    </div>
                    <div className="p-2 bg-white/80 rounded-lg border border-purple-100 text-xs text-purple-950 font-medium space-y-1">
                      <div className="flex items-center justify-between">
                        <span>• {sourceData?.registration?.fullName}:</span>
                        <span className="font-bold text-purple-900">#{cleanSource} ➔ #{cleanTarget}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>• {targetData.registration.fullName}:</span>
                        <span className="font-bold text-purple-900">#{cleanTarget} ➔ #{cleanSource}</span>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-xl px-5 border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              रद्द करा (Cancel)
            </Button>
            <Button
              type="submit"
              disabled={!canSubmit}
              className={`h-10 rounded-xl px-6 font-bold shadow-md transition-all ${
                isTargetFilled
                  ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> अपडेट होत आहे...
                </>
              ) : isTargetFilled ? (
                <>
                  <ArrowLeftRight className="w-4 h-4 mr-2" /> Swap Form Numbers (#{cleanSource} ⇄ #{cleanTarget})
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4 mr-2" /> Shift to Form #{cleanTarget || '...'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
