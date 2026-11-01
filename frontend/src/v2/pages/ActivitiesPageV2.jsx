import React from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { Sparkles, Heart, ChevronRight, ExternalLink, Music, BookOpen, Users } from 'lucide-react';
import { activitiesData } from './activitiesData';

const ActivitiesPageV2 = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language ? (i18n.language.startsWith('mr') ? 'mr' : i18n.language.startsWith('hi') ? 'hi' : 'en') : 'mr';

  useSEO(
    lang === 'mr' ? 'मंडळाचे उपक्रम • श्री साईभजन सांस्कृतिक मंडळ' : 'Our Activities • Shree Sai Bhajan Sanskrutik Mandal',
    lang === 'mr' ? 'साई चरित्र पारायण, साई शिधा, पालखी पदयात्रा, भव्य साई भंडारा आणि साई भजन - मंडळाचे मुख्य सेवा उपक्रम.' : 'Sai Charitra Parayan, Sai Sheedha, Palkhi Padyatra, Sai Bhandara, and Sai Bhajan activities of Shree Sai Bhajan Sanskrutik Mandal.'
  );

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />
      
      {/* Header */}
      <div className="pt-16 md:pt-24 pb-8 md:pb-12 container mx-auto px-6 max-w-4xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-widest mb-4">
          <Sparkles size={14} className="text-orange-600" />
          <span>{lang === 'mr' ? 'मंडळाचे मुख्य उपक्रम' : lang === 'hi' ? 'मंडल की मुख्य गतिविधियां' : 'Core Activities of the Mandal'}</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold font-serif text-stone-900 mb-6 leading-tight">
          {lang === 'mr' 
            ? 'भक्ती, सेवा आणि सामाजिक समरसतेचा अखंड जागर' 
            : lang === 'hi' 
            ? 'भक्ति, सेवा और सामाजिक समरसता की अविरत धारा' 
            : 'Devotion, Seva & Universal Brotherhood in Action'}
        </h1>

        <p className="text-lg md:text-xl text-stone-600 font-light leading-relaxed max-w-3xl mx-auto">
          {lang === 'mr'
            ? 'सद्गुरू साईबाबांच्या प्रेरणेतून चालणारे आमचे वार्षिक उपक्रम समाजाला श्रद्धा, सबुरी आणि निःस्वार्थ सेवेच्या एका पवित्र धाग्यात बांधतात.'
            : lang === 'hi'
            ? 'सद्गुरु साईं बाबा की पावन प्रेरणा से संचालित हमारे वार्षिक उपक्रम समाज को श्रद्धा, सबुरी और निःस्वार्थ सेवा के एक सूत्र में पिरोते हैं।'
            : 'Inspired by the teachings of Sadguru Sai Baba, our core activities unite thousands in devotion, humility, and selfless service.'}
        </p>
      </div>

      {/* Activities List */}
      <div className="container mx-auto px-6 py-8 md:py-12 max-w-7xl flex-grow space-y-24 md:space-y-32 mb-16 md:mb-24">
        {activitiesData.map((activity, index) => {
          const title = activity.title[lang] || activity.title.mr;
          const subtitle = activity.subtitle[lang] || activity.subtitle.mr;
          const paragraphs = activity.paragraphs[lang] || activity.paragraphs.mr;
          const highlights = activity.highlights[lang] || activity.highlights.mr;

          return (
            <section 
              key={activity.id} 
              id={activity.id}
              className={`flex flex-col lg:flex-row items-center gap-10 md:gap-16 ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}
            >
              {/* Image side */}
              <div className="w-full lg:w-1/2 relative group">
                <div className={`absolute -inset-4 bg-orange-100/80 rounded-[2rem] md:rounded-[3rem] -z-10 transform ${index % 2 === 0 ? 'rotate-3' : '-rotate-3'} transition-transform group-hover:rotate-0 duration-500`}></div>
                <div className="rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white bg-stone-100 h-[300px] md:h-[480px]">
                  <img 
                    src={activity.image} 
                    alt={title} 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" 
                  />
                </div>
              </div>
              
              {/* Text side */}
              <div className="w-full lg:w-1/2 space-y-6 md:space-y-8 lg:px-6">
                <div>
                  <span className="text-[#E3000F] font-bold tracking-widest uppercase text-xs">
                    {subtitle}
                  </span>
                  <h2 className="text-3xl md:text-5xl font-serif text-stone-900 mt-2 leading-tight">
                    {title}
                  </h2>
                </div>
                
                <div className="space-y-4">
                  {paragraphs.map((para, i) => (
                    <p key={i} className="text-base md:text-lg text-stone-600 font-light leading-relaxed">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Highlights Callout Box */}
                {highlights && highlights.length > 0 && (
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50/50 border-l-4 border-[#E3000F] p-6 rounded-r-2xl shadow-2xs">
                    <ul className="space-y-2.5">
                      {highlights.map((highlight, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="text-[#E3000F] font-bold mt-1">✦</span>
                          <span className="text-stone-800 font-serif italic text-base md:text-lg">{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Activity Action Links */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {activity.linkToPadyatra && (
                    <>
                      <Link
                        to="/v2/padyatra"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E3000F] hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
                      >
                        <span>{lang === 'mr' ? 'पदयात्रा माहिती' : 'Padyatra Details'}</span>
                        <ChevronRight size={14} />
                      </Link>
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs uppercase tracking-wider transition-all"
                      >
                        <span>{lang === 'mr' ? 'नोंदणी करा' : 'Register'}</span>
                      </Link>
                    </>
                  )}

                  {activity.youtubeLink && (
                    <a
                      href={activity.youtubeLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xs"
                    >
                      <Music size={14} />
                      <span>{lang === 'mr' ? 'यूट्यूबवर ऐका' : 'Listen on YouTube'}</span>
                      <ExternalLink size={12} />
                    </a>
                  )}

                  <Link
                    to={activity.galleryTab === 'audio' ? "/v2/gallery?tab=audio" : "/v2/gallery"}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-orange-50 border border-orange-200 text-stone-700 hover:text-[#E3000F] font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    <span>{lang === 'mr' ? 'गॅलरी पहा' : 'View Gallery'}</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

              </div>
            </section>
          );
        })}
      </div>

      <FooterV2 />
    </div>
  );
};

export default ActivitiesPageV2;
