const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const contacts = [
  { nameMr: 'श्री प्रदिप (भाई) सुर्वे', nameHi: 'श्री प्रदीप (भाई) सुर्वे', nameEn: 'Pradeep (Bhai) Surve', phone: '9869 983 860' },
  { nameMr: 'श्री सुधीर (भाऊ) राणे', nameHi: 'श्री सुधीर (भाऊ) राणे', nameEn: 'Sudhir (Bhau) Rane', phone: '9967 439 231' },
  { nameMr: 'श्री प्रसाद कोकाटे', nameHi: 'श्री प्रसाद कोकाटे', nameEn: 'Prasad Kokate', phone: '9892 919 069' },
  { nameMr: 'श्री नितीन गायचोर', nameHi: 'श्री नितिन गायचोर', nameEn: 'Nitin Gaichor', phone: '8108 844 922' },
  { nameMr: 'श्री प्रशांत घोरपडे', nameHi: 'श्री प्रशांत घोरपडे', nameEn: 'Prashant Ghorpade', phone: '9820 698 203' },
  { nameMr: 'श्री सचिन धुमाळ', nameHi: 'श्री सचिन धुमाल', nameEn: 'Sachin Dhumal', phone: '9833 604 163' },
  { nameMr: 'श्री प्रफुल्ल खानविलकर', nameHi: 'श्री प्रफुल्ल खानविलकर', nameEn: 'Prafulla Khanvilkar', phone: '7506 316 166' },
  { nameMr: 'श्री सुधीर सावंत', nameHi: 'श्री सुधीर सावंत', nameEn: 'Sudhir Sawant', phone: '7666 017 901' },
  { nameMr: 'श्री अतुल कांबळे', nameHi: 'श्री अतुल कांबले', nameEn: 'Atul Kamble', phone: '8433 706 772' },
  { nameMr: 'श्री अविनाश कोकाटे', nameHi: 'श्री अविनाश कोकाटे', nameEn: 'Avinash Kokate', phone: '9819 640 501' },
  { nameMr: 'श्री संतोष (दादा) दहितुले', nameHi: 'श्री संतोष (दादा) दहितुले', nameEn: 'Santosh (Dada) Dahitule', phone: '8169 793 493' },
  { nameMr: 'श्री नितीन देवरुकर', nameHi: 'श्री नितिन देवरुकर', nameEn: 'Nitin Devrukar', phone: '9867 111 490' }
];

const data = {
  mr: {
    langLabel: 'मराठी (Marathi)',
    mandalName: 'श्री साईभजन सांस्कृतिक मंडळ (रजि.)',
    regInfo: 'नोंदणी क्र. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई • धर्मदाय विश्वस्त क्र. एफ २२६७०',
    office: 'कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८',
    webUrl: 'अधिकृत संकेतस्थळ: https://shrisaibhajansanskrutikmandal.com/v2/padyatra',
    docType: 'वेबसाइट मजकूर तपासणी व मंजुरी मसुदा (Website Content Review Draft)',
    pageTitle: 'पदयात्रा माहिती (Padyatra Information)',
    pageSubtitle: 'भांडुप ते शिर्डी — श्रद्धा, एकता व सामाजिक सलोख्याची पावन वाटचाल (वार्षिक सोहळा: २३ डिसेंबर ते ३१ डिसेंबर)',
    
    sec1Title: '१. अधिकृत पदयात्रा शुभारंभ घोषणा (Official Announcement)',
    sec1Content: 'श्री सद्गुरु साईनाथांच्या कृपाशिर्वादासह बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता श्री साईबाबा मंदिर, खिराडे कंपाऊंड, गणेश नगर, भांडुप (प.), मुंबई येथून श्री साईंच्या पालखीसह पदयात्रेचा शुभारंभ होणार आहे. तरी समस्त साईभक्तांनी अथांग भक्तीच्या या दिंडीरुपी भवसागरात सामील होऊन आपली सेवा श्री साईचरणी अर्पण करावी व कृतार्थ व्हावे.',

    sec2Title: '२. पदयात्रेचा मुख्य उद्देश — आमचे दोन पवित्र स्तंभ',
    pillars: [
      {
        title: 'अ) सर्वधर्म सद्भावना यात्रा',
        desc: 'श्री साईबाबांच्या "सबका मालिक एक" या शिकवणीचा प्रसार करणे, जात-धर्म-पंथाच्या भिंती ओलांडून सर्व समाजाला एका प्रेमाच्या धाग्यात बांधणे आणि राष्ट्रीय एकात्मता दृढ करणे हा या यात्रेचा मुख्य गाभा आहे.'
      },
      {
        title: 'ब) व्यसनमुक्ती अभियान',
        desc: 'पदयात्रेदरम्यान दारू, तंबाखू, गुटखा यांसारख्या घातक व्यसनांपासून मुक्त होऊन निरोगी, चारित्र्यसंपन्न आणि संस्कारक्षम जीवन जगण्याचा संदेश दिला जातो. हजारो तरुणांना व्यसनमुक्तीची शपथ दिली जाते.'
      }
    ],

    sec3Title: '३. आमच्या श्री साई पालखी पदयात्रेतील एक दिवस — प्रत्येक पाऊल श्रद्धेचे, प्रत्येक मुक्काम सेवेचा',
    routineIntro: 'पहाटेच्या पहिल्या शिट्टीपासून रात्रीच्या भोजनापर्यंत प्रत्येक क्षण साई सेवेच्या समर्पणाची साक्ष देतो.',
    tagline: 'एक पालखी. एक प्रवास. हजारो हृदये. एक साई.',
    routine: [
      { time: 'पहाटे ३:००', name: 'सेवेची पहिली शिट्टी', desc: 'श्री साईभजन सांस्कृतिक मंडळाचे स्वयंसेवक आपले लाडके “दादा” यांच्या पहिल्या शिट्टीने दिवसाची सुरुवात होते. पदयात्री आणि पूजा समितीचे स्वयंसेवक उठून सकाळच्या होम पूजेसाठी सज्ज होतात. २०–३० भक्तांच्या सहभागाने पूजा पूर्ण झाल्यानंतर आरती केली जाते. त्याचवेळी सेवा समिती सर्वांसाठी गरमागरम चहाची व्यवस्था करते.' },
      { time: 'पहाटे ५:३०', name: 'पदयात्रेचा शुभारंभ', desc: 'सर्वप्रथम पहिले निशाण मार्गस्थ होते. त्यानंतर श्री साई पालखी, साईरथ आणि पदयात्री भक्तिभावाने यात्रेत सहभागी होतात.' },
      { time: 'सकाळी ८:००–९:००', name: 'नाश्ता सेवा', desc: 'पहिल्या विश्रांतीच्या ठिकाणी पावभाजी, उपमा, इडली-सांबार, मिसळपाव अशा विविध पदार्थांसह चहाची व्यवस्था केली जाते, ज्यामुळे पदयात्रींना पुढील प्रवासासाठी ऊर्जा मिळते.' },
      { time: 'दुपारी १२:३०', name: 'महाप्रसादाचे भोजन', desc: 'दुपारच्या मुक्कामात सुमारे १,८०० पदयात्रींसाठी ताजे आणि रुचकर भोजन तयार केले जाते. भाजी, भात, डाळ, चपाती, भाकरी आणि गोड पदार्थ असा संपूर्ण बेत असतो. दुपारच्या माध्यान्ह आरतीच्या वेळी साईंना नैवेद्य समर्पण केला जातो आणि त्यानंतर तो पवित्र नैवेद्य भक्तांना दिल्या जाणाऱ्या भोजनात मिसळला जातो.' },
      { time: 'संध्याकाळ', name: 'धूप आरती आणि अल्पोपहार', desc: 'सांज आरती (धूप आरती) करून पुढील प्रवासापूर्वी चहा, चकली, बिस्किटे आणि चिवडा अशा अल्पोपहाराची व्यवस्था केली जाते.' },
      { time: 'रात्रीचा मुक्काम', name: 'भोजन आणि विश्रांती', desc: 'दिवसभराचा प्रवास संपत असताना सेवा समिती पदयात्रींच्या सामानाची व्यवस्था करते आणि विश्रांतीसाठी तंबू उभारते. रात्रीच्या भोजनात ताजे शिजवलेले भाजी, डाळ, भात, चपाती किंवा भाकरी असे पदार्थ प्रेमाने वाढले जातात. प्रथम भोजन श्री साई पालखीला समर्पण केले जाते.' },
      { time: 'अखंड सेवा', name: 'शेवटच्या पदयात्रीपर्यंत सेवा', desc: 'प्रत्येक पदयात्रीला महाप्रसाद मिळावा, हेच आमचे ध्येय आहे. त्यामुळे शेवटचे निशाण मुक्कामस्थळी पोहोचेपर्यंत भोजन काउंटर सुरू ठेवले जातात. स्वयंसेवक प्रत्येक मुक्कामाला आधी भेट देऊन व्यवस्था करतात आणि पदयात्रींना मार्गदर्शन करतात.' }
    ],

    sec4Title: '४. पदयात्रा दैनिक मार्ग वेळापत्रक २०२६ (मुंबई ते शिर्डी ९ दिवसांचे टप्पे)',
    scheduleHeaders: ['टप्पा', 'तारीख', 'सकाळची वाटचाल (Morning Route)', 'रात्रीचा मुक्काम (Night Stay & Route)', 'अंतर'],
    schedule: [
      { day: 'टप्पा १', date: '२३ डिसेंबर', morning: 'श्री साई मंदिर, खिराडे कंपाऊंड, गणेश नगर, भांडुप (प.) ते श्री साईबाबा मंदिर, वर्तकनगर, ठाणे', night: 'वर्तकनगर, ठाणे ते राधेकृष्ण वेअरहाऊस, टाटा हौसिंग समोर (रात्रीचा मुक्काम)', dist: '२४ किमी' },
      { day: 'टप्पा २', date: '२४ डिसेंबर', morning: 'राधेकृष्ण वेअरहाऊस, टाटा हौसिंग समोर ते शिवसाई रैन बसेरा आश्रम ट्रस्ट, पडघा', night: 'शिवसाई रैन बसेरा आश्रम, पडघा ते एस. एस. जोंधळे कॉलेज, आसनगाव / शहापूर (रात्रीचा मुक्काम)', dist: '२८ किमी' },
      { day: 'टप्पा ३', date: '२५ डिसेंबर', morning: 'एस. एस. जोंधळे कॉलेज, आसनगाव ते काव्या बिल्डकॉन, मुंबई-नाशिक महामार्ग, खर्डी', night: 'काव्या बिल्डकॉन, खर्डी ते तळ्याचा माळ, लतीफ वाडी, कसारा (रात्रीचा मुक्काम)', dist: '३२ किमी' },
      { day: 'टप्पा ४', date: '२६ डिसेंबर', morning: 'तळ्याचा माळ, कसारा घाट चढण ते श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी', night: 'श्री ओंकारेश्वर मंदिर, इगतपुरी ते स्वराज हॉटेल / बेलगाव फाटा, लक्ष्मी कुबेर मंदिराजवळ (रात्रीचा मुक्काम)', dist: '२६ किमी' },
      { day: 'टप्पा ५', date: '२७ डिसेंबर', morning: 'बेलगाव फाटा ते हनुमान मंदिर, पिंपळगाव मोर (दुपारचा विसावा व आरोग्य शिबिर)', night: 'पिंपळगाव मोर ते छत्रपती शिवाजी विद्यालय, देंडे फाटा चांदवड / पांढुर्ली (रात्रीचा मुक्काम)', dist: '२९ किमी' },
      { day: 'टप्पा ६', date: '२८ डिसेंबर', morning: 'देंडे फाटा / पांढुर्ली ते बंधन लॉज, भटुवाडी सिन्नर (दुपारचा विसावा)', night: 'भटुवाडी सिन्नर ते श्री म्हाळसापती साई निवारा / भक्त निवास, वावी (रात्रीचा मुक्काम)', dist: '३१ किमी' },
      { day: 'टप्पा ७', date: '२९ डिसेंबर', morning: 'श्री म्हाळसापती साई निवारा, वावी ते कवडदरा ग्रामपंचायत मारुती मंदिर', night: 'कवडदरा ते श्री औताडे विद्यालय, पोहेगांव (रात्रीचा मुक्काम)', dist: '२७ किमी' },
      { day: 'टप्पा ८', date: '३० डिसेंबर', morning: 'श्री औताडे विद्यालय, पोहेगांव ते शिर्डी नगरीत भव्य पालखी आगमन व मिरवणूक', night: 'शिर्डी आगमन, श्री साईबाबा समाधी मंदिरात ध्वज पूजन व संस्थान स्वागत', dist: '१८ किमी' },
      { day: 'टप्पा ९', date: '३१ डिसें - १ जाने', morning: 'श्री साई समाधी मंदिर दर्शन, महाप्रसाद वाटप व नववर्ष साई महाअभिषेक', night: 'सद्गुरु साईनाथांचे कृपाशीर्वाद घेऊन मुंबई परतीचा प्रवास', dist: 'भक्तिमय सांगता' }
    ],

    sec5Title: '५. कृतज्ञतापूर्वक आभार व संतवचन',
    gratitudeText: 'श्री साई पालखी पदयात्रेचे हे २५+ वर्षांचे यशस्वी आयोजन महाराष्ट्र पोलीस, बृहन्मुंबई महानगरपालिका, ठाणे महानगरपालिका, विविध देवस्थान ट्रस्ट, सामाजिक संस्था, अन्नदाते, वैद्यकीय स्वयंसेवक आणि लाखो साईभक्तांच्या अविरत सहकार्यामुळेच शक्य होते.',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥" — श्री साईबाबा',

    sec6Title: '६. पदयात्रा नोंदणी आवाहन व संपर्क प्रतिनिधी',
    ctaText: 'नोंदणी सुरू आहे: भक्तीच्या पावन प्रवाहात सामील व्हा. आपले नाव, ओळखपत्र पास आणि बसची व्यवस्था आजच निश्चित करा.',
    contactLabel: 'मंडळ संपर्क प्रतिनिधी'
  },

  hi: {
    langLabel: 'हिन्दी (Hindi)',
    mandalName: 'श्री साईं भजन सांस्कृतिक मंडल (रजि.)',
    regInfo: 'पंजीकरण क्र. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई • धर्मदाय ट्रस्ट क्र. एफ २२६७०',
    office: 'कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८',
    webUrl: 'आधिकारिक वेबसाइट: https://shrisaibhajansanskrutikmandal.com/v2/padyatra',
    docType: 'वेबसाइट सामग्री सत्यापन एवं अनुमोदन प्रारूप (Website Content Review Draft)',
    pageTitle: 'पदयात्रा जानकारी (Padyatra Information)',
    pageSubtitle: 'भांडुप से शिर्डी — श्रद्धा, एकता और सामाजिक सद्भाव की पावन यात्रा (वार्षिक महोत्सव: २३ दिसंबर से ३१ दिसंबर)',

    sec1Title: '१. आधिकारिक पदयात्रा शुभारंभ घोषणा (Official Announcement)',
    sec1Content: 'श्री सद्गुरु साईनाथ के कृपाशीर्वाद से बुधवार दि. २३ दिसंबर २०२६ को प्रातः ठीक ७.०० बजे श्री साईबाबा मंदिर, खिराडे कंपाउंड, गणेश नगर, भांडुप (प.), मुंबई से श्री साईं की पालखी के साथ पदयात्रा का शुभारंभ होगा। अतः समस्त साईं भक्त अथाह भक्ति के इस डिंडीरूपी भवसागर में सम्मिलित होकर अपनी सेवा श्री साईं चरणों में अर्पित कर कृतार्थ हों।',

    sec2Title: '२. पदयात्रा का मुख्य उद्देश्य — हमारे दो पावन स्तंभ',
    pillars: [
      {
        title: 'क) सर्वधर्म सद्भावना यात्रा',
        desc: 'श्री साईबाबा की "सबका मालिक एक" की शिक्षा का प्रचार, जाति-धर्म-संप्रदाय से परे सभी को प्रेम के सूत्र में बांधना और राष्ट्रीय अखंडता को मजबूत करना इस यात्रा का मुख्य संदेश है।'
      },
      {
        title: 'ख) व्यसनमुक्ति अभियान',
        desc: 'पदयात्रा के दौरान शराब, तंबाकू और अन्य नशों से मुक्त होकर स्वस्थ, अनुशासित और संस्कारित जीवन जीने का संदेश दिया जाता है। हजारों युवाओं को व्यसनमुक्ति का संकल्प दिलाया जाता है।'
      }
    ],

    sec3Title: '३. हमारी श्री साईं पालखी पदयात्रा का एक दिन — हर कदम श्रद्धा का, हर पड़ाव सेवा का',
    routineIntro: 'सुबह ३ बजे की पहली सीटी से लेकर रात के भोजन तक, हर पल साईं सेवा के प्रति हमारे समर्पण को दर्शाता है।',
    tagline: 'एक पालखी। एक यात्रा। हज़ारों दिल। एक साईं।',
    routine: [
      { time: 'सुबह ३:०० बजे', name: 'सेवा की पहली सीटी', desc: 'श्री साईं भजन सांस्कृतिक मंडल के स्वयंसेवक, हमारे प्रिय “दादा” की पहली सीटी के साथ दिन की शुरुआत होती है। पदयात्री और पूजा समिति के स्वयंसेवक उठकर सुबह के होम पूजन की तैयारी करते हैं। २०–३० भक्तों की सहभागिता से पूजा संपन्न होती है, जिसके बाद आरती की जाती है। इसी दौरान सेवा समिति सभी के लिए गरमागरम चाय तैयार करती है।' },
      { time: 'सुबह ५:३० बजे', name: 'पदयात्रा का शुभारंभ', desc: 'सबसे पहले पहला निशान आगे बढ़ता है। इसके बाद श्री साईं पालखी और पदयात्री भक्तिभाव के साथ यात्रा में शामिल होते हैं।' },
      { time: 'सुबह ९:००–९:३० बजे', name: 'नाश्ता सेवा', desc: 'पहले पड़ाव पर पाव भाजी, उपमा, इडली-सांभर, मिसल पाव जैसे विभिन्न नाश्ते और चाय परोसी जाती है, ताकि पदयात्रियों को आगे की यात्रा के लिए ऊर्जा मिले।' },
      { time: 'दोपहर १:३० बजे', name: 'महाप्रसाद का भोजन', desc: 'दोपहर के पड़ाव पर लगभग १,५०० पदयात्रियों के लिए ताज़ा और स्वादिष्ट भोजन तैयार किया जाता है। इसमें सब्ज़ी, चावल, दाल, चपाती, भाकरी और मिठाई शामिल होती है। सबसे पहले भोजन श्री साईं पालखी को समर्पित किया जाता है, जिसके बाद पवित्र नैवेद्य भक्तों को परोसे जाने वाले भोजन में मिलाया जाता है।' },
      { time: 'शाम', name: 'धूप आरती और अल्पाहार', desc: 'सांध्य आरती (धूप आरती) करके आगे की यात्रा शुरू करने से पहले चाय के साथ चकली, बिस्कुट और चिवड़ा जैसे हल्के नाश्ते की व्यवस्था की जाती है।' },
      { time: 'रात्रि पड़ाव', name: 'भोजन और विश्राम', desc: 'दिनभर की यात्रा के बाद सेवा समिति पदयात्रियों के सामान की व्यवस्था करती है और विश्राम के लिए तंबू लगाती है। रात के भोजन में ताज़ा बनी सब्ज़ी, दाल, चावल, चपाती या भाकरी प्रेमपूर्वक परोसी जाती है। सबसे पहले भोजन श्री साईं पालखी को समर्पित किया जाता है।' },
      { time: 'अखंड सेवा', name: 'अंतिम पदयात्री तक निरंतर सेवा', desc: 'हमारा संकल्प है कि हर पदयात्री को महाप्रसाद मिले। इसलिए अंतिम पदयात्री के पड़ाव पर पहुँचने तक भोजन काउंटर खुले रहते हैं। स्वयंसेवक प्रत्येक पड़ाव का पहले से निरीक्षण करते हैं, व्यवस्थाएँ सुनिश्चित करते हैं और पदयात्रियों को मार्गदर्शन देते हैं।' }
    ],

    sec4Title: '४. पदयात्रा दैनिक मार्ग समय सारणी २०२६ (मुंबई से शिर्डी ९ दिवसीय चरण)',
    scheduleHeaders: ['चरण', 'दिनांक', 'सुबह का मार्ग (Morning Route)', 'रात्रि पड़ाव (Night Stay & Route)', 'दूरी'],
    schedule: [
      { day: 'चरण १', date: '२३ दिसंबर', morning: 'श्री साई मंदिर, खिराडे कंपाउंड, गणेश नगर, भांडुप (प.) से श्री साईबाबा मंदिर, वर्तकनगर, ठाणे', night: 'वर्तकनगर, ठाणे से राधेकृष्ण वेयरहाउस, टाटा हाउसिंग के सामने (रात्रि विश्राम)', dist: '२४ किमी' },
      { day: 'चरण २', date: '२४ दिसंबर', morning: 'राधेकृष्ण वेयरहाउस, टाटा हाउसिंग के सामने से शिवसाई रैन बसेरा आश्रम ट्रस्ट, पड़घा', night: 'शिवसाई रैन बसेरा आश्रम, पड़घा से एस. एस. जोंधले कॉलेज, आसनगांव / शहापुर (रात्रि विश्राम)', dist: '२८ किमी' },
      { day: 'चरण ३', date: '२५ दिसंबर', morning: 'एस. एस. जोंधले कॉलेज, आसनगांव से काव्या बिल्डकॉन, मुंबई-नासिक हाइवे, खर्डी', night: 'काव्या बिल्डकॉन, खर्डी से तळ्याचा माळ, लतीफ वाड़ी, कसारा (रात्रि विश्राम)', dist: '३२ किमी' },
      { day: 'चरण ४', date: '२६ दिसंबर', morning: 'तळ्याचा माळ, कसारा घाट चढ़ाई से श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी', night: 'श्री ओंकारेश्वर मंदिर, इगतपुरी से स्वराज होटल / बेलगांव फाटा, लक्ष्मी कुबेर मंदिर के पास (रात्रि विश्राम)', dist: '२६ किमी' },
      { day: 'चरण ५', date: '२७ दिसंबर', morning: 'बेलगांव फाटा से हनुमान मंदिर, पिंपलगांव मोर (दोपहर का विश्राम व स्वास्थ्य शिविर)', night: 'पिंपलगांव मोर से छत्रपति शिवाजी विद्यालय, देंडे फाटा चांदवड़ / पांढुर्ली (रात्रि विश्राम)', dist: '२९ किमी' },
      { day: 'चरण ६', date: '२८ दिसंबर', morning: 'देंडे फाटा / पांढुर्ली से बंधन लॉज, भटुवाड़ी सिन्नर (दोपहर का विश्राम)', night: 'भटुवाड़ी सिन्नर से श्री म्हाळसापती साई निवारा / भक्त निवास, वावी (रात्रि विश्राम)', dist: '३१ किमी' },
      { day: 'चरण ७', date: '२९ दिसंबर', morning: 'श्री म्हाळसापती साई निवारा, वावी से कवडदरा ग्रामपंचायत मारुति मंदिर', night: 'कवडदरा से श्री औताडे विद्यालय, पोहेगांव (रात्रि विश्राम)', dist: '२७ किमी' },
      { day: 'चरण ८', date: '३० दिसंबर', morning: 'श्री औताडे विद्यालय, पोहेगांव से शिर्डी पावन नगरी में भव्य पालखी आगमन व शोभायात्रा', night: 'शिर्डी आगमन, श्री साईबाबा समाधि मंदिर में ध्वज पूजन व संस्थान द्वारा स्वागत', dist: '१८ किमी' },
      { day: 'चरण ९', date: '३१ दिसं - १ जन', morning: 'श्री साई समाधि मंदिर दर्शन, महाप्रसाद वितरण व नववर्ष साई महाअभिषेक', night: 'सद्गुरु साईनाथ के मंगल आशीर्वाद लेकर मुंबई वापसी की यात्रा', dist: 'भक्तिमय समापन' }
    ],

    sec5Title: '५. कृतज्ञतापूर्वक आभार व संतवचन',
    gratitudeText: 'श्री साई पालखी पदयात्रा का यह २५+ वर्षों का सफल आयोजन महाराष्ट्र पुलिस, मनपा, विभिन्न देवस्थान ट्रस्ट, सामाजिक संस्थाएं, अन्नदाता, चिकित्सा दल और लाखों साईभक्तों के निस्वार्थ सहयोग से ही संभव होता है।',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥" — श्री साईबाबा',

    sec6Title: '६. पदयात्रा पंजीकरण व संपर्क प्रतिनिधि',
    ctaText: 'पंजीकरण शुरू है: भक्ति की दिव्य धारा में शामिल हों। अपना पंजीकरण, पहचान पत्र पास और बस की व्यवस्था आज ही सुनिश्चित करें।',
    contactLabel: 'मंडल संपर्क प्रतिनिधि'
  },

  en: {
    langLabel: 'English',
    mandalName: 'Shri Sai Bhajan Sanskrutik Mandal (Regd.)',
    regInfo: 'Reg. No. 960/1999 G.B.B.S.D. Maharashtra State, Mumbai • Public Trust Reg. No. F-22670',
    office: 'Office: Dwarakamai, Opp. Adarsh Co-op Hsg Soc., Near Utkarsh Nagar, Ganesh Nagar, Bhandup (W), Mumbai - 400078',
    webUrl: 'Official Webpage: https://shrisaibhajansanskrutikmandal.com/v2/padyatra',
    docType: 'Website Content Review & Approval Draft',
    pageTitle: 'Padyatra Information',
    pageSubtitle: 'Bhandup to Shirdi — A Journey of Faith, Unity & Social Harmony (Annual Pilgrimage: 23rd Dec to 31st Dec)',

    sec1Title: '1. Official Pilgrimage Commencement Announcement',
    sec1Content: 'With the divine blessings of Shri Sadguru Sainath Maharaj, the sacred Shri Sai Palkhi Padyatra will commence on Wednesday, 23rd December 2026 at sharp 7:00 AM from Shri Saibaba Mandir, Khirade Compound, Ganesh Nagar, Bhandup (W), Mumbai. We cordially invite all Sai devotees to immerse themselves in this boundless ocean of devotion and offer their sacred seva at the lotus feet of Shri Sai Baba.',

    sec2Title: '2. Core Mission & Sacred Pillars',
    pillars: [
      {
        title: 'A) Sarva Dharma Sadbhavna Yatra',
        desc: 'Inspired by Sai Baba’s timeless message of "Sabka Malik Ek", this pilgrimage dissolves all barriers of caste, creed, and community, fostering universal brotherhood, harmony, and national unity.'
      },
      {
        title: 'B) Vyasan Mukti Abhiyan (Addiction-Free Drive)',
        desc: 'Active public awareness drives along highways and rural villages discouraging alcohol, tobacco, and substance abuse, empowering youth and families towards a healthy, disciplined, and spiritual lifestyle.'
      }
    ],

    sec3Title: '3. A Day in Our Sai Palkhi Padyatra — Every Step in Faith, Every Halt in Seva',
    routineIntro: 'From the first whistle at 3:00 AM to dinner at night, every moment reflects our commitment to Sai Seva.',
    tagline: 'One Palkhi. One Journey. Thousands of Hearts. One Sai.',
    routine: [
      { time: '3:00 AM', name: "The First Whistle", desc: 'The day begins with the first whistle from our beloved “Dada,” a Shri Sai Bhajan Sanskrutik Mandal volunteer. Padyatris and Pooja Samiti volunteers wake up and prepare for the morning Hoom, performed by 20–30 devotees, followed by Aarti. Meanwhile, the Seva Samiti prepares hot tea for everyone.' },
      { time: '5:30 AM', name: 'The Journey Begins', desc: 'The Pahile Nishan leads the way, followed by Shri Sai Palkhi and the Padyatris, beginning another day of faith and devotion.' },
      { time: '9:00–9:30 AM', name: 'Breakfast Seva', desc: 'The first halt brings a freshly prepared breakfast of Pav Bhaji, Upma, Idli-Sambhar, Misal Pav and other varieties, along with tea, to energise the Padyatris for the journey ahead.' },
      { time: '1:30 PM', name: 'Lunch as Maha Prasad', desc: 'At noon, volunteers serve a wholesome meal of vegetables, rice, dal, chapati, bhakri and sweets to approximately 1,500 Padyatris. The first serving is offered to Shri Sai Palkhi, and the sacred offering is mixed into the food served to the devotees.' },
      { time: 'Evening', name: 'Dhoop Aarti and Snacks', desc: 'A refreshing halt brings Dhoop Aarti, tea and light snacks such as chakli, biscuits and chivda before the journey resumes.' },
      { time: 'Night Halt', name: 'Dinner and Rest', desc: 'At the night halt, the Seva Samiti arranges the Padyatris’ luggage, sets up sleeping tents and prepares dinner for everyone. Food is also lovingly offered to Shri Sai Palkhi, continuing the spirit of devotion and seva.' },
      { time: 'Continuous Seva', name: 'Seva Until the Last Padyatri', desc: 'Our vision is that every Padyatri receives Maha Prasad. Therefore, food counters remain open until the last Padyatri reaches the halt. Volunteers visit every halt in advance, organise arrangements and guide Padyatris along the route for a smoother journey.' }
    ],

    sec4Title: '4. Official 9-Day Itinerary & Route Schedule 2026',
    scheduleHeaders: ['Stage', 'Date', 'Morning Walk Route', 'Night Halt Venue & Route', 'Distance'],
    schedule: [
      { day: 'Day 1', date: '23 Dec', morning: 'Shri Sai Mandir, Khirade Compound, Ganesh Nagar, Bhandup (W) to Shri Saibaba Mandir, Vartaknagar, Thane', night: 'Vartaknagar, Thane to Radhekrishna Warehouse, Opp. Tata Housing (Night Stay)', dist: '24 km' },
      { day: 'Day 2', date: '24 Dec', morning: 'Radhekrishna Warehouse, Opp. Tata Housing to Shivsai Rain Basera Ashram Trust, Padgha', night: 'Shivsai Rain Basera Ashram, Padgha to S.S. Jondhale College, Asangaon / Shahapur (Night Stay)', dist: '28 km' },
      { day: 'Day 3', date: '25 Dec', morning: 'S.S. Jondhale College, Asangaon to Kavya Buildcon, Mumbai-Nashik Highway, Khardi', night: 'Kavya Buildcon, Khardi to Talyacha Mal, Latif Wadi, Kasara (Night Stay)', dist: '32 km' },
      { day: 'Day 4', date: '26 Dec', morning: 'Talyacha Mal, Kasara Ghat climb to Omkareshwar Mahadev Mandir, Igatpuri', night: 'Omkareshwar Mandir, Igatpuri to Swaraj Hotel / Belgaon Phata, Near Lakshmi Kuber Mandir (Night Stay)', dist: '26 km' },
      { day: 'Day 5', date: '27 Dec', morning: 'Belgaon Phata to Hanuman Mandir, Pimpalgaon Mor (Noon Halt & Health Camp)', night: 'Pimpalgaon Mor to Chhatrapati Shivaji Vidyalaya, Dende Phata, Chandwad / Pandhurli (Night Stay)', dist: '29 km' },
      { day: 'Day 6', date: '28 Dec', morning: 'Dende Phata / Pandhurli to Bandhan Lodge, Bhatuwadi, Sinnar (Midday Halt)', night: 'Bhatuwadi, Sinnar to Shri Mhalasapati Sai Niwara / Bhakt Niwas, Vavi (Night Stay)', dist: '31 km' },
      { day: 'Day 7', date: '29 Dec', morning: 'Shri Mhalasapati Sai Niwara, Vavi to Kawaddara Gram Panchayat Maruti Mandir', night: 'Kawaddara to Shri Autade Vidyalaya, Pohegaon (Night Stay)', dist: '27 km' },
      { day: 'Day 8', date: '30 Dec', morning: 'Shri Autade Vidyalaya, Pohegaon - Grand Procession entry into Holy Shirdi Shrine', night: 'Shirdi Holy Arrival, Dhwaj Pujan & Welcome by Shri Saibaba Sansthan Trust, Shirdi', dist: '18 km' },
      { day: 'Day 9', date: '31 Dec - 1 Jan', morning: 'Shri Sai Samadhi Mandir Darshan, Mahaprasad distribution, and New Year Sai Abhishek', night: 'Blessings from Sadguru Sainath Maharaj and return journey to Mumbai', dist: 'Devotional Conclusion' }
    ],

    sec5Title: '5. Gratitude & Reverence',
    gratitudeText: 'A journey of this scale is made possible not by one organization alone, but by the relentless devotion of Sai Sansthan Shirdi, Maharashtra Police, municipal authorities, village panchayats, doctors, voluntary donors, and millions of Sai devotees.',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥" — Shri Sai Baba',

    sec6Title: '6. Pilgrimage Registration & Committee Contacts',
    ctaText: 'Registrations Open: Step into the divine stream of devotion. Secure your registration, ID Card pass, and bus accommodation today.',
    contactLabel: 'Committee Contact Representatives'
  }
};

function renderLangContent(d, langKey) {
  const isEn = langKey === 'en';

  return `
    <div class="header-doc">
      <div class="mandal-name">${d.mandalName}</div>
      <div class="mandal-sub">${d.regInfo}</div>
      <div class="mandal-addr">${d.office}</div>
      <div class="meta-strip">
        <span>${d.docType}</span> &bull; 
        <span>${d.langLabel}</span> &bull; 
        <span>दिनांक: २ नोव्हेंबर २०२६</span>
      </div>
      <div class="web-url">${d.webUrl}</div>
    </div>

    <div class="page-title-box">
      <h1 class="page-title">${d.pageTitle}</h1>
      <p class="page-subtitle">${d.pageSubtitle}</p>
    </div>

    <!-- Section 1 -->
    <div class="section">
      <h2 class="section-title">${d.sec1Title}</h2>
      <div class="announcement-block">
        ${d.sec1Content}
      </div>
    </div>

    <!-- Section 2 -->
    <div class="section">
      <h2 class="section-title">${d.sec2Title}</h2>
      ${d.pillars.map(p => `
        <div class="pillar-box">
          <div class="pillar-heading">${p.title}</div>
          <div class="pillar-text">${p.desc}</div>
        </div>
      `).join('')}
    </div>

    <!-- Section 3 -->
    <div class="section">
      <h2 class="section-title">${d.sec3Title}</h2>
      <p class="intro-note">${d.routineIntro}</p>
      <table class="plain-table routine-table">
        <thead>
          <tr>
            <th style="width: 15%;">वेळ (Time)</th>
            <th style="width: 30%;">टप्पा / कार्यक्रम</th>
            <th style="width: 55%;">तपशील (Details)</th>
          </tr>
        </thead>
        <tbody>
          ${d.routine.map(r => `
            <tr>
              <td class="bold">${r.time}</td>
              <td class="bold">${r.name}</td>
              <td>${r.desc}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${d.tagline ? `<div class="quote-box" style="margin-top: 8px; font-weight: 700; color: #111;">${d.tagline}</div>` : ''}
    </div>

    <!-- Section 4 -->
    <div class="section page-break-before">
      <h2 class="section-title">${d.sec4Title}</h2>
      <table class="plain-table schedule-table">
        <thead>
          <tr>
            <th style="width: 11%;">${d.scheduleHeaders[0]}</th>
            <th style="width: 14%;">${d.scheduleHeaders[1]}</th>
            <th style="width: 33%;">${d.scheduleHeaders[2]}</th>
            <th style="width: 32%;">${d.scheduleHeaders[3]}</th>
            <th style="width: 10%; text-align: right;">${d.scheduleHeaders[4]}</th>
          </tr>
        </thead>
        <tbody>
          ${d.schedule.map(s => `
            <tr>
              <td class="bold">${s.day}</td>
              <td class="bold">${s.date}</td>
              <td>${s.morning}</td>
              <td>${s.night}</td>
              <td style="text-align: right; font-weight: 600;">${s.dist}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${d.tagline ? `<div class="quote-box" style="margin-top: 8px; font-weight: 700; color: #111;">${d.tagline}</div>` : ''}
    </div>

    <!-- Section 5 -->
    <div class="section">
      <h2 class="section-title">${d.sec5Title}</h2>
      <p class="plain-p">${d.gratitudeText}</p>
      <div class="quote-box">${d.quote}</div>
    </div>

    <!-- Section 6 -->
    <div class="section">
      <h2 class="section-title">${d.sec6Title}</h2>
      <p class="plain-p" style="margin-bottom: 12px;"><strong>${d.ctaText}</strong></p>
      <div class="contacts-heading"><strong>${d.contactLabel}:</strong></div>
      <table class="plain-table contacts-table">
        <tbody>
          ${Array.from({ length: Math.ceil(contacts.length / 3) }, (_, rowIdx) => {
            const row = contacts.slice(rowIdx * 3, rowIdx * 3 + 3);
            return `
              <tr>
                ${row.map(c => {
                  const name = isEn ? c.nameEn : (langKey === 'hi' ? c.nameHi : c.nameMr);
                  return `<td><strong>${name}</strong>: ${c.phone}</td>`;
                }).join('')}
                ${row.length < 3 ? '<td colspan="' + (3 - row.length) + '"></td>' : ''}
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
      ${d.tagline ? `<div class="quote-box" style="margin-top: 8px; font-weight: 700; color: #111;">${d.tagline}</div>` : ''}
    </div>
  `;
}

function buildHTML(bodyContent, title) {
  return `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');

  @page {
    size: A4 portrait;
    margin: 14mm 14mm 14mm 14mm;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Noto Sans Devanagari', 'Inter', -apple-system, sans-serif;
    color: #111111;
    background: #ffffff;
    font-size: 10pt;
    line-height: 1.5;
  }

  .header-doc {
    border-bottom: 2px solid #222222;
    padding-bottom: 8px;
    margin-bottom: 14px;
    text-align: center;
  }

  .mandal-name {
    font-size: 16pt;
    font-weight: 800;
    color: #111111;
    letter-spacing: 0.3px;
    margin-bottom: 2px;
  }

  .mandal-sub {
    font-size: 8.5pt;
    color: #333333;
    font-weight: 500;
    margin-bottom: 2px;
  }

  .mandal-addr {
    font-size: 8pt;
    color: #555555;
    margin-bottom: 4px;
  }

  .meta-strip {
    font-size: 8.5pt;
    color: #222222;
    font-weight: 600;
    margin-top: 4px;
    border-top: 1px dotted #888888;
    padding-top: 4px;
  }

  .web-url {
    font-size: 8pt;
    color: #444444;
    margin-top: 2px;
  }

  .page-title-box {
    margin-bottom: 14px;
    text-align: center;
    border-bottom: 1px solid #cccccc;
    padding-bottom: 8px;
  }

  .page-title {
    font-size: 15pt;
    font-weight: 800;
    color: #111111;
    margin-bottom: 3px;
  }

  .page-subtitle {
    font-size: 9.5pt;
    font-weight: 600;
    color: #333333;
  }

  .section {
    margin-bottom: 14px;
    page-break-inside: avoid;
  }

  .section-title {
    font-size: 11.5pt;
    font-weight: 700;
    color: #111111;
    border-bottom: 1.5px solid #333333;
    padding-bottom: 3px;
    margin-bottom: 8px;
    text-transform: none;
  }

  .announcement-block {
    border: 1.5px solid #222222;
    background: #fbfbfb;
    padding: 10px 14px;
    font-size: 10pt;
    font-weight: 600;
    line-height: 1.6;
    color: #111111;
    text-align: justify;
    margin-bottom: 4px;
  }

  .pillar-box {
    margin-bottom: 8px;
    padding-left: 10px;
    border-left: 3px solid #444444;
  }

  .pillar-heading {
    font-size: 10pt;
    font-weight: 700;
    color: #111111;
    margin-bottom: 2px;
  }

  .pillar-text {
    font-size: 9.5pt;
    color: #222222;
    line-height: 1.5;
  }

  .intro-note {
    font-size: 9pt;
    color: #444444;
    font-style: italic;
    margin-bottom: 6px;
  }

  .plain-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
    margin-bottom: 6px;
    font-size: 9pt;
  }

  .plain-table th, .plain-table td {
    border: 1px solid #999999;
    padding: 5px 8px;
    vertical-align: top;
    line-height: 1.4;
  }

  .plain-table th {
    background: #eeeeee;
    color: #000000;
    font-weight: 700;
    text-align: left;
  }

  .plain-table td.bold {
    font-weight: 600;
    color: #111111;
  }

  .plain-p {
    font-size: 9.5pt;
    color: #222222;
    line-height: 1.55;
    text-align: justify;
    margin-bottom: 6px;
  }

  .quote-box {
    font-style: italic;
    font-weight: 600;
    text-align: center;
    padding: 6px;
    border-top: 1px dashed #888888;
    border-bottom: 1px dashed #888888;
    margin: 8px 0;
    font-size: 9.5pt;
  }

  .contacts-heading {
    font-size: 9.5pt;
    margin-bottom: 4px;
  }

  .contacts-table td {
    font-size: 8.5pt;
    padding: 4px 6px;
    border: 1px solid #bbbbbb;
  }

  .page-break-before {
    page-break-before: always;
  }

  .lang-divider {
    page-break-before: always;
    border-top: 3px double #000000;
    padding-top: 20px;
    margin-top: 20px;
  }
</style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}

// Generate Individual Plain PDFs
const outputDir = path.resolve(__dirname, '..');
const publicDocsDir = path.resolve(__dirname, '../frontend/public/docs');

if (!fs.existsSync(publicDocsDir)) {
  fs.mkdirSync(publicDocsDir, { recursive: true });
}

['mr', 'hi', 'en'].forEach(langKey => {
  const d = data[langKey];
  const htmlContent = buildHTML(renderLangContent(d, langKey), `${d.pageTitle} - ${d.langLabel}`);
  const tempHtmlPath = path.resolve(outputDir, `temp_plain_${langKey}.html`);
  const pdfFileName = `Shri_Sai_Palkhi_Padyatra_Plain_${langKey.toUpperCase()}.pdf`;
  const pdfOutputPath = path.resolve(outputDir, pdfFileName);
  const publicPdfPath = path.resolve(publicDocsDir, `shri_sai_palkhi_padyatra_plain_${langKey}.pdf`);

  fs.writeFileSync(tempHtmlPath, htmlContent, 'utf-8');

  console.log(`Generating Plain PDF for ${langKey.toUpperCase()}...`);
  execSync(`"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfOutputPath}" "${tempHtmlPath}"`);
  fs.copyFileSync(pdfOutputPath, publicPdfPath);
  fs.unlinkSync(tempHtmlPath);
  console.log(`Saved: ${pdfOutputPath} & ${publicPdfPath}`);
});

// Generate All-in-One Plain PDF (Marathi + Hindi + English)
const allContent = `
  ${renderLangContent(data.mr, 'mr')}
  <div class="lang-divider"></div>
  ${renderLangContent(data.hi, 'hi')}
  <div class="lang-divider"></div>
  ${renderLangContent(data.en, 'en')}
`;
const allHtml = buildHTML(allContent, 'Shri Sai Palkhi Padyatra Complete Website Content - Plain Review Copy');
const tempAllHtml = path.resolve(outputDir, 'temp_plain_all.html');
const allPdfName = 'Shri_Sai_Palkhi_Padyatra_Plain_ALL_LANGUAGES.pdf';
const allPdfPath = path.resolve(outputDir, allPdfName);
const publicAllPdfPath = path.resolve(publicDocsDir, 'shri_sai_palkhi_padyatra_plain_all.pdf');

fs.writeFileSync(tempAllHtml, allHtml, 'utf-8');
console.log('Generating Combined Plain PDF (All Languages)...');
execSync(`"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${allPdfPath}" "${tempAllHtml}"`);
fs.copyFileSync(allPdfPath, publicAllPdfPath);
fs.unlinkSync(tempAllHtml);
console.log(`Saved: ${allPdfPath} & ${publicAllPdfPath}`);

console.log('All Plain PDFs successfully generated!');
