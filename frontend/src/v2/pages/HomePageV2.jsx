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
  Clock,
  ExternalLink,
  Film,
  Disc,
  SkipBack,
  SkipForward,
  Radio,
  Quote
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
    <div className="relative w-full h-[55vh] md:h-[80vh] overflow-hidden bg-stone-900 border-b-4 border-amber-600/40 shadow-2xl z-10">
      {images.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentIndex ? 'opacity-100' : 'opacity-0'}`}
        >
          <img src={img} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/20 to-transparent"></div>
        </div>
      ))}
      
      {/* Auspicious Blessing Tag on Hero */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <div className="bg-stone-950/75 backdrop-blur-md border border-amber-400/40 text-amber-200 text-xs md:text-sm font-serif px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2">
          <span>॥ ॐ श्री साईनाथाय नमः ॥</span>
          <span>•</span>
          <span className="text-amber-300">श्रद्धा आणि सबुरी</span>
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-3 z-30">
        {images.map((_, idx) => (
          <button
            key={idx}
            className={`h-2.5 rounded-full transition-all cursor-pointer ${idx === currentIndex ? 'bg-amber-400 w-8' : 'bg-white/60 hover:bg-white w-2.5'}`}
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
    if (!obj) return '';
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
  const [currentTime, setCurrentTime] = useState("00:00");
  const [audioProgress, setAudioProgress] = useState(0);
  const audioRef = useRef(null);

  const activeTrack = audioTracksData[activeTrackIndex] || audioTracksData[0];

  const formatSec = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleTrackChange = (idx) => {
    setActiveTrackIndex(idx);
    setIsPlaying(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    }, 80);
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

  const handleNextTrack = () => {
    const nextIdx = (activeTrackIndex + 1) % audioTracksData.length;
    handleTrackChange(nextIdx);
  };

  const handlePrevTrack = () => {
    const prevIdx = (activeTrackIndex - 1 + audioTracksData.length) % audioTracksData.length;
    handleTrackChange(prevIdx);
  };

  const onTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setAudioProgress(p);
      setCurrentTime(formatSec(audioRef.current.currentTime));
    }
  };

  // Instagram Live API Data State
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
    <div className="font-sans min-h-screen bg-[#FAF7F0] flex flex-col selection:bg-amber-200 text-stone-800">
      <NavbarV2 />
      <ImageSlider />

      {/* ===================================================================== */}
      {/* 1. SACRED FOUNDATION & PURPOSE (Human Devotional Touch)                */}
      {/* ===================================================================== */}
      <section className="py-14 md:py-20 bg-[#FFFDF9] border-b border-amber-900/10 relative">
        <div className="container mx-auto px-6 max-w-5xl space-y-10">
          
          {/* Sacred Traditional Invocation */}
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-3 text-amber-700 font-serif text-sm tracking-widest">
              <span>❖</span>
              <span className="font-bold">॥ श्री सद्गुरू साईनाथ महाराज की जय ॥</span>
              <span>❖</span>
            </div>

            <h2 className="text-2xl md:text-4xl font-serif text-stone-900 leading-snug italic font-medium max-w-3xl mx-auto">
              "{getLocalized(missionStatement)}"
            </h2>
            <p className="text-xs uppercase tracking-widest text-amber-800 font-bold">
              {lang === 'mr' ? 'श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.) • ब्रीदवाक्य' : 'Shree Sai Bhajan Sanskrutik Mandal • Guiding Motto'}
            </p>
          </div>

          {/* Quick Devotee Actions */}
          <div className="flex flex-wrap justify-center gap-3.5 pt-1">
            <Link
              to="/v2/padyatra"
              className="px-6 py-2.5 rounded-full bg-[#9A1C1F] hover:bg-[#7D1618] text-white font-serif font-bold text-sm tracking-wide shadow-md transition-all cursor-pointer"
            >
              {lang === 'mr' ? 'पदयात्रा माहिती' : lang === 'hi' ? 'पदयात्रा जानकारी' : 'Padyatra Information'}
            </Link>
            <Link
              to="/register"
              className="px-6 py-2.5 rounded-full bg-[#241B15] hover:bg-[#150F0B] text-amber-200 font-serif font-bold text-sm tracking-wide shadow-md transition-all cursor-pointer"
            >
              {lang === 'mr' ? 'पदयात्रा नोंदणी' : lang === 'hi' ? 'पदयात्रा पंजीकरण' : 'Pilgrim Registration'}
            </Link>
            <Link
              to="/v2/donate"
              className="px-6 py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-serif font-bold text-sm tracking-wide shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Heart size={14} className="fill-red-700 text-red-700" />
              <span>{lang === 'mr' ? 'दान करा (Seva)' : lang === 'hi' ? 'दान करें' : 'Donate Us'}</span>
            </Link>
          </div>

          {/* Traditional Ornamental Divider */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <div className="w-20 md:w-32 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
            <span className="text-amber-600 text-sm">ॐ</span>
            <div className="w-20 md:w-32 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
          </div>

          {/* Human Narrative - Foundation Story */}
          <div className="bg-[#FAF6EE] p-6 md:p-8 rounded-2xl border border-amber-300/60 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
              <span className="w-2 h-2 rounded-full bg-[#9A1C1F]"></span>
              <span>{lang === 'mr' ? 'मंडळाचा सेवाप्रवास (१९९९ पासून)' : lang === 'hi' ? 'मंडल का सेवा प्रवास (१९९९ से)' : 'OUR SACRED JOURNEY (SINCE 1999)'}</span>
            </div>

            <div className="space-y-3 text-stone-700 font-light leading-relaxed text-base md:text-lg">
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
      {/* 2. SACRED MILESTONES & 28-YEAR TRADITION (Plaque Design)               */}
      {/* ===================================================================== */}
      <section className="py-14 md:py-20 relative overflow-hidden bg-[#F5EFE6] border-b border-amber-900/15">
        <div className="container mx-auto px-6 max-w-6xl space-y-12">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-serif font-bold uppercase tracking-widest text-[#9A1C1F]">
              ॥ श्रद्धा • भक्ती • सेवा ॥
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-stone-900 font-bold leading-tight">
              {lang === 'mr' ? 'श्रद्धा, भक्ती आणि सेवेचा अखंड वारसा' : lang === 'hi' ? 'श्रद्धा, भक्ति और सेवा की अविरत विरासत' : 'A Legacy of Faith, Devotion & Seva'}
            </h2>
            <p className="text-stone-600 text-sm font-light">
              {lang === 'mr' 
                ? 'श्रद्धा, सेवा आणि मानवतेच्या माध्यमातून हजारो भाविकांना एकत्र आणणाऱ्या प्रेरणादायी प्रवासाचे २८ वे वर्ष.' 
                : '28th year of an inspiring journey, uniting thousands of devotees in faith and compassion.'}
            </p>
          </div>

          {/* Plaque-Style Milestones Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            
            {/* Plaque 1 */}
            <div className="bg-[#FFFDF9] p-5 md:p-6 rounded-2xl border-2 border-amber-300/80 shadow-sm text-center space-y-1.5 relative group hover:border-[#9A1C1F] transition-all">
              <span className="text-2xl md:text-4xl font-serif font-bold text-[#9A1C1F] block">
                {lang === 'mr' ? '२८ वे वर्ष' : '28th Year'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                {lang === 'mr' ? 'अखंड परंपरा' : 'Tradition'}
              </span>
              <p className="text-[11px] text-stone-500 font-light">
                {lang === 'mr' ? '१९९९ पासून श्रद्धा व सेवेचा प्रवास' : 'Faith and Seva since 1999'}
              </p>
            </div>

            {/* Plaque 2 */}
            <div className="bg-[#FFFDF9] p-5 md:p-6 rounded-2xl border-2 border-amber-300/80 shadow-sm text-center space-y-1.5 relative group hover:border-[#9A1C1F] transition-all">
              <span className="text-2xl md:text-4xl font-serif font-bold text-amber-800 block">
                {lang === 'mr' ? '१,५००+' : '1,500+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                {lang === 'mr' ? 'साई पालखी पदयात्री' : 'Palkhi Pilgrims'}
              </span>
              <p className="text-[11px] text-stone-500 font-light">
                {lang === 'mr' ? 'शिर्डीच्या दिशेने एकत्र चालणारे भाविक' : 'Walking together to Shirdi'}
              </p>
            </div>

            {/* Plaque 3 */}
            <div className="bg-[#FFFDF9] p-5 md:p-6 rounded-2xl border-2 border-amber-300/80 shadow-sm text-center space-y-1.5 relative group hover:border-[#9A1C1F] transition-all">
              <span className="text-2xl md:text-4xl font-serif font-bold text-amber-900 block">
                {lang === 'mr' ? '१,५०,०००+' : '1,50,000+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                {lang === 'mr' ? 'साई भंडारा भाविक' : 'Bhandara Devotees'}
              </span>
              <p className="text-[11px] text-stone-500 font-light">
                {lang === 'mr' ? 'पालखी दर्शन व महाप्रसाद सोहळा' : 'Palkhi Darshan & Maha Prasad'}
              </p>
            </div>

            {/* Plaque 4 */}
            <div className="bg-[#FFFDF9] p-5 md:p-6 rounded-2xl border-2 border-amber-300/80 shadow-sm text-center space-y-1.5 relative group hover:border-[#9A1C1F] transition-all">
              <span className="text-2xl md:text-4xl font-serif font-bold text-[#9A1C1F] block">
                {lang === 'mr' ? '७ लाख+' : '7 Lakh+'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                {lang === 'mr' ? 'यूट्यूब प्रेक्षकसंख्या' : 'YouTube Views'}
              </span>
              <p className="text-[11px] text-stone-500 font-light">
                {lang === 'mr' ? 'आमच्या भक्तिमय साई भजनांचे श्रोते' : 'Devotional Sai Bhajan viewership'}
              </p>
            </div>
          </div>

          {/* Bhandup to Shirdi Padyatra Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#FFFDF9] p-6 md:p-10 rounded-3xl border border-amber-300/80 shadow-md">
            
            {/* Historic Photo */}
            <div className="lg:col-span-5 relative group">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-amber-400/50 aspect-[4/3] md:aspect-square flex items-center justify-center">
                <img 
                  src="/history_temple.png" 
                  alt="Shri Sai Bhajan History • Bhandup to Shirdi Padyatra" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-xs uppercase tracking-wider text-amber-300 font-bold">॥ भांडुप ते शिर्डी पदयात्रा ॥</p>
                  <p className="text-xs text-stone-200">२८ वर्षांची अखंड पदयात्रा परंपरा</p>
                </div>
              </div>
            </div>

            {/* Narrative */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-1">
                <span className="text-xs font-serif uppercase tracking-widest text-[#9A1C1F] font-bold block">
                  ॥ आमचा पवित्र इतिहास ॥
                </span>
                <h3 className="text-2xl md:text-4xl font-serif text-stone-900 font-bold leading-tight">
                  {lang === 'mr' ? 'भांडुप ते शिर्डी श्री साई पालखी पदयात्रा' : 'Bhandup to Shirdi Shri Sai Palkhi Padyatra'}
                </h3>
              </div>

              <div className="border-l-4 border-[#9A1C1F] bg-[#FAF5EB] pl-5 pr-4 py-3 rounded-r-xl">
                <p className="text-stone-800 font-serif italic text-base md:text-lg leading-relaxed">
                  “{lang === 'mr' 
                    ? 'श्री साईबाबांच्या कृपेने आणि भाई सुर्वे यांच्या दूरदृष्टीतून २५–३० भक्तांनी सुरू झालेला हा पवित्र प्रवास आज १,८०० हून अधिक पदयात्रींच्या श्रद्धेचा आणि निःस्वार्थ सेवेचा अखंड वारसा बनला आहे.'
                    : 'With Shree Saibaba’s blessings, what began with 25–30 devotees under the visionary leadership of Pradeep Damodar Surve (Bhai Surve) has grown into a sacred tradition uniting over 1,800 pilgrims in faith and selfless seva.'}”
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-3 py-1 bg-white border border-amber-300 text-stone-700 text-xs font-medium rounded-full">
                  ✓ भांडुप ते शिर्डी पदयात्रा
                </span>
                <span className="px-3 py-1 bg-white border border-amber-300 text-stone-700 text-xs font-medium rounded-full">
                  ✓ १,८००+ पदयात्री
                </span>
                <span className="px-3 py-1 bg-white border border-amber-300 text-stone-700 text-xs font-medium rounded-full">
                  ✓ २८ वर्षांची अखंड परंपरा
                </span>
              </div>

              <div className="pt-2">
                <Link
                  to="/v2/history"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9A1C1F] hover:bg-[#7D1618] text-white font-serif font-bold text-sm tracking-wide shadow-md transition-all group cursor-pointer"
                >
                  <span>{lang === 'mr' ? 'संपूर्ण इतिहास व कालक्रम पहा' : 'Explore Sacred Journey Timeline'}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3 & 4. COMBINED DEVOTIONAL SHRINE: LIVE DARSHAN & 18 AUDIO TRACKS     */}
      {/* ===================================================================== */}
      <section className="py-14 md:py-20 bg-[#1F1610] text-[#FDF8EE] relative overflow-hidden border-y-4 border-amber-600/40">
        
        {/* Hidden Audio Element */}
        <audio 
          ref={audioRef}
          src={activeTrack.src}
          onTimeUpdate={onTimeUpdate}
          onEnded={handleNextTrack}
        />

        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            
            {/* COLUMN 1: LIVE INSTAGRAM STORIES & REELS (@shreesaibhajan) */}
            <div className="bg-[#291C14] rounded-3xl p-6 md:p-8 border-2 border-amber-500/30 flex flex-col justify-between shadow-2xl relative">
              <div className="space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-amber-900/60">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                    <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
                    <span>{lang === 'mr' ? 'थेट दर्शन व रील्स' : 'Live Darshan & Reels'}</span>
                  </div>
                  <a 
                    href="https://instagram.com/shreesaibhajan" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-xs uppercase tracking-wider text-pink-400 hover:text-pink-300 font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <span>@shreesaibhajan</span>
                    <ExternalLink size={13} />
                  </a>
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-2xl md:text-3xl font-serif text-amber-100 font-bold leading-tight">
                    {lang === 'mr' ? 'श्री साई दर्शन, पदयात्रा व रील्स' : 'Live Stories & Devotional Reels'}
                  </h3>
                  <p className="text-amber-200/70 text-xs md:text-sm mt-1 font-light leading-relaxed">
                    {lang === 'mr' 
                      ? 'पालखी पदयात्रा, दैनंदिन दर्शन आणि भक्तीचे नयनरम्य क्षण थेट आमच्या अधिकृत इन्स्टाग्रामवरून अनुभवा.'
                      : 'Experience live Palkhi padyatra moments, daily temple Darshan, and sacred devotional reels directly from @shreesaibhajan.'}
                  </p>
                </div>

                {/* Dynamic Content: Live API vs Direct Live Instagram Launcher */}
                {instagramData.connected && instagramData.stories.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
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
                          className="relative aspect-[9/14] rounded-2xl overflow-hidden border border-pink-500/40 shadow-lg group block bg-black"
                        >
                          <img
                            src={story.media_url}
                            alt="Live Instagram Story"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white">
                            <span className="font-bold flex items-center gap-1">
                              <ExternalLink size={10} /> View on IG
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Official Instagram Live Hub (Devotional Warmth) */
                  <div className="bg-[#1C140E] rounded-2xl border border-amber-600/30 p-5 space-y-4">
                    <div className="flex items-center gap-4">
                      {/* Live Glowing Profile Avatar */}
                      <a
                        href="https://www.instagram.com/stories/shreesaibhajan/"
                        target="_blank"
                        rel="noreferrer"
                        className="relative block shrink-0 cursor-pointer"
                        title="Click to view live stories on Instagram"
                      >
                        <div className="p-0.5 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 animate-pulse shadow-lg">
                          <div className="p-0.5 bg-black rounded-full">
                            <img
                              src="/saibaba_color_portrait.jpg"
                              alt="Shree Saibhajan Instagram"
                              className="w-16 h-16 md:w-18 md:h-18 rounded-full object-cover"
                            />
                          </div>
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-[#9A1C1F] text-[9px] font-black text-white px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 border border-black">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                          LIVE
                        </div>
                      </a>

                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-amber-100 font-serif font-bold text-base md:text-lg">॥ श्री साईभजन ॥</h4>
                          <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center font-bold">✓</span>
                        </div>
                        <p className="text-xs font-semibold text-pink-400">@shreesaibhajan</p>
                        <p className="text-[11px] text-amber-200/70 font-light">
                          {lang === 'mr' ? 'अधिकृत इन्स्टाग्राम खाते • भांडुप, मुंबई' : 'Official Instagram • Bhandup, Mumbai'}
                        </p>
                      </div>
                    </div>

                    {/* Direct Action Launchers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <a
                        href="https://www.instagram.com/stories/shreesaibhajan/"
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                      >
                        <Radio size={14} />
                        <span>{lang === 'mr' ? 'थेट लाईव्ह स्टोरीज' : 'Open Live Stories'}</span>
                        <ExternalLink size={12} />
                      </a>

                      <a
                        href="https://www.instagram.com/shreesaibhajan/reels/"
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#291C14] hover:bg-[#34241A] text-amber-200 font-bold text-xs uppercase tracking-wider border border-amber-600/40 transition-all cursor-pointer"
                      >
                        <Film size={14} className="text-pink-400" />
                        <span>{lang === 'mr' ? 'सर्व रील्स पहा' : 'Watch Reels'}</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>

                    <p className="text-[11px] text-amber-200/60 font-light leading-relaxed border-t border-amber-900/50 pt-3">
                      {lang === 'mr'
                        ? 'इन्स्टाग्राम स्टोरीज २४ तास सक्रिय असतात. दैनंदिन पालखी, भजन व दर्शन थेट इन्स्टाग्राम ॲपवरून पाहण्यासाठी वरील बटणावर क्लिक करा.'
                        : 'Stories update continuously and stay active for 24 hours. Tap above to view live stories and reels on Instagram.'}
                    </p>
                  </div>
                )}

              </div>

              {/* Bottom Direct IG Follow Link */}
              <div className="pt-4 border-t border-amber-900/60 mt-4">
                <a
                  href="https://instagram.com/shreesaibhajan"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-amber-600 via-pink-600 to-purple-600 hover:opacity-95 text-white text-center text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <span>{lang === 'mr' ? 'इन्स्टाग्रामवर अधिकृत पेज फॉलो करा (@shreesaibhajan)' : 'Follow Official Instagram (@shreesaibhajan)'}</span>
                  <ChevronRight size={14} />
                </a>
              </div>
            </div>

            {/* COLUMN 2: 18-TRACK AUTHENTIC SAI BHAJAN & AARTI SANCTUARY */}
            <div className="bg-[#291C14] rounded-3xl p-6 md:p-8 border-2 border-amber-500/30 flex flex-col justify-between shadow-2xl relative">
              <div className="space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-amber-900/60">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                    <Music size={14} className="text-amber-400" />
                    <span>{lang === 'mr' ? '१८ प्रासादिक आरत्या व भजने' : '18 Sacred Aartis & Bhajans'}</span>
                  </div>
                  <Link 
                    to="/v2/gallery?tab=audio" 
                    className="text-xs uppercase tracking-wider text-amber-300 hover:text-amber-200 font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <span>{lang === 'mr' ? 'सर्व १८ ट्रॅक' : 'All 18 Tracks'}</span>
                    <ChevronRight size={13} />
                  </Link>
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-2xl md:text-3xl font-serif text-amber-100 font-bold leading-tight">
                    {lang === 'mr' ? 'साईबाबांची आरती व भजन' : 'Sai Baba Aarti & Bhajan'}
                  </h3>
                  <p className="text-amber-200/70 text-xs md:text-sm mt-1 font-light">
                    {lang === 'mr' ? 'श्री साईबाबांचे ११ वचने, काकड आरती, धूप आरती व प्रासादिक भजने.' : 'Divine 11 Promises, Kakad Aarti, Dhoop Aarti and devotional Mandal bhajans.'}
                  </p>
                </div>

                {/* Now Playing Cassette Interface */}
                <div className="p-4 md:p-5 rounded-2xl bg-[#1C140E] border border-amber-500/30 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 block">
                        {isPlaying ? 'सुरू असलेला ट्रॅक' : 'निवडलेला ट्रॅक'} • {activeTrackIndex + 1}/{audioTracksData.length}
                      </span>
                      <p className="text-sm md:text-base font-serif font-bold text-amber-100 truncate">
                        {lang === 'mr' ? activeTrack.titleMr : activeTrack.titleEn}
                      </p>
                      <p className="text-[11px] text-amber-200/60 truncate">
                        {activeTrack.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handlePrevTrack}
                        className="w-8 h-8 rounded-full bg-stone-900 text-amber-300 hover:text-white flex items-center justify-center cursor-pointer transition"
                        title="मागील"
                      >
                        <SkipBack size={15} />
                      </button>

                      <button
                        onClick={togglePlay}
                        className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-stone-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? (
                          <Pause size={20} className="fill-current text-stone-950" />
                        ) : (
                          <Play size={20} className="fill-current text-stone-950 ml-0.5" />
                        )}
                      </button>

                      <button
                        onClick={handleNextTrack}
                        className="w-8 h-8 rounded-full bg-stone-900 text-amber-300 hover:text-white flex items-center justify-center cursor-pointer transition"
                        title="पुढील"
                      >
                        <SkipForward size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Seek Bar */}
                  <div className="space-y-1">
                    <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-amber-600/30">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-150"
                        style={{ width: `${audioProgress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-amber-300/70">
                      <span>{currentTime}</span>
                      <span>{activeTrack.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Quick 5 Tracks Preview */}
                <div className="space-y-1.5">
                  {audioTracksData.slice(0, 5).map((track, idx) => {
                    const isCurrent = activeTrackIndex === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleTrackChange(idx)}
                        className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                          isCurrent
                            ? 'bg-amber-500/20 border-amber-400 text-amber-100 shadow-sm'
                            : 'bg-[#1C140E]/60 hover:bg-[#201710] border-amber-900/40 text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            isCurrent
                              ? 'bg-amber-400 text-stone-950'
                              : 'bg-stone-900 text-amber-400/80'
                          }`}>
                            {isCurrent && isPlaying ? <Disc size={12} className="animate-spin" /> : idx + 1}
                          </span>
                          <span className="text-xs md:text-sm font-medium truncate group-hover:text-amber-200">
                            {lang === 'mr' ? track.titleMr : track.titleEn}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono text-amber-300/70 shrink-0 ml-2">
                          {track.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* View All Tracks Link */}
              <div className="pt-4 border-t border-amber-900/60 mt-4">
                <Link
                  to="/v2/gallery?tab=audio"
                  className="w-full py-2.5 rounded-full border border-amber-600/40 hover:bg-amber-500/10 text-amber-200 text-center text-xs uppercase tracking-widest font-bold transition-all block cursor-pointer"
                >
                  {lang === 'mr' ? 'संपूर्ण १८ आरत्या व ऑडिओ संग्रह पहा' : 'Explore All 18 Audio Tracks'} →
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. DEVOTIONAL EDITORIAL SHOWCASE (Multiple Articles With Human Touch) */}
      {/* ===================================================================== */}
      <section className="py-14 md:py-20 bg-[#FAF7F0] relative overflow-hidden border-b border-amber-900/15">
        <div className="container mx-auto px-6 max-w-7xl space-y-12">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-amber-300/80 pb-6">
            <div className="space-y-1">
              <span className="text-xs font-serif uppercase tracking-widest text-[#9A1C1F] font-bold block">
                ॥ विशेष लेख व संस्मरण ॥
              </span>
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900 font-bold leading-tight">
                {lang === 'mr' ? 'साई विचार, भक्ती व संस्मरण' : 'Sai Devotion, Wisdom & Service'}
              </h2>
              <p className="text-stone-600 text-sm font-light max-w-2xl">
                {lang === 'mr' 
                  ? 'सद्गुरू साईबाबांची शिकवण, पदयात्रेचे अलौकिक अनुभव आणि निःस्वार्थ सेवेचे पैलू मांडणारे विशेष संस्मरण.'
                  : 'Sacred teachings of Sadguru Sainath Maharaj, inspiring chronicles of our annual Palkhi Padyatra, and stories of selfless seva.'}
              </p>
            </div>

            <Link
              to="/v2/articles"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-amber-50 border border-amber-300 text-stone-800 hover:text-[#9A1C1F] font-bold text-xs md:text-sm tracking-wide shadow-xs transition-all self-start md:self-auto cursor-pointer"
            >
              <span>{lang === 'mr' ? 'सर्व लेख पहा' : 'View All Articles'}</span>
              <ChevronRight size={15} />
            </Link>
          </div>

          {/* Multiple Articles Layout (Featured Lead + Companion Stories) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* FEATURED STORY 1 (Lead Editorial Plaque) */}
            <div className="lg:col-span-7 bg-[#FFFDF9] rounded-3xl border-2 border-amber-300/80 p-6 md:p-8 shadow-md flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Category & Date */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-serif uppercase font-bold tracking-wider text-[#9A1C1F] bg-amber-50 border border-amber-300 px-3 py-1 rounded-full">
                    ★ {articlesData[0].category[lang] || articlesData[0].category.mr}
                  </span>
                  <span className="text-xs text-stone-500 font-mono flex items-center gap-1">
                    <Clock size={12} /> {articlesData[0].readTime}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 leading-snug hover:text-[#9A1C1F] transition-colors">
                  <Link to={`/v2/articles/${articlesData[0].slug}`}>
                    {articlesData[0].title[lang] || articlesData[0].title.mr}
                  </Link>
                </h3>

                {/* Excerpt */}
                <p className="text-stone-700 text-sm md:text-base leading-relaxed font-light">
                  {articlesData[0].excerpt[lang] || articlesData[0].excerpt.mr}
                </p>

                {/* Sacred Pillars Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <div className="bg-[#FAF5EB] p-2.5 rounded-xl border border-amber-200/70 text-xs font-serif text-stone-800 flex items-center gap-2">
                    <span className="text-[#9A1C1F]">❖</span>
                    <span>{lang === 'mr' ? 'श्रद्धा आणि सबुरीचा अमर संदेश' : 'Message of Faith & Patience'}</span>
                  </div>
                  <div className="bg-[#FAF5EB] p-2.5 rounded-xl border border-amber-200/70 text-xs font-serif text-stone-800 flex items-center gap-2">
                    <span className="text-[#9A1C1F]">❖</span>
                    <span>{lang === 'mr' ? '“सबका मालिक एक” — एकतेचा मंत्र' : '“Sabka Malik Ek” — Universal Unity'}</span>
                  </div>
                  <div className="bg-[#FAF5EB] p-2.5 rounded-xl border border-amber-200/70 text-xs font-serif text-stone-800 flex items-center gap-2">
                    <span className="text-[#9A1C1F]">❖</span>
                    <span>{lang === 'mr' ? 'निःस्वार्थ सेवा हीच खरी भक्ती' : 'Selfless Seva as Devotion'}</span>
                  </div>
                  <div className="bg-[#FAF5EB] p-2.5 rounded-xl border border-amber-200/70 text-xs font-serif text-stone-800 flex items-center gap-2">
                    <span className="text-[#9A1C1F]">❖</span>
                    <span>{lang === 'mr' ? 'साईचरणी संपूर्ण आत्मसमर्पण' : 'Complete Surrender at Sai\'s Feet'}</span>
                  </div>
                </div>
              </div>

              {/* Lead Article Actions */}
              <div className="pt-4 border-t border-amber-200 flex items-center justify-between">
                <Link
                  to={`/v2/articles/${articlesData[0].slug}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#9A1C1F] hover:bg-[#7D1618] text-white font-serif font-bold text-xs md:text-sm tracking-wide shadow-sm transition-all cursor-pointer"
                >
                  <span>{lang === 'mr' ? 'संपूर्ण लेख वाचा' : 'Read Full Article'}</span>
                  <ChevronRight size={14} />
                </Link>

                <span className="text-xs text-stone-500 font-serif">
                  {articlesData[0].date}
                </span>
              </div>
            </div>

            {/* COMPANION STORIES (Articles 2 & 3) */}
            <div className="lg:col-span-5 flex flex-col gap-6 justify-between">
              
              {/* Article 2: A Day in Our Palkhi Padyatra */}
              {articlesData[1] && (
                <div className="bg-[#FFFDF9] rounded-3xl border-2 border-amber-300/80 p-5 md:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-serif uppercase font-bold text-amber-800">
                        {articlesData[1].category[lang] || articlesData[1].category.mr}
                      </span>
                      <span className="text-stone-500 font-mono text-[11px]">
                        {articlesData[1].readTime}
                      </span>
                    </div>

                    <h4 className="text-lg md:text-xl font-serif font-bold text-stone-900 leading-snug hover:text-[#9A1C1F] transition-colors">
                      <Link to={`/v2/articles/${articlesData[1].slug}`}>
                        {articlesData[1].title[lang] || articlesData[1].title.mr}
                      </Link>
                    </h4>

                    <p className="text-stone-600 text-xs md:text-sm line-clamp-2 font-light">
                      {articlesData[1].excerpt[lang] || articlesData[1].excerpt.mr}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-amber-100 flex items-center justify-between">
                    <Link
                      to={`/v2/articles/${articlesData[1].slug}`}
                      className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[#9A1C1F] hover:underline"
                    >
                      <span>{lang === 'mr' ? 'वाचा' : 'Read Article'}</span>
                      <ChevronRight size={13} />
                    </Link>
                    <span className="text-[11px] text-stone-400 font-serif">
                      {articlesData[1].date}
                    </span>
                  </div>
                </div>
              )}

              {/* Article 3: Grand Sai Bhandara */}
              {articlesData[2] && (
                <div className="bg-[#FFFDF9] rounded-3xl border-2 border-amber-300/80 p-5 md:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-serif uppercase font-bold text-amber-800">
                        {articlesData[2].category[lang] || articlesData[2].category.mr}
                      </span>
                      <span className="text-stone-500 font-mono text-[11px]">
                        {articlesData[2].readTime}
                      </span>
                    </div>

                    <h4 className="text-lg md:text-xl font-serif font-bold text-stone-900 leading-snug hover:text-[#9A1C1F] transition-colors">
                      <Link to={`/v2/articles/${articlesData[2].slug}`}>
                        {articlesData[2].title[lang] || articlesData[2].title.mr}
                      </Link>
                    </h4>

                    <p className="text-stone-600 text-xs md:text-sm line-clamp-2 font-light">
                      {articlesData[2].excerpt[lang] || articlesData[2].excerpt.mr}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-amber-100 flex items-center justify-between">
                    <Link
                      to={`/v2/articles/${articlesData[2].slug}`}
                      className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[#9A1C1F] hover:underline"
                    >
                      <span>{lang === 'mr' ? 'वाचा' : 'Read Article'}</span>
                      <ChevronRight size={13} />
                    </Link>
                    <span className="text-[11px] text-stone-400 font-serif">
                      {articlesData[2].date}
                    </span>
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* Bottom Explore Button */}
          <div className="text-center pt-2">
            <Link
              to="/v2/articles"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#9A1C1F] hover:bg-[#7D1618] text-white font-serif font-bold text-sm tracking-wide shadow-md transition-all cursor-pointer"
            >
              <BookOpen size={16} />
              <span>{lang === 'mr' ? 'सर्व लेख व आध्यात्मिक विचार पहा' : 'Explore All Articles & Reflections'}</span>
              <ChevronRight size={15} />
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
