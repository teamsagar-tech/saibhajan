import React, { useState } from 'react';
import { X, Printer, Download, CheckSquare, Square, Users, Loader2 } from 'lucide-react';
import { downloadIDCardAsPNG } from './IDCardExporter';

export default function IDCardBatchModal({
  isOpen,
  onClose,
  registrations = [],
  config
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [layoutMode, setLayoutMode] = useState('4-per-page'); // '1-per-page' | '4-per-page' | '8-per-page'
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  // Filter approved or completed payment registrations
  const approvedList = registrations.filter(
    (r) => r.status === 'Approved' || r.paymentStatus === 'Completed'
  );

  const filtered = approvedList.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (r.fullName && r.fullName.toLowerCase().includes(q)) ||
      (r.marathiName && r.marathiName.toLowerCase().includes(q)) ||
      (r.formNumber && String(r.formNumber).includes(q))
    );
  });

  const handleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((r) => r.id));
    }
  };

  const toggleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Browser print with CSS print stylesheet
  const handlePrint = () => {
    window.print();
  };

  // Batch download PNGs sequentially
  const handleBatchDownload = async () => {
    const toDownload = approvedList.filter((r) => selectedIds.includes(r.id));
    if (toDownload.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    for (let i = 0; i < toDownload.length; i++) {
      const devotee = toDownload[i];
      await downloadIDCardAsPNG(devotee, config, config.backgroundUrl);
      setExportProgress(Math.round(((i + 1) / toDownload.length) * 100));
      // Small delay between downloads so browser doesn't block them
      await new Promise((r) => setTimeout(r, 400));
    }

    setIsExporting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 md:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Printer size={20} />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-slate-800">
                एकत्रित ओळखपत्र प्रिंट व डाऊनलोड (Batch ID Cards)
              </h2>
              <p className="text-xs text-slate-500">
                मंजूर पदयात्रींची ओळखपत्रे निवडा व एकाच वेळी प्रिंट किंवा डाऊनलोड करा.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Controls Bar */}
        <div className="p-4 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Layout Mode Picker */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">प्रिंट लेआउट:</span>
            <select
              value={layoutMode}
              onChange={(e) => setLayoutMode(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:ring-1 focus:ring-indigo-500"
            >
              <option value="4-per-page">४ ओळखपत्रे प्रति A4 पान (4 Cards / A4 Page)</option>
              <option value="1-per-page">१ ओळखपत्र प्रति पान (1 Card Badge)</option>
              <option value="8-per-page">८ लहान बॅजेस प्रति A4 पान (8 Badges / Page)</option>
            </select>
          </div>

          {/* Quick Select & Search */}
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="नाव किंवा फॉर्म नंबर शोधा..."
              className="px-3 py-1.5 border border-slate-200 rounded-lg w-48 bg-slate-50 focus:bg-white"
            />
            <button
              onClick={handleSelectAll}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {selectedIds.length === filtered.length && filtered.length > 0 ? (
                <>
                  <CheckSquare size={14} className="text-indigo-600" /> सर्व रद्द करा
                </>
              ) : (
                <>
                  <Square size={14} /> सर्व निवडा ({filtered.length})
                </>
              )}
            </button>
          </div>
        </div>

        {/* Devotees List / Table */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Users size={36} className="mx-auto text-slate-300 mb-2" />
              <p>कोणतेही मंजूर पदयात्री आढळले नाहीत.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {filtered.map((devotee) => {
                const isSelected = selectedIds.includes(devotee.id);
                return (
                  <div
                    key={devotee.id}
                    onClick={() => toggleSelectOne(devotee.id)}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-400'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0">
                        {isSelected ? (
                          <CheckSquare size={18} className="text-indigo-600" />
                        ) : (
                          <Square size={18} className="text-slate-400" />
                        )}
                      </div>

                      {/* Photo Thumbnail */}
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        {devotee.photoUrl ? (
                          <img
                            src={devotee.photoUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-400">
                            N/A
                          </span>
                        )}
                      </div>

                      {/* Details */}
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 truncate">
                          {devotee.marathiName || devotee.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {devotee.formNumber === 0 ? 'ॐ' : `#${devotee.formNumber || 'N/A'}`} • {devotee.bloodGroup || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer with Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600">
            निवडलेले: <strong className="text-indigo-600 font-mono text-sm">{selectedIds.length}</strong> / {filtered.length} पदयात्री
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              बंद करा (Cancel)
            </button>

            <button
              onClick={handleBatchDownload}
              disabled={selectedIds.length === 0 || isExporting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> डाऊनलोड होत आहे ({exportProgress}%)
                </>
              ) : (
                <>
                  <Download size={14} /> PNG डाऊनलोड करा ({selectedIds.length})
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              disabled={selectedIds.length === 0}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Printer size={15} /> थेट प्रिंट करा (Print Cards)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
