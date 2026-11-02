import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Heart, Building2, GraduationCap, Users, Sparkles, CheckCircle2, Award } from 'lucide-react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { sahkaryaData } from './sahkaryaData';
import { Link } from 'react-router-dom';

const SahkaryaPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO(
    'सहकार्य मंडळ (सक्रिय सहभाग) | Sahkarya Mandal',
    'श्री साई पालखी पदयात्रेस अखंड पाठबळ देणारी सर्व सहकार्य मंडळे, सामाजिक संस्था, विद्यालये व सेवा समित्या.'
  );

  const [searchQuery, setSearchQuery] = useState('');

  const currentLang = (i18n.language || 'mr').slice(0, 2);
  const content = sahkaryaData.header[currentLang] || sahkaryaData.header.mr;

  // Filter columns based on search
  const filteredCol1 = useMemo(() => {
    if (!searchQuery.trim()) return sahkaryaData.column1;
    const q = searchQuery.toLowerCase().trim();
    return sahkaryaData.column1.filter(item => 
      item.mr.toLowerCase().includes(q) || item.en.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredCol2 = useMemo(() => {
    if (!searchQuery.trim()) return sahkaryaData.column2;
    const q = searchQuery.toLowerCase().trim();
    return sahkaryaData.column2.filter(item => 
      item.mr.toLowerCase().includes(q) || item.en.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const totalResults = filteredCol1.length + filteredCol2.length;

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800 antialiased selection:bg-amber-100 selection:text-amber-900">
      <NavbarV2 />

      {/* Hero Header */}
      <section className="relative pt-12 pb-8 md:pt-16 md:pb-12 bg-gradient-to-b from-[#F9F5EC] to-[#FDFBF7] border-b border-stone-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e3000f_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 max-w-5xl text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-200 text-[#e3000f] text-xs font-bold tracking-widest uppercase mb-4 shadow-sm">
            <Award size={14} className="text-[#e3000f]" />
            <span>{content.badge}</span>
          </div>

          {/* Sacred Title with Diamond glyphs */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black text-stone-900 tracking-tight mb-3">
            <span className="text-[#e3000f] mr-2">❖</span>
            {content.title}
            <span className="text-[#e3000f] ml-2">❖</span>
          </h1>

          <p className="text-lg md:text-xl font-serif text-amber-800 font-semibold mb-4">
            {content.subtitle}
          </p>

          <p className="text-stone-600 font-light max-w-3xl mx-auto text-sm md:text-base leading-relaxed mb-8">
            {content.desc}
          </p>

          {/* Quick Stats Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-stone-600 mb-8 font-medium">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              ८३+ सहयोगी संस्था व मंडळे
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-sm">
              <GraduationCap size={15} className="text-amber-700" />
              शाळा व विद्यालये
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-sm">
              <Building2 size={15} className="text-amber-700" />
              गृहनिर्माण संस्था
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-sm">
              <Heart size={15} className="text-red-600" />
              सेवा व कला मंडळे
            </span>
          </div>

          {/* Live Search Input */}
          <div className="max-w-xl mx-auto relative">
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-stone-400 pointer-events-none" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="मंडळ, परिसर किंवा शाळेचे नाव शोधा (उदा. गणेश नगर, टेंभीपाडा, विद्यालय...)"
                className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white border border-stone-300 focus:border-red-600 focus:ring-2 focus:ring-red-100 outline-none text-stone-800 text-sm md:text-base shadow-sm placeholder:text-stone-400 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 text-stone-400 hover:text-stone-600 text-xs bg-stone-100 px-2 py-1 rounded-full font-bold"
                >
                  ✕ Clear
                </button>
              )}
            </div>
            {searchQuery && (
              <div className="mt-2 text-xs text-stone-500 font-medium">
                {totalResults} परिणाम आढळले (Results found)
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main List Layout - Authentic Two Column Editorial Layout */}
      <main className="container mx-auto px-4 md:px-6 py-10 md:py-14 max-w-5xl flex-grow">
        {totalResults === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm max-w-md mx-auto">
            <Search className="mx-auto text-stone-300 mb-4" size={44} />
            <h3 className="text-lg font-serif font-bold text-stone-800 mb-2">कोणतेही नाव सापडले नाही</h3>
            <p className="text-stone-500 text-sm mb-4">
              "{searchQuery}" या नावाने कोणतेही मंडळ आढळले नाही. कृपया वेगळा शब्द वापरून शोधा.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-5 py-2 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition"
            >
              सर्व मंडळे दाखवा
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden">
            {/* Header banner inside card */}
            <div className="bg-gradient-to-r from-[#8B1E13] via-[#A8281A] to-[#8B1E13] text-white px-6 py-4 flex items-center justify-between border-b border-amber-900/40">
              <div className="flex items-center gap-2">
                <span className="text-amber-300 text-lg">❖</span>
                <span className="font-serif font-bold text-base md:text-lg tracking-wide">सक्रिय सहभाग</span>
                <span className="text-amber-300 text-lg">❖</span>
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-amber-200 bg-black/20 px-3 py-1 rounded-full">
                {totalResults} Mandals & Organizations
              </span>
            </div>

            {/* Authentic 2-Column Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-200">
              {/* Column 1 */}
              <div className="p-4 sm:p-6 lg:p-8 space-y-2">
                <div className="text-[11px] font-bold text-stone-400 uppercase tracking-widest pb-3 border-b border-stone-100 flex items-center justify-between">
                  <span>स्तंभ १ (विभाग १)</span>
                  <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">{filteredCol1.length} नोंदी</span>
                </div>
                <ol className="divide-y divide-stone-100/80">
                  {filteredCol1.map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 px-3 rounded-lg hover:bg-amber-50/50 transition-colors flex items-start gap-3 group"
                    >
                      <span className="text-stone-400 font-mono text-xs w-6 text-right pt-0.5 group-hover:text-red-700 font-medium">
                        {item.id}.
                      </span>
                      <div className="flex-1">
                        <div className="text-[14.5px] md:text-[15px] font-serif font-semibold text-stone-900 leading-snug group-hover:text-[#e3000f] transition-colors">
                          {item.mr}
                        </div>
                        {currentLang === 'en' && (
                          <div className="text-xs text-stone-500 font-sans mt-0.5">
                            {item.en}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Column 2 */}
              <div className="p-4 sm:p-6 lg:p-8 space-y-2">
                <div className="text-[11px] font-bold text-stone-400 uppercase tracking-widest pb-3 border-b border-stone-100 flex items-center justify-between">
                  <span>स्तंभ २ (विभाग २)</span>
                  <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">{filteredCol2.length} नोंदी</span>
                </div>
                <ol className="divide-y divide-stone-100/80">
                  {filteredCol2.map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 px-3 rounded-lg hover:bg-amber-50/50 transition-colors flex items-start gap-3 group"
                    >
                      <span className="text-stone-400 font-mono text-xs w-6 text-right pt-0.5 group-hover:text-red-700 font-medium">
                        {item.id}.
                      </span>
                      <div className="flex-1">
                        <div className="text-[14.5px] md:text-[15px] font-serif font-semibold text-stone-900 leading-snug group-hover:text-[#e3000f] transition-colors">
                          {item.mr}
                        </div>
                        {currentLang === 'en' && (
                          <div className="text-xs text-stone-500 font-sans mt-0.5">
                            {item.en}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Bottom Slogan Footer */}
            <div className="bg-[#FAF7F0] px-6 py-5 border-t border-stone-200 text-center">
              <p className="text-base md:text-lg font-serif italic text-stone-800 mb-1">
                "सबका मालिक एक — संघटन, सेवा आणि सहकार्यानेच भक्तीचा मार्ग उजळतो."
              </p>
              <span className="text-xs font-bold text-[#e3000f] uppercase tracking-widest">
                — श्री साई भजन सांस्कृतिक मंडळ, भांडुप
              </span>
            </div>
          </div>
        )}

        {/* Bottom Navigation CTAs */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-4 text-center">
          <Link
            to="/v2/padyatra"
            className="px-6 py-3 rounded-full bg-white text-stone-800 border border-stone-300 hover:border-stone-400 font-semibold text-sm shadow-sm transition"
          >
            ← पदयात्रा माहिती (Padyatra Info)
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 rounded-full bg-[#e3000f] hover:bg-red-700 text-white font-semibold text-sm shadow-md transition"
          >
            पदयात्रा नोंदणी करा (Register Now) →
          </Link>
        </div>
      </main>

      <FooterV2 />
    </div>
  );
};

export default SahkaryaPageV2;
