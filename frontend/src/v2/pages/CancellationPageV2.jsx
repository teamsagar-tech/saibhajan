import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PolicyNavTabs from '../../components/PolicyNavTabs';
import { useTranslation } from 'react-i18next';
import { RotateCcw, ShieldCheck, AlertCircle } from 'lucide-react';

const CancellationPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Cancellation & Refund Policy', 'Official cancellation and refund policy of Shri Sai Bhajan Sanskrutik Mandal for Annual Shirdi Padayatra registration.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    en: {
      title: "Cancellation & Refund Policy",
      subtitle: "Official guidelines for Annual Shirdi Padayatra Member Registration Cancellation and Payment Refunds",
      badge: "Cancellation & Refund Policy",
      intro: "This Cancellation and Refund Policy applies to all devotees registering as participating members for the Annual Shri Sai Palkhi Padyatra (Bhandup to Shirdi, December 23rd to 31st) organized by Shri Sai Bhajan Sanskrutik Mandal, Bhandup (West), Mumbai. Please review the following terms carefully:",
      items: [
        {
          heading: "1. Padyatra Member Registration Cancellation & Cut-off Dates",
          text: "Devotees who wish to cancel their Padyatra registration due to unforeseen personal, family, or medical emergencies may submit a formal cancellation request at least 7 days prior to the commencement of the pilgrimage (on or before December 15th) via email to info@shreesaibhajan.org or in person at the Mandal office. For valid cancellation requests received on or before December 15th, a refund will be processed after deducting a nominal administrative charge of ₹100 towards ID card generation, digital pass processing, and kit reservation."
        },
        {
          heading: "2. Late Cancellation & Non-Refundable Period",
          text: "Cancellation requests received within 7 days of departure (after December 15th) or after the physical Yatra ID card and kit have been handed over are strictly non-refundable. This is because logistical resources—including highway passenger insurance, transit hall booking, meal provisioning, and luggage transport vehicles—are pre-contracted and committed based on final registration counts."
        },
        {
          heading: "3. Duplicate or Erroneous Transactions (100% Refund)",
          text: "In the event of a technical glitch, network delay, or banking server timeout resulting in a duplicate debit for a single registration, 100% of the excess amount will be refunded without any administrative deduction upon verification. Devotees should submit the transaction IDs, payment screenshots, or bank debit SMS to info@shreesaibhajan.org or via WhatsApp to +91 98699 83860 within 7 days of the transaction."
        },
        {
          heading: "4. Refund Processing Mode & Timelines (5 to 7 Working Days)",
          text: "All approved refunds will be credited back directly to the original payment source (the same bank account, debit/credit card, or UPI VPA from which the payment was initiated) within 5 to 7 working days, subject to the standard settlement timelines of the customer's issuing bank and payment gateway clearing."
        },
        {
          heading: "5. Event Rescheduling & Force Majeure",
          text: "In the rare event of extreme weather conditions, government safety directives, epidemic regulations, or administrative directives resulting in a date change or rescheduling of the pilgrimage, the Mandal will announce revised dates. In such circumstances, all active registrations will automatically remain valid for the rescheduled pilgrimage without additional fee."
        },
        {
          heading: "6. Grievance Redressal & Helpdesk Contact",
          text: "For any cancellation queries, transaction issues, or refund status follow-ups, devotees may contact our helpdesk:\n• Helpline: +91 98699 83860\n• Official Email: info@shreesaibhajan.org\n• Office Address: 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup West, Mumbai - 400 078."
        }
      ],
      closing: "Official Trust Details: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup West, Mumbai, Maharashtra 400078, India. Contact: +91 98699 83860 | Email: info@shreesaibhajan.org | PAN: AAGTS3159L."
    },
    mr: {
      title: "रद्दीकरण आणि परतावा धोरण (Cancellation & Refund)",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - वार्षिक शिर्डी पदयात्रा नोंदणी रद्दीकरण व परतावा नियमावली",
      badge: "Cancellation & Refund Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.), मुंबई आयोजित वार्षिक श्री साई पालखी पदयात्रा (भांडुप ते शिर्डी - २३ डिसेंबर ते ३१ डिसेंबर) नोंदणी शुल्क भरणाऱ्या सर्व पदयात्रींसाठी रद्दीकरण आणि परतावा धोरण खालीलप्रमाणे आहे. ऑनलाइन नोंदणी करण्यापूर्वी कृपया हे नियम काळजीपूर्वक वाचावेत:",
      items: [
        {
          heading: "१. पदयात्रा नोंदणी रद्दीकरण व अंतिम मुदत",
          text: "नोंदणीकृत पदयात्री अपरिहार्य वैयक्तिक किंवा वैद्यकीय कारणास्तव पदयात्रेत सहभागी होऊ शकत नसल्यास, पदयात्रा सुरू होण्याच्या किमान ७ दिवस आधी (१५ डिसेंबरपूर्वी) रद्दीकरणाचा अर्ज ईमेलद्वारे (info@shreesaibhajan.org) अथवा मंडळ कार्यालयात प्रत्यक्ष भेट देऊन करू शकतात. १५ डिसेंबरपूर्वी वेळेत आलेल्या अर्जांसाठी ओळखपत्र व प्रशासकीय खर्च (रु. १००) वजा करून उर्वरित रक्कम परत केली जाईल."
        },
        {
          heading: "२. मुदतीनंतरचे रद्दीकरण व विनापरतावा कालावधी",
          text: "पदयात्रा सुरू होण्यास ७ दिवसांपेक्षा कमी कालावधी शिल्लक असताना (१५ डिसेंबरनंतर) अथवा किटचे वितरण झाल्यानंतर रद्दीकरण केल्यास कोणताही परतावा दिला जाणार नाही, कारण मुक्काम, अन्नधान्य आणि वाहनांची आगाऊ व्यवस्था पदयात्रींच्या संख्येनुसार आधीच पूर्ण केलेली असते."
        },
        {
          heading: "३. दुहेरी अथवा तांत्रिक त्रुटीमुळे झालेले अतिरिक्त देयक (Duplicate Payments)",
          text: "इंटरनेट खंडित होणे अथवा पेमेंट गेटवेमधील तांत्रिक त्रुटीमुळे एकाच नोंदणीसाठी बँक खात्यातून दोनदा रक्कम कापली गेल्यास, पडताळणीअंती अतिरिक्त कापली गेलेली संपूर्ण रक्कम (१००%) कोणतीही वजावट न करता पदयात्रीला परत केली जाईल. यासाठी व्यवहार संदर्भ क्रमांक (Transaction ID / UTR) info@shreesaibhajan.org वर अथवा व्हॉट्सॲपवर (+९१ ९८६९९ ८३८६०) पाठवणे आवश्यक आहे."
        },
        {
          heading: "४. परतावा कालावधी व पद्धत (५ ते ७ कामकाजाचे दिवस)",
          text: "मान्य झालेला परतावा (Approved Refund) अर्ज मंजूर झाल्यापासून ५ ते ७ कामकाजाच्या दिवसांत (5-7 Business Days) ज्या मूळ बँक खात्यातून अथवा यूपीआय/कार्डवरून रक्कम भरली गेली होती त्याच खात्यात थेट जमा केला जाईल."
        },
        {
          heading: "५. अपरिहार्य परिस्थिती अथवा नैसर्गिक आपत्ती (Force Majeure)",
          text: "हवामान, शासकीय आदेश अथवा प्रशासकीय निर्बंधांमुळे पदयात्रेच्या वेळापत्रकात बदल झाल्यास अथवा पदयात्रा पुढे ढकलली गेल्यास मंडळ पर्यायी तारीख जाहीर करेल. अशा वेळी नोंदणी पुढील तारखेसाठी वैध राहील."
        },
        {
          heading: "६. संपर्क व तक्रार निवारण कक्ष",
          text: "रद्दीकरण अथवा परताव्यासंबंधी चौकशीसाठी संपर्क साधावा:\n• मोबाईल: +९१ ९८६९९ ८३८६०\n• ईमेल: info@shreesaibhajan.org\n• कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८."
        }
      ],
      closing: "अधिकृत संपर्क व कार्यालय: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, महाराष्ट्र, भारत. संपर्क क्रमांक: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
    },
    hi: {
      title: "रद्दीकरण एवं धनवापसी नीति",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - वार्षिक शिर्डी पदयात्रा पंजीकरण रद्दीकरण एवं रिफंड नियमावली",
      badge: "Cancellation & Refund Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडल द्वारा आयोजित वार्षिक श्री साई पालखी पदयात्रा (२३ दिसंबर से ३१ दिसंबर) में सम्मिलित होने वाले पदयात्रियों के लिए आधिकारिक रद्दीकरण एवं रिफंड नीति निम्नलिखित है:",
      items: [
        {
          heading: "१. पदयात्रा पंजीकरण रद्दीकरण एवं अंतिम तिथि",
          text: "यदि कोई पंजीकृत पदयात्री अपरिहार्य कारणों से यात्रा में सम्मिलित होने में असमर्थ है, तो वह यात्रा प्रारंभ होने से कम से कम ७ दिन पूर्व (१५ दिसंबर तक) info@shreesaibhajan.org पर ईमेल भेजकर अथवा मंडल कार्यालय में उपस्थित होकर रद्दीकरण का आवेदन कर सकता है। समय पर प्राप्त आवेदनों के लिए पहचान पत्र एवं प्रशासनिक व्यय (₹१००) घटाकर शेष राशि वापस कर दी जाएगी।"
        },
        {
          heading: "२. समय-सीमा के पश्चात रद्दीकरण",
          text: "प्रस्थान से ७ दिन पूर्व (१५ दिसंबर के पश्चात) अथवा किट प्राप्त होने के पश्चात कोई रिफंड नहीं दिया जाएगा, क्योंकि यात्रा के विश्राम स्थल, भोजन एवं परिवहन की पूर्व व्यवस्था पूरी हो चुकी होती है।"
        },
        {
          heading: "३. दोहरा अथवा त्रुटिवश हुआ भुगतान (१००% रिफंड)",
          text: "तकनीकी त्रुटि के कारण यदि किसी भक्त के खाते से एक ही पंजीकरण के लिए दो बार राशि कट जाती है, तो सत्यापन के पश्चात अतिरिक्त राशि शत-प्रतिशत (१००%) बिना किसी कटौती के वापस कर दी जाएगी।"
        },
        {
          heading: "४. रिफंड की समयावधि एवं माध्यम (५ से ७ कार्यदिवस)",
          text: "स्वीकृत रिफंड राशि स्वीकृति के ५ से ७ कार्यदिवसों (5-7 Working Days) के भीतर उसी बैंक खाते, कार्ड अथवा यूपीआई में सीधे भेज दी जाएगी जिससे भुगतान किया गया था।"
        },
        {
          heading: "५. आपातकालीन स्थिति एवं कार्यक्रम परिवर्तन",
          text: "प्रशासनिक आदेश अथवा मौसम संबंधी आपात स्थिति में पदयात्रा स्थगित या पुनर्गठित होने पर पंजीकरण नई तिथियों के लिए स्वतः मान्य रहेगा।"
        },
        {
          heading: "६. सहायता एवं संपर्क विवरण",
          text: "रद्दीकरण अथवा रिफंड से संबंधित किसी भी पूछताछ हेतु संपर्क करें:\n• मोबाइल: +91 98699 83860\n• ईमेल: info@shreesaibhajan.org\n• कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८."
        }
      ],
      closing: "आधिकारिक कार्यालय: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | पॅन (PAN): AAGTS3159L."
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
            <RotateCcw size={14} className="text-orange-600" />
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
              मराठी (रद्दीकरण व परतावा)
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
                <p className="text-stone-600 text-sm md:text-base font-light leading-relaxed whitespace-pre-line">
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

export default CancellationPageV2;
