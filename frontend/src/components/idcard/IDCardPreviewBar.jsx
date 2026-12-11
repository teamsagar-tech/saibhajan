import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, UserCheck, Search, Users, Sparkles, FileText } from 'lucide-react';
import { SAMPLE_DEVOTEE, getAuthMediaUrl } from './idCardDefaultConfig';

export default function IDCardPreviewBar({
  registrations = [],
  currentDevotee,
  onSelectDevotee,
  isLiveMode,
  onToggleLiveMode
}) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter approved registrations
  const approvedList = registrations.filter(
    (r) => r.status === 'Approved' || r.paymentStatus === 'Completed'
  );

  const displayList = approvedList.length > 0 ? approvedList : registrations;

  const filteredList = displayList.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (r.fullName && r.fullName.toLowerCase().includes(q)) ||
      (r.marathiName && r.marathiName.toLowerCase().includes(q)) ||
      (r.formNumber && String(r.formNumber).includes(q)) ||
      (r.mobileNumber && r.mobileNumber.includes(q))
    );
  });

  const currentIndex = isLiveMode
    ? filteredList.findIndex((r) => r.id === currentDevotee?.id)
    : -1;

  const handlePrev = () => {
    if (!isLiveMode || filteredList.length === 0) return;
    const nextIdx = currentIndex <= 0 ? filteredList.length - 1 : currentIndex - 1;
    onSelectDevotee(filteredList[nextIdx]);
  };

  const handleNext = () => {
    if (!isLiveMode || filteredList.length === 0) return;
    const nextIdx = currentIndex >= filteredList.length - 1 ? 0 : currentIndex + 1;
    onSelectDevotee(filteredList[nextIdx]);
  };

  return (
    <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
      {/* Left: Mode Switcher */}
      <div className="flex items-center gap-2">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => onToggleLiveMode(false)}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              !isLiveMode
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles size={14} className="text-amber-500" /> नमुना डेटा (Sample)
          </button>
          <button
            onClick={() => onToggleLiveMode(true)}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isLiveMode
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users size={14} className="text-indigo-600" /> थेट पदयात्री (Live {displayList.length})
          </button>
        </div>
      </div>

      {/* Middle: Active Devotee Details */}
      <div className="flex items-center gap-3">
        {isLiveMode ? (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            {/* Devotee Avatar or Initial */}
            <div className="w-8 h-8 rounded-full overflow-hidden bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0">
              {currentDevotee?.photoUrl ? (
                <img
                  src={getAuthMediaUrl(currentDevotee.photoUrl)}
                  alt={currentDevotee.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-indigo-700">
                  {currentDevotee?.fullName ? currentDevotee.fullName[0].toUpperCase() : 'P'}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800 truncate max-w-[160px] md:max-w-[220px]">
                  {currentDevotee?.marathiName || currentDevotee?.fullName || 'निवडलेला पदयात्री'}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-700 font-mono">
                  {currentDevotee?.formNumber === 0 ? 'ॐ' : `#${currentDevotee?.formNumber || 'N/A'}`}
                </span>
              </div>
              <div className="text-[10px] text-slate-500 flex items-center gap-2">
                <span>{currentDevotee?.mobileNumber || 'मोबाईल नाही'}</span>
                {currentDevotee?.bloodGroup && (
                  <span className="text-rose-600 font-semibold">• {currentDevotee.bloodGroup}</span>
                )}
                {currentDevotee?.photoUrl ? (
                  <span className="text-emerald-600 flex items-center gap-0.5">
                    <UserCheck size={11} /> फोटो OK
                  </span>
                ) : (
                  <span className="text-amber-600">फोटो नाही</span>
                )}
              </div>
            </div>

            {/* View Official 2026 PDF Link */}
            <a
              href={
                isLiveMode && currentDevotee?.formNumber
                  ? getAuthMediaUrl(`/uploads/ID_Card_${currentDevotee.formNumber}.pdf`)
                  : (currentDevotee?.otherUrl ? getAuthMediaUrl(currentDevotee.otherUrl) : '#')
              }
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-300 transition-colors shadow-2xs"
              title="अधिकृत 2026 ID कार्ड PDF थेट उघडा"
            >
              <FileText size={12} className="text-amber-700" />
              <span>अधिकृत 2026 PDF</span>
            </a>
          </div>
        ) : (
          <div className="text-xs text-slate-600 flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
            <Sparkles size={14} className="text-amber-600" />
            <span>
              नमुना प्रिव्ह्यू: <strong>{SAMPLE_DEVOTEE.marathiName}</strong> (क्र. #{SAMPLE_DEVOTEE.formNumber})
            </span>
          </div>
        )}
      </div>

      {/* Right: Search & Pagination (When Live Mode is active) */}
      {isLiveMode && (
        <div className="flex items-center gap-2">
          {/* Quick Search Input */}
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="नाव किंवा फॉर्म क्र..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg w-36 sm:w-48 focus:bg-white focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              disabled={filteredList.length <= 1}
              title="मागील पदयात्री"
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer shadow-2xs"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs text-slate-500 font-mono px-1">
              {currentIndex >= 0 ? currentIndex + 1 : 1}/{Math.max(1, filteredList.length)}
            </span>
            <button
              onClick={handleNext}
              disabled={filteredList.length <= 1}
              title="पुढील पदयात्री"
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer shadow-2xs"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
