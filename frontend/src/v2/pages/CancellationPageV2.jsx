import React, { useState } from 'react';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { useTranslation } from 'react-i18next';
import { RotateCcw, ShieldCheck, AlertCircle } from 'lucide-react';

const CancellationPageV2 = () => {
  const { i18n } = useTranslation();
  useSEO('Cancellation & Refund Policy', 'Official cancellation and refund policy of Shri Sai Bhajan Sanskrutik Mandal for Padyatra registration and charitable donations.');
  const initialLang = (i18n.language && i18n.language.startsWith('mr')) ? 'mr' : (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState(initialLang);

  const content = {
    mr: {
      title: "रद्दीकरण आणि परतावा धोरण",
      subtitle: "श्री साईभजन सांस्कृतिक मंडळ (भांडुप) - अधिकृत रद्दीकरण व परतावा नियमावली",
      badge: "Cancellation & Refund Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.), मुंबई आयोजित वार्षिक श्री साई पालखी पदयात्रा (भांडुप ते शिर्डी) नोंदणी शुल्क आणि ऑनलाइन देणगी संदर्भातील अधिकृत रद्दीकरण आणि परतावा धोरण खालीलप्रमाणे आहे. ऑनलाइन नोंदणी किंवा देणगी देण्यापूर्वी कृपया हे नियम काळजीपूर्वक वाचावेत:",
      items: [
        {
          heading: "१. पदयात्रा नोंदणी रद्दीकरण व परतावा नियम",
          text: "नोंदणीकृत पदयात्री अपरिहार्य वैयक्तिक किंवा वैद्यकीय कारणास्तव पदयात्रेत सहभागी होऊ शकत नसल्यास, पदयात्रा सुरू होण्याच्या किमान ७ दिवस आधी (१५ डिसेंबरपूर्वी) रद्दीकरणाचा अर्ज ईमेलद्वारे (info@shreesaibhajan.org) अथवा मंडळ कार्यालयात प्रत्यक्ष भेट देऊन करू शकतात. वेळेत आलेल्या अर्जांसाठी ओळखपत्र व प्रशासकीय खर्च (रु. १००) वजा करून उर्वरित रक्कम परत केली जाईल. पदयात्रा सुरू होण्यास ७ दिवसांपेक्षा कमी कालावधी शिल्लक असताना अथवा किटचे वितरण झाल्यानंतर रद्दीकरण केल्यास कोणताही परतावा दिला जाणार नाही, कारण मुक्काम, अन्नधान्य आणि वाहनांची आगाऊ व्यवस्था पूर्ण झालेली असते."
        },
        {
          heading: "२. स्वेच्छिक देणगी व अन्नदान निधी (Donation Policy)",
          text: "पदयात्रा अन्नदान, महाप्रसाद, विद्यार्थी दत्तक योजना आणि आरोग्य केंद्रासाठी भाविकांनी दिलेली देणगी ही पूर्णपणे स्वेच्छेने दिलेली धर्मार्थ मदत आहे. एकदा अधिकृत पावती (Receipt) निर्गमित झाल्यानंतर कोणत्याही देणगीचा परतावा दिला जात नाही, कारण हा निधी तात्काळ समाजोपयोगी व धार्मिक सेवेसाठी नियोजित केला जातो."
        },
        {
          heading: "३. दुहेरी अथवा तांत्रिक त्रुटीमुळे झालेले अतिरिक्त देयक (Duplicate Payments)",
          text: "इंटरनेट खंडित होणे अथवा पेमेंट गेटवेमधील तांत्रिक त्रुटीमुळे एकाच नोंदणीसाठी अथवा देणगीसाठी बँक खात्यातून दोनदा रक्कम कापली गेल्यास, पडताळणीअंती अतिरिक्त कापली गेलेली संपूर्ण रक्कम (१००%) कोणतीही वजावट न करता दात्याला परत केली जाईल. यासाठी दात्याने व्यवहार संदर्भ क्रमांक (Transaction ID / UTR) info@shreesaibhajan.org वर अथवा व्हॉट्सॲपवर पाठवणे आवश्यक आहे."
        },
        {
          heading: "४. परतावा कालावधी व पद्धत (Refund Mode & Timelines)",
          text: "मान्य झालेला परतावा (Approved Refund) अर्ज मंजूर झाल्यापासून ५ ते ७ कामकाजाच्या दिवसांत (5-7 Business Days) ज्या मूळ बँक खात्यातून अथवा यूपीआय/कार्डवरून रक्कम भरली गेली होती त्याच खात्यात थेट जमा केला जाईल."
        },
        {
          heading: "५. अपरिहार्य परिस्थिती अथवा नैसर्गिक आपत्ती (Force Majeure)",
          text: "हवामान, शासकीय आदेश, आपत्ती अथवा प्रशासकीय निर्बंधांमुळे पदयात्रेच्या वेळापत्रकात बदल झाल्यास अथवा पदयात्रा पुढे ढकलली गेल्यास मंडळ पर्यायी तारीख जाहीर करेल. अशा वेळी नोंदणी पुढील तारखेसाठी वैध राहील."
        },
        {
          heading: "६. संपर्क व तक्रार निवारण (Grievance Redressal)",
          text: "रद्दीकरण अथवा परताव्यासंबंधी कोणत्याही चौकशीसाठी किंवा मदतीसाठी भाविक खालील अधिकृत संपर्क माध्यमांवर संपर्क साधू शकतात."
        }
      ],
      closing: "अधिकृत संपर्क व कार्यालय: श्री साईभजन सांस्कृतिक मंडळ (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, महाराष्ट्र, भारत. संपर्क क्रमांक: +९१ ९८६९९ ८३८६० | ईमेल: info@shreesaibhajan.org | विश्वस्त संस्था पॅन (PAN): AAGTS3159L."
    },
    en: {
      title: "Cancellation & Refund Policy",
      subtitle: "Official guidelines for Padyatra Registration Cancellation and Charitable Donations",
      badge: "Cancellation & Refund Policy",
      intro: "This Cancellation and Refund Policy applies to all participants registering for the annual Shri Sai Palkhi Padyatra (Bhandup to Shirdi) and devotees contributing voluntary donations to Shri Sai Bhajan Sanskrutik Mandal, Bhandup (W), Mumbai. Please review the following terms:",
      items: [
        {
          heading: "1. Padyatra Registration Cancellation & Refund",
          text: "Participants who wish to cancel their Padyatra registration due to unforeseen personal or medical reasons may submit a cancellation request at least 7 days prior to the commencement of the pilgrimage (on or before December 15th) via email to info@shreesaibhajan.org or in person at the Mandal office. For valid requests received before the deadline, a refund will be processed after deducting a nominal administrative fee of ₹100 towards ID card generation and kit preparation. Cancellation requests received within 7 days of departure or after the kit has been collected are non-refundable due to pre-committed logistical costs for lodging, catering, and transport."
        },
        {
          heading: "2. Voluntary Donations & Seva Contributions",
          text: "Donations offered towards Padyatra Annadaan (Maha Prasad), Student Adoption Scheme, and Healthcare Relief are voluntary charitable contributions. Once a donation transaction is successfully processed and an official receipt is issued, it cannot be cancelled or refunded as the funds are immediately allocated towards public welfare and charitable seva."
        },
        {
          heading: "3. Duplicate or Erroneous Transactions",
          text: "In the event of a technical glitch, network delay, or server error resulting in a duplicate debit for a single registration or donation, 100% of the excess amount will be refunded without any deductions upon verification. Devotees should submit the transaction IDs, payment screenshots, and bank debit SMS to info@shreesaibhajan.org or via WhatsApp to +91 98699 83860 within 7 days of the transaction."
        },
        {
          heading: "4. Refund Processing Mode & Timelines",
          text: "All approved refunds will be credited back directly to the original payment source (same bank account, debit/credit card, or UPI VPA) within 5 to 7 working days, subject to the clearing timelines of the customer's issuing bank."
        },
        {
          heading: "5. Event Rescheduling & Force Majeure",
          text: "In case of severe weather conditions, government safety directives, epidemic regulations, or unexpected administrative constraints causing changes to the pilgrimage itinerary, the Mandal reserves the right to reschedule the journey. In such cases, active registrations will remain valid for the revised dates."
        },
        {
          heading: "6. Grievance Redressal & Helpdesk",
          text: "For any cancellation queries, transaction issues, or refund status follow-ups, devotees may contact our dedicated helpline or visit the Mandal office during working hours."
        }
      ],
      closing: "Official Trust Details: SHRI SAIBHAJAN SANSKRITIK MANDAL, Registered Address: 26 Aadarsh Co-op Hsg Soc, S Road, Bhandup (West), Mumbai, Maharashtra 400078, India. Contact: +91 98699 83860 | Email: info@shreesaibhajan.org | Trust PAN: AAGTS3159L."
    },
    hi: {
      title: "रद्दीकरण एवं धनवापसी नीति",
      subtitle: "श्री साईभजन सांस्कृतिक मंडल (भांडुप) - आधिकारिक रद्दीकरण एवं रिफंड नियमावली",
      badge: "Cancellation & Refund Policy",
      intro: "श्री साईभजन सांस्कृतिक मंडल द्वारा आयोजित वार्षिक श्री साई पालखी पदयात्रा पंजीकरण शुल्क एवं ऑनलाइन दान सहयोग के संदर्भ में आधिकारिक रद्दीकरण एवं रिफंड नीति निम्नलिखित है:",
      items: [
        {
          heading: "१. पदयात्रा पंजीकरण रद्दीकरण एवं रिफंड नियम",
          text: "यदि कोई पंजीकृत पदयात्री अपरिहार्य कारणों से यात्रा में सम्मिलित होने में असमर्थ है, तो वह यात्रा प्रारंभ होने से कम से कम ७ दिन पूर्व (१५ दिसंबर तक) info@shreesaibhajan.org पर ईमेल भेजकर अथवा मंडल कार्यालय में उपस्थित होकर रद्दीकरण का आवेदन कर सकता है। समय पर प्राप्त आवेदनों के लिए पहचान पत्र एवं प्रशासनिक व्यय (₹१००) घटाकर शेष राशि वापस कर दी जाएगी। प्रस्थान से ७ दिन पूर्व अथवा किट प्राप्त होने के पश्चात कोई रिफंड नहीं दिया जाएगा।"
        },
        {
          heading: "२. ऐच्छिक दान एवं अन्नदान सहयोग (Donation Policy)",
          text: "अन्नदान, विद्यार्थी दत्तक योजना अथवा स्वास्थ्य सेवा हेतु दिया गया दान पूर्णतः ऐच्छिक है। आधिकारिक रसीद जारी होने के उपरांत दान राशि किसी भी परिस्थिति में वापस नहीं होगी, क्योंकि यह राशि तुरंत जनसेवा एवं धार्मिक कार्यों में नियोजित कर दी जाती है।"
        },
        {
          heading: "३. दोहरा अथवा त्रुटिवश हुआ भुगतान (Duplicate Transactions)",
          text: "तकनीकी त्रुटि के कारण यदि किसी भक्त के खाते से एक ही पंजीकरण या दान के लिए दो बार राशि कट जाती है, तो सत्यापन के पश्चात अतिरिक्त राशि शत-प्रतिशत (१००%) बिना किसी कटौती के वापस कर दी जाएगी।"
        },
        {
          heading: "४. रिफंड की समयावधि एवं माध्यम (Refund Timeline)",
          text: "स्वीकृत रिफंड राशि स्वीकृति के ५ से ७ कार्यदिवसों (5-7 Working Days) के भीतर उसी बैंक खाते, कार्ड अथवा यूपीआई में सीधे भेज दी जाएगी जिससे भुगतान किया गया था।"
        },
        {
          heading: "५. आपातकालीन स्थिति एवं कार्यक्रम परिवर्तन",
          text: "प्रशासनिक आदेश अथवा मौसम संबंधी आपात स्थिति में पदयात्रा स्थगित या पुनर्गठित होने पर पंजीकरण नई तिथियों के लिए स्वतः मान्य रहेगा।"
        },
        {
          heading: "६. सहायता एवं संपर्क विवरण",
          text: "रद्दीकरण अथवा रिफंड से संबंधित किसी भी पूछताछ हेतु भक्त हमारे आधिकारिक पते अथवा हेल्पलाइन नंबर पर संपर्क कर सकते हैं।"
        }
      ],
      closing: "आधिकारिक कार्यालय: श्री साईभजन सांस्कृतिक मंडल (SHRI SAIBHAJAN SANSKRITIK MANDAL), २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८, भारत. मोबाइल: +91 98699 83860 | ईमेल: info@shreesaibhajan.org | ट्रस्ट पैन (PAN): AAGTS3159L."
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
            <RotateCcw size={14} className="text-orange-600" />
            <span>{curr.badge}</span>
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
              onClick={() => setActiveTab('mr')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'mr' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              मराठी (रद्दीकरण व परतावा)
            </button>
            <button
              onClick={() => setActiveTab('en')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'en' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setActiveTab('hi')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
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

      <FooterV2 />
    </div>
  );
};

export default CancellationPageV2;

