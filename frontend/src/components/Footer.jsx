import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, PhoneCall, Clock, CalendarDays, Search } from 'lucide-react';

const Footer = () => {
  return (
    <>
      {/* Footer info bars */}
      <div className="border-t border-orange-200 bg-orange-50/50 bg-repeat bg-opacity-20">
        <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center md:text-left bg-white/80 p-6 rounded-xl shadow-sm border border-orange-100 backdrop-blur-sm">
            <h4 className="font-bold text-lg text-orange-800 mb-4 flex items-center justify-center md:justify-start gap-2">
              <Clock className="w-5 h-5" />
              Daily Programme
            </h4>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex justify-between border-b border-orange-100 pb-1"><span>Temple Opens</span> <span className="font-medium">6:00 AM</span></li>
              <li className="flex justify-between border-b border-orange-100 pb-1"><span>Kakad Aarti</span> <span className="font-medium">6:30 AM</span></li>
              <li className="flex justify-between border-b border-orange-100 pb-1"><span>Madhyan Aarti</span> <span className="font-medium">12:00 PM</span></li>
              <li className="flex justify-between border-b border-orange-100 pb-1"><span>Dhoop Aarti</span> <span className="font-medium">Sunset</span></li>
              <li className="flex justify-between"><span>Shej Aarti</span> <span className="font-medium">10:00 PM</span></li>
            </ul>
          </div>
          
          <div className="text-center md:text-left bg-white/80 p-6 rounded-xl shadow-sm border border-orange-100 backdrop-blur-sm">
            <h4 className="font-bold text-lg text-orange-800 mb-4 flex items-center justify-center md:justify-start gap-2">
              <CalendarDays className="w-5 h-5" />
              Upcoming Festivals
            </h4>
            <ul className="text-sm text-gray-700 space-y-3">
              <li className="flex gap-3 items-start justify-center md:justify-start">
                 <div className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-bold text-center leading-tight">
                    OCT<br/>15
                 </div>
                 <div className="text-left">
                   <p className="font-bold text-gray-800">Dussehra (Punyatithi)</p>
                   <p className="text-xs text-gray-500">Grand celebration and bhandara.</p>
                 </div>
              </li>
              <li className="flex gap-3 items-start justify-center md:justify-start">
                 <div className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-bold text-center leading-tight">
                    JUL<br/>21
                 </div>
                 <div className="text-left">
                   <p className="font-bold text-gray-800">Guru Purnima</p>
                   <p className="text-xs text-gray-500">Special pujas and bhajans.</p>
                 </div>
              </li>
            </ul>
          </div>

          <div className="text-center md:text-left bg-white/80 p-6 rounded-xl shadow-sm border border-orange-100 backdrop-blur-sm">
             <h4 className="font-bold text-lg text-orange-800 mb-4 flex items-center justify-center md:justify-start gap-2">
              <Search className="w-5 h-5" />
              Quick Updates
            </h4>
             <ul className="text-sm text-gray-700 space-y-3">
                <li className="flex gap-2 items-start justify-center md:justify-start text-left">
                  <ChevronRight className="text-orange-500 w-4 h-4 shrink-0 mt-0.5" />
                  <p>Online donations for the upcoming Padayatra are now accepted.</p>
                </li>
                <li className="flex gap-2 items-start justify-center md:justify-start text-left">
                  <ChevronRight className="text-orange-500 w-4 h-4 shrink-0 mt-0.5" />
                  <p>Volunteer registration for crowd management is open.</p>
                </li>
             </ul>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <footer className="bg-orange-900 text-orange-100 py-12 border-t-4 border-orange-600">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center md:text-left">
            <h4 className="text-xl font-bold text-white mb-6">Quick Links</h4>
            <ul className="grid grid-cols-2 gap-2 text-sm justify-items-center md:justify-items-start">
              <li><Link to="/" className="hover:text-white transition-colors flex items-center gap-1"><ChevronRight className="w-3 h-3"/> Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors flex items-center gap-1"><ChevronRight className="w-3 h-3"/> About Us</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors flex items-center gap-1"><ChevronRight className="w-3 h-3"/> Registration</Link></li>
              <li><Link to="/activities" className="hover:text-white transition-colors flex items-center gap-1"><ChevronRight className="w-3 h-3"/> Activities</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition-colors flex items-center gap-1"><ChevronRight className="w-3 h-3"/> Admin</Link></li>
            </ul>
          </div>
          
          <div className="text-center md:text-left">
            <h4 className="text-xl font-bold text-white mb-6">Follow Us On</h4>
            <div className="flex flex-col space-y-4 items-center md:items-start">
               <a href="https://facebook.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                  <span>Facebook (@shreesaibhajan)</span>
               </a>
               <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                  <span>Instagram (@shreesaibhajan)</span>
               </a>
            </div>
          </div>

          <div className="text-center md:text-left">
            <h4 className="text-xl font-bold text-white mb-6">Reach Us On</h4>
            <address className="not-italic text-sm space-y-4 flex flex-col items-center md:items-start">
              <div className="flex items-start gap-3">
                 <MapPin className="w-5 h-5 shrink-0 text-orange-500" />
                 <div className="text-left text-xs leading-relaxed text-stone-300">
                   <p className="font-semibold text-white mb-0.5">Shri Saibhajan Sanskrutik Mandal</p>
                   <p className="text-[11px] text-orange-300 font-semibold mb-0.5">Registered Address:</p>
                   <p>
                     26 AADARSH CO OP HSG SOC, S ROAD,<br/>
                     BHANDUP WEST, MUMBAI,<br/>
                     MAHARASHTRA, 400078.
                   </p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <PhoneCall className="w-5 h-5 shrink-0 text-orange-500" />
                 <p><a href="tel:+919869983860" className="hover:text-amber-300 transition-colors font-medium text-white">+91 98699 83860</a></p>
              </div>
            </address>
          </div>
        </div>
        
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-orange-800 text-sm text-center md:flex md:justify-between items-center flex-col md:flex-row gap-4">
          <div className="text-center md:text-left">
            <p>&copy; {new Date().getFullYear()} Shri Sai Bhajan Sanskrutik Mandal, Bhandup. All rights reserved.</p>
            <p className="text-xs text-orange-300 mt-1">
              PAN: <span className="font-mono font-bold text-white">AAGTS3159L</span> • Date of Formation: 07/08/1999
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-orange-200">
            <span>Designed & Developed by</span>
            <a 
              href="https://technfest.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="font-bold text-white hover:text-amber-300 transition-colors underline underline-offset-4 decoration-amber-400/50"
            >
              Technfest
            </a>
          </div>
          <div className="flex flex-wrap gap-4 text-orange-400 text-xs justify-center md:justify-end">
             <Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link>
             <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
             <Link to="/cancellation" className="hover:text-white transition-colors">Cancellation & Refund</Link>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
