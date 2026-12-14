import toast from 'react-hot-toast';
import React, { useState, useEffect, useRef } from 'react';
import useSEO from '../hooks/useSEO';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';
import { Printer, FileText, RotateCcw, Clock, AlertTriangle, CheckCircle2, ShieldCheck, Lock, ExternalLink, Download } from 'lucide-react';
import LiveCameraCapture from '../components/LiveCameraCapture';
import { getBrowserConfig } from '../utils/browserConfig';
import { compressImageFile } from '../utils/imageCompress';

const CountdownTimer = ({ targetDate, formattedEndDate, onExpire, isPrebooked = false }) => {
  const { t } = useTranslation();
  const [timeLeft, setTimeLeft] = useState(() => {
    const target = targetDate || "2026-12-01T07:00:00+05:30";
    const distance = new Date(target).getTime() - Date.now();
    if (isNaN(distance) || distance <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isClosed: true };
    }
    return {
      days: Math.floor(distance / (1000 * 60 * 60 * 24)),
      hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((distance % (1000 * 60)) / 1000),
      isClosed: false
    };
  });

  useEffect(() => {
    const target = targetDate || "2026-12-01T07:00:00+05:30";
    const updateCountdown = () => {
      const distance = new Date(target).getTime() - Date.now();
      if (isNaN(distance) || distance <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isClosed: true });
        if (onExpire) onExpire();
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
        isClosed: false
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [targetDate, onExpire]);

  if (timeLeft.isClosed) {
    return (
      <div className="w-full mt-6 bg-white rounded-2xl p-5 shadow-xl border-2 border-red-300 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 text-red-600 font-extrabold text-base md:text-lg bg-red-50 px-6 py-2.5 rounded-xl border border-red-200">
          <Clock className="w-5 h-5 text-red-600" />
          <span>{isPrebooked ? 'आरक्षित मुदत संपली (Reserved Period Ended)' : 'नोंदणी बंद (Registration Closed)'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-6 bg-white rounded-2xl p-4 md:p-5 shadow-xl border-2 border-amber-300 flex flex-col items-center text-center">
      <div className="text-red-700 text-xs md:text-sm font-bold uppercase tracking-widest mb-3 flex items-center justify-center gap-1.5">
        <Clock className="w-4 h-4 md:w-5 md:h-5 text-red-600 animate-pulse" />
        <span>{isPrebooked ? 'आरक्षित क्रमांक नोंदणी समाप्तीची वेळ (Reserved ID Closes In)' : t('registration.closesIn', 'नोंदणी समाप्तीची वेळ (Registration Closes In)')}</span>
      </div>

      <div className="flex items-center justify-center gap-1.5 sm:gap-3 md:gap-4 my-1">
        {/* Days */}
        <div className="flex flex-col items-center">
          <div className="w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-amber-400 font-mono font-black text-xl sm:text-2xl md:text-3xl rounded-xl sm:rounded-2xl shadow-md flex items-center justify-center border-2 border-amber-400/40 tabular-nums">
            {String(timeLeft.days).padStart(2, '0')}
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-slate-700 mt-1 uppercase tracking-wider">
            दिवस <span className="hidden sm:inline">/ Days</span>
          </span>
        </div>

        <span className="text-xl sm:text-2xl md:text-3xl font-black text-slate-400 -mt-5">:</span>

        {/* Hours */}
        <div className="flex flex-col items-center">
          <div className="w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-amber-400 font-mono font-black text-xl sm:text-2xl md:text-3xl rounded-xl sm:rounded-2xl shadow-md flex items-center justify-center border-2 border-amber-400/40 tabular-nums">
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-slate-700 mt-1 uppercase tracking-wider">
            तास <span className="hidden sm:inline">/ Hours</span>
          </span>
        </div>

        <span className="text-xl sm:text-2xl md:text-3xl font-black text-slate-400 -mt-5">:</span>

        {/* Minutes */}
        <div className="flex flex-col items-center">
          <div className="w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-amber-400 font-mono font-black text-xl sm:text-2xl md:text-3xl rounded-xl sm:rounded-2xl shadow-md flex items-center justify-center border-2 border-amber-400/40 tabular-nums">
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-slate-700 mt-1 uppercase tracking-wider">
            मिनिटे <span className="hidden sm:inline">/ Mins</span>
          </span>
        </div>

        <span className="text-xl sm:text-2xl md:text-3xl font-black text-slate-400 -mt-5">:</span>

        {/* Seconds */}
        <div className="flex flex-col items-center">
          <div className="w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-amber-400 font-mono font-black text-xl sm:text-2xl md:text-3xl rounded-xl sm:rounded-2xl shadow-md flex items-center justify-center border-2 border-amber-400/40 tabular-nums">
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-slate-700 mt-1 uppercase tracking-wider">
            सेकंद <span className="hidden sm:inline">/ Secs</span>
          </span>
        </div>
      </div>

      {formattedEndDate && (
        <div className="text-[11px] md:text-xs text-slate-600 font-medium mt-3 bg-amber-50 px-3.5 py-1 rounded-full border border-amber-200/80 inline-flex items-center gap-1.5">
          <span>{isPrebooked ? 'आरक्षित क्रमांक अंतिम मुदत (Reserved ID Closes On):' : t('registration.closesOn', 'नोंदणी अंतिम मुदत (Closes On):')}</span>
          <span className="font-bold text-red-900">{formattedEndDate}</span>
        </div>
      )}
    </div>
  );
};


export default function RegistrationPage({ isCashier = false, isVolunteerForm = false, isSaiBaba: isSaiBabaProp = false }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const path = location.pathname.toLowerCase();
  const isSaiBabaAttempt = isSaiBabaProp || 
    path.includes('saibaba') || 
    path.includes('/om') ||
    path === '/om' ||
    searchParams.get('saibaba') === 'true' ||
    searchParams.get('om') === 'true';

  useEffect(() => {
    if (isSaiBabaAttempt) {
      navigate('/register', { replace: true });
    }
  }, [isSaiBabaAttempt, navigate]);

  // Form 0 is permanently reserved and locked. Public submissions are completely disabled.
  const isSaiBaba = false;

  useEffect(() => {
    if (isSaiBaba) {
      document.title = "श्री साईबाबा विशेष नोंदणी (फॉर्म क्रं. ॐ) - Padyatra 2026";
    } else {
      document.title = isCashier ? "New Cash Registration" : "Registration - Padyatra 2026";
    }
  }, [isCashier, isSaiBaba]);

  // Prevent accidental pull-to-refresh on mobile browsers (Samsung Internet / Android Chrome / WA4A) while filling the form
  useEffect(() => {
    const prevHtml = document.documentElement.style.overscrollBehaviorY;
    const prevBody = document.body.style.overscrollBehaviorY;
    document.documentElement.style.overscrollBehaviorY = 'contain';
    document.body.style.overscrollBehaviorY = 'contain';
    return () => {
      document.documentElement.style.overscrollBehaviorY = prevHtml;
      document.body.style.overscrollBehaviorY = prevBody;
    };
  }, []);
  
  // State for form configuration
  const [formFields, setFormFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(true);

  // State for form data
  const [formData, setFormData] = useState({});
  const [dynamicData, setDynamicData] = useState({});
  const [files, setFiles] = useState({});
  const [errors, setErrors] = useState({});
  
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showInstructionModal, setShowInstructionModal] = useState(false);
  const [instructionPdfLang, setInstructionPdfLang] = useState('mr'); // 'mr' or 'en'
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [submittedRegistration, setSubmittedRegistration] = useState(null);
  
  // Registration Status
  const [registrationStatus, setRegistrationStatus] = useState('OPEN');
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [serverTerms, setServerTerms] = useState('');
  const [registrationEndDate, setRegistrationEndDate] = useState(null);
  const [marathiNameEdited, setMarathiNameEdited] = useState(false);
  const [currentFee, setCurrentFee] = useState(10);
  const [feeSlabs, setFeeSlabs] = useState([]);
  const [activeSlab, setActiveSlab] = useState(null);

  // Hardcoded OTP field since it's required for auth logic
  const [otp, setOtp] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [cooldownPhone, setCooldownPhone] = useState('');
  const [existingRegModal, setExistingRegModal] = useState(null);
  const lastOtpRequestedPhoneRef = useRef('');

  // Reserved-Aadhaar Gate state when REGISTRATION_STATUS === 'PREBOOKED_ONLY'
  const [prebookingAadhar, setPrebookingAadhar] = useState('');
  const [prebookingVerified, setPrebookingVerified] = useState(false);
  const [checkingPrebooking, setCheckingPrebooking] = useState(false);
  const [prebookingError, setPrebookingError] = useState('');

  const verifyPrebookingAadhar = async (rawValue) => {
    const clean = String(rawValue !== undefined ? rawValue : prebookingAadhar).replace(/[^0-9]/g, '').slice(0, 12);
    setPrebookingAadhar(clean);
    setPrebookingError('');
    if (clean.length !== 12) {
      const msg = 'कृपया अचूक १२ अंकी आधार क्रमांक प्रविष्ट करा (Please enter a valid 12-digit Aadhaar number).';
      setPrebookingError(msg);
      toast.error(msg);
      return;
    }

    setCheckingPrebooking(true);
    try {
      const res = await fetch('/api/registrations/check-prebooking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aadharNumber: clean })
      });
      const data = await res.json();
      if (data.success && data.allowed) {
        setPrebookingVerified(true);
        setPrebookingError('');
        // Pre-fill idNumber in formData / dynamicData based on field schema
        const idField = formFields.find(f => f.name === 'idNumber');
        if (!idField || idField.isCore) {
          setFormData(prev => ({ 
            ...prev, 
            idNumber: clean,
            fullName: prev.fullName || data.devoteeName || '',
            mobileNumber: prev.mobileNumber || data.mobileNumber || ''
          }));
        } else {
          setDynamicData(prev => ({ ...prev, idNumber: clean }));
          setFormData(prev => ({
            ...prev,
            fullName: prev.fullName || data.devoteeName || '',
            mobileNumber: prev.mobileNumber || data.mobileNumber || ''
          }));
        }
        toast.success(data.message || 'आधार क्रमांक आरक्षित यादीत सत्यापित झाला आहे!');
      } else {
        if (data.hasPendingPayment || data.alreadyPaid) {
          setExistingRegModal(data);
          return;
        }
        const msg = data.message || 'हा आधार क्रमांक आरक्षित यादीत आढळला नाही (This Aadhaar number is not in the reserved list).';
        setPrebookingError(msg);
        toast.error(msg);
      }
    } catch (err) {
      console.error('Error verifying reserved Aadhaar:', err);
      const msg = 'आधार पडताळणी करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
      setPrebookingError(msg);
      toast.error(msg);
    } finally {
      setCheckingPrebooking(false);
    }
  };

  // Keep verified reserved Aadhaar synced with form fields even if formFields finish loading after check
  useEffect(() => {
    if (!prebookingVerified || !prebookingAadhar) return;
    const idField = formFields.find(f => f.name === 'idNumber');
    if (!idField || idField.isCore) {
      setFormData(prev => (prev.idNumber === prebookingAadhar ? prev : { ...prev, idNumber: prebookingAadhar }));
    } else {
      setDynamicData(prev => (prev.idNumber === prebookingAadhar ? prev : { ...prev, idNumber: prebookingAadhar }));
    }
  }, [prebookingVerified, prebookingAadhar, formFields]);

  // 10-Minute Cooldown countdown timer for OTP (600 seconds)
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  // Restore active cooldown from sessionStorage if page reloaded
  useEffect(() => {
    try {
      const savedPhone = sessionStorage.getItem('otpCooldownPhone');
      const savedExpiry = sessionStorage.getItem('otpCooldownExpiry');
      if (savedPhone && savedExpiry) {
        const remaining = Math.ceil((parseInt(savedExpiry, 10) - Date.now()) / 1000);
        if (remaining > 0) {
          setCooldownPhone(savedPhone);
          setOtpCooldown(remaining);
          lastOtpRequestedPhoneRef.current = savedPhone;
        } else {
          sessionStorage.removeItem('otpCooldownPhone');
          sessionStorage.removeItem('otpCooldownExpiry');
        }
      }
    } catch (e) {}
  }, []);

  const startOtpCooldown = (phone, seconds = 600) => {
    setOtpCooldown(seconds);
    setCooldownPhone(phone);
    try {
      const expiry = Date.now() + seconds * 1000;
      sessionStorage.setItem('otpCooldownPhone', phone);
      sessionStorage.setItem('otpCooldownExpiry', String(expiry));
    } catch (e) {}
  };

  const formatCooldown = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const verifyOTP = async (codeToVerify) => {
    const code = codeToVerify || otp;
    const cleanCode = String(code || '').trim();
    if (!cleanCode || cleanCode.length !== 6) {
      toast.error("कृपया ६ अंकी ओटीपी प्रविष्ट करा (Please enter a valid 6-digit OTP).");
      return;
    }
    const phone = formData.mobileNumber;
    if (!phone) {
      toast.error("Please enter a mobile number first.");
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await fetch('/api/registrations/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobileNumber: phone,
          otp: cleanCode
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsOtpVerified(true);
        toast.success("🎉 व्हॉट्सॲप नंबर पडताळणी यशस्वी! (Mobile verified successfully!)");
      } else {
        toast.error(data.message || "Invalid OTP (अवैध ओटीपी).");
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
      toast.error("Error verifying OTP. Please try again.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  useEffect(() => {
    fetchStatusAndFields();
    const params = new URLSearchParams(location.search);
    const volunteerId = params.get('volunteerId');
    if (volunteerId) {
      console.log('Volunteer link active for form:', volunteerId);
    }
  }, [location]);

  // Registration end date formatting for user readability
  const formattedEndDate = React.useMemo(() => {
    const defaultDate = registrationStatus === 'PREBOOKED_ONLY' ? "2026-12-01T07:00:00+05:30" : "2026-12-21T06:00:00+05:30";
    const dateToFormat = registrationEndDate || defaultDate;
    try {
      const d = new Date(dateToFormat);
      return d.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      });
    } catch (e) {
      return registrationStatus === 'PREBOOKED_ONLY' ? "1 Dec 2026, 07:00 AM" : "21 Dec 2026, 06:00 AM";
    }
  }, [registrationEndDate, registrationStatus]);

  // Real-time Marathi Name Transliteration
  useEffect(() => {
    const fullNameField = formFields.find(f => f.name === 'fullName');
    if (!fullNameField || marathiNameEdited) return;

    const fullNameVal = fullNameField.isCore ? formData.fullName : dynamicData.fullName;
    if (!fullNameVal || fullNameVal.trim() === '') {
      // Clear marathi name if english is cleared
      const marathiField = formFields.find(f => f.name === 'marathiName');
      if (marathiField) {
        if (marathiField.isCore) {
          setFormData(prev => ({ ...prev, marathiName: '' }));
        } else {
          setDynamicData(prev => ({ ...prev, marathiName: '' }));
        }
      }
      return;
    }

    const timer = setTimeout(() => {
      const marathiField = formFields.find(f => f.name === 'marathiName');
      if (marathiField) {
        fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(fullNameVal)}&itc=mr-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`)
          .then(res => res.json())
          .then(data => {
            if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1] && data[1][0][1][0]) {
              // Extract and combine the first suggested translation for all words
              const marathiText = data[1].map(wordData => wordData[1][0]).join(' ');
              if (marathiField.isCore) {
                setFormData(prev => ({ ...prev, marathiName: marathiText }));
              } else {
                setDynamicData(prev => ({ ...prev, marathiName: marathiText }));
              }
            }
          })
          .catch(err => console.error("Transliteration error:", err));
      }
    }, 600); // 600ms debounce

    return () => clearTimeout(timer);
  }, [formData.fullName, dynamicData.fullName, formFields, marathiNameEdited]);

  const fetchStatusAndFields = async () => {
    try {
      const statusRes = await fetch('/api/registrations/status');
      const statusData = await statusRes.json();
      if (statusData.success) {
        setRegistrationStatus(statusData.status);
        if (statusData.terms) setServerTerms(statusData.terms);
        if (statusData.endDate) setRegistrationEndDate(statusData.endDate);
      }

      try {
        const priceRes = await fetch('/api/payment/price');
        const priceData = await priceRes.json();
        if (priceData.success) {
          if (priceData.price) setCurrentFee(priceData.price);
          if (priceData.allSlabs) setFeeSlabs(priceData.allSlabs);
          if (priceData.currentSlab) setActiveSlab(priceData.currentSlab);
        }
      } catch (e) {
        console.error('Failed to fetch fee slabs:', e);
      }
    } catch (err) {
      console.error('Failed to fetch status or count:', err);
    }
    setLoadingStatus(false);
    
    // Continue fetching fields
    fetchFormFields();
  };

  const fetchFormFields = async () => {
    try {
      const res = await fetch('/api/registrations/form-fields');
      const data = await res.json();
      if (data.success) {
        setFormFields(data.data);
        
        // Initialize state based on fields
        const initialForm = {};
        const initialDynamic = {};
        data.data.forEach(field => {
          const defaultVal = (field.type === 'select' && Array.isArray(field.options) && field.options.length === 1)
            ? field.options[0]
            : '';
          if (field.isCore && field.type !== 'file') {
            initialForm[field.name] = defaultVal;
          } else if (!field.isCore && field.type !== 'file') {
            initialDynamic[field.name] = defaultVal;
          }
        });

        if (isSaiBaba) {
          initialForm.fullName = 'Shri Sainath Maharaj';
          initialForm.marathiName = 'श्री साईनाथ महाराज';
          initialForm.dateOfBirth = '';
          initialForm.bloodGroup = '';
          initialForm.mobileNumber = '';
          initialForm.homeContactNumber = '';
          initialForm.address = 'श्री साईबाबा संस्थान समाधी मंदिर, मु. पो. शिर्डी, ता. राहाता, जि. अहमदनगर - ४२३१०९ / श्री साईभजन सांस्कृतिक मंडळ, २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८';
          initialForm.profession = 'ईश्वर सेवा व मार्गदर्शन (Divine Guide & Universal Seva)';
          initialForm.occupationAddress = 'शिर्डी, महाराष्ट्र';
          initialForm.idProofType = 'Special';
          initialForm.idNumber = 'SAIBABA-0';
        }

        setFormData(initialForm);
        setDynamicData(initialDynamic);
      }
    } catch (error) {
      console.error('Error fetching form fields:', error);
    }
    setLoadingFields(false);
  };

  const handleInputChange = (e, field) => {
    let val = e.target.value;

    if (field.name === 'idNumber') {
      val = val.replace(/[^0-9]/g, '').slice(0, 12);
    } else if (field.name === 'mobileNumber' || field.name === 'guardianMobileNumber') {
      val = val.replace(/[^0-9]/g, '').slice(0, 10);
    }

    if (field.isCore) {
      setFormData({ ...formData, [field.name]: val });
    } else {
      setDynamicData({ ...dynamicData, [field.name]: val });
    }

    if (field.name === 'marathiName') {
      setMarathiNameEdited(true);
    }

    if (field.name === 'mobileNumber' && !isCashier && !isSaiBaba) {
      if (val !== formData.mobileNumber) {
        setIsOtpVerified(false);
      }
      if (val.length === 10) {
        setOtpSent(true);
        if (lastOtpRequestedPhoneRef.current !== val && (cooldownPhone !== val || otpCooldown <= 0)) {
          requestOTP(val);
        }
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const formElements = Array.from(document.querySelectorAll('input:not([type="hidden"]), select, textarea, button'));
      const index = formElements.indexOf(e.target);
      if (index > -1 && index < formElements.length - 1) {
        formElements[index + 1].focus();
      }
    }
  };

  const handleSelectChange = (value, field) => {
    if (field.isCore) {
      setFormData(prev => ({ ...prev, [field.name]: value }));
    } else {
      setDynamicData(prev => ({ ...prev, [field.name]: value }));
    }
  };

  const handleFileChange = async (e, field) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    const maxDimension = field.name.toLowerCase().includes('photo') ? 1000 : 1400;
    const optimized = await compressImageFile(rawFile, { maxDimension, quality: 0.82 });
    setFiles((prev) => ({ ...prev, [field.name]: optimized }));
    setErrors((prev) => ({ ...prev, [field.name]: null }));
  };

  const handleBlur = (field) => {
    let val = field.isCore ? formData[field.name] : dynamicData[field.name];
    if (field.type === 'file') val = files[field.name];
    
    let isRequired = field.validations?.required;
    if (field.name === 'email') {
      isRequired = false;
    }
    if (isCashier && (field.name === 'mobileNumber' || field.name === 'email')) {
      isRequired = false;
    }
    if (isSaiBaba && (field.name === 'mobileNumber' || field.name === 'email' || field.type === 'file')) {
      isRequired = false;
    }

    let error = null;
    if (isRequired && (!val || (typeof val === 'string' && val.trim() === ''))) {
      error = `Please fill the required field: ${field.label}.`;
    } else if (field.name === 'mobileNumber' && !isCashier && !isSaiBaba && val && String(val).trim().length === 10) {
      // Smart Auto-Resume: Check if mobile already has a pending or completed registration
      fetch(`/api/registrations/check-mobile?phone=${String(val).trim()}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.exists) {
            setExistingRegModal(data);
          }
        })
        .catch(() => {});
    } else if (field.name === 'idNumber' && !isSaiBaba) {
      if (val && !/^[0-9]{12}$/.test(String(val).trim())) {
        error = 'Aadhaar Card number must be exactly 12 digits (आधार क्रमांक १२ अंकी असावा).';
      } else if (!isCashier && val && /^[0-9]{12}$/.test(String(val).trim())) {
        // Smart Auto-Resume: Check if Aadhaar already registered this year (even in OPEN mode)
        fetch(`/api/registrations/check-aadhar?aadhar=${String(val).trim()}`)
          .then(res => res.json())
          .then(data => {
            if (data && data.exists) {
              setExistingRegModal(data);
            }
          })
          .catch(() => {});
      }
    } else if (field.name === 'guardianMobileNumber' && !isSaiBaba) {
      if (val && !/^[0-9]{10}$/.test(String(val).trim())) {
        error = 'Guardian mobile number must be 10 digits (पालकाचा संपर्क क्रमांक १० अंकी असावा).';
      }
    } else if (val && field.validations?.pattern) {
      if (isSaiBaba && (field.name === 'mobileNumber' || field.name === 'email')) {
        // Skip pattern validation for Sai Baba
      } else {
        const regex = new RegExp(field.validations.pattern);
        if (!regex.test(val)) {
          error = `Invalid format for ${field.label}.`;
        }
      }
    }

    setErrors(prev => ({ ...prev, [field.name]: error }));
    
    if (error) {
      toast.error(error);
    }
  };

  const validateForm = () => {
    if (isSaiBaba) {
      setErrors({});
      return true;
    }

    let isValid = true;
    let newErrors = {};

    for (const field of formFields) {
      let val = field.isCore ? formData[field.name] : dynamicData[field.name];
      if (field.type === 'file') val = files[field.name];

      let isRequired = field.validations?.required;
      if (field.name === 'marathiName' && !isSaiBaba) {
        isRequired = true;
      }
      if (field.name === 'email') {
        isRequired = false;
      }
      if (isCashier && (field.name === 'mobileNumber' || field.name === 'email')) {
        isRequired = false;
      }
      if (isSaiBaba && (field.name === 'mobileNumber' || field.name === 'email' || field.type === 'file')) {
        isRequired = false;
      }

      let error = null;
      if (isRequired && (!val || (typeof val === 'string' && val.trim() === ''))) {
        error = field.name === 'marathiName'
          ? 'कृपया मराठीत पूर्ण नाव प्रविष्ट करा — ओळखपत्रासाठी अनिवार्य आहे (Marathi Name is mandatory).'
          : `Please fill the required field: ${field.label}.`;
      } else if (field.name === 'idNumber' && !isSaiBaba) {
        if (!val || !/^[0-9]{12}$/.test(String(val).trim())) {
          error = 'Aadhaar Card number must be exactly 12 digits (आधार क्रमांक १२ अंकी असावा).';
        }
      } else if (field.name === 'guardianMobileNumber' && !isSaiBaba) {
        if (!val || !/^[0-9]{10}$/.test(String(val).trim())) {
          error = 'Guardian WhatsApp / Mobile number must be 10 digits (पालकाचा संपर्क क्रमांक १० अंकी असावा).';
        }
      } else if (val && field.validations?.pattern) {
        if (isSaiBaba && (field.name === 'mobileNumber' || field.name === 'email')) {
          // Skip pattern validation for Sai Baba
        } else {
          const regex = new RegExp(field.validations.pattern);
          if (!regex.test(val)) {
            error = `Invalid format for ${field.label}.`;
          }
        }
      }

      if (error) {
        newErrors[field.name] = error;
        isValid = false;
      }
    }
    
    setErrors(newErrors);

    if (!isValid) {
      const firstError = Object.values(newErrors).find(e => e !== null);
      if (firstError) toast.error(firstError);
      return false;
    }

    if (!isCashier && !isSaiBaba && !isOtpVerified) {
      toast.error("कृपया आपला व्हॉट्सॲप नंबर ओटीपी प्रविष्ट करून पडताळून घ्या (Please verify your WhatsApp number with OTP).");
      return false;
    }
    return true;
  };

  const requestOTP = async (phone) => {
    const num = phone || formData.mobileNumber;
    if (!num || num.length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number first.");
      return;
    }

    if (cooldownPhone === num && otpCooldown > 0) {
      toast.error(`कृपया प्रतीक्षा करा. पुढील ओटीपी ${formatCooldown(otpCooldown)} मिनिटांनंतर पाठवता येईल (Please wait before requesting next OTP).`);
      return;
    }

    lastOtpRequestedPhoneRef.current = num;
    const aadhar = formData.idNumber || dynamicData.idNumber || prebookingAadhar;
    try {
      const res = await fetch('/api/registrations/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mobileNumber: num,
          aadharNumber: aadhar
        })
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        startOtpCooldown(num, 600); // 10 minutes (600 seconds)
        toast.success("व्हॉट्सॲपवर ओटीपी पाठवला आहे (OTP sent via WhatsApp).", { duration: 4000 });
      } else {
        // Smart Auto-Resume: If mobile already has a pending or completed registration
        if (data.hasPendingPayment || data.alreadyPaid) {
          setExistingRegModal(data);
          return;
        }
        if (data.requiresReservedAadhar) {
          setOtpSent(false);
          setRegistrationStatus('PREBOOKED_ONLY');
          setPrebookingVerified(false);
          setPrebookingError(data.message || '');
          toast.error(data.message || 'कृपया प्रथम आरक्षित आधार क्रमांक तपासा.');
          return;
        }
        if (data.cooldown && data.remainingSeconds) {
          startOtpCooldown(num, data.remainingSeconds);
        }
        toast.error(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error sending OTP. Please try again.");
      setOtpSent(true);
    }
  };

  const handleInitialSubmit = () => {
    if (!termsAccepted || !hasReadTerms) {
      toast.error("कृपया प्रथम पदयात्रेचे सर्व नियम व अटी (प्रतिज्ञा) वाचा आणि मान्य करा (Please read and accept the terms to proceed).");
      setShowTerms(true);
      return;
    }
    if (validateForm()) {
      submitRegistration();
    }
  };

  const submitRegistration = async () => {
    if (!termsAccepted || !hasReadTerms) {
      toast.error("कृपया प्रथम पदयात्रेचे सर्व नियम व अटी (प्रतिज्ञा) वाचा आणि मान्य करा.");
      setShowTerms(true);
      return;
    }

    setLoading(true);
    setShowTerms(false);
    
    try {
      // 1. Submit form data
      const params = new URLSearchParams(window.location.search);
      const volunteerId = params.get('volunteerId');

      // Capture client browser and device configuration
      const browserConfig = getBrowserConfig();

      const payload = {
        ...formData,
        dynamicData: {
          ...(dynamicData || {}),
          browserConfig
        },
        browserConfig,
        otp: isCashier ? 'CASH' : (isSaiBaba ? 'SAIBABA' : otp),
        volunteerId,
        isVolunteerForm,
        isSaiBaba
      };
      
      const endpoint = isCashier 
        ? '/api/admin/registrations/cash' 
        : '/api/registrations';

      const headers = { 'Content-Type': 'application/json' };
      if (isCashier) {
        headers['Authorization'] = `Bearer ${localStorage.getItem('adminToken')}`;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success && Object.keys(files).length > 0) {
        // 2. Upload compressed documents with automatic 3x retry so mobile networks never lose photos
        const formNumber = data.data.formNumber;
        const uploadData = new FormData();
        uploadData.append('registrationId', data.data.id);
        if (formNumber !== null && formNumber !== undefined && formNumber !== '') {
          uploadData.append('formNumber', formNumber);
        }
        
        for (const [key, rawFile] of Object.entries(files)) {
          if (rawFile) {
            const maxDim = key.toLowerCase().includes('photo') ? 1000 : 1400;
            const optimized = await compressImageFile(rawFile, { maxDimension: maxDim, quality: 0.82 });
            uploadData.append(key, optimized);
          }
        }

        let uploadedOk = false;
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const uploadRes = await fetch('/api/upload', {
              method: 'POST',
              body: uploadData
            });
            const uploadJson = await uploadRes.json().catch(() => ({}));
            if (uploadRes.ok && uploadJson.success) {
              uploadedOk = true;
              break;
            }
            console.warn(`[Upload] Attempt ${attempt} failed:`, uploadRes.status, uploadJson.message);
          } catch (uploadErr) {
            console.warn(`[Upload] Attempt ${attempt} network error:`, uploadErr);
          }
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, 800 * attempt));
          }
        }

        if (!uploadedOk) {
          toast.error('फोटो अपलोड होऊ शकला नाही. कृपया पेमेंट पानावर फोटो पुन्हा अपलोड करा.');
        }
      }
      
      if (data.success) {
        setSubmittedRegistration(data.data);
        const targetId = isSaiBaba ? 'om' : data.data.id;

        if (isCashier) {
          // Finalize Cash Payment after upload so ID Card generates properly with photos
          const payRes = await fetch(`/api/admin/registrations/${data.data.id}/pay-cash`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
          });
          const payData = await payRes.json();
          if (payData.success) {
            toast.success("रोख नोंदणी व भरणा यशस्वी! प्रवेश पत्रिका प्रिंट होत आहे...");
            setRegistrationSuccess(true);
            setTimeout(() => {
              navigate(`/registrations/${targetId}/form?autoPrint=true`);
            }, 600);
          } else {
            toast.error(payData.message || 'Payment step failed.');
          }
        } else if (isSaiBaba) {
          toast.success("श्री साईबाबा नोंदणी पूर्ण झाली! प्रवेश पत्रिका प्रिंट होत आहे...");
          setRegistrationSuccess(true);
          setTimeout(() => {
            navigate(`/registrations/${targetId}/form?autoPrint=true`);
          }, 600);
        } else {
          if (data.payToken && data.data?.id) {
            try { sessionStorage.setItem(`saibhajan_pay_token_${data.data.id}`, data.payToken); } catch {}
          }
          toast.success("नोंदणी जतन झाली! पेमेंट पानाकडे पुनर्निर्देशित करत आहे...");
          navigate(`/payment?id=${data.data.id}`, { state: { termsAccepted: true, hasReadTerms: true } });
          return;
        }
      } else {
        if (data.hasPendingPayment && data.registrationId) {
          if (data.payToken) {
            try { sessionStorage.setItem(`saibhajan_pay_token_${data.registrationId}`, data.payToken); } catch {}
          }
          toast.info("आपला फॉर्म आधीच भरलेला आहे! पेमेंट पानाकडे नेत आहोत...");
          setTimeout(() => {
            navigate(`/payment?id=${data.registrationId}`);
          }, 600);
          return;
        }
        if (data.alreadyPaid && data.registrationId) {
          toast.success("आपली नोंदणी आधीच पूर्ण झालेली आहे! पावती डाउनलोड करण्यासाठी OTP पडताळणी करा.");
          setTimeout(() => {
            navigate('/payment');
          }, 600);
          return;
        }
        toast.error(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Registration failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-orange-50/50 p-4 md:p-8 flex flex-col items-center justify-start py-6 md:py-10 relative overscroll-y-contain">
      {/* Top Utility Bar (Language Selector & Home Link & Instructions PDF) */}
      <div className="w-full max-w-4xl flex flex-wrap justify-between items-center mb-3 px-1 gap-2">
        <button
          onClick={() => navigate('/')}
          className="text-xs font-semibold text-red-700 hover:text-red-900 flex items-center gap-1 cursor-pointer bg-white/80 px-3 py-1.5 rounded-full border border-orange-200 shadow-xs transition-colors"
        >
          ← {t('nav.home', 'मुख्य पृष्ठ (Home)')}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setInstructionPdfLang('mr'); setShowInstructionModal(true); }}
            className="text-xs font-bold text-red-700 hover:text-red-900 bg-white border border-red-300 hover:border-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-full shadow-xs flex items-center gap-1 transition-all cursor-pointer"
            title="मराठी माहिती पुस्तिका PDF उघडा"
          >
            <FileText className="w-3.5 h-3.5 text-red-600" />
            <span>मराठी PDF</span>
          </button>
          <button
            type="button"
            onClick={() => { setInstructionPdfLang('en'); setShowInstructionModal(true); }}
            className="text-xs font-bold text-orange-700 hover:text-orange-900 bg-white border border-orange-300 hover:border-orange-500 hover:bg-orange-50 px-2.5 py-1.5 rounded-full shadow-xs flex items-center gap-1 transition-all cursor-pointer"
            title="Open English Information Guide PDF"
          >
            <FileText className="w-3.5 h-3.5 text-orange-600" />
            <span>English PDF</span>
          </button>

          <div className="flex items-center gap-2 bg-white border border-amber-200 px-3 py-1.5 rounded-full shadow-xs">
            <span className="text-xs font-bold text-red-800">भाषा / Lang:</span>
            <select 
              value={i18n.language} 
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="mr">मराठी</option>
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
            </select>
          </div>
        </div>
      </div>

      <Card className="w-full max-w-4xl shadow-lg border-orange-200">
        <CardHeader className={`${isSaiBaba ? 'bg-gradient-to-r from-amber-600 via-orange-600 to-red-600' : 'bg-red-600'} text-white rounded-t-lg p-4 md:p-6 shadow-md`}>
          <div className="flex flex-col items-center justify-center w-full text-center relative">
            {/* Top Invocation Header Bar */}
            <div className="flex items-center justify-between w-full text-[11px] md:text-xs font-bold text-amber-100 pb-2 border-b border-white/20 mb-3 px-1">
              <span>स्थापना १९९९</span>
              <span>।। श्री गणेशाय नमः ।। &nbsp;•&nbsp; ।। ॐ श्री साईनाथाय नमः ।।</span>
              <span>वर्ष २८ वे</span>
            </div>

            {/* Official Mandal Logo & Banner Lockup from Form Print */}
            <div className="w-full bg-white rounded-2xl p-3 md:p-4 mb-4 shadow-xl border-2 border-amber-300 flex items-center justify-between gap-3 text-slate-900">
              {/* Sai Baba Colored Portrait */}
              <div className="w-16 h-20 md:w-20 md:h-24 border-2 border-amber-400 rounded-xl overflow-hidden flex-shrink-0 bg-amber-50 flex items-center justify-center shadow-md">
                <img 
                  src="/saibaba_color_portrait.jpg" 
                  alt="Shri Sainath Maharaj" 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Mandal Calligraphy Banner from Form Print */}
              <div className="flex-1 flex flex-col items-center justify-center px-1">
                <img 
                  src="/mandal_header_banner.png" 
                  alt="श्री साईभजन सांस्कृतिक मंडळ (रजि.)" 
                  className="w-full max-h-14 md:max-h-20 object-contain" 
                />
                <div className="text-center text-[#e3000f] text-[9px] md:text-[10.5px] font-bold leading-tight mt-1">
                  <div>(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई.)</div>
                  <div>(धर्मदाय विश्वस्त क्र. एफ २२६७०.)</div>
                </div>
              </div>
            </div>

            {isSaiBaba && (
              <div className="inline-block bg-white/20 backdrop-blur-xs text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-2 border border-white/30 shadow-sm">
                ।। ॐ श्री साईनाथाय नमः ।। &nbsp;•&nbsp; फॉर्म क्रं. ॐ (Form ॐ) &nbsp;•&nbsp; विजयादशमी
              </div>
            )}

            <CardTitle className="text-2xl md:text-3xl font-extrabold tracking-wide mt-2">
              {isSaiBaba 
                ? "श्री साईबाबा विशेष नोंदणी (फॉर्म क्रं. ॐ)" 
                : (isCashier ? t('registration.cashRegistration', "Cash Registration") : t('registration.formTitle', "पदयात्री प्रवेश पत्रिका"))} 
              <br className="hidden md:block" /> 
              <span className="text-lg md:text-xl font-normal block md:inline mt-1 md:mt-0">
                {isSaiBaba 
                  ? "Shri Sai Baba Dedicated Registration (Form ॐ)" 
                  : t('registration.formSubtitle', "Pilgrim Entry Form")}
              </span>
            </CardTitle>


            <div className="flex flex-col items-center gap-2.5 mt-4">
              <div className="bg-yellow-400 text-red-900 font-extrabold px-6 py-2 rounded-full inline-block text-base md:text-lg shadow-lg border border-yellow-500">
                {isSaiBaba 
                  ? "श्रींच्या चरणी समर्पित (फॉर्म क्रं. ॐ - विनामूल्य)" 
                  : `Registration Fee / प्रवेश शुल्क : ₹${currentFee.toLocaleString('en-IN')}`}
              </div>

              {/* Dynamic Slabs Display */}
              {!isSaiBaba && feeSlabs.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] md:text-xs text-amber-100 font-medium">
                  {feeSlabs.map((slab, idx) => {
                    const isCurrent = activeSlab?.id === slab.id || (!activeSlab && idx === 0);
                    return (
                      <span 
                        key={slab.id || idx}
                        className={`px-2.5 py-0.5 rounded-full border transition-all ${
                          isCurrent 
                            ? 'bg-white text-red-700 font-bold border-white shadow-xs' 
                            : 'bg-red-800/60 text-amber-200 border-white/20'
                        }`}
                      >
                        {slab.label ? slab.label : `मुदत ${idx + 1}`}: ₹{parseInt(slab.fee, 10).toLocaleString('en-IN')}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          
          {!isSaiBaba && (
            <CountdownTimer 
              targetDate={registrationEndDate} 
              formattedEndDate={formattedEndDate} 
              isPrebooked={registrationStatus === 'PREBOOKED_ONLY'}
              onExpire={() => {
                if (registrationStatus === 'PREBOOKED_ONLY') {
                  setRegistrationStatus('OPEN');
                } else {
                  setRegistrationStatus('CLOSED');
                }
              }} 
            />
          )}
        </CardHeader>

        {/* PERSISTENT INSTRUCTION PDF BANNER (Always visible: Prebooked, Open, Closed) */}
        <div className="mx-4 md:mx-6 mt-4 p-3.5 md:p-4 bg-gradient-to-r from-red-50 via-amber-50 to-orange-50 border-2 border-red-300 rounded-2xl shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs md:text-sm font-bold text-red-950 flex flex-wrap items-center gap-2">
                <span>ऑनलाइन फॉर्म माहिती व नियम पुस्तिका</span>
                <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">Official PDF</span>
              </div>
              <div className="text-[11px] md:text-xs text-slate-600 mt-0.5">
                फॉर्म भरण्यापूर्वी आवश्यक कागदपत्रे व नियमांची माहिती येथे वाचा (Instructions & Guidelines)
              </div>
            </div>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 self-stretch lg:self-auto justify-end">
            {/* Marathi PDF Option */}
            <div className="inline-flex items-center rounded-xl border border-red-300 bg-white p-1 shadow-xs flex-1 sm:flex-initial justify-between">
              <Button
                type="button"
                onClick={() => { setInstructionPdfLang('mr'); setShowInstructionModal(true); }}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-3 py-2 rounded-lg shadow-xs transition-all gap-1.5 cursor-pointer flex-1 sm:flex-initial"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>मराठी PDF पहा</span>
              </Button>
              <a
                href="/docs/online_form_information_marathi.pdf"
                target="_blank"
                rel="noopener noreferrer"
                download="Online_Form_Information_Marathi.pdf"
                className="px-2.5 py-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="मराठी PDF डाउनलोड करा"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* English PDF Option */}
            <div className="inline-flex items-center rounded-xl border border-orange-300 bg-white p-1 shadow-xs flex-1 sm:flex-initial justify-between">
              <Button
                type="button"
                onClick={() => { setInstructionPdfLang('en'); setShowInstructionModal(true); }}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-3 py-2 rounded-lg shadow-xs transition-all gap-1.5 cursor-pointer flex-1 sm:flex-initial"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>English PDF</span>
              </Button>
              <a
                href="/docs/online_form_information_english.pdf"
                target="_blank"
                rel="noopener noreferrer"
                download="Online_Form_Information_English.pdf"
                className="px-2.5 py-2 text-slate-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                title="Download English PDF"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
        
        {loadingStatus ? (
          <div className="py-20 text-center text-slate-500 font-medium">Checking registration status...</div>
        ) : !isCashier && !isSaiBaba && registrationStatus === 'CLOSED' ? (
          <CardContent className="py-20 flex flex-col items-center justify-center">
            <div className="bg-red-50 p-8 rounded-2xl border border-red-100 max-w-lg text-center">
              <h2 className="text-2xl font-bold text-red-700 mb-2">Registrations are Closed</h2>
              <p className="text-red-900/70">
                The public registration form for the upcoming Padyatra is currently locked. 
                Please check back later or contact the organizers for more information.
              </p>
            </div>
          </CardContent>
        ) : !isCashier && !isSaiBaba && registrationStatus === 'PREBOOKED_ONLY' && !prebookingVerified ? (
          <CardContent className="py-10 md:py-14 px-4 md:px-8 flex flex-col items-center justify-center">
            <div className="w-full max-w-xl bg-gradient-to-b from-amber-50/90 to-white border-2 border-amber-300 rounded-2xl p-6 md:p-8 shadow-md space-y-5">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center border border-red-200 shadow-xs">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>फक्त आरक्षित आधार क्रमांकांसाठीच नोंदणी (Reserved Aadhaar Only)</span>
                </div>
                <h2 className="text-xl md:text-2xl font-extrabold text-red-800 pt-1">
                  आरक्षित आधार कार्ड पडताळणी
                </h2>
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                  सध्या पदयात्रा २०२६ ची नोंदणी फक्त मंडळाकडे नोंदविलेल्या <strong>आरक्षित (Pre-booked) आधार क्रमांकांसाठीच</strong> सुरू आहे. पुढे जाण्यासाठी कृपया आपला १२ अंकी आधार क्रमांक प्रविष्ट करा.
                  <span className="block text-slate-500 mt-1">
                    (Registrations are currently open ONLY for reserved/pre-booked Aadhaar numbers. Please verify your 12-digit Aadhaar number to proceed.)
                  </span>
                </p>

                {/* Direct Instruction PDF buttons inside Aadhaar verification box */}
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setInstructionPdfLang('mr'); setShowInstructionModal(true); }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 border border-red-200 px-3.5 py-1.5 rounded-full shadow-xs transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-red-600" />
                    <span>📄 मराठी माहिती PDF (Marathi)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setInstructionPdfLang('en'); setShowInstructionModal(true); }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3.5 py-1.5 rounded-full shadow-xs transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-orange-600" />
                    <span>🌐 English Guide (English)</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <Label htmlFor="prebookingAadhar" className="text-red-900 font-bold text-sm block">
                  आधार कार्ड क्रमांक (12-Digit Aadhaar Number) *
                </Label>
                <Input
                  id="prebookingAadhar"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={12}
                  value={prebookingAadhar}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 12);
                    setPrebookingAadhar(digits);
                    if (prebookingError) setPrebookingError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      verifyPrebookingAadhar();
                    }
                  }}
                  placeholder="उदा. 123456789012"
                  className="h-12 text-lg font-mono font-bold tracking-widest text-center bg-white border-2 border-red-200 focus-visible:ring-red-500"
                />
                <div className="flex justify-between items-center text-xs text-slate-500 px-1">
                  <span>अचूक १२ अंकी आधार क्रमांक टाका</span>
                  <span className="font-mono font-bold text-slate-700">{prebookingAadhar.length} / 12</span>
                </div>

                {prebookingError && (
                  <div className="p-3.5 bg-red-50 border border-red-300 rounded-xl text-xs md:text-sm text-red-800 font-semibold leading-relaxed flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{prebookingError}</span>
                  </div>
                )}

                <Button
                  type="button"
                  onClick={() => verifyPrebookingAadhar()}
                  disabled={checkingPrebooking || prebookingAadhar.length !== 12}
                  className="w-full h-12 text-base font-bold bg-red-600 hover:bg-red-700 text-white shadow-md cursor-pointer"
                >
                  {checkingPrebooking ? 'आधार क्रमांक तपासत आहे...' : 'आधार क्रमांक तपासा व पुढे जा (Verify & Continue) →'}
                </Button>
              </div>

              <div className="pt-3 border-t border-amber-200 text-center">
                <p className="text-xs text-slate-600 mb-2">आधीच नोंदणी पूर्ण केली आहे का? (Already registered?)</p>
                <button
                  type="button"
                  onClick={() => navigate('/payment')}
                  className="text-xs font-bold text-red-700 hover:text-red-900 underline cursor-pointer"
                >
                  पावती / ओळखपत्र डाउनलोड किंवा शुल्क भरण्यासाठी येथे क्लिक करा →
                </button>
              </div>
            </div>
          </CardContent>
        ) : registrationSuccess ? (
          <CardContent className="py-20 flex flex-col items-center justify-center">
            <div className="bg-emerald-50 p-8 rounded-2xl border border-emerald-100 max-w-lg text-center shadow-sm">
              <h2 className="text-2xl font-bold text-emerald-700 mb-2">
                {isSaiBaba ? "श्री साईबाबा नोंदणी पूर्ण झाली!" : "Registration Submitted!"}
              </h2>
              {submittedRegistration && (
                <div className="mb-4 inline-block bg-emerald-100 text-emerald-900 font-bold px-4 py-1.5 rounded-full text-sm">
                  फॉर्म क्रं / Form ID: {submittedRegistration.formNumber === 0 ? 'ॐ' : `#${submittedRegistration.formNumber ?? '—'}`}
                </div>
              )}
              <p className="text-emerald-900/80 mb-6 text-base">
                {isSaiBaba 
                  ? "श्री साईबाबा यांच्या चरणी फॉर्म क्रं. ॐ यशस्वीरित्या नोंदणीकृत करण्यात आला आहे."
                  : "Your application has been received and is currently under review by our team."}
              </p>

              {submittedRegistration && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
                  <Button
                    onClick={() => navigate(`/registrations/${isSaiBaba ? 'om' : submittedRegistration.id}/form?autoPrint=true`)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all text-sm gap-2"
                  >
                    <Printer className="w-4 h-4" /> पदयात्री प्रवेश पत्रिका प्रिंट करा (Print Form Now)
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRegistrationSuccess(false);
                      setSubmittedRegistration(null);
                      window.location.reload();
                    }}
                    className="w-full sm:w-auto px-5 py-3.5 border-emerald-300 text-emerald-800 hover:bg-emerald-100 rounded-xl font-semibold text-sm gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> नवीन नोंदणी करा (New Registration)
                  </Button>
                </div>
              )}

              {!isCashier && !isSaiBaba && (
                <div className="bg-white p-4 rounded-xl border border-emerald-200 text-left text-sm text-slate-700">
                  <p className="mb-2"><strong>What happens next?</strong></p>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Our admins will verify your uploaded documents.</li>
                    <li>Once approved, you will receive a WhatsApp message.</li>
                    <li>The message will contain a secure link to complete your payment.</li>
                  </ol>
                </div>
              )}
            </div>
          </CardContent>
        ) : (
          <>
            <CardContent className="space-y-8 mt-6">
              {!isCashier && !isSaiBaba && registrationStatus === 'PREBOOKED_ONLY' && prebookingVerified && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-4 py-3 text-emerald-900 shadow-xs">
                  <div className="flex items-center gap-2 text-xs md:text-sm font-bold">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      आरक्षित आधार क्रमांक सत्यापित: <span className="font-mono">XXXX XXXX {prebookingAadhar.slice(-4)}</span> (Verified Reserved Aadhaar)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPrebookingVerified(false);
                      setPrebookingError('');
                      setIsOtpVerified(false);
                      setOtp('');
                    }}
                    className="text-xs font-bold text-emerald-800 hover:text-red-700 underline cursor-pointer self-start sm:self-auto"
                  >
                    आधार बदला (Change)
                  </button>
                </div>
              )}

              {/* Vyasanmukti & Code of Conduct Notice - Displayed before Personal Information */}
              <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-2 border-amber-300 rounded-2xl p-5 md:p-6 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 text-red-700 font-bold text-base md:text-lg border-b border-amber-200 pb-2.5">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
                  <span>महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान</span>
                </div>
                <p className="text-slate-800 text-xs md:text-sm leading-relaxed text-justify font-medium">
                  श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
                </p>
                <div className="bg-white/90 border border-amber-200 rounded-xl p-3 text-center shadow-xs">
                  <p className="font-serif font-bold text-red-800 text-sm md:text-base tracking-wide">
                    “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे<br className="hidden sm:inline" /> आणि जीवन व्यसनमुक्त असावे”
                  </p>
                </div>
              </div>

              {loadingFields ? (
                <div className="py-12 text-center text-slate-500">Loading form fields...</div>
              ) : (
            Object.entries(
              formFields.reduce((acc, field) => {
                if (!acc[field.group]) acc[field.group] = [];
                acc[field.group].push(field);
                return acc;
              }, {})
            ).map(([groupName, groupFields], idx) => (
              <div key={idx} className="space-y-4">
                <h3 className="text-xl font-bold text-red-700 border-b-2 border-red-200 pb-2">
                  {groupName}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {groupFields.map(field => {
                    const value = field.isCore ? formData[field.name] || '' : dynamicData[field.name] || '';
                    let isRequired = field.validations?.required;
                    if (isCashier && (field.name === 'mobileNumber' || field.name === 'email')) {
                      isRequired = false;
                    }
                    if (isSaiBaba) {
                      isRequired = false; // All inputs non-mandatory for Sai Baba
                    }
                    
                    let translatedLabel = field.label;
                    if (i18n.language === 'mr' && field.label_mr) {
                      translatedLabel = field.label_mr;
                    } else if (i18n.language === 'hi' && field.label_hi) {
                      translatedLabel = field.label_hi;
                    } else {
                      translatedLabel = t(`fields.${field.name}`, field.label);
                    }
                    
                    return (
                      <div key={field.name} className={`space-y-2 ${field.type === 'file' || field.name === 'address' ? 'md:col-span-2' : ''}`}>
                        <Label htmlFor={field.name} className="text-red-900 font-bold">
                          {translatedLabel} {isRequired && '*'}
                        </Label>
                        
                        {field.type === 'select' ? (
                          /* Native <select> avoids Radix Portal scroll-lock / Samsung Internet auto-refresh bug on mobile browsers */
                          <select
                            id={field.name}
                            name={field.name}
                            value={value}
                            onChange={(e) => {
                              handleSelectChange(e.target.value, field);
                              setErrors(prev => ({ ...prev, [field.name]: null }));
                            }}
                            onBlur={() => handleBlur(field)}
                            className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm text-slate-900 bg-white shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 ${errors[field.name] ? 'border-red-500 ring-2 ring-red-500' : 'border-red-200'}`}
                          >
                            <option value="">{`Select ${translatedLabel}`}</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : field.name === 'photoUrl' ? (
                          /* Item #9: Live camera capture only for Passport Photo; remove gallery picker */
                          <LiveCameraCapture 
                            label={translatedLabel}
                            initialPreview={files.photoUrl ? URL.createObjectURL(files.photoUrl) : null}
                            onCapture={(file) => {
                              setFiles(prev => ({ ...prev, photoUrl: file }));
                              setErrors(prev => ({ ...prev, photoUrl: null }));
                            }}
                          />
                        ) : field.type === 'file' ? (
                          <Input 
                            id={field.name} 
                            type="file" 
                            accept="image/*,application/pdf" 
                            onChange={(e) => { handleFileChange(e, field); setErrors(prev => ({ ...prev, [field.name]: null })); }} 
                            onBlur={() => handleBlur(field)}
                            className={`${errors[field.name] ? 'border-red-500 ring-2 ring-red-500' : 'border-red-200 focus-visible:ring-red-500'} bg-white`} 
                          />
                        ) : (
                          <div className={field.name === 'mobileNumber' ? 'flex gap-2' : ''}>
                            <Input 
                              id={field.name} 
                              type={field.type} 
                              value={value} 
                              readOnly={field.name === 'idNumber' && !isCashier && !isSaiBaba && registrationStatus === 'PREBOOKED_ONLY' && prebookingVerified}
                              onChange={(e) => { handleInputChange(e, field); setErrors(prev => ({ ...prev, [field.name]: null })); }} 
                              onBlur={() => handleBlur(field)}
                              onKeyDown={handleKeyDown}
                              placeholder={isSaiBaba && field.name === 'fullName' ? 'Shri Sainath Maharaj' : `Enter ${translatedLabel.toLowerCase()}`} 
                              className={`${errors[field.name] ? 'border-red-500 ring-2 ring-red-500' : (field.name === 'idNumber' && !isCashier && !isSaiBaba && registrationStatus === 'PREBOOKED_ONLY' && prebookingVerified ? 'border-emerald-400 bg-emerald-50/70 text-emerald-950 font-mono font-bold cursor-not-allowed' : 'border-red-200 bg-white')} focus-visible:ring-red-500 ${field.name === 'mobileNumber' ? 'flex-1' : ''}`}
                            />
                          </div>
                        )}
                        
                        {/* Item #2: Helper text under Mobile Number */}
                        {field.name === 'mobileNumber' && (
                          <p className="text-xs text-amber-800 font-semibold mt-1">
                            (Only WhatsApp numbers accepted / फक्त व्हॉट्सॲप नंबर स्वीकारले जातील)
                          </p>
                        )}

                        {/* Item #8: Helper text under Aadhaar Number */}
                        {field.name === 'idNumber' && (
                          <p className="text-xs text-slate-500 font-medium mt-1">
                            (Exactly 12 digits required / अचूक १२ अंकी असावा)
                          </p>
                        )}
                        
                        {field.name === 'mobileNumber' && !isCashier && !isSaiBaba && (
                          isOtpVerified ? (
                            <div className="flex items-center gap-2 mt-3 px-3.5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs font-bold shadow-sm animate-in fade-in duration-300">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>व्हॉट्सॲप नंबर पडताळणी पूर्ण झाली (+91 {formData.mobileNumber} Verified)</span>
                            </div>
                          ) : (Boolean(formData.mobileNumber && formData.mobileNumber.length >= 10) || otpSent) && (
                            <div className="mt-4 p-4 bg-red-50/70 rounded-xl border border-red-200">
                              <Label htmlFor="otp" className="text-red-950 font-bold text-sm block mb-2">Enter OTP (ओटीपी टाका) *</Label>
                              <div className="flex items-center gap-2 max-w-sm">
                                <Input 
                                  id="otp" 
                                  value={otp} 
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                                    setOtp(val);
                                    if (val.length === 6) {
                                      verifyOTP(val);
                                    }
                                  }} 
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      verifyOTP();
                                    } else {
                                      handleKeyDown(e);
                                    }
                                  }}
                                  placeholder="Enter 6-digit OTP" 
                                  maxLength={6}
                                  className="border-red-300 focus-visible:ring-red-500 bg-white font-mono font-bold text-lg tracking-widest text-slate-900" 
                                />
                                <Button
                                  type="button"
                                  onClick={() => verifyOTP()}
                                  disabled={verifyingOtp || !otp || otp.length < 6}
                                  className="bg-red-700 hover:bg-red-800 text-white font-semibold text-xs px-4 h-10 shrink-0 cursor-pointer"
                                >
                                  {verifyingOtp ? 'पडताळत आहे...' : 'पडताळणी करा'}
                                </Button>
                              </div>
                              <div className="flex items-center justify-between mt-2 pt-2 border-t border-red-100 text-xs">
                                <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                  {formData.mobileNumber ? `व्हॉट्सॲपवर पाठवला: +91 ${formData.mobileNumber}` : 'Enter OTP'}
                                </span>
                                {cooldownPhone === formData.mobileNumber && otpCooldown > 0 ? (
                                  <span className="text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-md border border-slate-200 select-none cursor-not-allowed">
                                    पुन्हा पाठवा ({formatCooldown(otpCooldown)})
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => requestOTP(formData.mobileNumber)}
                                    className="text-amber-800 underline font-semibold hover:text-red-800 cursor-pointer"
                                  >
                                    Resend OTP (पुन्हा पाठवा)
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
                </div>
              ))
            )}

            {/* Medical History (Optional) Field - right above terms and conditions */}
            {!isSaiBaba && (
              <div className="space-y-1.5 p-4 bg-red-50/40 border border-red-200/80 rounded-2xl">
                <label 
                  htmlFor="medicalHistory" 
                  className="block text-xs md:text-sm font-bold text-slate-800"
                >
                  काही वैद्यकीय इतिहास असल्यास (ऐच्छिक) / If any medical history (Optional)
                </label>
                <textarea
                  id="medicalHistory"
                  name="medicalHistory"
                  rows={2}
                  value={formData.medicalHistory || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                  placeholder="उदा. बीपी, मधुमेह, दमा किंवा इतर कोणतीही शारीरिक अडचण असल्यास नमूद करा (e.g. BP, Diabetes, Asthma, or ongoing medication)"
                  className="w-full text-xs md:text-sm p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  पदयात्रेदरम्यान आपत्कालीन वैद्यकीय मदतीसाठी ही माहिती महत्त्वाची ठरेल. (For emergency medical assistance during padyatra)
                </p>
              </div>
            )}

            {/* Item #10: Single 'I Agree' checkbox directly on the form - Clicking opens terms modal */}
            {!isSaiBaba && (
              <div 
                onClick={() => setShowTerms(true)}
                className={`p-4 md:p-5 rounded-2xl border-2 transition-all shadow-xs cursor-pointer ${
                  termsAccepted
                    ? 'bg-emerald-50/80 border-emerald-300'
                    : 'bg-red-50/80 border-red-200 hover:border-red-300'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <Checkbox 
                    id="direct-terms" 
                    checked={termsAccepted} 
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setShowTerms(true);
                    }}
                    onCheckedChange={() => {
                      setShowTerms(true);
                    }}
                    className={`mt-1 w-5 h-5 cursor-pointer ${
                      termsAccepted
                        ? 'border-emerald-600 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white'
                        : 'border-red-500'
                    }`}
                  />
                  <div className="flex-1">
                    <label 
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setShowTerms(true);
                      }}
                      className="text-red-950 font-bold cursor-pointer text-sm md:text-base leading-snug block select-none"
                    >
                      मी पदयात्रेचे सर्व नियम व अटी वाचल्या असून मला त्या पूर्णपणे मान्य आहेत.
                      <span className="block font-normal text-xs text-slate-600 mt-1">
                        (I agree to all Terms, Rules & Regulations of Padyatra)
                      </span>
                    </label>

                    <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
                      <button 
                        type="button" 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowTerms(true);
                        }}
                        className="text-xs text-red-700 hover:text-red-900 underline font-bold inline-flex items-center gap-1 cursor-pointer bg-red-100/60 hover:bg-red-100 px-2.5 py-1 rounded-md transition-colors"
                      >
                        📜 प्रतिज्ञा व ९ नियम सविस्तर पहा (View 9 Rules & Terms)
                      </button>

                      {!termsAccepted ? (
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          🔒 नियम वाचणे आवश्यक (Click to Read)
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          ✓ नियम वाचले व मान्य केले (Accepted)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            </CardContent>
            <CardFooter className="bg-slate-50 border-t p-6 rounded-b-lg">
              <Button 
                className={`w-full text-lg h-12 cursor-pointer ${isSaiBaba ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-md text-white font-bold' : 'bg-red-600 hover:bg-red-700'}`} 
                onClick={handleInitialSubmit} 
                disabled={!isCashier && !isSaiBaba && (!formData.mobileNumber || formData.mobileNumber.length < 10 || (!isOtpVerified && !otp))}
              >
                {isSaiBaba ? 'नोंदणी करा / Register Form ॐ' : (isCashier ? 'Review & Submit Cash Form' : `नोंदणी व शुल्क भरा ₹${currentFee} (Online Payment) / Register & Pay`)}
              </Button>
            </CardFooter>
          </>
        )}
      </Card>

      {/* Payment / Receipt & ID Card Lookup Section (Bottom of Registration Page) */}
      {!isCashier && !isSaiBaba && (
        <div className="w-full max-w-4xl mt-6 bg-white border-2 border-amber-300 rounded-2xl p-5 md:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-extrabold text-red-950 leading-snug">
                आधीच नोंदणी केली आहे का? (Already Registered?)
              </h3>
              <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
                तुमची अधिकृत पावती (Receipt), ओळखपत्र (ID Card PDF) डाउनलोड करण्यासाठी किंवा अपूर्ण पेमेंट पूर्ण करण्यासाठी येथे जा.
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => navigate('/payment')}
            className="bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-700 hover:to-red-700 text-white font-bold text-xs md:text-sm px-5 py-2.5 h-auto rounded-xl shadow-sm shrink-0 cursor-pointer gap-1.5"
          >
            <span>पावती व ओळखपत्र</span>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Terms and Conditions Dialog */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-[100vw] max-h-[100vh] w-screen h-screen m-0 p-0 rounded-none border-none flex flex-col bg-white">
          <div className="flex-1 overflow-y-auto p-6 md:p-12">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold text-center text-red-700 bg-red-100 rounded-full py-3 mb-6 mx-auto w-64 shadow-sm border border-red-200">
                प्रतिज्ञा / Terms
              </DialogTitle>
            </DialogHeader>

            {/* महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान */}
            <div className="max-w-4xl mx-auto my-4 bg-gradient-to-r from-red-50 via-amber-50 to-orange-50 border-2 border-red-500 rounded-2xl p-5 md:p-7 shadow-sm">
              <div className="flex items-center gap-2 md:gap-3 text-red-700 font-black text-lg md:text-2xl mb-3 border-b border-red-200 pb-3">
                <span className="text-2xl">⚠️</span>
                <span>महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान</span>
              </div>
              <p className="text-gray-900 leading-relaxed font-semibold text-base md:text-lg mb-4 text-justify">
                श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
              </p>
              <div className="bg-white/90 border border-red-300 rounded-xl p-4 text-center shadow-xs">
                <p className="text-red-700 font-black text-lg md:text-xl tracking-wide italic">
                  “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे<br className="hidden sm:inline" /> आणि जीवन व्यसनमुक्त असावे”
                </p>
              </div>
            </div>

            <div className="space-y-6 text-gray-800 my-6 text-lg md:text-xl text-justify max-w-4xl mx-auto">
              {serverTerms ? (
                serverTerms.split('\n').map((paragraph, index) => (
                  paragraph.trim() ? (
                    <p key={index} className="flex gap-3">
                      <span className="text-red-600 font-bold">{index + 1}.</span> 
                      <span>{paragraph}</span>
                    </p>
                  ) : null
                ))
              ) : (
                <>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">१.</span> <span>मी साईबाबांचा अनन्य दास असून मी श्री साईभजन सांस्कृतिक मंडळाच्या पदयात्रेत सहभागी होऊ इच्छितो.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">२.</span> <span>मी नित्यनियमाने पालखी घेण्यास प्रयत्न करेन व बाबांच्या नामस्मरणात व भजनात वेळ घालवीन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">३.</span> <span>मी पालखी सोहळ्यात मद्यपान, अंमली पदार्थांचे सेवन (चरस, गांजा, गर्द वगैरे) करणार नाही. तसेच धुम्रपान व तंबाखू सेवन करणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">४.</span> <span>मी श्री साईभजन सांस्कृतिक मंडळ व मंडळासाठी पुरस्कृत असलेली संस्था किंवा कंपनीच्या व्यतिरिक्त कोणत्याही वैयक्तिक पक्षाची, मंडळाची संस्थेची अथवा कंपनीची जाहिरात करणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">५.</span> <span>पालखी सोहळ्यादरम्यान देण्यात येणारे भोजन हा साईप्रसाद समजून त्याबाबत कोणत्याही प्रकारची तक्रार न करता सेवन करीन. तसेच त्याव्यतिरिक्त इतरत्र कोठेही खाणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">६.</span> <span>मी मंडळाने योजलेल्या दोन निशाणांपैकी पुढील निशाणाच्यापुढे जाणार नाही. तसेच शेवटच्या सांकेतिक निशाणाच्या मागे राहणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">७.</span> <span>मी पदयात्रे दरम्यान चप्पल (स्लीपर) घालूनच चालीन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">८.</span> <span>मी वैयक्तिक आवश्यक वस्तू उदा. बॅटरी, टॉवेल, चादर, झोळी, कानटोपी, स्वेटर, पाण्याची बाटली, इत्यादी न विसरता सोबत घेईन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">९.</span> <span>मंडळाकडून वेळोवेळी येणारे SMS आणि त्याद्वारे येणारी माहिती व सुचना मला मान्य असतील.</span></p>
                </>
              )}
              
              <div className="mt-8 pt-4 border-t-2 border-red-200 bg-gradient-to-r from-red-50 to-amber-50 p-5 rounded-xl border border-red-300">
                <p className="text-red-900 font-bold leading-relaxed text-sm md:text-base">
                  मी वरील सर्व नियम व प्रतिज्ञा काळजीपूर्वक वाचली असून मला पूर्णपणे मान्य आहे. त्याचे जर उल्लंघन झाले तर उपरोक्त मंडळ जो निर्णय घेईल तो मला मान्य असेल.
                  <span className="block font-normal text-xs text-stone-600 mt-1">
                    (I have carefully read all the above 9 rules and regulations. If violated, I accept whatever decision the mandal takes.)
                  </span>
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 border-t border-slate-200 p-4 md:p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] shrink-0">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full sm:w-auto h-12 px-6 text-sm text-stone-600 cursor-pointer" 
                onClick={() => setShowTerms(false)}
              >
                बंद करा (Close)
              </Button>
              <Button 
                size="lg"
                onClick={() => {
                  setHasReadTerms(true);
                  setTermsAccepted(true);
                  setShowTerms(false);
                  toast.success("पदयात्रेचे सर्व नियम व अटी वाचून मान्य केल्या! (Terms & Rules Read & Accepted) ✓");
                }}
                className="w-full sm:w-auto h-12 px-8 bg-emerald-600 hover:bg-emerald-700 text-white text-sm md:text-base font-bold shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                ✓ मी वरील सर्व नियम वाचले व मला मान्य आहेत (I Have Read & Accept All Rules)
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Smart Auto-Resume Dialog */}
      {existingRegModal && (
        <Dialog open={!!existingRegModal} onOpenChange={() => setExistingRegModal(null)}>
          <DialogContent className="max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-orange-200">
            <DialogHeader className="text-center pb-2 border-b border-orange-100">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-2">
                {existingRegModal.alreadyPaid ? <CheckCircle2 size={24} className="text-emerald-600" /> : <Clock size={24} className="text-orange-600" />}
              </div>
              <DialogTitle className="text-xl font-serif font-bold text-slate-900">
                {existingRegModal.alreadyPaid ? 'नोंदणी आधीच पूर्ण झाली आहे!' : 'आपला फॉर्म आधीच जतन केलेला आहे!'}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {existingRegModal.alreadyPaid ? 'या मोबाईल नंबरवर अधिकृत प्रवेश पास उपलब्ध आहे.' : 'आपल्याला पुन्हा नव्याने फॉर्म भरण्याची गरज नाही.'}
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-3 text-sm">
              <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span>भाविकाचे नाव (Devotee):</span>
                  <span className="font-bold text-slate-900">{existingRegModal.fullName || '—'}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span>अधिकृत फॉर्म क्र. (Form No):</span>
                  <span className="font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-orange-200">
                    #{existingRegModal.formNumber || '—'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span>पेमेंट स्थिती (Status):</span>
                  <span className={`font-semibold ${existingRegModal.alreadyPaid ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {existingRegModal.alreadyPaid ? '✓ भरणा पूर्ण (Paid)' : '⏳ शुल्क भरणे बाकी (Pending)'}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 text-center leading-relaxed">
                {existingRegModal.alreadyPaid 
                  ? 'आपले नोंदणी शुल्क भरलेले आहे. आपला अधिकृत प्रवेश पास पाहण्यासाठी खालील बटनावर क्लिक करा.' 
                  : 'आपली माहिती व कागदपत्रे आधीच सुरक्षित जतन आहेत. नोंदणी पूर्ण करण्यासाठी फक्त शुल्क भरून अधिकृत पावती मिळवा.'}
              </p>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button 
                variant="outline" 
                onClick={() => setExistingRegModal(null)}
                className="w-full sm:w-auto text-xs border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                रद्द करा (Close)
              </Button>
              <Button 
                onClick={() => {
                  if (existingRegModal.alreadyPaid) {
                    navigate('/payment');
                  } else {
                    navigate(`/payment?id=${existingRegModal.registrationId}`);
                  }
                }}
                className={`w-full sm:flex-1 text-xs font-bold text-white shadow-md ${existingRegModal.alreadyPaid ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700'}`}
              >
                {existingRegModal.alreadyPaid ? 'पावती / ओळखपत्र डाउनलोड (OTP) →' : 'पेमेंट पूर्ण करा (Proceed to Payment) →'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Online Form Information & Guidelines Dialog Modal */}
      <Dialog open={showInstructionModal} onOpenChange={setShowInstructionModal}>
        <DialogContent className="max-w-4xl w-[96vw] max-h-[92vh] flex flex-col p-4 md:p-6 bg-white rounded-2xl shadow-2xl border border-orange-200">
          <DialogHeader className="border-b border-slate-100 pb-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pr-6">
              <div>
                <DialogTitle className="text-lg md:text-xl font-bold text-red-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-600 shrink-0" />
                  <span>
                    {instructionPdfLang === 'mr' ? 'ऑनलाइन फॉर्म माहिती व नियम पुस्तिका' : 'Online Form Information & Guidelines'}
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  Shree Sai Bhajan Sanskrutik Mandal • {instructionPdfLang === 'mr' ? 'मराठी आवृत्ती (Marathi Edition)' : 'English Edition'}
                </DialogDescription>
              </div>

              {/* Language Switcher Tabs & Quick Actions */}
              <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setInstructionPdfLang('mr')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      instructionPdfLang === 'mr'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-red-700 hover:bg-white'
                    }`}
                  >
                    🚩 मराठी (Marathi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInstructionPdfLang('en')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      instructionPdfLang === 'en'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-orange-700 hover:bg-white'
                    }`}
                  >
                    🌐 English
                  </button>
                </div>

                <a
                  href={instructionPdfLang === 'mr' ? '/docs/online_form_information_marathi.pdf' : '/docs/online_form_information_english.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">मोठ्या स्क्रीनवर</span>
                </a>
                <a
                  href={instructionPdfLang === 'mr' ? '/docs/online_form_information_marathi.pdf' : '/docs/online_form_information_english.pdf'}
                  download={instructionPdfLang === 'mr' ? 'Online_Form_Information_Marathi.pdf' : 'Online_Form_Information_English.pdf'}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>डाउनलोड</span>
                </a>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-200 my-2 relative min-h-[55vh] md:min-h-[68vh] flex flex-col">
            <iframe
              key={instructionPdfLang}
              src={instructionPdfLang === 'mr' ? '/docs/online_form_information_marathi.pdf#toolbar=1&navpanes=0' : '/docs/online_form_information_english.pdf#toolbar=1&navpanes=0'}
              className="w-full flex-1 border-0 rounded-xl"
              title={instructionPdfLang === 'mr' ? 'Online Form Information Marathi PDF' : 'Online Form Information English PDF'}
            />
          </div>

          <DialogFooter className="border-t border-slate-100 pt-3 flex flex-row items-center justify-between">
            <span className="text-[11px] text-slate-500">
              * PDF दिसण्यास अडचण येत असल्यास वर दिलेल्या 'मोठ्या स्क्रीनवर' किंवा 'डाउनलोड' वर क्लिक करा.
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowInstructionModal(false)}
              className="px-5 py-2 text-xs font-bold rounded-xl"
            >
              बंद करा (Close)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
