import { useEffect, useState } from 'react';
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AboutPage = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    document.title = "About Us - Shri Sai Bhajan Sanskrutik Mandal";
    fetch('/api/website/pages/about')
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
      <div className="pt-24 pb-16 container mx-auto px-6 max-w-4xl text-center">
        <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-6 block">Our Heritage</span>
        <h1 className="text-5xl md:text-7xl font-bold font-serif text-stone-900 mb-8 leading-[1.1]">
          {content?.title ? (
             <span dangerouslySetInnerHTML={{ __html: content.title }}></span>
          ) : (
             <>A story written in <span className="italic text-stone-500 font-light">devotion.</span></>
          )}
        </h1>
      </div>

      {/* Hero Image */}
      <div className="container mx-auto px-6 max-w-7xl mb-24">
        <div className="w-full h-[400px] md:h-[600px] rounded-[3rem] overflow-hidden shadow-2xl relative border-8 border-white">
          <img 
            src={content?.imageUrl || "/hero_saibaba.jpg"} 
            alt="About Shri Sai Baba" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-stone-900/10"></div>
        </div>
      </div>

      {/* Main Content Area - Editorial Story */}
      <main className="container mx-auto px-6 pb-24 max-w-4xl flex-grow space-y-16">
        
        {/* Story Section */}
        <section className="prose prose-lg md:prose-xl prose-stone max-w-none prose-headings:font-serif prose-p:font-light prose-p:leading-relaxed">
          {content?.text ? (
            <div dangerouslySetInnerHTML={{ __html: content.text.replace(/\n/g, '<br/>') }} className="text-2xl md:text-3xl text-stone-700 leading-relaxed font-serif first-letter:text-7xl first-letter:font-bold first-letter:text-orange-600 first-letter:mr-3 first-letter:float-left"></div>
          ) : (
            <>
              <p className="text-2xl md:text-3xl text-stone-700 leading-relaxed font-serif first-letter:text-7xl first-letter:font-bold first-letter:text-orange-600 first-letter:mr-3 first-letter:float-left">
                Founded in 1999, Shri Sai Bhajan Sanskrutik Mandal began as a humble gathering of hearts. We established this institution with a singular, profound purpose: to weave the teachings of Sai Charitra into the very fabric of our daily lives and to promote deep spiritual awareness within our community.
              </p>
              <br/>
              <p>
                At the heart of our mandal is the annual <strong className="font-semibold text-stone-800">Shirdi Padayatra</strong>. This is not merely a physical journey from Bhandup to Shirdi; it is an extraordinary pilgrimage of the soul. Joined by thousands of devotees, we carry the palanquin, singing bhajans, walking through heat and cold, bound together by an unshakeable faith. 
              </p>
              <p>
                The culmination of this sacred walk is the <strong className="font-semibold text-stone-800">Sai Bhandara</strong>, where we open our doors—and our hearts—to hundreds of thousands from across Mumbai, sharing Maha Prasad and experiencing the immense joy of giving.
              </p>
            </>
          )}
        </section>

        {/* The Founder - Asymmetrical Callout */}
        <section className="relative my-24">
          <div className="absolute -inset-8 md:-inset-12 bg-amber-50 rounded-[3rem] -z-10"></div>
          <div className="flex flex-col md:flex-row items-center gap-12">
             <div className="w-full md:w-1/3">
                <div className="aspect-[3/4] rounded-full overflow-hidden shadow-xl border-8 border-white bg-stone-200">
                  <div className="w-full h-full bg-gradient-to-br from-stone-300 to-stone-200 flex items-center justify-center">
                     <span className="font-serif text-stone-400 italic text-2xl">The Vision</span>
                  </div>
                </div>
             </div>
             <div className="w-full md:w-2/3 space-y-6">
               <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
                 Guided by <span className="italic text-amber-700 font-light">purpose.</span>
               </h2>
               <p className="text-lg text-stone-600 font-light leading-relaxed">
                 Behind our foundation stands a visionary leader. With deep prior experience in the Reliance Group, they gathered a dedicated team in 1999 to nurture a sanctuary of faith in Bhandup. 
               </p>
               <p className="text-lg text-stone-600 font-light leading-relaxed">
                 Driven by a vision that stretches far beyond religious boundaries, they understood that true devotion is incomplete without service to humanity.
               </p>
             </div>
          </div>
        </section>

        {/* Jeevan Aadhar Expansion */}
        <section className="prose prose-lg md:prose-xl prose-stone max-w-none prose-headings:font-serif prose-p:font-light prose-p:leading-relaxed">
          <p>
            In 2017, inspired by our founder's broader vision, we realized our impact could go even further. We launched <strong className="font-semibold text-amber-700">Shri Sai Bhajan Jeevan Aadhar</strong>.
          </p>
          <p>
            This was a natural evolution of our roots. We expanded to embrace active social service, aiming to become a pillar of support for the community. Today, our initiatives stretch into health checkups, educational support, environmental sustainability, and skill development programs. We strive to turn the devotion we feel inside the temple into actionable compassion out in the world.
          </p>
        </section>

        {/* Closing Quote */}
        <section className="text-center pt-16">
          <div className="w-16 h-1 bg-orange-200 mx-auto mb-12"></div>
           <h2 className="text-2xl md:text-4xl font-serif text-stone-800 leading-relaxed italic font-light max-w-3xl mx-auto">
              "We are a registered institution, but more importantly, we are a family. Through every Palkhi, every Bhandara, and every blood donation camp, we aim to inspire collective growth and harmony."
           </h2>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
