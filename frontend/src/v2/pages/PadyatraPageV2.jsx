import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Sun,
  Moon,
  Coffee,
  Heart,
  Music,
  Shield,
  Sparkles,
  MapPin,
  HeartPulse,
  HandHeart,
  Download
} from 'lucide-react';
import { getPadyatraContent } from './padyatraData';

const routineIcons = [Clock, Sun, MapPin, Coffee, Heart, Music, Moon, Shield];

const PadyatraPageV2 = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';
  const c = getPadyatraContent(lang);

  useSEO(c.seo.title, c.seo.description);

  // Schedule slider state
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  const scheduleList = c.schedule.days;
  const currentSchedule = scheduleList[activeDayIndex] || scheduleList[0];

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />

      <main className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-5xl flex-grow space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-3 block">
            {c.header.badge}
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-orange-700 mb-6">
            {c.header.title}
          </h1>
          <h2 className="text-xl md:text-2xl font-serif text-stone-700 font-light leading-relaxed">
            {c.header.subtitle}
          </h2>

          {/* Download Official PDF brochure in 3 languages */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <Download size={14} className="text-orange-700" />
              {lang === 'mr' ? 'माहिती पत्रक PDF डाउनलोड करा:' : lang === 'hi' ? 'विवरण पत्र PDF डाउनलोड करें:' : 'Download Brochure PDF:'}
            </span>
            <a
              href="/docs/shri_sai_palkhi_padyatra_info_marathi.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Shri_Sai_Palkhi_Padyatra_Info_Marathi.pdf"
              className="px-3.5 py-1.5 rounded-full bg-white border border-stone-300 hover:border-orange-500 hover:text-orange-700 text-xs font-semibold shadow-xs transition"
            >
              📄 मराठी (PDF)
            </a>
            <a
              href="/docs/shri_sai_palkhi_padyatra_info_hindi.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Shri_Sai_Palkhi_Padyatra_Info_Hindi.pdf"
              className="px-3.5 py-1.5 rounded-full bg-white border border-stone-300 hover:border-orange-500 hover:text-orange-700 text-xs font-semibold shadow-xs transition"
            >
              📄 हिन्दी (PDF)
            </a>
            <a
              href="/docs/shri_sai_palkhi_padyatra_info_english.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Shri_Sai_Palkhi_Padyatra_Info_English.pdf"
              className="px-3.5 py-1.5 rounded-full bg-white border border-stone-300 hover:border-orange-500 hover:text-orange-700 text-xs font-semibold shadow-xs transition"
            >
              📄 English (PDF)
            </a>
          </div>
        </div>

        {/* Overview Card */}
        <div className="bg-white p-6 md:p-12 rounded-3xl shadow-sm border border-stone-100 space-y-6 text-stone-700 font-light text-base md:text-lg leading-relaxed">
          <p>{c.overview.p1}</p>
          <p>{c.overview.p2}</p>
          <p>{c.overview.p3}</p>
        </div>

        {/* Purpose Section - Full Titles */}
        <div className="space-y-6">
          <div className="text-center">
            <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-2 block">
              {c.purpose.badge}
            </span>
            <h3 className="text-3xl md:text-4xl font-serif text-stone-900">
              {c.purpose.title}
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Card 1: Sarva Dharma Sadbhavna Yatra */}
            <div className="bg-white p-8 rounded-3xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-5">
                <Sparkles size={24} />
              </div>
              <h4 className="text-2xl font-serif text-orange-800 mb-3">
                {c.purpose.card1.title}
              </h4>
              <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
                {c.purpose.card1.desc}
              </p>
            </div>

            {/* Card 2: Vyasan Mukti Abhiyan */}
            <div className="bg-white p-8 rounded-3xl border border-amber-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-5">
                <HeartPulse size={24} />
              </div>
              <h4 className="text-2xl font-serif text-amber-800 mb-3">
                {c.purpose.card2.title}
              </h4>
              <p className="text-stone-600 font-light leading-relaxed text-sm md:text-base">
                {c.purpose.card2.desc}
              </p>
            </div>
          </div>
        </div>

        {/* Section: How our day goes in the Palkhi */}
        <div className="bg-gradient-to-b from-stone-50 to-orange-50/40 p-6 md:p-12 rounded-[2.5rem] border border-orange-100 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-2 block">
              {c.routine.badge}
            </span>
            <h3 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">
              {c.routine.title}
            </h3>
            <p className="text-stone-600 font-light text-sm md:text-base">
              {c.routine.subtitle}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {c.routine.items.map((item, idx) => {
              const IconComp = routineIcons[idx] || Clock;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4 hover:border-orange-300 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                    <IconComp size={22} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                        {item.time}
                      </span>
                      <h4 className="font-serif font-bold text-stone-900 text-base md:text-lg">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-stone-600 text-xs md:text-sm font-light leading-relaxed">
                      {item.desc}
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
                {c.schedule.badge}
              </span>
              <h3 className="text-3xl md:text-4xl font-serif text-stone-900">
                {c.schedule.title}
              </h3>
            </div>

            {/* Slider Navigation Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setActiveDayIndex((prev) => (prev > 0 ? prev - 1 : scheduleList.length - 1))
                }
                className="w-10 h-10 rounded-full bg-stone-100 hover:bg-orange-600 hover:text-white flex items-center justify-center transition-colors text-stone-700"
                aria-label="Previous day"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-semibold text-stone-600 px-2 font-mono">
                {c.schedule.dayLabel} {currentSchedule.dayNum} / {scheduleList.length}
              </span>
              <button
                onClick={() =>
                  setActiveDayIndex((prev) => (prev < scheduleList.length - 1 ? prev + 1 : 0))
                }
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
                {c.schedule.dayLabel} {item.dayNum}: {item.date}
              </button>
            ))}
          </div>

          {/* Active Schedule Card Banner */}
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-3xl p-6 md:p-10 shadow-lg relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-4">
                <div>
                  <span className="text-orange-100 text-xs font-bold uppercase tracking-widest block">
                    {c.schedule.stageLabel} {currentSchedule.dayNum}
                  </span>
                  <h4 className="text-2xl md:text-4xl font-serif font-bold">
                    {currentSchedule.date}
                  </h4>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold uppercase tracking-wider">
                  {c.schedule.distanceLabel}: {currentSchedule.distance}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-black/15 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-amber-200 flex items-center gap-1.5">
                    <Sun size={14} /> {c.schedule.morningRouteLabel}
                  </span>
                  <p className="text-sm md:text-base leading-relaxed font-light">
                    {currentSchedule.dayRoute}
                  </p>
                </div>

                <div className="bg-black/15 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-amber-200 flex items-center gap-1.5">
                    <Moon size={14} /> {c.schedule.eveningRouteLabel}
                  </span>
                  <p className="text-sm md:text-base leading-relaxed font-light">
                    {currentSchedule.nightRoute}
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
              {c.gratitude.omSaiRam}
            </h4>
          </div>

          <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">
            {c.gratitude.title}
          </h2>
          <p className="text-stone-600 font-light max-w-3xl mx-auto text-base md:text-lg leading-relaxed mb-10">
            {c.gratitude.desc}
          </p>

          {/* Quick links to Sahkarya Mandal & Helping Hands */}
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <Link
              to="/v2/sahkarya"
              className="px-6 py-2.5 rounded-full bg-white text-orange-800 border border-orange-300 font-semibold text-sm hover:bg-orange-100 transition shadow-sm"
            >
              {c.gratitude.sahkaryaBtn}
            </Link>
            <Link
              to="/v2/activities"
              className="px-6 py-2.5 rounded-full bg-white text-orange-800 border border-orange-300 font-semibold text-sm hover:bg-orange-100 transition shadow-sm"
            >
              {c.gratitude.helpingHandsBtn}
            </Link>
          </div>

          {/* Emotional Couplet */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-orange-200 max-w-2xl mx-auto shadow-sm">
            <p className="text-lg md:text-xl font-serif text-stone-800 italic mb-2">
              {c.gratitude.quote}
            </p>
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
              {c.gratitude.author}
            </span>
          </div>
        </div>

        {/* Big Padyatra Registration CTA Button */}
        <div className="text-center py-6">
          <div className="bg-stone-900 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="px-3.5 py-1 rounded-full bg-orange-600 text-white text-xs font-bold uppercase tracking-widest inline-block">
                {c.cta.badge}
              </span>
              <h3 className="text-3xl md:text-5xl font-serif">
                {c.cta.title}
              </h3>
              <p className="text-stone-300 font-light text-base leading-relaxed">
                {c.cta.desc}
              </p>
              <div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1"
                >
                  <span>{c.cta.btn}</span>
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
