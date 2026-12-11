import React, { useState, useEffect } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  QrCode, 
  Building, 
  ShieldCheck, 
  Copy, 
  Check, 
  Sparkles, 
  UtensilsCrossed, 
  GraduationCap, 
  HeartPulse,
  CreditCard,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const DonatePageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Donate Us', 'Contribute towards Sai Palkhi Padyatra Annadaan, Student Adoption, and Community Healthcare initiatives.');
  const navigate = useNavigate();

  const [copiedField, setCopiedField] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeGateway, setActiveGateway] = useState('RAZORPAY');

  useEffect(() => {
    fetch('/api/payment/price')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.activeGateway) {
          setActiveGateway(String(d.activeGateway).toUpperCase());
        }
      })
      .catch(() => {});
  }, []);

  // Form State
  const [donorName, setDonorName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [address, setAddress] = useState('');
  const [sevaType, setSevaType] = useState('Padyatra Annadaan');
  const [amount, setAmount] = useState('1100');
  const [customAmount, setCustomAmount] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  const lang = i18n.language || 'mr';

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`${fieldName} copied to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const presetAmounts = ['501', '1100', '2100', '5100', '11000', '21000'];

  const causes = [
    {
      id: 'Padyatra Annadaan',
      title: lang === 'mr' ? 'पदयात्रा अन्नदान व महाप्रसाद' : lang === 'hi' ? 'पदयात्रा अन्नदान एवं महाप्रसाद' : 'Padyatra Annadaan & Mahaprasad',
      desc: lang === 'mr' ? '१५,०००+ पदयात्रींसाठी ९ दिवस शुद्ध सात्विक भोजन, नाश्ता, फळे आणि चहा व्यवस्था.' : lang === 'hi' ? '१५,०००+ पदयात्रियों के लिए ९ दिन शुद्ध सात्विक भोजन, नाश्ता, फल और चाय व्यवस्था।' : 'Providing pure sattvic meals, breakfast, and refreshments for 15,000+ padyatris across the 9-day pilgrimage.',
      icon: UtensilsCrossed,
      iconColor: 'bg-orange-100 text-orange-600'
    },
    {
      id: 'Student Adoption',
      title: lang === 'mr' ? 'विद्यार्थी दत्तक योजना' : lang === 'hi' ? 'विद्यार्थी दत्तक योजना' : 'Student Adoption Scheme',
      desc: lang === 'mr' ? '१७१+ गरजू विद्यार्थ्यांना गणवेश, पुस्तके, दप्तर आणि शैक्षणिक शुल्क सहाय्य.' : lang === 'hi' ? '१७१+ जरूरतमंद छात्रों को यूनिफॉर्म, किताबें, बैग और स्कूल फीस सहायता।' : 'Educational sponsorship covering uniforms, books, stationery, and tuition fees for 171+ underprivileged children.',
      icon: GraduationCap,
      iconColor: 'bg-blue-100 text-blue-600'
    },
    {
      id: 'Healthcare Relief',
      title: lang === 'mr' ? 'आरोग्य केंद्र व मोफत तपासणी' : lang === 'hi' ? 'स्वास्थ्य केंद्र एवं निशुल्क जांच' : 'Healthcare & Medical Seva',
      desc: lang === 'mr' ? 'भांडुप आरोग्य केंद्रात अत्यल्प दरात वैद्यकीय उपचार व आदिवासी पाड्यांवर मोफत औषधोपचार.' : lang === 'hi' ? 'भांडुप स्वास्थ्य केंद्र में अल्प दर पर चिकित्सा और आदिवासी क्षेत्रों में निशुल्क दवाइयां।' : 'Subsidized clinical consultations, pathology diagnostics, and tribal medical relief in Kasara and Sinnar.',
      icon: HeartPulse,
      iconColor: 'bg-emerald-100 text-emerald-600'
    }
  ];

  const handleAmountSelect = (val) => {
    setAmount(val);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setCustomAmount(val);
    setAmount(val);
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

  const handleSubmitDonation = async (e) => {
    e.preventDefault();

    if (!donorName.trim()) {
      toast.error('कृपया आपले पूर्ण नाव प्रविष्ट करा (Please enter your full name).');
      return;
    }

    if (!mobileNumber.trim() || mobileNumber.replace(/[^0-9]/g, '').length < 10) {
      toast.error('कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (Please enter a valid 10-digit mobile number).');
      return;
    }

    const finalAmount = Number(amount);
    if (!finalAmount || finalAmount <= 0) {
      toast.error('कृपया देणगीची वैध रक्कम प्रविष्ट करा (Please enter a valid donation amount).');
      return;
    }

    if (!termsAccepted) {
      toast.error('कृपया नियम व अटी मान्य करा (Please accept terms & conditions).');
      return;
    }

    if (activeGateway === 'ICICI') {
      setSubmitting(true);
      try {
        const res = await fetch('/api/payment/icici/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            donationData: {
              donorName,
              mobileNumber,
              email,
              panNumber,
              address,
              sevaType,
              amount: finalAmount
            }
          })
        });
        const data = await res.json();
        if (data.success && data.paymentURL) {
          toast.success('ICICI Bank सुरक्षित पेमेंट पेजवर नेत आहे...');
          window.location.href = data.paymentURL;
          return;
        }
        toast.error(data.message || 'ICICI Bank देणगी प्रक्रियेत त्रुटी आली.');
      } catch (err) {
        console.error(err);
        toast.error('सर्व्हर त्रुटी. कृपया पुन्हा प्रयत्न करा.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const isLoaded = await loadRazorpay();
    if (!isLoaded) {
      toast.error('Razorpay SDK failed to load. Are you online?');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/payment/razorpay/donation-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName,
          mobileNumber,
          email,
          panNumber,
          address,
          sevaType,
          amount: finalAmount
        })
      });

      const data = await res.json();
      if (!data.success || !data.order) {
        toast.error(data.message || 'देणगी प्रक्रियेत त्रुटी आली.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "श्री साईभजन सांस्कृतिक मंडळ",
        description: `देणगी - ${sevaType || 'श्री साई सेवा'}`,
        image: "/shri_saibhajan_logo.png",
        order_id: data.order.id,
        prefill: {
          name: donorName,
          contact: mobileNumber,
          email: email || ''
        },
        handler: async function (response) {
          try {
            const verifyRes = await fetch('/api/payment/razorpay/verify-donation', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                receiptNumber: data.receiptNumber
              })
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              toast.success('देणगी यशस्वीरित्या स्वीकारण्यात आली! (Donation Successful)');
              navigate(`/payment?receipt=${data.receiptNumber}&status=success&amount=${finalAmount}&type=donation`);
            } else {
              toast.error(verifyData.message || 'Payment verification failed');
            }
          } catch (e) {
            toast.error('Error verifying payment');
          }
        },
        theme: {
          color: "#ea580c"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(response.error?.description || 'Payment was unsuccessful');
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('सर्व्हर त्रुटी. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />

      <main className="flex-grow container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-widest mb-4">
            <Heart size={14} className="fill-orange-600 text-orange-600" />
            <span>{lang === 'mr' ? 'दान आणि सेवा सहयोग' : lang === 'hi' ? 'दान एवं सेवा सहयोग' : 'Seva & Donation'}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-6">
            {lang === 'mr' ? 'आपले योगदान, बाबांची सेवा' : lang === 'hi' ? 'आपका योगदान, बाबा की सेवा' : 'Devotion in Action'}
          </h1>
          <p className="text-stone-600 font-light text-base md:text-lg leading-relaxed">
            {lang === 'mr' 
              ? 'श्री साईबाबांच्या शिकवणीनुसार भुकेल्यांना अन्न, गरजूंना शिक्षण आणि आजारी व्यक्तींना आरोग्य सेवा पुरवणे हे मंडळाचे परम कर्तव्य आहे. आपल्या यथायोग्य दानाने ही सेवा अविरत सुरू राहते.'
              : lang === 'hi'
              ? 'श्री साईबाबा की शिक्षा के अनुसार भूखों को भोजन, जरूरतमंदों को शिक्षा और पीड़ितों को चिकित्सा सेवा प्रदान करना ही हमारा परम धर्म है। आपके सहयोग से यह सेवा अनवरत जारी है।'
              : 'Every contribution goes directly towards sustaining our 27-year tradition of free meals for pilgrims, educational sponsorships for underprivileged students, and healthcare in rural Maharashtra.'}
          </p>
        </div>

        {/* Causes Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {causes.map((cause, i) => {
            const IconComp = cause.icon;
            return (
              <div 
                key={i} 
                onClick={() => setSevaType(cause.id)}
                className={`p-6 rounded-3xl border transition-all cursor-pointer ${
                  sevaType === cause.id 
                    ? 'bg-orange-50/70 border-orange-500 shadow-md ring-2 ring-orange-400' 
                    : 'bg-white border-orange-100 shadow-sm hover:shadow-md'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl ${cause.iconColor} flex items-center justify-center mb-4`}>
                  <IconComp size={24} />
                </div>
                <h3 className="text-xl font-serif text-stone-900 mb-2">{cause.title}</h3>
                <p className="text-stone-600 text-sm font-light leading-relaxed">{cause.desc}</p>
              </div>
            );
          })}
        </div>

        {/* ================================================================== */}
        {/* INTERACTIVE ONLINE DONATION FORM (Razorpay Secure Gateway)         */}
        {/* Matches Registration Form in standard, fields & instant receipt    */}
        {/* ================================================================== */}
        <div className="bg-white rounded-3xl border-2 border-orange-200 shadow-2xl overflow-hidden mb-16">
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-2">
                <CreditCard size={14} />
                <span>{activeGateway === 'ICICI' ? 'ICICI Bank Secure Payment Gateway • UPI & Cards' : 'Razorpay Secure Payment Gateway • UPI & Cards'}</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold">
                {lang === 'mr' ? 'ऑनलाइन देणगी अर्ज' : lang === 'hi' ? 'ऑनलाइन दान प्रपत्र' : 'Online Donation Form'}
              </h2>
              <p className="text-orange-100 text-xs md:text-sm mt-1">
                {lang === 'mr' 
                  ? 'सर्व दात्यांना अधिकृत पावती त्वरित दिली जाईल.' 
                  : lang === 'hi'
                  ? 'सभी दानदाताओं को आधिकारिक रसीद तुरंत प्रदान की जाएगी।'
                  : 'Official instant donation receipt will be issued to all donors.'}
              </p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-900/40 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-semibold border border-emerald-300/30 text-emerald-100">
              <Lock size={14} className="text-emerald-300" />
              <span>256-Bit SSL Encrypted</span>
            </div>
          </div>

          <form onSubmit={handleSubmitDonation} className="p-6 md:p-10 space-y-8">
            {/* Step 1: Cause Selection */}
            <div>
              <label className="block text-sm font-bold text-stone-900 uppercase tracking-wider mb-3">
                १. सेवा प्रकार निवडा / Select Seva Category *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { id: 'Padyatra Annadaan', label: 'पदयात्रा अन्नदान (Annadaan)' },
                  { id: 'Student Adoption', label: 'विद्यार्थी दत्तक योजना (Education)' },
                  { id: 'Healthcare Relief', label: 'आरोग्य सेवा (Healthcare)' },
                  { id: 'General Donation', label: 'सामान्य देणगी (General Seva)' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSevaType(item.id)}
                    className={`p-3.5 rounded-2xl text-left border text-xs sm:text-sm font-medium transition-all ${
                      sevaType === item.id
                        ? 'bg-orange-600 text-white border-orange-600 shadow-md'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-orange-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Amount Selection */}
            <div>
              <label className="block text-sm font-bold text-stone-900 uppercase tracking-wider mb-3">
                २. देणगी रक्कम निवडा / Select Donation Amount (₹) *
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-3">
                {presetAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleAmountSelect(amt)}
                    className={`py-3 rounded-2xl font-bold text-base transition-all ${
                      amount === amt && !customAmount
                        ? 'bg-orange-600 text-white shadow-md ring-2 ring-orange-300'
                        : 'bg-stone-50 border border-stone-200 text-stone-800 hover:border-orange-400 hover:bg-orange-50/50'
                    }`}
                  >
                    ₹{parseInt(amt).toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-stone-500 text-lg">₹</span>
                <input
                  type="text"
                  placeholder="इतर रक्कम प्रविष्ट करा / Enter Custom Amount"
                  value={customAmount}
                  onChange={handleCustomAmountChange}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-300 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 text-base font-bold text-stone-900"
                />
              </div>
            </div>

            {/* Step 3: Donor Details */}
            <div>
              <label className="block text-sm font-bold text-stone-900 uppercase tracking-wider mb-3">
                ३. दात्याची वैयक्तिक माहिती / Donor Information *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    पूर्ण नाव / Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="उदा. राजेश शांताराम पाटील / Rajesh Patil"
                    className="w-full h-11 px-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    मोबाईल नंबर / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="10 अंकी मोबाईल नंबर (उदा. 9869983860)"
                    className="w-full h-11 px-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    ईमेल आयडी / Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com (पावतीसाठी / for receipt)"
                    className="w-full h-11 px-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    पॅन कार्ड क्रमांक / PAN Card (पावतीसाठी / For Receipt)
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                    placeholder="उदा. ABCDE1234F"
                    className="w-full h-11 px-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-mono uppercase"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    पूर्ण पत्ता व शहर / Residential Address & City
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="फ्लॅट/घर क्र., इमारत, रस्ता, विभाग, मुंबई - ४०००७८"
                    className="w-full h-11 px-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="pt-2 border-t border-stone-200">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
                />
                <span className="text-xs text-stone-600 leading-relaxed">
                  मी श्री साईभजन सांस्कृतिक मंडळाच्या{' '}
                  <a href="/terms" target="_blank" rel="noreferrer" className="text-orange-600 underline font-semibold">नियम व अटी</a> आणि{' '}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="text-orange-600 underline font-semibold">गोपनीयता धोरणाशी</a>{' '}
                  सहमत आहे. माझे योगदान स्वेच्छेने आणि धर्मार्थ व सामाजिक सेवेसाठी आहे.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="space-y-3">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-14 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-lg rounded-2xl shadow-xl shadow-orange-500/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {submitting ? (
                  <span>प्रक्रिया सुरू आहे... / Processing...</span>
                ) : (
                  <>
                    <span>Proceed to Donate ₹{Number(amount || 0).toLocaleString('en-IN')}</span>
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-stone-500 text-center">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-600" />
                  {activeGateway === 'ICICI' ? 'ICICI Bank 256-Bit SSL Encrypted' : 'Razorpay 256-Bit SSL Encrypted'}
                </span>
                <span>•</span>
                <span>All UPI (GPay/PhonePe/Paytm), Cards & Net Banking</span>
                <span>•</span>
                <span>Instant E-Receipt</span>
              </div>
            </div>
          </form>
        </div>

        {/* Donation Details Card - Bank & UPI fallback */}
        <div className="bg-white rounded-3xl border border-orange-200 shadow-xl overflow-hidden mb-12">
          <div className="bg-gradient-to-r from-stone-900 to-stone-800 text-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <span className="text-orange-300 text-xs font-bold uppercase tracking-widest block mb-1">
                Direct Bank Transfer & Offline Options
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-bold">
                Shri Sai Bhajan Sanskrutik Mandal
              </h2>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-semibold">
              <ShieldCheck size={18} />
              <span>Registered Trust • Bhandup, Mumbai</span>
            </div>
          </div>

          <div className="p-6 md:p-10 grid md:grid-cols-2 gap-10 items-center">
            {/* Bank Details */}
            <div className="space-y-5">
              <h3 className="text-xl font-serif text-stone-900 flex items-center gap-2">
                <Building size={20} className="text-orange-600" />
                <span>Bank Transfer Details (NEFT / RTGS / IMPS)</span>
              </h3>

              <div className="space-y-3 bg-stone-50 p-5 rounded-2xl border border-stone-200 text-sm">
                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Account Name</span>
                  <span className="font-semibold text-stone-900 text-right">Shri Saibhajan Sanskrutik Mandal</span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Bank Name</span>
                  <span className="font-semibold text-stone-900">Abhyudaya Co-op Bank Ltd</span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Branch</span>
                  <span className="font-semibold text-stone-900">Bhandup (West), Mumbai</span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">Account Number</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-orange-700">012011100012345</span>
                    <button 
                      onClick={() => copyToClipboard('012011100012345', 'Account Number')}
                      className="p-1 hover:bg-orange-100 rounded text-stone-600 transition"
                      title="Copy Account Number"
                    >
                      {copiedField === 'Account Number' ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-stone-200">
                  <span className="text-stone-500">IFSC Code</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-orange-700">ABHY0065012</span>
                    <button 
                      onClick={() => copyToClipboard('ABHY0065012', 'IFSC Code')}
                      className="p-1 hover:bg-orange-100 rounded text-stone-600 transition"
                      title="Copy IFSC"
                    >
                      {copiedField === 'IFSC Code' ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-stone-500">Trust PAN</span>
                  <span className="font-mono font-bold text-stone-800">AAGTS3159L</span>
                </div>
              </div>

              <p className="text-xs text-stone-500 leading-relaxed italic">
                * Please mention your Name and Phone Number in transaction remarks so our team can acknowledge your receipt.
              </p>
            </div>

            {/* UPI QR Box */}
            <div className="flex flex-col items-center justify-center p-6 bg-orange-50/60 rounded-3xl border border-orange-200 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-200 text-orange-900 text-xs font-bold mb-4">
                <QrCode size={14} />
                <span>Instant UPI Payment</span>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-md border-2 border-orange-300 mb-4 w-56 h-56 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-40 h-40 bg-stone-900 rounded-xl flex items-center justify-center relative p-3">
                    <div className="w-full h-full bg-white rounded-lg flex flex-col items-center justify-center p-2 text-stone-900">
                      <span className="text-2xl font-bold font-serif text-orange-600">ॐ</span>
                      <span className="text-[10px] font-bold text-stone-800 uppercase mt-1">Shri Sai Bhajan</span>
                      <span className="text-[9px] text-stone-500 font-mono mt-0.5">UPI ID</span>
                      <span className="text-[9px] font-mono font-bold text-stone-700 mt-1">shreesaibhajan@upi</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm font-mono font-bold text-stone-800 bg-white px-4 py-2 rounded-xl border border-orange-200 mb-2">
                <span>shreesaibhajan@upi</span>
                <button 
                  onClick={() => copyToClipboard('shreesaibhajan@upi', 'UPI ID')}
                  className="hover:text-orange-600 transition"
                  title="Copy UPI ID"
                >
                  {copiedField === 'UPI ID' ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                </button>
              </div>
              <p className="text-xs text-stone-500">Scan using GPay, PhonePe, Paytm, or BHIM</p>
            </div>
          </div>
        </div>

        {/* Devotional Note */}
        <div className="bg-stone-900 text-white rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <Sparkles className="mx-auto text-amber-400 mb-4" size={32} />
          <h3 className="text-2xl md:text-3xl font-serif text-amber-200 mb-4">
            ॥ श्री सद्गुरु साईनाथाय नमः ॥
          </h3>
          <p className="text-stone-300 font-light max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Thank you for supporting the noble seva of Shri Sai Baba. May Sadguru Sainath Maharaj bless you and your family with peace, health, and prosperity.
          </p>
        </div>
      </main>

      <FooterV2 />
    </div>
  );
};

export default DonatePageV2;
