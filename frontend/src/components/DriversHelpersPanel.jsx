import React, { useState, useEffect, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Truck,
  Upload,
  Download,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Send,
  RefreshCw,
  FileSpreadsheet,
  X,
  IndianRupee,
  Gift,
  Edit,
  Save
} from 'lucide-react';
import { compressImageFile } from '../utils/imageCompress';

export default function DriversHelpersPanel({ token, selectedYear, onRefreshAll }) {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    slotMin: 1801,
    slotMax: 2000,
    totalSlot: 200,
    usedCount: 0,
    availableCount: 200,
    nextAvailableFormNumber: 1801,
    freeCount: 0,
    paidCompletedCount: 0,
    paidPendingCount: 0,
    availableNumbers: []
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'FREE' | 'PAID' | 'MISSING_DOCS'

  // Upload & preview state
  const [defaultFormType, setDefaultFormType] = useState('free'); // 'free' | 'paid'
  const [parsingFile, setParsingFile] = useState(false);
  const [importing, setImporting] = useState(false);
  const [previewData, setPreviewData] = useState(null); // { fileName, totalRows, validCount, invalidCount, rows }
  const fileInputRef = useRef(null);

  // Single manual add state
  const [showAddForm, setShowAddForm] = useState(false);
  const [addingSingle, setAddingSingle] = useState(false);
  const [singleForm, setSingleForm] = useState({
    formNumber: '',
    fullName: '',
    marathiName: '',
    mobileNumber: '',
    aadharNumber: '',
    vehicleNumber: '',
    department: '',
    vehicleModel: '',
    formType: 'free'
  });

  // Action states
  const [updatingId, setUpdatingId] = useState(null);
  const [sendingDocId, setSendingDocId] = useState(null);

  // OTP-Free Admin Edit Modal State
  const [editingRow, setEditingRow] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editPhotoFile, setEditPhotoFile] = useState(null);
  const [editAadharFile, setEditAadharFile] = useState(null);

  const fetchDriversHelpers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/drivers-helpers?year=${selectedYear || 2026}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRows(data.data || []);
        if (data.summary) {
          setSummary(data.summary);
          setSingleForm((prev) => ({
            ...prev,
            formNumber: prev.formNumber || String(data.summary.nextAvailableFormNumber || 1801)
          }));
        }
      } else {
        toast.error(data.message || 'Failed to load Drivers & Helpers');
      }
    } catch (err) {
      toast.error('Server error loading Drivers & Helpers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && selectedYear) {
      fetchDriversHelpers();
    }
  }, [token, selectedYear]);

  const handleDownloadSample = async (format) => {
    try {
      const res = await fetch(`/api/admin/drivers-helpers/sample-template?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'csv' ? 'drivers_helpers_1801_2000_sample.csv' : 'drivers_helpers_1801_2000_sample.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast.success(`Sample ${format.toUpperCase()} downloaded!`);
    } catch {
      toast.error('Could not download sample template');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('year', String(selectedYear || 2026));
      fd.append('defaultFormType', defaultFormType);

      const res = await fetch('/api/admin/drivers-helpers/parse-file', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (data.success) {
        setPreviewData(data);
        toast.success(`Parsed ${data.totalRows} rows (${data.validCount} ready, ${data.invalidCount} skipped/conflicts)`);
      } else {
        toast.error(data.message || 'Could not parse file');
      }
    } catch {
      toast.error('Error uploading file');
    } finally {
      setParsingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePreviewRowChange = (idx, field, value) => {
    setPreviewData((prev) => {
      if (!prev) return prev;
      const nextRows = prev.rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
      return { ...prev, rows: nextRows };
    });
  };

  const handleConfirmImport = async () => {
    if (!previewData) return;
    const validRows = previewData.rows.filter((r) => r.valid);
    if (validRows.length === 0) {
      toast.error('No valid rows available to import.');
      return;
    }
    setImporting(true);
    try {
      const res = await fetch('/api/admin/drivers-helpers/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rows: validRows,
          defaultFormType,
          year: selectedYear || 2026
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || `Imported ${data.insertedCount} entries!`);
        setPreviewData(null);
        await fetchDriversHelpers();
        if (onRefreshAll) onRefreshAll(selectedYear);
      } else {
        toast.error(data.message || 'Import failed');
      }
    } catch {
      toast.error('Server error importing rows');
    } finally {
      setImporting(false);
    }
  };

  const handleSingleAdd = async (e) => {
    e.preventDefault();
    const formNo = singleForm.formNumber ? parseInt(singleForm.formNumber, 10) : null;
    if (formNo !== null && (isNaN(formNo) || formNo < 1801 || formNo > 2000)) {
      toast.error('Form Number must be fixed between 1801 and 2000.');
      return;
    }
    setAddingSingle(true);
    try {
      const res = await fetch('/api/admin/drivers-helpers/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rows: [
            {
              ...singleForm,
              formNumber: formNo
            }
          ],
          defaultFormType: singleForm.formType,
          year: selectedYear || 2026
        })
      });
      const data = await res.json();
      if (data.success && data.insertedCount > 0) {
        toast.success(`Added #${data.inserted[0].formNumber} (${data.inserted[0].fullName})`);
        setShowAddForm(false);
        setSingleForm({
          formNumber: '',
          fullName: '',
          marathiName: '',
          mobileNumber: '',
          aadharNumber: '',
          vehicleNumber: '',
          department: '',
          vehicleModel: '',
          formType: 'free'
        });
        await fetchDriversHelpers();
        if (onRefreshAll) onRefreshAll(selectedYear);
      } else {
        const reason = data.skipped?.[0]?.reason || data.message || 'Could not add entry';
        toast.error(reason);
      }
    } catch {
      toast.error('Server error adding driver/helper');
    } finally {
      setAddingSingle(false);
    }
  };

  const handleToggleFormType = async (row) => {
    const nextType = row.formType === 'free' ? 'paid' : 'free';
    setUpdatingId(row.id);
    try {
      const res = await fetch(`/api/admin/drivers-helpers/${row.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ formType: nextType })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Form #${row.formNumber} switched to ${nextType === 'free' ? 'Free Form' : 'Paid Form'}`);
        await fetchDriversHelpers();
        if (onRefreshAll) onRefreshAll(selectedYear);
      } else {
        toast.error(data.message || 'Failed to update form type');
      }
    } catch {
      toast.error('Server error updating form type');
    } finally {
      setUpdatingId(null);
    }
  };

  const openEditModal = (row) => {
    setEditingRow({
      id: row.id,
      formNumber: row.formNumber || '',
      fullName: row.fullName || '',
      marathiName: row.marathiName || '',
      mobileNumber: row.mobileNumber || '',
      aadharNumber: row.idNumber || '',
      bloodGroup: row.bloodGroup || '',
      vehicleNumber: row.vehicleNumber || '',
      department: row.department || '',
      vehicleModel: row.vehicleModel || '',
      formType: row.formType || 'free'
    });
    setEditPhotoFile(null);
    setEditAadharFile(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRow) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/drivers-helpers/${editingRow.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          formNumber: editingRow.formNumber ? parseInt(editingRow.formNumber, 10) : undefined,
          fullName: editingRow.fullName,
          marathiName: editingRow.marathiName,
          mobileNumber: editingRow.mobileNumber,
          aadharNumber: editingRow.aadharNumber,
          bloodGroup: editingRow.bloodGroup,
          vehicleNumber: editingRow.vehicleNumber,
          department: editingRow.department,
          vehicleModel: editingRow.vehicleModel,
          formType: editingRow.formType
        })
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || 'Failed to update Driver/Helper form');
        setSavingEdit(false);
        return;
      }

      if (editPhotoFile || editAadharFile) {
        const fd = new FormData();
        if (editPhotoFile) {
          const compressedPhoto = await compressImageFile(editPhotoFile, { maxDimension: 1000, quality: 0.85 });
          fd.append('photoUrl', compressedPhoto);
        }
        if (editAadharFile) {
          const compressedId = await compressImageFile(editAadharFile, { maxDimension: 1400, quality: 0.85 });
          fd.append('idProofUrl', compressedId);
        }
        fd.append('resendEmail', 'false');
        const docRes = await fetch(`/api/admin/registrations/${editingRow.id}/upload-documents`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd
        });
        const docData = await docRes.json();
        if (!docRes.ok || !docData.success) {
          toast.error(docData.message || 'Form updated, but document upload failed');
        }
      }

      toast.success(`Form #${editingRow.formNumber} updated successfully (No OTP required)!`);
      setEditingRow(null);
      await fetchDriversHelpers();
      if (onRefreshAll) onRefreshAll(selectedYear);
    } catch (err) {
      toast.error('Server error updating Driver/Helper form');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRequestDocs = async (row) => {
    setSendingDocId(row.id);
    try {
      const res = await fetch(`/api/admin/registrations/${row.id}/request-reupload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ docType: 'both' })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Photo & Aadhar upload link sent on WhatsApp to ${row.fullName}`);
      } else {
        toast.error(data.message || 'Could not send WhatsApp request');
      }
    } catch {
      toast.error('Server error sending WhatsApp request');
    } finally {
      setSendingDocId(null);
    }
  };

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (typeFilter === 'FREE' && r.formType !== 'free') return false;
      if (typeFilter === 'PAID' && r.formType !== 'paid') return false;
      if (typeFilter === 'MISSING_DOCS' && r.photoUrl && r.idProofUrl) return false;
      if (!q) return true;
      return (
        String(r.formNumber).includes(q) ||
        (r.fullName || '').toLowerCase().includes(q) ||
        (r.marathiName || '').toLowerCase().includes(q) ||
        (r.mobileNumber || '').includes(q) ||
        (r.vehicleNumber || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery, typeFilter]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Slot Summary Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border-none shadow-sm bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-indigo-100 uppercase tracking-wider">Fixed Slot Range</p>
            <p className="text-2xl font-extrabold mt-1">1801 – 2000</p>
            <p className="text-[11px] text-indigo-100 mt-1">200 Total Reserved Numbers</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white border border-slate-100">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary.usedCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">Active in {selectedYear || 2026}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white border border-slate-100">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Available Slots</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{summary.availableCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Next Auto: {summary.nextAvailableFormNumber ? `#${summary.nextAvailableFormNumber}` : 'Full'}
            </p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white border border-slate-100">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Free Forms</p>
            <p className="text-2xl font-extrabold text-purple-600 mt-1">{summary.freeCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">₹0 Approved</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white border border-slate-100">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Forms</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              {summary.paidCompletedCount + summary.paidPendingCount}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.paidCompletedCount} Paid • {summary.paidPendingCount} Pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Upload Excel/CSV + Sample Template + Free/Paid Selector */}
      <Card className="border-none shadow-sm bg-white border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-orange-50 via-amber-50/60 to-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Truck className="text-orange-600" size={20} />
              Drivers &amp; Helpers Bulk Upload (Fixed 1801 – 2000)
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Upload your Excel (.xlsx / .xls) or CSV file directly. Numbers are strictly assigned inside <strong>1801 – 2000</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDownloadSample('xlsx')}
              className="h-9 text-xs font-semibold border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
            >
              <Download size={14} className="mr-1.5" /> Sample Excel (.xlsx)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDownloadSample('csv')}
              className="h-9 text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet size={14} className="mr-1.5" /> Sample CSV (.csv)
            </Button>
            <Button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="h-9 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
            >
              <Plus size={14} className="mr-1.5" /> {showAddForm ? 'Close Add Form' : 'Add Single Driver/Helper'}
            </Button>
          </div>
        </div>

        <CardContent className="p-6 space-y-5">
          {/* Batch Default Mode: Free Form vs Paid Form */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Default Form Type for Upload</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose whether uploaded drivers/helpers get a <strong>Free Form (₹0)</strong> or a <strong>Paid Form (₹1,700)</strong>. You can also toggle per row.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDefaultFormType('free')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  defaultFormType === 'free'
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Gift size={14} /> Free Form (₹0)
              </button>
              <button
                type="button"
                onClick={() => setDefaultFormType('paid')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  defaultFormType === 'paid'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <IndianRupee size={14} /> Paid Form (₹1,700)
              </button>
            </div>
          </div>

          {/* Direct File Upload Box */}
          <div className="border-2 border-dashed border-orange-200 hover:border-orange-400 rounded-2xl p-6 text-center bg-orange-50/30 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
              id="driver-helper-file-input"
            />
            <Upload className="mx-auto text-orange-500 mb-2" size={28} />
            <p className="text-sm font-bold text-slate-800">
              Upload Excel (.xlsx / .xls) or CSV File
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-3">
              Supports Name, Marathi Name, Mobile No, Aadhar No, Vehicle No, Role/Content, Model, and optional Form Number (1801–2000) &amp; Form Type (Free/Paid).
            </p>
            <Button
              type="button"
              disabled={parsingFile}
              onClick={() => fileInputRef.current?.click()}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-5 h-10 rounded-xl cursor-pointer"
            >
              {parsingFile ? 'Parsing File...' : 'Choose Excel / CSV File to Preview'}
            </Button>
          </div>

          {/* Single Manual Entry Form */}
          {showAddForm && (
            <form onSubmit={handleSingleAdd} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800">Add Single Driver / Helper (Slot 1801–2000)</h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSingleForm((p) => ({ ...p, formType: 'free' }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      singleForm.formType === 'free'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Free Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setSingleForm((p) => ({ ...p, formType: 'paid' }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      singleForm.formType === 'paid'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Paid Form
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Form # (1801–2000)</label>
                  <Input
                    type="number"
                    min={1801}
                    max={2000}
                    placeholder="Auto (e.g. 1801)"
                    value={singleForm.formNumber}
                    onChange={(e) => setSingleForm({ ...singleForm, formNumber: e.target.value })}
                    className="h-9 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Full Name *</label>
                  <Input
                    required
                    placeholder="Full Name"
                    value={singleForm.fullName}
                    onChange={(e) => setSingleForm({ ...singleForm, fullName: e.target.value })}
                    className="h-9 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Marathi Name</label>
                  <Input
                    placeholder="मराठी नाव (Optional)"
                    value={singleForm.marathiName}
                    onChange={(e) => setSingleForm({ ...singleForm, marathiName: e.target.value })}
                    className="h-9 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Mobile Number *</label>
                  <Input
                    required
                    maxLength={10}
                    placeholder="10-digit Mobile"
                    value={singleForm.mobileNumber}
                    onChange={(e) => setSingleForm({ ...singleForm, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="h-9 text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Aadhar Number *</label>
                  <Input
                    required
                    maxLength={12}
                    placeholder="12-digit Aadhar"
                    value={singleForm.aadharNumber}
                    onChange={(e) => setSingleForm({ ...singleForm, aadharNumber: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                    className="h-9 text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Vehicle Number</label>
                  <Input
                    placeholder="e.g. MH-03-EV-7533"
                    value={singleForm.vehicleNumber}
                    onChange={(e) => setSingleForm({ ...singleForm, vehicleNumber: e.target.value.toUpperCase() })}
                    className="h-9 text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Role / Department</label>
                  <Input
                    placeholder="e.g. Catering / Water / Helper"
                    value={singleForm.department}
                    onChange={(e) => setSingleForm({ ...singleForm, department: e.target.value })}
                    className="h-9 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Vehicle Model</label>
                  <Input
                    placeholder="e.g. Eicher / Tata-S"
                    value={singleForm.vehicleModel}
                    onChange={(e) => setSingleForm({ ...singleForm, vehicleModel: e.target.value })}
                    className="h-9 text-xs bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={addingSingle} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-9 px-5 cursor-pointer">
                  {addingSingle ? 'Saving...' : 'Save to 1801–2000 Slot'}
                </Button>
              </div>
            </form>
          )}

          {/* Parsed File Preview Table */}
          {previewData && (
            <div className="border border-indigo-200 rounded-2xl overflow-hidden bg-white shadow-sm">
              <div className="px-5 py-3.5 bg-indigo-50 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-indigo-950">
                    Preview: {previewData.fileName}
                  </h4>
                  <p className="text-xs text-indigo-700">
                    {previewData.validCount} ready to import • {previewData.invalidCount} incomplete / conflicts (will be skipped)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPreviewData(null)}
                    className="h-8 text-xs border-slate-300 cursor-pointer"
                  >
                    <X size={14} className="mr-1" /> Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={importing || previewData.validCount === 0}
                    onClick={handleConfirmImport}
                    className="h-8 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    {importing ? 'Importing...' : `Import ${previewData.validCount} Valid Rows to 1801–2000`}
                  </Button>
                </div>
              </div>

              <div className="max-h-96 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] sticky top-0">
                    <tr>
                      <th className="px-3 py-2.5">Slot #</th>
                      <th className="px-3 py-2.5">Name</th>
                      <th className="px-3 py-2.5">Mobile</th>
                      <th className="px-3 py-2.5">Aadhar</th>
                      <th className="px-3 py-2.5">Vehicle No</th>
                      <th className="px-3 py-2.5">Dept / Role</th>
                      <th className="px-3 py-2.5">Form Type</th>
                      <th className="px-3 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewData.rows.map((r, idx) => (
                      <tr key={idx} className={r.valid ? 'bg-white' : 'bg-rose-50/50'}>
                        <td className="px-3 py-2 font-mono font-bold">
                          {r.valid ? (
                            <input
                              type="number"
                              min={1801}
                              max={2000}
                              value={r.formNumber || ''}
                              onChange={(e) => handlePreviewRowChange(idx, 'formNumber', e.target.value)}
                              className="w-20 h-7 px-2 border border-slate-200 rounded-md text-xs font-mono"
                            />
                          ) : '—'}
                        </td>
                        <td className="px-3 py-2 font-semibold text-slate-800">{r.fullName || '—'}</td>
                        <td className="px-3 py-2 font-mono">{r.mobileNumber || '—'}</td>
                        <td className="px-3 py-2 font-mono">{r.aadharNumber || '—'}</td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={r.vehicleNumber || ''}
                            onChange={(e) => handlePreviewRowChange(idx, 'vehicleNumber', e.target.value.toUpperCase())}
                            placeholder="Vehicle No"
                            className="w-28 h-7 px-2 border border-slate-200 rounded-md text-xs font-mono"
                          />
                        </td>
                        <td className="px-3 py-2 text-slate-600">{r.department || '—'}</td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => handlePreviewRowChange(idx, 'formType', r.formType === 'free' ? 'paid' : 'free')}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                              r.formType === 'free'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {r.formType === 'free' ? 'Free (₹0)' : 'Paid (₹1,700)'}
                          </button>
                        </td>
                        <td className="px-3 py-2">
                          {r.valid ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 size={13} /> Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                              <AlertCircle size={13} /> {r.issues.join(', ')}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live 1801 - 2000 Directory */}
      <Card className="border-none shadow-sm bg-white border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: `All (${rows.length})` },
              { id: 'FREE', label: `Free (${rows.filter((r) => r.formType === 'free').length})` },
              { id: 'PAID', label: `Paid (${rows.filter((r) => r.formType === 'paid').length})` },
              { id: 'MISSING_DOCS', label: `Missing Photo/Aadhar (${rows.filter((r) => !r.photoUrl || !r.idProofUrl).length})` }
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setTypeFilter(pill.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  typeFilter === pill.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search #1801, name, vehicle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={fetchDriversHelpers}
              className="h-9 px-3 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">Form #</th>
                <th className="px-4 py-3">Driver / Helper</th>
                <th className="px-4 py-3">Vehicle &amp; Dept</th>
                <th className="px-4 py-3">Form Type</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Docs (Photo / Aadhar)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Loading 1801–2000 Drivers &amp; Helpers...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No Drivers or Helpers in 1801–2000 slot yet. Upload an Excel/CSV file above to add.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-700">#{row.formNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{row.fullName}</div>
                      {row.marathiName && <div className="text-[11px] text-slate-500">{row.marathiName}</div>}
                      <div className="text-[11px] text-slate-500 font-mono">{row.mobileNumber}</div>
                    </td>
                    <td className="px-4 py-3">
                      {row.vehicleNumber ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono font-semibold text-slate-800">
                          {row.vehicleNumber}
                        </span>
                      ) : (
                        <span className="text-slate-400">No Vehicle No</span>
                      )}
                      {row.department && <div className="text-[11px] text-slate-500 mt-0.5">{row.department}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={updatingId === row.id}
                        onClick={() => handleToggleFormType(row)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                          row.formType === 'free'
                            ? 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                        title="Click to switch Free / Paid"
                      >
                        {updatingId === row.id
                          ? 'Updating...'
                          : row.formType === 'free'
                            ? 'Free Form (₹0)'
                            : 'Paid Form (₹1,700)'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          row.paymentStatus === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {row.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.photoUrl ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          Photo {row.photoUrl ? '✓' : '✗'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.idProofUrl ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          Aadhar {row.idProofUrl ? '✓' : '✗'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(row)}
                          className="h-8 text-[11px] font-semibold border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                          title="Edit Form without OTP"
                        >
                          <Edit size={12} className="mr-1" /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={sendingDocId === row.id}
                          onClick={() => handleRequestDocs(row)}
                          className="h-8 text-[11px] font-semibold border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Send size={12} className="mr-1" />
                          {sendingDocId === row.id ? 'Sending...' : 'Request Photo + Aadhar'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* OTP-Free Edit Driver / Helper Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Driver / Helper Form (#{editingRow.formNumber})
                </h3>
                <p className="text-xs text-emerald-700 font-semibold">
                  Direct Admin Edit — No OTP Required
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Form Number (1801–2000) *</label>
                  <Input
                    type="number"
                    min={1801}
                    max={2000}
                    required
                    value={editingRow.formNumber}
                    onChange={(e) => setEditingRow({ ...editingRow, formNumber: e.target.value })}
                    className="h-10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Form Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingRow({ ...editingRow, formType: 'free' })}
                      className={`flex-1 h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                        editingRow.formType === 'free'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      Free Form (₹0)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRow({ ...editingRow, formType: 'paid' })}
                      className={`flex-1 h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                        editingRow.formType === 'paid'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      Paid Form (₹1,700)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                  <Input
                    required
                    value={editingRow.fullName}
                    onChange={(e) => setEditingRow({ ...editingRow, fullName: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Marathi Name (ID Card)</label>
                  <Input
                    placeholder="मराठीत नाव"
                    value={editingRow.marathiName}
                    onChange={(e) => setEditingRow({ ...editingRow, marathiName: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Mobile Number (10 digits) *</label>
                  <Input
                    required
                    maxLength={10}
                    value={editingRow.mobileNumber}
                    onChange={(e) => setEditingRow({ ...editingRow, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="h-10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Aadhar Number (12 digits) *</label>
                  <Input
                    required
                    maxLength={12}
                    value={editingRow.aadharNumber}
                    onChange={(e) => setEditingRow({ ...editingRow, aadharNumber: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                    className="h-10 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Vehicle Number</label>
                  <Input
                    placeholder="e.g. MH-03-EV-7533"
                    value={editingRow.vehicleNumber}
                    onChange={(e) => setEditingRow({ ...editingRow, vehicleNumber: e.target.value.toUpperCase() })}
                    className="h-10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Role / Department</label>
                  <Input
                    placeholder="e.g. Driver - Catering / Helper"
                    value={editingRow.department}
                    onChange={(e) => setEditingRow({ ...editingRow, department: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Vehicle Model</label>
                  <Input
                    placeholder="e.g. Tata-S / Eicher"
                    value={editingRow.vehicleModel}
                    onChange={(e) => setEditingRow({ ...editingRow, vehicleModel: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group</label>
                  <select
                    value={editingRow.bloodGroup}
                    onChange={(e) => setEditingRow({ ...editingRow, bloodGroup: e.target.value })}
                    className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="">-- Select --</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', "Don't Know"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Upload / Replace Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditPhotoFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Upload / Replace Aadhar</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setEditAadharFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRow(null)}
                  className="h-10 px-4 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="h-10 px-5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  <Save size={14} className="mr-1.5" />
                  {savingEdit ? 'Saving...' : 'Save Changes (No OTP)'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
