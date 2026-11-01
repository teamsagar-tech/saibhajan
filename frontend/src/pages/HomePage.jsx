import { useEffect, useState } from 'react';
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HomePage = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    document.title = "Home - Shri Sai Bhajan Sanskrutik Mandal";
    fetch('/api/website/pages/home')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setContent(data.data);
        }
      })
      .catch(err => console.error("Error fetching home content", err));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col selection:bg-orange-200 text-stone-800">
      <Navbar />

      {/* Hero Section: Editorial & Warm */}
      <div className="relative w-full min-h-[85vh] flex flex-col justify-center items-center overflow-hidden">
        {/* Soft textured background */}
        <div className="absolute inset-0 bg-[#FDFBF7] z-0"></div>
        <div className="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] mix-blend-overlay z-0"></div>
        
        {/* Floating image compositions */}
        <div className="absolute top-1/2 -translate-y-1/2 left-[5%] md:left-[10%] w-[250px] md:w-[350px] h-[350px] md:h-[450px] rounded-[2rem] overflow-hidden shadow-2xl z-10 transform -rotate-3 opacity-90 hidden lg:block border-8 border-white">
          <img src={content?.heroImage || "/hero_saibaba.jpg"} alt="Sai Baba" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-orange-900/10 mix-blend-multiply"></div>
        </div>
        
        <div className="absolute top-1/2 -translate-y-1/2 right-[5%] md:right-[10%] w-[250px] md:w-[350px] h-[350px] md:h-[450px] rounded-[2rem] overflow-hidden shadow-2xl z-10 transform rotate-3 opacity-90 hidden lg:block border-8 border-white">
          <img src="/darshan_view.jpg" alt="Live Darshan" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-amber-900/10 mix-blend-multiply"></div>
        </div>

        {/* Center Content */}
        <div className="relative z-20 text-center px-6 max-w-4xl mx-auto flex flex-col items-center">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-white shadow-xl flex items-center justify-center mb-8 border border-orange-100">
            <span className="text-4xl md:text-6xl text-orange-600 font-serif">ॐ</span>
          </div>
          <span className="text-orange-700 font-medium tracking-[0.2em] uppercase text-sm mb-6 block">
            {content?.heroSubtitle || "Welcome to our family"}
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold font-serif text-stone-900 mb-8 leading-[1.1]">
            {content?.heroTitle ? (
              <span dangerouslySetInnerHTML={{ __html: content.heroTitle }}></span>
            ) : (
              <>Walk with us in <span className="italic text-orange-700 font-light">devotion.</span></>
            )}
          </h1>
          <p className="text-lg md:text-xl text-stone-600 font-light mb-12 max-w-2xl mx-auto leading-relaxed">
            Since 1999, Shri Sai Bhajan Sanskrutik Mandal has been a home for seekers, organizing the grand Shirdi Padayatra and serving the community with open hearts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
             <Link to="/register" className="px-10 py-4 bg-orange-700 hover:bg-orange-800 text-white rounded-full font-medium transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
               Join the Padayatra 2026
             </Link>
             <Link to="/about" className="px-10 py-4 bg-white hover:bg-stone-50 text-stone-800 rounded-full font-medium transition-all border border-stone-200 shadow-sm">
               Read our Story
             </Link>
          </div>
        </div>
      </div>

      {/* A heartfelt quote section (Motto) & Page 16 Foundation Summary */}
      <section className="py-20 md:py-24 bg-white border-y border-stone-100 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-12 bg-orange-400"></div>
        <div className="container mx-auto px-6 max-w-5xl text-center space-y-10">
           {/* Motto Section */}
           <div className="space-y-4">
             <span className="text-orange-600 font-bold tracking-widest uppercase text-xs block">
               Our Purpose • आमचे ध्येय
             </span>
             <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-stone-900 leading-tight italic font-light">
               "Devotion in Every Heart, Seva in Every Action, Humanity Above All."
             </h2>
             <p className="text-stone-500 font-medium text-sm md:text-base tracking-wide">
               प्रत्येक हृदयात भक्ती, प्रत्येक कृतीत सेवा, मानवता सर्वोपरी.
             </p>
           </div>

           {/* Page 16 Foundation Summary */}
           <div className="bg-gradient-to-b from-[#FFFDF9] to-[#FFF7ED] border border-orange-200/80 rounded-3xl p-8 md:p-12 shadow-sm text-left max-w-4xl mx-auto space-y-6">
             <div className="inline-flex items-center gap-2 bg-orange-100/90 text-orange-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-orange-200">
               <span className="w-2 h-2 rounded-full bg-orange-600"></span>
               About Shri Sai Bhajan Sanskrutik Mandal • सेवाप्रवास
             </div>

             <div className="space-y-4 text-stone-700 font-light leading-relaxed text-base md:text-lg">
               <p>
                 With the divine blessings of <strong>Sachchidanand Sadguru Sainath Maharaj</strong>, Shree Sai Bhajan Sanskrutik Mandal, Bhandup, began its journey in 1999 with a vision to unite Sai devotees through faith, devotion and selfless service. What started as a humble gathering of devotees has grown into a vibrant community dedicated to spreading Sai Baba’s timeless message of <em>Shraddha, Saburi and Humanity</em>.
               </p>
               <p>
                 Through our annual <strong>Shri Sai Palkhi Padyatra to Shirdi</strong>, Sai Bhandara, devotional bhajans, Sai Charitra Parayan and social welfare initiatives, we strive to bring people together beyond differences and serve society with compassion.
               </p>
             </div>

             {/* Marathi Summary from Page 16 */}
             <div className="pt-6 border-t border-orange-200/60 space-y-3 text-stone-800 font-normal leading-relaxed text-sm md:text-base font-serif">
               <p>
                 सच्चिदानंद सद्गुरु साईनाथ महाराजांच्या दिव्य आशीर्वादाने, श्री साई भजन सांस्कृतिक मंडळ, भांडुप, यांचा सेवाप्रवास १९९९ मध्ये साईभक्तांना श्रद्धा, भक्ती आणि निःस्वार्थ सेवेच्या माध्यमातून एकत्र आणण्याच्या ध्येयाने सुरू झाला. मोजक्या भक्तांपासून सुरू झालेला हा प्रवास आज साईबाबांच्या श्रद्धा, सबुरी आणि मानवतेच्या शिकवणीचा प्रसार करणाऱ्या एका भक्तिमय परिवारात विस्तारला आहे.
               </p>
               <p>
                 वार्षिक श्री साई पालखी पदयात्रा, साई भंडारा, साई भजन, साई चरित्र पारायण आणि विविध सामाजिक उपक्रमांच्या माध्यमातून आम्ही समाजात एकता, बंधुभाव आणि सेवाभाव रुजवण्याचा प्रयत्न करतो.
               </p>
             </div>

             <div className="pt-4 flex flex-wrap items-center gap-4">
               <Link 
                 to="/about" 
                 className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-orange-700 hover:bg-orange-800 text-white font-medium text-sm transition-all shadow-md hover:shadow-lg"
               >
                 <span>Explore Our History & Journey (इतिहास)</span>
                 <ChevronRight className="w-4 h-4" />
               </Link>
               <Link 
                 to="/register" 
                 className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-sm transition-all shadow-md"
               >
                 <span>Padayatra Registration (नोंदणी)</span>
               </Link>
             </div>
           </div>
        </div>
      </section>

      {/* Main Content Area - Editorial Layout */}
      <div className="container mx-auto px-6 py-24 max-w-7xl flex-grow space-y-32">
        
        {/* Featured Journey */}
        <section className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2 space-y-8">
            <span className="text-orange-600 font-bold tracking-widest uppercase text-xs">
              {content?.journeySubtitle || "The Sacred Journey"}
            </span>
            <h2 className="text-4xl md:text-6xl font-serif text-stone-900 leading-tight">
              {content?.journeyTitle ? (
                <span dangerouslySetInnerHTML={{ __html: content.journeyTitle }}></span>
              ) : (
                <>A thousand steps of <span className="italic text-stone-500">faith.</span></>
              )}
            </h2>
            <p className="text-xl text-stone-600 font-light leading-relaxed">
              {content?.journeyText1 || content?.introText || "Every year on December 23rd, our family of over 1,200 devotees embarks on an eight-day foot pilgrimage from Bhandup to the Shirdi Sai Mandir."}
            </p>
            {content?.journeyText2 ? (
              <p className="text-lg text-stone-500 font-light leading-relaxed mt-4">
                {content.journeyText2}
              </p>
            ) : !content?.journeyText1 && (
              <p className="text-lg text-stone-500 font-light leading-relaxed mt-4">
                It is not just a walk; it is a profound spiritual experience where barriers dissolve, and we walk as one breathing entity towards divine grace. After the journey, we gather hundreds of thousands for the grand Sai Bhandara.
              </p>
            )}
            <Link to="/activities" className="inline-flex items-center gap-3 text-orange-700 font-bold hover:text-orange-800 transition-colors uppercase tracking-wider text-sm mt-4">
              Explore Our Activities <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:w-1/2 relative">
             <div className="absolute -inset-4 bg-orange-100 rounded-[3rem] -z-10 transform rotate-3"></div>
             <img src="/hero_saibaba.jpg" alt="Padayatra Journey" className="rounded-[2.5rem] shadow-2xl w-full h-[600px] object-cover" />
          </div>
        </section>

        {/* Community Service */}
        <section className="flex flex-col lg:flex-row-reverse items-center gap-16">
          <div className="lg:w-1/2 space-y-8 lg:pl-12">
            <span className="text-amber-600 font-bold tracking-widest uppercase text-xs">
              {content?.communitySubtitle || "Sai Bhajan Jeevan Aadhar"}
            </span>
            <h2 className="text-4xl md:text-6xl font-serif text-stone-900 leading-tight">
              {content?.communityTitle ? (
                <span dangerouslySetInnerHTML={{ __html: content.communityTitle }}></span>
              ) : (
                <>Devotion in <span className="italic text-stone-500">action.</span></>
              )}
            </h2>
            <p className="text-xl text-stone-600 font-light leading-relaxed">
              {content?.communityText1 || "True devotion extends beyond the temple walls. In 2017, we expanded our roots into active social service to support the community that surrounds us."}
            </p>
            <p className="text-lg text-stone-500 font-light leading-relaxed">
              {content?.communityText2 || "From organizing crucial blood donation camps and health checkups, to supporting education and environmental sustainability—we believe that serving humanity is the highest form of worship."}
            </p>
            <Link to="/about" className="inline-flex items-center gap-3 text-amber-700 font-bold hover:text-amber-800 transition-colors uppercase tracking-wider text-sm mt-4">
              Read Our Story <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:w-1/2 relative grid grid-cols-2 gap-4">
             <img src="/darshan_view.jpg" alt="Community Service" className="rounded-[2rem] shadow-xl w-full h-[400px] object-cover mt-12" />
             <img src="/hero_saibaba.jpg" alt="Community Service" className="rounded-[2rem] shadow-xl w-full h-[300px] object-cover" />
          </div>
        </section>

        {/* Latest Updates - Minimalist */}
        <section className="bg-stone-900 text-stone-50 rounded-[3rem] p-12 md:p-24 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] mix-blend-overlay"></div>
          <div className="relative z-10 grid lg:grid-cols-3 gap-16">
             <div className="lg:col-span-1 space-y-6">
                <h2 className="text-4xl md:text-5xl font-serif mb-6 leading-tight">
                  {content?.journalTitle ? (
                    <span dangerouslySetInnerHTML={{ __html: content.journalTitle }}></span>
                  ) : (
                    <>Journal &<br/><i className="text-stone-400">Updates</i></>
                  )}
                </h2>
                <p className="text-stone-400 font-light leading-relaxed mb-8">
                  {content?.journalText || "Stay connected with our latest events, announcements, and preparations for the upcoming Padayatra."}
                </p>
                <Link to="/contact" className="px-8 py-3 border border-stone-500 hover:border-white rounded-full transition-colors inline-block text-sm uppercase tracking-widest">
                  Contact Us
                </Link>
             </div>
             <div className="lg:col-span-2 space-y-8">
                {content?.updates && content.updates.length > 0 ? (
                  content.updates.map((update, idx) => (
                    <div key={idx} className={`group ${idx !== content.updates.length - 1 ? 'border-b border-stone-700 pb-8' : 'pb-4'} cursor-pointer`}>
                       <p className="text-stone-500 text-sm mb-3 font-medium tracking-widest uppercase">{update.date}</p>
                       <h3 className="text-2xl font-serif group-hover:text-orange-400 transition-colors">{update.title}</h3>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="group border-b border-stone-700 pb-8 cursor-pointer">
                       <p className="text-stone-500 text-sm mb-3 font-medium tracking-widest uppercase">August 25, 2026</p>
                       <h3 className="text-2xl font-serif group-hover:text-orange-400 transition-colors">Preparations for the 15th Annual Bhandup to Shirdi Padayatra have officially begun.</h3>
                    </div>
                    <div className="group border-b border-stone-700 pb-8 cursor-pointer">
                       <p className="text-stone-500 text-sm mb-3 font-medium tracking-widest uppercase">August 10, 2026</p>
                       <h3 className="text-2xl font-serif group-hover:text-orange-400 transition-colors">A heartfelt thank you to everyone who participated in the Ganesh Nagar blood donation camp.</h3>
                    </div>
                    <div className="group pb-4 cursor-pointer">
                       <p className="text-stone-500 text-sm mb-3 font-medium tracking-widest uppercase">July 28, 2026</p>
                       <h3 className="text-2xl font-serif group-hover:text-orange-400 transition-colors">New traditional Bhajan instruments donated by devotees to elevate our Thursday gatherings.</h3>
                    </div>
                  </>
                )}
             </div>
          </div>
        </section>

      </div>

      <Footer />
    </div>
  );
};

export default HomePage;
