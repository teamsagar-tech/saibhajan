import React, { useState, useEffect, useRef } from 'react';
import useSEO from '../../hooks/useSEO';
import { 
  ChevronRight, 
  Heart, 
  Sparkles, 
  BookOpen, 
  Play, 
  Pause, 
  Music, 
  Volume2, 
  Calendar, 
  Trophy, 
  Award, 
  Users, 
  Clock,
  ExternalLink,
  Film,
  Eye 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { audioTracksData } from '../components/DevotionalAudioSanctuary';
import { articlesData } from './articlesData';

const ImageSlider = () => {
  const images = [
    "/hero_saibaba.jpg",
    "/darshan_view.jpg",
  ];
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000); // 5 seconds as requested in PDF
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <div className="relative w-full h-[60vh] md:h-[85vh] overflow-hidden bg-stone-900 border-b-8 border-white shadow-2xl z-10">
      {images.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentIndex ? 'opacity-100' : 'opacity-0'}`}
        >
          <img src={img} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-stone-900/20 mix-blend-multiply"></div>
        </div>
      ))}
      
      <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-3 z-30">
        {images.map((_, idx) => (
          <button
            key={idx}
            className={`w-3 h-3 rounded-full transition-all ${idx === currentIndex ? 'bg-orange-500 w-8' : 'bg-white/70 hover:bg-white'}`}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

const HomePageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Home', 'Welcome to Shri Sai Bhajan Sanskrutik Mandal, Bhandup. A beacon of faith, unity, and social harmony since 1999.');
  const rawLang = i18n.language || 'mr';
  const lang = rawLang.startsWith('mr') ? 'mr' : rawLang.startsWith('hi') ? 'hi' : 'en';

  const getLocalized = (obj) => {
    if (lang === 'mr') return obj.mr || obj.hi || obj.en;
    if (lang === 'hi') return obj.hi || obj.mr || obj.en;
    return obj.en || obj.hi || obj.mr;
  };

  const missionStatement = {
    en: "Devotion in Every Heart, Seva in Every Action, Humanity Above All.",
    mr: "प्रत्येक हृदयात भक्ती, प्रत्येक कृतीत सेवा, मानवता सर्वोपरी.",
    hi: "हर हृदय में भक्ति, हर कर्म में सेवा, मानवता सर्वोपरि."
  };

  // Audio Player State for Audio Album Section
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const activeTrack = audioTracksData[activeTrackIndex] || audioTracksData[0];

  const handleTrackChange = (idx) => {
    setActiveTrackIndex(idx);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setTimeout(() => {
        audioRef.current?.play().catch(() => {});
      }, 50);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // Instagram Live API Data State (No hardcoded mock data)
  const [instagramData, setInstagramData] = useState({
    connected: false,
    stories: [],
    media: [],
    loading: true
  });

  useEffect(() => {
    fetch('/api/instagram/stories')
      .then(res => res.json())
      .then(data => {
        setInstagramData({
          connected: data.connected || false,
          stories: data.stories || [],
          media: data.media || [],
          loading: false
        });
      })
      .catch(() => {
        setInstagramData(prev => ({ ...prev, loading: false }));
      });
  }, []);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col selection:bg-orange-200 text-stone-800">
      <NavbarV2 />
      <ImageSlider />

      {/* ===================================================================== */}
      {/* 1. FOUNDATION, PURPOSE & PAGE 16 SUMMARY                             */}
      {/* ===================================================================== */}
      <section className="py-16 md:py-24 bg-white border-y border-stone-100 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-12 bg-orange-400"></div>
        <div className="container mx-auto px-6 max-w-6xl space-y-12">
           <div className="text-center max-w-4xl mx-auto space-y-6">
             <div className="space-y-3">
               <span className="text-orange-600 font-bold tracking-widest uppercase text-xs block">
                 {lang === 'mr' ? 'आमचे ध्येय' : lang === 'hi' ? 'हमारा उद्देश्य' : 'Our Purpose'}
               </span>
               <h2 className="text-3xl md:text-5xl font-serif text-stone-800 leading-tight italic font-light">
                 "{getLocalized(missionStatement)}"
               </h2>
             </div>

             <div className="flex flex-wrap justify-center gap-4 pt-1">
               <Link
                 to="/v2/padyatra"
                 className="px-6 py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm tracking-wide shadow-md transition-all"
               >
                 {lang === 'mr' ? 'पदयात्रा माहिती' : lang === 'hi' ? 'पदयात्रा जानकारी' : 'Padyatra Information'}
               </Link>
               <Link
                 to="/register"
                 className="px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm tracking-wide shadow-md transition-all"
               >
                 {lang === 'mr' ? 'पदयात्रा नोंदणी' : lang === 'hi' ? 'पदयात्रा पंजीकरण' : 'Pilgrim Registration'}
               </Link>
               <Link
                 to="/v2/donate"
                 className="px-6 py-3 rounded-full bg-orange-50 border border-orange-300 text-orange-800 hover:bg-orange-100 font-bold text-sm tracking-wide shadow-sm transition-all inline-flex items-center gap-1.5"
               >
                 <Heart size={15} className="fill-red-600 text-red-600" />
                 <span>{lang === 'mr' ? 'दान करा' : lang === 'hi' ? 'दान करें' : 'Donate Us'}</span>
               </Link>
             </div>
           </div>

           <div className="w-full h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent"></div>

           {/* Full-Width Foundation & Journey Narrative (No Card, Clean Open Typography) */}
           <div className="space-y-6 max-w-5xl mx-auto">
             <div className="flex items-center justify-start">
               <div className="inline-flex items-center gap-2 bg-orange-100/90 text-orange-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-orange-200 w-fit">
                 <span className="w-2 h-2 rounded-full bg-orange-600"></span>
                 <span>{lang === 'mr' ? 'मंडळाचा सेवाप्रवास (१९९९ पासून)' : lang === 'hi' ? 'मंडल का सेवा प्रवास (१९९९ से)' : 'OUR SACRED JOURNEY (SINCE 1999)'}</span>
               </div>
             </div>

             <div className="space-y-4 text-stone-700 font-light leading-relaxed text-base md:text-lg">
               <p>
                 {lang === 'mr'
                   ? 'सच्चिदानंद सद्गुरू साईनाथ महाराजांच्या दिव्य आशीर्वादाने, श्री साई भजन सांस्कृतिक मंडळ, भांडुप, यांचा सेवाप्रवास १९९९ मध्ये साईभक्तांना श्रद्धा, भक्ती आणि निःस्वार्थ सेवेच्या माध्यमातून एकत्र आणण्याच्या ध्येयाने सुरू झाला. मोजक्या भक्तांपासून सुरू झालेला हा प्रवास आज साईबाबांच्या श्रद्धा, सबुरी आणि मानवतेच्या शिकवणीचा प्रसार करणाऱ्या एका भक्तिमय परिवारात विस्तारला आहे.'
                   : lang === 'hi'
                   ? 'सच्चिदानंद सद्गुरु साईनाथ महाराज के दिव्य आशीर्वाद से, श्री साईं भजन सांस्कृतिक मंडल, भांडुप की सेवा यात्रा १९९९ में साईं भक्तों को श्रद्धा, भक्ति और निःस्वार्थ सेवा के सूत्र में जोड़ने के उद्देश्य से शुरू हुई। कुछ भक्तों के छोटे से समूह से शुरू हुई यह यात्रा आज साईं बाबा की श्रद्धा, सबुरी और मानवता की शिक्षाओं को आगे बढ़ाने वाला एक समर्पित भक्त परिवार बन चुकी है।'
                   : 'With the divine blessings of Sachchidanand Sadguru Sainath Maharaj, Shree Sai Bhajan Sanskrutik Mandal, Bhandup, began its journey in 1999 with a vision to unite Sai devotees through faith, devotion and selfless service. What started as a humble gathering of devotees has grown into a vibrant community dedicated to spreading Sai Baba’s timeless message of Shraddha, Saburi and Humanity.'}
               </p>
               <p>
                 {lang === 'mr'
                   ? 'वार्षिक श्री साई पालखी पदयात्रा, साई भंडारा, साई भजन, साई चरित्र पारायण आणि विविध सामाजिक उपक्रमांच्या माध्यमातून आम्ही समाजात एकता, बंधुभाव आणि सेवाभाव रुजवण्याचा प्रयत्न करतो.'
                   : lang === 'hi'
                   ? 'वार्षिक श्री साईं पालखी पदयात्रा, साईं भंडारा, साईं भजन, साईं चरित्र पारायण और विभिन्न सामाजिक सेवा गतिविधियों के माध्यम से हम समाज में एकता, भाईचारे और सेवा की भावना को मजबूत करने का प्रयास करते हैं।'
                   : 'Through our annual Shri Sai Palkhi Padyatra to Shirdi, Sai Bhandara, devotional bhajans, Sai Charitra Parayan and social welfare initiatives, we strive to bring people together beyond differences and serve society with compassion.'}
               </p>
             </div>
           </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. ACHIEVEMENTS & 2019 SAICHARAN YATRA (Page 17)                      */}
      {/* ===================================================================== */}
      <section className="py-16 md:py-24 relative overflow-hidden bg-gradient-to-b from-[#FDFBF7] via-[#FFF9F2] to-[#FDFBF7] border-b border-orange-200/50">
        <div className="container mx-auto px-6 max-w-6xl space-y-16">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E3000F] bg-red-50 border border-red-200 px-3.5 py-1.5 rounded-full">
              <Trophy size={14} className="text-[#E3000F]" />
              <span>{lang === 'mr' ? 'मंडळाची ठळक उपलब्धी व सेवा कार्य' : lang === 'hi' ? 'मंडल की प्रमुख उपलब्धियां' : 'A Legacy of Faith, Devotion & Seva'}</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 font-bold leading-tight">
              {lang === 'mr' ? 'श्रद्धा, भक्ती आणि सेवेचा अखंड वारसा' : lang === 'hi' ? 'श्रद्धा, भक्ति और सेवा की अविरत विरासत' : 'A Legacy of Faith, Devotion & Seva'}
            </h2>
            <p className="text-stone-600 text-sm md:text-base font-light">
              {lang === 'mr' 
                ? 'श्रद्धा, सेवा आणि मानवतेच्या माध्यमातून हजारो भाविकांना एकत्र आणणाऱ्या प्रेरणादायी प्रवासाचे २८ वे वर्ष.' 
                : lang === 'hi'
                ? 'आस्था, सेवा और मानवता के माध्यम से हजारों भक्तों को जोड़ने वाली प्रेरणादायी यात्रा का २८वां वर्ष।'
                : '28th year of an inspiring journey, bringing together thousands of devotees through faith, service and humanity.'}
            </p>
          </div>

          {/* Achievement Counters Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            
            {/* Card 1: 28th Year of Tradition */}
            <div className="bg-white p-6 rounded-2xl border border-orange-200/80 shadow-sm text-center space-y-2 hover:shadow-md transition-shadow">
              <span className="text-3xl md:text-4xl font-serif font-black text-[#E3000F] block">
                {lang === 'mr' ? '२८ वे' : lang === 'hi' ? '२८वां' : '28th'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 block">
                {lang === 'mr' ? 'परंपरेचे वर्ष' : lang === 'hi' ? 'परंपरा का वर्ष' : 'YEAR OF TRADITION'}
              </span>
              <p className="text-[11px] text-stone-500 font-light leading-snug">
                {lang === 'mr' ? '१९९९ पासून श्रद्धा व सेवेचा प्रवास' : lang === 'hi' ? '१९९९ से आस्था और सेवा की यात्रा' : 'A journey of faith and seva since 1999'}
              </p>
            </div>

            {/* Card 2: 1,500+ Sai Palkhi Padyatris */}
            <div className="bg-white p-6 rounded-2xl border border-orange-200/80 shadow-sm text-center space-y-2 hover:shadow-md transition-shadow">
              <span className="text-3xl md:text-4xl font-serif font-black text-orange-600 block">
                {lang === 'mr' || lang === 'hi' ? '१,५००+' : '1,500+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 block">
                {lang === 'mr' ? 'साई पालखी पदयात्री' : lang === 'hi' ? 'साईं पालखी पदयात्री' : 'SAI PALKHI PADYATRIS'}
              </span>
              <p className="text-[11px] text-stone-500 font-light leading-snug">
                {lang === 'mr' ? 'शिर्डीच्या दिशेने एकत्र चालणारे भाविक' : lang === 'hi' ? 'शिरडी की ओर एक साथ कदम बढ़ाते भक्त' : 'Devotees walking together towards Shirdi'}
              </p>
            </div>

            {/* Card 3: 1,50,000+ Sai Bhandara Devotees */}
            <div className="bg-white p-6 rounded-2xl border border-orange-200/80 shadow-sm text-center space-y-2 hover:shadow-md transition-shadow">
              <span className="text-3xl md:text-4xl font-serif font-black text-amber-600 block">
                {lang === 'mr' || lang === 'hi' ? '१,५०,०००+' : '1,50,000+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 block">
                {lang === 'mr' ? 'साई भंडारा भाविक' : lang === 'hi' ? 'साईं भंडारा भक्त' : 'SAI BHANDARA DEVOTEES'}
              </span>
              <p className="text-[11px] text-stone-500 font-light leading-snug">
                {lang === 'mr' ? 'पालखी दर्शन व महाप्रसादासाठी एकत्र येणारे भाविक' : lang === 'hi' ? 'पालखी दर्शन और महाप्रसाद के लिए एकत्रित भक्त' : 'Devotees coming together for Palkhi Darshan and Maha Prasad'}
              </p>
            </div>

            {/* Card 4: 7 Lakh+ YouTube Viewership */}
            <div className="bg-white p-6 rounded-2xl border border-orange-200/80 shadow-sm text-center space-y-2 hover:shadow-md transition-shadow">
              <span className="text-3xl md:text-4xl font-serif font-black text-red-600 block">
                {lang === 'mr' ? '७ लाख+' : lang === 'hi' ? '७ लाख+' : '7 Lakh+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 block">
                {lang === 'mr' ? 'यूट्यूब प्रेक्षकसंख्या' : lang === 'hi' ? 'यूट्यूब दर्शक संख्या' : 'YOUTUBE VIEWERSHIP'}
              </span>
              <p className="text-[11px] text-stone-500 font-light leading-snug">
                {lang === 'mr' ? 'आमच्या भक्तिमय साई भजन अल्बमचे प्रेक्षक' : lang === 'hi' ? 'हमारे भक्तिमय साईं भजन एल्बम के दर्शक' : 'Views on our devotional Sai Bhajan albums'}
              </p>
            </div>
          </div>

          {/* Bhandup to Shirdi Padyatra Showcase (Page 17 Editorial Presentation) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-4">
            
            {/* Left Column: Historic Photo Presentation */}
            <div className="lg:col-span-5 relative group">
              <div className="absolute -inset-2 bg-gradient-to-tr from-amber-400/20 via-orange-500/20 to-red-500/20 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition duration-700 pointer-events-none"></div>

              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-orange-950/15 border-2 border-orange-200/80 bg-stone-100 aspect-[4/3] md:aspect-[5/4] lg:aspect-square flex items-center justify-center">
                <img 
                  src="/history_temple.png" 
                  alt="Shri Sai Bhajan History • Bhandup to Shirdi Padyatra" 
                  className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700" 
                />

                <div className="absolute top-4 left-4 bg-stone-950/80 backdrop-blur-md text-amber-300 text-xs font-bold px-3.5 py-1.5 rounded-full border border-amber-400/30 flex items-center gap-1.5 shadow-lg">
                  <Sparkles size={13} className="text-amber-400" />
                  <span>{lang === 'mr' ? 'भांडुप ते शिर्डी' : lang === 'hi' ? 'भांडुप से शिरडी' : 'Bhandup to Shirdi'}</span>
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent p-5 text-white">
                  <p className="text-xs uppercase tracking-wider text-amber-300 font-bold">{lang === 'mr' ? 'पवित्र पदयात्रा' : lang === 'hi' ? 'पवित्र पदयात्रा' : 'Sacred Padyatra'}</p>
                  <p className="text-sm font-medium text-stone-200">{lang === 'mr' ? 'भांडुप ते शिर्डी पदयात्रा • भाविकांचा आनंदमय प्रवास' : lang === 'hi' ? 'भांडुप से शिरडी पदयात्रा • भक्तों का आनंदमय सफर' : 'Bhandup to Shirdi Padyatra • Journey of Faith'}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Open Typography & Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E3000F] mb-3 bg-red-50 border border-red-200 px-3.5 py-1 rounded-full">
                  <Sparkles size={13} className="text-[#E3000F]" />
                  <span>{lang === 'mr' ? 'आमचा पवित्र इतिहास' : lang === 'hi' ? 'हमारा पवित्र इतिहास' : 'Our Sacred Journey'}</span>
                </div>

                <div className="flex items-center gap-3 mt-1">
                  <span className="px-3.5 py-1 rounded-lg bg-[#E3000F] text-white text-xs font-black tracking-widest uppercase shadow-xs">
                    {lang === 'mr' ? 'पालखी पदयात्रा' : lang === 'hi' ? 'पालखी पदयात्रा' : 'Palkhi Padyatra'}
                  </span>
                  <span className="text-stone-400 text-xs font-bold uppercase tracking-wider">
                    {lang === 'mr' ? 'अखंड भक्तिपरंपरा' : lang === 'hi' ? 'अखंड भक्ति परंपरा' : 'Sacred Tradition'}
                  </span>
                </div>

                <h3 className="text-3xl md:text-5xl font-serif text-stone-900 font-bold leading-tight mt-3">
                  {lang === 'mr' ? 'भांडुप ते शिर्डी श्री साई पालखी पदयात्रा' : lang === 'hi' ? 'भांडुप से शिरडी श्री साईं पालखी पदयात्रा' : 'Bhandup to Shirdi Shri Sai Palkhi Padyatra'}
                </h3>
              </div>

              {/* Quotation from Page 17 */}
              <div className="border-l-4 border-[#E3000F] bg-gradient-to-r from-orange-50/90 to-transparent pl-5 pr-4 py-3.5 rounded-r-2xl">
                <p className="text-stone-800 font-serif italic text-base md:text-lg leading-relaxed">
                  “{lang === 'mr' 
                    ? 'श्री साईबाबांच्या कृपेने आणि भाई सुर्वे यांच्या दूरदृष्टीतून २५–३० भक्तांनी सुरू झालेला हा पवित्र प्रवास आज १,८०० हून अधिक पदयात्रींच्या श्रद्धेचा आणि निःस्वार्थ सेवेचा अखंड वारसा बनला आहे.'
                    : lang === 'hi'
                    ? 'श्री साईं बाबा के आशीर्वाद और भाई सुर्वे की दूरदर्शी सोच से २५-३० भक्तों द्वारा शुरू हुई यह यात्रा आज १,८०० से अधिक पदयात्रियों की आस्था और सेवा की अविरत विरासत बन चुकी है।'
                    : 'With Shree Saibaba’s blessings, what began with 25–30 devotees under the visionary leadership of Pradeep Damodar Surve (Bhai Surve) has grown into a sacred tradition uniting over 1,800 pilgrims in faith and selfless seva.'}”
                </p>
              </div>

              {/* Sacred Highlights Tags */}
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-3 py-1 bg-white border border-orange-200 text-stone-700 text-xs font-semibold rounded-full shadow-2xs">
                  ✓ {lang === 'mr' ? 'भांडुप ते शिर्डी पदयात्रा' : lang === 'hi' ? 'भांडुप से शिरडी पदयात्रा' : 'Bhandup to Shirdi'}
                </span>
                <span className="px-3 py-1 bg-white border border-orange-200 text-stone-700 text-xs font-semibold rounded-full shadow-2xs">
                  ✓ {lang === 'mr' ? '१,८००+ पदयात्री' : lang === 'hi' ? '१,८००+ पदयात्री' : '1,800+ Pilgrims'}
                </span>
                <span className="px-3 py-1 bg-white border border-orange-200 text-stone-700 text-xs font-semibold rounded-full shadow-2xs">
                  ✓ {lang === 'mr' ? '२८ वर्षांची अखंड परंपरा' : lang === 'hi' ? '२८ वर्षों की अखंड परंपरा' : '28-Year Tradition'}
                </span>
              </div>

              {/* Attractive Interactive CTA */}
              <div className="pt-2">
                <Link
                  to="/v2/history"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#E3000F] hover:bg-red-700 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/20 hover:shadow-xl hover:scale-102 transition-all group cursor-pointer"
                >
                  <span>{lang === 'mr' ? 'संपूर्ण इतिहास व कालक्रम पहा' : lang === 'hi' ? 'संपूर्ण इतिहास व कालक्रम देखें' : 'Explore Sacred Journey Timeline'}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3 & 4. COMBINED SINGLE ROW ON DESKTOP: EVENTS & AUDIO ALBUM           */}
      {/* ===================================================================== */}
      <section className="py-16 md:py-24 bg-[#141210] text-stone-100 relative overflow-hidden border-t-4 border-[#e3000f]">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] mix-blend-overlay pointer-events-none"></div>

        {/* Hidden Global Audio Element */}
        <audio 
          ref={audioRef}
          src={activeTrack.src}
          onEnded={() => setIsPlaying(false)}
        />

        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            
            {/* COLUMN 1: LIVE INSTAGRAM STORIES & REELS */}
            <div className="bg-stone-900/90 backdrop-blur-sm rounded-3xl p-6 md:p-8 border border-stone-800 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
              <div className="space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-amber-500/20 text-pink-400 text-xs font-bold uppercase tracking-wider border border-pink-500/30">
                    <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
                    <span>{lang === 'mr' ? 'लाईव्ह इन्स्टाग्राम व रील्स' : lang === 'hi' ? 'लाइव इंस्टाग्राम व रील्स' : 'Live Stories & Reels'}</span>
                  </div>
                  <a 
                    href="https://instagram.com/shreesaibhajan" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-xs uppercase tracking-wider text-pink-400 hover:text-pink-300 font-bold transition-colors inline-flex items-center gap-1 group/link"
                  >
                    <span>@shreesaibhajan</span>
                    <ExternalLink size={13} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                  </a>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-2xl md:text-3xl font-serif text-white font-bold leading-tight">
                    {lang === 'mr' ? 'श्री साई दर्शन, पदयात्रा व रील्स' : lang === 'hi' ? 'श्री साईं दर्शन, पदयात्रा व रील्स' : 'Live Stories & Devotional Reels'}
                  </h3>
                  <p className="text-stone-400 text-xs md:text-sm mt-1 font-light leading-relaxed">
                    {lang === 'mr' 
                      ? 'पालखी पदयात्रा, दैनंदिन दर्शन आणि भक्तीचे नयनरम्य क्षण थेट आमच्या अधिकृत इन्स्टाग्रामवरून अनुभवा.'
                      : lang === 'hi'
                      ? 'पालखी पदयात्रा, दैनिक दर्शन और भक्ति के पावन पल सीधे हमारे आधिकारिक इंस्टाग्राम से देखें।'
                      : 'Experience live Palkhi padyatra moments, daily temple Darshan, and sacred devotional reels directly from @shreesaibhajan.'}
                  </p>
                </div>

                {/* Dynamic Content: Live API vs Direct Live Instagram Launcher */}
                {instagramData.connected && instagramData.stories.length > 0 ? (
                  /* ================= REAL LIVE STORIES FROM META API ================= */
                  <div className="space-y-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
                      <span>{lang === 'mr' ? 'थेट सक्रिय स्टोरीज (LIVE)' : 'Active Stories (LIVE)'}</span>
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {instagramData.stories.map((story) => (
                        <a
                          key={story.id}
                          href={story.permalink || "https://www.instagram.com/stories/shreesaibhajan/"}
                          target="_blank"
                          rel="noreferrer"
                          className="relative aspect-[9/14] rounded-2xl overflow-hidden border border-pink-500/40 shadow-lg group/item block bg-stone-950"
                        >
                          {story.media_type === 'VIDEO' ? (
                            <video
                              src={story.media_url}
                              className="w-full h-full object-cover"
                              autoPlay
                              muted
                              loop
                              playsInline
                            />
                          ) : (
                            <img
                              src={story.media_url}
                              alt="Live Instagram Story"
                              className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-500"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent"></div>
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-white">
                            <span className="font-bold flex items-center gap-1">
                              <ExternalLink size={10} /> View on IG
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : instagramData.connected && instagramData.media.length > 0 ? (
                  /* ================= REAL LATEST MEDIA/REELS FROM META API ================= */
                  <div className="space-y-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                      <Film size={12} />
                      <span>{lang === 'mr' ? 'थेट रील्स व पोस्ट्स (LIVE)' : 'Latest Reels & Posts (LIVE)'}</span>
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {instagramData.media.slice(0, 3).map((item) => (
                        <a
                          key={item.id}
                          href={item.permalink}
                          target="_blank"
                          rel="noreferrer"
                          className="relative aspect-[9/13] rounded-2xl overflow-hidden border border-stone-800 hover:border-pink-500/60 shadow-md group/media block bg-stone-950"
                        >
                          <img
                            src={item.thumbnail_url || item.media_url}
                            alt="Instagram Post"
                            className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent"></div>
                          <div className="absolute bottom-2 left-2 right-2">
                            <p className="text-[10px] text-white font-medium line-clamp-1">
                              {item.caption || 'Instagram Post'}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* ================= OFFICIAL INSTAGRAM LIVE HUB (ZERO FAKE DATA) ================= */
                  <div className="bg-stone-950/70 rounded-2xl border border-stone-800/90 p-5 md:p-6 space-y-5">
                    <div className="flex items-center gap-4">
                      {/* Live Glowing Profile Avatar */}
                      <a
                        href="https://www.instagram.com/stories/shreesaibhajan/"
                        target="_blank"
                        rel="noreferrer"
                        className="relative block group/avatar cursor-pointer"
                        title="Click to view live stories on Instagram"
                      >
                        <div className="p-0.5 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 animate-pulse shadow-lg shadow-pink-950/40">
                          <div className="p-0.5 bg-stone-950 rounded-full">
                            <img
                              src="/saibaba_color_portrait.jpg"
                              alt="Shree Saibhajan Instagram"
                              className="w-16 h-16 md:w-18 md:h-18 rounded-full object-cover group-hover/avatar:scale-105 transition-transform"
                            />
                          </div>
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-[#E3000F] text-[9px] font-black text-white px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 border border-stone-900">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                          LIVE
                        </div>
                      </a>

                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-white font-serif font-bold text-base md:text-lg">॥ श्री साईभजन ॥</h4>
                          <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center font-bold">✓</span>
                        </div>
                        <p className="text-xs font-semibold text-pink-400">@shreesaibhajan</p>
                        <p className="text-[11px] text-stone-400 font-light">
                          {lang === 'mr' ? 'अधिकृत इन्स्टाग्राम खाते • भांडुप, मुंबई' : 'Official Instagram Account • Bhandup, Mumbai'}
                        </p>
                      </div>
                    </div>

                    {/* Direct Live Action Launchers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <a
                        href="https://www.instagram.com/stories/shreesaibhajan/"
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:via-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all group/btn"
                      >
                        <svg className="w-4 h-4 fill-current group-hover/btn:scale-110 transition-transform" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                        <span>{lang === 'mr' ? 'थेट लाईव्ह स्टोरीज उघडा' : 'Open Live Stories'}</span>
                        <ExternalLink size={13} />
                      </a>

                      <a
                        href="https://www.instagram.com/shreesaibhajan/reels/"
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white font-bold text-xs uppercase tracking-wider border border-stone-700 transition-all group/btn"
                      >
                        <Film size={14} className="text-pink-400 group-hover/btn:scale-110 transition-transform" />
                        <span>{lang === 'mr' ? 'सर्व रील्स पहा' : 'Watch Reels'}</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    <p className="text-[11px] text-stone-400 font-light leading-relaxed border-t border-stone-800/80 pt-3">
                      {lang === 'mr'
                        ? 'इन्स्टाग्राम स्टोरीज २४ तास सक्रिय असतात. दैनंदिन पालखी, भजन व दर्शन थेट इन्स्टाग्राम ॲपवरून पाहण्यासाठी वरील बटणावर क्लिक करा.'
                        : 'Stories update in real-time and remain active for 24 hours. Tap above to view live stories and reels directly on @shreesaibhajan.'}
                    </p>
                  </div>
                )}

              </div>

              {/* Bottom CTA Button */}
              <div className="pt-4 border-t border-stone-800/80 mt-4">
                <a
                  href="https://instagram.com/shreesaibhajan"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:via-pink-500 hover:to-amber-400 text-white text-center text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-950/30 group/btn"
                >
                  <svg className="w-4 h-4 fill-current group-hover/btn:scale-110 transition-transform" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  <span>{lang === 'mr' ? 'इन्स्टाग्रामवर लाईव्ह स्टोरीज व रील्स पहा' : lang === 'hi' ? 'इंस्टाग्राम पर लाइव स्टोरीज एवं रील्स देखें' : 'Watch Live Stories on Instagram (@shreesaibhajan)'}</span>
                  <ChevronRight size={14} />
                </a>
              </div>
            </div>

            {/* COLUMN 2: AUDIO ALBUM */}
            <div className="bg-stone-900/90 backdrop-blur-sm rounded-3xl p-6 md:p-8 border border-stone-800 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Music size={14} className="text-amber-400" />
                    <span>{lang === 'mr' ? 'भजन व ऑडिओ अल्बम' : lang === 'hi' ? 'भजन व ऑडियो एल्बम' : 'Devotional Audio'}</span>
                  </div>
                  <Link 
                    to="/v2/gallery?tab=audio" 
                    className="text-xs uppercase tracking-wider text-amber-400 hover:text-amber-300 font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <span>{lang === 'mr' ? 'सर्व ऑडिओ' : lang === 'hi' ? 'सभी ऑडियो' : 'All Tracks'}</span>
                    <ChevronRight size={13} />
                  </Link>
                </div>

                <div>
                  <h3 className="text-2xl md:text-3xl font-serif text-white font-bold leading-tight">
                    {lang === 'mr' ? 'साईबाबांची आरती व भजन' : lang === 'hi' ? 'साईं बाबा की आरती व भजन' : 'Sai Baba Aarti & Bhajan'}
                  </h3>
                  <p className="text-stone-400 text-xs md:text-sm mt-1 font-light">
                    {lang === 'mr' ? 'श्री साईबाबांचे अकरावचन आणि शिर्डीच्या प्रासादिक आरत्या.' : 'Divine Akrawachan (11 Promises) and timeless Shirdi Aartis.'}
                  </p>
                </div>

                {/* Now Playing Mini Player */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-stone-950 via-amber-950/40 to-stone-950 border border-amber-500/20 flex items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400/80 block">
                      {isPlaying ? (lang === 'mr' ? 'सुरू असलेले' : 'Now Playing') : (lang === 'mr' ? 'निवडलेले' : 'Selected')}
                    </span>
                    <p className="text-sm md:text-base font-bold text-amber-200 truncate">
                      {lang === 'mr' ? activeTrack.titleMr : activeTrack.titleEn}
                    </p>
                    <p className="text-[11px] text-stone-400 font-mono">
                      {activeTrack.duration}
                    </p>
                  </div>

                  <button
                    onClick={togglePlay}
                    className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause size={20} className="fill-current text-stone-950" />
                    ) : (
                      <Play size={20} className="fill-current text-stone-950 ml-0.5" />
                    )}
                  </button>
                </div>

                {/* Devotional Tracklist */}
                <div className="space-y-2">
                  {audioTracksData.map((track, idx) => {
                    const isCurrent = activeTrackIndex === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleTrackChange(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                          isCurrent
                            ? 'bg-amber-400/10 border-amber-400/40 text-amber-200'
                            : 'bg-stone-950/40 hover:bg-stone-800/60 border-stone-800 text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shrink-0 ${
                            isCurrent
                              ? 'bg-amber-400 text-stone-950'
                              : 'bg-stone-800 text-stone-400 group-hover:text-stone-200'
                          }`}>
                            {isCurrent && isPlaying ? (
                              <Volume2 size={13} />
                            ) : (
                              <span>{idx + 1}</span>
                            )}
                          </div>
                          <span className="text-xs md:text-sm font-medium truncate">
                            {lang === 'mr' ? track.titleMr : track.titleEn}
                          </span>
                        </div>

                        <span className="text-[11px] font-mono text-stone-400 shrink-0 ml-2">
                          {track.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-800/80">
                <Link
                  to="/v2/gallery?tab=audio"
                  className="w-full py-2.5 rounded-full border border-stone-700 hover:border-amber-400 hover:text-amber-300 text-center text-xs uppercase tracking-widest font-bold transition-all block"
                >
                  {lang === 'mr' ? 'संपूर्ण ऑडिओ अल्बम पहा' : 'Explore Audio Gallery'} →
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. ARTICLES (Multiple Articles Responsive Grid)                       */}
      {/* ===================================================================== */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-[#FFFDFB] via-white to-[#FFF9F5] relative overflow-hidden border-b border-orange-200/60">
        <div className="container mx-auto px-6 max-w-7xl">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider mb-3">
                <BookOpen size={14} className="text-orange-600" />
                <span>{lang === 'mr' ? 'विशेष लेख व संस्मरण' : lang === 'hi' ? 'विशेष लेख एवं संस्मरण' : 'Articles & Sacred Reflections'}</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-serif text-stone-900 font-bold leading-tight">
                {lang === 'mr' ? 'साई विचार, भक्ती व संस्मरण' : lang === 'hi' ? 'साईं विचार, भक्ति एवं संस्मरण' : 'Sai Devotion, Wisdom & Service'}
              </h2>
              <p className="text-stone-600 text-sm md:text-base font-light mt-2 max-w-2xl">
                {lang === 'mr' 
                  ? 'सद्गुरू साईबाबांची शिकवण, पदयात्रेचे अलौकिक अनुभव आणि निःस्वार्थ सेवेचे प्रेरणादायी पैलू मांडणारे विशेष लेख.'
                  : lang === 'hi'
                  ? 'सद्गुरु साईं बाबा की पावन सीख, पदयात्रा के आध्यात्मिक संस्मरण और सेवा कार्य के प्रेरक विचार।'
                  : 'Sacred teachings of Sadguru Sainath Maharaj, inspiring chronicles of our annual Palkhi Padyatra, and stories of selfless seva.'}
              </p>
            </div>

            <Link
              to="/v2/articles"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-orange-50 border border-orange-200 text-stone-800 hover:text-[#E3000F] font-bold text-xs md:text-sm tracking-wide shadow-xs transition-all self-start md:self-auto group cursor-pointer"
            >
              <span>{lang === 'mr' ? 'सर्व लेख पहा' : lang === 'hi' ? 'सभी लेख देखें' : 'View All Articles'}</span>
              <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Grid of Articles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articlesData.map((article) => (
              <article
                key={article.id}
                className="bg-white rounded-3xl border border-orange-200/80 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group hover:-translate-y-1"
              >
                <div>
                  {/* Visual Banner */}
                  <div className="relative h-52 sm:h-56 overflow-hidden bg-stone-100">
                    <img
                      src={article.image}
                      alt={article.title[lang] || article.title.mr}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent"></div>
                    
                    {/* Floating Category Pill */}
                    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-[#E3000F] text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      {article.category[lang] || article.category.mr}
                    </div>

                    {/* Read Time Badge */}
                    <div className="absolute bottom-3 right-4 bg-stone-900/80 backdrop-blur-md text-amber-300 text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Clock size={11} />
                      <span>{article.readTime}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-3">
                    <h3 className="text-lg md:text-xl font-serif font-bold text-stone-900 leading-snug group-hover:text-[#E3000F] transition-colors line-clamp-2">
                      <Link to={`/v2/articles/${article.slug}`}>
                        {article.title[lang] || article.title.mr}
                      </Link>
                    </h3>

                    <p className="text-stone-600 font-light text-xs md:text-sm leading-relaxed line-clamp-3">
                      {article.excerpt[lang] || article.excerpt.mr}
                    </p>
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="px-6 pb-6 pt-3 border-t border-orange-100/80 flex items-center justify-between">
                  <Link
                    to={`/v2/articles/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#E3000F] hover:text-red-700 transition-colors group/link cursor-pointer"
                  >
                    <span>{lang === 'mr' ? 'संपूर्ण लेख वाचा' : lang === 'hi' ? 'पूरा लेख पढ़ें' : 'Read Full Article'}</span>
                    <ChevronRight size={15} className="group-hover/link:translate-x-1 transition-transform" />
                  </Link>

                  <span className="text-[11px] text-stone-400 font-medium">
                    {article.date}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Callout Button */}
          <div className="mt-12 text-center">
            <Link
              to="/v2/articles"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#E3000F] hover:bg-red-700 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/20 hover:shadow-xl transition-all cursor-pointer"
            >
              <BookOpen size={16} />
              <span>{lang === 'mr' ? 'सर्व लेख व आध्यात्मिक विचार पहा' : lang === 'hi' ? 'सभी लेख एवं आध्यात्मिक विचार देखें' : 'Explore All Articles & Reflections'}</span>
              <ChevronRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. FOOTER                                                             */}
      {/* ===================================================================== */}
      <FooterV2 />
    </div>
  );
};

export default HomePageV2;
