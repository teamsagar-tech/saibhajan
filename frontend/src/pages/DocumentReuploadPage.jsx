import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { AlertTriangle, CheckCircle2, FileText, Upload, ShieldCheck, Camera } from 'lucide-react';
import LiveCameraCapture from '../components/LiveCameraCapture';
import { compressImageFile } from '../utils/imageCompress';

export default function DocumentReuploadPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const token = params.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(null);

  const [aadharFile, setAadharFile] = useState(null);
  const [aadharPreview, setAadharPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedSuccess, setUploadedSuccess] = useState(false);

  useEffect(() => {
    document.title = 'कागदपत्र पुन्हा अपलोड करा - श्री साईभजन सांस्कृतिक मंडळ';
  }, []);

  useEffect(() => {
    const loadInfo = async () => {
      if (!token) {
        setError('ही अपलोड लिंक अपूर्ण किंवा अवैध आहे. कृपया व्हॉट्सॲपवर आलेल्या बटनावरून पुन्हा उघडा.');
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/upload/reupload-info?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (data.success && data.data) {
          setInfo(data.data);
        } else {
          setError(data.message || 'ही लिंक अवैध आहे किंवा तिची मुदत संपली आहे.');
        }
      } catch {
        setError('सर्व्हरशी संपर्क होऊ शकला नाही. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.');
      } finally {
        setLoading(false);
      }
    };
    loadInfo();
  }, [token]);

  useEffect(() => {
    return () => {
      if (aadharPreview) URL.revokeObjectURL(aadharPreview);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [aadharPreview, photoPreview]);

  const handleAadharSelect = async (e) => {
    const raw = e.target.files?.[0];
    if (!raw) return;
    const optimized = await compressImageFile(raw, { maxDimension: 1400, quality: 0.85 });
    setAadharFile(optimized);
    if (aadharPreview) URL.revokeObjectURL(aadharPreview);
    if (optimized.type?.startsWith('image/')) {
      setAadharPreview(URL.createObjectURL(optimized));
    } else {
      setAadharPreview(null);
    }
  };

  const handlePhotoCapture = (file) => {
    setPhotoFile(file);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoPreview(null);
    }
  };

  const handleSubmit = async () => {
    if (!info) return;
    const needAadhar = info.docType === 'aadhar' || info.docType === 'both';
    const needPhoto = info.docType === 'photo' || info.docType === 'both';

    if (needAadhar && !aadharFile && (!needPhoto || !photoFile)) {
      toast.error('कृपया आधार कार्डचा स्पष्ट फोटो किंवा PDF निवडा.');
      return;
    }
    if (needPhoto && !photoFile && (!needAadhar || !aadharFile)) {
      toast.error('कृपया आपला पासपोर्ट फोटो काढा.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('token', token);
      if (needAadhar && aadharFile) {
        const optimizedAadhar = await compressImageFile(aadharFile, { maxDimension: 1400, quality: 0.85 });
        formData.append('idProofUrl', optimizedAadhar);
      }
      if (needPhoto && photoFile) {
        const optimizedPhoto = await compressImageFile(photoFile, { maxDimension: 1000, quality: 0.82 });
        formData.append('photoUrl', optimizedPhoto);
      }

      let lastErr = 'अपलोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch('/api/upload/reupload-document', {
            method: 'POST',
            body: formData
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success) {
            setUploadedSuccess(true);
            toast.success('कागदपत्र यशस्वीरित्या अपलोड झाले! जय साईराम.');
            setUploading(false);
            return;
          }
          lastErr = data.message || lastErr;
          if (res.status === 401 || res.status === 400) break;
        } catch (err) {
          lastErr = err?.message || lastErr;
        }
        if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
      }
      toast.error(lastErr);
    } finally {
      setUploading(false);
    }
  };

  const docTitleMr = info?.docType === 'photo'
    ? 'पासपोर्ट फोटो पुन्हा अपलोड करा'
    : (info?.docType === 'both'
      ? 'आधार कार्ड व पासपोर्ट फोटो पुन्हा अपलोड करा'
      : 'आधार कार्ड पुन्हा अपलोड करा');

  return (
    <div className="min-h-screen bg-orange-50/60 p-4 md:p-8 flex flex-col items-center justify-start py-6 md:py-10">
      <Card className="w-full max-w-xl shadow-lg border-orange-200 overflow-hidden">
        <CardHeader className="bg-red-600 text-white p-4 md:p-5 text-center space-y-2.5">
          <div className="flex items-center justify-between w-full text-[10.5px] md:text-xs font-bold text-amber-100 pb-2 border-b border-white/20 px-1">
            <span>स्थापना १९९९</span>
            <span>।। ॐ श्री साईनाथाय नमः ।।</span>
            <span>वर्ष २८ वे</span>
          </div>

          <div className="w-full bg-white rounded-2xl p-2.5 md:p-3.5 shadow-md border-2 border-amber-300 flex items-center justify-between gap-2.5 text-slate-900">
            <div className="w-14 h-16 md:w-16 md:h-20 border-2 border-amber-400 rounded-xl overflow-hidden shrink-0 bg-amber-50 flex items-center justify-center shadow-sm">
              <img
                src="/saibaba_color_portrait.jpg"
                alt="Shri Sainath Maharaj"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center px-1">
              <img
                src="/mandal_header_banner.png"
                alt="श्री साईभजन सांस्कृतिक मंडळ (रजि.)"
                className="w-full max-h-12 md:max-h-16 object-contain"
              />
              <div className="text-center text-[#e3000f] text-[8.5px] md:text-[10px] font-bold leading-tight mt-1">
                <div>(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई.)</div>
                <div>(धर्मदाय विश्वस्त क्र. एफ २२६७०.)</div>
              </div>
            </div>
          </div>

          <CardTitle className="text-lg md:text-xl font-extrabold pt-1">
            {docTitleMr}
          </CardTitle>
          <p className="text-xs text-amber-100 font-semibold">
            पदयात्रा २०२६ • Document Re-upload
          </p>
        </CardHeader>

        <CardContent className="p-5 md:p-7 space-y-5">
          {loading ? (
            <div className="py-12 text-center text-slate-500 font-medium">
              सुरक्षित लिंक तपासत आहे... (Verifying secure link...)
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-red-600 mx-auto" />
              <h2 className="text-lg font-bold text-red-800">लिंक अवैध किंवा मुदतबाह्य</h2>
              <p className="text-sm text-red-700 leading-relaxed">{error}</p>
              <Button variant="outline" onClick={() => navigate('/')} className="mt-2 cursor-pointer">
                मुख्य पृष्ठावर जा (Go Home)
              </Button>
            </div>
          ) : uploadedSuccess ? (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-extrabold text-emerald-800">
                कागदपत्र यशस्वीरित्या अपलोड झाले!
              </h2>
              <p className="text-sm text-emerald-900/90 leading-relaxed">
                धन्यवाद, <strong>{info.marathiName || info.fullName}</strong> (फॉर्म क्र. <strong>#{info.formNumber}</strong>).<br />
                आपले नवीन कागदपत्र मंडळाच्या प्रशासनाकडे सुरक्षितरीत्या पोहोचले आहे.
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => navigate('/payment')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  पावती / ओळखपत्र डाउनलोड (Download Pass) →
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Devotee Info Card */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    पदयात्री तपशील (Devotee)
                  </div>
                  <div className="text-base md:text-lg font-extrabold text-slate-900 mt-0.5">
                    {info.fullName}
                  </div>
                  {info.marathiName && (
                    <div className="text-sm font-semibold text-red-800">{info.marathiName}</div>
                  )}
                </div>
                <div className="bg-red-600 text-white font-mono font-black text-lg px-3.5 py-2 rounded-xl shadow-xs shrink-0">
                  #{info.formNumber}
                </div>
              </div>

              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs md:text-sm text-blue-900 leading-relaxed flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  {info.docType === 'aadhar' && (
                    <>कृपया फक्त आपल्या <strong>आधार कार्डचा स्पष्ट फोटो</strong> (नाव व १२ अंकी आधार क्रमांक स्पष्ट दिसेल असा) किंवा PDF खाली निवडा व अपलोड करा.</>
                  )}
                  {info.docType === 'photo' && (
                    <>कृपया फक्त आपला <strong>स्पष्ट पासपोर्ट फोटो</strong> खालील कॅमेऱ्याद्वारे काढा व अपलोड करा. अपलोड होताच आपले ओळखपत्र आपोआप अपडेट होईल.</>
                  )}
                  {info.docType === 'both' && (
                    <>कृपया आपला <strong>पासपोर्ट फोटो</strong> आणि <strong>आधार कार्डचा स्पष्ट फोटो</strong> खाली अपलोड करा.</>
                  )}
                </div>
              </div>

              {/* Passport Photo Upload (only if photo or both requested) */}
              {(info.docType === 'photo' || info.docType === 'both') && (
                <div className="space-y-2 border border-orange-200 rounded-2xl p-4 bg-white">
                  <div className="flex items-center gap-2 text-sm font-bold text-red-900">
                    <Camera className="w-4 h-4 text-red-600" />
                    <span>पासपोर्ट फोटो (Passport Photo) *</span>
                  </div>
                  <LiveCameraCapture
                    label="पासपोर्ट फोटो (Passport Photo)"
                    initialPreview={photoPreview}
                    onCapture={handlePhotoCapture}
                  />
                </div>
              )}

              {/* Aadhaar Card Upload (only if aadhar or both requested) */}
              {(info.docType === 'aadhar' || info.docType === 'both') && (
                <div className="space-y-3 border border-orange-200 rounded-2xl p-4 bg-white">
                  <div className="flex items-center gap-2 text-sm font-bold text-red-900">
                    <FileText className="w-4 h-4 text-red-600" />
                    <span>आधार कार्ड (Aadhaar Card Photo / PDF) *</span>
                  </div>

                  <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-red-300 hover:border-red-500 rounded-xl p-5 bg-red-50/40 cursor-pointer transition-colors text-center">
                    <Upload className="w-8 h-8 text-red-600 mb-2" />
                    <span className="text-sm font-bold text-red-800">
                      {aadharFile ? aadharFile.name : 'आधार कार्ड फोटो / PDF निवडा (Tap to Choose / Camera)'}
                    </span>
                    <span className="text-xs text-slate-500 mt-1">
                      JPG, PNG किंवा PDF (स्वयंचलित कॉम्प्रेशनसह)
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleAadharSelect}
                      className="hidden"
                    />
                  </label>

                  {aadharPreview && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                      <img
                        src={aadharPreview}
                        alt="Aadhaar Preview"
                        className="w-full max-h-64 object-contain rounded-lg mx-auto"
                      />
                    </div>
                  )}
                  {aadharFile && !aadharPreview && (
                    <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>PDF निवडली आहे: {aadharFile.name} ({Math.round(aadharFile.size / 1024)} KB)</span>
                    </div>
                  )}
                </div>
              )}

              <Button
                type="button"
                onClick={handleSubmit}
                disabled={
                  uploading ||
                  (info.docType === 'aadhar' && !aadharFile) ||
                  (info.docType === 'photo' && !photoFile) ||
                  (info.docType === 'both' && !aadharFile && !photoFile)
                }
                className="w-full h-12 text-base font-bold bg-red-600 hover:bg-red-700 text-white shadow-md cursor-pointer"
              >
                {uploading ? 'अपलोड होत आहे... (Uploading...)' : 'कागदपत्र अपलोड करा (Submit Document) →'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
