import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Globe, Heart, ChevronDown } from 'lucide-react';

const NavbarV2 = () => {
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [aboutMobileOpen, setAboutMobileOpen] = useState(false);
  const [galleryMobileOpen, setGalleryMobileOpen] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setAboutMobileOpen(false);
    setGalleryMobileOpen(false);
  };

  const currentLang = i18n.language || 'mr';

  return (
    <header className="bg-white shadow-md relative z-50">
      {/* Top Bar with Language Switcher Only (No Left Content) */}
      <div className="bg-[#E4C9B0] border-b border-orange-300/80 py-1.5 px-4 md:px-6">
        <div className="container mx-auto max-w-7xl flex items-center justify-end">
          {/* Quick Language Switcher Pills */}
          <div className="flex items-center gap-1 bg-white/95 border border-orange-300/80 rounded-lg p-0.5 shadow-2xs">
            <div className="flex items-center gap-1 px-1.5 text-[#e3000f]">
              <Globe size={13} />
            </div>
            {[
              { code: 'mr', label: 'मराठी' },
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिंदी' },
            ].map(({ code, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => i18n.changeLanguage(code)}
                className={`px-2.5 py-0.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  currentLang.startsWith(code)
                    ? 'bg-[#e3000f] text-white shadow-xs'
                    : 'text-stone-700 hover:text-[#e3000f] hover:bg-orange-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Branding Section with Rich Devotional Texture Background */}
      <div 
        className="py-4 md:py-6 px-4 md:px-6 border-b-2 border-[#e3000f]/20 shadow-xs relative overflow-hidden"
        style={{
          backgroundColor: '#ECD6C0',
          backgroundImage: `
            radial-gradient(circle at center, rgba(248, 233, 218, 0.45) 0%, rgba(228, 200, 172, 0.8) 100%),
            url('/header_texture.svg')
          `,
          backgroundRepeat: 'repeat',
          backgroundSize: 'auto, 68px 68px'
        }}
      >
        <div className="container mx-auto max-w-7xl relative z-10">
          <Link to="/padyatra" className="flex items-center justify-center gap-3 md:gap-6 group">
            {/* Sai Baba Portrait (No Border, Clean Natural Rounded) */}
            <div className="w-14 h-18 md:w-20 md:h-24 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-md">
              <img 
                src="/saibaba_color_portrait.jpg" 
                alt="Shri Sai Baba" 
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>

            {/* Authentic Mandal Receipt Title Banner */}
            <div className="flex flex-col items-center justify-center text-center">
              <img 
                src="/mandal_receipt_banner.png" 
                alt="श्री साईभजन सांस्कृतिक मंडळ" 
                className="w-full max-h-12 md:max-h-16 lg:max-h-20 object-contain drop-shadow-xs" 
              />
            </div>
          </Link>
        </div>
      </div>
      
      {/* Menu Section - Dynamic Language Support */}
      <nav className="bg-[#e3000f] text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 relative max-w-7xl">
          
          {/* Mobile Hamburger Button */}
          <div className="md:hidden flex justify-between items-center py-2.5">
             <span className="font-bold uppercase tracking-wider text-red-100 text-xs flex items-center gap-1.5">
               <span className="w-2 h-2 rounded-full bg-amber-400"></span>
               {currentLang.startsWith('mr') ? 'मेनू' : currentLang.startsWith('hi') ? 'मेनू' : 'Menu'}
             </span>
             <button 
               onClick={() => setIsMenuOpen(!isMenuOpen)} 
               className="text-white focus:outline-none p-1.5 rounded-lg hover:bg-red-800 transition"
               aria-label="Toggle navigation menu"
             >
               {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
             </button>
          </div>

          {/* Desktop & Mobile Links (Sole Focus on Padyatra & Registration) */}
          <ul className={`${isMenuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row flex-wrap justify-center items-stretch md:items-center space-y-2 md:space-y-0 md:space-x-6 text-sm md:text-base py-3 md:py-2.5 border-t md:border-t-0 border-red-500`}>
            
            {/* Padyatra Info */}
            <li>
              <Link to="/padyatra" onClick={closeMenu} className="block px-4 py-1.5 rounded-lg bg-red-700/80 text-white hover:bg-red-700 transition-colors font-bold tracking-wide">
                {t('nav.padyatra', 'Padyatra Information')}
              </Link>
            </li>

            {/* Padayatra Registration */}
            <li>
              <Link 
                to="/register" 
                onClick={closeMenu} 
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-amber-400 text-stone-950 font-black hover:bg-amber-300 hover:shadow-md transition-all text-sm tracking-wide shadow-sm"
              >
                <span>{currentLang.startsWith('mr') ? 'पदयात्रा नोंदणी (Register Now)' : currentLang.startsWith('hi') ? 'पदयात्रा पंजीकरण (Register Now)' : 'Padayatra Registration (Register Now)'}</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default NavbarV2;
