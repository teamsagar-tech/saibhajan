import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Image as ImageIcon, 
  Music, 
  Heart, 
  BookOpen, 
  Activity, 
  Leaf, 
  Users, 
  MapPin, 
  Utensils, 
  Layers, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Maximize2
} from 'lucide-react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import DevotionalAudioSanctuary from '../components/DevotionalAudioSanctuary';

const DEFAULT_GALLERY_IMAGES = [
  // 1. धार्मिक उपक्रम
  {
    id: 'dharmik-1',
    imageUrl: '/gallery/dharmik-1.jpg',
    title: 'श्री साई पालखी दर्शन व महाआरती',
    groupName: 'धार्मिक उपक्रम (Religious)',
    order: 1
  },
  {
    id: 'dharmik-2',
    imageUrl: '/gallery/dharmik-2.jpg',
    title: 'श्री साई सच्चरित्र अखंड पारायण सोहळा',
    groupName: 'धार्मिक उपक्रम (Religious)',
    order: 2
  },

  // 2. शैक्षणिक उपक्रम
  {
    id: 'shaikshanik-1',
    imageUrl: '/gallery/shaikshanik-1.jpg',
    title: 'विद्यार्थी दत्तक योजना - मोफत शालेय साहित्य व गणवेश वाटप',
    groupName: 'शैक्षणिक उपक्रम (Educational)',
    order: 3
  },
  {
    id: 'shaikshanik-2',
    imageUrl: '/gallery/shaikshanik-2.jpg',
    title: 'अभ्यास केंद्र व गुणवंत विद्यार्थी सत्कार सोहळा',
    groupName: 'शैक्षणिक उपक्रम (Educational)',
    order: 4
  },

  // 3. आरोग्य सेवा
  {
    id: 'aarogya-1',
    imageUrl: '/gallery/aarogya-1.jpg',
    title: 'भव्य रक्तदान शिबिर - जीवनदान सेवा',
    groupName: 'आरोग्य सेवा (Healthcare)',
    order: 5
  },
  {
    id: 'aarogya-2',
    imageUrl: '/gallery/aarogya-2.jpg',
    title: 'आदिवासी पाड्यांमध्ये मोफत आरोग्य तपासणी व औषधोपचार शिबिर',
    groupName: 'आरोग्य सेवा (Healthcare)',
    order: 6
  },

  // 4. पर्यावरण संवर्धन
  {
    id: 'paryavaran-1',
    imageUrl: '/gallery/paryavaran-1.jpg',
    title: "'झाडे लावा झाडे जगवा' - भव्य वृक्षारोपण मोहीम",
    groupName: 'पर्यावरण संवर्धन (Environment)',
    order: 7
  },
  {
    id: 'paryavaran-2',
    imageUrl: '/gallery/paryavaran-2.jpg',
    title: 'स्वच्छ भारत अभियान - पदयात्रा मार्गावर स्वच्छता मोहीम',
    groupName: 'पर्यावरण संवर्धन (Environment)',
    order: 8
  },

  // 5. सामाजिक सेवा
  {
    id: 'samajik-1',
    imageUrl: '/gallery/samajik-1.jpg',
    title: 'धान्य व किराणा शिधा वाटप सेवा',
    groupName: 'सामाजिक सेवा (Social Welfare)',
    order: 9
  },
  {
    id: 'samajik-2',
    imageUrl: '/gallery/samajik-2.jpg',
    title: 'अन्नछत्र व गरजू कुटुंब सहाय्य उपक्रम',
    groupName: 'सामाजिक सेवा (Social Welfare)',
    order: 10
  },

  // 6. सांस्कृतिक उपक्रम
  {
    id: 'sanskrutik-1',
    imageUrl: '/gallery/sanskrutik-1.jpg',
    title: 'अखंड हरिनाम सप्ताह व भक्तिमय भजन संध्या',
    groupName: 'सांस्कृतिक उपक्रम (Cultural)',
    order: 11
  },
  {
    id: 'sanskrutik-2',
    imageUrl: '/gallery/sanskrutik-2.jpg',
    title: 'पारंपारिक लेझीम व ढोल-ताशा पथक सांस्कृतिक सोहळा',
    groupName: 'सांस्कृतिक उपक्रम (Cultural)',
    order: 12
  },

  // 7. वार्षिक शिर्डी पदयात्रा
  {
    id: 'padyatra-1',
    imageUrl: '/gallery/padyatra-1.jpg',
    title: 'भांडुप ते शिर्डी भव्य पालखी पदयात्रा प्रस्थान सोहळा (२३ ते ३१ डिसेंबर)',
    groupName: 'वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)',
    order: 13
  },
  {
    id: 'padyatra-2',
    imageUrl: '/gallery/padyatra-2.jpg',
    title: 'हजारो साईभक्तांचा भक्तीमय पायी प्रवास (अखंड वारी)',
    groupName: 'वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)',
    order: 14
  },

  // 8. भव्य साई भंडारा
  {
    id: 'bhandara-1',
    imageUrl: '/gallery/bhandara-1.jpg',
    title: 'भव्य साई भंडारा - महाप्रसाद तयारी सोहळा',
    groupName: 'भव्य साई भंडारा (Grand Sai Bhandara)',
    order: 15
  },
  {
    id: 'bhandara-2',
    imageUrl: '/gallery/bhandara-2.jpg',
    title: 'दीड लाखाहून अधिक भाविकांना महाप्रसाद वाटप व सहभोजन',
    groupName: 'भव्य साई भंडारा (Grand Sai Bhandara)',
    order: 16
  }
];

const CATEGORY_TABS = [
  { id: 'all', labelMr: 'सर्व उपक्रम', labelEn: 'All Galleries', icon: Layers },
  { id: 'धार्मिक', match: ['धार्मिक', 'religious'], labelMr: 'धार्मिक', labelEn: 'Religious', icon: Heart, badgeColor: 'bg-orange-100 text-orange-700' },
  { id: 'शैक्षणिक', match: ['शैक्षणिक', 'educational', 'education'], labelMr: 'शैक्षणिक', labelEn: 'Educational', icon: BookOpen, badgeColor: 'bg-blue-100 text-blue-700' },
  { id: 'आरोग्य', match: ['आरोग्य', 'healthcare', 'health'], labelMr: 'आरोग्य', labelEn: 'Healthcare', icon: Activity, badgeColor: 'bg-green-100 text-green-700' },
  { id: 'पर्यावरण', match: ['पर्यावरण', 'environment'], labelMr: 'पर्यावरण', labelEn: 'Environment', icon: Leaf, badgeColor: 'bg-emerald-100 text-emerald-700' },
  { id: 'सामाजिक', match: ['सामाजिक', 'social'], labelMr: 'सामाजिक', labelEn: 'Social', icon: Users, badgeColor: 'bg-purple-100 text-purple-700' },
  { id: 'सांस्कृतिक', match: ['सांस्कृतिक', 'cultural'], labelMr: 'सांस्कृतिक', labelEn: 'Cultural', icon: Music, badgeColor: 'bg-pink-100 text-pink-700' },
  { id: 'पदयात्रा', match: ['पदयात्रा', 'padyatra'], labelMr: 'शिर्डी पदयात्रा', labelEn: 'Padyatra', icon: MapPin, badgeColor: 'bg-amber-100 text-amber-700' },
  { id: 'अन्नदान', match: ['अन्नदान', 'annadaan', 'annadan', 'भंडारा', 'bhandara'], labelMr: 'अन्नदान व साई भंडारा', labelEn: 'Annadaan & Sai Bhandara', icon: Utensils, badgeColor: 'bg-amber-100 text-amber-700' },
];

export default function GalleryPageV2() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromQuery = searchParams.get('tab') === 'audio' ? 'audio' : 'images';
  const [activeTab, setActiveTab] = useState(tabFromQuery);

  const groupQuery = searchParams.get('group') || 'all';
  const [selectedGroup, setSelectedGroup] = useState(groupQuery);
  const [images, setImages] = useState(DEFAULT_GALLERY_IMAGES);
  const [loading, setLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useSEO({
    title: activeTab === 'audio' 
      ? 'भजन व ऑडिओ संग्रह | श्री साईभजन सांस्कृतिक मंडळ'
      : 'गॅलरी - छायाचित्रे व उपक्रम | श्री साईभजन सांस्कृतिक मंडळ',
    description: 'श्री साईभजन सांस्कृतिक मंडळ, भांडुप यांच्या धार्मिक, शैक्षणिक, आरोग्य, पर्यावरण, सामाजिक आणि पदयात्रा उपक्रमांची अधिकृत छायाचित्र गॅलरी.'
  });

  useEffect(() => {
    document.title = activeTab === 'audio' 
      ? "Devotional Audio - Shri Sai Bhajan" 
      : "Gallery - Shri Sai Bhajan Sanskrutik Mandal";
  }, [activeTab]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'audio') {
      setActiveTab('audio');
    } else if (tab === 'images') {
      setActiveTab('images');
    }
  }, [searchParams]);

  useEffect(() => {
    const g = searchParams.get('group');
    if (g) {
      setSelectedGroup(g);
    } else {
      setSelectedGroup('all');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('tab', newTab);
    setSearchParams(newParams);
  };

  const handleCategorySelect = (catId) => {
    setSelectedGroup(catId);
    const newParams = new URLSearchParams(searchParams);
    if (catId === 'all') {
      newParams.delete('group');
    } else {
      newParams.set('group', catId);
    }
    setSearchParams(newParams);
  };

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/website/gallery');
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setImages(data.data);
      } else {
        setImages(DEFAULT_GALLERY_IMAGES);
      }
    } catch (err) {
      console.warn('Using default gallery images:', err);
      setImages(DEFAULT_GALLERY_IMAGES);
    } finally {
      setLoading(false);
    }
  };

  // Filter images by selected category
  const filteredImages = images.filter((img) => {
    if (selectedGroup === 'all') return true;
    const cat = CATEGORY_TABS.find(c => c.id === selectedGroup);
    const groupLower = (img.groupName || '').toLowerCase();
    if (cat && cat.match) {
      return cat.match.some(m => groupLower.includes(m.toLowerCase()));
    }
    return groupLower.includes(selectedGroup.toLowerCase());
  });

  // Group images by groupName
  const groupedImages = filteredImages.reduce((acc, img) => {
    const group = img.groupName || 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(img);
    return acc;
  }, {});

  // Lightbox navigation
  const openLightbox = (img) => {
    const idx = filteredImages.findIndex(item => item.id === img.id || item.imageUrl === img.imageUrl);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const closeLightbox = () => setLightboxIndex(null);

  const prevImage = (e) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev > 0 ? prev - 1 : filteredImages.length - 1));
    }
  };

  const nextImage = (e) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev < filteredImages.length - 1 ? prev + 1 : 0));
    }
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevImage(e);
      if (e.key === 'ArrowRight') nextImage(e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredImages]);

  // Find icon for groupName
  const getGroupIcon = (groupName) => {
    const lower = groupName.toLowerCase();
    if (lower.includes('धार्मिक') || lower.includes('religious')) return Heart;
    if (lower.includes('शैक्षणिक') || lower.includes('education')) return BookOpen;
    if (lower.includes('आरोग्य') || lower.includes('health')) return Activity;
    if (lower.includes('पर्यावरण') || lower.includes('environment')) return Leaf;
    if (lower.includes('सामाजिक') || lower.includes('social')) return Users;
    if (lower.includes('सांस्कृतिक') || lower.includes('cultural')) return Music;
    if (lower.includes('पदयात्रा') || lower.includes('padyatra')) return MapPin;
    if (lower.includes('भंडारा') || lower.includes('bhandara')) return Utensils;
    return ImageIcon;
  };

  const currentLightboxImg = lightboxIndex !== null ? filteredImages[lightboxIndex] : null;

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col font-sans text-stone-800">
      <NavbarV2 />

      <main className="flex-grow pt-10 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="inline-block px-4 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold tracking-wide uppercase mb-3">
            {isEn ? "Devotional & Social Seva Glimpses" : "भक्ती, सेवा व संस्कार दर्शन"}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-stone-900 tracking-tight font-serif">
            {activeTab === 'audio' ? 'भजन व ऑडिओ संग्रह' : 'अधिकृत छायाचित्र गॅलरी'}
          </h1>
          <div className="w-24 h-1.5 bg-orange-600 mx-auto mt-4 rounded-full"></div>
          <p className="mt-4 text-sm sm:text-base md:text-lg text-stone-600 max-w-3xl mx-auto leading-relaxed">
            {activeTab === 'audio' 
              ? 'सच्चिदानंद श्री सदगुरु साईनाथ महाराजांची आरती, अकरा वचने आणि प्रासादिक भजनांचा भक्तिमय संग्रह.'
              : 'श्री साईभजन सांस्कृतिक मंडळ, भांडुप यांच्या सर्व धार्मिक, शैक्षणिक, आरोग्य, पर्यावरण, सामाजिक आणि पदयात्रा उपक्रमांची अधिकृत छायाचित्रे.'
            }
          </p>

          {/* Tab Switcher: Images vs Audio */}
          <div className="inline-flex items-center gap-2 p-1.5 bg-stone-200/80 rounded-2xl mt-6 shadow-inner">
            <button
              onClick={() => handleTabChange('images')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'images'
                  ? 'bg-white text-red-600 shadow-md scale-102'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ImageIcon size={16} />
              <span>{t('nav.images', 'Images')} (छायाचित्रे)</span>
            </button>

            <button
              onClick={() => handleTabChange('audio')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'audio'
                  ? 'bg-amber-500 text-stone-950 shadow-md scale-102'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Music size={16} />
              <span>{t('nav.audio', 'Audio')} (भजन व ऑडिओ)</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Images */}
        {activeTab === 'images' && (
          <div className="space-y-8 mt-4 animate-in fade-in duration-500">
            {/* Category Filter Pills */}
            <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex items-center gap-2 min-w-max justify-start md:justify-center">
                {CATEGORY_TABS.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = selectedGroup === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer shadow-xs ${
                        isSelected
                          ? 'bg-red-700 text-white shadow-md scale-105'
                          : 'bg-white text-stone-700 hover:bg-orange-50 hover:text-orange-800 border border-stone-200/70'
                      }`}
                    >
                      <Icon size={14} className={isSelected ? 'text-white' : 'text-orange-600'} />
                      <span>{isEn ? cat.labelEn : cat.labelMr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Display */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="bg-stone-200 animate-pulse rounded-2xl aspect-4/3"></div>
                ))}
              </div>
            ) : Object.keys(groupedImages).length > 0 ? (
              <div className="space-y-12">
                {Object.keys(groupedImages).map((groupName) => {
                  const Icon = getGroupIcon(groupName);
                  const groupList = groupedImages[groupName];
                  return (
                    <section key={groupName} className="space-y-5 bg-white/70 backdrop-blur-xs p-6 md:p-8 rounded-3xl border border-stone-200/80 shadow-xs">
                      {/* Section Title with Icon & Badge */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                            <Icon size={20} />
                          </div>
                          <div>
                            <h2 className="text-xl sm:text-2xl font-serif text-stone-900 font-bold">
                              {groupName}
                            </h2>
                          </div>
                        </div>
                        <span className="text-xs font-medium px-3 py-1 bg-stone-100 text-stone-600 rounded-full border border-stone-200">
                          {groupList.length} {isEn ? (groupList.length === 1 ? 'Photo' : 'Photos') : 'छायाचित्रे'}
                        </span>
                      </div>

                      {/* Image Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-5 md:gap-6">
                        {groupList.map((img, index) => (
                          <div 
                            key={img.id || `${groupName}-${index}`} 
                            onClick={() => openLightbox(img)}
                            className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 aspect-16/10 bg-stone-100 cursor-pointer border border-stone-200/60"
                            style={{ animationDelay: `${index * 80}ms` }}
                          >
                            <img 
                              src={img.imageUrl} 
                              alt={img.title || groupName} 
                              className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                              loading="lazy"
                            />
                            
                            {/* Overlay gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                            {/* Enlarge Icon on hover */}
                            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Maximize2 size={14} />
                            </div>

                            {/* Caption info */}
                            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col justify-end">
                              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider mb-1">
                                {groupName}
                              </span>
                              <h3 className="text-white font-medium text-sm sm:text-base leading-snug drop-shadow-xs">
                                {img.title || groupName}
                              </h3>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-stone-100 mt-6">
                <div className="text-stone-400 mb-4">
                  <ImageIcon size={48} className="mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-stone-900">कोणतीही छायाचित्रे उपलब्ध नाहीत</h3>
                <p className="mt-1 text-stone-500">कृपया इतर विभाग निवडून पहा किंवा थोड्या वेळाने पुन्हा तपासा.</p>
                <button
                  onClick={() => handleCategorySelect('all')}
                  className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 transition-colors"
                >
                  सर्व छायाचित्रे पहा
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Audio */}
        {activeTab === 'audio' && (
          <div className="mt-6 animate-in fade-in duration-300">
            <DevotionalAudioSanctuary id="gallery-audio" />
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {currentLightboxImg && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors z-60"
            aria-label="Close"
          >
            <X size={24} />
          </button>

          {/* Prev button */}
          <button
            onClick={prevImage}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors z-60"
            aria-label="Previous"
          >
            <ChevronLeft size={28} />
          </button>

          {/* Next button */}
          <button
            onClick={nextImage}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors z-60"
            aria-label="Next"
          >
            <ChevronRight size={28} />
          </button>

          {/* Image & Caption Container */}
          <div 
            className="max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black/40 max-h-[78vh] flex items-center justify-center">
              <img
                src={currentLightboxImg.imageUrl}
                alt={currentLightboxImg.title || 'Preview'}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl"
              />
            </div>
            
            <div className="mt-4 text-center px-4 max-w-2xl">
              <span className="inline-block px-3 py-0.5 rounded-full bg-orange-600/80 text-white text-xs font-medium mb-1">
                {currentLightboxImg.groupName}
              </span>
              <h4 className="text-white text-base sm:text-lg font-serif">
                {currentLightboxImg.title}
              </h4>
              <p className="text-xs text-stone-400 mt-1">
                {lightboxIndex + 1} / {filteredImages.length}
              </p>
            </div>
          </div>
        </div>
      )}

      <FooterV2 />
    </div>
  );
}