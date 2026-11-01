import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Image as ImageIcon, Music } from 'lucide-react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import DevotionalAudioSanctuary from '../components/DevotionalAudioSanctuary';

export default function GalleryPageV2() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromQuery = searchParams.get('tab') === 'audio' ? 'audio' : 'images';
  const [activeTab, setActiveTab] = useState(tabFromQuery);

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = activeTab === 'audio' 
      ? "Devotional Audio - Shri Sai Bhajan" 
      : "Gallery - Padyatra 2026";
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
    fetchGallery();
  }, []);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/website/gallery');
      const data = await res.json();
      if (data.success) {
        setImages(data.data);
      }
    } catch (err) {
      console.error('Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  // Group images by groupName
  const groupedImages = images.reduce((acc, img) => {
    const group = img.groupName || 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(img);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col font-sans text-stone-800">
      <NavbarV2 />

      <main className="flex-grow pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-4xl md:text-5xl font-extrabold text-stone-900 tracking-tight font-serif">
            {activeTab === 'audio' ? 'भजन व ऑडिओ संग्रह' : 'Photo Gallery'}
          </h1>
          <div className="w-24 h-1.5 bg-orange-600 mx-auto mt-4 rounded-full"></div>
          <p className="mt-4 text-base md:text-lg text-stone-600 max-w-2xl mx-auto">
            {activeTab === 'audio' 
              ? 'साईबाबांची आरती, अकरा वचने आणि प्रासादिक भजनांचा भक्तिमय संग्रह.'
              : 'Glimpses of our previous padyatras, events, and the divine grace of Shri Sai Baba.'
            }
          </p>

          {/* Tab Switcher: Images vs Audio */}
          <div className="inline-flex items-center gap-2 p-1.5 bg-stone-200/80 rounded-2xl mt-8 shadow-inner">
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
          <>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mt-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-stone-200 animate-pulse rounded-2xl aspect-square"></div>
                ))}
              </div>
            ) : images.length > 0 ? (
              <div className="space-y-16 mt-6">
                {Object.keys(groupedImages).map((groupName) => (
                  <div key={groupName} className="space-y-6">
                    <h2 className="text-2xl font-serif text-stone-800 border-b border-orange-200 pb-2 inline-block">
                      {groupName}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                      {groupedImages[groupName].map((img, index) => (
                        <div 
                          key={img.id} 
                          className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 aspect-square bg-stone-100"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <img 
                            src={img.imageUrl} 
                            alt={img.title || 'Gallery image'} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          {img.title && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                              <p className="text-white font-medium text-sm">{img.title}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-stone-100 mt-6">
                <div className="text-stone-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-stone-900">No photos yet</h3>
                <p className="mt-1 text-stone-500">Check back later for glimpses of our events.</p>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Audio */}
        {activeTab === 'audio' && (
          <div className="mt-6 animate-in fade-in duration-300">
            <DevotionalAudioSanctuary id="gallery-audio" />
          </div>
        )}
      </main>

      <FooterV2 />
    </div>
  );
}
