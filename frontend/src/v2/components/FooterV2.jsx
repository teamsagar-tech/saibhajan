import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, ExternalLink, Heart } from 'lucide-react';

const FooterV2 = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-stone-900 text-stone-300 py-12 border-t-4 border-[#e3000f]">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Receipt Header Banner in Footer without registration/est dates */}
        <div className="flex flex-col md:flex-row items-center justify-between pb-8 mb-8 border-b border-stone-800 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-14 border border-red-500 rounded-lg overflow-hidden bg-white p-0.5 shrink-0">
              <img src="/saibaba_color_portrait.jpg" alt="Shri Sai Baba" className="w-full h-full object-cover rounded" />
            </div>
            <div>
              <img src="/mandal_receipt_banner.png" alt="श्री साईभजन सांस्कृतिक मंडळ" className="h-10 object-contain invert brightness-125" />
            </div>
          </div>
          <div className="text-center md:text-right">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest block">भांडुप ते शिर्डी पालखीसह पदयात्रा सोहळा</span>
            <span className="text-[11px] text-stone-400">❖ दि. २३ डिसेंबर ते ३१ डिसेंबर ❖ व्यसनमुक्ती अभियान ❖</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-serif text-white mb-6 border-b border-stone-700 pb-2 inline-block">
              {t('footer.quickLinks', 'Quick Links')}
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li><Link to="/v2" className="hover:text-orange-400 transition-colors">Home</Link></li>
              <li><Link to="/v2/about" className="hover:text-orange-400 transition-colors">About Us</Link></li>
              <li><Link to="/v2/articles" className="hover:text-orange-400 transition-colors font-medium text-amber-200">Articles (लेख)</Link></li>
              <li><Link to="/v2/padyatra" className="hover:text-orange-400 transition-colors">Padyatra Info</Link></li>
              <li><Link to="/v2/events" className="hover:text-orange-400 transition-colors">Events</Link></li>
              <li><Link to="/v2/gallery" className="hover:text-orange-400 transition-colors">Gallery</Link></li>
              <li><Link to="/v2/sahkarya" className="hover:text-orange-400 transition-colors font-semibold text-amber-200">सहकार्य मंडळ (Sahkarya)</Link></li>
              <li><Link to="/register" className="hover:text-orange-400 transition-colors">Registration</Link></li>
              <li>
                <Link to="/v2/donate" className="hover:text-orange-400 transition-colors font-semibold text-amber-300 inline-flex items-center gap-1">
                  <Heart size={13} className="fill-amber-300 text-amber-300" />
                  <span>Donate Us</span>
                </Link>
              </li>
              <li><Link to="/v2/contact" className="hover:text-orange-400 transition-colors">Contact Us</Link></li>
              <li><Link to="/admin/login" className="hover:text-orange-400 transition-colors text-stone-500">Admin Login</Link></li>
            </ul>
          </div>

          {/* Follow and Subscribe Us - Real SVG Brand Icons */}
          <div>
            <h3 className="text-xl font-serif text-white mb-6 border-b border-stone-700 pb-2 inline-block uppercase tracking-wider text-xs md:text-base">
              Follow and Subscribe us on
            </h3>
            <ul className="space-y-3 text-sm">
              {/* YouTube */}
              <li>
                <a 
                  href="https://www.youtube.com/@shreesaibhajan/videos" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center md:justify-start gap-3 hover:text-red-400 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </div>
                  <span>YouTube (@shreesaibhajan)</span>
                </a>
              </li>

              {/* Facebook */}
              <li>
                <a 
                  href="https://facebook.com/shreesaibhajan" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center md:justify-start gap-3 hover:text-blue-400 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <span>Facebook (@shreesaibhajan)</span>
                </a>
              </li>

              {/* Instagram */}
              <li>
                <a 
                  href="https://instagram.com/shreesaibhajan" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center md:justify-start gap-3 hover:text-pink-400 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </div>
                  <span>Instagram (@shreesaibhajan)</span>
                </a>
              </li>

              {/* Twitter / X */}
              <li>
                <a 
                  href="https://x.com/shreesaibhajan" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center md:justify-start gap-3 hover:text-stone-100 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-black border border-stone-700 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </div>
                  <span>Twitter / X (@shreesaibhajan)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Reach Us - Real Lucide Icons */}
          <div>
            <h3 className="text-xl font-serif text-white mb-6 border-b border-stone-700 pb-2 inline-block">
              {t('footer.reachUs', 'Reach Us')}
            </h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start justify-center md:justify-start gap-3">
                <MapPin size={18} className="text-[#e3000f] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Shri Saibhajan Sanskrutik Mandal</p>
                  <p className="text-[11px] text-orange-400 font-semibold mt-0.5">Registered Address:</p>
                  <p className="text-stone-300 leading-relaxed text-xs">
                    26 AADARSH CO OP HSG SOC, S ROAD,<br />
                    BHANDUP WEST, MUMBAI,<br />
                    MAHARASHTRA, 400078.
                  </p>
                </div>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-3 hover:text-orange-400 transition-colors">
                <Phone size={18} className="text-[#e3000f] shrink-0" />
                <a href="tel:+919869983860" className="text-white hover:text-amber-400 font-medium">+91 98699 83860</a>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-3 hover:text-orange-400 transition-colors mt-2">
                <ExternalLink size={16} className="text-orange-400 shrink-0" />
                <a 
                  href="https://www.google.com/maps/place/SHREE+SAIBHAJAN/@19.1498519,72.9112991,15z/data=!3m1!4b1!4m6!3m5!1s0x3be7b86e5dbcfc2f:0x75fbe8bada62ecdb!8m2!3d19.1498326!4d72.9297532!16s%2Fg%2F11cm0dcnf0?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="underline text-orange-400 hover:text-orange-300 font-medium"
                >
                  View on Google Maps
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800 text-center text-sm text-stone-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="text-stone-400">{t('footer.rights', '© 2026 Shri Sai Bhajan Sanskrutik Mandal. All rights reserved.')}</p>
            <p className="text-xs text-stone-400 mt-1">
              PAN: <span className="text-stone-300 font-mono font-semibold">AAGTS3159L</span> • Date of Formation: <span className="text-stone-300">07/08/1999</span>
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 text-xs text-stone-400">
            <span>{t('footer.designedBy', 'Designed & Developed by')}</span>
            <a 
              href="https://technfest.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="font-bold text-amber-400 hover:text-amber-300 transition-colors underline underline-offset-4 decoration-amber-400/50 hover:decoration-amber-300"
            >
              Technfest
            </a>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
             <Link to="/terms" className="hover:text-stone-300">Terms & Conditions</Link>
             <Link to="/privacy" className="hover:text-stone-300">Privacy Policy</Link>
             <Link to="/cancellation" className="hover:text-stone-300">Cancellation & Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterV2;
