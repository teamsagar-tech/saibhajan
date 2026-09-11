import { useEffect } from 'react';
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ActivitiesPage = () => {
  useEffect(() => {
    document.title = "Our Activities - Shree Sai Bhajan Sanskrutik Mandal";
  }, []);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col selection:bg-amber-200 text-stone-800">
      <Navbar />
      
      {/* Editorial Header */}
      <div className="pt-24 pb-16 container mx-auto px-6 max-w-4xl text-center">
        <span className="text-amber-700 font-bold tracking-widest uppercase text-xs mb-6 block">Our Devotion in Action</span>
        <h1 className="text-5xl md:text-7xl font-bold font-serif text-stone-900 mb-8 leading-[1.1]">
          Journeys of <span className="italic text-stone-500 font-light">grace.</span>
        </h1>
        <p className="text-lg md:text-xl text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
          Discover the spiritual milestones and social welfare programs that define the heartbeat of Shree Sai Bhajan Sanskrutik Mandal.
        </p>
      </div>

      {/* Main Content Area - Alternating Editorial Blocks */}
      <main className="container mx-auto px-6 py-12 max-w-6xl flex-grow space-y-32 mb-24">
        
        {/* 1. Shree Sai Palki Siddha */}
        <section className="flex flex-col md:flex-row items-center gap-12 md:gap-24 group">
          <div className="w-full md:w-1/2 order-2 md:order-1 relative">
            <div className="absolute inset-0 bg-orange-100 rounded-[3rem] transform -rotate-3 transition-transform duration-700 group-hover:-rotate-6 -z-10"></div>
            <img src="/darshan_view.jpg" alt="Sai Palki Siddha" className="w-full h-[500px] object-cover rounded-[2.5rem] shadow-xl border-4 border-white" />
          </div>
          <div className="w-full md:w-1/2 order-1 md:order-2 space-y-6">
            <span className="text-4xl text-orange-200 font-serif font-bold opacity-50 block mb-2">01.</span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              Shree Sai <br/><span className="italic text-stone-500 font-light">Palki Siddha</span>
            </h2>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              This is a deeply sacred process rooted in the teachings of "Sai Charitra". Members of our institution walk door to door with humility, asking for grocery essentials for the Sai Bhandara. 
            </p>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              This humble act strips away ego, fosters profound community participation, and reminds us that every grain offered with love contributes to the divine feast.
            </p>
          </div>
        </section>

        {/* 2. Shree Sai Palki */}
        <section className="flex flex-col md:flex-row items-center gap-12 md:gap-24 group">
          <div className="w-full md:w-1/2 space-y-6">
            <span className="text-4xl text-amber-200 font-serif font-bold opacity-50 block mb-2">02.</span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              The Annual <br/><span className="italic text-stone-500 font-light">Sai Palki</span>
            </h2>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              Celebrated every year on December 23rd, this is the cornerstone of our devotion. Thousands of Sai devotees embark on an eight-day foot pilgrimage from Bhandup to the Shirdi Sai Mandir.
            </p>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              Over 1,200 devotees walk together, covering approximately 40 kilometers each day. With scheduled halts for meals and rest, the journey is a moving temple—a test of endurance transformed into pure spiritual ecstasy.
            </p>
          </div>
          <div className="w-full md:w-1/2 relative">
            <div className="absolute inset-0 bg-amber-100 rounded-[3rem] transform rotate-3 transition-transform duration-700 group-hover:rotate-6 -z-10"></div>
            <img src="/hero_saibaba.jpg" alt="Shree Sai Palki" className="w-full h-[500px] object-cover rounded-[2.5rem] shadow-xl border-4 border-white object-top" />
          </div>
        </section>

        {/* 3. Shree Sai Bhandara */}
        <section className="flex flex-col md:flex-row items-center gap-12 md:gap-24 group">
          <div className="w-full md:w-1/2 order-2 md:order-1 relative">
            <div className="absolute inset-0 bg-stone-200 rounded-[3rem] transform -rotate-3 transition-transform duration-700 group-hover:-rotate-6 -z-10"></div>
            <img src="/darshan_view.jpg" alt="Sai Bhandara" className="w-full h-[500px] object-cover rounded-[2.5rem] shadow-xl border-4 border-white" />
          </div>
          <div className="w-full md:w-1/2 order-1 md:order-2 space-y-6">
            <span className="text-4xl text-stone-300 font-serif font-bold opacity-50 block mb-2">03.</span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              The Grand <br/><span className="italic text-stone-500 font-light">Sai Bhandara</span>
            </h2>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              Upon the magnificent return of the Sai Palki procession, we host the grand Sai Bhandara. It is a breathtaking sight of unity and grace.
            </p>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              Hundreds of thousands of devotees from across Mumbai gather at our premises. They come for the Palki darshan and stay to partake in the Maha Prasad (sacred meal). In this vast gathering, everyone is equal under the loving gaze of Sai Baba.
            </p>
          </div>
        </section>


      </main>

      <Footer />
    </div>
  );
};

export default ActivitiesPage;
