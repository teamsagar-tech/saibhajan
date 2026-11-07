import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, FileText } from 'lucide-react';

const TermsPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Terms & Conditions', 'Official terms and conditions of Shri Sai Bhajan Sanskrutik Mandal in English, Marathi, and Hindi.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    en: {
      title: "Terms & Conditions",
      subtitle: "Official guidelines and regulations of Shri Sai Bhajan Sanskrutik Mandal",
      intro: "By accessing or using the Shri Sai Bhajan Sanskrutik Mandal website, registering for events, or participating in the annual Palkhi Padyatra, you agree to comply with and be bound by the following terms:",
      items: [
        {
          heading: "1. Scope of the Organization",
          text: "The website provides information regarding our annual Shri Sai Palkhi Padyatra (Bhandup to Shirdi), Sai Bhandara (Maha Annadaan), Sai Charitra Parayan, health center, education aid, and related cultural and social initiatives."
        },
        {
          heading: "2. Participant Registration & Identity",
          text: "All pilgrims registering for the Padyatra, bus travel, or volunteers must provide genuine and accurate details including full name, valid mobile number, blood group, emergency contact, and photographic ID. False information may lead to cancellation of registration."
        },
        {
          heading: "3. Discipline During Pilgrimage",
          text: "Padyatris must adhere to discipline, respect instructions of group leaders and volunteers, follow designated walking tracks, and strictly refrain from consumption of alcohol, tobacco, smoking, or any intoxicating substances (Vyasanmukti)."
        },
        {
          heading: "4. Schedule, Route & Circumstances",
          text: "Pilgrimage itineraries, halt stations, and timings may be adjusted due to weather, traffic regulations, police advisories, government safety directives, or emergencies without prior personal notice."
        },
        {
          heading: "5. Donations & Sheedha Contributions",
          text: "All contributions, Sheedha (grains/groceries), and donations offered to Shri Sai Bhajan Sanskrutik Mandal are strictly voluntary. Receipts will be issued for all official contributions. Donations are utilized solely towards religious, charitable, and public seva activities."
        },
        {
          heading: "6. Media, Photography & Intellectual Property",
          text: "Photographs, video recordings, and drone footage captured during the pilgrimage and public mandal events may be used on our official website, social media, and commemorative brochures to inspire community devotion."
        },
        {
          heading: "7. Third-Party Links & Gateways",
          text: "Online payments or donations are processed via verified banking and payment gateways. The Mandal is not liable for technical network issues or third-party bank server downtimes."
        },
        {
          heading: "8. Amendments",
          text: "Shri Sai Bhajan Sanskrutik Mandal reserves the right to amend these guidelines as needed to ensure the safety, sanctity, and welfare of all devotees."
        }
      ],
      closing: "For any inquiries or official communication, please reach out to: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 AADARSH CO OP HSG SOC, S ROAD, BHANDUP WEST, MUMBAI, MAHARASHTRA, 400078. Mobile: +91 98699 83860 | Email: info@shreesaibhajan.org | PAN: AAGTS3159L."
    },
    mr: {
      title: "नियम आणि अटी",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - अधिकृत नियमावली व मार्गदर्शक तत्त्वे",
      intro: "श्री साईभजन सांस्कृतिक मंडळाच्या संकेतस्थळाचा वापर करताना, पदयात्रा नोंदणी करताना किंवा मंडळाच्या उपक्रमांमध्ये सहभागी होताना खालील नियम व अटींचे पालन करणे बंधनकारक आहे:",
      items: [
        {
          heading: "१. मंडळाची व्याप्ती व उपक्रम",
          text: "हे संकेतस्थळ मंडळाच्या वार्षिक श्री साई पालखी पदयात्रा (भांडुप ते शिर्डी), भव्य साई भंडारा, श्री साई चरित्र पारायण, आरोग्य केंद्र, विद्यार्थी दत्तक योजना आणि इतर सामाजिक व धार्मिक उपक्रमांची माहिती पुरवते."
        },
        {
          heading: "२. पदयात्री नोंदणी व खरी माहिती",
          text: "पदयात्रेसाठी नोंदणी करणाऱ्या प्रत्येक पदयात्रीने व स्वयंसेवकाने स्वतःचे संपूर्ण नाव, चालू मोबाईल नंबर, रक्तगट, आपत्कालीन संपर्क क्रमांक आणि अचूक माहिती देणे आवश्यक आहे. ओळखपत्रासाठी स्वतःचा खरा फोटो अपलोड करावा."
        },
        {
          heading: "३. महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान",
          text: "श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी. “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”"
        },
        {
          heading: "४. वेळापत्रक व मार्गातील बदल",
          text: "हवामान, वाहतूक पोलिसांच्या सूचना, प्रशासकीय नियम किंवा इतर आपत्कालीन परिस्थितीमुळे पदयात्रेच्या मुक्कामाच्या ठिकाणी व वेळापत्रकात आवश्यकतेनुसार बदल करण्याचे सर्व हक्क मंडळाकडे सुरक्षित आहेत."
        },
        {
          heading: "५. दान, शिधा व सेवा निधी",
          text: "मंडळास दिल्या जाणाऱ्या देणग्या, धान्य शिधा आणि अन्नदान हे स्वेच्छेने दिले जाणारे योगदान आहे. अधिकृत देणगीची रीतसर पावती दिली जाईल. या निधीचा विनियोग केवळ सामाजिक व धार्मिक कार्यासाठीच केला जातो."
        },
        {
          heading: "६. छायाचित्रीकरण व प्रसिद्धी",
          text: "सार्वजनिक पदयात्रेत, भंडाऱ्यात आणि कार्यक्रमात काढलेली छायाचित्रे व व्हिडिओ मंडळाच्या संकेतस्थळावर, अहवालात व समाजमाध्यमांवर प्रचारासाठी वापरले जाऊ शकतात."
        },
        {
          heading: "७. बँक व्यवहार व गेटवे",
          text: "ऑनलाईन देणगी अथवा नोंदणी शुल्क सुरक्षित बँकिंग गेटवेमार्फत स्वीकारले जाते. इंटरनेट अथवा बँक सर्व्हर त्रुटींसाठी मंडळ जबाबदार राहणार नाही."
        },
        {
          heading: "८. नियमावलीतील बदल",
          text: "भाविकांची सुरक्षितता आणि मंडळाचे सुलभ संचलन लक्षात घेऊन नियमावलीत आवश्यक ते बदल करण्याचे अधिकार नियामक मंडळाकडे राहतील."
        }
      ],
      closing: "अधिक माहितीसाठी किंवा अधिकृत संपर्कासाठी: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाईल: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
    },
    hi: {
      title: "नियम एवं शर्तें",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - आधिकारिक नियमावली",
      intro: "श्री साईभजन सांस्कृतिक मंडल की वेबसाइट का उपयोग करने, पदयात्रा पंजीकरण करने अथवा मंडल की गतिविधियों में भाग लेने पर निम्नलिखित नियमों एवं शर्तों का पालन करना अनिवार्य है:",
      items: [
        {
          heading: "१. मंडल के उद्देश्य एवं कार्यक्षेत्र",
          text: "यह वेबसाइट वार्षिक श्री साई पालखी पदयात्रा (भांडुप से शिर्डी), विशाल साई भंडारा, श्री साई चरित्र पारायण, स्वास्थ्य केंद्र और जनसेवा उपक्रमों की आधिकारिक जानकारी प्रदान करती है।"
        },
        {
          heading: "२. पदयात्री पंजीकरण और सत्य जानकारी",
          text: "पंजीकरण के समय सभी पदयात्रियों को अपना पूरा नाम, सही फोन नंबर, रक्त समूह और आपातकालीन संपर्क विवरण सत्य रूप से दर्ज करना होगा।"
        },
        {
          heading: "३. महत्वपूर्ण सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ति अभियान",
          text: "श्री साईभजन सांस्कृतिक आयोजित भांडुप से श्रीक्षेत्र शिर्डी पालखी पदयात्रा महोत्सव सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ति अभियान (सप्ताह) होने के कारण २३ दिसंबर से ३१ दिसंबर के दौरान पालखी पदयात्रा में सम्मिलित पदयात्री, सदस्य अथवा सेवादार द्वारा मद्यपान, नशीले पदार्थ (चरस, गांजा, गर्द आदि), धूम्रपान या तंबाकू का सेवन पाए जाने पर अथवा उनके पास/बैग में नशीले पदार्थ मिलने पर दंडात्मक कार्रवाई की जाएगी, इसकी सभी सदस्य व पदयात्री गंभीरता से नोंद लें। “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”"
        },
        {
          heading: "४. यात्रा कार्यक्रम एवं मार्ग परिवर्तन",
          text: "मौसम, यातायात व्यवस्था अथवा प्रशासनिक दिशा-निर्देशों के आधार पर पदयात्रा के समय और पड़ावों में आवश्यक परिवर्तन करने का अधिकार मंडल के पास सुरक्षित है।"
        },
        {
          heading: "५. दान एवं शिधा सहयोग",
          text: "मंडल को अर्पित किया गया अन्नदान, शिधा सामग्री एवं नकद सहयोग पूरी तरह ऐच्छिक है। इसका उपयोग केवल धर्मार्थ एवं लोकसेवा कार्यों में किया जाता है।"
        },
        {
          heading: "६. मीडिया एवं छायांकन",
          text: "सार्वजनिक आयोजनों एवं पदयात्रा के दौरान लिए गए फोटो व वीडियो मंडल की आधिकारिक वेबसाइट व प्रचार माध्यमों में उपयोग किए जा सकते हैं।"
        },
        {
          heading: "७. ऑनलाइन भुगतान",
          text: "ऑनलाइन सहयोग राशि अधिकृत बैंकिंग माध्यमों द्वारा ली जाती है। तकनीकी खराबी हेतु मंडल उत्तरदायी नहीं होगा।"
        },
        {
          heading: "८. संशोधनाधिकार",
          text: "भक्तों की सुरक्षा एवं सुगम व्यवस्था को ध्यान में रखते हुए नियमों में संशोधन का अधिकार मंडल के पास सुरक्षित है।"
        }
      ],
      closing: "किसी भी आधिकारिक जानकारी अथवा संपर्क हेतु: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | पैन (PAN): AAGTS3159L."
    }
  };

  const curr = content[activeTab] || content.en;

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />

      <main className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl flex-grow space-y-10">
        {/* Header with Language Tabs */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider">
            <FileText size={14} />
            <span>Guidelines & Regulations</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif text-stone-900">
            {curr.title}
          </h1>
          <p className="text-stone-600 font-light text-sm md:text-base">
            {curr.subtitle}
          </p>

          {/* Language Switcher Tabs */}
          <div className="flex justify-center gap-2 pt-4">
            <button
              onClick={() => setActiveTab('en')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'en' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setActiveTab('mr')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'mr' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              मराठी (नियम आणि अटी)
            </button>
            <button
              onClick={() => setActiveTab('hi')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'hi' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              हिंदी (नियम एवं शर्तें)
            </button>
          </div>
        </div>

        {/* Content Box */}
        <div className="bg-white p-6 md:p-12 rounded-3xl shadow-sm border border-stone-200 space-y-6">
          <p className="text-stone-700 font-light text-base md:text-lg leading-relaxed border-b border-stone-100 pb-6">
            {curr.intro}
          </p>

          <div className="space-y-6">
            {curr.items.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-lg font-serif font-bold text-orange-800">
                  {item.heading}
                </h3>
                <p className="text-stone-600 text-sm md:text-base font-light leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-stone-100 text-stone-500 text-xs md:text-sm font-medium">
            {curr.closing}
          </div>
        </div>
      </main>

      <FooterV2 />
    </div>
  );
};

export default TermsPageV2;
