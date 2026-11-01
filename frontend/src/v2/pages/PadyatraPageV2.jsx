import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation, Trans } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, Sun, Moon, Coffee, Heart, Music, Shield, Sparkles, MapPin, HeartPulse, HandHeart } from 'lucide-react';

const PadyatraPageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Padyatra Information', 'Annual Shri Sai Palkhi Padyatra from Bhandup to Shirdi. Schedule, purpose, daily routine, and registration.');
  const lang = i18n.language || 'en';

  // Schedule slider state
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  const scheduleList = [
    {
      dayNum: 1,
      date: '23 December',
      dayRouteEn: 'Shri Sai Mandir, Khirade Compound, Ganesh Nagar, Bhandup (W) to Shri Saibaba Mandir, Vartaknagar, Thane',
      nightRouteEn: 'Vartaknagar, Thane to Radhekrishna Warehouse, Opp. Tata Housing (Night Stay)',
      dayRouteMr: 'श्री साई मंदिर, खिराडे कंपाऊंड, गणेश नगर, भांडुप (प.) ते श्री साईबाबा मंदिर, वर्तकनगर, ठाणे',
      nightRouteMr: 'वर्तकनगर, ठाणे ते राधेकृष्ण वेअरहाऊस, टाटा हौसिंग समोर (रात्रीचा मुक्काम)',
      distance: '24 km'
    },
    {
      dayNum: 2,
      date: '24 December',
      dayRouteEn: 'Radhekrishna Warehouse, Opp. Tata Housing to Shivsai Rain Basera Ashram Trust, Padgha',
      nightRouteEn: 'Shivsai Rain Basera Ashram, Padgha to S.S. Jondhale College, Asangaon / Shahapur (Night Stay)',
      dayRouteMr: 'राधेकृष्ण वेअरहाऊस, टाटा हौसिंग समोर ते शिवसाई रैन बसेरा आश्रम ट्रस्ट, पडघा',
      nightRouteMr: 'शिवसाई रैन बसेरा आश्रम, पडघा ते एस. एस. जोंधळे कॉलेज, आसनगाव / शहापूर (रात्रीचा मुक्काम)',
      distance: '28 km'
    },
    {
      dayNum: 3,
      date: '25 December',
      dayRouteEn: 'S.S. Jondhale College, Asangaon to Kavya Buildcon, Mumbai-Nashik Highway, Khardi',
      nightRouteEn: 'Kavya Buildcon, Khardi to Talyacha Mal, Latif Wadi, Kasara (Night Stay)',
      dayRouteMr: 'एस. एस. जोंधळे कॉलेज, आसनगाव ते काव्या बिल्डकॉन, मुंबई-नाशिक महामार्ग, खर्डी',
      nightRouteMr: 'काव्या बिल्डकॉन, खर्डी ते तळ्याचा माळ, लतीफ वाडी, कसारा (रात्रीचा मुक्काम)',
      distance: '32 km'
    },
    {
      dayNum: 4,
      date: '26 December',
      dayRouteEn: 'Talyacha Mal, Kasara Ghat climb to Omkareshwar Mahadev Mandir, Igatpuri',
      nightRouteEn: 'Omkareshwar Mandir, Igatpuri to Swaraj Hotel / Belgaon Phata, Near Lakshmi Kuber Mandir (Night Stay)',
      dayRouteMr: 'तळ्याचा माळ, कसारा घाट चढण ते श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी',
      nightRouteMr: 'श्री ओंकारेश्वर मंदिर, इगतपुरी ते स्वराज हॉटेल / बेलगाव फाटा, लक्ष्मी कुबेर मंदिराजवळ (रात्रीचा मुक्काम)',
      distance: '26 km'
    },
    {
      dayNum: 5,
      date: '27 December',
      dayRouteEn: 'Belgaon Phata to Hanuman Mandir, Pimpalgaon Mor (Noon Halt & Health Camp)',
      nightRouteEn: 'Pimpalgaon Mor to Chhatrapati Shivaji Vidyalaya, Dende Phata, Chandwad / Pandhurli (Night Stay)',
      dayRouteMr: 'बेलगाव फाटा ते हनुमान मंदिर, पिंपळगाव मोर (दुपारचा विसावा व आरोग्य शिबिर)',
      nightRouteMr: 'पिंपळगाव मोर ते छत्रपती शिवाजी विद्यालय, देंडे फाटा चांदवड / पांढुर्ली (रात्रीचा मुक्काम)',
      distance: '29 km'
    },
    {
      dayNum: 6,
      date: '28 December',
      dayRouteEn: 'Dende Phata / Pandhurli to Bandhan Lodge, Bhatuwadi, Sinnar (Midday Halt)',
      nightRouteEn: 'Bhatuwadi, Sinnar to Shri Mhalasapati Sai Niwara / Bhakt Niwas, Vavi (Night Stay)',
      dayRouteMr: 'देंडे फाटा / पांढुर्ली ते बंधन लॉज, भटुवाडी सिन्नर (दुपारचा विसावा)',
      nightRouteMr: 'भटुवाडी सिन्नर ते श्री म्हाळसापती साई निवारा / भक्त निवास, वावी (रात्रीचा मुक्काम)',
      distance: '31 km'
    },
    {
      dayNum: 7,
      date: '29 December',
      dayRouteEn: 'Shri Mhalasapati Sai Niwara, Vavi to Kawaddara Gram Panchayat Maruti Mandir',
      nightRouteEn: 'Kawaddara to Shri Autade Vidyalaya, Pohegaon (Night Stay)',
      dayRouteMr: 'श्री म्हाळसापती साई निवारा, वावी ते कवडदरा ग्रामपंचायत मारुती मंदिर',
      nightRouteMr: 'कवडदरा ते श्री औताडे विद्यालय, पोहेगांव (रात्रीचा मुक्काम)',
      distance: '27 km'
    },
    {
      dayNum: 8,
      date: '30 December',
      dayRouteEn: 'Shri Autade Vidyalaya, Pohegaon - Grand Procession entry into Holy Shirdi Shrine',
      nightRouteEn: 'Shirdi Holy Arrival, Dhwaj Pujan & Welcome by Shri Saibaba Sansthan Trust, Shirdi',
      dayRouteMr: 'श्री औताडे विद्यालय, पोहेगांव ते शिर्डी नगरीत भव्य पालखी आगमन व मिरवणूक',
      nightRouteMr: 'शिर्डी आगमन, श्री साईबाबा समाधी मंदिरात ध्वज पूजन व संस्थान स्वागत',
      distance: '18 km'
    },
    {
      dayNum: 9,
      date: '31 Dec - 1 Jan',
      dayRouteEn: 'Shri Sai Samadhi Mandir Darshan, Mahaprasad distribution, and New Year Sai Abhishek',
      nightRouteEn: 'Blessings from Sadguru Sainath Maharaj and return journey to Mumbai',
      dayRouteMr: 'श्री साई समाधी मंदिर दर्शन, महाप्रसाद वाटप व नववर्ष साई महाअभिषेक',
      nightRouteMr: 'सद्गुरु साईनाथांचे कृपाशीर्वाद घेऊन मुंबई परतीचा प्रवास',
      distance: 'Devotion'
    }
  ];

  const dailyRoutine = [
    {
      time: '3:00 AM',
      icon: Clock,
      titleEn: "Dada's Wake-up Whistle",
      titleMr: "दादांची जागृती शिटी",
      descEn: "The morning begins with Dada blowing the traditional whistle across the camps. Padyatris wake up, finish morning ablutions, and pack luggage into service trucks.",
      descMr: "सकाळी ३:०० वाजता दादांच्या शिटीच्या आवाजाने संपूर्ण शिबिर जागे होते. पदयात्री प्रातर्विधी आटोपून सामानाची वाहनात बांधणी करतात."
    },
    {
      time: '4:30 AM',
      icon: Sun,
      titleEn: "Kakad Aarti & Sai Snan",
      titleMr: "काकड आरती व साई स्नान",
      descEn: "The sacred silver Charan and Sai idol receive holy snan followed by the soul-stirring Kakad Aarti. Hot tea and freshly cooked poha / breakfast are served to everyone.",
      descMr: "साईंच्या पवित्र चरण पादुकांचे पूजन, काकड आरती आणि त्यानंतर सर्व पदयात्रींना गरम चहा व ताज्या पोह्यांचा नाश्ता दिला जातो."
    },
    {
      time: '5:30 AM',
      icon: MapPin,
      titleEn: "Palkhi Prasthan (Morning Walk)",
      titleMr: "पालखी प्रस्थान व प्रभात फेरी",
      descEn: "With shouts of 'Shri Satchidananda Sadguru Sainath Maharaj Ki Jai', saffron flags take flight. The Palkhi resumes walk along the misty highway with Sai Dhun.",
      descMr: "सच्चिदानंद सद्गुरु साईनाथ महाराज की जयच्या जयघोषात भगवे ध्वज फडकावत पालखी मार्गावर मार्गस्थ होते. भक्तिमय वातावरणात सकाळची वाटचाल सुरू होते."
    },
    {
      time: '8:30 AM',
      icon: Coffee,
      titleEn: "Morning Village Reception & Fruits",
      titleMr: "ग्रामीण स्वागत व फळ वाटप",
      descEn: "Local villagers and seva mandals along the highway welcome the Palkhi with rangoli, flower petals, fresh bananas, apples, and cold lime juice.",
      descMr: "महामार्गावरील गावकरी रांगोळ्या काढून, पुष्पवृष्टी करून पालखीचे स्वागत करतात. पदयात्रींना ताजी फळे आणि लिंबू सरबत दिले जाते."
    },
    {
      time: '12:30 PM',
      icon: Heart,
      titleEn: "Midday Halt & Mahaprasad",
      titleMr: "दुपारचा विसावा व महाप्रसाद",
      descEn: "The procession halts at designated ashrams or schools. A complete freshly prepared satvik meal (Dal, Bhat, Bhaji, Chapati, Kheer) is distributed. Devotees rest during peak afternoon sun.",
      descMr: "नियोजित आश्रम किंवा शाळांमध्ये पालखीचा दुपारचा विसावा. गरमागरम सात्विक महाप्रसाद वाटप व दुपारच्या कडक उन्हात थोडा वेळ विश्रांती."
    },
    {
      time: '3:30 PM',
      icon: Music,
      titleEn: "Afternoon Walk with Lezim & Dhol",
      titleMr: "लेझीम, ढोल-ताशा व दुपारची वाटचाल",
      descEn: "Youth volunteers and troupes lead with traditional Lezim, Dhol-Tasha, and devotional dance, invigorating pilgrims for the scenic afternoon miles.",
      descMr: "तरुण कार्यकर्त्यांचे लेझीम पथक, ढोल-ताशांच्या गजरात आणि साईनामाच्या गजरात दुपारच्या टप्प्याची वाटचाल जोमाने सुरू होते."
    },
    {
      time: '7:00 PM',
      icon: Moon,
      titleEn: "Dhoop Aarti at Evening Camp",
      titleMr: "धूप आरती व संध्या सत्संग",
      descEn: "Arrival at the night shelter venue. The evening Dhoop Aarti is performed with dhoop, agarbatti, lamps, and chorus bhajans echoing across the camp.",
      descMr: "मुक्कामाच्या ठिकाणी आगमन झाल्यावर सुगंधी धूप, दीप आणि भजनांच्या सुरात सायंकाळची धूप आरती उत्साहात संपन्न होते."
    },
    {
      time: '8:30 PM',
      icon: Shield,
      titleEn: "Dinner, Medical Care & Night Rest",
      titleMr: "भोजन, वैद्यकीय सेवा व रात्रीचा विसावा",
      descEn: "Hot dinner is served. Mandal's doctor team treats blisters and muscle strain with oil massages, hot water fomentation, and medicine before lights-out.",
      descMr: "गरम जेवणानंतर वैद्यकीय पथकातर्फे पदयात्रींच्या पायांना मसाज, मलमपट्टी आणि औषधोपचार केले जातात; त्यानंतर रात्रीची शांत झोप."
    }
  ];

  const currentSchedule = scheduleList[activeDayIndex];

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />
      
      <main className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-5xl flex-grow space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-3 block">
            Annual Pilgrimage • 23rd Dec to 31st Dec
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-orange-700 mb-6">
            {t('padyatra.title', 'Padyatra Information')}
          </h1>
          <h2 className="text-xl md:text-2xl font-serif text-stone-700 font-light leading-relaxed">
            {t('padyatra.subtitle', 'Bhandup to Shirdi — A Journey of Faith, Unity & Social Harmony')}
          </h2>
        </div>

        {/* Overview Card */}
        <div className="bg-white p-6 md:p-12 rounded-3xl shadow-sm border border-stone-100 space-y-6 text-stone-700 font-light text-base md:text-lg leading-relaxed">
          <p>
            <Trans i18nKey="padyatra.p1">
              Every year on <strong className="font-medium text-stone-900">23rd December</strong>, thousands of Sai devotees come together for the Shri Sai Palkhi Padyatra, a sacred journey from Shri Saibaba Mandir, Bhandup, Mumbai, to the Samadhi Mandir, Shirdi.
            </Trans>
          </p>
          <p>
            {t('padyatra.p2', 'The journey begins in the early hours of the morning with Kakad Aarti at 4:00 AM, followed by preparations for the Palkhi procession. By 8:00 AM, the Palkhi begins its journey, with 5,000+ devotees joining together in devotion, walking with faith and chanting the name of Sai Baba.')}
          </p>
          <p>
            {t('padyatra.p3', 'More than a pilgrimage, the Sai Palkhi Padyatra is a collective expression of faith, unity and social responsibility.')}
          </p>
        </div>

        {/* Purpose Section - Full Titles */}
        <div className="space-y-6">
          <div className="text-center">
            <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-2 block">Our Sacred Pillars</span>
            <h3 className="text-3xl md:text-4xl font-serif text-stone-900">
              {lang === 'mr' ? 'पदयात्रेचा मुख्य उद्देश' : lang === 'hi' ? 'पदयात्रा का मुख्य उद्देश्य' : 'Our Two Core Missions'}
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Card 1: Sarva Dharma Sadbhavna Yatra */}
            <div className="bg-white p-8 rounded-3xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-5">
                <Sparkles size={24} />
              </div>
              <h4 className="text-2xl font-serif text-orange-800 mb-3">
                {lang === 'mr' ? 'सर्वधर्म सद्भावना यात्रा' : lang === 'hi' ? 'सर्वधर्म सद्भावना यात्रा' : 'Sarva Dharma Sadbhavna Yatra'}
              </h4>
              <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
                {lang === 'mr' 
                  ? 'श्री साईबाबांच्या "सबका मालिक एक" या शिकवणीचा प्रसार करणे, जात-धर्म-पंथाच्या भिंती ओलांडून सर्व समाजाला एका प्रेमाच्या धाग्यात बांधणे आणि राष्ट्रीय एकात्मता दृढ करणे हा या यात्रेचा मुख्य गाभा आहे.'
                  : lang === 'hi'
                  ? 'श्री साईबाबा की "सबका मालिक एक" की शिक्षा का प्रचार, जाति-धर्म-संप्रदाय से परे सभी को प्रेम के सूत्र में बांधना और राष्ट्रीय अखंडता को मजबूत करना इस यात्रा का मुख्य संदेश है।'
                  : 'Inspired by Sai Baba’s timeless message of "Sabka Malik Ek", this pilgrimage dissolves all barriers of caste, creed, and community, fostering universal brotherhood, harmony, and mutual respect.'}
              </p>
            </div>

            {/* Card 2: Vyasan Mukti Abhiyan */}
            <div className="bg-white p-8 rounded-3xl border border-amber-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-5">
                <HeartPulse size={24} />
              </div>
              <h4 className="text-2xl font-serif text-amber-800 mb-3">
                {lang === 'mr' ? 'व्यसनमुक्ती अभियान' : lang === 'hi' ? 'व्यसनमुक्ति अभियान' : 'Vyasan Mukti Abhiyan'}
              </h4>
              <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
                {lang === 'mr' 
                  ? 'पदयात्रेदरम्यान दारू, तंबाखू, गुटखा यांसारख्या घातक व्यसनांपासून मुक्त होऊन निरोगी, चारित्र्यसंपन्न आणि संस्कारक्षम जीवन जगण्याचा संदेश दिला जातो. हजारो तरुणांना व्यसनमुक्तीची शपथ दिली जाते.'
                  : lang === 'hi'
                  ? 'पदयात्रा के दौरान शराब, तंबाकू और अन्य नशों से मुक्त होकर स्वस्थ, अनुशासित और संस्कारित जीवन जीने का संदेश दिया जाता है। हजारों युवाओं को व्यसनमुक्ति का संकल्प दिलाया जाता है।'
                  : 'Active public awareness drives along highways and rural villages discouraging alcohol, tobacco, and substance abuse, encouraging youth and families towards a disciplined, healthy, and spiritual lifestyle.'}
              </p>
            </div>
          </div>
        </div>

        {/* Section: How our day goes in the Palkhi */}
        <div className="bg-gradient-to-b from-stone-50 to-orange-50/40 p-6 md:p-12 rounded-[2.5rem] border border-orange-100 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-2 block">Pilgrim Lifestyle</span>
            <h3 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">
              {lang === 'mr' ? 'पालखीतील आमचा एक दिवस' : lang === 'hi' ? 'पालखी में हमारा एक दिन' : 'How Our Day Goes in the Palkhi'}
            </h3>
            <p className="text-stone-600 font-light text-sm md:text-base">
              {lang === 'mr' 
                ? 'सकाळी ३ च्या दादांच्या शिटीपासून रात्रीच्या मुक्कामापर्यंतचा शिस्तबद्ध, भक्तीमय व सेवाभावी प्रवास.'
                : lang === 'hi'
                ? 'सुबह ३ बजे दादा की सीटी से लेकर रात के विश्राम तक का अनुशासित और भक्तिमय सफर।'
                : 'A disciplined, uplifting 24-hour cycle of devotion, selfless service, and joyful camaraderie on the open highway.'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {dailyRoutine.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4 hover:border-orange-300 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                    <IconComp size={22} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                        {item.time}
                      </span>
                      <h4 className="font-serif font-bold text-stone-900 text-base md:text-lg">
                        {lang === 'mr' ? item.titleMr : item.titleEn}
                      </h4>
                    </div>
                    <p className="text-stone-600 text-xs md:text-sm font-light leading-relaxed">
                      {lang === 'mr' ? item.descMr : item.descEn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Padyatra Schedule: Interactive Horizontal Slider Carousel */}
        <div className="bg-white p-6 md:p-12 rounded-[2.5rem] shadow-sm border border-stone-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-2 block">
                Official Itinerary • December 2026
              </span>
              <h3 className="text-3xl md:text-4xl font-serif text-stone-900">
                {lang === 'mr' ? 'पदयात्रा दैनिक मार्ग वेळापत्रक' : lang === 'hi' ? 'पदयात्रा दैनिक मार्ग समय सारणी' : 'Padyatra Schedule 2026'}
              </h3>
            </div>

            {/* Slider Navigation Buttons */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setActiveDayIndex((prev) => (prev > 0 ? prev - 1 : scheduleList.length - 1))}
                className="w-10 h-10 rounded-full bg-stone-100 hover:bg-orange-600 hover:text-white flex items-center justify-center transition-colors text-stone-700"
                aria-label="Previous day"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-semibold text-stone-600 px-2 font-mono">
                Day {currentSchedule.dayNum} / {scheduleList.length}
              </span>
              <button 
                onClick={() => setActiveDayIndex((prev) => (prev < scheduleList.length - 1 ? prev + 1 : 0))}
                className="w-10 h-10 rounded-full bg-stone-100 hover:bg-orange-600 hover:text-white flex items-center justify-center transition-colors text-stone-700"
                aria-label="Next day"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Day selection tabs */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin">
            {scheduleList.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveDayIndex(idx)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold whitespace-nowrap transition-all ${
                  idx === activeDayIndex 
                    ? 'bg-orange-600 text-white shadow-md' 
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Day {item.dayNum}: {item.date}
              </button>
            ))}
          </div>

          {/* Active Schedule Card Banner */}
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-3xl p-6 md:p-10 shadow-lg relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-4">
                <div>
                  <span className="text-orange-100 text-xs font-bold uppercase tracking-widest block">Stage {currentSchedule.dayNum}</span>
                  <h4 className="text-2xl md:text-4xl font-serif font-bold">{currentSchedule.date}</h4>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold uppercase tracking-wider">
                  Distance: {currentSchedule.distance}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-black/15 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-amber-200 flex items-center gap-1.5">
                    <Sun size={14} /> Morning Route (सकाळची वाटचाल)
                  </span>
                  <p className="text-sm md:text-base leading-relaxed font-light">
                    {lang === 'mr' ? currentSchedule.dayRouteMr : currentSchedule.dayRouteEn}
                  </p>
                </div>

                <div className="bg-black/15 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-amber-200 flex items-center gap-1.5">
                    <Moon size={14} /> Evening Route & Night Halt (रात्रीचा मुक्काम)
                  </span>
                  <p className="text-sm md:text-base leading-relaxed font-light">
                    {lang === 'mr' ? currentSchedule.nightRouteMr : currentSchedule.nightRouteEn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gratitude Section with Folded Hands & Om Sai Ram */}
        <div className="bg-orange-50/70 p-6 md:p-12 rounded-[2.5rem] border border-orange-200 shadow-sm text-center">
          {/* Folded Hands Devotional Icon */}
          <div className="inline-flex flex-col items-center justify-center mb-6">
            <HandHeart size={56} className="text-orange-600 mb-2" />
            <h4 className="text-2xl md:text-3xl font-serif font-bold text-orange-700 tracking-wide">
              ॐ साई राम (Om Sai Ram)
            </h4>
          </div>

          <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">
            {lang === 'mr' ? 'कृतज्ञतापूर्वक आभार' : lang === 'hi' ? 'कृतज्ञतापूर्वक आभार' : 'Our Sincere Gratitude'}
          </h2>
          <p className="text-stone-600 font-light max-w-3xl mx-auto text-base md:text-lg leading-relaxed mb-10">
            {lang === 'mr'
              ? 'श्री साई पालखी पदयात्रेचे हे २५+ वर्षांचे यशस्वी आयोजन महाराष्ट्र पोलीस, बृहन्मुंबई महानगरपालिका, ठाणे महानगरपालिका, विविध देवस्थान ट्रस्ट, सामाजिक संस्था, अन्नदाते, वैद्यकीय स्वयंसेवक आणि लाखो साईभक्तांच्या अविरत सहकार्यामुळेच शक्य होते.'
              : lang === 'hi'
              ? 'श्री साई पालखी पदयात्रा का यह २५+ वर्षों का सफल आयोजन महाराष्ट्र पुलिस, मनपा, विभिन्न देवस्थान ट्रस्ट, सामाजिक संस्थाएं, अन्नदाता, चिकित्सा दल और लाखों साईभक्तों के निस्वार्थ सहयोग से ही संभव होता है।'
              : 'A journey of this scale is made possible not by one organization alone, but by the relentless devotion of Sai Sansthan Shirdi, Maharashtra Police, municipal authorities, village panchayats, doctors, and voluntary donors.'}
          </p>

          {/* Quick links to Sahkarya Mandal & Helping Hands */}
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <Link 
              to="/v2/karyakari" 
              className="px-6 py-2.5 rounded-full bg-white text-orange-800 border border-orange-300 font-semibold text-sm hover:bg-orange-100 transition shadow-sm"
            >
              सहकार्य मंडळ (Sahkarya Mandal)
            </Link>
            <Link 
              to="/v2/activities" 
              className="px-6 py-2.5 rounded-full bg-white text-orange-800 border border-orange-300 font-semibold text-sm hover:bg-orange-100 transition shadow-sm"
            >
              मदतनीस हात (Helping Hands)
            </Link>
          </div>

          {/* Emotional Marathi Couplet */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-orange-200 max-w-2xl mx-auto shadow-sm">
            <p className="text-lg md:text-xl font-serif text-stone-800 italic mb-2">
              "माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥"
            </p>
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
              — संत ज्ञानेश्वर / श्री साईबाबा
            </span>
          </div>
        </div>

        {/* Big Padyatra Registration CTA Button */}
        <div className="text-center py-6">
          <div className="bg-stone-900 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="px-3.5 py-1 rounded-full bg-orange-600 text-white text-xs font-bold uppercase tracking-widest inline-block">
                Registrations Open for 2026
              </span>
              <h3 className="text-3xl md:text-5xl font-serif">
                Join the Sacred Pilgrimage
              </h3>
              <p className="text-stone-300 font-light text-base leading-relaxed">
                Step into the divine stream of devotion. Secure your registration, ID Card pass, and bus accommodation today.
              </p>
              <div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1"
                >
                  <span>पदयात्रा नोंदणी (Padyatra Registration)</span>
                  <Sparkles size={20} />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </main>

      <FooterV2 />
    </div>
  );
};

export default PadyatraPageV2;
