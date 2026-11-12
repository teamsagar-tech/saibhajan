import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PolicyNavTabs from '../../components/PolicyNavTabs';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, FileText } from 'lucide-react';

const TermsPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Terms & Conditions', 'Official terms and conditions of Shri Sai Bhajan Sanskrutik Mandal for Annual Shirdi Padayatra member registration.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    en: {
      title: "Terms & Conditions",
      subtitle: "Official guidelines and regulations of Shri Sai Bhajan Sanskrutik Mandal for Annual Shirdi Padayatra Registration",
      intro: "By accessing or using the Shri Sai Bhajan Sanskrutik Mandal website, registering for the annual foot pilgrimage, or enrolling as a participating member, you agree to comply with and be bound by the following terms:",
      items: [
        {
          heading: "1. Scope of the Organization & Digital Portal",
          text: "This website is the official digital portal of Shri Sai Bhajan Sanskrutik Mandal (Regd. Public Trust No. 960/1999 G.B.B.S.D. & Charity F-22670) created to facilitate online member registration for the Annual Shirdi Padayatra (Bhandup to Shirdi) held once every year from December 23rd to December 31st, enabling devotees to register conveniently without traveling long distances for manual paperwork."
        },
        {
          heading: "2. Participant Registration & Identity",
          text: "All pilgrims registering for the Padyatra must provide genuine and accurate details including full legal name, valid WhatsApp mobile number, residential address, blood group, emergency contact person, and Aadhaar card number. Providing incorrect information may lead to cancellation of registration."
        },
        {
          heading: "3. Discipline During Pilgrimage & Vyasanmukti",
          text: "Padyatris must adhere to discipline, respect instructions of route leaders and volunteers, follow designated walking tracks, and strictly refrain from consumption of alcohol, tobacco, smoking, or any intoxicating substances. “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”."
        },
        {
          heading: "4. Schedule, Route & Safety Directives",
          text: "Pilgrimage itineraries, halt stations, and timings may be adjusted due to weather, traffic regulations, police advisories, government safety directives, or emergencies without prior personal notice to safeguard pilgrim safety."
        },
        {
          heading: "5. Membership & Registration Fee",
          text: "Registration on this website is exclusively for enrolling as a participating member in the Annual Shirdi Padayatra (December 23rd to 31st). The nominal registration fee (₹1,700) covers pilgrimage logistics, transit lodging, meals, luggage vehicles, medical care, and devotee identity kits. All official registration payments are confirmed with immediate digital passes and receipts."
        },
        {
          heading: "6. Media, Photography & Intellectual Property",
          text: "Photographs and video recordings captured during the public pilgrimage and Mandal events may be used on our official website, social media, and commemorative archives to inspire community devotion."
        },
        {
          heading: "7. Payment Gateway Integration",
          text: "Online registration fees are processed securely via verified banking infrastructure powered by ICICI Bank Payment Gateway. Transaction confirmations and electronic receipts are issued immediately upon payment authorization."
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
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - वार्षिक शिर्डी पदयात्रा नोंदणी अधिकृत नियमावली",
      intro: "श्री साईभजन सांस्कृतिक मंडळाच्या संकेतस्थळावरून पदयात्रा सभासद नोंदणी करताना किंवा पदयात्रेत सहभागी होताना खालील नियम व अटींचे पालन करणे बंधनकारक आहे:",
      items: [
        {
          heading: "१. मंडळाची व्याप्ती व संकेतस्थळाचा उद्देश",
          text: "हे संकेतस्थळ श्री साईभजन सांस्कृतिक मंडळ (रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. व धर्मदाय विश्वस्त क्र. एफ २२६७०) यांचे अधिकृत पोर्टल असून, दरवर्षी २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत आयोजित होणाऱ्या वार्षिक शिर्डी पालखी पदयात्रेसाठी भाविकांना लांबचा प्रवास करून प्रत्यक्ष कार्यालयात न येता घरबसल्या सुलभ ऑनलाइन नोंदणी करता यावी यासाठी तयार करण्यात आले आहे."
        },
        {
          heading: "२. पदयात्री नोंदणी व खरी माहिती",
          text: "पदयात्रेसाठी नोंदणी करणाऱ्या प्रत्येक पदयात्रीने स्वतःचे संपूर्ण नाव, चालू व्हॉट्सॲप मोबाईल नंबर, रक्तगट, आधार कार्ड क्रमांक, पत्ता आणि आपत्कालीन संपर्क क्रमांक अचूक देणे आवश्यक आहे. ओळखपत्रासाठी स्वतःचा खरा फोटो अपलोड करावा."
        },
        {
          heading: "३. महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान",
          text: "श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३१ डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेले आढळल्यास अथवा वरील अमली पदार्थ जवळ/बॅगेत आढळल्यास कायदेशीर कारवाई करण्यात येईल. “जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”."
        },
        {
          heading: "४. वेळापत्रक व मार्गातील बदल",
          text: "हवामान, वाहतूक पोलिसांच्या सूचना, प्रशासकीय नियम किंवा इतर आपत्कालीन परिस्थितीमुळे पदयात्रेच्या मुक्कामाच्या ठिकाणी व वेळापत्रकात भाविकांच्या सुरक्षिततेसाठी आवश्यकतेनुसार बदल करण्याचे सर्व हक्क मंडळाकडे सुरक्षित आहेत."
        },
        {
          heading: "५. पदयात्रा नोंदणी व सहभाग शुल्क",
          text: "संकेतस्थळावरून केली जाणारी नोंदणी ही केवळ वार्षिक शिर्डी पदयात्रेतील (२३ डिसेंबर ते ३१ डिसेंबर) सहभागासाठी आहे. नोंदणी शुल्क (रु. १,७००) हे पदयात्रेदरम्यानचा मुक्काम, नाश्ता, महाप्रसाद भोजन, वैद्यकीय मदत, साहित्य व ओळखपत्र संचाच्या व्यवस्थापनासाठी वापरले जाते. नोंदणी यशस्वी झाल्यावर तात्काळ अधिकृत डिजिटल पावती व पास दिला जातो."
        },
        {
          heading: "६. छायाचित्रीकरण व प्रसिद्धी",
          text: "सार्वजनिक पदयात्रेत व कार्यक्रमात काढलेली छायाचित्रे व व्हिडिओ मंडळाच्या संकेतस्थळावर, अहवालात व प्रचार माध्यमांवर वापरले जाऊ शकतात."
        },
        {
          heading: "७. सुरक्षित बँकिंग व पेमेंट गेटवे",
          text: "नोंदणी शुल्क सुरक्षित आयसीआयसीआय बँक (ICICI Bank) पेमेंट गेटवेमार्फत स्वीकारले जाते. इंटरनेट अथवा बँक सर्व्हरच्या त्रुटींसाठी दात्याची रक्कम कापली गेल्यास परतावा नियमानुसार तात्काळ सोडवणूक केली जाते."
        },
        {
          heading: "८. नियमावलीतील बदल",
          text: "भाविकांची सुरक्षितता आणि पदयात्रेचे सुलभ संचलन लक्षात घेऊन नियमावलीत आवश्यक ते बदल करण्याचे अधिकार नियामक मंडळाकडे राहतील."
        }
      ],
      closing: "अधिक माहितीसाठी किंवा अधिकृत संपर्कासाठी: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाईल: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
    },
    hi: {
      title: "नियम एवं शर्तें",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - वार्षिक शिर्डी पदयात्रा पंजीकरण नियमावली",
      intro: "श्री साईभजन सांस्कृतिक मंडल की वेबसाइट से वार्षिक पदयात्रा हेतु पंजीकरण करने एवं भाग लेने पर निम्नलिखित नियमों एवं शर्तों का पालन करना अनिवार्य है:",
      items: [
        {
          heading: "१. मंडल के उद्देश्य एवं पोर्टल का प्रयोजन",
          text: "यह वेबसाइट श्री साईभजन सांस्कृतिक मंडल का आधिकारिक डिजिटल पोर्टल है, जो प्रतिवर्ष २३ दिसंबर से ३१ दिसंबर तक आयोजित होने वाली वार्षिक शिर्डी पालखी पदयात्रा हेतु भक्तों को सुगम ऑनलाइन पंजीकरण सुविधा प्रदान करने के लिए बनाई गई है।"
        },
        {
          heading: "२. पदयात्री पंजीकरण और सत्य जानकारी",
          text: "पंजीकरण के समय सभी पदयात्रियों को अपना पूरा नाम, सही फोन नंबर, रक्त समूह, आधार नंबर और आपातकालीन संपर्क विवरण सत्य रूप से दर्ज करना होगा।"
        },
        {
          heading: "३. महत्वपूर्ण सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ति अभियान",
          text: "श्री साईभजन सांस्कृतिक आयोजित भांडुप से श्रीक्षेत्र शिर्डी पालखी पदयात्रा महोत्सव सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ति अभियान होने के कारण २३ दिसंबर से ३१ दिसंबर के दौरान पालखी पदयात्रा में सम्मिलित पदयात्री, सदस्य अथवा सेवादार द्वारा मद्यपान, नशीले पदार्थ (चरस, गांजा, गर्द आदि), धूम्रपान या तंबाकू का सेवन पाए जाने पर अथवा बैग में मिलने पर अनुशासनात्मक कार्रवाई की जाएगी।"
        },
        {
          heading: "४. यात्रा कार्यक्रम एवं मार्ग परिवर्तन",
          text: "मौसम, यातायात व्यवस्था अथवा प्रशासनिक दिशा-निर्देशों के आधार पर पदयात्रा के समय और पड़ावों में आवश्यक परिवर्तन करने का अधिकार मंडल के पास सुरक्षित है।"
        },
        {
          heading: "५. पदयात्रा सदस्यता एवं पंजीकरण शुल्क",
          text: "यह वेबसाइट विशेष रूप से वार्षिक शिर्डी पदयात्रा (२३ दिसंबर से ३१ दिसंबर) में सहभागिता हेतु ऑनलाइन पंजीकरण के लिए है। निर्धारित सदस्यता शुल्क (रु. १,७००) पदयात्रा के दौरान विश्राम, भोजन, प्राथमिक चिकित्सा और पहचान किट व्यवस्था के लिए उपयोग किया जाता है। प्रत्येक सफल भुगतान की डिजिटल रसीद तुरंत प्रदान की जाती है।"
        },
        {
          heading: "६. मीडिया एवं छायांकन",
          text: "सार्वजनिक आयोजनों एवं पदयात्रा के दौरान लिए गए फोटो व वीडियो मंडल की आधिकारिक वेबसाइट व प्रचार माध्यमों में उपयोग किए जा सकते हैं।"
        },
        {
          heading: "७. सुरक्षित ऑनलाइन भुगतान प्रणाली",
          text: "ऑनलाइन पंजीकरण शुल्क सुरक्षित आईसीआईसीआई बैंक पेमेंट गेटवे के माध्यम से स्वीकार किया जाता है।"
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
      <Navbar />

      <main className="container mx-auto px-4 md:px-6 py-10 md:py-16 max-w-4xl flex-grow space-y-8">
        {/* Mandatory Policy Nav Tabs */}
        <PolicyNavTabs />

        {/* Header with Language Tabs */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider">
            <FileText size={14} />
            <span>Guidelines & Regulations</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
            {curr.title}
          </h1>
          <p className="text-stone-600 font-light text-sm md:text-base max-w-2xl mx-auto">
            {curr.subtitle}
          </p>

          {/* Language Switcher Tabs */}
          <div className="flex justify-center gap-2 pt-2">
            <button
              onClick={() => setActiveTab('en')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'en' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setActiveTab('mr')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'mr' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              मराठी (नियम आणि अटी)
            </button>
            <button
              onClick={() => setActiveTab('hi')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'hi' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              हिंदी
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

      <Footer />
    </div>
  );
};

export default TermsPageV2;
