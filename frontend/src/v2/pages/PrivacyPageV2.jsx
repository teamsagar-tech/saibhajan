import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Lock } from 'lucide-react';

const PrivacyPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Privacy Policy', 'Privacy Policy of Shri Sai Bhajan Sanskrutik Mandal regarding pilgrim data protection, medical details, and donations.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    en: {
      title: "Privacy Policy",
      subtitle: "How we collect, protect, and respect devotee data",
      intro: "Shri Sai Bhajan Sanskrutik Mandal is committed to protecting the privacy and personal information of all devotees, pilgrims, donors, and volunteers. This Privacy Policy outlines our data handling practices:",
      items: [
        {
          heading: "1. Information We Collect",
          text: "When registering for the annual Padyatra, booking bus return travel, or contributing donations, we may collect personal details such as full name, contact number, postal address, blood group, emergency contact person, age, and passport/ID photograph."
        },
        {
          heading: "2. Purpose of Data Collection",
          text: "Collected information is used exclusively for printing official Padyatri ID Cards, generating QR-coded attendance logs, medical emergency readiness along the 240 km highway, logistics coordination, and issuing donation receipts."
        },
        {
          heading: "3. Medical Information Sensitivity",
          text: "Devotee medical details and emergency contact contacts are accessed solely by authorized on-duty medical personnel and volunteers in case of dehydration, injury, or illness during the journey."
        },
        {
          heading: "4. No Sale or Commercial Sharing",
          text: "The Mandal does not sell, rent, or commercialize devotee data to any private advertising agencies or external third parties under any circumstances."
        },
        {
          heading: "5. Data Security",
          text: "Digital registration records and devotee photos are stored securely using modern encryption, restricted admin access, and authenticated server controls."
        },
        {
          heading: "6. Photographic Content",
          text: "Photographs taken during open public processions and Bhandara seva are used solely for Mandal archives, official websites, and religious commemoration."
        }
      ],
      closing: "For any privacy concerns or official communication, please reach out to: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 AADARSH CO OP HSG SOC, S ROAD, BHANDUP WEST, MUMBAI, MAHARASHTRA, 400078. Mobile: +91 98699 83860 | Email: info@shreesaibhajan.org | PAN: AAGTS3159L."
    },
    mr: {
      title: "गोपनीयता धोरण (Privacy Policy)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ - भाविकांच्या वैयक्तिक माहितीचे संरक्षण",
      intro: "श्री साईभजन सांस्कृतिक मंडळ सर्व पदयात्री, भाविक, देणगीदार आणि स्वयंसेवकांच्या वैयक्तिक माहितीच्या गोपनीयतेचा पूर्ण आदर करते. मंडळाचे गोपनीयता धोरण खालीलप्रमाणे आहे:",
      items: [
        {
          heading: "१. संकलित केली जाणारी माहिती",
          text: "पदयात्रा नोंदणी, बस आरक्षण अथवा देणगीच्या वेळी आम्ही भाविकांचे पूर्ण नाव, संपर्क क्रमांक, पत्ता, रक्तगट, आपत्कालीन संपर्क व्यक्ती आणि ओळखपत्रासाठी छायाचित्र गोळा करतो."
        },
        {
          heading: "२. माहितीचा विनियोग",
          text: "गोळा केलेली माहिती केवळ अधिकृत पदयात्री ओळखपत्र (ID Card) तयार करण्यासाठी, क्यूआर कोड हजेरीसाठी, महामार्गावरील वैद्यकीय सुरक्षेसाठी आणि देणगी पावतीसाठी वापरली जाते."
        },
        {
          heading: "३. वैद्यकीय माहितीची गोपनीयता",
          text: "रक्तगट व आपत्कालीन संपर्क ही माहिती पदयात्रेदरम्यान उद्भवणाऱ्या कोणत्याही वैद्यकीय गरजेच्या वेळी मदत व्हावी या हेतूनेच वैद्यकीय पथकासाठी वापरली जाते."
        },
        {
          heading: "४. माहितीची विक्री अथवा गैरवापर नाही",
          text: "मंडळ भाविकांची कोणतीही माहिती कोणत्याही जाहिरातदार कंपनीला किंवा बाह्य त्रयस्थ व्यक्तीला विकत नाही अथवा व्यावसायिक फायद्यासाठी देत नाही."
        },
        {
          heading: "५. डिजिटल सुरक्षा",
          text: "सर्व ऑनलाईन नोंदी सुरक्षित सर्व्हरवर आणि अधिकृत प्रशासकीय नियंत्रणाखाली ठेवल्या जातात."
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
      subtitle: "श्री साईभजन सांस्कृतिक मंडल - भक्तों की व्यक्तिगत जानकारी की सुरक्षा",
      intro: "श्री साईभजन सांस्कृतिक मंडल सभी भक्तों, पदयात्रियों और सेवाभावी जनों की व्यक्तिगत जानकारी की गोपनीयता की रक्षा के प्रति पूर्णतः प्रतिबद्ध है:",
      items: [
        {
          heading: "१. एकत्रित की जाने वाली जानकारी",
          text: "पदयात्रा पंजीकरण, बस आरक्षण अथवा सहयोग के समय पदयात्री का नाम, मोबाइल नंबर, पता, रक्त समूह एवं फोटो प्राप्त किया जाता है।"
        },
        {
          heading: "२. जानकारी का उपयोग",
          text: "यह जानकारी केवल आधिकारिक पदयात्री परिचय पत्र (ID Card), आपातकालीन चिकित्सा सुरक्षा एवं रसीद निर्गमन हेतु उपयोग की जाती है।"
        },
        {
          heading: "३. चिकित्सा विवरण की सुरक्षा",
          text: "रक्त समूह एवं आपातकालीन नंबर केवल यात्रा के दौरान आवश्यकता पड़ने पर प्राथमिक उपचार दल द्वारा ही देखे जाते हैं।"
        },
        {
          heading: "४. व्यावसायिक उपयोग का निषेध",
          text: "मंडल द्वारा किसी भी भक्त की निजी जानकारी किसी भी व्यावसायिक कंपनी अथवा विज्ञापनदाताओं को नहीं दी जाती।"
        },
        {
          heading: "५. डेटा सुरक्षा",
          text: "डिजिटल पंजीकरण का समस्त डेटा सुरक्षित सर्वर पर आधुनिक सुरक्षा उपायों के साथ संरक्षित रहता है।"
        },
        {
          heading: "६. मीडिया कवरेज",
          text: "सार्वजनिक यात्रा एवं भंडारे के छायाचित्र केवल आध्यात्मिक अभिलेख एवं मंडल के प्रकाशनों हेतु उपयोग किए जाते हैं।"
        }
      ],
      closing: "किसी भी सुझाव, विवरण सुधार अथवा आधिकारिक संपर्क हेतु: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | पैन (PAN): AAGTS3159L."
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
            <Lock size={14} />
            <span>Devotee Trust & Data Safety</span>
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
              मराठी (गोपनीयता धोरण)
            </button>
            <button
              onClick={() => setActiveTab('hi')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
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

      <FooterV2 />
    </div>
  );
};

export default PrivacyPageV2;
