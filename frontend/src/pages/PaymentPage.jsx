import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CheckCircle2, XCircle, ShieldCheck, Heart, Home, ArrowRight, Printer, Search, RefreshCw, FileText } from 'lucide-react';

export default function PaymentPage() {
  useEffect(() => {
    document.title = "Payment & Verification - Shri Sai Bhajan Sanskrutik Mandal";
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
  const [verifying, setVerifying] = useState(Boolean(registrationId));
  const [razorpayKey, setRazorpayKey] = useState('');

  // Lookup state for manual status check on portal
  const [searchRef, setSearchRef] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);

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
        const res = await fetch('/api/payment/price');
        const data = await res.json();
        if (data.success) {
          setBasePrice(data.price);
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
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleIciciPayment = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payment/icici/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          couponCode: couponApplied ? couponCode : undefined
        })
      });
      const data = await res.json();
      if (data.success && data.paymentURL) {
        toast.success('Redirecting to ICICI Bank Payment Gateway...');
        window.location.href = data.paymentURL;
        return;
      } else {
        toast.error(data.message || 'Failed to initiate ICICI payment');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error connecting to ICICI gateway');
    }
    setLoading(false);
  };

  const handlePayment = async () => {
    setLoading(true);
    const res = await loadRazorpay();
    if (!res) {
      toast.error('Payment gateway SDK failed to load. Are you online?');
      setLoading(false);
      return;
    }

    try {
      // 1. Create order on backend
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, couponCode: couponApplied ? couponCode : undefined })
      });
      const orderData = await orderRes.json();
      
      if (!orderData.success) {
        toast.error('Failed to create order');
        setLoading(false);
        return;
      }

      if (orderData.isFree) {
        toast.success('Registration Successful! Your ID card will be sent shortly.');
        navigate('/register');
        return;
      }

      const resolvedKey = orderData.key || razorpayKey;
      if (!resolvedKey || resolvedKey === 'dummy_key_id') {
        toast.error('Payment gateway is not configured yet. Please contact Mandal admin.');
        setLoading(false);
        return;
      }

      // 2. Initialize Checkout
      const options = {
        key: resolvedKey,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Saibhajan Padyatra 2026',
        description: 'Registration Fee',
        order_id: orderData.order.id,
        handler: async function (response) {
          // 3. Verify Payment Signature
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              registrationId
            })
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            toast.success('Payment Successful! Your digital receipt and ID card will be sent to your mobile/email shortly.');
            navigate(`/payment?status=success&id=${registrationId}&txnId=${response.razorpay_payment_id}`);
          } else {
            toast.error('Payment verification failed.');
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        theme: {
          color: '#EA580C'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong.');
    }
    setLoading(false);
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!searchRef.trim()) return;
    setSearching(true);
    setSearchResult(null);

    try {
      // First check if it's a donation receipt
      if (searchRef.toUpperCase().startsWith('DON-')) {
        const res = await fetch(`/api/payment/donation/${encodeURIComponent(searchRef.trim())}`);
        const data = await res.json();
        if (data.success) {
          setSearchResult({ type: 'donation', ...data.data });
          setSearching(false);
          return;
        }
      }

      // Check registration status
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
  // CASE 1: GATEWAY RETURN WITH STATUS (SUCCESS / COMPLETED / FAILURE)
  // --------------------------------------------------------------------------
  if (statusParam) {
    const isSuccess = 
      statusParam.toLowerCase().includes('succ') || 
      statusParam.toLowerCase().includes('comp') || 
      statusParam === 'E000' ||
      statusParam === '200';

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

              {receiptParam && (
                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Donation Receipt No</span>
                  <span className="font-mono font-bold text-orange-700">{receiptParam}</span>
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
              {isSuccess && (
                <Button 
                  onClick={() => window.print()}
                  variant="outline" 
                  className="flex-1 border-stone-300 text-stone-700 flex items-center justify-center gap-2"
                >
                  <Printer size={16} />
                  <span>Print Receipt</span>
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
            <Button 
              className="w-full text-base h-12 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold shadow-md" 
              onClick={handleIciciPayment} 
              disabled={loading}
            >
              {loading ? 'Connecting ICICI Gateway...' : 'Pay Registration Fee (ICICI Bank Gateway)'}
            </Button>

            {/* ICICI Bank UAT Test Mode Info Banner */}
            <div className="w-full bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-950 space-y-1 text-left">
              <div className="font-bold flex items-center gap-1.5 text-amber-800">
                <ShieldCheck size={14} />
                <span>ICICI Bank UAT Testing Credentials</span>
              </div>
              <p><strong>Card:</strong> 4111 1111 1111 1111 | <strong>Exp:</strong> 02/28 | <strong>CVV:</strong> 123 | <strong>OTP:</strong> 123456</p>
              <p><strong>Net Banking:</strong> Test Bank (OTP: 123456) | <strong>UPI:</strong> test@ybl (Click Pay Now)</p>
            </div>

            <p className="text-[11px] text-center text-stone-500">
              Secured with 256-bit SSL encryption. All major UPI, Debit/Credit Cards & Net Banking accepted.
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 3: ICICI BANK AUDITOR / GENERAL PORTAL LANDING (no ?id and no ?status)
  // Provides active Return URL & Payment Gateway landing page with verification.
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FDFBF7] py-12 px-4 flex flex-col items-center justify-center text-stone-800">
      <div className="w-full max-w-2xl space-y-6">
        {/* Mandal Card Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck size={16} className="text-emerald-600" />
            <span>ICICI Bank Payment Gateway • Verified Merchant Return Portal</span>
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
              Enter your Registration ID or Donation Receipt Number to verify confirmation status.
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

            {/* Quick Links for ICICI Bank Compliance Auditors & Devotees */}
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
                  to="/donate"
                  className="p-4 rounded-2xl border border-orange-200 hover:border-orange-400 bg-orange-50/50 hover:bg-orange-50 transition flex items-center justify-between group"
                >
                  <div>
                    <span className="font-bold text-stone-900 block text-sm group-hover:text-orange-600">
                      Online Seva Donation Form
                    </span>
                    <span className="text-xs text-stone-500">
                      ऑनलाइन देणगी व अन्नदान अर्ज
                    </span>
                  </div>
                  <ArrowRight size={18} className="text-orange-600 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Trust & Merchant Information required by ICICI Bank */}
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
