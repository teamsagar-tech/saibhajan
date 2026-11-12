import { useEffect, useState } from 'react';
import React from 'react';
import { ChevronRight, ShieldCheck, Calendar, MapPin, CheckCircle2, UserCheck, PackageCheck, PhoneCall, Award, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HomePage = () => {
  useEffect(() => {
    document.title = "Shri Saibaba Shirdi Padayatra | Official Online Registration Portal";
  }, []);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col selection:bg-orange-200 text-stone-800">
      <Navbar />

      {/* Top Prominent Notice Bar for Devotees & Compliance */}
      <div className="bg-gradient-to-r from-orange-700 via-red-700 to-orange-700 text-white py-2.5 px-4 text-center text-xs md:text-sm font-semibold shadow-inner">
        <div className="container mx-auto flex flex-wrap justify-center items-center gap-2">
          <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wider font-bold">
            अधिकृत सूचना / Official Notice
          </span>
          <span>
            वार्षिक श्री साई पालखी पदयात्रा (२३ डिसेंबर ते ३१ डिसेंबर) • भाविकांसाठी अधिकृत ऑनलाइन सभासद नोंदणी व शुल्क भरणा पोर्टल
          </span>
        </div>
      </div>

      {/* Hero Section: Focused Specifically on Padayatra Online Registration */}
      <div className="relative w-full min-h-[85vh] flex flex-col justify-center items-center overflow-hidden py-12 md:py-20">
        {/* Soft textured background */}
        <div className="absolute inset-0 bg-[#FDFBF7] z-0"></div>
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] mix-blend-overlay z-0"></div>
        
        {/* Decorative portraits */}
        <div className="absolute top-1/2 -translate-y-1/2 left-[3%] xl:left-[8%] w-[220px] md:w-[280px] xl:w-[320px] h-[340px] md:h-[420px] rounded-3xl overflow-hidden shadow-2xl z-10 transform -rotate-3 opacity-95 hidden lg:block border-4 border-white">
          <img src="/saibaba_color_portrait.jpg" alt="Shri Sai Baba" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-orange-950/15 mix-blend-multiply"></div>
        </div>
        
        <div className="absolute top-1/2 -translate-y-1/2 right-[3%] xl:right-[8%] w-[220px] md:w-[280px] xl:w-[320px] h-[340px] md:h-[420px] rounded-3xl overflow-hidden shadow-2xl z-10 transform rotate-3 opacity-95 hidden lg:block border-4 border-white">
          <img src="/darshan_view.jpg" alt="Padayatra Procession" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-red-950/15 mix-blend-multiply"></div>
        </div>

        {/* Center Hero Content */}
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          
          {/* Pilgrimage Trust Badge */}
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-900 border border-orange-200 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse"></span>
            <span>वार्षिक पदयात्रा सोहळा • २३ डिसेंबर ते ३१ डिसेंबर</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-serif text-stone-900 mb-4 leading-[1.15]">
            श्री साईबाबा पालखी पदयात्रा
            <span className="block text-xl sm:text-3xl md:text-4xl text-[#e3000f] font-serif font-normal mt-2">
              (भांडुप ते शिर्डी - ९ दिवसीय पावन पायी प्रवास)
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-stone-700 font-medium mb-3 max-w-3xl mx-auto leading-relaxed">
            अधिकृत ऑनलाइन सभासद नोंदणी व सहभाग पोर्टल • Official Online Registration & Membership Portal
          </p>

          <p className="text-xs sm:text-sm text-stone-600 font-light mb-8 max-w-3xl mx-auto leading-relaxed text-justify sm:text-center">
            श्री साईभजन सांस्कृतिक मंडळ (भांडुप) आयोजित वार्षिक शिर्डी पदयात्रेसाठी भाविकांना लांबचा प्रवास करून प्रत्यक्ष कार्यालयात न येता घरबसल्या सुलभ ऑनलाइन नोंदणी करता यावी यासाठी हे पोर्टल तयार करण्यात आले आहे. सर्व नोंदणीकृत पदयात्रींना सुरक्षित आयसीआयसीआय बँक (ICICI Bank) पेमेंट गेटवेमार्फत नोंदणी शुल्क भरून तात्काळ डिजिटल पास व पावती उपलब्ध होते.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center w-full max-w-md mb-8">
            <Link 
              to="/register" 
              className="w-full sm:w-auto px-8 py-3.5 bg-[#e3000f] hover:bg-red-700 active:bg-red-800 text-white rounded-full font-bold text-sm md:text-base transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck size={18} />
              <span>पदयात्रा नोंदणी करा (Register Now)</span>
            </Link>

            <Link 
              to="/terms" 
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-orange-50 text-stone-800 rounded-full font-bold text-sm transition-all border border-stone-300 shadow-sm flex items-center justify-center gap-2"
            >
              <FileText size={16} />
              <span>नियमावली (Terms & Rules)</span>
            </Link>
          </div>

          {/* Key Trust Highlights Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] sm:text-xs text-stone-700 font-semibold w-full">
            <div className="bg-white/80 border border-orange-100 p-2.5 rounded-xl shadow-xs">
              <span className="text-[#e3000f] block text-base font-bold">२३ - ३१ डिसे.</span>
              <span>९ दिवसीय पायी यात्रा</span>
            </div>
            <div className="bg-white/80 border border-orange-100 p-2.5 rounded-xl shadow-xs">
              <span className="text-[#e3000f] block text-base font-bold">२२०+ किमी</span>
              <span>भांडुप ते शिर्डी मार्ग</span>
            </div>
            <div className="bg-white/80 border border-orange-100 p-2.5 rounded-xl shadow-xs">
              <span className="text-[#e3000f] block text-base font-bold">१,२००+</span>
              <span>वार्षिक पदयात्री भाविक</span>
            </div>
            <div className="bg-white/80 border border-orange-100 p-2.5 rounded-xl shadow-xs">
              <span className="text-[#e3000f] block text-base font-bold">ICICI Bank</span>
              <span>सुरक्षित पेमेंट गेटवे</span>
            </div>
          </div>
        </div>
      </div>

      {/* How Digital Registration Works (Step-by-Step) */}
      <section className="py-16 md:py-20 bg-white border-y border-orange-100">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[#e3000f] font-bold tracking-widest uppercase text-xs block mb-2">
              Registration Process • सुलभ नोंदणी प्रक्रिया
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              ४ सोप्या टप्प्यांत पदयात्रा ऑनलाइन नोंदणी
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-2">
              भाविकांना वेळेची बचत करून घरबसल्या पदयात्रेसाठी नोंदणी करता यावी यासाठी डिजिटल प्रणाली कार्यान्वित करण्यात आली आहे.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#e3000f] text-white flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
                १
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-2">ऑनलाइन अर्ज भरा</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                नाव, पत्ता, व्हॉट्सॲप मोबाईल नंबर, रक्तगट, आधार कार्ड क्रमांक आणि ओळखपत्रासाठी स्वतःचा फोटो अचूक प्रविष्ट करा.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
                २
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-2">नोंदणी शुल्क भरा</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                आयसीआयसीआय बँक (ICICI Bank) पेमेंट गेटवेमार्फत यूपीआय (GPay, PhonePe, Paytm), डेबिट/क्रेडिट कार्ड अथवा नेट बँकिंगने सुरक्षित शुल्क भरा.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
                ३
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-2">तात्काळ डिजिटल पास</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                शुल्क भरताच स्क्रीनवर व व्हॉट्सॲपवर अधिकृत नोंदणी क्रमांक आणि क्यूआर कोड असलेला अधिकृत डिजिटल पास व पावती उपलब्ध होते.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
                ४
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-2">ओळखपत्र व किट स्वीकारा</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                १८ ते २२ डिसेंबर दरम्यान मंडळ कार्यालयात प्रत्यक्ष उपस्थित राहून लॅमिनेटेड ओळखपत्र, पदयात्रा टोपी व साहित्याचा संच स्वीकारा.
              </p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-full font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              <span>नोंदणी फॉर्म उघडा (Open Registration Form)</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities & Services Provided During Pilgrimage */}
      <section className="py-16 md:py-20 bg-[#FDFBF7]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-orange-700 font-bold tracking-widest uppercase text-xs block mb-2">
              All-Inclusive Pilgrimage Services • सर्वसमावेशक सोयी-सुविधा
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              पदयात्रींसाठी ९ दिवसांच्या सर्वसमावेशक सुविधा
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-2">
              पदयात्रीच्या नाममात्र नोंदणी शुल्कात (रु. १,७००) खालील सर्व सुविधांचा समावेश आहे:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold mb-3">
                ☕
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-1">नाश्ता व महाप्रसाद भोजन</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                ९ दिवसांच्या पायी प्रवासात दररोज सकाळचा चहा-नाश्ता, दुपारचे माध्यान्ह महाप्रसाद भोजन आणि रात्रीचे रुचकर अन्नछत्र भोजन.
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-3">
                🚑
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-1">२४ तास वैद्यकीय पथक</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                महामार्गावर पदयात्रींसोबत अनुभवी डॉक्टर, रुग्णवाहिका, प्रथमोपचार व अत्यावश्यक औषधोपचारांची सुसज्ज व्यवस्था.
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold mb-3">
                🚛
              </div>
              <h3 className="font-bold text-stone-900 text-base mb-1">सामान वाहतूक व मुक्काम</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                पदयात्रींच्या जड सामानासाठी स्वतंत्र मालवाहू वाहने तसेच मुक्कामाच्या ठिकाणी सुरक्षित व स्वच्छ धर्मशाळा/हॉलची व्यवस्था.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Legal Trust Verification Card */}
      <section className="py-12 bg-white border-t border-stone-200">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 text-white rounded-3xl p-6 md:p-10 shadow-xl border border-stone-700">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-amber-400 font-bold text-xs uppercase tracking-wider block">
                  Regd. Public Charitable Trust • अधिकृत नोंदणीकृत विश्वस्त संस्था
                </span>
                <h3 className="text-xl md:text-2xl font-serif font-bold text-white">
                  श्री साईभजन सांस्कृतिक मंडळ (भांडुप)
                </h3>
                <div className="text-xs text-stone-300 space-y-1">
                  <div>नोंदणी क्र.: <span className="font-mono font-bold text-white">९६०/१९९९ जी.बी.बी.एस.डी.</span> • धर्मदाय विश्वस्त क्र.: <span className="font-mono font-bold text-white">एफ २२६७० (मुंबई)</span></div>
                  <div>संस्था पॅन (PAN): <span className="font-mono font-bold text-amber-400">AAGTS3159L</span> • स्थापना दिनांक: <span className="text-white">०७/०८/१९९९</span></div>
                  <div>पत्ता: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८.</div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <Link 
                  to="/terms" 
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl text-center shadow-md transition-all"
                >
                  नियम व अटी (Terms)
                </Link>
                <Link 
                  to="/shipping" 
                  className="px-5 py-2.5 bg-stone-700 hover:bg-stone-600 text-white text-xs font-bold rounded-xl text-center transition-all"
                >
                  सेवा पूर्तता धोरण (Fulfillment)
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mandatory Policies Direct Access Row */}
      <section className="py-8 bg-stone-100 border-t border-stone-200">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <p className="text-xs font-bold text-stone-600 uppercase tracking-widest mb-3">
            Mandatory Bank & Regulatory Compliance Links
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold">
            <Link to="/terms" className="px-3.5 py-2 bg-white rounded-lg border border-stone-300 hover:border-orange-500 hover:text-orange-700 shadow-xs">
              📜 Terms & Conditions (नियम आणि अटी)
            </Link>
            <Link to="/privacy" className="px-3.5 py-2 bg-white rounded-lg border border-stone-300 hover:border-orange-500 hover:text-orange-700 shadow-xs">
              🔒 Privacy Policy (गोपनीयता धोरण)
            </Link>
            <Link to="/cancellation" className="px-3.5 py-2 bg-white rounded-lg border border-stone-300 hover:border-orange-500 hover:text-orange-700 shadow-xs">
              🔄 Cancellation & Refund (रद्दीकरण व परतावा)
            </Link>
            <Link to="/shipping" className="px-3.5 py-2 bg-white rounded-lg border border-stone-300 hover:border-orange-500 hover:text-orange-700 shadow-xs">
              📦 Shipping & Fulfillment (सेवा पूर्तता व वितरण)
            </Link>
            <Link to="/contact" className="px-3.5 py-2 bg-white rounded-lg border border-stone-300 hover:border-orange-500 hover:text-orange-700 shadow-xs">
              📞 Contact Us (अधिकृत संपर्क)
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
