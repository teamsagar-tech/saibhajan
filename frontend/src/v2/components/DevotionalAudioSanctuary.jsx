import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Volume2, Music, Sparkles } from 'lucide-react';

export const audioTracksData = [
  {
    titleEn: "Shri Sai Baba Akrawachan (11 Promises)",
    titleMr: "श्री साईबाबांचे ११ वचने (अकरावचन)",
    duration: "03:45",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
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
    titleEn: "Kakad Aarti (Morning Dawn Prayer)",
    titleMr: "काकड आरती (जोडोनिया कर दोन्ही चरणी ठेविला माथा)",
    duration: "05:12",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    lyricsMr: [
      "जोडोनिया कर दोन्ही चरणीं ठेविला माथा ।",
      "परिसावी विनंती माझी पंढरीच्या नाथा ॥",
      "काकड आरती करीतों ओंवाळितों देवा ।",
      "आनंदें प्रेमभावें तुज पुजितों भावा ॥"
    ],
    lyricsEn: [
      "Folding both hands, I place my head at Thy holy feet.",
      "Listen to my heartfelt prayer, O Lord of Shirdi.",
      "We perform the Kakad Aarti to greet the dawn,",
      "Worshipping Thee with boundless love and devotion."
    ]
  },
  {
    titleEn: "Dhoop Aarti (Evening Twilight Prayer)",
    titleMr: "धूप आरती (आरती साईबाबा सौख्यदातार जीवा)",
    duration: "04:30",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    lyricsMr: [
      "आरती साईबाबा सौख्यदातार जीवा । चरणरजातळीं द्यावी दासां विसांवा ॥",
      "जाळुनिया अनंग स्वस्वरूपीं राहे । अमूर्ता मूर्ता होऊनि दावी आम्हां सोये ॥"
    ],
    lyricsEn: [
      "Aarti to Thee, O Sai Baba, bestow-er of joy and peace,",
      "Grant eternal resting shelter at the dust of Thy lotus feet."
    ]
  },
  {
    titleEn: "Shej Aarti (Night Lullaby Prayer)",
    titleMr: "शेज आरती (ओवाळू आरती माझ्या सदगुरू राया)",
    duration: "04:15",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    lyricsMr: [
      "ओवाळूं आरती माझ्या सदगुरू राया ।",
      "दाखविली निजमुद्रा निजभक्तां ताराया ॥"
    ],
    lyricsEn: [
      "We wave the sacred lamp before our beloved Sadguru King,",
      "Who revealed His divine presence to redeem every devotee."
    ]
  }
];

export default function DevotionalAudioSanctuary({ id = "audio" }) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  const currentTrack = audioTracksData[currentTrackIndex];

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleTrackChange = (index) => {
    setCurrentTrackIndex(index);
    setProgress(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  }, [currentTrackIndex]);

  const onTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  return (
    <div id={id} className="scroll-mt-28 bg-stone-900 text-white rounded-3xl p-6 md:p-12 shadow-2xl relative overflow-hidden border border-stone-800">
      <div className="absolute top-0 right-0 w-80 h-80 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-600/20 text-orange-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Music size={14} />
              <span>Devotional Audio Sanctuary</span>
            </div>
            <h3 className="text-2xl md:text-4xl font-serif text-amber-200">
              {lang === 'mr' ? 'श्री साई आरती व अकरा वचने' : 'Sai Baba Aarti & Akrawachan'}
            </h3>
          </div>

          {/* Track Selector Buttons */}
          <div className="flex flex-wrap gap-2">
            {audioTracksData.map((track, idx) => (
              <button
                key={idx}
                onClick={() => handleTrackChange(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  idx === currentTrackIndex
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                    : 'bg-stone-800 text-stone-400 hover:text-white hover:bg-stone-700'
                }`}
              >
                {idx === 0 ? '११ वचने' : idx === 1 ? 'काकड आरती' : idx === 2 ? 'धूप आरती' : 'शेज आरती'}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Player Controls */}
        <div className="bg-stone-800/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-700 flex flex-col md:flex-row items-center gap-6">
          <audio 
            ref={audioRef} 
            src={currentTrack.src} 
            onTimeUpdate={onTimeUpdate}
            onEnded={() => setIsPlaying(false)}
          />

          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-stone-950 flex items-center justify-center hover:scale-105 transition-transform shadow-lg shrink-0 cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>

          <div className="flex-grow w-full space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-serif font-bold text-amber-100 text-base md:text-lg">
                {lang === 'mr' ? currentTrack.titleMr : currentTrack.titleEn}
              </span>
              <span className="text-xs text-stone-400 font-mono">{currentTrack.duration}</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-stone-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-amber-400 h-full rounded-full transition-all duration-150"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-[11px] text-stone-400">
              <span>{isPlaying ? 'Playing holy resonance...' : 'Tap Play to listen'}</span>
              <span className="flex items-center gap-1">
                <Volume2 size={12} /> Divine Chants
              </span>
            </div>
          </div>
        </div>

        {/* Lyrics / 11 Promises Display */}
        <div className="bg-stone-950/60 p-6 rounded-2xl border border-stone-800/80 space-y-4">
          <h4 className="text-base font-serif text-amber-300 font-semibold border-b border-stone-800 pb-2">
            {currentTrackIndex === 0 ? 'साईबाबांची ११ वचने (The 11 Sacred Promises)' : 'पवित्र आरतीचे बोल (Aarti Lyrics)'}
          </h4>

          <div className="grid md:grid-cols-2 gap-3 text-sm text-stone-300 leading-relaxed font-light">
            {(lang === 'mr' ? currentTrack.lyricsMr : currentTrack.lyricsEn).map((line, lIdx) => (
              <p key={lIdx} className="bg-stone-900/50 p-2.5 rounded-lg border border-stone-800/40">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

