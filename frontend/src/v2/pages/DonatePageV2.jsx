import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { Heart, QrCode, Building, ShieldCheck, Copy, Check, Sparkles, UtensilsCrossed, GraduationCap, HeartPulse } from 'lucide-react';
import toast from 'react-hot-toast';

const DonatePageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Donate Us', 'Contribute towards Sai Palkhi Padyatra Annadaan, Student Adoption, and Community Healthcare initiatives.');
  const [copiedField, setCopiedField] = useState(null);

  const lang = i18n.language || 'en';

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`${fieldName} copied to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const causes = [
    {
      title: lang === 'mr' ? 'पदयात्रा अन्नदान व महाप्रसाद' : lang === 'hi' ? 'पदयात्रा अन्नदान एवं महाप्रसाद' : 'Padyatra Annadaan & Mahaprasad',
      desc: lang === 'mr' ? '५,०००+ पदयात्रींसाठी ९ दिवस शुद्ध सात्विक भोजन, नाश्ता, फळे आणि चहा व्यवस्था.' : lang === 'hi' ? '५,०००+ पदयात्रियों के लिए ९ दिन शुद्ध सात्विक भोजन, नाश्ता, फल और चाय व्यवस्था।' : 'Providing pure sattvic meals, breakfast, and refreshments for 5,000+ padyatris across the 9-day pilgrimage.',
      icon: UtensilsCrossed,
      iconColor: 'bg-orange-100 text-orange-600'
    },
    {
      title: lang === 'mr' ? 'विद्यार्थी दत्तक योजना' : lang === 'hi' ? 'विद्यार्थी दत्तक योजना' : 'Student Adoption Scheme',
      desc: lang === 'mr' ? '१५०+ गरजू विद्यार्थ्यांना गणवेश, पुस्तके, दप्तर आणि शैक्षणिक शुल्क सहाय्य.' : lang === 'hi' ? '१५०+ जरूरतमंद छात्रों को यूनिफॉर्म, किताबें, बैग और स्कूल फीस सहायता।' : 'Educational sponsorship covering uniforms, books, stationery, and tuition fees for 150+ underprivileged children.',
      icon: GraduationCap,
      iconColor: 'bg-blue-100 text-blue-600'
    },
    {
      title: lang === 'mr' ? 'आरोग्य केंद्र व मोफत तपासणी' : lang === 'hi' ? 'स्वास्थ्य केंद्र एवं निशुल्क जांच' : 'Healthcare & Medical Seva',
      desc: lang === 'mr' ? 'भांडुप आरोग्य केंद्रात अत्यल्प दरात वैद्यकीय उपचार व आदिवासी पाड्यांवर मोफत औषधोपचार.' : lang === 'hi' ? 'भांडुप स्वास्थ्य केंद्र में अल्प दर पर चिकित्सा और आदिवासी क्षेत्रों में निशुल्क दवाइयां।' : 'Subsidized clinical consultations, pathology diagnostics, and tribal medical relief in Kasara and Sinnar.',
      icon: HeartPulse,
      iconColor: 'bg-emerald-100 text-emerald-600'
    }
  ];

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
              <div key={i} className="bg-white p-6 rounded-3xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-2xl ${cause.iconColor} flex items-center justify-center mb-4`}>
                  <IconComp size={24} />
                </div>
                <h3 className="text-xl font-serif text-stone-900 mb-2">{cause.title}</h3>
                <p className="text-stone-600 text-sm font-light leading-relaxed">{cause.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Donation Details Card */}
        <div className="bg-white rounded-3xl border border-orange-200 shadow-xl overflow-hidden mb-12">
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <span className="text-orange-200 text-xs font-bold uppercase tracking-widest block mb-1">
                Official Bank Account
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

                <div className="flex justify-between items-center">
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
              </div>

              <p className="text-xs text-stone-500 leading-relaxed italic">
                * Please mention your Name and Phone Number in the transaction remarks/notes so that our team can acknowledge your receipt.
              </p>
            </div>

            {/* UPI QR Box */}
            <div className="flex flex-col items-center justify-center p-6 bg-orange-50/60 rounded-3xl border border-orange-200 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-200 text-orange-900 text-xs font-bold mb-4">
                <QrCode size={14} />
                <span>Instant UPI Payment</span>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-md border-2 border-orange-300 mb-4 w-56 h-56 flex items-center justify-center">
                {/* Visual representation of Mandal UPI QR */}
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
            "जे का रंजले गांजले । त्यांसी म्हणे जो आपुले ।<br />
            तोचि साधु ओळखावा । देव तेथेचि जाणावा ॥"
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
