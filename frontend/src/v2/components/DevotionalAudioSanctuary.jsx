import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Volume2, Music, Sparkles, Disc, SkipBack, SkipForward, Radio } from 'lucide-react';

export const audioTracksData = [
  {
    id: 1,
    titleEn: "Shri Sai Baba Akrawachan (11 Promises)",
    titleMr: "श्री साईबाबांचे ११ वचने (अकरावचन)",
    subtitle: "बाबांचे भक्तांना ११ अमर आश्वासने",
    duration: "03:11",
    src: "/audio/01_shri_saibaba_11_vachane.mp3",
    category: "वचने",
    lyricsMr: [
      "१. जो शिर्डीत पाय ठेवील, त्याचे दुःख निवारण होईल.",
      "२. समाधीच्या पायरीवर चढताच, सर्व चिंता नाहीशी होईल.",
      "३. जरी मी देहाने नसलो, तरी भक्तांसाठी मी सदैव जागा आहे.",
      "४. माझी समाधी तुमच्याशी बोलेल, तुमचा विश्वास व्यर्थ जाणार नाही.",
      "५. मी सदैव तुमच्या पाठीशी उभा आहे, हे निश्चित समजा.",
      "६. माझा जो शरण आला, त्याचा भार माझ्या शिरावर आहे.",
      "७. जो मज भजे जैसा, तया फळ तैसा.",
      "८. मी तुमच्या सर्व गरजा पूर्ण करीन, चिंता करू नका.",
      "९. माझ्या भक्ताचे कधीही अकल्याण होणार नाही.",
      "१०. माझ्याकडे या, सर्व संकटांतून मुक्त व्हा.",
      "११. धन्य तो जो साईचरणी लीन झाला."
    ],
    lyricsEn: [
      "1. No harm shall befall whoever steps on the sacred soil of Shirdi.",
      "2. Sorrow and anxiety will leave you the moment you mount the steps of my Samadhi.",
      "3. Though I have cast off this mortal frame, I shall always be alive for my devotees.",
      "4. Have faith in me; my Samadhi will speak and answer your prayers.",
      "5. I am ever with you, unseen yet always protective.",
      "6. Cast your burdens upon me, and I will joyfully bear them.",
      "7. As you surrender to me, so shall you receive divine grace.",
      "8. Never fret about sustenance; I look after all who seek refuge.",
      "9. My devotee shall never know true defeat or despair.",
      "10. Look to me, and I shall look to you.",
      "11. Blessed is he who bows his soul at Sai Baba's holy feet."
    ]
  },
  {
    id: 2,
    titleEn: "Utha Panduranga (Bhag 1)",
    titleMr: "उठा पांडुरंगा आता दर्शन द्या सकळा (भाग १)",
    subtitle: "प्रभात भूपाळी • चरण वंदन",
    duration: "01:04",
    src: "/audio/02_utha_panduranga_bhag_1.mp3",
    category: "भूपाळी",
    lyricsMr: [
      "उठा पांडुरंगा आता दर्शन द्या सकळा ।",
      "झाला अरुणोदय सरली निद्रेची वेळा ॥",
      "देवाचिये द्वारी उभा क्षणभरी । तेणे मुक्ती चारी साधियेल्या ॥"
    ]
  },
  {
    id: 3,
    titleEn: "Utha Utha Shri Sainath (Kakad Aarti)",
    titleMr: "उठा उठा श्री साईनाथ गुरू चरणी ठेवा माथा (काकड आरती)",
    subtitle: "प्रातःकालीन महाआरती",
    duration: "03:16",
    src: "/audio/03_utha_utha_shrisainath.mp3",
    category: "काकड आरती",
    lyricsMr: [
      "उठा उठा श्री साईनाथ गुरू चरणी ठेवा माथा ।",
      "कामा क्रोध मद मत्सर आटोनी द्या विसावा ॥",
      "भक्तजन आले दारी, दर्शनाची लागली आस ।",
      "कृपादृष्टीने पाहावे, पुरवावी मनीची वास ॥"
    ]
  },
  {
    id: 4,
    titleEn: "Utha Panduranga (Bhag 2)",
    titleMr: "उठा पांडुरंगा आता प्रभातसमयो पातला (भाग २)",
    subtitle: "प्रभात जागरण भूपाळी",
    duration: "01:33",
    src: "/audio/04_utha_panduranga_bhag_2.mp3",
    category: "भूपाळी",
    lyricsMr: [
      "उठा पांडुरंगा आता प्रभातसमयो पातला ।",
      "वैकुंठिचा हरी तो हा आला शिर्डीत वसला ॥"
    ]
  },
  {
    id: 5,
    titleEn: "Gheuni Pancharati",
    titleMr: "घेऊनी पंचारती करू बाबाजींसी आरती",
    subtitle: "पंचारती स्तवन",
    duration: "00:31",
    src: "/audio/05_gheuni_pancharati.mp3",
    category: "पंचारती",
    lyricsMr: [
      "घेऊनी पंचारती करू बाबाजींसी आरती ।",
      "साईनाथ सदगुरू राया त्रिभुवनाचे पती ॥"
    ]
  },
  {
    id: 6,
    titleEn: "Utha Sadhusant",
    titleMr: "उठा साधुसंत साधक करा रे विचार",
    subtitle: "प्रभात प्रबोधन अभंग",
    duration: "01:58",
    src: "/audio/06_utha_sadhusant.mp3",
    category: "अभंग",
    lyricsMr: [
      "उठा साधुसंत साधक करा रे विचार ।",
      "साई चरणी लीन व्हावे हाचि सार संभार ॥"
    ]
  },
  {
    id: 7,
    titleEn: "Prabhat Samayi Preme Ya Re",
    titleMr: "प्रभातसमयी प्रेमे या रे साईनाथा भजा रे",
    subtitle: "प्रभात भजन • नामस्मरण",
    duration: "03:36",
    src: "/audio/07_prabhat_samayi_preme_ya.mp3",
    category: "प्रभात भजन",
    lyricsMr: [
      "प्रभातसमयी प्रेमे या रे साईनाथा भजा रे ।",
      "पाप ताप दैन्य सारे क्षणार्धात सरा रे ॥"
    ]
  },
  {
    id: 8,
    titleEn: "Shirdi Maze Pandharpur",
    titleMr: "शिर्डी माझे पंढरपूर साईबाबा रमावर",
    subtitle: "शिर्डी महात्म्य • भजन",
    duration: "00:50",
    src: "/audio/08_shirdi_maze_pandharpur.mp3",
    category: "भजन",
    lyricsMr: [
      "शिर्डी माझे पंढरपूर । साईबाबा रमावर ॥",
      "शुद्ध भक्ती विठ्ठल रुक्मिणी । बाबा चरणे नमितो ध्यानी ॥"
    ]
  },
  {
    id: 9,
    titleEn: "Ananta Tula Te Kase Re Namave",
    titleMr: "अनंता तुला ते कसे रे नमावे (नमन)",
    subtitle: "साई नमन स्तवन",
    duration: "02:42",
    src: "/audio/09_ananta_tula_te_kase_namave.mp3",
    category: "नमन",
    lyricsMr: [
      "अनंता तुला ते कसे रे नमावे ।",
      "अगाधा तुझ्या लीळा वर्णाव्या कशा रे ॥"
    ]
  },
  {
    id: 10,
    titleEn: "Aisa Yei Ba Sai Digambara",
    titleMr: "ऐसा येई बा साई दिगंबरा",
    subtitle: "साई दिगंबर करुणा स्तवन",
    duration: "01:51",
    src: "/audio/10_aisa_yei_ba_sai_digambara.mp3",
    category: "स्तवन",
    lyricsMr: [
      "ऐसा येई बा साई दिगंबरा । अक्षयी ठेवा चरणी मस्तक आम्हा पामरा ॥"
    ]
  },
  {
    id: 11,
    titleEn: "Sada Satswaroopam (Sai Ashtak)",
    titleMr: "सदा सद्रूपं सकलगुणयुक्तं (श्री साई अष्टक)",
    subtitle: "संस्कृत साई अष्टकम्",
    duration: "04:37",
    src: "/audio/11_sada_satswaroopam_sai_ashtak.mp3",
    category: "अष्टक",
    lyricsMr: [
      "सदा सद्रूपं सकलगुणयुक्तं मुनिवरैः सदा ध्यातं ।",
      "नमामि श्रीसाईं तमहमभयं सद्गुरुपदम् ॥"
    ]
  },
  {
    id: 12,
    titleEn: "Ruso Mama Priya",
    titleMr: "रुसो मम प्रिया (काकड आरती अभंग)",
    subtitle: "काकड आरती अभंग",
    duration: "05:35",
    src: "/audio/12_ruso_mama_priya.mp3",
    category: "अभंग",
    lyricsMr: [
      "रुसो मम प्रिया जरी मजवरी जग सारे ।",
      "परी साईनाथा तुझा कोप न व्हावा रे ॥"
    ]
  },
  {
    id: 13,
    titleEn: "Dhoop Aarti Saibaba (Sandhya Aarti)",
    titleMr: "आरती साईबाबा सौख्यदातार जीवा (धूप आरती)",
    subtitle: "संध्याकालीन धूप आरती",
    duration: "03:34",
    src: "/audio/13_dhoop_aarti_saibaba.mp3",
    category: "धूप आरती",
    lyricsMr: [
      "आरती साईबाबा सौख्यदातार जीवा । चरणरजातळीं द्यावी दासां विसांवा ॥",
      "जाळुनिया अनंग स्वस्वरूपीं राहे । अमूर्ता मूर्ता होऊनि दावी आम्हां सोये ॥"
    ]
  },
  {
    id: 14,
    titleEn: "Reham Nazar Karo Ab More Sai",
    titleMr: "रहम नजर करो अब मोरे साई (भजन)",
    subtitle: "करुणा भजन",
    duration: "02:25",
    src: "/audio/14_reham_nazar_karo.mp3",
    category: "भजन",
    lyricsMr: [
      "रहम नजर करो अब मोरे साई । तुम बिन नहीं कोयी दाता ॥"
    ]
  },
  {
    id: 15,
    titleEn: "Shri Satguru Baba Sai",
    titleMr: "श्री सद्गुरु बाबा साई (प्रार्थना)",
    subtitle: "सद्गुरु वंदन",
    duration: "01:30",
    src: "/audio/15_shri_satguru_baba_sai.mp3",
    category: "प्रार्थना",
    lyricsMr: [
      "श्री सद्गुरु बाबा साई, कृपा करो तुम दीन दयाल ।"
    ]
  },
  {
    id: 16,
    titleEn: "Mantra Pushpanjali",
    titleMr: "मंत्र पुष्पांजली",
    subtitle: "वैदिक मंत्र समर्पण",
    duration: "01:50",
    src: "/audio/16_mantra_pushpanjali.mp3",
    category: "मंत्र",
    lyricsMr: [
      "ॐ यज्ञेन यज्ञमयजन्त देवास्तानि धर्माणि प्रथमान्यासन् ।",
      "ते ह नाकं महिमानः सचन्त यत्र पूर्वे साध्याः सन्ति देवाः ॥"
    ]
  },
  {
    id: 17,
    titleEn: "Kar Charan Krutam (Kshama Prarthana)",
    titleMr: "कर चरण कृतं (क्षमा प्रार्थना)",
    subtitle: "सर्व अपराध क्षमापन",
    duration: "01:07",
    src: "/audio/17_kar_charan_krutam.mp3",
    category: "क्षमा प्रार्थना",
    lyricsMr: [
      "करचरणकृतं वाक्कायजं कर्मजं वा श्रवणनयनजं वा मानसं वापराधम् ।",
      "विहितमविहितं वा सर्वमेतत्क्षमस्व जय जय करुणाब्धे श्रीप्रभो साईनाथ ॥"
    ]
  },
  {
    id: 18,
    titleEn: "Sai Bhajan Vishesh (Mandal Dhun)",
    titleMr: "विशेष साई भजन / धून (मंडळ गायन)",
    subtitle: "श्री साईभजन सांस्कृतिक मंडळ परंपरा",
    duration: "01:57",
    src: "/audio/18_sai_bhajan_vishesh.mp3",
    category: "मंडळ भजन",
    lyricsMr: [
      "साईनाथ महाराज की जय ! सच्चिदानंद सद्गुरु साईनाथ महाराज की जय !",
      "श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.) - अखंड भक्तिधारा"
    ]
  }
];

export default function DevotionalAudioSanctuary({ id = "audio" }) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const audioRef = useRef(null);

  const currentTrack = audioTracksData[currentTrackIndex] || audioTracksData[0];

  const formatSec = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTrackChange = (index) => {
    setCurrentTrackIndex(index);
    setProgress(0);
    setCurrentTime("00:00");
    setIsPlaying(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 100);
  };

  const handleNext = () => {
    const nextIdx = (currentTrackIndex + 1) % audioTracksData.length;
    handleTrackChange(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = (currentTrackIndex - 1 + audioTracksData.length) % audioTracksData.length;
    handleTrackChange(prevIdx);
  };

  const onTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p);
      setCurrentTime(formatSec(audioRef.current.currentTime));
    }
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const seekTime = (clickX / width) * audioRef.current.duration;
    audioRef.current.currentTime = seekTime;
  };

  return (
    <div id={id} className="scroll-mt-28 bg-[#1F1610] text-[#FDF8EE] rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden border-2 border-amber-600/30">
      {/* Decorative Traditional Brass Corner Accents */}
      <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-amber-400/40 rounded-tl-3xl pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-amber-400/40 rounded-tr-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-amber-400/40 rounded-bl-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-amber-400/40 rounded-br-3xl pointer-events-none"></div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrack.src}
        onTimeUpdate={onTimeUpdate}
        onEnded={handleNext}
      />

      <div className="relative z-10 space-y-8">
        {/* Sacred Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-900/60 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-serif tracking-widest">
              <span>॥ ॐ श्री साईनाथाय नमः ॥</span>
              <span>•</span>
              <span className="text-amber-300/80">नित्य उपासना संग्रह</span>
            </div>
            <h3 className="text-2xl md:text-4xl font-serif text-amber-200 font-bold">
              {lang === 'mr' ? 'श्री साई आरती व भजन संग्रह' : 'Divine Sai Aarti & Bhajan Sanctuary'}
            </h3>
            <p className="text-xs md:text-sm text-stone-300 font-light">
              श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.) • १८ प्रासादिक आरत्या व भजने
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium">
            <Disc className={`w-4 h-4 text-amber-400 ${isPlaying ? 'animate-spin' : ''}`} />
            <span>{isPlaying ? 'आरती सुरू आहे...' : 'ध्वनीमुद्रिका तयार'}</span>
          </div>
        </div>

        {/* Vintage Cassette & Active Player Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#2B1D14] p-6 md:p-8 rounded-2xl border border-amber-500/30 shadow-inner">
          {/* Album / Track Art */}
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3">
            <div className="relative w-44 h-44 md:w-52 md:h-52 rounded-2xl overflow-hidden border-2 border-amber-400/50 shadow-2xl group">
              <img
                src="/saibaba_color_portrait.jpg"
                alt="Sai Baba Portrait"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              <div className="absolute bottom-2 inset-x-2 text-center">
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-300 bg-black/60 px-2 py-0.5 rounded-full">
                  ट्रॅक {currentTrackIndex + 1} / {audioTracksData.length}
                </span>
              </div>
            </div>
          </div>

          {/* Player Controls & Track Info */}
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold block">
                {currentTrack.category} • {currentTrack.subtitle}
              </span>
              <h4 className="text-xl md:text-2xl font-serif font-bold text-amber-100">
                {lang === 'mr' ? currentTrack.titleMr : currentTrack.titleEn}
              </h4>
            </div>

            {/* Custom Seek Bar */}
            <div className="space-y-1.5">
              <div 
                onClick={handleSeek}
                className="w-full h-2.5 bg-stone-950/80 rounded-full cursor-pointer relative overflow-hidden border border-amber-500/30"
              >
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] font-mono text-amber-300/80">
                <span>{currentTime}</span>
                <span>{currentTrack.duration}</span>
              </div>
            </div>

            {/* Transport Buttons */}
            <div className="flex items-center gap-4 pt-1">
              <button
                onClick={handlePrev}
                className="w-10 h-10 rounded-full bg-stone-900 hover:bg-stone-800 text-amber-300 border border-amber-500/30 flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                title="मागील आरती"
              >
                <SkipBack size={18} />
              </button>

              <button
                onClick={togglePlay}
                className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-600 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-stone-950 flex items-center justify-center shadow-lg shadow-amber-950/50 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                title={isPlaying ? "थांबवा (Pause)" : "सुरू करा (Play)"}
              >
                {isPlaying ? (
                  <Pause size={24} className="fill-current text-stone-950" />
                ) : (
                  <Play size={24} className="fill-current text-stone-950 ml-1" />
                )}
              </button>

              <button
                onClick={handleNext}
                className="w-10 h-10 rounded-full bg-stone-900 hover:bg-stone-800 text-amber-300 border border-amber-500/30 flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                title="पुढील आरती"
              >
                <SkipForward size={18} />
              </button>

              <div className="ml-auto text-xs text-amber-200/70 hidden sm:flex items-center gap-2">
                <Volume2 size={16} className="text-amber-400" />
                <span>मंडळ ऑडिओ रेकॉर्डिंग</span>
              </div>
            </div>
          </div>
        </div>

        {/* 18-Track Sacred Selection Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-amber-900/40 pb-2">
            <span className="text-xs uppercase font-bold tracking-widest text-amber-400">
              संपूर्ण १८ आरत्या व भजने (क्रमांकानुसार)
            </span>
            <span className="text-[11px] text-stone-400">
              क्लिक करून ऐका
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
            {audioTracksData.map((track, idx) => {
              const isSelected = idx === currentTrackIndex;
              return (
                <button
                  key={track.id}
                  onClick={() => handleTrackChange(idx)}
                  className={`text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-100 shadow-md'
                      : 'bg-stone-950/40 hover:bg-stone-900/80 border-stone-800 text-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected
                        ? 'bg-amber-400 text-stone-950 shadow-sm'
                        : 'bg-stone-900 text-amber-400/80 group-hover:text-amber-300'
                    }`}>
                      {isSelected && isPlaying ? <Disc size={13} className="animate-spin" /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-semibold truncate group-hover:text-amber-200">
                        {lang === 'mr' ? track.titleMr : track.titleEn}
                      </p>
                      <p className="text-[10px] text-stone-400 truncate">
                        {track.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="text-[11px] font-mono text-amber-300/70 shrink-0 ml-2">
                    {track.duration}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Track Lyrics / Sacred Text */}
        {currentTrack.lyricsMr && (
          <div className="p-6 rounded-2xl bg-[#281B13] border border-amber-500/20 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block border-b border-amber-900/60 pb-2">
              ॥ भावपूर्ण शब्द / बोल ॥
            </span>
            <div className="space-y-1.5 text-stone-200 font-serif text-sm md:text-base leading-relaxed">
              {currentTrack.lyricsMr.map((line, lIdx) => (
                <p key={lIdx} className="italic text-amber-100/90">{line}</p>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
