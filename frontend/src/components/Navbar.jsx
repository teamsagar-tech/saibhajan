import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, UserCheck } from 'lucide-react';

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Top Announcement & Institutional Contact Bar */}
      <div className="bg-[#FFF7ED] border-b border-orange-200 text-xs py-1.5 px-4 text-stone-700">
        <div className="container mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3">
            <span className="font-bold text-orange-900 bg-orange-200/80 px-2 py-0.5 rounded-full text-[11px]">
              🚩 वार्षिक पदयात्रा २०२६
            </span>
            <span className="hidden md:inline font-medium text-stone-800">
              श्री साईबाबा पालखी पदयात्रा (२३ डिसेंबर ते ३१ डिसेंबर) • अधिकृत सभासद व पदयात्री ऑनलाइन नोंदणी सुरू
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a 
              href="tel:+919869983860" 
              className="flex items-center gap-1 text-stone-700 hover:text-orange-700 font-semibold transition-colors"
            >
              <Phone size={12} className="text-orange-600" />
              <span>+91 98699 83860</span>
            </a>
            <a 
              href="mailto:info@shreesaibhajan.org" 
              className="hidden sm:flex items-center gap-1 text-stone-700 hover:text-orange-700 font-semibold transition-colors"
            >
              <Mail size={12} className="text-orange-600" />
              <span>info@shreesaibhajan.org</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Branding Section */}
      <div className="bg-white border-b border-orange-100 py-3 px-4">
        <div className="container mx-auto flex flex-wrap justify-between items-center gap-4">
          {/* Logo and Trust Title */}
          <Link to="/" className="flex items-center gap-3 hover:opacity-95 transition-opacity">
            <img 
              src="/shri_saibhajan_logo.png" 
              alt="श्री साईभजन" 
              className="h-12 md:h-14 w-auto object-contain shrink-0" 
            />
            <div>
              <h1 className="text-base sm:text-xl md:text-2xl font-black text-[#e3000f] tracking-wide leading-tight">
                श्री साईभजन सांस्कृतिक मंडळ (भांडुप)
              </h1>
              <p className="text-[10px] sm:text-xs text-stone-600 font-medium leading-tight">
                (रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. • धर्मदाय विश्वस्त क्र. एफ २२६७०) • पॅन: <span className="font-mono font-bold text-stone-900">AAGTS3159L</span>
              </p>
            </div>
          </Link>

          {/* Primary Call to Action: Online Registration */}
          <div className="flex items-center gap-3">
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 bg-[#e3000f] hover:bg-red-700 active:bg-red-800 text-white px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              <UserCheck size={16} />
              <span>पदयात्रा ऑनलाइन नोंदणी (Register Online)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="bg-[#b31412] text-white">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap justify-center items-center space-x-1 sm:space-x-4 md:space-x-6 text-xs sm:text-sm font-semibold py-2">
            <li>
              <Link to="/" className="px-3 py-1.5 rounded-lg hover:bg-red-800 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="px-3 py-1.5 rounded-lg hover:bg-red-800 transition-colors">
                About Us (आमच्याबद्दल)
              </Link>
            </li>
            <li>
              <Link to="/activities" className="px-3 py-1.5 rounded-lg hover:bg-red-800 transition-colors">
                Activities & Yatra
              </Link>
            </li>
            <li>
              <Link 
                to="/register" 
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-stone-950 font-bold hover:bg-amber-300 transition-colors shadow-xs"
              >
                Padayatra Registration (नोंदणी)
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="px-3 py-1.5 rounded-lg hover:bg-red-800 transition-colors">
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/contact" className="px-3 py-1.5 rounded-lg hover:bg-red-800 transition-colors">
                Contact Us (संपर्क)
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
