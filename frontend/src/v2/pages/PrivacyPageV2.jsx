import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PolicyNavTabs from '../../components/PolicyNavTabs';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Lock } from 'lucide-react';

const PrivacyPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Privacy Policy', 'Official Privacy Policy of Shri Sai Bhajan Sanskrutik Mandal regarding devotee data protection, medical details, and Padayatra registration security.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    en: {
      title: "Privacy Policy",
      subtitle: "Official guidelines on devotee personal data protection and secure online registration handling",
      badge: "Devotee Trust & Data Safety",
      intro: "Shri Sai Bhajan Sanskrutik Mandal (Regd. Public Trust No. 960/1999 G.B.B.S.D. & Charity F-22670) is committed to safeguarding the privacy and personal details of all devotees and pilgrims registering for the Annual Shirdi Padayatra (December 23rd to 31st). This Privacy Policy explains our data collection and protection practices:",
      items: [
        {
          heading: "1. Information We Collect for Pilgrimage Registration",
          text: "When registering online as a participating member for the annual foot pilgrimage, we collect essential personal information including full name, WhatsApp mobile number, residential address, age, blood group, emergency contact person and relation, and Aadhaar card number."
        },
        {
          heading: "2. Purpose and Utilization of Collected Data",
          text: "Collected information is used strictly and exclusively for generating official laminated Devotee ID Badges with secure QR codes, facilitating roll-call attendance logs, ensuring on-route highway safety, providing immediate medical assistance in case of health issues during the 220+ km walk, and issuing digital registration passes and receipts."
        },
        {
          heading: "3. Sensitivity & Confidentiality of Medical Information",
          text: "Blood group and emergency contact information are accessed solely by authorized on-duty doctors and volunteer medical first-responders traveling in the mobile ambulance units accompanying the pilgrimage procession."
        },
        {
          heading: "4. Strict Prohibition of Commercial Data Sharing or Sale",
          text: "The Mandal does not sell, rent, monetize, or disclose devotee personal data to any external advertising agencies, commercial marketing platforms, or third-party organizations under any circumstances."
        },
        {
          heading: "5. Digital Security & Payment Gateway Isolation",
          text: "All online registration fee transactions are processed through encrypted banking tunnels powered by ICICI Bank Payment Gateway. Our web servers do not capture, record, or store any sensitive banking credentials, card numbers, or UPI PINs. All registration data is maintained on authenticated, SSL-secured cloud infrastructure."
        },
        {
          heading: "6. Photographic Records & Community Commemoration",
          text: "Photographs and video footage captured during the public pilgrimage processions, Aartis, and community meals are used solely for the Mandal's devotional archives, official website, and non-commercial community commemoration."
        }
      ],
      closing: "For any privacy concerns or official communication, please reach out to: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 AADARSH CO OP HSG SOC, S ROAD, BHANDUP WEST, MUMBAI, MAHARASHTRA, 400078. Mobile: +91 98699 83860 | Email: info@shreesaibhajan.org | PAN: AAGTS3159L."
    },
    mr: {
      title: "गोपनीयता धोरण (Privacy Policy)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - पदयात्री भाविकांच्या वैयक्तिक माहितीचे संरक्षण धोरण",
      badge: "Devotee Trust & Data Safety",
      intro: "श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.), मुंबई (रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. व धर्मदाय विश्वस्त क्र. एफ २२६७०) वार्षिक शिर्डी पालखी पदयात्रेसाठी नोंदणी करणाऱ्या सर्व पदयात्री भाविकांच्या वैयक्तिक माहितीच्या गोपनीयतेचा व सुरक्षिततेचा पूर्ण आदर करते. मंडळाचे गोपनीयता धोरण खालीलप्रमाणे आहे:",
      items: [
        {
          heading: "१. पदयात्रा नोंदणीसाठी संकलित केली जाणारी माहिती",
          text: "संकेतस्थळावरून पदयात्रा नोंदणी करताना पदयात्रींचे संपूर्ण नाव, चालू व्हॉट्सॲप मोबाईल नंबर, संपूर्ण पत्ता, वय, रक्तगट, आपत्कालीन संपर्क व्यक्ती व नाते आणि आधार कार्ड क्रमांक ही आवश्यक माहिती संकलित केली जाते."
        },
        {
          heading: "२. माहितीचा विनियोग व उद्देश",
          text: "गोळा केलेली माहिती केवळ अधिकृत लॅमिनेटेड पदयात्री ओळखपत्र (ID Card) तयार करण्यासाठी, क्यूआर कोड हजेरीसाठी, महामार्गावरील वैद्यकीय सुरक्षेसाठी आणि अधिकृत डिजिटल पावती व पास देण्यासाठी वापरली जाते."
        },
        {
          heading: "३. वैद्यकीय माहितीची गोपनीयता",
          text: "रक्तगट व आपत्कालीन संपर्क ही माहिती पदयात्रेदरम्यान उद्भवणाऱ्या कोणत्याही वैद्यकीय गरजेच्या वेळी मदत व्हावी या हेतूनेच सोबत असणाऱ्या अधिकृत वैद्यकीय पथकासाठी गोपनीयरीत्या वापरली जाते."
        },
        {
          heading: "४. माहितीची विक्री अथवा व्यावसायिक गैरवापर नाही",
          text: "मंडळ भाविकांची कोणतीही वैयक्तिक माहिती कोणत्याही जाहिरातदार कंपनीला किंवा बाह्य त्रयस्थ संस्थेला विकत नाही अथवा व्यावसायिक फायद्यासाठी कधीही देत नाही."
        },
        {
          heading: "५. डिजिटल सुरक्षा व बँकिंग गोपनीयता",
          text: "सर्व ऑनलाइन नोंदणी व्यवहार आयसीआयसीआय बँक (ICICI Bank) पेमेंट गेटवेच्या सुरक्षित एन्क्रिप्टेड प्रणालीमार्फत होतात. मंडळाच्या सर्व्हरवर कोणत्याही बँकेचा पिन अथवा पासवर्ड साठवला जात नाही. सर्व डेटा SSL सुरक्षित सर्व्हरवर ठेवला जातो."
        },
        {
          heading: "६. सार्वजनिक कार्यक्रमांचे छायांकन",
          text: "सार्वजनिक पदयात्रेत व धार्मिक कार्यक्रमांत काढलेले फोटो केवळ मंडळाच्या स्मरणिकेसाठी व संकेतस्थळावरील माहितीसाठी वापरले जातात."
        }
      ],
      closing: "आपल्या माहितीबाबत किंवा गोपनीयतेबाबत काही विचारणा असल्यास संपर्क साधावा: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाईल: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
    },
    hi: {
      title: "गोपनीयता नीति (Privacy Policy)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - पदयात्री व्यक्तिगत डेटा सुरक्षा नीति",
      badge: "Devotee Trust & Data Safety",
      intro: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) वार्षिक शिर्डी पदयात्रा में भाग लेने वाले सभी पदयात्री भक्तों की व्यक्तिगत जानकारी की सुरक्षा एवं गोपनीयता के प्रति पूर्णतः वचनबद्ध है:",
      items: [
        {
          heading: "१. पंजीकरण हेतु एकत्रित की जाने वाली जानकारी",
          text: "ऑनलाइन पदयात्रा पंजीकरण के समय पदयात्री का पूरा नाम, व्हाट्सएप नंबर, पता, रक्त समूह, आधार नंबर और आपातकालीन संपर्क विवरण सुरक्षित रूप से लिया जाता है।"
        },
        {
          heading: "२. जानकारी का उपयोग",
          text: "यह जानकारी केवल आधिकारिक पदयात्री परिचय पत्र (ID Card), मार्ग में सुरक्षा, प्राथमिक चिकित्सा और डिजिटल पास प्रदान करने हेतु उपयोग की जाती है।"
        },
        {
          heading: "३. चिकित्सा विवरण की संवेदनशीलता",
          text: "रक्त समूह एवं आपातकालीन संपर्क नंबर केवल यात्रा के दौरान आवश्यकता पड़ने पर अधिकृत प्राथमिक चिकित्सा दल द्वारा ही उपयोग किए जाते हैं।"
        },
        {
          heading: "४. व्यावसायिक उपयोग का निषेध",
          text: "मंडल द्वारा किसी भी भक्त की निजी जानकारी किसी भी बाहरी विज्ञापन कंपनी या एजेंसी को व्यावसायिक उद्देश्य हेतु नहीं दी जाती।"
        },
        {
          heading: "५. डिजिटल भुगतान सुरक्षा",
          text: "ऑनलाइन पंजीकरण शुल्क सुरक्षित आईसीआईसीआई बैंक पेमेंट गेटवे के माध्यम से लिया जाता है। किसी भी प्रकार का बैंक पासवर्ड अथवा यूपीआई पिन हमारे पास सुरक्षित नहीं किया जाता।"
        },
        {
          heading: "६. मीडिया एवं छायांकन",
          text: "सार्वजनिक यात्रा एवं कार्यक्रमों के छायाचित्र केवल आध्यात्मिक अभिलेख एवं मंडल के प्रकाशनों हेतु उपयोग किए जाते हैं।"
        }
      ],
      closing: "किसी भी सुझाव, विवरण सुधार अथवा आधिकारिक संपर्क हेतु: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | पैन (PAN): AAGTS3159L."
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
            <Lock size={14} />
            <span>Devotee Trust & Data Safety</span>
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
              मराठी (गोपनीयता धोरण)
            </button>
            <button
              onClick={() => setActiveTab('hi')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'hi' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              हिंदी (गोपनीयता नीति)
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

export default PrivacyPageV2;
