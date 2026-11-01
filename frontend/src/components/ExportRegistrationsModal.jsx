import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { Button } from './ui/button';
import { X, Download, CheckSquare, Square, RefreshCw, FileSpreadsheet, Filter } from 'lucide-react';

// Standard system core fields definitions
const CORE_EXPORT_FIELDS = [
  // Personal Info
  { key: 'formNumber', label: 'Form Number (#)', category: 'Personal Details', defaultSelected: true },
  { key: 'fullName', label: 'Full Name (English)', category: 'Personal Details', defaultSelected: true },
  { key: 'marathiName', label: 'Full Name (Marathi)', category: 'Personal Details', defaultSelected: true },
  { key: 'dateOfBirth', label: 'Date of Birth', category: 'Personal Details', defaultSelected: true },
  { key: 'calculatedAge', label: 'Age (Years)', category: 'Personal Details', defaultSelected: false },
  { key: 'bloodGroup', label: 'Blood Group', category: 'Personal Details', defaultSelected: true },
  { key: 'profession', label: 'Profession', category: 'Personal Details', defaultSelected: true },

  // Personal Details
  { key: 'mobileNumber', label: 'Primary Mobile Number (WhatsApp)', category: 'Personal Details', defaultSelected: true },
  { key: 'email', label: 'Email Address (Optional)', category: 'Personal Details', defaultSelected: false },
  { key: 'address', label: 'Residential Address', category: 'Personal Details', defaultSelected: true },
  { key: 'occupationAddress', label: 'Occupation / Work Address', category: 'Personal Details', defaultSelected: false },

  // ID & Documents
  { key: 'idProofType', label: 'ID Proof Type', category: 'ID & Verification', defaultSelected: true },
  { key: 'idNumber', label: 'ID Proof Number', category: 'ID & Verification', defaultSelected: true },
  { key: 'photoUrl', label: 'Photo Document URL', category: 'ID & Verification', defaultSelected: false },
  { key: 'idProofUrl', label: 'ID Proof Document URL', category: 'ID & Verification', defaultSelected: false },
  { key: 'panUrl', label: 'PAN Card Document URL', category: 'ID & Verification', defaultSelected: false },
  { key: 'drivingLicenceUrl', label: 'Driving Licence URL', category: 'ID & Verification', defaultSelected: false },

  // Guardian & Emergency
  { key: 'guardianName', label: 'Guardian Name', category: 'Guardian & Emergency', defaultSelected: true },
  { key: 'guardianRelationship', label: 'Guardian Relationship', category: 'Guardian & Emergency', defaultSelected: true },
  { key: 'guardianMobileNumber', label: 'Guardian Mobile Number', category: 'Guardian & Emergency', defaultSelected: true },
  { key: 'emergencyContact', label: 'Emergency Contact', category: 'Guardian & Emergency', defaultSelected: false },

  // Administrative & Status
  { key: 'status', label: 'Approval Status', category: 'Status & Admin', defaultSelected: true },
  { key: 'paymentStatus', label: 'Payment Status', category: 'Status & Admin', defaultSelected: true },
  { key: 'year', label: 'Event Year', category: 'Status & Admin', defaultSelected: true },
  { key: 'isVolunteerForm', label: 'Is Volunteer Form', category: 'Status & Admin', defaultSelected: false },
  { key: 'otherUrl', label: 'ID Card / Receipt PDF URL', category: 'Status & Admin', defaultSelected: false },
  { key: 'createdAt', label: 'Registration Date & Time', category: 'Status & Admin', defaultSelected: true },

  // Security & Audit
  { key: 'ipAddress', label: 'Client IP Address', category: 'Security & Device Audit', defaultSelected: true },
  { key: 'deviceType', label: 'Device Type (Mobile/Desktop)', category: 'Security & Device Audit', defaultSelected: true },
  { key: 'browserName', label: 'Browser & Version', category: 'Security & Device Audit', defaultSelected: true },
  { key: 'os', label: 'Operating System', category: 'Security & Device Audit', defaultSelected: true },
  { key: 'screenResolution', label: 'Screen Resolution', category: 'Security & Device Audit', defaultSelected: false },
  { key: 'timezone', label: 'Timezone', category: 'Security & Device Audit', defaultSelected: false },
  { key: 'userAgent', label: 'User Agent String', category: 'Security & Device Audit', defaultSelected: false },
];

export default function ExportRegistrationsModal({
  isOpen,
  onClose,
  allRegistrations = [],
  filteredRegistrations = [],
  selectedYear
}) {
  if (!isOpen) return null;

  const [dynamicFields, setDynamicFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [exportScope, setExportScope] = useState('filtered'); // 'filtered' or 'all'
  const [selectedFields, setSelectedFields] = useState({});

  // 1. Fetch active FormBuilder fields & inspect dynamicData in current registrations
  useEffect(() => {
    const fetchFormFields = async () => {
      setLoadingFields(true);
      try {
        const res = await fetch('/api/registrations/form-fields');
        const data = await res.json();
        
        const builderFields = data.success ? data.data : [];
        
        // Find all non-core form builder fields
        const customBuilderFields = builderFields
          .filter(f => !f.isCore && f.type !== 'file')
          .map(f => ({
            key: `dynamic:${f.name}`,
            fieldKey: f.name,
            label: `${f.label}${f.label_mr ? ` (${f.label_mr})` : ''}`,
            category: f.group || 'Custom Form Fields'
          }));

        // Also check if any registrations have custom dynamicData keys not present in builder
        const existingKeys = new Set(customBuilderFields.map(f => f.fieldKey));
        const extraDynamicFields = [];

        allRegistrations.forEach(r => {
          if (r.dynamicData) {
            const dataObj = typeof r.dynamicData === 'string' ? JSON.parse(r.dynamicData || '{}') : r.dynamicData;
            Object.keys(dataObj).forEach(k => {
              if (!existingKeys.has(k)) {
                existingKeys.add(k);
                extraDynamicFields.push({
                  key: `dynamic:${k}`,
                  fieldKey: k,
                  label: k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                  category: 'Additional Custom Fields'
                });
              }
            });
          }
        });

        setDynamicFields([...customBuilderFields, ...extraDynamicFields]);
      } catch (err) {
        console.error('Error fetching form fields for export:', err);
      }
      setLoadingFields(false);
    };

    fetchFormFields();
  }, [allRegistrations]);

  // Combined list of all available fields
  const allAvailableFields = useMemo(() => {
    return [...CORE_EXPORT_FIELDS, ...dynamicFields];
  }, [dynamicFields]);

  // Load initial selections (from localStorage or defaults)
  useEffect(() => {
    const saved = localStorage.getItem('sai_export_columns_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          setSelectedFields(parsed);
          return;
        }
      } catch (e) {
        // Fallback to defaults
      }
    }

    // Default configuration
    const defaults = {};
    CORE_EXPORT_FIELDS.forEach(f => {
      defaults[f.key] = f.defaultSelected;
    });
    dynamicFields.forEach(f => {
      defaults[f.key] = true; // By default include dynamic fields
    });
    setSelectedFields(defaults);
  }, [dynamicFields]);

  // Group fields by category
  const groupedFields = useMemo(() => {
    const groups = {};
    allAvailableFields.forEach(field => {
      const cat = field.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(field);
    });
    return groups;
  }, [allAvailableFields]);

  const selectedCount = Object.values(selectedFields).filter(Boolean).length;
  const totalCount = allAvailableFields.length;

  const handleToggleField = (key) => {
    setSelectedFields(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSelectAll = () => {
    const all = {};
    allAvailableFields.forEach(f => {
      all[f.key] = true;
    });
    setSelectedFields(all);
  };

  const handleDeselectAll = () => {
    const none = {};
    allAvailableFields.forEach(f => {
      none[f.key] = false;
    });
    setSelectedFields(none);
  };

  const handleResetDefaults = () => {
    const defaults = {};
    CORE_EXPORT_FIELDS.forEach(f => {
      defaults[f.key] = f.defaultSelected;
    });
    dynamicFields.forEach(f => {
      defaults[f.key] = true;
    });
    setSelectedFields(defaults);
  };

  const calculateAge = (dob) => {
    if (!dob) return '';
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return '';
    const diff = Date.now() - birthDate.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const handleExecuteExport = () => {
    const recordsToExport = exportScope === 'filtered' ? filteredRegistrations : allRegistrations;

    if (recordsToExport.length === 0) {
      toast.error('No registrations found in the selected scope to export.');
      return;
    }

    if (selectedCount === 0) {
      toast.error('Please select at least one column to export.');
      return;
    }

    // Save selection to localStorage
    try {
      localStorage.setItem('sai_export_columns_v2', JSON.stringify(selectedFields));
    } catch (e) {
      console.warn('Could not save export preferences to localStorage');
    }

    // Build fields list to extract in order
    const fieldsToExtract = allAvailableFields.filter(f => selectedFields[f.key]);

    // Format export data rows
    const exportRows = recordsToExport.map(r => {
      const row = {};
      const dynData = typeof r.dynamicData === 'string' ? JSON.parse(r.dynamicData || '{}') : (r.dynamicData || {});

      fieldsToExtract.forEach(field => {
        if (field.key.startsWith('dynamic:')) {
          const val = dynData[field.fieldKey];
          row[field.label] = val !== undefined && val !== null ? String(val) : '';
        } else if (field.key === 'calculatedAge') {
          row[field.label] = calculateAge(r.dateOfBirth);
        } else if (field.key === 'createdAt' || field.key === 'updatedAt') {
          row[field.label] = r[field.key] ? new Date(r[field.key]).toLocaleString() : '';
        } else if (field.key === 'isVolunteerForm') {
          row[field.label] = r.isVolunteerForm ? 'Yes' : 'No';
        } else if (field.key === 'formNumber') {
          row[field.label] = r.formNumber || 'Pending';
        } else if (field.key === 'ipAddress') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = r.ipAddress || b.clientIp || b.ip || dynData.submissionIp || '';
        } else if (field.key === 'deviceType') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = b.deviceType || '';
        } else if (field.key === 'browserName') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = b.browserName ? `${b.browserName} ${b.browserVersion || ''}`.trim() : '';
        } else if (field.key === 'os') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = b.os || '';
        } else if (field.key === 'screenResolution') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = b.screenResolution || '';
        } else if (field.key === 'timezone') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = b.timezone || '';
        } else if (field.key === 'userAgent') {
          const b = r.browserConfig || dynData.browserConfig || {};
          row[field.label] = r.userAgent || b.userAgent || '';
        } else {
          row[field.label] = r[field.key] !== undefined && r[field.key] !== null ? r[field.key] : '';
        }
      });

      return row;
    });

    // Generate CSV
    const csv = Papa.unparse(exportRows);
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' }); // \uFEFF BOM for Excel Marathi/Devanagari rendering
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const timestamp = new Date().toISOString().slice(0, 10);
    const scopeLabel = exportScope === 'filtered' ? 'Filtered' : 'All';
    link.href = url;
    link.setAttribute('download', `Registrations_${selectedYear || 'Year'}_${scopeLabel}_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Successfully exported ${recordsToExport.length} registrations with ${selectedCount} columns!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100 font-sans">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Custom CSV Export</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose the exact fields and records you want to include in your Excel/CSV export.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-200/50 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          
          {/* Scope Selector */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
              1. Choose Record Scope
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExportScope('filtered')}
                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  exportScope === 'filtered'
                    ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100/50'
                }`}
              >
                <div>
                  <div className="font-semibold text-sm">Current Filtered View</div>
                  <div className="text-xs text-slate-500 mt-0.5">Respects active status filter & search</div>
                </div>
                <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-indigo-600 text-white">
                  {filteredRegistrations.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setExportScope('all')}
                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  exportScope === 'all'
                    ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100/50'
                }`}
              >
                <div>
                  <div className="font-semibold text-sm">All Registrations ({selectedYear})</div>
                  <div className="text-xs text-slate-500 mt-0.5">Includes all statuses for this event year</div>
                </div>
                <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-slate-700 text-white">
                  {allRegistrations.length}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Selection Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                2. Select Columns to Export
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {selectedCount} of {totalCount} columns selected
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleSelectAll}
                className="h-8 text-xs rounded-lg border-slate-200 hover:bg-slate-100"
              >
                <CheckSquare size={13} className="mr-1.5 text-indigo-600" /> Select All
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleDeselectAll}
                className="h-8 text-xs rounded-lg border-slate-200 hover:bg-slate-100"
              >
                <Square size={13} className="mr-1.5 text-slate-400" /> Deselect All
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleResetDefaults}
                className="h-8 text-xs rounded-lg border-slate-200 hover:bg-slate-100"
              >
                <RefreshCw size={13} className="mr-1.5 text-slate-500" /> Reset Default
              </Button>
            </div>
          </div>

          {/* Categorized Fields Checkbox Grid */}
          <div className="space-y-5">
            {Object.entries(groupedFields).map(([category, fields]) => (
              <div key={category} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    {category}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {fields.filter(f => selectedFields[f.key]).length}/{fields.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {fields.map(field => {
                    const isChecked = !!selectedFields[field.key];
                    return (
                      <label 
                        key={field.key}
                        className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition-colors border ${
                          isChecked 
                            ? 'bg-indigo-50/50 border-indigo-200 text-slate-900' 
                            : 'bg-white border-transparent text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleField(field.key)}
                          className="w-4 h-4 mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div className="text-xs leading-snug">
                          <span className="font-medium block">{field.label}</span>
                          {field.key.startsWith('dynamic:') && (
                            <span className="text-[10px] text-indigo-600 font-mono block">Dynamic Form Field</span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Exporting <strong className="text-slate-800">{exportScope === 'filtered' ? filteredRegistrations.length : allRegistrations.length}</strong> records with <strong className="text-slate-800">{selectedCount}</strong> columns.
          </div>

          <div className="flex items-center gap-2">
            <Button 
              type="button" 
              variant="ghost" 
              className="h-10 px-4 rounded-xl text-slate-600 hover:bg-slate-200/50" 
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              className="h-10 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-md font-semibold text-xs flex items-center gap-2"
              onClick={handleExecuteExport}
              disabled={selectedCount === 0}
            >
              <Download size={15} /> Export CSV File
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
