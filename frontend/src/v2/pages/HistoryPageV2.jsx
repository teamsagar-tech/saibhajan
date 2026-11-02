import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { Sparkles, Heart, ChevronRight, Users, Calendar, MapPin, Award } from 'lucide-react';
import { chronologyData } from './chronologyData';

const AnimatedTimelineItem = ({ item, index, getLocalized }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setIsVisible(true);
        observer.unobserve(domRef.current);
      }
    }, { threshold: 0.15 });
    
    if (domRef.current) observer.observe(domRef.current);
    
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={domRef}
      className={`relative flex items-start gap-4 sm:gap-6 md:gap-8 group transition-all duration-700 ease-out transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      {/* Left-side Year Badge */}
      <div className="flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full border-4 border-[#FDFBF7] bg-gradient-to-br from-[#E3000F] via-orange-600 to-amber-600 shadow-md shrink-0 z-10 transition-transform duration-500 group-hover:scale-110 mt-1">
        <span className="text-white text-xs md:text-sm font-bold tracking-wider whitespace-nowrap">{item.year}</span>
      </div>
      
      {/* Content Card on Right */}
      <div className="flex-1 p-6 md:p-8 rounded-3xl border border-orange-100 bg-white shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
        <div className="flex flex-col gap-2.5">
          <h3 className="text-xl md:text-2xl font-serif text-stone-900 font-semibold leading-snug group-hover:text-[#E3000F] transition-colors">
            {getLocalized(item.title)}
          </h3>
          <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
            {getLocalized(item.desc)}
          </p>
        </div>
      </div>
    </div>
  );
};

const HistoryPageV2 = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const getLocalized = (obj) => {
    if (lang.startsWith('mr')) return obj.mr || obj.hi || obj.en;
    if (lang.startsWith('hi')) return obj.hi || obj.mr || obj.en;
    return obj.en || obj.hi || obj.mr;
  };

  useSEO(
    lang === 'mr' ? 'आमचा इतिहास • श्री साईभजन सांस्कृतिक मंडळ' : 'Our History • Shree Sai Bhajan Sanskrutik Mandal',
    lang === 'mr' ? '१९९९ पासून सुरू झालेला श्रद्धा, एकता आणि सेवेचा २८+ वर्षांचा अखंड इतिहास व कालक्रम.' : 'The 28-year sacred history, chronology, and milestones of Shree Sai Bhajan Sanskrutik Mandal Bhandup since 1999.'
  );

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />

      {/* Main Content */}
      <main className="flex-grow">
        
        {/* Header Hero Section */}
        <section className="pt-16 md:pt-24 pb-12 bg-gradient-to-b from-orange-50/60 via-white to-transparent border-b border-orange-200/60">
          <div className="container mx-auto px-6 max-w-5xl text-center space-y-6">
            
            {/* Breadcrumb Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-widest">
              <Sparkles size={14} className="text-orange-600" />
              <span>{lang === 'mr' ? 'पवित्र सेवाप्रवास (१९९९ पासून)' : lang === 'hi' ? 'पवित्र सेवा यात्रा (1999 से)' : 'Sacred Journey Since 1999'}</span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-stone-900 font-bold leading-tight">
              {lang === 'mr' 
                ? 'आमचा इतिहास : श्रद्धा, एकता आणि सेवेचा अखंड वारसा' 
                : lang === 'hi' 
                ? 'हमारा इतिहास : श्रद्धा, एकता और सेवा की अविरत विरासत' 
                : 'Our History: A Legacy of Faith, Unity & Seva'}
            </h1>

            <p className="text-lg md:text-xl text-stone-600 font-light leading-relaxed max-w-3xl mx-auto">
              {lang === 'mr'
                ? '१९९९ मध्ये मोजक्या २५–३० भाविकांच्या संकल्पातून सुरू झालेला हा पवित्र प्रवास आज १,८०० हून अधिक पदयात्री, दीड लाख भंडारा भाविक आणि १५०+ स्वयंसेवकांच्या सेवेचा अखंड दीपस्तंभ बनला आहे.'
                : lang === 'hi'
                ? '1999 में 25–30 भक्तों के संकल्प से शुरू हुई यह पावन यात्रा आज 1,800 से अधिक पदयात्रियों और डेढ़ लाख भक्तों की आस्था का महापर्व बन चुकी है।'
                : 'From humble beginnings in 1999 with 25–30 devotees under the visionary leadership of Pradeep Damodar Surve (Bhai Surve), our annual pilgrimage has grown into a beacon of unity and selfless service.'}
            </p>

            {/* Quick Milestone Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 max-w-4xl mx-auto text-center">
              <div className="bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs">
                <span className="text-2xl md:text-3xl font-serif font-black text-[#E3000F] block">
                  {lang === 'mr' ? '२८ वर्षे' : lang === 'hi' ? '28 वर्ष' : '28th'}
                </span>
                <span className="text-xs uppercase font-bold text-stone-800 block mt-1">
                  {lang === 'mr' ? 'अखंड परंपरा' : lang === 'hi' ? 'अखंड परंपरा' : 'Year Tradition'}
                </span>
                <span className="text-[11px] text-stone-500 font-light">
                  {lang === 'mr' ? '१९९९ पासून अविरत' : 'Since 1999'}
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs">
                <span className="text-2xl md:text-3xl font-serif font-black text-[#E3000F] block">
                  {lang === 'mr' ? '१,८००+' : '1,800+'}
                </span>
                <span className="text-xs uppercase font-bold text-stone-800 block mt-1">
                  {lang === 'mr' ? 'पालखी पदयात्री' : 'Palkhi Pilgrims'}
                </span>
                <span className="text-[11px] text-stone-500 font-light">
                  {lang === 'mr' ? 'भांडुप ते शिर्डी' : 'Bhandup to Shirdi'}
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs">
                <span className="text-2xl md:text-3xl font-serif font-black text-[#E3000F] block">
                  {lang === 'mr' ? '१.५ लाख+' : '1,50,000+'}
                </span>
                <span className="text-xs uppercase font-bold text-stone-800 block mt-1">
                  {lang === 'mr' ? 'महाप्रसाद भाविक' : 'Bhandara Devotees'}
                </span>
                <span className="text-[11px] text-stone-500 font-light">
                  {lang === 'mr' ? 'वार्षिक साई भंडारा' : 'Annual Feast'}
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs">
                <span className="text-2xl md:text-3xl font-serif font-black text-[#E3000F] block">
                  {lang === 'mr' ? '१५०+' : '150+'}
                </span>
                <span className="text-xs uppercase font-bold text-stone-800 block mt-1">
                  {lang === 'mr' ? 'समर्पित स्वयंसेवक' : 'Seva Volunteers'}
                </span>
                <span className="text-[11px] text-stone-500 font-light">
                  {lang === 'mr' ? 'अहोरात्र निःस्वार्थ सेवा' : 'Dedicated Service'}
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* Historic Founder & Foundation Spotlight */}
        <section className="py-14 container mx-auto px-6 max-w-5xl">
          <div className="bg-white rounded-3xl border border-orange-200 p-8 md:p-12 shadow-md flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="w-full md:w-5/12">
              <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-orange-200 aspect-[4/3] bg-stone-100 relative group">
                <img 
                  src="/history_temple.png" 
                  alt="Historic Sai Palkhi • Bhandup to Shirdi" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex items-end p-4">
                  <p className="text-amber-300 text-xs font-serif italic">
                    {lang === 'mr' ? 'भांडुप ते शिर्डी पालखी पदयात्रा • ऐतिहासिक संस्मरण' : 'Bhandup to Shirdi Historic Padyatra'}
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full md:w-7/12 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E3000F] bg-red-50 px-3 py-1 rounded-full">
                <span>{lang === 'mr' ? 'संकल्प व दूरदृष्टी' : 'Vision & Leadership'}</span>
              </div>

              <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 leading-tight">
                {lang === 'mr' ? 'भाई सुर्वे यांची दूरदृष्टी आणि द्वारकामाई कार्यालयाची स्थापना' : 'Bhai Surve’s Vision & The Sacred Foundation'}
              </h2>

              <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
                {lang === 'mr'
                  ? 'श्री. प्रदीप दामोदर सुर्वे (भाई सुर्वे) यांच्या प्रेरणेतून १९९९ साली २५–३० भाविकांच्या सहभागाने सुरू झालेली ही पदयात्रा आज लाखो भाविकांच्या श्रद्धेचा केंद्रबिंदू ठरली आहे. २००६ मध्ये गणेश नगर, भांडुप येथे द्वारकामाई कार्यालयाची स्थापना झाली आणि २०१० मध्ये श्री. लीलाधर डाके यांच्या सहकार्याने मंडळाला कायमस्वरूपी वास्तू मिळाली.'
                  : 'Under the visionary leadership of Pradeep Damodar Surve (Bhai Surve), the pilgrimage began in 1999. In 2006, the Mandal established its Dwarkamai Office in Ganesh Nagar, Bhandup, and in 2010 gained a permanent sanctum through the support of Shri Liladhar Daake, providing an unbroken foundation for social and spiritual seva.'}
              </p>

              <div className="pt-2">
                <Link
                  to="/v2/sahkarya"
                  className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-[#E3000F] hover:text-red-700 transition-colors"
                >
                  <span>{lang === 'mr' ? 'सहकार्य मंडळ (सक्रिय सहभाग) पहा' : 'View Sahkarya Mandal (Active Collaboration)'} →</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Full Interactive Sacred Chronology Timeline */}
        <section className="py-12 pb-24 container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-16 space-y-3">
            <span className="text-orange-600 font-bold tracking-widest uppercase text-xs block">
              {lang === 'mr' ? 'कालक्रम व महत्त्वपूर्ण टप्पे' : 'Chronology & Historic Milestones'}
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 font-bold leading-tight">
              {lang === 'mr' ? '२८ वर्षांचा ऐतिहासिक कालपट' : 'Chronicle of Our 28-Year Journey'}
            </h2>
            <div className="w-24 h-1 bg-[#E3000F] mx-auto rounded-full mt-4"></div>
          </div>

          <div className="space-y-8 md:space-y-12 relative py-4">
            {/* Continuous vertical timeline connector line on the left side */}
            <div className="absolute top-8 bottom-8 left-7 md:left-8 -translate-x-1/2 w-0.5 bg-gradient-to-b from-orange-200 via-orange-500 to-orange-200" />

            {chronologyData.map((item, index) => (
              <AnimatedTimelineItem key={index} item={item} index={index} getLocalized={getLocalized} />
            ))}
          </div>

          {/* Bottom Action Cards */}
          <div className="mt-20 pt-10 border-t border-stone-200 grid sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-orange-200 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-xl">
                  {lang === 'mr' ? 'पालखी पदयात्रेत सहभागी व्हा' : 'Walk with Us in the Next Palkhi'}
                </h3>
                <p className="text-stone-600 font-light text-xs md:text-sm mt-1">
                  {lang === 'mr' ? 'भांडुप ते शिर्डी पदयात्रेसाठी आपली नोंदणी आजच पूर्ण करा.' : 'Register now for the annual Bhandup to Shirdi Shri Sai Palkhi Padyatra.'}
                </p>
              </div>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#E3000F] hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>{lang === 'mr' ? 'पदयात्रा नोंदणी करा' : 'Register for Padyatra'}</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-orange-200 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-xl">
                  {lang === 'mr' ? 'स्मृतिचित्रे व फोटो गॅलरी' : 'Explore Historic Photo Gallery'}
                </h3>
                <p className="text-stone-600 font-light text-xs md:text-sm mt-1">
                  {lang === 'mr' ? 'मागील वर्षांच्या पदयात्रा, भंडारा व उत्सवांची दुर्मिळ छायाचित्रे पहा.' : 'Witness 28 years of divine moments, palkhi processions, and seva.'}
                </p>
              </div>
              <Link
                to="/v2/gallery"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>{lang === 'mr' ? 'फोटो गॅलरी पहा' : 'View Gallery'}</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>

        </section>

      </main>

      <FooterV2 />
    </div>
  );
};

export default HistoryPageV2;

