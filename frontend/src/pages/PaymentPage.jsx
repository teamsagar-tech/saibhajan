import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CheckCircle2, XCircle, ShieldCheck, Heart, Home, ArrowRight, Printer, Search, RefreshCw, FileText } from 'lucide-react';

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
  const txnIdParam = params.get('txnId') || params.get('txnid') || params.get('Payment_ID') || '';
  const receiptParam = params.get('receipt') || params.get('receiptNumber') || '';
  const typeParam = params.get('type') || '';
  const amountParam = params.get('amount') || '';

  const [loading, setLoading] = useState(false);
  const [basePrice, setBasePrice] = useState(1700);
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

  // Donation details state
  const [donationDetails, setDonationDetails] = useState(null);

  // Lookup state for manual status check on portal
  const [searchRef, setSearchRef] = useState('');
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
        const res = await fetch(`/api/payment/check-status/${registrationId}`);
        const data = await res.json();
        if (data.success) {
          setRegStatus(data.data.status);
          setPayStatus(data.data.paymentStatus);
          setUserName(data.data.fullName);
          setUserData(data.data);
        } else {
          toast.error('Registration not found');
        }
      } catch (err) {
        toast.error('Error verifying registration');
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
          if (data.isFreeBook) {
            setIsFreeBook(true);
          }
          if (data.razorpayKeyId) {
            setRazorpayKey(data.razorpayKeyId);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkStatus();
    fetchPrice();
  }, [registrationId]);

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

  const handleRazorpayPayment = async () => {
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, couponCode: couponApplied ? couponCode : undefined })
      });
      const orderData = await orderRes.json();
      
      if (!orderData.success) {
        toast.error(orderData.message || 'Failed to create Razorpay order');
        setLoading(false);
        return;
      }

      if (orderData.isFree) {
        toast.success('Registration completed with 100% discount!');
        setPayStatus('Completed');
        setLoading(false);
        setTimeout(() => {
          navigate(`/registrations/${registrationId}/form?autoPrint=true`);
        }, 800);
        return;
      }

      const options = {
        key: orderData.key || razorpayKey || 'rzp_live_U1At7nTmP34iDx',
        amount: orderData.order.amount,
        currency: orderData.order.currency || 'INR',
        name: "श्री साईभजन सांस्कृतिक मंडळ",
        description: "वार्षिक पालखी पदयात्रा नोंदणी शुल्क",
        image: "/logo.png",
        order_id: orderData.order.id,
        prefill: {
          name: userData?.fullName || userName || '',
          contact: userData?.mobileNumber || '',
          email: userData?.email || ''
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
              toast.success('Payment verified successfully!');
              setPayStatus('Completed');
              setTimeout(() => {
                navigate(`/registrations/${registrationId}/form?autoPrint=true`);
              }, 1200);
            } else {
              toast.error(verifyData.message || 'Payment verification failed');
            }
          } catch (e) {
            toast.error('Error verifying payment');
          }
        },
        theme: {
          color: "#e3000f"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(response.error?.description || 'Payment was unsuccessful');
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Error processing payment');
    }
    setLoading(false);
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!searchRef.trim()) return;
    setSearching(true);
    setSearchResult(null);

    try {
      if (searchRef.toUpperCase().startsWith('DON-')) {
        const res = await fetch(`/api/payment/donation/${encodeURIComponent(searchRef.trim())}`);
        const data = await res.json();
        if (data.success) {
          setSearchResult({ type: 'donation', ...data.data });
          setSearching(false);
          return;
        }
      }

      const res = await fetch(`/api/payment/check-status/${encodeURIComponent(searchRef.trim())}`);
      const data = await res.json();
      if (data.success) {
        setSearchResult({ type: 'registration', ...data.data });
      } else {
        toast.error('No record found for this reference.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error looking up record');
    }
    setSearching(false);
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
                : 'देयक पूर्ण झाले नाही. कृपया पुन्हा प्रयत्न करा किंवा मंडळाशी संपर्क साधा.'}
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

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              {isSuccess && registrationId && (
                <Button 
                  onClick={() => navigate(`/registrations/${registrationId}/form?autoPrint=true`)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2"
                >
                  <FileText size={16} />
                  <span>View Entry Pass</span>
                </Button>
              )}
              
              <Button 
                onClick={() => navigate('/')} 
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center gap-2"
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
    if (regStatus !== 'Approved') {
      return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 md:p-8 flex justify-center items-center">
          <Card className="w-full max-w-md shadow-xl border-amber-200">
            <CardHeader className="bg-amber-50 rounded-t-lg border-b border-amber-100">
              <CardTitle className="text-2xl text-amber-800 text-center font-serif">Pending Approval</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-stone-600 pt-6 space-y-4">
              <p>
                Hi <strong>{userName}</strong>, your registration (ID: #{registrationId}) is currently under review by our Mandal verification team.
              </p>
              <p className="text-sm text-stone-500">
                You will receive a WhatsApp message once it is approved and ready for payment.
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
            <CardContent className="text-center text-stone-600 pt-6 space-y-4">
              <p>
                Hi <strong>{userName}</strong>, your registration fee has already been successfully received!
              </p>
              <Button onClick={() => navigate(`/registrations/${registrationId}/form?autoPrint=true`)} className="bg-orange-600 hover:bg-orange-700 text-white w-full">
                View & Print Entry Pass
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#FDFBF7] p-4 md:p-8 flex justify-center items-center">
        <Card className="w-full max-w-md shadow-xl border-orange-200">
          <CardHeader className="bg-orange-50/70 border-b border-orange-100 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider mx-auto mb-2">
              <ShieldCheck size={14} className="text-orange-600" />
              <span>Official Payment Gateway</span>
            </div>
            <CardTitle className="text-2xl font-serif text-stone-900">Complete Padyatra Payment</CardTitle>
            <CardDescription>
              Participant: <strong className="text-stone-800">{userName}</strong> (ID: #{registrationId})
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="bg-white border-2 border-orange-200 p-6 rounded-2xl text-center shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wider text-stone-500">Registration Fee</p>
              <p className="text-4xl font-extrabold text-stone-900 mt-2">
                ₹{Math.max(0, basePrice - discountAmount)}
              </p>
              {discountAmount > 0 && (
                <p className="text-sm text-emerald-600 mt-2 font-medium">Coupon applied: -₹{discountAmount}</p>
              )}
            </div>
            
            <div className="flex space-x-2 pt-2">
              <input 
                type="text" 
                placeholder="Coupon Code (Optional)" 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                value={couponCode} 
                onChange={(e) => setCouponCode(e.target.value)} 
                disabled={couponApplied}
              />
              <Button variant="outline" onClick={handleApplyCoupon} disabled={!couponCode || couponApplied}>
                {couponApplied ? 'Applied' : 'Apply'}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            {isFreeBook && (
              <div className="w-full p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-center text-xs text-emerald-800 font-bold flex items-center justify-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                <span>मोफत पदयात्री फॉर्म (Book 1801-2100) • Free Devotee Form Approved (₹0)</span>
              </div>
            )}

            <Button 
              className={`w-full text-base h-12 text-white font-bold shadow-md cursor-pointer flex items-center justify-center gap-2 ${
                isFreeBook || effectivePrice === 0 
                  ? 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-600 hover:from-emerald-700' 
                  : 'bg-gradient-to-r from-red-600 via-[#e3000f] to-red-600 hover:from-red-700 hover:to-red-800'
              }`}
              onClick={handleRazorpayPayment} 
              disabled={loading}
            >
              <ShieldCheck size={18} />
              {loading 
                ? 'प्रक्रिया सुरू आहे... / Processing...' 
                : (isFreeBook || effectivePrice === 0 
                    ? 'मोफत नोंदणी पूर्ण करा ₹0 (Complete Free Registration)' 
                    : `Pay Registration Fee ₹${effectivePrice} (Razorpay - UPI / Cards / NetBanking)`
                  )}
            </Button>

            <p className="text-[11px] text-center text-stone-500">
              Secured with 256-bit SSL encryption. All major UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards & Net Banking accepted.
            </p>
          </CardFooter>
        </Card>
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
              Check Payment & Registration Status
            </CardTitle>
            <CardDescription className="text-orange-100">
              Enter your Registration ID to verify your Padayatra confirmation pass status.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                type="text"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                placeholder="e.g. 101 or DON-2026-123456"
                className="flex-1 h-12 rounded-xl border border-stone-300 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
              />
              <Button 
                type="submit" 
                disabled={searching}
                className="h-12 px-6 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl flex items-center gap-2"
              >
                {searching ? <RefreshCw className="animate-spin" size={16} /> : <Search size={16} />}
                <span>Verify</span>
              </Button>
            </form>

            {searchResult && (
              <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-sm space-y-2">
                <p className="font-bold text-stone-900">
                  Record Found: {searchResult.fullName || searchResult.donorName}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>Status: <span className="font-semibold text-emerald-700">{searchResult.status || searchResult.paymentStatus}</span></div>
                  <div>Type: <span className="font-semibold capitalize">{searchResult.type || searchResult.sevaType}</span></div>
                </div>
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
