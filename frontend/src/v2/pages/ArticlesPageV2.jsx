import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Clock, Calendar, ChevronRight, ArrowLeft, Sparkles, Share2, Heart } from 'lucide-react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { articlesData } from './articlesData';

export default function ArticlesPageV2() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language ? (i18n.language.startsWith('mr') ? 'mr' : i18n.language.startsWith('hi') ? 'hi' : 'en') : 'mr';

  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    if (slug) {
      const found = articlesData.find(a => a.slug === slug);
      if (found) {
        setSelectedArticle(found);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setSelectedArticle(null);
    }
  }, [slug]);

  useSEO(
    selectedArticle ? (selectedArticle.title[lang] || selectedArticle.title.mr) : 'Articles & Reflections',
    selectedArticle ? (selectedArticle.excerpt[lang] || selectedArticle.excerpt.mr) : 'Spiritual articles and reflections of Shri Sai Bhajan Sanskrutik Mandal.'
  );

  const handleShare = (article) => {
    const title = article.title[lang] || article.title.mr;
    const url = window.location.origin + `/v2/articles/${article.slug}`;
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col font-sans text-stone-800">
      <NavbarV2 />

      {/* Main Container */}
      <main className="flex-grow">
        {selectedArticle ? (
          /* ================================================================= */
          /* VIEW 1: SINGLE ARTICLE DETAIL VIEW                                */
          /* ================================================================= */
          <article className="py-12 md:py-20">
            <div className="container mx-auto px-6 max-w-4xl">
              
              {/* Back Button */}
              <div className="mb-8">
                <Link
                  to="/v2/articles"
                  onClick={() => setSelectedArticle(null)}
                  className="inline-flex items-center gap-2 text-xs md:text-sm font-bold uppercase tracking-wider text-stone-500 hover:text-[#E3000F] transition-colors"
                >
                  <ArrowLeft size={16} />
                  <span>{lang === 'mr' ? 'सर्व लेख पहा' : lang === 'hi' ? 'सभी लेख देखें' : 'Back to All Articles'}</span>
                </Link>
              </div>

              {/* Header Badges */}
              <div className="space-y-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={13} className="text-orange-600" />
                  <span>{selectedArticle.category[lang] || selectedArticle.category.mr}</span>
                </div>

                <h1 className="text-3xl md:text-5xl font-serif font-bold text-stone-900 leading-tight">
                  {selectedArticle.title[lang] || selectedArticle.title.mr}
                </h1>

                <div className="flex items-center justify-center gap-4 text-xs text-stone-500 pt-2 pb-6 border-b border-stone-200">
                  <span className="flex items-center gap-1">
                    <Calendar size={13} />
                    <span>{selectedArticle.date}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={13} />
                    <span>{selectedArticle.readTime}</span>
                  </span>
                  <span>•</span>
                  <button
                    onClick={() => handleShare(selectedArticle)}
                    className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-700 font-bold cursor-pointer"
                  >
                    <Share2 size={13} />
                    <span>Share</span>
                  </button>
                </div>
              </div>

              {/* Featured Article Image */}
              {selectedArticle.image && (
                <div className="my-8 rounded-3xl overflow-hidden shadow-xl border border-orange-200/80 bg-stone-100 relative group">
                  <div className="relative aspect-[16/9] md:aspect-[21/10] max-h-[520px] w-full overflow-hidden">
                    <img
                      src={selectedArticle.image}
                      alt={selectedArticle.title[lang] || selectedArticle.title.mr}
                      className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
                    
                    {/* Caption Overlay */}
                    <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white text-xs md:text-sm">
                      <span className="font-serif italic drop-shadow-md text-amber-200 font-medium">
                        {lang === 'mr' 
                          ? '।। ॐ श्री साईनाथाय नमः ।। — श्रद्धा आणि सबुरीचा दिव्य संदेश' 
                          : lang === 'hi' 
                          ? '।। ॐ श्री साईनाथाय नमः ।। — श्रद्धा और सबुरी का दिव्य संदेश' 
                          : '।। Om Shri Sainathaya Namaha ।। — The Divine Message of Faith & Patience'}
                      </span>
                      <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold border border-white/30 text-white">
                        {lang === 'mr' ? 'शिर्डी संस्थान' : 'Shirdi Sai'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Lead Excerpt Banner */}
              <div className="my-8 p-6 md:p-8 bg-gradient-to-r from-orange-50 via-amber-50/60 to-orange-50 rounded-3xl border-l-4 border-[#E3000F] shadow-xs">
                <p className="text-stone-800 font-serif italic text-lg md:text-xl leading-relaxed">
                  “{selectedArticle.excerpt[lang] || selectedArticle.excerpt.mr}”
                </p>
              </div>

              {/* Article Content Sections */}
              <div className="space-y-10 py-6 text-stone-700 leading-relaxed text-base md:text-lg font-light">
                {(selectedArticle.content[lang] || selectedArticle.content.mr).map((section, idx) => (
                  <div key={idx} className="space-y-3">
                    {section.heading && (
                      <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 pt-4 border-b border-orange-200 pb-2">
                        {section.heading}
                      </h2>
                    )}
                    <p className="whitespace-pre-line text-stone-700 leading-relaxed">
                      {section.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Article Footer & Next Steps */}
              <div className="mt-16 pt-8 border-t border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-6 bg-white p-6 md:p-8 rounded-3xl border border-stone-200 shadow-sm">
                <div>
                  <h4 className="font-serif font-bold text-stone-900 text-lg">
                    {lang === 'mr' ? 'श्री साईभजन सांस्कृतिक मंडळ, भांडुप' : 'Shree Sai Bhajan Sanskrutik Mandal'}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1">
                    {lang === 'mr' ? 'श्रद्धा, सबुरी आणि निःस्वार्थ सेवेचा अखंड दीपस्तंभ (१९९९ पासून)' : 'A beacon of faith, unity, and selfless seva since 1999'}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Link
                    to="/v2/about#history"
                    className="px-5 py-2.5 rounded-full bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold transition-all"
                  >
                    {lang === 'mr' ? 'आमचा इतिहास' : 'Our History'}
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2.5 rounded-full bg-[#E3000F] text-white hover:bg-red-700 text-xs font-bold transition-all"
                  >
                    {lang === 'mr' ? 'पदयात्रा नोंदणी' : 'Register Now'}
                  </Link>
                </div>
              </div>

            </div>
          </article>
        ) : (
          /* ================================================================= */
          /* VIEW 2: ALL ARTICLES ARCHIVE LISTING                              */
          /* ================================================================= */
          <div className="py-16 md:py-24">
            <div className="container mx-auto px-6 max-w-6xl">
              
              {/* Header */}
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-widest">
                  <BookOpen size={14} className="text-orange-600" />
                  <span>{lang === 'mr' ? 'आध्यात्मिक लेख व संस्मरण' : lang === 'hi' ? 'आध्यात्मिक लेख एवं संस्मरण' : 'Articles & Reflections'}</span>
                </div>

                <h1 className="text-4xl md:text-5xl font-serif font-bold text-stone-900 tracking-tight">
                  {lang === 'mr' ? 'साई भक्ती, विचार व सेवाप्रवास' : lang === 'hi' ? 'साईं भक्ति, विचार एवं सेवा यात्रा' : 'Sai Devotion, Wisdom & Service'}
                </h1>

                <p className="text-stone-600 text-base md:text-lg font-light">
                  {lang === 'mr' 
                    ? 'सद्गुरु साईबाबांची शिकवण, पदयात्रेचे अलौकिक अनुभव आणि भक्तीचे विविध पैलू मांडणारे विशेष लेख.'
                    : 'Reflections on the teachings of Sadguru Sai Baba, divine experiences of the Padyatra, and the spirit of selfless service.'}
                </p>
                <div className="w-24 h-1.5 bg-orange-600 mx-auto rounded-full"></div>
              </div>

              {/* Articles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {articlesData.map((article) => (
                  <div
                    key={article.id}
                    className="bg-white rounded-3xl border border-orange-200/80 shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                  >
                    {/* Visual Banner */}
                    <div className="relative h-60 overflow-hidden bg-stone-100">
                      <img 
                        src={article.image} 
                        alt={article.title[lang] || article.title.mr} 
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      
                      <div className="absolute top-4 left-4">
                        <span className="px-3.5 py-1 rounded-full bg-[#E3000F] text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                          {article.category[lang] || article.category.mr}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 text-white text-xs flex items-center justify-between">
                        <span>{article.date}</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> {article.readTime}</span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="text-xl md:text-2xl font-serif font-bold text-stone-900 group-hover:text-[#E3000F] transition-colors leading-snug">
                          {article.title[lang] || article.title.mr}
                        </h3>

                        <p className="text-stone-600 text-sm leading-relaxed mt-3 font-light line-clamp-3">
                          {article.excerpt[lang] || article.excerpt.mr}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                        <Link
                          to={`/v2/articles/${article.slug}`}
                          onClick={() => setSelectedArticle(article)}
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E3000F] hover:text-red-700 transition-colors cursor-pointer"
                        >
                          <span>{lang === 'mr' ? 'संपूर्ण लेख वाचा' : lang === 'hi' ? 'पूरा लेख पढ़ें' : 'Read Full Article'}</span>
                          <ChevronRight size={16} />
                        </Link>

                        <button
                          onClick={() => handleShare(article)}
                          className="text-stone-400 hover:text-stone-700 p-1.5 transition-colors cursor-pointer"
                          title="Share Article"
                        >
                          <Share2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}
      </main>

      <FooterV2 />
    </div>
  );
}

