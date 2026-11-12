import React, { useState, useEffect } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import DevotionalAudioSanctuary from '../components/DevotionalAudioSanctuary';
import { useTranslation } from 'react-i18next';
import { Calendar, MapPin, Clock, Sparkles, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const EventsPageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Upcoming Events', 'Key religious events of Shri Sai Bhajan Sanskrutik Mandal: Sai Parayan, Sai Sheedha, Sai Palkhi, and Sai Bhandara.');
  const lang = i18n.language || 'en';
  const location = useLocation();

  const [selectedYear, setSelectedYear] = useState('ALL');

  useEffect(() => {
    if (location.hash === '#audio' || location.pathname.includes('/audio')) {
      const el = document.getElementById('audio');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location]);

  const allEvents = [
    {
      id: 1,
      year: '2026',
      month: 'AUG',
      day: '15',
      fullDate: 'August 15, 2026',
      titleEn: 'SAI PARAYAN START OF PALKHI',
      titleMr: 'श्री साई चरित्र पारायण व पालखी आरंभ',
      time: '08:00 AM onwards',
      location: 'Shri Sai Mandir, Ganesh Nagar, Bhandup (W), Mumbai',
      category: 'Religious Ritual',
      descEn: 'Auspicious commencement of the complete Shri Sai Satcharitra holy recitation marking the spiritual preparation and blessings for the annual Palkhi Yatra.',
      descMr: '२७व्या वार्षिक पदयात्रेच्या मंगल संकल्पनेसाठी श्री साई सत्चरित्र ग्रंथाचे सामूहिक पारायण आणि पालखी संकल्प पूजन.'
    },
    {
      id: 2,
      year: '2026',
      month: 'OCT',
      day: '11',
      fullDate: 'October 11, 2026',
      titleEn: 'SAI SHEEDHA COLLECTION',
      titleMr: 'साई शिधा संकलन व अन्नदान निधी',
      time: '09:00 AM - 08:00 PM',
      location: 'Mandal Central Office, Bhandup & Multiple Collection Centers',
      category: 'Community Seva',
      descEn: 'Collection of foodgrains, wheat flour, rice, pulses, cooking oil, spices, and groceries voluntarily donated by households for feeding 15,000+ padyatris.',
      descMr: 'पदयात्रेदरम्यान १५,०००+ पदयात्रींच्या ९ दिवसांच्या अन्नाची आणि चहा-नाश्त्याची सोय करण्यासाठी घरोघरी जाऊन धान्याची शिधा गोळा करणे.'
    },
    {
      id: 3,
      year: '2026',
      month: 'DEC',
      day: '23',
      fullDate: 'December 23, 2026',
      titleEn: 'SAI PALKHI PADAYATRA PRASHTHAN',
      titleMr: '२७वी श्री साई पालखी पदयात्रा प्रस्थान',
      time: '04:00 AM (Kakad Aarti) • 08:00 AM (Departure)',
      location: 'Bhandup (Mumbai) to Shirdi Samadhi Mandir',
      category: 'Annual Pilgrimage',
      descEn: 'The flag-off of Mumbai’s grandest foot pilgrimage to Shirdi. 15,000+ devotees traverse 240+ km across Kasara Ghat with dhol, tasha, lezim, and devotional singing.',
      descMr: 'भांडुप येथून शिर्डीकडे निघणारी महाकाय पदयात्रा. 15000 हून अधिक भाविक, ढोल-ताशा, लेझीम आणि "साई राम" च्या जयघोषात २४० किमीचे अंतर पायी पार करतात.'
    },
    {
      id: 4,
      year: '2027',
      month: 'JAN',
      day: '09',
      fullDate: 'January 9, 2027',
      titleEn: 'GRAND SAI BHANDARA (MAHAPRASAD)',
      titleMr: 'भव्य साई भंडारा (महाप्रसाद वाटप)',
      time: '12:00 PM to 12:00 AM',
      location: 'Ganesh Nagar Grounds, Bhandup (W), Mumbai',
      category: 'Maha Annadaan',
      descEn: 'Culmination of the pilgrimage with a massive community feast. Over 1,50,000+ citizens, devotees, and underprivileged families receive freshly prepared divine Mahaprasad.',
      descMr: 'पदयात्रेच्या सांगतेनंतर आयोजित केलेला मुंबईतील भव्य महाप्रसाद भंडारा. १,५०,००० पेक्षा जास्त नागरिक आणि भाविकांना अन्नदान केले जाते.'
    }
  ];

  const filteredEvents = selectedYear === 'ALL' 
    ? allEvents 
    : allEvents.filter(e => e.year === selectedYear);

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />

      <main className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-5xl flex-grow space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-3 block">
            Sacred Calendar • 2026 - 2027
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-6">
            {t('nav.events', 'Upcoming Events')}
          </h1>
          <p className="text-stone-600 font-light text-base md:text-lg leading-relaxed">
            {lang === 'mr' 
              ? 'श्री साईबाबांच्या कृपेने आयोजित होणारे आगामी मंगल धार्मिक उत्सव, शिधा संकलन आणि पदयात्रेची दिनदर्शिका.'
              : lang === 'hi'
              ? 'श्री साईबाबा के पावन आशीर्वाद से आयोजित होने वाले आगामी धार्मिक अनुष्ठान एवं पदयात्रा की समय-सारणी।'
              : 'Join us across our four principal spiritual milestones. Mark your calendar and participate with devotion and seva.'}
          </p>

          {/* Year Filter Pills */}
          <div className="flex justify-center gap-2 mt-8">
            {['ALL', '2026', '2027'].map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedYear === year
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                {year === 'ALL' ? 'All Events' : `Year ${year}`}
              </button>
            ))}
          </div>
        </div>

        {/* Eventbrite-Style Event Cards */}
        <div className="space-y-6">
          {filteredEvents.map((evt) => (
            <div 
              key={evt.id} 
              className="bg-white rounded-3xl border border-orange-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col md:flex-row group hover:border-orange-300"
            >
              {/* Date Badge */}
              <div className="bg-gradient-to-br from-orange-600 to-amber-600 text-white p-6 md:w-44 flex flex-col items-center justify-center text-center shrink-0">
                <span className="text-xs font-bold tracking-widest uppercase text-orange-200">{evt.month}</span>
                <span className="text-4xl md:text-5xl font-serif font-black my-1">{evt.day}</span>
                <span className="text-xs font-semibold bg-white/20 px-3 py-0.5 rounded-full">{evt.year}</span>
              </div>

              {/* Event Content */}
              <div className="p-6 md:p-8 flex-grow space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                      {evt.category}
                    </span>
                    <span className="text-xs text-stone-400 font-mono">
                      {evt.fullDate}
                    </span>
                  </div>

                  <h3 className="text-xl md:text-2xl font-serif font-bold text-stone-900 group-hover:text-orange-700 transition-colors">
                    {lang === 'mr' ? evt.titleMr : evt.titleEn}
                  </h3>

                  <p className="text-stone-600 text-sm font-light leading-relaxed mt-2">
                    {lang === 'mr' ? evt.descMr : evt.descEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
                  <div className="flex items-center gap-1.5">
                    <Clock size={15} className="text-orange-500" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={15} className="text-orange-500" />
                    <span>{evt.location}</span>
                  </div>
                  {evt.id === 3 && (
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-1 font-bold text-orange-600 hover:text-orange-700 underline text-xs"
                    >
                      Register Now →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sai Baba Aarti & Akrawachan Audio Player (Devotional Audio Sanctuary) */}
        <DevotionalAudioSanctuary id="audio" />
      </main>

      <FooterV2 />
    </div>
  );
};

export default EventsPageV2;
