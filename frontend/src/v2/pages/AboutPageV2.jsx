import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation, Trans } from 'react-i18next';
import { CheckCircle2, Heart, BookOpen, Activity, Leaf, Users, Music } from 'lucide-react';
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
      <div className="flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full border-4 border-[#FDFBF7] bg-gradient-to-br from-orange-500 to-amber-600 shadow-md shrink-0 z-10 transition-transform duration-500 group-hover:scale-110 mt-1">
        <span className="text-white text-xs md:text-sm font-bold tracking-wider whitespace-nowrap">{item.year}</span>
      </div>
      
      {/* Content Card on Right */}
      <div className="flex-1 p-6 md:p-8 rounded-3xl border border-orange-100 bg-white shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
        <div className="flex flex-col gap-2.5">
          <h3 className="text-xl md:text-2xl font-serif text-stone-900 font-semibold leading-snug">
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

const AboutPageV2 = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const lang = i18n.language || 'en';

  const getLocalized = (obj) => {
    if (lang.startsWith('mr')) return obj.mr || obj.hi || obj.en;
    if (lang.startsWith('hi')) return obj.hi || obj.mr || obj.en;
    return obj.en || obj.hi || obj.mr;
  };

  useEffect(() => {
    if (location.hash === '#history' || location.pathname.includes('/history')) {
      const el = document.getElementById('history');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location]);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />
      
      {/* Editorial Header */}
      <div className="pt-16 md:pt-24 pb-8 md:pb-16 container mx-auto px-6 max-w-4xl text-center">
        <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-6 block">{t('about.heritage')}</span>
        <h1 className="text-5xl md:text-7xl font-bold font-serif text-stone-900 mb-8 leading-[1.1]">
          <Trans i18nKey="about.title">
            Hitguj <span className="italic text-stone-500 font-light">Saibhajanache</span>
          </Trans>
        </h1>
        <p className="text-lg md:text-xl text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
          {t('about.subtitle')}
        </p>
      </div>

      {/* Hero Image */}
      <div className="container mx-auto px-6 max-w-7xl mb-16 md:mb-24">
        <div className="w-full h-[300px] md:h-[600px] rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl relative border-4 md:border-8 border-white">
          <img 
            src="/hero_saibaba.jpg" 
            alt="About Shri Sai Baba" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-stone-900/10"></div>
        </div>
      </div>

      {/* Main Content Area - Editorial Story */}
      <main className="container mx-auto px-6 pb-16 md:pb-24 max-w-5xl flex-grow space-y-16 md:space-y-24">
        
        {/* Story Section */}
        <section className="prose prose-lg md:prose-xl prose-stone max-w-none prose-headings:font-serif prose-p:font-light prose-p:leading-relaxed text-center">
            <p className="text-xl md:text-2xl text-stone-700 leading-relaxed font-serif">
              {t('about.intro1')}
            </p>
            <br/>
            <p>
              {t('about.intro2')}
            </p>
        </section>

        {/* Our History Section with Full Sacred Journey Timeline */}
        <section id="history" className="space-y-12 scroll-mt-28 border-t border-stone-200/80 pt-16">
          <div className="text-center mb-12">
            <span className="text-orange-600 font-bold tracking-widest uppercase text-xs mb-3 block">
              {lang === 'mr' ? 'पवित्र सेवाप्रवास' : lang === 'hi' ? 'पवित्र सेवा यात्रा' : 'The Sacred Journey'}
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              {lang === 'mr' ? 'आमचा इतिहास : श्रद्धा, एकता आणि सेवेचा अखंड वारसा' : lang === 'hi' ? 'हमारा इतिहास : श्रद्धा, एकता और सेवा की अविरत विरासत' : 'Our History: A Legacy of Faith, Unity & Seva'}
            </h2>
            <p className="text-stone-500 font-light mt-3 text-base max-w-2xl mx-auto">
              {lang === 'mr'
                ? '१९९९ च्या मोजक्या २५–३० भक्तांच्या संकल्पापासून आज २८+ वर्षांच्या अखंड सेवेपर्यंतचा प्रेरणादायी इतिहास.'
                : lang === 'hi'
                ? '1999 के 25–30 भक्तों के संकल्प से लेकर आज २८+ वर्षों की निरंतर सेवा तक का प्रेरणादायी इतिहास।'
                : 'From humble beginnings in 1999 with 25–30 devotees to over 28+ glorious years of devotion, pilgrimage, and public service.'}
            </p>
          </div>

          <div className="space-y-8 md:space-y-12 relative py-4 max-w-4xl mx-auto">
            {/* Continuous vertical timeline connector line on the left side */}
            <div className="absolute top-8 bottom-8 left-7 md:left-8 -translate-x-1/2 w-0.5 bg-gradient-to-b from-orange-200 via-orange-400 to-orange-200" />

            {chronologyData.map((item, index) => (
              <AnimatedTimelineItem key={index} item={item} index={index} getLocalized={getLocalized} />
            ))}
          </div>
        </section>

        {/* Initiatives */}
        <section className="space-y-12 border-t border-stone-200/80 pt-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 mb-4">{t('about.initiativesTitle')}</h2>
            <p className="text-stone-500">{t('about.initiativesSubtitle')}</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Heart size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-orange-700 transition-colors flex items-center justify-between">
                  <span>{t('about.religiousTitle')}</span>
                  <span className="text-xs text-orange-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.religiousDesc')}</p>
              </div>
            </Link>

            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <BookOpen size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-blue-700 transition-colors flex items-center justify-between">
                  <span>{t('about.educationalTitle')}</span>
                  <span className="text-xs text-blue-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.educationalDesc')}</p>
              </div>
            </Link>

            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Activity size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-green-700 transition-colors flex items-center justify-between">
                  <span>{t('about.healthTitle')}</span>
                  <span className="text-xs text-green-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.healthDesc')}</p>
              </div>
            </Link>

            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Leaf size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-emerald-700 transition-colors flex items-center justify-between">
                  <span>{t('about.environmentTitle')}</span>
                  <span className="text-xs text-emerald-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.environmentDesc')}</p>
              </div>
            </Link>

            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Users size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-purple-700 transition-colors flex items-center justify-between">
                  <span>{t('about.socialTitle')}</span>
                  <span className="text-xs text-purple-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.socialDesc')}</p>
              </div>
            </Link>

            <Link to="/v2/gallery" className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 flex gap-6 items-start hover:shadow-md hover:border-orange-200 transition-all group">
              <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Music size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-pink-700 transition-colors flex items-center justify-between">
                  <span>{t('about.culturalTitle')}</span>
                  <span className="text-xs text-pink-600 font-sans font-normal opacity-0 group-hover:opacity-100 transition-opacity">View Gallery →</span>
                </h3>
                <p className="text-stone-600 font-light text-sm md:text-base leading-relaxed">{t('about.culturalDesc')}</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Future Goals */}
        <section className="bg-orange-50 rounded-[3rem] p-8 md:p-16">
          <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-10 text-center">{t('about.futureGoalsTitle')}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal1')}</span>
             </div>
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal2')}</span>
             </div>
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal3')}</span>
             </div>
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal4')}</span>
             </div>
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal5')}</span>
             </div>
             <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
               <CheckCircle2 className="text-orange-600 shrink-0" size={24}/>
               <span className="text-stone-700 font-medium">{t('about.goal6')}</span>
             </div>
          </div>
        </section>

        {/* Donate Us Section (As specified in PDF Page 3 & 24) */}
        <section className="bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-[2.5rem] p-8 md:p-12 text-center shadow-lg">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="text-xs uppercase font-bold tracking-widest bg-white/20 px-3.5 py-1 rounded-full inline-block">
              Support Our Future Goals
            </span>
            <h3 className="text-3xl md:text-4xl font-serif font-bold">
              Join Hands in Divine Service
            </h3>
            <p className="text-orange-100 font-light text-sm md:text-base leading-relaxed">
              Whether by supporting an underprivileged student, donating grains for the Sai Bhandara, or aiding our upcoming Cardiac Ambulance initiative—your generosity transforms lives.
            </p>
            <div className="pt-2">
              <Link 
                to="/v2/donate"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-orange-700 hover:bg-orange-50 font-bold text-sm tracking-wide shadow-md transition-all"
              >
                <Heart size={16} className="fill-red-600 text-red-600" />
                <span>Donate Us / दान करा</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Gratitude & Signoff with Logo Emblem */}
        <section className="text-center pt-8">
           <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-6">{t('about.gratitudeTitle')}</h2>
           <p className="text-lg md:text-xl text-stone-600 leading-relaxed font-light max-w-4xl mx-auto mb-10">
              {t('about.gratitudeText')}
           </p>
           <div className="inline-flex flex-col items-center border-t border-stone-200 pt-8 mt-4">
             <p className="text-stone-500 italic mb-2">{t('about.signoff', 'आपले स्नेहांकित')}</p>
             <p className="text-2xl md:text-3xl font-serif text-stone-900 font-bold mb-3">Shri Saibhajan</p>
             
             {/* Sacred Emblem Logo */}
             <div className="w-14 h-14 rounded-full bg-orange-100 border-2 border-orange-500 text-orange-600 flex items-center justify-center shadow-sm my-2">
               <span className="font-bold text-2xl font-serif">ॐ</span>
             </div>
             
             <p className="text-sm md:text-base font-bold tracking-wider text-stone-800 mt-1 mb-4">
               श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.)
             </p>

             {/* Latest Official Mandal Logo Banner */}
             <div className="mt-2 flex items-center justify-center">
               <img 
                 src="/mandal_receipt_banner.png" 
                 alt="श्री साईभजन सांस्कृतिक मंडळ" 
                 className="max-h-16 md:max-h-20 object-contain drop-shadow-sm" 
               />
             </div>
           </div>
        </section>

      </main>

      <FooterV2 />
    </div>
  );
};

export default AboutPageV2;
