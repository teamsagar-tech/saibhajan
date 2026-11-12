import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, PhoneCall, Clock, CalendarDays, ShieldCheck, Mail, FileText } from 'lucide-react';

const Footer = () => {
  return (
    <>
      {/* Footer Info Bars */}
      <div className="border-t border-orange-200 bg-orange-50/60">
        <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Daily Programme */}
          <div className="text-center md:text-left bg-white/90 p-6 rounded-2xl shadow-xs border border-orange-100">
            <h4 className="font-bold text-lg text-orange-900 mb-4 flex items-center justify-center md:justify-start gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Daily Programme • नित्य उपासना
            </h4>
            <ul className="text-sm text-stone-700 space-y-2">
              <li className="flex justify-between border-b border-orange-100 pb-1">
                <span>Temple Opens</span> <span className="font-semibold text-stone-900">6:00 AM</span>
              </li>
              <li className="flex justify-between border-b border-orange-100 pb-1">
                <span>Kakad Aarti</span> <span className="font-semibold text-stone-900">6:30 AM</span>
              </li>
              <li className="flex justify-between border-b border-orange-100 pb-1">
                <span>Madhyan Aarti</span> <span className="font-semibold text-stone-900">12:00 PM</span>
              </li>
              <li className="flex justify-between border-b border-orange-100 pb-1">
                <span>Dhoop Aarti</span> <span className="font-semibold text-stone-900">Sunset</span>
              </li>
              <li className="flex justify-between">
                <span>Shej Aarti</span> <span className="font-semibold text-stone-900">10:00 PM</span>
              </li>
            </ul>
          </div>
          
          {/* Annual Padayatra Festival */}
          <div className="text-center md:text-left bg-white/90 p-6 rounded-2xl shadow-xs border border-orange-100">
            <h4 className="font-bold text-lg text-orange-900 mb-4 flex items-center justify-center md:justify-start gap-2">
              <CalendarDays className="w-5 h-5 text-orange-600" />
              Annual Shirdi Padayatra • पदयात्रा
            </h4>
            <ul className="text-sm text-stone-700 space-y-3">
              <li className="flex gap-3 items-start justify-center md:justify-start">
                 <div className="bg-orange-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold text-center leading-tight shrink-0 shadow-xs">
                    DEC<br/>23
                 </div>
                 <div className="text-left">
                   <p className="font-bold text-stone-900">Padayatra Flag-off (प्रस्थान)</p>
                   <p className="text-xs text-stone-500">220+ km 9-day foot pilgrimage from Bhandup to Shirdi.</p>
                 </div>
              </li>
              <li className="flex gap-3 items-start justify-center md:justify-start">
                 <div className="bg-amber-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold text-center leading-tight shrink-0 shadow-xs">
                    DEC<br/>31
                 </div>
                 <div className="text-left">
                   <p className="font-bold text-stone-900">Shirdi Darshan & Conclusion</p>
                   <p className="text-xs text-stone-500">Samadhi Mandir Darshan & Grand Sai Bhandara.</p>
                 </div>
              </li>
            </ul>
          </div>

          {/* Registration Notice & Digital Portal */}
          <div className="text-center md:text-left bg-white/90 p-6 rounded-2xl shadow-xs border border-orange-100">
             <h4 className="font-bold text-lg text-orange-900 mb-4 flex items-center justify-center md:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Digital Registration Notice
            </h4>
             <ul className="text-sm text-stone-700 space-y-3">
                <li className="flex gap-2 items-start justify-center md:justify-start text-left">
                  <ChevronRight className="text-orange-600 w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    Online Member Registration for the 2026 Annual Shirdi Padayatra (December 23–31) is open on this official portal.
                  </p>
                </li>
                <li className="flex gap-2 items-start justify-center md:justify-start text-left">
                  <ChevronRight className="text-orange-600 w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    Digital passes are issued instantly upon ICICI Bank payment confirmation. Kit handover takes place at the Mandal office prior to departure.
                  </p>
                </li>
             </ul>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <footer className="bg-stone-950 text-stone-300 py-12 border-t-4 border-[#e3000f]">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: About Organization */}
          <div className="text-center md:text-left space-y-3">
            <h4 className="text-lg font-bold text-white mb-4 border-b border-stone-800 pb-2 inline-block">
              Shri Sai Bhajan Sanskrutik Mandal
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Established on 07/08/1999. Registered under Mumbai Public Trust Act, 1950. 
            </p>
            <div className="text-[11px] text-stone-400 space-y-1">
              <div>Registration No: <span className="font-mono text-stone-200 font-bold">960/1999 G.B.B.S.D.</span></div>
              <div>Charity Commissioner Reg: <span className="font-mono text-stone-200 font-bold">F-22670 (Mumbai)</span></div>
              <div>Permanent PAN: <span className="font-mono text-amber-400 font-bold">AAGTS3159L</span></div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="text-center md:text-left">
            <h4 className="text-lg font-bold text-white mb-4 border-b border-stone-800 pb-2 inline-block">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-orange-500"/> Home</Link></li>
              <li><Link to="/about" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-orange-500"/> About Us (आमच्याबद्दल)</Link></li>
              <li><Link to="/register" className="hover:text-amber-400 font-bold text-amber-300 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-amber-400"/> Padayatra Member Registration</Link></li>
              <li><Link to="/activities" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-orange-500"/> Activities & Pilgrimage Route</Link></li>
              <li><Link to="/gallery" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-orange-500"/> Devotional Gallery</Link></li>
              <li><Link to="/admin/login" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start"><ChevronRight size={12} className="text-orange-500"/> Admin Portal</Link></li>
            </ul>
          </div>

          {/* Col 3: Mandatory Bank Compliance Policies */}
          <div className="text-center md:text-left">
            <h4 className="text-lg font-bold text-white mb-4 border-b border-stone-800 pb-2 inline-block">
              Mandatory Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/terms" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                  <FileText size={12} className="text-orange-500" />
                  <span>Terms & Conditions (नियम आणि अटी)</span>
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                  <ShieldCheck size={12} className="text-orange-500" />
                  <span>Privacy Policy (गोपनीयता धोरण)</span>
                </Link>
              </li>
              <li>
                <Link to="/cancellation" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                  <ChevronRight size={12} className="text-orange-500" />
                  <span>Cancellation & Refund Policy</span>
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                  <ChevronRight size={12} className="text-orange-500" />
                  <span>Shipping & Fulfillment Policy</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                  <ChevronRight size={12} className="text-orange-500" />
                  <span>Contact Us & Grievance Redressal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Registered Office & Contact */}
          <div className="text-center md:text-left">
            <h4 className="text-lg font-bold text-white mb-4 border-b border-stone-800 pb-2 inline-block">
              Registered Office
            </h4>
            <address className="not-italic text-xs space-y-3 text-stone-300">
              <div className="flex items-start gap-2.5 justify-center md:justify-start">
                 <MapPin className="w-4 h-4 shrink-0 text-[#e3000f] mt-0.5" />
                 <div className="text-left leading-relaxed">
                   <p className="font-semibold text-white">Shri Sai Bhajan Sanskrutik Mandal</p>
                   <p className="text-[11px] text-stone-400">
                     26, Aadarsh Co-op Hsg Soc, S Road,<br />
                     Bhandup (West), Mumbai - 400 078,<br />
                     Maharashtra, India.
                   </p>
                 </div>
              </div>
              <div className="flex items-center gap-2.5 justify-center md:justify-start">
                 <PhoneCall className="w-4 h-4 shrink-0 text-[#e3000f]" />
                 <a href="tel:+919869983860" className="hover:text-amber-300 transition-colors font-medium text-white">
                   +91 98699 83860
                 </a>
              </div>
              <div className="flex items-center gap-2.5 justify-center md:justify-start">
                 <Mail className="w-4 h-4 shrink-0 text-[#e3000f]" />
                 <a href="mailto:info@shreesaibhajan.org" className="hover:text-amber-300 transition-colors text-stone-300">
                   info@shreesaibhajan.org
                 </a>
              </div>
            </address>
          </div>
        </div>
        
        {/* Bottom Legal Copyright Bar */}
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-stone-800 text-xs text-center md:flex md:justify-between items-center flex-col md:flex-row gap-4">
          <div className="text-center md:text-left text-stone-400">
            <p>&copy; {new Date().getFullYear()} Shri Sai Bhajan Sanskrutik Mandal (Bhandup). All rights reserved.</p>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Legal Entity: SHRI SAIBHAJAN SANSKRITIK MANDAL • Registration: 960/1999 G.B.B.S.D. • PAN: AAGTS3159L
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-stone-400 text-xs justify-center md:justify-end">
             <Link to="/terms" className="hover:text-amber-400 transition-colors">Terms & Conditions</Link>
             <span>•</span>
             <Link to="/privacy" className="hover:text-amber-400 transition-colors">Privacy Policy</Link>
             <span>•</span>
             <Link to="/cancellation" className="hover:text-amber-400 transition-colors">Cancellation & Refund</Link>
             <span>•</span>
             <Link to="/shipping" className="hover:text-amber-400 transition-colors">Shipping & Fulfillment</Link>
             <span>•</span>
             <Link to="/contact" className="hover:text-amber-400 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
