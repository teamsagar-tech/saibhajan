import { useEffect, useState } from 'react';
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PolicyNavTabs from '../components/PolicyNavTabs';
import { MapPin, PhoneCall, Mail, Clock, Send, ShieldCheck } from 'lucide-react';

const ContactPage = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    document.title = "Contact Us - Shri Sai Bhajan Sanskrutik Mandal";
    fetch('/api/website/pages/contact')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) setContent(data.data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col selection:bg-amber-200 text-stone-800">
      <Navbar />
      
      {/* Editorial Header */}
      <div className="pt-16 pb-10 container mx-auto px-6 max-w-4xl text-center">
        <PolicyNavTabs />
        <span className="text-amber-700 font-bold tracking-widest uppercase text-xs mb-4 block">Official Institutional Contact</span>
        <h1 className="text-4xl md:text-6xl font-bold font-serif text-stone-900 mb-6 leading-[1.1]">
          Contact Us & Grievance Redressal
        </h1>
        <p className="text-base md:text-lg text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
          Whether you have a question about the upcoming Annual Shirdi Padayatra, need help with online registration, or require grievance assistance, our doors and helplines are always open.
        </p>
      </div>

      {/* Main Content Area */}
      <main className="container mx-auto px-6 py-12 max-w-6xl flex-grow mb-24">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          {/* Contact Information - Elegant Style */}
          <div className="lg:w-1/3 space-y-12 mt-4">
            
            <div className="space-y-10">
              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 rounded-full border border-orange-200 flex items-center justify-center shrink-0 group-hover:bg-orange-50 transition-colors">
                  <MapPin className="text-orange-600 w-5 h-5 opacity-70" />
                </div>
                <div>
                  <h4 className="font-serif text-2xl text-stone-900 mb-3">Visit Us</h4>
                  <p className="font-semibold text-stone-800 mb-1">SHRI SAIBHAJAN SANSKRITIK MANDAL</p>
                  <p className="text-stone-600 font-light leading-relaxed whitespace-pre-line">
                    {content?.address || `Registered Address:\n26 AADARSH CO OP HSG SOC, S ROAD\nBHANDUP WEST, MUMBAI\nMAHARASHTRA, 400078.`}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 rounded-full border border-orange-200 flex items-center justify-center shrink-0 group-hover:bg-orange-50 transition-colors">
                  <PhoneCall className="text-orange-600 w-5 h-5 opacity-70" />
                </div>
                <div>
                  <h4 className="font-serif text-2xl text-stone-900 mb-3">Call Us</h4>
                  <p className="text-stone-600 font-light leading-relaxed">
                    <a href="tel:+919869983860" className="hover:text-orange-600 font-medium transition-colors text-lg text-stone-800">
                      +91 98699 83860
                    </a>
                  </p>
                  <p className="text-xs text-stone-500 mt-1">Official Mobile / Helpline</p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 rounded-full border border-orange-200 flex items-center justify-center shrink-0 group-hover:bg-orange-50 transition-colors">
                  <Mail className="text-orange-600 w-5 h-5 opacity-70" />
                </div>
                <div>
                  <h4 className="font-serif text-2xl text-stone-900 mb-3">Write to Us</h4>
                  <p className="text-stone-600 font-light leading-relaxed">
                    <a href="mailto:info@shreesaibhajan.org" className="hover:text-orange-600 transition-colors">
                      {content?.email || "info@shreesaibhajan.org"}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 rounded-full border border-orange-200 flex items-center justify-center shrink-0 group-hover:bg-orange-50 transition-colors">
                  <Clock className="text-orange-600 w-5 h-5 opacity-70" />
                </div>
                <div>
                  <h4 className="font-serif text-2xl text-stone-900 mb-3">Open Hours</h4>
                  <p className="text-stone-600 font-light leading-relaxed">Monday - Sunday</p>
                  <p className="text-stone-600 font-light leading-relaxed">10:00 AM - 8:00 PM</p>
                </div>
              </div>

              {/* Official Registration & Verification Details Card */}
              <div className="p-6 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-base">
                  <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>Official Registration & Verification Details</span>
                </div>
                <div className="text-xs text-stone-700 space-y-2 leading-relaxed pt-1">
                  <div>
                    <span className="font-semibold text-stone-900 block">Legal Name:</span>
                    <span className="font-medium text-stone-800">SHRI SAIBHAJAN SANSKRITIK MANDAL</span>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 block">Permanent Account Number (PAN):</span>
                    <span className="font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded text-sm inline-block">AAGTS3159L</span>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 block">Date of Incorporation / Formation:</span>
                    <span className="text-stone-800">07/08/1999 (07 August 1999)</span>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 block">Registered Office Address:</span>
                    <span className="text-stone-800">
                      26 AADARSH CO OP HSG SOC, S ROAD, BHANDUP WEST, MUMBAI, MAHARASHTRA, 400078.
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 block">Official Mobile:</span>
                    <a href="tel:+919869983860" className="text-amber-900 font-semibold hover:underline">+91 98699 83860</a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form - Soft & Editorial */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-[2.5rem] p-10 md:p-16 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-10"></div>
              
              <h3 className="text-3xl font-serif text-stone-900 mb-8 relative z-10">Send a Message</h3>
              
              <form className="space-y-8 relative z-10" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">Your Name</label>
                    <input 
                      type="text" 
                      className="w-full px-0 py-3 bg-transparent border-0 border-b border-stone-200 focus:ring-0 focus:border-orange-500 transition-colors text-stone-800 placeholder-stone-300 font-light"
                      placeholder="e.g. Rahul Sharma"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">Phone Number</label>
                    <input 
                      type="tel" 
                      className="w-full px-0 py-3 bg-transparent border-0 border-b border-stone-200 focus:ring-0 focus:border-orange-500 transition-colors text-stone-800 placeholder-stone-300 font-light"
                      placeholder="+91"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">Email Address</label>
                  <input 
                    type="email" 
                    className="w-full px-0 py-3 bg-transparent border-0 border-b border-stone-200 focus:ring-0 focus:border-orange-500 transition-colors text-stone-800 placeholder-stone-300 font-light"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">How can we help?</label>
                  <select className="w-full px-0 py-3 bg-transparent border-0 border-b border-stone-200 focus:ring-0 focus:border-orange-500 transition-colors text-stone-800 font-light">
                    <option>General Inquiry</option>
                    <option>Padayatra Registration Details</option>
                    <option>Online Payment & Receipt Assistance</option>
                    <option>Volunteering & Seva</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">Your Message</label>
                  <textarea 
                    rows="4" 
                    className="w-full px-0 py-3 bg-transparent border-0 border-b border-stone-200 focus:ring-0 focus:border-orange-500 transition-colors text-stone-800 placeholder-stone-300 font-light resize-none"
                    placeholder="Tell us what you need..."
                  ></textarea>
                </div>
                
                <div className="pt-4">
                   <button 
                     type="submit"
                     className="px-10 py-4 bg-stone-900 hover:bg-stone-800 text-white font-medium rounded-full shadow-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-3 w-full md:w-auto"
                   >
                     Send Message <Send className="w-4 h-4 opacity-70" />
                   </button>
                </div>
              </form>
            </div>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
