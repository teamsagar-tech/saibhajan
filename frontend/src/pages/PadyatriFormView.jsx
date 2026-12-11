import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, CheckCircle, AlertCircle, Info, Download } from 'lucide-react';

export default function PadyatriFormView({ isAdmin = false }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Admin sees full complete PDF by default; registration person sees only receipt & second page
  const [viewMode, setViewMode] = useState(isAdmin ? 'full' : 'receipt_only');

  useEffect(() => {
    if (isAdmin && !localStorage.getItem('adminToken')) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchRegistration();
  }, [id, isAdmin]);

  const fetchRegistration = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = {};
      const token = localStorage.getItem('adminToken');
      if (isAdmin) {
        if (!token) {
          navigate('/admin/login', { replace: true });
          return;
        }
        headers['Authorization'] = `Bearer ${token}`;
      }

      const sessionParam = searchParams.get('session') || searchParams.get('token');
      const queryParts = [];
      if (isAdmin) queryParts.push('admin=true');
      if (!isAdmin && sessionParam) queryParts.push(`session=${encodeURIComponent(sessionParam)}`);
      const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

      const res = await fetch(`/api/registrations/${id}${queryStr}`, {
        headers,
        credentials: 'include'
      });

      if (res.status === 401 || res.status === 403) {
        if (isAdmin) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
          navigate('/admin/login', { replace: true });
        } else {
          navigate('/payment', { replace: true });
        }
        return;
      }

      const data = await res.json();
      if (data.success && data.data) {
        setRegistration(data.data);
      } else {
        setError(data.message || 'नोंदणी सापडली नाही (Registration not found)');
        if (!isAdmin) {
          setTimeout(() => {
            window.location.replace('/');
          }, 800);
        }
      }
    } catch (err) {
      console.error(err);
      setError('फॉर्म लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
      if (!isAdmin) {
        setTimeout(() => {
          window.location.replace('/');
        }, 800);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && registration && (searchParams.get('autoPrint') === 'true' || searchParams.get('autoPrint') === '1')) {
      // Find all images in print area and ensure they are loaded before triggering print dialog
      const images = Array.from(document.querySelectorAll('.padyatri-print-area img'));
      const imagePromises = images.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      });

      Promise.all(imagePromises).then(() => {
        const timer = setTimeout(() => {
          window.print();
        }, 500);
        return () => clearTimeout(timer);
      });
    }
  }, [loading, registration, searchParams]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
        <p className="text-slate-600 font-medium">पदयात्री प्रवेश पत्रिका तयार होत आहे...</p>
      </div>
    );
  }

  if (error || !registration) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full text-center border border-red-100">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">त्रुटी / Error</h2>
          <p className="text-slate-600 mb-3">{error || 'नोंदणी सापडली नाही'}</p>
          {!isAdmin && (
            <p className="text-xs text-slate-400 mb-5">मुख्य पृष्ठावर पुनर्निर्देशित करत आहे...</p>
          )}
          <button
            onClick={() => (isAdmin ? navigate('/admin/dashboard/registrations') : window.location.replace('/'))}
            className="px-5 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors inline-flex items-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> {isAdmin ? 'परत जा' : 'मुख्य पृष्ठावर जा'}
          </button>
        </div>
      </div>
    );
  }

  // Format date helper
  const formatDate = (dateString) => {
    const defaultDate = { day: '20', month: '10', year: registration.year ? String(registration.year) : '2026' };
    if (!dateString) return defaultDate;
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return defaultDate;
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = String(d.getFullYear());
      return { day, month, year };
    } catch (e) {
      return defaultDate;
    }
  };

  const formatToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
    const cleanStr = String(dateStr).split('T')[0].trim();
    const parts = cleanStr.split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      const [year, month, day] = parts;
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }
    return dateStr;
  };

  const regDate = formatDate(registration.createdAt);
  const dobDate = formatToDDMMYYYY(registration.dateOfBirth);

  const guardianDetails = registration.guardianName 
    ? `${registration.guardianName}${registration.guardianRelationship ? ` (${registration.guardianRelationship}${registration.guardianMobileNumber ? `, ${registration.guardianMobileNumber}` : ''})` : (registration.guardianMobileNumber ? ` (${registration.guardianMobileNumber})` : '')}`
    : (registration.guardianMobileNumber || registration.homeContactNumber || registration.emergencyContact || '—');

  // Calculate year for Mandal: founded 1999, so current year - 1999 + 1
  const eventYearNum = registration.year || 2026;
  const mandalYearCount = eventYearNum - 1999 + 1;

  // Convert English numerals to Devanagari numerals for traditional look
  const toDevanagariDigits = (num) => {
    if (num === null || num === undefined) return '';
    const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    return String(num).replace(/[0-9]/g, (w) => devanagariDigits[+w]);
  };

  // Event dates from backend settings (editable per year in admin settings) or defaults
  const bhandaraDate = registration?.eventConfig?.bhandaraDate !== undefined 
    ? registration.eventConfig.bhandaraDate 
    : 'शनिवार दि. ९ जानेवारी २०२७';
  const padyatraStartDate = registration?.eventConfig?.padyatraStartDate 
    ? registration.eventConfig.padyatraStartDate 
    : 'शुभारंभ : बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता';

  return (
    <div className="padyatri-print-area print:block bg-slate-200 min-h-screen py-4 md:py-6 font-sans selection:bg-red-200 print:bg-white print:p-0 print:m-0">
      {/* Top Floating Control Bar (Hidden when Printing) */}
      <div className="max-w-[210mm] mx-auto mb-3 px-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              if (registration.formNumber === 0) {
                navigate('/om');
              } else if (isAdmin) {
                navigate('/admin/dashboard/registrations');
              } else {
                navigate('/register');
              }
            }}
            className="flex items-center px-4 py-2 bg-white text-slate-700 hover:text-slate-900 rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-all font-medium text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> नवीन नोंदणी / परत जा (Back)
          </button>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
            फॉर्म क्रं : {registration.formNumber === 0 ? 'ॐ' : `#${registration.formNumber !== undefined && registration.formNumber !== null ? registration.formNumber : 'N/A'}`}
          </span>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
            {registration.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <div className="flex items-center bg-white rounded-xl p-1 border border-slate-200 shadow-xs text-xs font-semibold mr-1">
              <button
                type="button"
                onClick={() => setViewMode('full')}
                className={`px-3 py-1.5 rounded-lg transition-all ${viewMode === 'full' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              >
                संपूर्ण फॉर्म (Full 2-Page)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('receipt_only')}
                className={`px-3 py-1.5 rounded-lg transition-all ${viewMode === 'receipt_only' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              >
                केवळ पावती (Receipt Only)
              </button>
            </div>
          )}
          {registration.receiptPdfUrl && (
            <a
              href={registration.receiptPdfUrl}
              download={`Saibhajan_Receipt_${registration.formNumber}.pdf`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-md transition-all font-semibold text-xs md:text-sm cursor-pointer"
            >
              <Download className="w-4 h-4 mr-1.5" /> पावती PDF
            </a>
          )}
          {registration.idCardPdfUrl && (
            <a
              href={registration.idCardPdfUrl}
              download={`Saibhajan_ID_Card_${registration.formNumber}.pdf`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition-all font-semibold text-xs md:text-sm cursor-pointer"
            >
              <Download className="w-4 h-4 mr-1.5" /> ओळखपत्र PDF
            </a>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center px-5 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl shadow-md hover:shadow-lg transition-all font-semibold text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4 mr-2" /> {viewMode === 'full' ? 'प्रिंट / सेव्ह संपूर्ण फॉर्म PDF' : 'प्रिंट / सेव्ह पावती PDF'}
          </button>
        </div>
      </div>

      {/* Helpful Hint on Screen (Hidden when Printing) */}
      <div className="max-w-[210mm] mx-auto mb-3 px-4 no-print text-xs text-slate-600 flex items-center justify-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl p-2">
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>प्रिंट डायलॉगमध्ये <strong>'Background graphics' (पार्श्वभूमी ग्राफिक्स)</strong> चालू ठेवा, जेणेकरून सर्व रंगीत बॅनर व पावती पूर्ण दिसेल.</span>
      </div>

      {/* ============================================================== */}
      {/* PAGE 1: पदयात्री प्रवेश पत्रिका व पावती (A4 Page 1) */}
      {/* ============================================================== */}
      <div 
        id="padyatri-form-page-1"
        className="padyatri-print-area form-a4-page print:block bg-white max-w-[210mm] mx-auto shadow-2xl print:shadow-none p-4 md:p-6 relative box-border text-[#111827] print:m-0"
        style={{
          fontFamily: "'Poppins', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif"
        }}
      >
        {/* Outer Red Box for Upper Form (Only in Full Form View) */}
        {viewMode === 'full' && (
          <>
            <div className="border-[2px] border-[#e3000f] rounded-xl p-2.5 md:p-3 mb-2 print:mb-1.5 relative">
          
          {/* Header Top Line */}
          <div className="flex items-center justify-between text-[#e3000f] text-[11px] font-bold px-1 mb-0.5">
            <span>स्थापना १९९९</span>
            <span>।। श्री गणेशाय नमः ।। &nbsp;&nbsp;&nbsp;&nbsp; ।। ॐ श्री साईनाथाय नमः ।।</span>
            <span>वर्ष {toDevanagariDigits(mandalYearCount)} वे</span>
          </div>

          {/* Main Title & Logo Area */}
          <div className="flex items-center border-b-[2px] border-[#e3000f] pb-1 mb-1 gap-2 md:gap-3">
            {/* Sai Baba Photo (Red framed) */}
            <div className="w-14 h-18 md:w-16 md:h-20 border-[2px] border-[#e3000f] rounded-lg overflow-hidden flex-shrink-0 bg-red-50 flex items-center justify-center shadow-xs">
              <img 
                src="/saibaba_color_portrait.jpg" 
                alt="Shri Sai Baba" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentNode.innerHTML = '<span class="text-[9px] text-red-600 font-bold text-center">श्री साईनाथ</span>';
                }}
              />
            </div>

            {/* Authentic Mandal Title & Address Lockup Banner */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <img 
                src="/mandal_header_banner.png" 
                alt="श्री साईभजन सांस्कृतिक मंडळ (रजि.)" 
                className="w-full max-h-16 md:max-h-20 object-contain" 
              />
              <div className="text-center text-[#e3000f] text-[8.5px] md:text-[9.5px] font-bold leading-tight mt-0.5">
                <div>(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई.)</div>
                <div>(धर्मदाय विश्वस्त क्र. एफ २२६७०.)</div>
              </div>
            </div>
          </div>

          {/* Form Subheader with Date */}
          <div className="flex items-center justify-between px-1 mb-2">
            <div className="flex-1 text-center">
              <span className="text-base md:text-lg font-extrabold text-[#e3000f] underline decoration-[#e3000f] decoration-2 underline-offset-4 tracking-wider">
                पदयात्री प्रवेश पत्रिका
              </span>
            </div>
            <div className="text-right text-xs font-bold text-[#e3000f] leading-tight">
              <div className="flex items-baseline justify-end">
                <span>दिनांक :</span>
                <span className="text-slate-900 border-b border-red-400 px-2 font-semibold ml-1">
                  {registration.formNumber === 0 
                    ? `${toDevanagariDigits(regDate.day)} / ${toDevanagariDigits(regDate.month)} / ${toDevanagariDigits(regDate.year)}` 
                    : `${regDate.day} / ${regDate.month} / ${regDate.year}`}
                </span>
              </div>
              {registration.formNumber === 0 && (
                <div className="text-slate-900 font-black text-xs md:text-sm tracking-wider mt-0.5 text-right pr-2">
                  विजयादशमी
                </div>
              )}
            </div>
          </div>

          {/* Section: स्वतःची माहिती */}
          <div className="mb-1.5">
            <h2 className="text-xs md:text-sm font-extrabold text-[#e3000f] mb-1 flex items-center">
              <span>स्वतःची माहिती</span>
              <span className="text-[10px] text-slate-500 font-normal ml-2">(Personal Details)</span>
            </h2>

            <div className="flex gap-2.5">
              {/* Left Column: Form Fields */}
              <div className="flex-1 space-y-1 text-xs">
                
                {/* पदयात्रीचे नांव */}
                <div className="flex items-baseline">
                  <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">पदयात्रीचे नांव :</span>
                  <div className="flex-1 border-b border-[#e3000f] pb-0.5 font-bold text-slate-900 tracking-wide text-xs">
                    {registration.fullName}
                    {registration.marathiName && registration.marathiName !== registration.fullName && (
                      <span className="text-slate-700 font-medium ml-1.5">({registration.marathiName})</span>
                    )}
                  </div>
                </div>

                {/* पत्ता */}
                <div className="flex items-baseline">
                  <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">पत्ता :</span>
                  <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-xs">
                    {registration.address || '—'}
                  </div>
                </div>

                {/* पत्ता line 2 (for city / pincode if available) */}
                {(registration.city || registration.pincode) && (
                  <div className="flex items-baseline pl-10">
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-[11px]">
                      {registration.city ? `${registration.city}, ` : ''} 
                      {registration.state ? `${registration.state} ` : ''} 
                      {registration.pincode ? `- ${registration.pincode}` : ''}
                    </div>
                  </div>
                )}

                {/* संपर्क क्रं & घरचा संपर्क क्रं */}
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <div className="flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">संपर्क क्रं. :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-semibold tracking-wider text-xs">
                      {registration.mobileNumber}
                    </div>
                  </div>
                  <div className="flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">घरचा संपर्क क्रं. :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-[11px] truncate">
                      {guardianDetails}
                    </div>
                  </div>
                </div>

                {/* ईमेल / जन्म दिनांक / रक्त गट */}
                <div className="grid grid-cols-12 gap-1.5 pt-0.5">
                  <div className="col-span-5 flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">ईमेल :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 text-[10px] truncate">
                      {registration.email || '—'}
                    </div>
                  </div>
                  <div className="col-span-4 flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">जन्म दिनांक :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-[11px]">
                      {registration.formNumber === 0 && (!registration.dateOfBirth || registration.dateOfBirth === '1838-09-28') ? '—' : (dobDate || '—')}
                    </div>
                  </div>
                  <div className="col-span-3 flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">रक्त गट :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-bold text-center text-xs">
                      {registration.formNumber === 0 && (!registration.bloodGroup || registration.bloodGroup === 'Universal') ? '—' : (registration.bloodGroup || '—')}
                    </div>
                  </div>
                </div>

                {/* आयडी पुरावा & आयडी क्रं */}
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <div className="flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">आयडी पुरावा :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-xs">
                      {registration.idProofType || 'Aadhaar Card'}
                    </div>
                  </div>
                  <div className="flex items-baseline">
                    <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">आयडी क्रं. :</span>
                    <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-semibold tracking-wider text-xs">
                      {registration.idNumber || registration.aadharNumber || '—'}
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column: Photo Box */}
              <div className="w-24 md:w-28 flex-shrink-0 flex flex-col items-center">
                <div className="w-full h-32 md:h-36 border-[2px] border-[#e3000f] rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center p-0.5 shadow-xs">
                  {registration.photoUrl || registration.formNumber === 0 ? (
                    <img 
                      src={registration.photoUrl || '/saibaba_color_portrait.jpg'} 
                      alt={registration.fullName} 
                      className="w-full h-full object-cover rounded-md"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentNode.innerHTML = '<span class="text-[9px] text-red-500 font-bold text-center p-1">फोटो उपलब्ध नाही<br/>(Photo)</span>';
                      }}
                    />
                  ) : (
                    <div className="text-center p-1.5">
                      <span className="text-[10px] text-red-400 font-semibold block">येथे फोटो लावावा</span>
                      <span className="text-[8px] text-slate-400 block mt-0.5">(Passport Photo)</span>
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold text-[#e3000f] mt-0.5">
                  पदयात्री क्रं : {registration.formNumber === 0 ? 'ॐ' : `#${registration.formNumber !== undefined && registration.formNumber !== null ? registration.formNumber : '—'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Section: व्यवसायाची माहिती */}
          <div className="border-t border-red-200 pt-1.5 mb-1.5">
            <h2 className="text-xs md:text-sm font-extrabold text-[#e3000f] mb-1 flex items-center">
              <span>व्यवसायाची माहिती :</span>
              <span className="text-[10px] text-slate-500 font-normal ml-2">(Occupation Details)</span>
            </h2>

            <div className="space-y-1 text-xs">
              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">व्यवसाय :</span>
                <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-xs">
                  {registration.profession || '—'}
                </div>
              </div>

              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">पत्ता :</span>
                <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-xs">
                  {registration.occupationAddress || '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Notes & Form Collector info */}
          <div className="border-t border-red-200 pt-1.5">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">टीप :</span>
                <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-800 text-[11px] truncate">
                  {registration.medicalHistory ? `वैद्यकीय इतिहास: ${registration.medicalHistory}` : (registration.remarks || 'साई सेवा')}
                </div>
              </div>

              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1 text-[11px] md:text-xs">फॉर्म घेणाऱ्याचे नांव :</span>
                <div className="flex-1 border-b border-[#e3000f] pb-0.5 text-slate-900 font-medium text-[11px]">
                  {registration.isVolunteerForm ? 'स्वयंसेवक (Volunteer)' : 'कार्यालयीन नोंदणी'}
                </div>
              </div>
            </div>

            {/* Fee Acknowledgement & Devotee Signature */}
            <div className="flex items-end justify-between mt-2 pt-0.5">
              <div className="text-xs md:text-sm font-extrabold text-[#e3000f] tracking-wide">
                {registration.formNumber === 0 
                  ? "श्रींच्या चरणी समर्पित (फॉर्म क्रं. ॐ - विनामूल्य)" 
                  : "पदयात्री सभासद शुल्क रु. १७००/- मिळाले, धन्यवाद !"}
              </div>
              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold text-xs whitespace-nowrap mr-1.5">पदयात्रीची सही :</span>
                <div className="w-28 border-b-2 border-dashed border-[#e3000f] h-5"></div>
              </div>
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* TEAR LINE / DOTTED CUT LINE */}
        {/* ============================================================== */}
        <div className="relative my-1.5 text-center">
          <div className="border-b-[2px] border-dashed border-[#e3000f] w-full"></div>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2.5 text-[#e3000f] text-[10px] font-bold flex items-center">
            ✂ येथे कापावे (Cut Along The Dotted Line) ✂
          </span>
        </div>
      </>
    )}

        {/* ============================================================== */}
        {/* BOTTOM RECEIPT (पावती) */}
        {/* ============================================================== */}
        <div className={`border-[2px] border-[#e3000f] rounded-xl relative ${viewMode === 'receipt_only' ? 'p-4 md:p-6 my-2 sm:my-4 shadow-sm' : 'p-2.5 md:p-3'}`}>
          
          {/* Receipt Top Line */}
          <div className="flex items-center justify-between text-[#e3000f] text-[11px] font-bold px-1 mb-0.5">
            <span>स्थापना १९९९</span>
            <span>।। श्री गणेशाय नमः ।। &nbsp;&nbsp;&nbsp;&nbsp; ।। ॐ श्री साईनाथाय नमः ।।</span>
            <span>वर्ष {toDevanagariDigits(mandalYearCount)} वे</span>
          </div>

          {/* Receipt Header Banner */}
          <div className="flex items-center border-b-[2px] border-[#e3000f] pb-1 mb-1">
            {/* Small Sai Baba Photo */}
            <div className="w-12 h-14 md:w-14 md:h-16 border-[2px] border-[#e3000f] rounded-lg overflow-hidden flex-shrink-0 bg-red-50 flex items-center justify-center shadow-xs">
              <img 
                src="/saibaba_color_portrait.jpg" 
                alt="Shri Sai Baba" 
                className="w-full h-full object-cover"
              />
            </div>

            {/* Authentic Title & Address Lockup for Receipt */}
            <div className="flex-1 pl-2 md:pl-2.5 flex flex-col justify-center">
              <img 
                src="/mandal_receipt_banner.png" 
                alt="श्री साईभजन सांस्कृतिक मंडळ (रजि.)" 
                className="w-full max-h-11 md:max-h-13 object-contain" 
              />
              <div className="text-center text-[#e3000f] text-[8px] md:text-[9px] font-bold leading-tight mt-0.5">
                <div>(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई.)</div>
                <div>(धर्मदाय विश्वस्त क्र. एफ २२६७०.)</div>
              </div>
            </div>
          </div>

          {/* Event Title Banner */}
          <div className="text-center font-black text-[#e3000f] text-xs md:text-sm tracking-wide">
            भांडुप ते शिर्डी पालखीसह पदयात्रा सोहळा
          </div>
          <div className="text-[#e3000f] text-[10px] font-extrabold flex items-center justify-center space-x-1.5 mt-0.5 mb-1">
            <span>❖ दि. २३ डिसेंबर ते ३१ डिसेंबर ❖</span>
            <span className="bg-red-50 px-1.5 py-0.2 rounded border border-red-200">व्यसनमुक्ती अभियान ❖</span>
          </div>

          {/* Receipt Form Rows */}
          <div className="space-y-1.5 text-xs mt-1.5">
            
            {/* पदयात्री क्रं & दिनांक */}
            <div className="flex items-center justify-between">
              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">पदयात्री क्रं. :</span>
                <span className="font-extrabold text-slate-900 border-b border-[#e3000f] px-2.5 pb-0.5 tracking-wider text-xs">
                  {registration.formNumber === 0 ? 'ॐ' : `#${registration.formNumber !== undefined && registration.formNumber !== null ? registration.formNumber : '—'}`}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">दिनांक :</span>
                <span className="font-semibold text-slate-900 border-b border-[#e3000f] px-2 pb-0.5 text-xs">
                  {registration.formNumber === 0 
                    ? `${toDevanagariDigits(regDate.day)} / ${toDevanagariDigits(regDate.month)} / ${toDevanagariDigits(regDate.year)} विजयादशमी` 
                    : `${regDate.day} / ${regDate.month} / ${regDate.year}`}
                </span>
              </div>
            </div>

            {/* साईभक्त श्री. */}
            <div className="flex items-baseline">
              <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">साईभक्त श्री.</span>
              <div className="flex-1 border-b border-[#e3000f] pb-0.5 font-bold text-slate-900 tracking-wide text-xs">
                {registration.fullName}
                {registration.marathiName && registration.marathiName !== registration.fullName && (
                  <span className="font-medium text-slate-700 ml-1.5">({registration.marathiName})</span>
                )}
              </div>
              <span className="text-[#e3000f] font-bold whitespace-nowrap ml-1.5 text-[11px] md:text-xs">यांजकडून</span>
            </div>

            {/* अक्षरी रु. */}
            <div className="flex items-baseline">
              <span className="text-[#e3000f] font-bold whitespace-nowrap mr-1.5 text-[11px] md:text-xs">अक्षरी रु.</span>
              <div className="flex-1 border-b border-[#e3000f] pb-0.5 font-semibold text-slate-800 text-xs">
                {registration.formNumber === 0 
                  ? "श्रींच्या चरणी समर्पित (विनामूल्य / विहित)" 
                  : "एक हजार सातशे रुपये फक्त (Rupees One Thousand Seven Hundred Only)"}
              </div>
            </div>

            {/* Acknowledgement line */}
            <div className="text-[#e3000f] font-bold text-[11px] md:text-xs pt-0.5">
              {registration.formNumber === 0 
                ? "श्रींच्या चरणी समर्पित (फॉर्म क्रं. ॐ), धन्यवाद !"
                : "पालखीसह पदयात्रा सोहळ्यासाठी सभासद शुल्क मिळाले, धन्यवाद !"}
            </div>

            {/* Amount Box & Signatures Row */}
            <div className="flex items-center justify-between pt-0.5">
              {/* Red Amount Box */}
              <div className="flex items-center">
                <div className="bg-[#e3000f] text-white font-extrabold text-sm md:text-base px-3 py-0.5 rounded-lg shadow-sm border border-red-700">
                  {registration.formNumber === 0 ? "विनामूल्य (ॐ)" : "रु. १७००/-"}
                </div>
                {registration.paymentStatus === 'Completed' && (
                  <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center">
                    <CheckCircle className="w-3 h-3 mr-0.5 text-emerald-600" /> {registration.formNumber === 0 ? "समर्पित" : "भरणा पूर्ण (Paid)"}
                  </span>
                )}
              </div>

              {/* Signatures */}
              <div className="flex flex-col items-end text-xs">
                <div className="flex items-baseline">
                  <span className="text-[#e3000f] font-bold mr-1 text-[11px]">वसुल करणार :</span>
                  <div className="w-24 md:w-28 border-b border-[#e3000f] h-3.5 relative flex items-center justify-center">
                    <img 
                      src={registration?.collectorSignatureUrl || "/vasul_karnara_signature.png"} 
                      alt="वसुल करणार सही" 
                      className="absolute -top-3.5 md:-top-4 h-7 md:h-9 object-contain pointer-events-none" 
                    />
                  </div>
                </div>
                <div className="text-[10px] text-slate-900 font-bold mt-0.5 text-right w-full pr-2">
                  ({registration?.collectorMarathiName || "मनिष परब"})
                </div>
              </div>
            </div>

          </div>

          {/* Red Footer Bar */}
          <div className="bg-[#e3000f] text-white rounded-lg p-1.5 text-center mt-2 shadow-xs">
            <div className="text-[11px] md:text-xs font-bold tracking-wide">
              {padyatraStartDate}
            </div>
            {bhandaraDate && bhandaraDate.trim() !== '' && (
              <div className="text-[10px] md:text-[11px] font-semibold mt-0.5 text-amber-100">
                श्री सत्यनारायणाची महापुजा व श्री साई भंडारा - {bhandaraDate.includes('रोजी') ? bhandaraDate : `${bhandaraDate} रोजी`}
              </div>
            )}
          </div>

          {/* Mandal Contacts with Names in Marathi */}
          <div className="mt-1 pt-0.5 border-t border-red-200">
            <div className="text-center text-[9px] md:text-[9.5px] font-extrabold text-[#e3000f] mb-0.5">
              संपर्क
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 print:grid-cols-4 gap-x-2 gap-y-0.5 text-[7.5px] md:text-[8px] print:text-[7.5px] text-center font-bold text-[#e3000f] leading-tight">
              <div>प्रदिप (भाई) सुर्वे : <span className="font-semibold text-slate-800">9869 983 860</span></div>
              <div>सुधीर (भाऊ) राणे : <span className="font-semibold text-slate-800">9967 439 231</span></div>
              <div>प्रसाद कोकाटे : <span className="font-semibold text-slate-800">9892 919 069</span></div>
              <div>नितीन गायचोर : <span className="font-semibold text-slate-800">8108 844 922</span></div>
              <div>प्रशांत घोरपडे : <span className="font-semibold text-slate-800">9820 698 203</span></div>
              <div>सचिन धुमाळ : <span className="font-semibold text-slate-800">9833 604 163</span></div>
              <div>प्रफुल्ल खानविलकर : <span className="font-semibold text-slate-800">7506 316 166</span></div>
              <div>सुधीर सावंत : <span className="font-semibold text-slate-800">7666 017 901</span></div>
              <div>अतुल कांबळे : <span className="font-semibold text-slate-800">8433 706 772</span></div>
              <div>अविनाश कोकाटे : <span className="font-semibold text-slate-800">9819 640 501</span></div>
              <div>संतोष (दादा) दहितुले : <span className="font-semibold text-slate-800">8169 793 493</span></div>
              <div>नितीन देवरुखकर : <span className="font-semibold text-slate-800">9867 111 490</span></div>
            </div>
          </div>

        </div>
      </div>

      {/* ============================================================== */}
      {/* PAGE BREAK (Prints as Page 2 in PDF/Printer) */}
      {/* ============================================================== */}
      <div className="page-break my-4 print:my-0"></div>

      {/* ============================================================== */}
      {/* PAGE 2: प्रतिज्ञा व व्यसनमुक्ती अभियान */}
      {/* ============================================================== */}
      <div 
        id="padyatri-form-page-2"
        className="padyatri-print-area form-a4-page print:block bg-white max-w-[210mm] mx-auto shadow-2xl print:shadow-none p-5 md:p-7 relative box-border text-[#111827] print:m-0 flex flex-col justify-between"
        style={{
          fontFamily: "'Poppins', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif"
        }}
      >
        <div>
          {/* Top Pill Header: प्रतिज्ञा */}
          <div className="text-center mb-3">
            <span className="inline-block bg-[#e3000f] text-white text-sm md:text-base font-black px-6 py-1 rounded-full shadow-sm tracking-widest">
              प्रतिज्ञा
            </span>
          </div>

          {/* 9 Rules List (१ ते ९ नियम) */}
          <ol className="space-y-2 text-xs md:text-sm text-[#e3000f] font-bold leading-relaxed pr-2 list-none">
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">१.</span>
              <span>मी साईबाबांचा अनन्य दास असून मी श्री साईभजन सांस्कृतिक मंडळाच्या पदयात्रेत सहभागी होऊ इच्छितो.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">२.</span>
              <span>मी नित्यनियमाने पालखी घेण्यास प्रयत्न करेन व बाबांच्या नामस्मरणात व भजनात वेळ घालवीन.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">३.</span>
              <span>मी पालखी सोहळ्यात मद्यपान, अंमली पदार्थांचे सेवन (चरस, गांजा, गर्द वगैरे) करणार नाही. तसेच धुम्रपान व तंबाखू सेवन करणार नाही.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">४.</span>
              <span>मी श्री साईभजन सांस्कृतिक मंडळ व मंडळासाठी पुरस्कृत असलेली संस्था किंवा कंपनीच्या व्यतिरिक्त कोणत्याही वैयक्तिक पक्षाची, मंडळाची संस्थेची अथवा कंपनीची जाहीरात करणार नाही.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">५.</span>
              <span>पालखी सोहळ्यादरम्यान देण्यात येणारे भोजन हा साईप्रसाद समजून त्याबाबत कोणत्याही प्रकारची तक्रार न करता सेवन करीन. तसेच त्याव्यतिरिक्त इतरत्र कोठेही खाणार नाही.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">६.</span>
              <span>मी मंडळाने नियोजलेल्या दोन निशाणांपैकी पुढील निशाणाच्यापुढे जाणार नाही. तसेच शेवटच्या सांकेतिक निशाणाच्या मागे राहणार नाही.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">७.</span>
              <span>मी पदयात्रे दरम्यान चप्पल (स्लीपर) घालूनच चालीन.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">८.</span>
              <span>मी वैयक्तिक आवश्यक वस्तू उदा. बॅटरी, टॉवेल, चादर, झोळी, कानटोपी, स्वेटर, पाण्याची बाटली, इत्यादी न विसरता सोबत घेईन.</span>
            </li>
            <li className="flex items-start">
              <span className="font-black mr-2 text-sm md:text-base">९.</span>
              <span>मंडळाकडुन वेळोवेळी येणारे SMS आणि त्याद्वारे येणारी माहिती व सुचना मला मान्य असतील.</span>
            </li>
          </ol>

          {/* Undertaking Declaration */}
          <div className="mt-3 pt-1 text-center text-xs md:text-sm font-extrabold text-[#e3000f] leading-normal">
            वरील सर्व नियम मला मान्य आहेत. त्याचे जर उल्लंघन झाले तर उपरोक्त मंडळ जो निर्णय घेईल तो मला मान्य असेल.
          </div>

          {/* Signature Line */}
          <div className="flex justify-end mt-4 pr-6">
            <div className="text-right">
              <span className="text-[#e3000f] font-black text-xs md:text-sm block mb-0.5">सही</span>
              <div className="w-40 border-b-2 border-dashed border-[#e3000f]"></div>
              <span className="text-[10px] text-slate-600 font-medium block mt-0.5">({registration.fullName})</span>
            </div>
          </div>
        </div>

        {/* Dotted Cut Line */}
        <div className="my-3">
          <div className="border-b-[2px] border-dashed border-[#e3000f] w-full"></div>
        </div>

        {/* व्यसनमुक्ती अभियान */}
        <div className="pb-2">
          <div className="text-center mb-2">
            <h3 className="text-base md:text-lg font-black text-[#e3000f] tracking-wide underline decoration-[#e3000f] decoration-2 underline-offset-4">
              महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान
            </h3>
          </div>

          <div className="space-y-2 text-xs md:text-sm text-[#e3000f] font-bold leading-relaxed px-2 text-justify">
            <p className="font-black text-sm">श्री साईभक्त यांस,</p>
            <p>
              श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
            </p>
            <div className="border border-[#e3000f] bg-red-50/50 rounded-lg p-2 text-center my-1">
              <p className="text-[#e3000f] font-black text-xs md:text-sm italic">
                “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे<br />आणि जीवन व्यसनमुक्त असावे”
              </p>
            </div>
            <p>
              आपण श्री साईबाबांच्या पदयात्रा सोहळ्यात सामील होत आहात ही आनंदाची गोष्ट आहे. हा सोहळा कसा यशस्वी होईल व पालखी सोहळ्यास कोठेही गालबोट लागणार नाही ही आपणा सर्व साई भक्तांची जबाबदारी आहे.
            </p>
            <p>
              भाविक जनता पदयात्रेकरुला आदराने पाया पडून त्याला साईस्वरुप समजतात तरी त्यांच्या श्रद्धेस कोणत्याही प्रकारची ठेच पोहचू नये यासाठी मंडळाने दिलेले नियम बाबांची आज्ञा समजून कटाक्षाने पालन करावे.
            </p>
            <p>
              कोणत्याही प्रकारचा जिद्दीपणा व हेकेखोरपणा न करता कार्यकारी पदाधिकाऱ्यांनी घेतलेला निर्णय ही साईंची आज्ञा मानावी.
            </p>
          </div>

          {/* Signoff */}
          <div className="text-right mt-6 pr-4 flex flex-col items-end">
            <p className="text-[#e3000f] font-bold text-sm md:text-base">आपले,</p>
            <p className="text-[#e3000f] font-black text-base md:text-lg tracking-wide mt-1">
              श्री साईभजन सांस्कृतिक मंडळ
            </p>
          </div>
        </div>

      </div>

      {/* Print Specific CSS to ensure clean 2-page print without clipping or blank pages */}
      <style dangerouslySetInnerHTML={{ __html: `
        @page {
          size: A4 portrait;
          margin: 0;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: visible !important;
          }
          .no-print, .no-print * {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .padyatri-print-area {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .page-break {
            display: none !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .form-a4-page {
            box-sizing: border-box !important;
            max-width: 210mm !important;
            width: 210mm !important;
            box-shadow: none !important;
            margin: 0 auto !important;
            padding: 4.5mm 7mm !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            height: auto !important;
            min-height: 280mm !important;
            max-height: 296mm !important;
            overflow: hidden !important;
          }
          #padyatri-form-page-1 {
            page-break-before: auto !important;
            break-before: auto !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          #padyatri-form-page-2 {
            page-break-before: always !important;
            break-before: page !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}} />
    </div>
  );
}
