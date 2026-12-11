import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { X, Lock, KeyRound, Save, Loader2, Upload, Camera, CheckCircle2 } from 'lucide-react';
import { compressImageFile } from '../utils/imageCompress';

export default function EditRegistrationModal({ registration, token, onClose, onRefresh }) {
  const [requestSent, setRequestSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applicantOtp, setApplicantOtp] = useState('');
  const [adminOtp, setAdminOtp] = useState('');

  // Direct Admin Photo / ID Proof upload (no double-OTP required for fixing missing/corrupt uploads)
  const [photoFile, setPhotoFile] = useState(null);
  const [idProofFile, setIdProofFile] = useState(null);
  const [resendEmailAfterUpload, setResendEmailAfterUpload] = useState(registration.paymentStatus === 'Completed');
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState(registration.photoUrl || '');
  const [currentIdProofUrl, setCurrentIdProofUrl] = useState(registration.idProofUrl || '');

  // Dynamic form fields
  const [formFields, setFormFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [formData, setFormData] = useState({});
  const [dynamicData, setDynamicData] = useState({});

  useEffect(() => {
    fetchDynamicFields();
  }, []);

  const fetchDynamicFields = async () => {
    setLoadingFields(true);
    try {
      const res = await fetch('/api/admin/form-fields', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setFormFields(data.data);

        // Prepopulate values from registration
        const initialCore = {};
        const initialDyn = { ...(registration.dynamicData || {}) };

        data.data.forEach(field => {
          if (field.isCore) {
            let val = registration[field.name];
            if (field.type === 'date' && val) {
              val = String(val).split('T')[0];
            }
            initialCore[field.name] = val !== undefined && val !== null ? val : '';
          } else {
            initialDyn[field.name] = initialDyn[field.name] !== undefined ? initialDyn[field.name] : '';
          }
        });

        setFormData(initialCore);
        setDynamicData(initialDyn);
      }
    } catch (err) {
      console.error('Error fetching form fields for edit modal:', err);
      toast.error('Could not load dynamic form fields.');
    } finally {
      setLoadingFields(false);
    }
  };

  const handleAdminUploadDocs = async () => {
    if (!photoFile && !idProofFile) {
      toast.error('Please select a Passport Photo or ID Proof file first.');
      return;
    }
    setUploadingDocs(true);
    try {
      const fd = new FormData();
      if (photoFile) {
        const compressedPhoto = await compressImageFile(photoFile, { maxDimension: 1000, quality: 0.85 });
        fd.append('photoUrl', compressedPhoto);
      }
      if (idProofFile) {
        const compressedId = await compressImageFile(idProofFile, { maxDimension: 1400, quality: 0.85 });
        fd.append('idProofUrl', compressedId);
      }
      fd.append('resendEmail', resendEmailAfterUpload ? 'true' : 'false');

      const res = await fetch(`/api/admin/registrations/${registration.id}/upload-documents`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.data?.photoUrl) setCurrentPhotoUrl(`${data.data.photoUrl}?t=${Date.now()}`);
        if (data.data?.idProofUrl) setCurrentIdProofUrl(`${data.data.idProofUrl}?t=${Date.now()}`);
        setPhotoFile(null);
        setIdProofFile(null);
        const extra = data.emailResent
          ? ` • ID Card regenerated & ${data.emailStatus}`
          : (data.idCardRegenerated ? ' • ID Card PDF regenerated!' : '');
        toast.success(`Documents updated!${extra}`);
        onRefresh();
      } else {
        toast.error(data.message || 'Document upload failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error uploading documents.');
    } finally {
      setUploadingDocs(false);
    }
  };

  const handleRequestEdit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/registrations/${registration.id}/request-edit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRequestSent(true);
        if (data.devOtps) {
          // If in development/test environment, show OTPs in toast for instant testing
          toast.success(`Applicant OTP: ${data.devOtps.applicantOtp} | Admin OTP: ${data.devOtps.adminOtp}`, { duration: 15000 });
          setApplicantOtp(data.devOtps.applicantOtp);
          setAdminOtp(data.devOtps.adminOtp);
        } else {
          toast.success('OTPs sent successfully to Applicant and Admin!');
        }
      } else {
        toast.error(data.message || 'Failed to request edit.');
      }
    } catch (err) {
      toast.error('Error requesting edit access.');
    }
    setLoading(false);
  };

  const handleInputChange = (field, value) => {
    let val = value;
    if (field.name === 'idNumber') {
      val = val.replace(/[^0-9]/g, '').slice(0, 12);
    } else if (field.name === 'mobileNumber' || field.name === 'guardianMobileNumber') {
      val = val.replace(/[^0-9]/g, '').slice(0, 10);
    }

    if (field.isCore) {
      setFormData(prev => ({ ...prev, [field.name]: val }));
    } else {
      setDynamicData(prev => ({ ...prev, [field.name]: val }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Validation
    const aadharVal = formData.idNumber || dynamicData.idNumber;
    if (aadharVal && !/^[0-9]{12}$/.test(String(aadharVal).trim())) {
      toast.error('Aadhaar Card number must be exactly 12 digits (आधार क्रमांक १२ अंकी असावा).');
      return;
    }

    const guardianMobileVal = formData.guardianMobileNumber || dynamicData.guardianMobileNumber;
    if (guardianMobileVal && !/^[0-9]{10}$/.test(String(guardianMobileVal).trim())) {
      toast.error('Guardian mobile number must be 10 digits.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/registrations/${registration.id}/edit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          applicantOtp,
          adminOtp,
          updatedFields: {
            ...formData,
            dynamicData
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Registration updated successfully!');
        onRefresh();
        onClose();
      } else {
        toast.error(data.message || 'Failed to verify OTPs or update record.');
      }
    } catch (err) {
      toast.error('Error saving record.');
    }
    setLoading(false);
  };

  // Group fields dynamically
  const groupedFields = formFields.reduce((acc, field) => {
    // Exclude file uploads from text edit modal
    if (field.type === 'file') return acc;
    const groupName = field.group || 'General Details';
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(field);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <Card className="w-full max-w-4xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh] rounded-2xl border-0">
        <CardHeader className="border-b border-slate-100 bg-slate-50 flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-xl font-bold text-slate-800">
              Edit Registration #{registration.formNumber || registration.id}
            </CardTitle>
            <p className="text-xs text-slate-500 font-normal mt-0.5">
              Dynamic Form Builder Synchronized • Double-OTP Protected
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={20} />
          </Button>
        </CardHeader>

        <CardContent className="p-6 overflow-y-auto space-y-6">
          {/* Direct Admin Photo & ID Proof Upload Panel (works immediately without double-OTP) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Camera size={18} className="text-red-600" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Passport Photo &amp; ID Proof (Direct Admin Upload)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Upload or replace missing devotee photo / Aadhaar directly and auto-regenerate the 2026 ID Card PDF.
                  </p>
                </div>
              </div>
              {currentPhotoUrl ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 size={12} /> Photo Available
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700">
                  Photo Missing
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                <div className="w-12 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                  {photoFile ? (
                    <img src={URL.createObjectURL(photoFile)} alt="New Photo" className="w-full h-full object-cover" />
                  ) : currentPhotoUrl ? (
                    <img src={currentPhotoUrl} alt="Current Photo" className="w-full h-full object-cover" />
                  ) : (
                    <Camera size={18} className="text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Passport Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                <div className="w-12 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-[10px] text-slate-400 font-semibold">
                  {idProofFile ? 'NEW' : currentIdProofUrl ? (
                    <a href={currentIdProofUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline text-[10px]">View</a>
                  ) : 'NONE'}
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-bold text-slate-700 block mb-1">ID Proof (Aadhaar / PDF)</label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setIdProofFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {registration.paymentStatus === 'Completed' ? (
                <label className="flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resendEmailAfterUpload}
                    onChange={(e) => setResendEmailAfterUpload(e.target.checked)}
                    className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                  />
                  <span>Auto-regenerate &amp; resend updated ID Card + Receipt Email to devotee</span>
                </label>
              ) : <div />}

              <Button
                type="button"
                onClick={handleAdminUploadDocs}
                disabled={uploadingDocs || (!photoFile && !idProofFile)}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 h-9 rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                {uploadingDocs ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                <span>{uploadingDocs ? 'Uploading...' : 'Upload & Update ID Card'}</span>
              </Button>
            </div>
          </div>

          {!requestSent ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-16 w-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <Lock size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Edit Access Locked</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-md">
                To edit <b>{registration.fullName}</b>'s registration, authorization is required from both the Applicant and the Admin.
              </p>
              <Button
                onClick={handleRequestEdit}
                disabled={loading}
                className="mt-6 bg-red-600 hover:bg-red-700 h-12 px-8 rounded-xl font-bold shadow-md cursor-pointer"
              >
                {loading ? 'Sending...' : 'Request Edit Access (Send OTPs)'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              {/* OTP Verification Section */}
              <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl flex flex-col sm:flex-row gap-4 shadow-xs">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-bold text-amber-900 uppercase flex items-center gap-1">
                    <KeyRound size={13} /> Applicant OTP *
                  </label>
                  <Input
                    placeholder="6-digit OTP"
                    value={applicantOtp}
                    onChange={e => setApplicantOtp(e.target.value)}
                    required
                    className="bg-white border-amber-300 focus-visible:ring-amber-500 font-mono font-bold"
                  />
                  <p className="text-[11px] text-amber-700">Sent to {registration.mobileNumber}</p>
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-bold text-indigo-900 uppercase flex items-center gap-1">
                    <KeyRound size={13} /> Admin OTP *
                  </label>
                  <Input
                    placeholder="6-digit OTP"
                    value={adminOtp}
                    onChange={e => setAdminOtp(e.target.value)}
                    required
                    className="bg-white border-indigo-300 focus-visible:ring-indigo-500 font-mono font-bold"
                  />
                  <p className="text-[11px] text-indigo-700">Sent to Admin mobile</p>
                </div>
              </div>

              {/* Submission IP & Device Info */}
              {(() => {
                const dyn = typeof registration.dynamicData === 'string'
                  ? JSON.parse(registration.dynamicData || '{}')
                  : (registration.dynamicData || {});
                const b = registration.browserConfig || dyn.browserConfig || {};
                const ip = registration.ipAddress || b.clientIp || b.ip || dyn.submissionIp;
                if (!ip && !b.browserName) return null;
                return (
                  <div className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span>Submission IP: <strong className="font-mono text-slate-900">{ip || 'N/A'}</strong></span>
                    </div>
                    {b.browserName && (
                      <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700">
                        {b.deviceType || 'Device'}: {b.browserName} on {b.os || 'OS'}
                      </span>
                    )}
                  </div>
                );
              })()}

              {/* Dynamic Form Fields by Group */}
              {loadingFields ? (
                <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-red-600" />
                  <span>Loading dynamic fields...</span>
                </div>
              ) : (
                Object.entries(groupedFields).map(([groupTitle, fieldsInGroup], gIdx) => (
                  <div key={gIdx} className="space-y-3 border-t border-slate-100 pt-4 first:border-0 first:pt-0">
                    <h4 className="text-sm font-bold text-red-800 uppercase tracking-wide border-b border-red-100 pb-1">
                      {groupTitle}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {fieldsInGroup.map(field => {
                        const val = field.isCore ? formData[field.name] || '' : dynamicData[field.name] || '';
                        const isRequired = field.validations?.required;

                        return (
                          <div
                            key={field.name}
                            className={`space-y-1 ${field.name === 'address' || field.name === 'occupationAddress' ? 'md:col-span-2' : ''}`}
                          >
                            <Label className="text-xs font-semibold text-slate-700">
                              {field.label} {isRequired && <span className="text-red-600">*</span>}
                            </Label>

                            {field.type === 'select' ? (
                              <Select
                                value={val}
                                onValueChange={v => handleInputChange(field, v)}
                              >
                                <SelectTrigger className="bg-white border-slate-200">
                                  <SelectValue placeholder={`Select ${field.label}`} />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options?.map(opt => (
                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <Input
                                type={field.type === 'date' ? 'date' : 'text'}
                                value={val}
                                onChange={e => handleInputChange(field, e.target.value)}
                                placeholder={`Enter ${field.label}`}
                                className="bg-white border-slate-200 focus-visible:ring-red-500"
                                required={isRequired}
                              />
                            )}

                            {field.name === 'mobileNumber' && (
                              <p className="text-[10px] text-amber-700">(Only WhatsApp numbers accepted)</p>
                            )}
                            {field.name === 'idNumber' && (
                              <p className="text-[10px] text-slate-500">(12-digit Aadhaar Card number)</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}

              <div className="flex justify-end pt-4 border-t border-slate-100 gap-3">
                <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer">
                  Cancel
                </Button>
                <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 font-bold px-6 cursor-pointer">
                  <Save size={16} className="mr-2" /> {loading ? 'Saving...' : 'Verify & Save Changes'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
