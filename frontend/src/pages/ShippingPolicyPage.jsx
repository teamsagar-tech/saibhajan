import React, { useState } from 'react';
import useSEO from '../hooks/useSEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PolicyNavTabs from '../components/PolicyNavTabs';
import { PackageCheck, ShieldCheck, MapPin, Calendar, Clock, AlertCircle, Phone, Mail } from 'lucide-react';

const ShippingPolicyPage = () => {
  useSEO(
    'Shipping & Delivery Policy | Service Fulfillment',
    'Official Shipping, Delivery, and Service Fulfillment Policy of Shri Sai Bhajan Sanskrutik Mandal for Annual Shirdi Padayatra registration passes and devotee kits.'
  );

  const [activeTab, setActiveTab] = useState('en');

  const content = {
    en: {
      title: "Shipping & Delivery / Service Fulfillment Policy",
      subtitle: "Official guidelines for Padayatra Member Registration Confirmation, Digital Passes, and Devotee Kit Distribution",
      badge: "Service Fulfillment Policy",
      intro: "Shri Sai Bhajan Sanskrutik Mandal provides event membership registration and pilgrimage participation services for the Annual Shirdi Padayatra (conducted every year from December 23rd to December 31st). As our primary service is an in-person foot pilgrimage, the delivery and fulfillment of services are structured as follows:",
      items: [
        {
          heading: "1. Nature of Service & Inclusions",
          text: "Online registration on this portal is strictly for enrolling as a participating member in the Annual 9-Day Foot Pilgrimage from Bhandup (Mumbai) to Shirdi. The standard registration/membership fee (₹1,700) covers transit hall accommodation, mobile luggage transport, round-the-clock medical assistance, daily breakfast, afternoon lunch/Mahaprasad, evening snacks, and dinner during the entire yatra."
        },
        {
          heading: "2. Instant Digital Service Delivery (E-Pass & Receipt)",
          text: "Upon successful payment of the registration fee via the secure online payment gateway (Razorpay), service confirmation is instant. A digital Registration Pass containing a unique Devotee Registration Number and secure QR Code is displayed on-screen for immediate download and print. Additionally, an electronic confirmation message with registration details is dispatched automatically to the devotee's registered WhatsApp number and/or Email ID within 5 to 15 minutes."
        },
        {
          heading: "3. Physical Devotee Kit & Official ID Badge Handover (Fulfillment)",
          text: "All physical items associated with the pilgrimage—including the Official Laminated Devotee ID Badge with lanyard, Official Padyatra Cap, Yatra Badge, Baggage Identification Tags, and Route & Daily Halt Itinerary Booklet—are personally handed over to registered members at our registered office prior to departure."
        },
        {
          heading: "4. Kit Collection Schedule & Physical Handover Location",
          text: "Registered devotees must collect their physical Yatra Kit and ID Card in person from our Mandal office:\n\n• Handover Location: Shri Sai Bhajan Sanskrutik Mandal, 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup West, Mumbai - 400 078, Maharashtra, India.\n• Collection Window: December 18th to December 22nd (Between 10:00 AM and 8:00 PM IST daily).\n• Requirements: Devotees must present their digital registration pass (on mobile or printout) and a valid government-issued photo ID (Aadhaar Card) at the collection desk."
        },
        {
          heading: "5. Outstation & Distant Devotee Special Fulfillment",
          text: "For devotees traveling from outside Mumbai or distant districts who are unable to visit Bhandup between December 18th and 22nd, special desk arrangements are made at the flag-off venue on the morning of December 23rd (6:00 AM to 8:00 AM) to collect their ID card and kit directly before departure. Please inform the Mandal helpline in advance if you require morning-of-departure collection."
        },
        {
          heading: "6. Shipping / Courier Charges",
          text: "All ID card generation, printing, and kit items are completely included in the nominal membership fee. No separate shipping, handling, or courier charges are billed to devotees. Physical items are not dispatched via third-party post or commercial couriers to prevent lost credentials and ensure strict in-person verification for safety on the highway."
        },
        {
          heading: "7. Fulfillment Support & Helpdesk",
          text: "For any inquiries regarding registration pass verification, kit collection, or special assistance, devotees may contact our helpdesk:\n• Helpline: +91 98699 83860\n• Official Email: info@shreesaibhajan.org\n• Support Hours: 10:00 AM to 8:00 PM (Monday through Sunday)."
        }
      ],
      closing: "Official Trust Details: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup West, Mumbai, Maharashtra 400078, India. Contact: +91 98699 83860 | Email: info@shreesaibhajan.org | PAN: AAGTS3159L."
    },
    mr: {
      title: "सेवा पूर्तता आणि वितरण धोरण (Shipping & Delivery)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - पदयात्रा नोंदणी पावती, डिजिटल पास व पदयात्री किट वितरण नियमावली",
      badge: "Service Fulfillment Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडळ आयोजित वार्षिक श्री साई पालखी पदयात्रा (भांडुप ते शिर्डी - २३ डिसेंबर ते ३१ डिसेंबर) नोंदणी शुल्क भरणाऱ्या पदयात्रींसाठी सेवा पूर्तता, डिजिटल पावती आणि पदयात्री साहित्याचे वितरण धोरण खालीलप्रमाणे निश्चित करण्यात आले आहे:",
      items: [
        {
          heading: "१. सेवेचे स्वरूप व समावेश",
          text: "हे संकेतस्थळ केवळ वार्षिक शिर्डी पदयात्रेसाठी पदयात्री सभासद नोंदणी करण्याकरिता आहे. नोंदणी शुल्कामध्ये (रु. १,७००) ९ दिवसांच्या पदयात्रेतील मुक्काम, सामान वाहतूक वाहन, वैद्यकीय सुविधा, सकाळचा नाश्ता, दुपारचा महाप्रसाद, चहा व रात्रीचे भोजन या सर्व सुविधांचा समावेश आहे."
        },
        {
          heading: "२. तात्काळ डिजिटल सेवा वितरण (ई-पास व पावती)",
          text: "रेझरपे (Razorpay) गेटवेमार्फत नोंदणी शुल्क यशस्वीरित्या भरल्यानंतर नोंदणीची पूर्तता तात्काळ होते. संगणकावर/मोबाईलवर तात्काळ अधिकृत नोंदणी क्रमांक व क्यूआर कोड असलेला डिजिटल पास उपलब्ध होतो. याव्यतिरिक्त नोंदणीकृत व्हॉट्सॲप नंबर व ईमेलवर ५ ते १५ मिनिटांत अधिकृत पावती व नोंदणी संदेश पाठवला जातो."
        },
        {
          heading: "३. पदयात्री किट व अधिकृत ओळखपत्र प्रत्यक्ष वाटप (Fulfillment)",
          text: "पदयात्रेसाठी आवश्यक असणारे प्रत्यक्ष साहित्य—जसे की लॅमिनेटेड अधिकृत पदयात्री ओळखपत्र (गळ्यातील फीत/लॅनयार्डसह), पदयात्रा टोपी, पदयात्रा बॅज, सामान बॅग टॅग आणि संपूर्ण पदयात्रा मार्ग व मुक्काम वेळापत्रक पुस्तिका—प्रत्येक नोंदणीकृत पदयात्रीला प्रत्यक्ष मंडळ कार्यालयात सुपूर्द केले जाते."
        },
        {
          heading: "४. किट व ओळखपत्र वितरणाचे ठिकाण व वेळ",
          text: "सर्व पदयात्रींनी आपले ओळखपत्र व साहित्य खालील अधिकृत पत्त्यावर प्रत्यक्ष उपस्थित राहून स्वीकारावे:\n\n• वितरण केंद्र: श्री साईभजन सांस्कृतिक मंडळ, २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८.\n• वितरण कालावधी: १८ डिसेंबर ते २२ डिसेंबर (दररोज सकाळी १०:०० ते रात्री ८:०० या वेळेत).\n• आवश्यक कागदपत्रे: डिजिटल पास/नोंदणी क्रमांक मेसेज आणि मूळ आधार कार्ड (पडताळणीसाठी)."
        },
        {
          heading: "५. मुंबईबाहेरील व दूरवरून येणाऱ्या पदयात्रींसाठी विशेष व्यवस्था",
          text: "जे पदयात्री मुंबईबाहेरील अथवा लांबच्या जिल्ह्यांमधून थेट पदयात्रेसाठी येत आहेत, त्यांना २३ डिसेंबर रोजी सकाळी ६:०० ते ८:०० या वेळेत प्रस्थान मंडपात (भांडुप) थेट किट व ओळखपत्र देण्याची विशेष सोय केली जाते."
        },
        {
          heading: "६. कुरिअर अथवा पोस्टल शुल्क",
          text: "ओळखपत्र व साहित्य वितरणाचा सर्व खर्च नोंदणी शुल्कात समाविष्ट असून पदयात्रींकडून कोणतेही अतिरिक्त कुरिअर किंवा वितरण शुल्क आकारले जात नाही. महामार्गावरील सुरक्षिततेच्या कारणास्तव कोणालाही टपालाने किंवा कुरिअरने ओळखपत्र पाठवले जात नाही; केवळ प्रत्यक्ष पडताळणी करूनच किट दिले जाते."
        },
        {
          heading: "७. संपर्क व वितरण सहाय्यता",
          text: "नोंदणी पावती, डिजिटल पास किंवा किट वितरणाबाबत काही शंका असल्यास आमच्या हेल्पलाइनवर संपर्क साधावा:\n• मोबाईल: +९१ ९८६९९ ८३८६०\n• ईमेल: info@shreesaibhajan.org\n• कार्यालयीन वेळ: सकाळी १०:०० ते रात्री ८:०० (सोमवार ते रविवार)."
        }
      ],
      closing: "अधिकृत संपर्क व कार्यालय: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, महाराष्ट्र, भारत. संपर्क क्रमांक: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
    },
    hi: {
      title: "सेवा पूर्ति एवं वितरण नीति (Shipping & Delivery Policy)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - पदयात्रा पंजीकरण रसीद, डिजिटल पास और पदयात्री किट वितरण नियमावली",
      badge: "Service Fulfillment Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडल आयोजित वार्षिक श्री साई पालखी पदयात्रा (भांडुप से शिर्डी - २३ दिसंबर से ३१ दिसंबर) में भाग लेने वाले पदयात्रियों के लिए सेवा पूर्ति, डिजिटल पुष्टि और यात्रा किट वितरण नीति इस प्रकार है:",
      items: [
        {
          heading: "१. सेवा की प्रकृति एवं समाविष्ट सुविधाएं",
          text: "यह वेबसाइट वार्षिक शिर्डी पदयात्रा हेतु पदयात्री सदस्यता पंजीकरण के लिए है। पंजीकरण शुल्क (रु. १,७००) में ९ दिनों की पदयात्रा के दौरान विश्राम स्थल, सामान परिवहन, प्राथमिक चिकित्सा, सुबह का नाश्ता, दोपहर का महाप्रसाद, चाय और रात्रि भोजन की संपूर्ण व्यवस्था शामिल है।"
        },
        {
          heading: "२. तत्काल डिजिटल सेवा वितरण (ई-पास व रसीद)",
          text: "रेज़रपे (Razorpay) गेटवे के माध्यम से सफल भुगतान होते ही सेवा की पुष्टि तुरंत हो जाती है। स्क्रीन पर यूनिक रजिस्ट्रेशन नंबर और क्यूआर कोड युक्त डिजिटल पास तुरंत डाउनलोड हेतु उपलब्ध होता है। इसके अलावा पंजीकृत व्हाट्सएप व ईमेल पर ५ से १५ मिनट के भीतर पुष्टि संदेश भेजा जाता है।"
        },
        {
          heading: "३. भौतिक पदयात्री किट एवं आधिकारिक पहचान पत्र वितरण",
          text: "पदयात्रा हेतु आवश्यक सामग्री—जैसे लैमिनेटेड आधिकारिक पहचान पत्र (आईडी कार्ड), पदयात्रा टोपी, यात्रा बैज, बैग टैग और पदयात्रा मार्ग व पड़ाव मार्गदर्शिका—प्रत्येक पंजीकृत पदयात्री को प्रत्यक्ष रूप से मंडल कार्यालय में प्रदान की जाती है।"
        },
        {
          heading: "४. वितरण स्थल एवं समय-सारणी",
          text: "सभी पदयात्री अपना आईडी कार्ड और किट निम्नलिखित पते पर उपस्थित होकर प्राप्त करें:\n\n• वितरण स्थल: श्री साईभजन सांस्कृतिक मंडल, २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८.\n• वितरण अवधि: १८ दिसंबर से २२ दिसंबर (प्रतिदिन प्रातः १०:०० से रात्रि ८:०० बजे तक).\n• आवश्यक विवरण: डिजिटल पास/एसएमएस और आधार कार्ड की प्रति।"
        },
        {
          heading: "५. मुंबई से बाहर के पदयात्रियों हेतु विशेष व्यवस्था",
          text: "जो पदयात्री मुंबई से बाहर के जिलों से सीधे प्रस्थान दिवस पर पहुंच रहे हैं, उन्हें २३ दिसंबर को प्रातः ६:०० से ८:०० बजे के बीच प्रस्थान स्थल पर किट व आईडी कार्ड देने की विशेष व्यवस्था उपलब्ध रहती है।"
        },
        {
          heading: "६. कूरियर अथवा डाक शुल्क",
          text: "आईडी कार्ड और किट का संपूर्ण खर्च सदस्यता शुल्क में समाविष्ट है। किसी भी पदयात्री से कोई अलग कूरियर अथवा वितरण शुल्क नहीं लिया जाता है।"
        },
        {
          heading: "७. सहायता एवं संपर्क विवरण",
          text: "वितरण संबंधी किसी भी जानकारी अथवा सहायता हेतु संपर्क करें:\n• मोबाइल: +91 98699 83860\n• ईमेल: info@shreesaibhajan.org\n• समय: प्रातः १०:०० से रात्रि ८:०० बजे (सोमवार से रविवार)।"
        }
      ],
      closing: "आधिकारिक कार्यालय: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | पैन (PAN): AAGTS3159L."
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
            <PackageCheck size={14} />
            <span>{curr.badge}</span>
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
              मराठी (सेवा पूर्तता धोरण)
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

        {/* Intro Card */}
        <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-6 text-sm md:text-base text-stone-700 leading-relaxed">
          <p>{curr.intro}</p>
        </div>

        {/* Quick Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm">Instant Digital Pass</h4>
              <p className="text-xs text-stone-600 mt-1">Immediate online receipt & WhatsApp confirmation upon payment.</p>
            </div>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-orange-100 text-orange-800 shrink-0">
              <MapPin size={20} />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm">In-Person Handover</h4>
              <p className="text-xs text-stone-600 mt-1">Collect official ID card & kit at Mandal office, Bhandup West.</p>
            </div>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <Calendar size={20} />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm">Pre-Yatra Handover</h4>
              <p className="text-xs text-stone-600 mt-1">December 18th to 22nd (10 AM to 8 PM) before departure.</p>
            </div>
          </div>
        </div>

        {/* Policy Items List */}
        <div className="space-y-4">
          {curr.items.map((item, idx) => (
            <div key={idx} className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs hover:border-orange-300 transition-colors">
              <h3 className="text-lg md:text-xl font-serif font-bold text-stone-900 mb-2.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0"></span>
                <span>{item.heading}</span>
              </h3>
              <p className="text-stone-700 leading-relaxed text-sm md:text-base font-light whitespace-pre-line">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Closing Contact Card */}
        <div className="bg-stone-900 text-stone-200 border border-stone-800 rounded-2xl p-6 md:p-8 space-y-3 text-xs md:text-sm">
          <h4 className="font-bold text-white text-base">Institutional Compliance Information</h4>
          <p className="leading-relaxed text-stone-300">
            {curr.closing}
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ShippingPolicyPage;

