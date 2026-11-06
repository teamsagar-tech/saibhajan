import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import useSEO from '../hooks/useSEO';
import { useNavigate, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';
import { Printer, FileText, RotateCcw, Users, Clock, AlertTriangle } from 'lucide-react';
import LiveCameraCapture from '../components/LiveCameraCapture';
import { getBrowserConfig } from '../utils/browserConfig';

const AnimatedCounter = ({ targetValue, className = "text-3xl md:text-5xl font-black text-slate-900" }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const end = parseInt(targetValue, 10) || 0;
    
    if (start === end) {
      setCount(end);
      return;
    }
    
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      const currentCount = Math.floor(progress * end);
      setCount(currentCount);
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };
    
    window.requestAnimationFrame(step);
  }, [targetValue]);

  return (
    <div className={className}>
      {count.toLocaleString('en-IN')}
    </div>
  );
};


export default function RegistrationPage({ isCashier = false, isVolunteerForm = false, isSaiBaba: isSaiBabaProp = false }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const path = location.pathname.toLowerCase();
  const isSaiBaba = isSaiBabaProp || 
    path.includes('saibaba') || 
    path.includes('/om') ||
    path === '/om' ||
    searchParams.get('saibaba') === 'true' ||
    searchParams.get('om') === 'true';

  useEffect(() => {
    if (isSaiBaba) {
      document.title = "श्री साईबाबा विशेष नोंदणी (फॉर्म क्रं. ॐ) - Padyatra 2026";
    } else {
      document.title = isCashier ? "New Cash Registration" : "Registration - Padyatra 2026";
    }
  }, [isCashier, isSaiBaba]);
  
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
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [submittedRegistration, setSubmittedRegistration] = useState(null);
  
  // Registration Status
  const [registrationStatus, setRegistrationStatus] = useState('OPEN');
  const [registrationCount, setRegistrationCount] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [serverTerms, setServerTerms] = useState('');
  const [registrationEndDate, setRegistrationEndDate] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [marathiNameEdited, setMarathiNameEdited] = useState(false);
  const [currentFee, setCurrentFee] = useState(1700);
  const [feeSlabs, setFeeSlabs] = useState([]);
  const [activeSlab, setActiveSlab] = useState(null);

  // Hardcoded OTP field with default OTP 818283
  const [otp, setOtp] = useState('818283');

  useEffect(() => {
    fetchStatusAndFields();
    const params = new URLSearchParams(location.search);
    const volunteerId = params.get('volunteerId');
    if (volunteerId) {
      console.log('Volunteer link active for form:', volunteerId);
    }
  }, [location]);

  // WebSocket for Live Counter
  useEffect(() => {
    // If not running locally, this will use the same host and port as the frontend, which Nginx handles.
    const socketUrl = import.meta.env.VITE_API_URL || ''; 
    const socket = io(socketUrl, {
      path: '/api/socket.io',
      transports: ['websocket', 'polling']
    });

    socket.on('registrationCountUpdate', (newCount) => {
      setRegistrationCount(newCount);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Timer logic
  useEffect(() => {
    if (!registrationEndDate) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(registrationEndDate).getTime() - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeRemaining("CLOSED");
        setRegistrationStatus("CLOSED");
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeRemaining(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [registrationEndDate]);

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
      
      const countRes = await fetch('/api/registrations/count');
      const countData = await countRes.json();
      if (countData.success) {
        setRegistrationCount(countData.count);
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
          if (field.isCore && field.type !== 'file') {
            initialForm[field.name] = '';
          } else if (!field.isCore && field.type !== 'file') {
            initialDynamic[field.name] = '';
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
      if (val.length === 10) {
        setOtpSent(true);
        if (!otp) setOtp('818283');
        requestOTP(val);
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
      setFormData({ ...formData, [field.name]: value });
    } else {
      setDynamicData({ ...dynamicData, [field.name]: value });
    }
  };

  const handleFileChange = (e, field) => {
    setFiles({ ...files, [field.name]: e.target.files[0] });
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
    } else if (field.name === 'idNumber' && !isSaiBaba) {
      if (val && !/^[0-9]{12}$/.test(String(val).trim())) {
        error = 'Aadhaar Card number must be exactly 12 digits (आधार क्रमांक १२ अंकी असावा).';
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

    if (!isCashier && !isSaiBaba && (!otp || otp.trim() === '')) {
      toast.error("Please enter the OTP.");
      return false;
    }
    return true;
  };

  const requestOTP = async (phone) => {
    const num = phone || formData.mobileNumber;
    if (!num) {
      toast.error("Please enter a mobile number first.");
      return;
    }
    const aadhar = formData.idNumber || dynamicData.idNumber;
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
        const code = data.otp || '818283';
        setOtp(code);
        toast.success(`OTP is: ${code}`, { duration: 6000 });
      } else {
        if (data.message && data.message.includes('blocked')) {
          toast.error(data.message);
        }
      }
    } catch (err) {
      console.error(err);
      setOtp('818283');
      setOtpSent(true);
    }
  };

  const handleInitialSubmit = () => {
    if (!termsAccepted) {
      toast.error("कृपया पदयात्रेच्या नियम व अटी मान्य करा (Please check 'I Agree' to proceed).");
      return;
    }
    if (validateForm()) {
      submitRegistration();
    }
  };

  const submitRegistration = async () => {
    if (!termsAccepted) {
      toast.error("Please accept the terms and conditions.");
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
        // 2. Upload documents
        const formNumber = data.data.formNumber;
        const uploadData = new FormData();
        uploadData.append('formNumber', formNumber);
        
        Object.entries(files).forEach(([key, file]) => {
          if (file) uploadData.append(key, file);
        });

        await fetch('/api/upload', {
          method: 'POST',
          body: uploadData
        });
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
        } else {
          toast.success(
            isSaiBaba 
              ? "श्री साईबाबा नोंदणी पूर्ण झाली! प्रवेश पत्रिका प्रिंट होत आहे..." 
              : "नोंदणी यशस्वी झाली! प्रवेश पत्रिका प्रिंट होत आहे..."
          );
          setRegistrationSuccess(true);
          setTimeout(() => {
            navigate(`/registrations/${targetId}/form?autoPrint=true`);
          }, 600);
        }
      } else {
        toast.error(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Registration failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-orange-50/50 p-4 md:p-8 flex flex-col items-center justify-start py-6 md:py-10 relative">
      {/* Top Utility Bar (Language Selector & Home Link) */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-3 px-1">
        <button
          onClick={() => navigate('/')}
          className="text-xs font-semibold text-red-700 hover:text-red-900 flex items-center gap-1 cursor-pointer bg-white/80 px-3 py-1.5 rounded-full border border-orange-200 shadow-xs transition-colors"
        >
          ← {t('nav.home', 'मुख्य पृष्ठ (Home)')}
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
            <div className="flex flex-col md:flex-row items-center justify-between w-full mt-6 bg-white rounded-2xl p-4 md:p-5 shadow-xl border-2 border-amber-300">
              <div className="w-full md:w-[50%] flex flex-col items-center md:items-start text-center md:text-left md:pr-4">
                <span className="text-red-700 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-red-600 inline" />
                  {t('registration.totalDevotees', "Total Devotees")}
                </span>
                {registrationCount !== null ? (
                  <AnimatedCounter targetValue={registrationCount} className="text-3xl md:text-5xl font-black text-slate-900" />
                ) : (
                  <div className="text-3xl md:text-5xl font-black text-slate-900">...</div>
                )}
              </div>
              
              <div className="w-full md:w-[50%] flex flex-col items-center md:items-end text-center md:text-right mt-4 md:mt-0 md:border-l md:border-slate-200 md:pl-4">
                <span className="text-red-700 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-red-600 inline" />
                  {t('registration.closesIn', "Registration Closes In")}
                </span>
                <div className="text-xl md:text-2xl font-black text-slate-900 tracking-wider tabular-nums font-mono">
                  {timeRemaining || "..."}
                </div>
              </div>
            </div>
          )}
        </CardHeader>
        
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
                          <Select onValueChange={(val) => { handleSelectChange(val, field); setErrors(prev => ({ ...prev, [field.name]: null })); }} value={value}>
                            <SelectTrigger className={`${errors[field.name] ? 'border-red-500 ring-2 ring-red-500' : 'border-red-200 focus:ring-red-500'} bg-white`} onBlur={() => handleBlur(field)}>
                              <SelectValue placeholder={`Select ${translatedLabel}`} />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((opt) => (
                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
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
                              onChange={(e) => { handleInputChange(e, field); setErrors(prev => ({ ...prev, [field.name]: null })); }} 
                              onBlur={() => handleBlur(field)}
                              onKeyDown={handleKeyDown}
                              placeholder={isSaiBaba && field.name === 'fullName' ? 'Shri Sainath Maharaj' : `Enter ${translatedLabel.toLowerCase()}`} 
                              className={`${errors[field.name] ? 'border-red-500 ring-2 ring-red-500' : 'border-red-200 focus-visible:ring-red-500'} bg-white ${field.name === 'mobileNumber' ? 'flex-1' : ''}`}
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
                        
                        {field.name === 'mobileNumber' && !isCashier && !isSaiBaba && (Boolean(formData.mobileNumber && formData.mobileNumber.length >= 10) || otpSent) && (
                          <div className="mt-4 p-4 bg-gradient-to-r from-red-50 to-amber-50 rounded-xl border-2 border-red-200 shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                              <Label htmlFor="otp" className="text-red-950 font-bold text-sm">Enter OTP (ओटीपी) *</Label>
                              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full border border-emerald-300">
                                Default OTP: 818283
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <Input 
                                id="otp" 
                                value={otp} 
                                onChange={(e) => setOtp(e.target.value)} 
                                onKeyDown={handleKeyDown}
                                placeholder="818283" 
                                className="border-red-300 focus-visible:ring-red-500 bg-white max-w-xs font-mono font-bold text-lg tracking-widest text-slate-900" 
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setOtp('818283')}
                                className="text-xs font-bold text-red-700 border-red-300 hover:bg-red-100 cursor-pointer h-10 px-3 bg-white"
                              >
                                Use 818283
                              </Button>
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-1 border-t border-red-100">
                              <p className="text-xs text-red-700 font-medium">
                                डिफॉल्ट ओटीपी <strong>818283</strong> प्रविष्ट केला आहे.
                              </p>
                              <button
                                type="button"
                                onClick={() => requestOTP(formData.mobileNumber)}
                                className="text-xs text-amber-800 underline font-semibold hover:text-red-800 cursor-pointer"
                              >
                                Resend WhatsApp OTP
                              </button>
                            </div>
                          </div>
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
                  onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                  placeholder="उदा. बीपी, मधुमेह, दमा किंवा इतर कोणतीही शारीरिक अडचण असल्यास नमूद करा (e.g. BP, Diabetes, Asthma, or ongoing medication)"
                  className="w-full text-xs md:text-sm p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  पदयात्रेदरम्यान आपत्कालीन वैद्यकीय मदतीसाठी ही माहिती महत्त्वाची ठरेल. (For emergency medical assistance during padyatra)
                </p>
              </div>
            )}

            {/* Item #10: Single 'I Agree' checkbox directly on the form */}
            {!isSaiBaba && (
              <div className="p-4 md:p-5 bg-red-50/80 border-2 border-red-200 rounded-2xl flex items-start space-x-3.5 shadow-xs">
                <Checkbox 
                  id="direct-terms" 
                  checked={termsAccepted} 
                  onCheckedChange={(checked) => setTermsAccepted(!!checked)}
                  className="mt-1 w-5 h-5 border-red-500 data-[state=checked]:bg-red-600 data-[state=checked]:text-white"
                />
                <div className="flex-1">
                  <label 
                    htmlFor="direct-terms" 
                    className="text-red-950 font-bold cursor-pointer text-sm md:text-base leading-snug block"
                  >
                    मी पदयात्रेचे सर्व नियम व अटी वाचल्या असून मला त्या पूर्णपणे मान्य आहेत.
                    <span className="block font-normal text-xs text-slate-600 mt-1">
                      (I agree to all Terms, Rules & Regulations of Padyatra)
                    </span>
                  </label>
                  <button 
                    type="button" 
                    onClick={() => setShowTerms(true)}
                    className="text-xs text-red-600 hover:text-red-800 underline font-bold mt-2 inline-block cursor-pointer"
                  >
                    प्रतिज्ञा व ९ नियम सविस्तर पहा (View 9 Rules & Terms)
                  </button>
                </div>
              </div>
            )}

            </CardContent>
            <CardFooter className="bg-slate-50 border-t p-6 rounded-b-lg">
              <Button 
                className={`w-full text-lg h-12 cursor-pointer ${isSaiBaba ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-md text-white font-bold' : 'bg-red-600 hover:bg-red-700'}`} 
                onClick={handleInitialSubmit} 
                disabled={!isCashier && !isSaiBaba && (!formData.mobileNumber || formData.mobileNumber.length < 10 || !otp)}
              >
                {isSaiBaba ? 'नोंदणी करा / Register Form ॐ' : (isCashier ? 'Review & Submit Cash Form' : 'Proceed')}
              </Button>
            </CardFooter>
          </>
        )}
      </Card>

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
              
              <div className="mt-12 pt-6 border-t-2 border-red-100 flex items-start space-x-4 bg-red-50 p-6 rounded-xl">
                <Checkbox 
                  id="terms" 
                  checked={termsAccepted} 
                  onCheckedChange={setTermsAccepted}
                  className="mt-1 w-6 h-6 border-red-500 data-[state=checked]:bg-red-600 data-[state=checked]:text-white"
                />
                <label 
                  htmlFor="terms" 
                  className="text-red-900 font-bold cursor-pointer leading-tight text-xl"
                >
                  वरील सर्व नियम मला मान्य आहेत. त्याचे जर उल्लंघन झाले तर उपरोक्त मंडळ जो निर्णय घेईल तो मला मान्य असेल.
                  <span className="block font-normal text-base text-gray-600 mt-2">
                    (I accept all the above rules. If violated, I accept whatever decision the mandal takes.)
                  </span>
                </label>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 border-t border-slate-200 p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] shrink-0">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg" onClick={() => setShowTerms(false)}>
                Cancel
              </Button>
              <Button 
                size="lg"
                onClick={submitRegistration} 
                disabled={!termsAccepted || loading}
                className="w-full sm:w-auto h-14 px-12 bg-red-600 hover:bg-red-700 text-white text-lg font-bold shadow-lg shadow-red-600/30"
              >
                {loading ? 'Submitting...' : 'Confirm & Register'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
