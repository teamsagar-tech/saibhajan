import toast from 'react-hot-toast';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { CheckCircle2, XCircle, ShieldCheck, Heart, Home, ArrowRight, Printer, Search, RefreshCw, FileText, Download, CreditCard, Lock, Phone, Hash, Upload, Camera, AlertCircle, Clock } from 'lucide-react';
import { compressImageFile } from '../utils/imageCompress';
import LiveCameraCapture from '../components/LiveCameraCapture';

const numberToWords = (num) => {
  const n = parseInt(num, 10);
  if (isNaN(n) || n <= 0) return '';
  
  if (n === 501) return 'पाचशे एक रुपये फक्त (Five Hundred One Rupees Only)';
  if (n === 1100) return 'एक हजार एकशे रुपये फक्त (One Thousand One Hundred Rupees Only)';
  if (n === 2100) return 'दोन हजार एकशे रुपये फक्त (Two Thousand One Hundred Rupees Only)';
  if (n === 5100) return 'पाच हजार एकशे रुपये फक्त (Five Thousand One Hundred Rupees Only)';
  if (n === 11000) return 'अकरा हजार रुपये फक्त (Eleven Thousand Rupees Only)';
  if (n === 21000) return 'एकवीस हजार रुपये फक्त (Twenty One Thousand Rupees Only)';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const convert = (numVal) => {
    if (numVal < 20) return ones[numVal];
    if (numVal < 100) return tens[Math.floor(numVal / 10)] + (numVal % 10 !== 0 ? ' ' + ones[numVal % 10] : '');
    if (numVal < 1000) return ones[Math.floor(numVal / 100)] + ' Hundred' + (numVal % 100 !== 0 ? ' ' + convert(numVal % 100) : '');
    if (numVal < 100000) return convert(Math.floor(numVal / 1000)) + ' Thousand' + (numVal % 1000 !== 0 ? ' ' + convert(numVal % 1000) : '');
    if (numVal < 10000000) return convert(Math.floor(numVal / 100000)) + ' Lakh' + (numVal % 100000 !== 0 ? ' ' + convert(numVal % 100000) : '');
    return numVal.toString();
  };
  return convert(n) + ' Rupees Only';
};

export default function PaymentPage() {
  useEffect(() => {
    document.title = "Payment & Receipt - Shri Sai Bhajan Sanskrutik Mandal";
  }, []);

  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  
  const registrationId = params.get('id') || location.state?.registrationId;
  const statusParam = params.get('status');
  const sessionParam = params.get('session') || '';
  const formNumberParam = params.get('formNumber') || '';
  const txnIdParam = params.get('txnId') || params.get('txnid') || params.get('Payment_ID') || '';
  const receiptParam = params.get('receipt') || params.get('receiptNumber') || '';
  const typeParam = params.get('type') || '';
  const amountParam = params.get('amount') || '';

  const [loading, setLoading] = useState(false);
  const [activeGateway, setActiveGateway] = useState('RAZORPAY');
  const [gatewayLoaded, setGatewayLoaded] = useState(false);
  const [basePrice, setBasePrice] = useState(1700);
  const [chargePercent, setChargePercent] = useState(0);
  const [gstPercent, setGstPercent] = useState(18);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const [regStatus, setRegStatus] = useState(null);
  const [payStatus, setPayStatus] = useState(null);
  const [userName, setUserName] = useState('');
  const [userData, setUserData] = useState(null);
  const [verifying, setVerifying] = useState(Boolean(registrationId));
  const [razorpayKey, setRazorpayKey] = useState('rzp_live_U1At7nTmP34iDx');
  const [isFreeBook, setIsFreeBook] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [hasReadTerms, setHasReadTerms] = useState(true);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const hasAutoOpenedRef = useRef(false);

  const [uploadingMissingPhoto, setUploadingMissingPhoto] = useState(false);
  const [payToken, setPayToken] = useState(() => {
    if (!registrationId) return '';
    try {
      return sessionStorage.getItem(`saibhajan_pay_token_${registrationId}`) || '';
    } catch {
      return '';
    }
  });
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [payOtpMobile, setPayOtpMobile] = useState('');
  const [payOtpCode, setPayOtpCode] = useState('');
  const [payOtpStep, setPayOtpStep] = useState('mobile'); // 'mobile' | 'otp'
  const [payOtpLoading, setPayOtpLoading] = useState(false);
  const [payOtpMaskedMobile, setPayOtpMaskedMobile] = useState('');
  const [linkExpired, setLinkExpired] = useState(false);
  const [expiredMessage, setExpiredMessage] = useState('');
  const [paymentExpiresAt, setPaymentExpiresAt] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [paymentAttemptNotice, setPaymentAttemptNotice] = useState(null); // { type: 'failed' | 'dismissed', reason?: string }

  const [justPaidSession, setJustPaidSession] = useState(() => {
    if (!registrationId) return null;
    try {
      const saved = sessionStorage.getItem(`saibhajan_pass_${registrationId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  // Donation details state
  const [donationDetails, setDonationDetails] = useState(null);

  // Secure OTP-verified lookup state (Form No + Mobile No -> WhatsApp OTP -> Download or Pay)
  const [lookupFormNo, setLookupFormNo] = useState('');
  const [lookupMobile, setLookupMobile] = useState('');
  const [lookupOtp, setLookupOtp] = useState('');
  const [lookupStep, setLookupStep] = useState('input'); // 'input' | 'otp' | 'verified'
  const [maskedMobile, setMaskedMobile] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);

  useEffect(() => {
    if (receiptParam) {
      fetch(`/api/payment/donation/${encodeURIComponent(receiptParam)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setDonationDetails(data.data);
          }
        })
        .catch(console.error);
    }
  }, [receiptParam]);

  useEffect(() => {
    if (!registrationId) {
      setVerifying(false);
      return;
    }

    const checkStatus = async () => {
      try {
        const headers = payToken ? { 'x-pay-token': payToken } : {};
        const res = await fetch(`/api/payment/check-status/${registrationId}`, {
          credentials: 'include',
          headers
        });
        const data = await res.json();
        if (res.status === 401 || data.requiresOtp) {
          setRequiresOtp(true);
          setVerifying(false);
          return;
        }
        if (res.status === 410 || data.expired || res.status === 404) {
          setRequiresOtp(false);
          setLinkExpired(true);
          setExpiredMessage(
            data.message ||
            'या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे, त्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
          );
          setVerifying(false);
          return;
        }
        if (data.success && data.data) {
          setRequiresOtp(false);
          setRegStatus(data.data.status);
          setPayStatus(data.data.paymentStatus);
          setUserName(data.data.fullName);
          setUserData(data.data);
          setPaymentExpiresAt(data.data.paymentExpiresAt || null);
          if (typeof data.data.remainingSeconds === 'number') {
            setRemainingSeconds(data.data.remainingSeconds);
            if (data.data.paymentStatus === 'Pending' && data.data.remainingSeconds <= 0) {
              setLinkExpired(true);
              setExpiredMessage('या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे, त्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
            }
          }
          if (data.autoReconciled && data.passToken) {
            const passInfo = {
              passToken: data.passToken,
              receiptPdfUrl: data.receiptPdfUrl || null,
              idCardPdfUrl: data.idCardPdfUrl || null,
              formNumber: data.data.formNumber || registrationId
            };
            setJustPaidSession(passInfo);
            try { sessionStorage.setItem(`saibhajan_pass_${registrationId}`, JSON.stringify(passInfo)); } catch {}
            toast.success('आपले पेमेंट आधीच यशस्वी प्राप्त झाले आहे! पावती व ओळखपत्र तयार आहे.');
          }
        } else {
          setLinkExpired(true);
          setExpiredMessage(data.message || 'नोंदणी सापडली नाही किंवा पेमेंट लिंक कालबाह्य (Expire) झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
          setVerifying(false);
          return;
        }
      } catch (err) {
        setVerifying(false);
        toast.error('सर्व्हरशी संपर्क होऊ शकला नाही. कृपया खाली पुन्हा प्रयत्न करा.');
        return;
      }
      setVerifying(false);
    };

    const fetchPrice = async () => {
      try {
        const queryUrl = registrationId 
          ? `/api/payment/price?registrationId=${registrationId}` 
          : '/api/payment/price';
        const res = await fetch(queryUrl);
        const data = await res.json();
        if (data.success) {
          setBasePrice(data.price);
          if (data.activeGateway) {
            setActiveGateway(String(data.activeGateway).toUpperCase());
          }
          if (data.chargePercent !== undefined && data.chargePercent !== null) {
            setChargePercent(Number(data.chargePercent));
          }
          if (data.gstPercent !== undefined && data.gstPercent !== null) {
            setGstPercent(Number(data.gstPercent));
          }
          if (data.isFreeBook) {
            setIsFreeBook(true);
          }
          if (data.razorpayKeyId) {
            setRazorpayKey(data.razorpayKeyId);
          }
        }
        setGatewayLoaded(true);
      } catch (err) {
        console.error(err);
        setGatewayLoaded(true);
      }
    };

    checkStatus();
    fetchPrice();
  }, [registrationId, payToken]);

  const needsPhotoBeforePayment = Boolean(
    registrationId &&
    userData &&
    userData.formNumber !== 0 &&
    payStatus === 'Pending' &&
    !userData.photoUrl
  );

  // Live 24-hour payment link expiry countdown
  useEffect(() => {
    if (!paymentExpiresAt || payStatus !== 'Pending' || linkExpired) return;
    const expiryMs = new Date(paymentExpiresAt).getTime();
    if (isNaN(expiryMs)) return;

    const tick = () => {
      const secs = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setRemainingSeconds(secs);
      if (secs <= 0) {
        setLinkExpired(true);
        setExpiredMessage('या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे, त्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [paymentExpiresAt, payStatus, linkExpired]);

  const formatCountdown = (totalSeconds) => {
    if (totalSeconds === null || totalSeconds === undefined) return '';
    const s = Math.max(0, Number(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return hrs > 0
      ? `${pad(hrs)} तास ${pad(mins)} मि. ${pad(secs)} से.`
      : `${pad(mins)} मि. ${pad(secs)} से.`;
  };

  // Directly auto-open Razorpay when devotee lands on payment page (ONLY for Razorpay popup, not full-page ICICI redirect)
  useEffect(() => {
    const isExpiredNow = Boolean(
      linkExpired || (paymentExpiresAt && Date.now() >= new Date(paymentExpiresAt).getTime())
    );
    if (
      gatewayLoaded &&
      activeGateway === 'RAZORPAY' &&
      !statusParam &&
      registrationId &&
      userData &&
      !isExpiredNow &&
      !hasAutoOpenedRef.current &&
      payStatus === 'Pending' &&
      regStatus !== 'Rejected' &&
      !needsPhotoBeforePayment
    ) {
      hasAutoOpenedRef.current = true;
      const timer = setTimeout(() => {
        handleRazorpayPayment();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [gatewayLoaded, activeGateway, statusParam, registrationId, userData, linkExpired, paymentExpiresAt, payStatus, regStatus, needsPhotoBeforePayment]);

  const handleMissingPhotoCapture = async (file) => {
    if (!file || !userData) return;
    setUploadingMissingPhoto(true);
    try {
      const optimized = await compressImageFile(file, { maxDimension: 1000, quality: 0.84 });
      const fd = new FormData();
      fd.append('registrationId', userData.id);
      if (userData.formNumber !== null && userData.formNumber !== undefined && userData.formNumber !== '') {
        fd.append('formNumber', userData.formNumber);
      }
      fd.append('photoUrl', optimized);

      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (res.ok && json.success && json.documents?.photoUrl) {
        setUserData((prev) => ({ ...prev, photoUrl: json.documents.photoUrl }));
        toast.success('थेट कॅमेऱ्यातून फोटो यशस्वीरित्या सेव्ह झाला! आता पेमेंट सुरू करत आहे...');
      } else {
        toast.error(json.message || 'फोटो सेव्ह करता आला नाही. कृपया पुन्हा प्रयत्न करा.');
      }
    } catch (err) {
      console.error(err);
      toast.error('फोटो सेव्ह करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setUploadingMissingPhoto(false);
    }
  };

  const handleApplyCoupon = async () => {
    try {
      const res = await fetch('/api/payment/apply-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode })
      });
      const data = await res.json();
      if (data.success) {
        setDiscountAmount(data.discountAmount);
        setCouponApplied(true);
        toast.success('Coupon applied successfully!');
      } else {
        toast.error(data.message || 'Invalid coupon');
        setCouponApplied(false);
        setDiscountAmount(0);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error applying coupon');
    }
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleIciciPayment = async () => {
    if (linkExpired || (remainingSeconds !== null && remainingSeconds <= 0)) {
      setLinkExpired(true);
      toast.error('या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
      return;
    }

    if (!termsAccepted || !hasReadTerms) {
      toast.error('कृपया पेमेंट करण्यापूर्वी पदयात्रेचे नियम व अटी (प्रतिज्ञा) वाचा व मान्य करा (Please read and accept Terms & Conditions).');
      setShowTermsModal(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/payment/icici/initiate', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(payToken ? { 'x-pay-token': payToken } : {})
        },
        body: JSON.stringify({
          registrationId,
          couponCode: couponApplied ? couponCode : undefined
        })
      });
      const data = await res.json();

      if (res.status === 401 || data.requiresOtp) {
        setRequiresOtp(true);
        toast.error(data.message || 'पेमेंट सुरू करण्यासाठी कृपया WhatsApp OTP पडताळणी करा.');
        setLoading(false);
        return;
      }

      if (res.status === 410 || data.expired) {
        setLinkExpired(true);
        setExpiredMessage(
          data.message ||
          'या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे, त्यामुळे पेमेंट लिंक कालबाह्य (Expire) व फॉर्म रद्द झाला आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
        );
        toast.error(data.message || 'पेमेंट लिंक कालबाह्य (Expired) झाली आहे.');
        setLoading(false);
        return;
      }

      if (!data.success) {
        toast.error(data.message || 'ICICI Bank पेमेंट गेटवे सुरू करताना त्रुटी आली.');
        setLoading(false);
        return;
      }

      if (data.alreadyPaid || data.isFree) {
        const assignedFormNo = data.formNumber || userData?.formNumber || registrationId;
        toast.success(
          data.alreadyPaid
            ? `आपले पेमेंट आधीच यशस्वी झाले आहे! (फॉर्म #${assignedFormNo})`
            : `Registration completed! Form #${assignedFormNo}`
        );
        if (data.passToken) {
          const passInfo = {
            passToken: data.passToken,
            receiptPdfUrl: data.receiptPdfUrl || null,
            idCardPdfUrl: data.idCardPdfUrl || null,
            formNumber: assignedFormNo
          };
          setJustPaidSession(passInfo);
          try { sessionStorage.setItem(`saibhajan_pass_${registrationId}`, JSON.stringify(passInfo)); } catch {}
        }
        setPayStatus('Completed');
        setLoading(false);
        const sessionQs = data.passToken ? `&session=${encodeURIComponent(data.passToken)}` : '';
        setTimeout(() => {
          navigate(`/registrations/${registrationId}/form?autoPrint=true${sessionQs}`);
        }, 800);
        return;
      }

      if (data.paymentURL) {
        toast.success('ICICI Bank सुरक्षित पेमेंट पेजवर नेत आहे...');
        window.location.href = data.paymentURL;
        return;
      }

      toast.error('ICICI payment URL not received');
    } catch (err) {
      console.error(err);
      toast.error('ICICI Bank पेमेंट सुरू करताना सर्व्हर त्रुटी आली.');
    }
    setLoading(false);
  };

  const handlePayNow = () => {
    if (activeGateway === 'ICICI') {
      return handleIciciPayment();
    }
    return handleRazorpayPayment();
  };

  const handleRazorpayPayment = async () => {
    if (linkExpired || (remainingSeconds !== null && remainingSeconds <= 0)) {
      setLinkExpired(true);
      toast.error('या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
      return;
    }

    if (!termsAccepted || !hasReadTerms) {
      toast.error('कृपया पेमेंट करण्यापूर्वी पदयात्रेचे नियम व अटी (प्रतिज्ञा) वाचा व मान्य करा (Please read and accept Terms & Conditions).');
      setShowTermsModal(true);
      return;
    }

    setLoading(true);
    const res = await loadRazorpay();
    if (!res) {
      toast.error('Payment gateway SDK failed to load. Are you online?');
      setLoading(false);
      return;
    }

    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(payToken ? { 'x-pay-token': payToken } : {})
        },
        body: JSON.stringify({ registrationId, couponCode: couponApplied ? couponCode : undefined })
      });
      const orderData = await orderRes.json();

      if (orderRes.status === 401 || orderData.requiresOtp) {
        setRequiresOtp(true);
        toast.error(orderData.message || 'पेमेंट सुरू करण्यासाठी कृपया WhatsApp OTP पडताळणी करा.');
        setLoading(false);
        return;
      }

      if (orderRes.status === 410 || orderData.expired) {
        setLinkExpired(true);
        setExpiredMessage(
          orderData.message ||
          'या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे, त्यामुळे पेमेंट लिंक कालबाह्य (Expire) व फॉर्म रद्द झाला आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
        );
        toast.error(orderData.message || 'पेमेंट लिंक कालबाह्य (Expired) झाली आहे.');
        setLoading(false);
        return;
      }

      if (!orderData.success) {
        toast.error(orderData.message || 'Failed to create Razorpay order');
        setLoading(false);
        return;
      }

      if (orderData.paymentExpiresAt) {
        setPaymentExpiresAt(orderData.paymentExpiresAt);
      }
      const liveRemaining = typeof orderData.remainingSeconds === 'number'
        ? orderData.remainingSeconds
        : remainingSeconds;
      if (typeof liveRemaining === 'number') {
        setRemainingSeconds(liveRemaining);
        if (liveRemaining <= 0) {
          setLinkExpired(true);
          toast.error('या फॉर्मची २४ तासांची पेमेंट मुदत संपली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.');
          setLoading(false);
          return;
        }
      }

      if (orderData.alreadyPaid) {
        const assignedFormNo = orderData.formNumber || userData?.formNumber || registrationId;
        toast.success(`आपले पेमेंट आधीच यशस्वी झाले आहे! (फॉर्म #${assignedFormNo})`);
        if (orderData.formNumber) {
          setUserData((prev) => (prev ? { ...prev, formNumber: orderData.formNumber } : prev));
        }
        if (orderData.passToken) {
          const passInfo = {
            passToken: orderData.passToken,
            receiptPdfUrl: orderData.receiptPdfUrl || null,
            idCardPdfUrl: orderData.idCardPdfUrl || null,
            formNumber: assignedFormNo
          };
          setJustPaidSession(passInfo);
          try { sessionStorage.setItem(`saibhajan_pass_${registrationId}`, JSON.stringify(passInfo)); } catch {}
        }
        setPayStatus('Completed');
        setLoading(false);
        const sessionQs = orderData.passToken ? `&session=${encodeURIComponent(orderData.passToken)}` : '';
        setTimeout(() => {
          navigate(`/registrations/${registrationId}/form?autoPrint=true${sessionQs}`);
        }, 800);
        return;
      }

      if (orderData.isFree) {
        const assignedFormNo = orderData.formNumber || userData?.formNumber || registrationId;
        toast.success(`Registration completed! Form #${assignedFormNo}`);
        if (orderData.formNumber) {
          setUserData((prev) => (prev ? { ...prev, formNumber: orderData.formNumber } : prev));
        }
        if (orderData.passToken) {
          const passInfo = {
            passToken: orderData.passToken,
            receiptPdfUrl: orderData.receiptPdfUrl || null,
            idCardPdfUrl: orderData.idCardPdfUrl || null,
            formNumber: assignedFormNo
          };
          setJustPaidSession(passInfo);
          try { sessionStorage.setItem(`saibhajan_pass_${registrationId}`, JSON.stringify(passInfo)); } catch {}
        }
        setPayStatus('Completed');
        setLoading(false);
        const sessionQs = orderData.passToken ? `&session=${encodeURIComponent(orderData.passToken)}` : '';
        setTimeout(() => {
          navigate(`/registrations/${registrationId}/form?autoPrint=true${sessionQs}`);
        }, 800);
        return;
      }

      const prefillContact = orderData.prefill?.contact || userData?.mobileNumber || '';
      const prefillName = orderData.prefill?.name || userData?.fullName || userName || '';
      const prefillEmail = orderData.prefill?.email || userData?.email || '';

      const options = {
        key: orderData.key || razorpayKey || 'rzp_live_U1At7nTmP34iDx',
        amount: orderData.order.amount,
        currency: orderData.order.currency || 'INR',
        name: "श्री साईभजन सांस्कृतिक मंडळ",
        description: userData?.formNumber != null
          ? `पदयात्रा नोंदणी शुल्क - फॉर्म #${userData.formNumber}`
          : `पदयात्रा नोंदणी शुल्क - ${prefillName || `अर्ज #${registrationId}`}`,
        image: "/shri_saibhajan_logo.png",
        order_id: orderData.order.id,
        // Enforce Razorpay Checkout session timeout (max 15 min or remaining seconds until 24h form expiry)
        timeout: typeof liveRemaining === 'number' ? Math.max(30, Math.min(liveRemaining, 900)) : 900,
        prefill: {
          name: prefillName,
          contact: prefillContact,
          email: prefillEmail
        },
        readonly: {
          contact: Boolean(prefillContact),
          email: Boolean(prefillEmail),
          name: Boolean(prefillName)
        },
        handler: async function (response) {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                registrationId
              })
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              const assignedFormNo = verifyData.formNumber || userData?.formNumber || registrationId;
              toast.success(`पेमेंट यशस्वी! आपला पदयात्री क्रमांक #${assignedFormNo} निश्चित झाला आहे.`);
              if (verifyData.formNumber) {
                setUserData((prev) => (prev ? { ...prev, formNumber: verifyData.formNumber } : prev));
              }
              if (verifyData.passToken) {
                const passInfo = {
                  passToken: verifyData.passToken,
                  receiptPdfUrl: verifyData.receiptPdfUrl || null,
                  idCardPdfUrl: verifyData.idCardPdfUrl || null,
                  formNumber: assignedFormNo
                };
                setJustPaidSession(passInfo);
                try { sessionStorage.setItem(`saibhajan_pass_${registrationId}`, JSON.stringify(passInfo)); } catch {}
              }
              setPayStatus('Completed');
              const sessionQs = verifyData.passToken ? `&session=${encodeURIComponent(verifyData.passToken)}` : '';
              setTimeout(() => {
                navigate(`/registrations/${registrationId}/form?autoPrint=true${sessionQs}`);
              }, 1200);
            } else {
              const failReason = verifyData.message || 'Payment verification failed';
              setPaymentAttemptNotice({ type: 'failed', reason: failReason });
              toast.error(
                'पेमेंट अयशस्वी झाले! कृपया लगेच पुन्हा पेमेंट पूर्ण करा, अन्यथा आपला फॉर्म रद्द केला जाईल. (Payment failed — please pay immediately or form will be cancelled.)',
                { duration: 7000 }
              );
            }
          } catch (e) {
            setPaymentAttemptNotice({ type: 'failed', reason: 'पेमेंट पडताळणी करताना त्रुटी आली (Verification error)' });
            toast.error(
              'पेमेंट अयशस्वी झाले! कृपया लगेच पुन्हा पेमेंट पूर्ण करा, अन्यथा आपला फॉर्म रद्द केला जाईल.',
              { duration: 7000 }
            );
          }
        },
        modal: {
          ondismiss: function () {
            setPaymentAttemptNotice((prev) =>
              prev?.type === 'failed'
                ? prev
                : {
                    type: 'dismissed',
                    reason: 'पेमेंट पूर्ण न करता विंडो बंद केली गेली (Payment window closed before completion)'
                  }
            );
            toast.error(
              'पेमेंट पूर्ण झालेले नाही! कृपया लगेच पेमेंट करा, अन्यथा २४ तासांनंतर आपला फॉर्म आपोआप रद्द होईल.',
              { duration: 7000 }
            );
          }
        },
        theme: {
          color: "#e3000f"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        const failReason = response.error?.description || response.error?.reason || 'Payment was unsuccessful';
        setPaymentAttemptNotice({ type: 'failed', reason: failReason });
        toast.error(
          'पेमेंट अयशस्वी (Payment Failed)! कृपया लगेच पुन्हा पेमेंट पूर्ण करा, अन्यथा आपला फॉर्म रद्द केला जाईल.',
          { duration: 8000 }
        );
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Error processing payment');
    }
    setLoading(false);
  };

  const handleLookupRequestOtp = async (e) => {
    e.preventDefault();
    const cleanForm = lookupFormNo.replace(/\D/g, '').trim();
    const cleanMobile = lookupMobile.replace(/\D/g, '').trim();
    if (!cleanForm) {
      toast.error('कृपया फॉर्म क्रमांक प्रविष्ट करा (Please enter Form Number)');
      return;
    }
    if (cleanMobile.length < 10) {
      toast.error('कृपया वैध १० अंकी मोबाईल क्रमांक प्रविष्ट करा (Please enter valid 10-digit Mobile Number)');
      return;
    }
    setSearching(true);
    setSearchResult(null);

    try {
      const res = await fetch('/api/payment/lookup/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formNumber: cleanForm, mobileNumber: cleanMobile })
      });
      const data = await res.json();
      if (data.success) {
        setMaskedMobile(data.maskedMobile || cleanMobile);
        setLookupOtp('');
        setLookupStep('otp');
        toast.success('आपल्या व्हॉट्सॲपवर OTP पाठवला आहे! (WhatsApp OTP Sent)');
      } else {
        toast.error(data.message || 'फॉर्म क्रमांक आणि मोबाईल क्रमांक जुळत नाही.');
      }
    } catch (err) {
      console.error(err);
      toast.error('OTP पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    }
    setSearching(false);
  };

  const handleLookupVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = lookupOtp.replace(/\D/g, '').trim();
    if (cleanOtp.length < 4) {
      toast.error('कृपया ६ अंकी OTP प्रविष्ट करा (Please enter 6-digit OTP)');
      return;
    }
    setSearching(true);
    try {
      const res = await fetch('/api/payment/lookup/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formNumber: lookupFormNo.replace(/\D/g, '').trim(),
          mobileNumber: lookupMobile.replace(/\D/g, '').trim(),
          otp: cleanOtp
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setSearchResult({ ...data.data, passToken: data.passToken || null });
        setLookupStep('verified');
        toast.success('पडताळणी यशस्वी! (Verified Successfully)');
      } else {
        toast.error(data.message || 'चुकीचा किंवा कालबाह्य OTP');
      }
    } catch (err) {
      console.error(err);
      toast.error('पडताळणी करताना त्रुटी आली.');
    }
    setSearching(false);
  };

  const handleResetLookup = () => {
    setLookupStep('input');
    setLookupOtp('');
    setSearchResult(null);
  };

  const handlePayAccessRequestOtp = async (e) => {
    e.preventDefault();
    const cleanMobile = payOtpMobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      toast.error('कृपया वैध १० अंकी नोंदणीकृत मोबाईल क्रमांक प्रविष्ट करा (Please enter valid 10-digit Mobile Number).');
      return;
    }
    setPayOtpLoading(true);
    try {
      const res = await fetch('/api/payment/pay-access/request-otp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, mobileNumber: cleanMobile })
      });
      const data = await res.json();
      if (res.status === 410 || res.status === 404 || data.expired) {
        setRequiresOtp(false);
        setLinkExpired(true);
        setExpiredMessage(
          data.message ||
          'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही.'
        );
        setPayOtpLoading(false);
        return;
      }
      if (data.success) {
        setPayOtpMaskedMobile(data.maskedMobile || cleanMobile);
        setPayOtpCode('');
        setPayOtpStep('otp');
        toast.success('आपल्या नोंदणीकृत व्हॉट्सॲपवर OTP पाठवला आहे! (WhatsApp OTP Sent)');
      } else {
        toast.error(data.message || 'मोबाईल क्रमांक जुळत नाही किंवा OTP पाठवता आला नाही.');
      }
    } catch (err) {
      console.error(err);
      toast.error('OTP पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    }
    setPayOtpLoading(false);
  };

  const handlePayAccessVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanMobile = payOtpMobile.replace(/\D/g, '').slice(-10);
    const cleanOtp = payOtpCode.replace(/\D/g, '').trim();
    if (cleanOtp.length < 4) {
      toast.error('कृपया ६ अंकी OTP प्रविष्ट करा (Please enter 6-digit OTP).');
      return;
    }
    setPayOtpLoading(true);
    try {
      const res = await fetch('/api/payment/pay-access/verify-otp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, mobileNumber: cleanMobile, otp: cleanOtp })
      });
      const data = await res.json();
      if (data.success && data.payToken) {
        try {
          sessionStorage.setItem(`saibhajan_pay_token_${registrationId}`, data.payToken);
        } catch {}
        setVerifying(true);
        setRequiresOtp(false);
        setPayToken(data.payToken);
        toast.success('पडताळणी यशस्वी! पेमेंट पान उघडत आहे...');
      } else {
        toast.error(data.message || 'चुकीचा किंवा कालबाह्य OTP. कृपया पुन्हा प्रयत्न करा.');
      }
    } catch (err) {
      console.error(err);
      toast.error('OTP पडताळणी करताना त्रुटी आली.');
    }
    setPayOtpLoading(false);
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-4">
        <RefreshCw className="animate-spin text-orange-600 mb-3" size={32} />
        <p className="text-stone-600 font-medium">Verifying transaction details...</p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 1A: DONATION PAYMENT SUCCESS -> RENDER OFFICIAL DONATION RECEIPT
  // --------------------------------------------------------------------------
  const isSuccess = 
    statusParam && (
      statusParam.toLowerCase().includes('succ') || 
      statusParam.toLowerCase().includes('comp') || 
      statusParam === 'E000' ||
      statusParam === '200'
    );

  const isDonationSuccess = isSuccess && (
    typeParam === 'donation' || 
    (receiptParam && receiptParam.startsWith('DON'))
  );

  if (isDonationSuccess) {
    const donorName = donationDetails?.donorName || userName || 'Shri Sai Devotee';
    const mobile = donationDetails?.mobileNumber || '';
    const email = donationDetails?.email || '';
    const pan = donationDetails?.panNumber || '';
    const address = donationDetails?.address || '';
    const seva = donationDetails?.sevaType || 'पदयात्रा अन्नदान व महाप्रसाद';
    const amountVal = donationDetails?.amount || amountParam || '1100';
    const mode = donationDetails?.paymentMode || 'Razorpay Gateway (UPI / Online)';
    const txn = donationDetails?.transactionId || txnIdParam || '';
    const receiptNum = donationDetails?.receiptNumber || receiptParam || 'DON-2026';
    const dateStr = donationDetails?.createdAt 
      ? new Date(donationDetails.createdAt).toLocaleDateString('en-GB') 
      : new Date().toLocaleDateString('en-GB');

    return (
      <div className="min-h-screen bg-[#FDFBF7] py-8 px-4 flex flex-col items-center justify-center text-stone-900 payment-receipt-page-wrapper">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="w-full max-w-3xl mb-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-100 px-3.5 py-1.5 rounded-full">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>देणगी यशस्वी! (Donation Confirmed)</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => window.print()}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-2 shadow-md h-10 px-5 rounded-xl cursor-pointer"
            >
              <Printer size={16} />
              <span>पावती प्रिंट करा / Print Receipt</span>
            </Button>
            <Button
              onClick={() => navigate('/donate')}
              variant="outline"
              className="border-stone-300 text-stone-700 h-10 px-4 rounded-xl"
            >
              Donate Again
            </Button>
          </div>
        </div>

        {/* The Authentic Printable Donation Receipt */}
        <div 
          id="donation-receipt-print"
          className="donation-receipt-print-area w-full max-w-3xl bg-white border-4 border-double border-[#e3000f] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden text-stone-900"
        >
          {/* Watermark Logo */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
            <img src="/saibaba_color_portrait.jpg" alt="" className="w-96 h-96 object-contain" />
          </div>

          {/* Devotional Top Invocation */}
          <div className="text-center text-xs md:text-sm font-bold text-[#e3000f] mb-3 tracking-widest">
            ॥ श्री सदगुरु साईनाथाय नमः ॥
          </div>

          {/* Trust Banner Header */}
          <div className="flex items-center justify-between gap-3 border-b-2 border-[#e3000f]/30 pb-4 mb-3">
            <div className="w-16 h-20 border-2 border-[#e3000f] rounded-xl overflow-hidden bg-red-50 flex items-center justify-center shadow-xs shrink-0">
              <img src="/saibaba_color_portrait.jpg" alt="Shri Sai Baba" className="w-full h-full object-cover" />
            </div>

            <div className="flex-1 text-center">
              <img 
                src="/mandal_receipt_banner.png" 
                alt="श्री साईभजन सांस्कृतिक मंडळ" 
                className="h-10 md:h-12 mx-auto object-contain" 
              />
              <div className="text-[#e3000f] text-[9px] md:text-[10px] font-bold leading-tight mt-1">
                <div>(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई.) • (धर्मदाय विश्वस्त क्र. एफ २२६७०.)</div>
                <div>पॅन (PAN): <span className="font-mono font-black text-black">AAGTS3159L</span></div>
                <div className="text-stone-700 font-normal">२६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८.</div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="border border-red-200 bg-red-50/50 text-[#e3000f] px-2.5 py-1.5 rounded-xl text-[10px] font-bold text-center leading-tight">
                <span>नोंदणीकृत विश्वस्त संस्था</span><br/>
                <span className="text-[9px] font-mono text-stone-600">Regd. Public Trust</span>
              </div>
            </div>
          </div>

          {/* Receipt Title */}
          <div className="text-center my-3">
            <span className="bg-[#e3000f] text-white px-5 py-1 rounded-full text-xs md:text-sm font-bold uppercase tracking-wider inline-block shadow-sm">
              अधिकृत देणगी पावती • OFFICIAL DONATION RECEIPT
            </span>
          </div>

          {/* Receipt Meta (No, Date, Txn) */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs mb-4">
            <div>
              <span className="text-stone-500 block text-[10px]">पावती क्रं. / Receipt No:</span>
              <span className="font-mono font-bold text-[#e3000f] text-sm">{receiptNum}</span>
            </div>
            <div>
              <span className="text-stone-500 block text-[10px]">दिनांक / Date:</span>
              <span className="font-bold">{dateStr}</span>
            </div>
            <div>
              <span className="text-stone-500 block text-[10px]">व्यवहार क्रं. / Txn ID:</span>
              <span className="font-mono font-bold text-stone-800">{txn || '—'}</span>
            </div>
            <div>
              <span className="text-stone-500 block text-[10px]">पेमेंट माध्यम / Mode:</span>
              <span className="font-bold text-emerald-800">{mode}</span>
            </div>
          </div>

          {/* Donor Information Grid */}
          <div className="border border-stone-200 rounded-2xl overflow-hidden text-xs mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-200 bg-white">
              <div className="p-3.5 space-y-2">
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">दात्याचे नाव / Donor:</span>
                  <span className="font-bold text-stone-900 flex-1 text-sm">{donorName}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">मोबाईल / Mobile:</span>
                  <span className="font-mono font-bold text-stone-800 flex-1">{mobile || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">ईमेल / Email:</span>
                  <span className="text-stone-700 flex-1">{email || '—'}</span>
                </div>
              </div>

              <div className="p-3.5 space-y-2">
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">पॅन क्रं. / PAN:</span>
                  <span className="font-mono font-bold text-stone-900 flex-1">{pan || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">पत्ता / Address:</span>
                  <span className="text-stone-700 flex-1">{address || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-stone-500 font-medium">सेवा / Purpose:</span>
                  <span className="font-bold text-[#e3000f] flex-1">{seva}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Amount Box */}
          <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-4 mb-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div>
              <span className="text-xs text-stone-500 block uppercase font-bold tracking-wider">
                स्वीकृत देणगी रक्कम / Received Amount
              </span>
              <span className="text-sm font-semibold text-stone-800 italic">
                {numberToWords(amountVal)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-[#e3000f]">
                ₹ {Number(amountVal).toLocaleString('en-IN')}.00
              </span>
            </div>
          </div>

          {/* Footer & Blessing */}
          <div className="pt-3 border-t border-stone-200 flex flex-col md:flex-row justify-between items-end gap-4 text-xs">
            <div className="space-y-1 text-stone-600 max-w-md">
              <p className="text-[10px] text-stone-500">
                * ही संगणकीकृत पावती असून श्री साईभजन सांस्कृतिक मंडळाच्या खात्यात जमा रकमेची अधिकृत पोच आहे.
              </p>
            </div>

            <div className="text-center md:text-right shrink-0">
              <div className="text-[11px] font-bold text-stone-900 mb-1">
                श्री साईभजन सांस्कृतिक मंडळ (भांडुप)
              </div>
              <div className="flex flex-col items-center md:items-end">
                <img 
                  src="/vasul_karnara_signature.png" 
                  alt="Authorized Signatory" 
                  className="h-9 object-contain mb-0.5" 
                />
                <span className="text-[10px] font-semibold text-stone-600 border-t border-stone-300 pt-0.5">
                  अधिकृत स्वाक्षरी / Authorized Signatory
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons Below Receipt (hidden in print) */}
        <div className="mt-6 flex flex-wrap gap-3 justify-center no-print">
          <Button
            onClick={() => window.print()}
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-2 px-6 h-11 rounded-xl shadow-md cursor-pointer"
          >
            <Printer size={16} />
            <span>पावती सेव्ह करा (Save as PDF / Print)</span>
          </Button>
          <Button
            onClick={() => navigate('/donate')}
            variant="outline"
            className="border-stone-300 text-stone-700 h-11 px-6 rounded-xl"
          >
            Donate Again (आणखी देणगी द्या)
          </Button>
          <Button
            onClick={() => navigate('/')}
            variant="ghost"
            className="text-stone-600 h-11 px-6 rounded-xl flex items-center gap-2"
          >
            <Home size={16} />
            <span>Home</span>
          </Button>
        </div>

        {/* Scoped Print Styles for Clean 1-Page A4 Donation Receipt */}
        <style dangerouslySetInnerHTML={{ __html: `
          @page {
            size: A4 portrait;
            margin: 6mm;
          }
          @media print {
            html, body, #root {
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
              visibility: visible !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .payment-receipt-page-wrapper {
              margin: 0 !important;
              padding: 0 !important;
              min-height: auto !important;
              height: auto !important;
              display: block !important;
              background: #ffffff !important;
              visibility: visible !important;
            }
            #donation-receipt-print,
            #donation-receipt-print * {
              visibility: visible !important;
            }
            #donation-receipt-print {
              display: block !important;
              position: relative !important;
              left: auto !important;
              top: auto !important;
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 auto !important;
              padding: 6mm 8mm !important;
              border: 3px double #e3000f !important;
              border-radius: 16px !important;
              box-shadow: none !important;
              background: #ffffff !important;
              box-sizing: border-box !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .no-print, .no-print * {
              display: none !important;
              visibility: hidden !important;
              height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
            }
          }
        `}} />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 1B: OTHER GATEWAY RETURN (REGISTRATION SUCCESS / FAILURE)
  // --------------------------------------------------------------------------
  if (statusParam) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] py-12 px-4 flex flex-col items-center justify-center">
        <Card className="w-full max-w-lg shadow-xl border-orange-200 overflow-hidden bg-white">
          <div className={`p-6 text-white text-center ${isSuccess ? 'bg-gradient-to-r from-emerald-600 to-teal-600' : 'bg-gradient-to-r from-red-600 to-rose-600'}`}>
            {isSuccess ? (
              <CheckCircle2 size={56} className="mx-auto mb-2 text-white animate-bounce" />
            ) : (
              <XCircle size={56} className="mx-auto mb-2 text-white" />
            )}
            <h2 className="text-2xl md:text-3xl font-serif font-bold">
              {isSuccess ? 'Payment Successful' : 'Payment Not Completed'}
            </h2>
            <p className="text-sm text-white/90 mt-1">
              {isSuccess 
                ? 'देयक यशस्वी! श्री साईबाबांच्या सेवेतील आपल्या योगदानाबद्दल धन्यवाद.' 
                : 'पेमेंट अयशस्वी झाले आहे! कृपया लगेच पुन्हा पेमेंट पूर्ण करा, अन्यथा २४ तासांनंतर आपला नोंदणी फॉर्म आपोआप रद्द (Cancel) केला जाईल.'}
            </p>
          </div>

          <CardContent className="p-6 md:p-8 space-y-4">
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 text-sm space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                <span className="text-stone-500">Mandal Trust</span>
                <span className="font-semibold text-stone-900 text-right">Shri Sai Bhajan Sanskrutik Mandal</span>
              </div>

              {txnIdParam && (
                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Transaction ID</span>
                  <span className="font-mono font-bold text-orange-700">{txnIdParam}</span>
                </div>
              )}

              {registrationId && (
                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Registration ID</span>
                  <span className="font-mono font-bold text-stone-800">#{registrationId}</span>
                </div>
              )}

              {amountParam && (
                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Amount Paid</span>
                  <span className="text-lg font-bold text-emerald-700">₹{amountParam}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="text-stone-500">Gateway Status</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                  isSuccess ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {isSuccess ? 'SUCCESS (200 OK)' : statusParam}
                </span>
              </div>
            </div>

            <div className="text-xs text-stone-500 text-center leading-relaxed">
              Official confirmation receipt has been generated. For assistance, contact: 
              <br />
              <strong className="text-stone-700">+91 98699 83860</strong> | <strong className="text-stone-700">info@shreesaibhajan.org</strong>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              {isSuccess && registrationId && sessionParam && formNumberParam ? (
                <>
                  <a
                    href={`/uploads/Receipt_${formNumberParam}.pdf?session=${encodeURIComponent(sessionParam)}`}
                    download={`Saibhajan_Receipt_${formNumberParam}.pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-11 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                  >
                    <Download size={16} />
                    <span>पावती डाउनलोड (Download Receipt PDF)</span>
                  </a>
                  <a
                    href={`/uploads/ID_Card_${formNumberParam}.pdf?session=${encodeURIComponent(sessionParam)}`}
                    download={`Saibhajan_ID_Card_${formNumberParam}.pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                  >
                    <Download size={16} />
                    <span>ओळखपत्र डाउनलोड (Download ID Card PDF)</span>
                  </a>
                  <Button
                    onClick={() => navigate(`/registrations/${registrationId}/form?session=${encodeURIComponent(sessionParam)}`)}
                    variant="outline"
                    className="w-full border-orange-300 text-orange-800 hover:bg-orange-50 cursor-pointer"
                  >
                    <Printer size={16} className="mr-2" />
                    View &amp; Print Entry Pass (Form #{formNumberParam})
                  </Button>
                </>
              ) : isSuccess && registrationId ? (
                <Button 
                  onClick={() => navigate('/payment')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText size={16} />
                  <span>Download Receipt &amp; ID Card</span>
                </Button>
              ) : !isSuccess && registrationId ? (
                <Button
                  onClick={() => navigate(`/payment?id=${registrationId}`)}
                  className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CreditCard size={16} />
                  <span>लगेच पुन्हा पेमेंट करा (Retry Payment Immediately)</span>
                </Button>
              ) : null}
              
              <Button 
                onClick={() => navigate('/')} 
                variant={isSuccess ? 'outline' : 'default'}
                className={`w-full flex items-center justify-center gap-2 cursor-pointer ${isSuccess ? '' : 'bg-orange-600 hover:bg-orange-700 text-white'}`}
              >
                <Home size={16} />
                <span>Go to Homepage</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 2: REGISTRATION PAYMENT CHECKOUT (when ?id=... is provided)
  // --------------------------------------------------------------------------
  if (registrationId) {
    if (verifying) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] p-8 flex flex-col justify-center items-center text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mb-3"></div>
          <p className="text-stone-600 font-medium text-sm">
            नोंदणी पडताळणी सुरू आहे...
          </p>
        </div>
      );
    }

    if (requiresOtp) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] py-8 px-4 flex flex-col justify-center items-center">
          <div className="text-center mb-5 max-w-md w-full">
            <img
              src="/shri_saibhajan_logo.png"
              alt="श्री साईभजन सांस्कृतिक मंडळ"
              className="w-16 h-16 object-contain mx-auto mb-2 drop-shadow-sm"
            />
            <h1 className="text-xl md:text-2xl font-serif font-bold text-stone-900 leading-tight">
              श्री साईभजन सांस्कृतिक मंडळ (रजि.)
            </h1>
          </div>

          <Card className="w-full max-w-md shadow-xl border-orange-200 overflow-hidden bg-white rounded-2xl">
            <CardHeader className="bg-gradient-to-r from-amber-700 via-orange-600 to-red-700 text-white text-center pb-5 pt-6">
              <Lock size={40} className="mx-auto mb-2 text-amber-100" />
              <CardTitle className="text-xl font-serif font-bold">
                सुरक्षित पेमेंट लॉगिन (OTP Verification)
              </CardTitle>
              <CardDescription className="text-amber-100 text-xs mt-1">
                पेमेंट पान उघडण्यासाठी नोंदणीकृत मोबाईल नंबरची WhatsApp OTP पडताळणी आवश्यक आहे.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 px-6 pb-6 space-y-4">
              {payOtpStep === 'mobile' ? (
                <form onSubmit={handlePayAccessRequestOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                      <Phone size={14} className="text-orange-600" />
                      <span>नोंदणीकृत १० अंकी मोबाईल नंबर (Registered Mobile)</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="उदा. 98XXXXXXXX"
                      value={payOtpMobile}
                      onChange={(e) => setPayOtpMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="w-full h-11 rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={payOtpLoading}
                    className="w-full h-11 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    {payOtpLoading ? 'OTP पाठवत आहे...' : 'WhatsApp वर OTP पाठवा (Send OTP)'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handlePayAccessVerifyOtp} className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 text-center">
                    <strong>{payOtpMaskedMobile || payOtpMobile}</strong> या व्हॉट्सॲप नंबरवर ६ अंकी OTP पाठवला आहे.
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                      <Hash size={14} className="text-orange-600" />
                      <span>६ अंकी WhatsApp OTP प्रविष्ट करा</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit OTP"
                      value={payOtpCode}
                      onChange={(e) => setPayOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full h-11 rounded-xl border border-stone-300 bg-white px-3.5 text-center text-lg font-mono font-extrabold tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={payOtpLoading}
                    className="w-full h-11 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    {payOtpLoading ? 'पडताळणी सुरू आहे...' : 'OTP तपासा व पेमेंट पान उघडा (Verify & Unlock)'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => { setPayOtpStep('mobile'); setPayOtpCode(''); }}
                    className="w-full text-xs text-orange-700 hover:underline font-semibold cursor-pointer"
                  >
                    मोबाईल नंबर बदला / पुन्हा OTP पाठवा
                  </button>
                </form>
              )}

              <div className="pt-2 border-t border-stone-100 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/')}
                  className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  <Home size={14} className="mr-1.5" />
                  मुख्य पृष्ठावर जा (Back to Home)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (linkExpired || !userData) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 md:p-8 flex justify-center items-center">
          <Card className="w-full max-w-md shadow-xl border-red-200 overflow-hidden bg-white rounded-2xl">
            <CardHeader className="bg-gradient-to-r from-red-600 to-rose-600 text-white text-center pb-5 pt-6">
              <Clock size={46} className="mx-auto mb-2 text-white" />
              <CardTitle className="text-xl md:text-2xl font-serif font-bold">
                पेमेंट लिंक कालबाह्य झाली आहे
              </CardTitle>
              <CardDescription className="text-red-100 text-xs font-medium mt-1">
                Payment Link Expired / Unpaid Form Cancelled (24 Hours)
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center text-stone-700 pt-6 px-6 space-y-4">
              <p className="text-sm leading-relaxed font-medium">
                {expiredMessage || '२४ तासांच्या आत पेमेंट पूर्ण न झाल्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप कालबाह्य (Expire) व रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'}
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                जर आपले पेमेंट आधीच पूर्ण झाले असेल, तर खालील <strong>पावती व ओळखपत्र</strong> बटणावरून फॉर्म क्रमांक व मोबाईलद्वारे पावती डाउनलोड करा.
              </div>
              <div className="flex flex-col gap-2.5 pt-2">
                <Button
                  onClick={() => navigate('/')}
                  className="w-full h-11 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  नवीन नोंदणी फॉर्म भरा (Register Again)
                </Button>
                <Button
                  onClick={() => {
                    setLinkExpired(false);
                    navigate('/payment');
                  }}
                  variant="outline"
                  className="w-full h-10 border-orange-300 text-orange-800 hover:bg-orange-50 font-semibold rounded-xl cursor-pointer"
                >
                  पावती व ओळखपत्र शोधा (Receipt &amp; ID Card)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (regStatus === 'Rejected') {
      return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 md:p-8 flex justify-center items-center">
          <Card className="w-full max-w-md shadow-xl border-rose-200">
            <CardHeader className="bg-rose-50 rounded-t-lg border-b border-rose-100">
              <CardTitle className="text-2xl text-rose-800 text-center font-serif">नोंदणी नाकारली (Registration Rejected)</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-stone-600 pt-6 space-y-4">
              <p>
                Hi <strong>{userName}</strong>, your registration (ID: #{registrationId}) was rejected by the Mandal team.
              </p>
              <Button onClick={() => navigate('/')} variant="outline" className="mt-4">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (payStatus === 'Completed') {
      return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 md:p-8 flex justify-center items-center">
          <Card className="w-full max-w-md shadow-xl border-emerald-200">
            <CardHeader className="bg-emerald-50 rounded-t-lg border-b border-emerald-100 text-center">
              <CheckCircle2 size={48} className="mx-auto text-emerald-600 mb-2" />
              <CardTitle className="text-2xl text-emerald-800 font-serif">Payment Already Completed</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-stone-600 pt-6 space-y-3">
              <p>
                Hi <strong>{userName}</strong>, your registration fee has already been successfully received!
              </p>
              {justPaidSession?.passToken ? (
                <div className="space-y-2.5 pt-1">
                  {justPaidSession.receiptPdfUrl && (
                    <a
                      href={justPaidSession.receiptPdfUrl}
                      download={`Saibhajan_Receipt_${justPaidSession.formNumber || registrationId}.pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-11 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                    >
                      <Download size={16} />
                      <span>पावती डाउनलोड (Download Receipt PDF)</span>
                    </a>
                  )}
                  {justPaidSession.idCardPdfUrl && (
                    <a
                      href={justPaidSession.idCardPdfUrl}
                      download={`Saibhajan_ID_Card_${justPaidSession.formNumber || registrationId}.pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                    >
                      <Download size={16} />
                      <span>ओळखपत्र डाउनलोड (Download ID Card PDF)</span>
                    </a>
                  )}
                  <Button
                    onClick={() => navigate(`/registrations/${registrationId}/form?session=${encodeURIComponent(justPaidSession.passToken)}`)}
                    variant="outline"
                    className="w-full border-orange-300 text-orange-800 hover:bg-orange-50 cursor-pointer"
                  >
                    <Printer size={16} className="mr-2" />
                    View &amp; Print Entry Pass
                  </Button>
                </div>
              ) : (
                <Button onClick={() => navigate('/payment')} className="bg-orange-600 hover:bg-orange-700 text-white w-full cursor-pointer">
                  OTP द्वारे पावती व ओळखपत्र डाउनलोड करा (Verify via OTP to Download)
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    const subtotalPrice = isFreeBook ? 0 : Math.max(0, basePrice - discountAmount);
    const effectiveRate = chargePercent > 0 ? (chargePercent / 100) * (1 + (gstPercent / 100)) : 0;
    const effectivePrice = subtotalPrice > 0 && effectiveRate > 0
      ? Math.ceil(subtotalPrice / (1 - effectiveRate))
      : subtotalPrice;
    const transactionCharge = effectivePrice - subtotalPrice;

    return (
      <div className="min-h-screen bg-[#FDFBF7] py-8 px-4 flex flex-col justify-center items-center">
        {/* Mandal Brand Header */}
        <div className="text-center mb-5 max-w-lg w-full">
          <img 
            src="/shri_saibhajan_logo.png" 
            alt="श्री साईभजन सांस्कृतिक मंडळ" 
            className="w-16 h-16 object-contain mx-auto mb-2 drop-shadow-sm"
          />
          <h1 className="text-xl md:text-2xl font-serif font-bold text-stone-900 leading-tight">
            श्री साईभजन सांस्कृतिक मंडळ (रजि.)
          </h1>
          <p className="text-xs text-stone-600 mt-0.5">
            २६, आदर्श सहकार सोसायटी, गणेश नगर, भांडुप (प.), मुंबई ४०००७८ • अधिकृत पेमेंट गेटवे
          </p>
        </div>

        <Card className="w-full max-w-lg shadow-xl border-orange-200 overflow-hidden bg-white rounded-2xl">
          {/* Saffron / Maroon Gradient Banner */}
          <div className="bg-gradient-to-r from-amber-700 via-orange-600 to-red-700 text-white p-4 text-center">
            <div className="text-xs font-semibold tracking-widest text-amber-200 uppercase mb-1">
              ॥ ॐ श्री साईनाथाय नमः ॥
            </div>
            <h2 className="text-lg md:text-xl font-bold font-serif">
              पालखी पदयात्रा २०२६ - नोंदणी व शुल्क भरणा
            </h2>
            <div className="inline-block mt-1.5 bg-white/20 backdrop-blur-xs px-3 py-0.5 rounded-full text-xs font-mono font-bold tracking-wider">
              {userData?.formNumber !== null && userData?.formNumber !== undefined
                ? `फॉर्म क्रमांक: #${userData.formNumber}`
                : 'पदयात्री क्रमांक: पेमेंट पूर्ण झाल्यावर लगेच मिळेल'}
            </div>
          </div>

          <CardContent className="space-y-4 pt-5 px-5 md:px-6">
            {/* Devotee Details Summary */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 text-xs md:text-sm space-y-2">
              <div className="flex justify-between items-baseline border-b border-stone-200 pb-1.5">
                <span className="text-stone-500 font-medium">पदयात्रीचे नाव (Devotee):</span>
                <span className="font-bold text-stone-900 text-right">{userName}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-stone-200 pb-1.5">
                <span className="text-stone-500 font-medium">व्हॉट्सॲप / संपर्क:</span>
                <span className="font-semibold text-stone-900 font-mono text-right">
                  +91 {userData?.mobileNumber || '—'}
                </span>
              </div>
              <div className="flex justify-between items-baseline border-b border-stone-200 pb-1.5">
                <span className="text-stone-500 font-medium">पदयात्रा सोहळा:</span>
                <span className="font-medium text-stone-800 text-right">भांडुप ते शिर्डी पदयात्रा</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-stone-500 font-medium">कालावधी (Dates):</span>
                <span className="font-semibold text-red-700 text-right">२३ ते ३१ डिसेंबर २०२६</span>
              </div>
            </div>

            {/* Missing Photo Safety Net — strictly Live Camera capture */}
            {needsPhotoBeforePayment && (
              <div className="p-4 bg-red-50 border-2 border-red-300 rounded-2xl space-y-3">
                <div className="flex items-start gap-2 text-red-800">
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                  <div className="text-xs">
                    <p className="font-bold text-sm">ओळखपत्रासाठी थेट कॅमेऱ्यातून फोटो आवश्यक (Live Photo Required)</p>
                    <p className="text-red-700 mt-0.5">
                      आपला लाईव्ह पासपोर्ट फोटो सेव्ह झालेला नाही. पालखी ओळखपत्रासाठी थेट कॅमेऱ्यातून स्वतःचा फोटो काढणे अनिवार्य आहे.
                    </p>
                  </div>
                </div>
                {uploadingMissingPhoto ? (
                  <div className="p-4 text-center text-sm font-bold text-red-700 flex items-center justify-center gap-2">
                    <RefreshCw size={16} className="animate-spin" /> फोटो सेव्ह होत आहे...
                  </div>
                ) : (
                  <LiveCameraCapture
                    label="ओळखपत्र फोटो"
                    onCapture={(file) => handleMissingPhotoCapture(file)}
                  />
                )}
              </div>
            )}

            {/* Urgent Payment Failed / Incomplete Alert Notification */}
            {payStatus === 'Pending' && paymentAttemptNotice && (
              <div
                role="alert"
                className="p-4 bg-red-50 border-2 border-red-500 rounded-2xl shadow-sm space-y-2.5 animate-pulse-once"
              >
                <div className="flex items-start gap-2.5">
                  <XCircle size={22} className="text-red-600 shrink-0 mt-0.5" />
                  <div className="text-xs md:text-sm space-y-1">
                    <p className="font-extrabold text-red-800">
                      {paymentAttemptNotice.type === 'failed'
                        ? 'पेमेंट अयशस्वी झाले (Payment Failed) — कृपया लगेच पुन्हा पेमेंट करा!'
                        : 'पेमेंट अद्याप पूर्ण झालेले नाही (Payment Pending)!'}
                    </p>
                    <p className="text-red-900 font-semibold leading-relaxed">
                      कृपया तात्काळ (लगेच) पेमेंट पूर्ण करा, अन्यथा २४ तासांनंतर आपला नोंदणी फॉर्म व पेमेंट लिंक आपोआप रद्द (Cancel) केली जाईल.
                    </p>
                    <p className="text-[11px] text-red-700">
                      If payment failed or was interrupted, you must complete payment immediately — otherwise your registration form will be automatically cancelled.
                    </p>
                    {paymentAttemptNotice.reason && (
                      <p className="text-[11px] text-red-600 bg-white/80 border border-red-200 rounded-lg px-2.5 py-1 mt-1">
                        कारण / Reason: {paymentAttemptNotice.reason}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    setPaymentAttemptNotice(null);
                    handlePayNow();
                  }}
                  disabled={loading || needsPhotoBeforePayment}
                  className="w-full h-10 bg-red-600 hover:bg-red-700 text-white font-bold text-xs md:text-sm rounded-xl cursor-pointer shadow-sm"
                >
                  लगेच पुन्हा पेमेंट करा (Pay Immediately / Retry Payment)
                </Button>
              </div>
            )}

            {/* 24-Hour Payment Link Validity Countdown & Mandatory Warning */}
            {payStatus === 'Pending' && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl px-3.5 py-2.5 space-y-1.5 text-xs">
                {remainingSeconds !== null && remainingSeconds > 0 && (
                  <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-1.5">
                    <div className="flex items-center gap-2 text-amber-900 font-semibold">
                      <Clock size={16} className="text-amber-700 shrink-0" />
                      <span>पेमेंट लिंक वैधता (24 तास मुदत):</span>
                    </div>
                    <span className="font-mono font-extrabold text-red-700 whitespace-nowrap">
                      {formatCountdown(remainingSeconds)}
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-red-800 leading-snug">
                  <AlertCircle size={15} className="text-red-600 shrink-0 mt-0.5" />
                  <p className="font-semibold text-[11px] md:text-xs">
                    सूचना: पेमेंट अयशस्वी (Failed) झाल्यास किंवा अपूर्ण राहिल्यास लगेच पुन्हा पेमेंट पूर्ण करणे आवश्यक आहे — अन्यथा २४ तासांत आपला फॉर्म आपोआप रद्द (Cancel) होईल.
                    <span className="block font-normal text-amber-900 mt-0.5">
                      (If payment fails, please pay immediately; otherwise your form will be cancelled after 24 hours.)
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Fee Card */}
            <div className="bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50 border-2 border-orange-300 p-4 md:p-5 rounded-2xl text-center shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-950 block">
                एकूण देय रक्कम / Total Payable Amount
              </span>
              <div className="text-4xl md:text-5xl font-extrabold text-stone-900 mt-1 font-serif tracking-tight">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </div>
              {subtotalPrice > 0 && transactionCharge > 0 ? (
                <div className="mt-3 pt-3 border-t border-orange-200/80 text-xs text-stone-700 space-y-1 text-left max-w-xs mx-auto">
                  <div className="flex justify-between">
                    <span>नोंदणी शुल्क (Registration Fee):</span>
                    <span className="font-semibold">₹{basePrice.toLocaleString('en-IN')}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>कूपन सूट (Coupon Discount):</span>
                      <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-amber-900">
                    <span>पेमेंट गेटवे शुल्क ({chargePercent}% + GST):</span>
                    <span className="font-semibold">+₹{transactionCharge.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 mt-1 border-t border-orange-200 font-extrabold text-stone-900 text-sm">
                    <span>एकूण देय (Total Payable):</span>
                    <span>₹{effectivePrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ) : (
                <span className="text-[11px] text-stone-500 block mt-1">
                  (सर्व सेवा व पालखी सोहळा सुविधा समाविष्ट / All inclusive)
                </span>
              )}
              {discountAmount > 0 && subtotalPrice === 0 && (
                <div className="inline-block mt-2 px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                  कूपन सूट: -₹{discountAmount}
                </div>
              )}
            </div>

            {/* Optional Coupon Code Accordion / Input */}
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="कूपन कोड असल्यास प्रविष्ट करा (Optional)" 
                className="flex-1 h-10 rounded-xl border border-stone-300 bg-white px-3 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                value={couponCode} 
                onChange={(e) => setCouponCode(e.target.value)} 
                disabled={couponApplied}
              />
              <Button 
                variant="outline" 
                onClick={handleApplyCoupon} 
                disabled={!couponCode || couponApplied}
                className="h-10 px-4 text-xs font-semibold rounded-xl"
              >
                {couponApplied ? 'लागू केले' : 'Apply'}
              </Button>
            </div>

            {/* Terms Status Badge */}
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>पदयात्रेचे सर्व नियम व अटी मान्य केल्या आहेत</span>
              </span>
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="text-red-700 hover:text-red-900 font-bold underline text-[11px] shrink-0 ml-2 cursor-pointer"
              >
                ९ नियम पहा
              </button>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 px-5 md:px-6 pb-6 pt-1">
            {isFreeBook && (
              <div className="w-full p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-center text-xs text-emerald-800 font-bold flex items-center justify-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                <span>मोफत पदयात्री फॉर्म (Book 1801-2100) • Free Devotee Form Approved (₹0)</span>
              </div>
            )}

            <Button 
              className={`w-full text-base md:text-lg h-12 md:h-13 text-white font-bold shadow-lg rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-all ${
                isFreeBook || effectivePrice === 0 
                  ? 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-600 hover:from-emerald-700' 
                  : 'bg-gradient-to-r from-red-600 via-[#e3000f] to-orange-600 hover:from-red-700 hover:to-orange-700'
              }`}
              onClick={handlePayNow} 
              disabled={loading || needsPhotoBeforePayment || uploadingMissingPhoto}
            >
              <ShieldCheck size={20} />
              {loading 
                ? (activeGateway === 'ICICI' ? 'ICICI Bank गेटवेवर नेत आहे...' : 'सुरक्षित पेमेंट सुरू होत आहे... / Opening Gateway...')
                : (isFreeBook || effectivePrice === 0 
                    ? 'मोफत नोंदणी पूर्ण करा ₹0 (Complete Free Registration)' 
                    : `आता पेमेंट करा ₹${effectivePrice} (Pay Now)`
                  )}
            </Button>

            <div className="text-center space-y-1 pt-1">
              <p className="text-[11px] text-stone-500 font-medium">
                🔒 {activeGateway === 'ICICI' ? 'ICICI Bank अधिकृत पेमेंट गेटवे • ' : ''}256-bit SSL सुरक्षित गेटवे • Google Pay, PhonePe, Paytm, UPI, Debit/Credit Cards व Net Banking
              </p>
              <Link 
                to="/" 
                className="text-xs text-stone-500 hover:text-orange-700 underline inline-block pt-1 cursor-pointer font-medium"
              >
                ← मुख्य पानावर परत जा (Back to Home)
              </Link>
            </div>
          </CardFooter>
        </Card>

        {/* Terms and Conditions Dialog Modal */}
        <Dialog open={showTermsModal} onOpenChange={setShowTermsModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 rounded-2xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center text-red-700 bg-red-100 rounded-full py-2 mb-2 mx-auto w-64 shadow-xs border border-red-200">
                प्रतिज्ञा व नियम / Terms
              </DialogTitle>
              <DialogDescription className="text-center text-xs text-stone-500">
                वार्षिक शिर्डी पालखी पदयात्रा २०२६ - नियम, अटी व प्रतिज्ञा
              </DialogDescription>
            </DialogHeader>

            {/* व्यसनमुक्ती अभियान सूचना */}
            <div className="my-3 bg-gradient-to-r from-red-50 via-amber-50 to-orange-50 border-2 border-red-400 rounded-xl p-4 shadow-xs">
              <div className="flex items-center gap-2 text-red-700 font-bold text-sm md:text-base mb-2 border-b border-red-200 pb-2">
                <span className="text-xl">⚠️</span>
                <span>महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान</span>
              </div>
              <p className="text-stone-800 leading-relaxed font-medium text-xs md:text-sm text-justify">
                श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
              </p>
              <div className="bg-white/90 border border-red-200 rounded-lg p-2.5 mt-3 text-center">
                <p className="text-red-700 font-bold text-xs md:text-sm italic">
                  “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”
                </p>
              </div>
            </div>

            <div className="space-y-3 text-stone-700 my-4 text-xs md:text-sm text-justify">
              <p className="flex gap-2"><span className="text-red-600 font-bold">१.</span> <span>मी साईबाबांचा अनन्य दास असून मी श्री साईभजन सांस्कृतिक मंडळाच्या पदयात्रेत सहभागी होऊ इच्छितो.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">२.</span> <span>मी नित्यनियमाने पालखी घेण्यास प्रयत्न करेन व बाबांच्या नामस्मरणात व भजनात वेळ घालवीन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">३.</span> <span>मी पालखी सोहळ्यात मद्यपान, अंमली पदार्थांचे सेवन (चरस, गांजा, गर्द वगैरे) करणार नाही. तसेच धुम्रपान व तंबाखू सेवन करणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">४.</span> <span>मी श्री साईभजन सांस्कृतिक मंडळ व मंडळासाठी पुरस्कृत असलेली संस्था किंवा कंपनीच्या व्यतिरिक्त कोणत्याही वैयक्तिक पक्षाची, मंडळाची संस्थेची अथवा कंपनीची जाहिरात करणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">५.</span> <span>पालखी सोहळ्यादरम्यान देण्यात येणारे भोजन हा साईप्रसाद समजून त्याबाबत कोणत्याही प्रकारची तक्रार न करता सेवन करीन. तसेच त्याव्यतिरिक्त इतरत्र कोठेही खाणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">६.</span> <span>मी मंडळाने योजलेल्या दोन निशाणांपैकी पुढील निशाणाच्यापुढे जाणार नाही. तसेच शेवटच्या सांकेतिक निशाणाच्या मागे राहणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">७.</span> <span>मी पदयात्रे दरम्यान चप्पल (स्लीपर) घालूनच चालीन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">८.</span> <span>मी वैयक्तिक आवश्यक वस्तू उदा. बॅटरी, टॉवेल, चादर, झोळी, कानटोपी, स्वेटर, पाण्याची बाटली, इत्यादी न विसरता सोबत घेईन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">९.</span> <span>मंडळाकडून वेळोवेळी येणारे SMS आणि त्याद्वारे येणारी माहिती व सुचना मला मान्य असतील.</span></p>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-200 flex flex-col gap-3">
              <Button 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 cursor-pointer flex items-center justify-center gap-2 shadow-md"
                onClick={() => {
                  setHasReadTerms(true);
                  setTermsAccepted(true);
                  setShowTermsModal(false);
                  toast.success("पदयात्रेचे सर्व नियम व अटी वाचून मान्य केल्या! (Terms & Rules Read & Accepted) ✓");
                }}
              >
                ✓ मी वरील सर्व नियम वाचले व मला मान्य आहेत (I Have Read & Accept All Rules)
              </Button>
              <Button 
                variant="outline" 
                className="w-full h-10 text-stone-600 cursor-pointer"
                onClick={() => setShowTermsModal(false)}
              >
                बंद करा (Close)
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Terms and Conditions Dialog Modal */}
        <Dialog open={showTermsModal} onOpenChange={setShowTermsModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 rounded-2xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center text-red-700 bg-red-100 rounded-full py-2 mb-2 mx-auto w-64 shadow-xs border border-red-200">
                प्रतिज्ञा व नियम / Terms
              </DialogTitle>
              <DialogDescription className="text-center text-xs text-stone-500">
                वार्षिक शिर्डी पालखी पदयात्रा २०२६ - नियम, अटी व प्रतिज्ञा
              </DialogDescription>
            </DialogHeader>

            {/* व्यसनमुक्ती अभियान सूचना */}
            <div className="my-3 bg-gradient-to-r from-red-50 via-amber-50 to-orange-50 border-2 border-red-400 rounded-xl p-4 shadow-xs">
              <div className="flex items-center gap-2 text-red-700 font-bold text-sm md:text-base mb-2 border-b border-red-200 pb-2">
                <span className="text-xl">⚠️</span>
                <span>महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान</span>
              </div>
              <p className="text-stone-800 leading-relaxed font-medium text-xs md:text-sm text-justify">
                श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
              </p>
              <div className="bg-white/90 border border-red-200 rounded-lg p-2.5 mt-3 text-center">
                <p className="text-red-700 font-bold text-xs md:text-sm italic">
                  “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”
                </p>
              </div>
            </div>

            <div className="space-y-3 text-stone-700 my-4 text-xs md:text-sm text-justify">
              <p className="flex gap-2"><span className="text-red-600 font-bold">१.</span> <span>मी साईबाबांचा अनन्य दास असून मी श्री साईभजन सांस्कृतिक मंडळाच्या पदयात्रेत सहभागी होऊ इच्छितो.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">२.</span> <span>मी नित्यनियमाने पालखी घेण्यास प्रयत्न करेन व बाबांच्या नामस्मरणात व भजनात वेळ घालवीन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">३.</span> <span>मी पालखी सोहळ्यात मद्यपान, अंमली पदार्थांचे सेवन (चरस, गांजा, गर्द वगैरे) करणार नाही. तसेच धुम्रपान व तंबाखू सेवन करणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">४.</span> <span>मी श्री साईभजन सांस्कृतिक मंडळ व मंडळासाठी पुरस्कृत असलेली संस्था किंवा कंपनीच्या व्यतिरिक्त कोणत्याही वैयक्तिक पक्षाची, मंडळाची संस्थेची अथवा कंपनीची जाहिरात करणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">५.</span> <span>पालखी सोहळ्यादरम्यान देण्यात येणारे भोजन हा साईप्रसाद समजून त्याबाबत कोणत्याही प्रकारची तक्रार न करता सेवन करीन. तसेच त्याव्यतिरिक्त इतरत्र कोठेही खाणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">६.</span> <span>मी मंडळाने योजलेल्या दोन निशाणांपैकी पुढील निशाणाच्यापुढे जाणार नाही. तसेच शेवटच्या सांकेतिक निशाणाच्या मागे राहणार नाही.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">७.</span> <span>मी पदयात्रे दरम्यान चप्पल (स्लीपर) घालूनच चालीन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">८.</span> <span>मी वैयक्तिक आवश्यक वस्तू उदा. बॅटरी, टॉवेल, चादर, झोळी, कानटोपी, स्वेटर, पाण्याची बाटली, इत्यादी न विसरता सोबत घेईन.</span></p>
              <p className="flex gap-2"><span className="text-red-600 font-bold">९.</span> <span>मंडळाकडून वेळोवेळी येणारे SMS आणि त्याद्वारे येणारी माहिती व सुचना मला मान्य असतील.</span></p>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-200 flex flex-col gap-3">
              <Button 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 cursor-pointer flex items-center justify-center gap-2 shadow-md"
                onClick={() => {
                  setHasReadTerms(true);
                  setTermsAccepted(true);
                  setShowTermsModal(false);
                  toast.success("पदयात्रेचे सर्व नियम व अटी वाचून मान्य केल्या! (Terms & Rules Read & Accepted) ✓");
                }}
              >
                ✓ मी वरील सर्व नियम वाचले व मला मान्य आहेत (I Have Read & Accept All Rules)
              </Button>
              <Button 
                variant="outline" 
                className="w-full h-10 text-stone-600 cursor-pointer"
                onClick={() => setShowTermsModal(false)}
              >
                बंद करा (Close)
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 3: GENERAL PORTAL LANDING / STATUS VERIFICATION (no ?id and no ?status)
  // Provides active Devotee lookup & Payment Gateway verification portal.
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FDFBF7] py-12 px-4 flex flex-col items-center justify-center text-stone-800">
      <div className="w-full max-w-2xl space-y-6">
        {/* Mandal Card Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck size={16} className="text-emerald-600" />
            <span>Secure Payment Gateway • Devotee Status Verification Portal</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900">
            श्री साईभजन सांस्कृतिक मंडळ
          </h1>
          <p className="text-sm md:text-base text-stone-600 max-w-lg mx-auto">
            Official Payment Gateway Response & Status Verification Portal for Shri Sai Bhajan Sanskrutik Mandal, Bhandup, Mumbai.
          </p>
        </div>

        {/* Verification / Lookup Card */}
        <Card className="shadow-xl border-orange-200 bg-white overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-6">
            <CardTitle className="text-xl md:text-2xl font-serif">
              पावती व ओळखपत्र डाउनलोड / शुल्क भरणा
            </CardTitle>
            <CardDescription className="text-orange-100">
              आपला फॉर्म क्रमांक व नोंदणीकृत मोबाईल क्रमांक टाकून व्हॉट्सॲप OTP द्वारे पडताळणी करा (Verify with Form No. + Mobile No. &amp; WhatsApp OTP).
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {lookupStep === 'input' && (
              <form onSubmit={handleLookupRequestOtp} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      फॉर्म क्रमांक (Form Number) *
                    </label>
                    <div className="relative">
                      <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={lookupFormNo}
                        onChange={(e) => setLookupFormNo(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="उदा. 84"
                        className="w-full h-12 rounded-xl border border-stone-300 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      नोंदणीकृत मोबाईल क्र. (Mobile Number) *
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={12}
                        value={lookupMobile}
                        onChange={(e) => setLookupMobile(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="१० अंकी मोबाईल नंबर"
                        className="w-full h-12 rounded-xl border border-stone-300 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={searching}
                  className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  {searching ? <RefreshCw className="animate-spin" size={16} /> : <Lock size={16} />}
                  <span>व्हॉट्सॲप OTP पाठवा (Send WhatsApp OTP)</span>
                </Button>
              </form>
            )}

            {lookupStep === 'otp' && (
              <form onSubmit={handleLookupVerifyOtp} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  फॉर्म क्र. <strong className="font-mono">#{lookupFormNo}</strong> साठी आपल्या नोंदणीकृत व्हॉट्सॲप क्रमांकावर (<strong className="font-mono">{maskedMobile}</strong>) ६ अंकी OTP पाठवला आहे.
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    व्हॉट्सॲप OTP प्रविष्ट करा (Enter 6-Digit OTP) *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={lookupOtp}
                    onChange={(e) => setLookupOtp(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="6-digit OTP"
                    className="w-full h-12 rounded-xl border border-stone-300 px-4 text-center text-lg tracking-[0.4em] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    autoFocus
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Button
                    type="submit"
                    disabled={searching}
                    className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    {searching ? <RefreshCw className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
                    <span>OTP पडताळणी करा (Verify OTP)</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={searching}
                    onClick={handleLookupRequestOtp}
                    className="h-12 px-4 rounded-xl border-stone-300 text-stone-700 font-semibold cursor-pointer"
                  >
                    पुन्हा OTP पाठवा
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={handleResetLookup}
                  className="text-xs text-stone-500 hover:text-orange-600 underline block mx-auto cursor-pointer"
                >
                  फॉर्म क्रमांक किंवा मोबाईल क्रमांक बदला (Change Details)
                </button>
              </form>
            )}

            {lookupStep === 'verified' && searchResult && (
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl border ${searchResult.paymentStatus === 'Completed' ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-300'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-white border border-stone-200 text-red-700">
                      फॉर्म क्रं.: #{searchResult.formNumber}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${searchResult.paymentStatus === 'Completed' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
                      {searchResult.paymentStatus === 'Completed' ? (
                        <><CheckCircle2 size={13} /> भरणा पूर्ण (Paid)</>
                      ) : (
                        <><CreditCard size={13} /> पेमेंट प्रलंबित (Pending)</>
                      )}
                    </span>
                  </div>

                  <p className="font-bold text-stone-900 text-base">
                    {searchResult.fullName}
                    {searchResult.marathiName && searchResult.marathiName !== searchResult.fullName && (
                      <span className="text-stone-600 font-medium text-sm ml-1.5">({searchResult.marathiName})</span>
                    )}
                  </p>
                  <p className="text-xs text-stone-600 mt-1">
                    नोंदणी स्थिती (Status): <strong className="text-stone-800">{searchResult.status}</strong>
                  </p>
                </div>

                {searchResult.paymentStatus === 'Completed' ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {searchResult.receiptPdfUrl && (
                        <a
                          href={searchResult.receiptPdfUrl}
                          download={`Saibhajan_Receipt_${searchResult.formNumber}.pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className="h-12 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                        >
                          <Download size={16} />
                          <span>पावती डाउनलोड (Receipt PDF)</span>
                        </a>
                      )}
                      {searchResult.idCardPdfUrl && (
                        <a
                          href={searchResult.idCardPdfUrl}
                          download={`Saibhajan_ID_Card_${searchResult.formNumber}.pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className="h-12 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                        >
                          <Download size={16} />
                          <span>ओळखपत्र डाउनलोड (ID Card PDF)</span>
                        </a>
                      )}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const qs = searchResult.passToken ? `?session=${encodeURIComponent(searchResult.passToken)}` : '';
                        navigate(`/registrations/${searchResult.id}/form${qs}`);
                      }}
                      className="w-full h-11 rounded-xl border-orange-300 text-orange-800 hover:bg-orange-50 font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer size={16} />
                      <span>प्रवेश पत्रिका व पावती प्रिंट पहा (View &amp; Print Pass)</span>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
                      आपले नोंदणी शुल्क अद्याप प्राप्त झालेले नाही. आपला फॉर्म क्रं. <strong>#{searchResult.formNumber}</strong> निश्चित करण्यासाठी व पावती / ओळखपत्र डाउनलोड करण्यासाठी कृपया खालील बटनावर क्लिक करून ऑनलाइन शुल्क भरा.
                    </p>
                    <Button
                      type="button"
                      onClick={() => navigate(`/payment?id=${searchResult.id}`)}
                      className="w-full h-12 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                    >
                      <CreditCard size={18} />
                      <span>आता शुल्क भरा (Complete Payment Now)</span>
                    </Button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleResetLookup}
                  className="text-xs text-stone-500 hover:text-orange-600 underline block mx-auto cursor-pointer"
                >
                  दुसरा फॉर्म तपासा (Check Another Form)
                </button>
              </div>
            )}

            {/* Quick Links for Devotees & Verification */}
            <div className="pt-4 border-t border-stone-200">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3">
                Live Online Forms
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <Link
                  to="/register"
                  className="p-4 rounded-2xl border border-orange-200 hover:border-orange-400 bg-orange-50/50 hover:bg-orange-50 transition flex items-center justify-between group"
                >
                  <div>
                    <span className="font-bold text-stone-900 block text-sm group-hover:text-orange-600">
                      Padyatra Registration Form
                    </span>
                    <span className="text-xs text-stone-500">
                      ऑनलाइन पदयात्रा नोंदणी अर्ज
                    </span>
                  </div>
                  <ArrowRight size={18} className="text-orange-600 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/terms"
                  className="p-4 rounded-2xl border border-stone-200 hover:border-orange-400 bg-stone-50 hover:bg-orange-50 transition flex items-center justify-between group"
                >
                  <div>
                    <span className="font-bold text-stone-900 block text-sm group-hover:text-orange-600">
                      Registration Terms & Policies
                    </span>
                    <span className="text-xs text-stone-500">
                      पदयात्रा नोंदणी नियमावली व अटी
                    </span>
                  </div>
                  <ArrowRight size={18} className="text-orange-600 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Trust & Merchant Information */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-xs text-stone-600 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-stone-800">
                <ShieldCheck size={16} className="text-orange-600" />
                <span>Merchant Compliance Details</span>
              </div>
              <p><strong>Merchant Name:</strong> Shri Sai Bhajan Sanskrutik Mandal</p>
              <p><strong>Registered Address:</strong> 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup (West), Mumbai 400078</p>
              <p><strong>PAN:</strong> AAGTS3159L | <strong>Contact:</strong> +91 98699 83860 | <strong>Email:</strong> info@shreesaibhajan.org</p>
              <div className="pt-2 flex flex-wrap gap-4 text-orange-700 underline">
                <Link to="/terms">Terms & Conditions</Link>
                <Link to="/privacy">Privacy Policy</Link>
                <Link to="/cancellation">Cancellation & Refund Policy</Link>
                <Link to="/contact">Contact Us</Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
