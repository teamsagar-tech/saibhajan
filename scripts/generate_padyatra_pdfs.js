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
    langName: 'मराठी (Marathi)',
    mandalName: 'श्री साईभजन सांस्कृतिक मंडळ (रजि.)',
    regNo: '(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई. • धर्मदाय विश्वस्त क्र. एफ २२६७०.)',
    address: 'कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८',
    badge: 'वार्षिक पदयात्रा सोहळा • २३ डिसेंबर ते ३१ डिसेंबर २०२६ (वर्ष २८ वे)',
    title: 'श्री साई पालखी पदयात्रा माहिती पत्रक',
    subtitle: 'भांडुप ते शिर्डी — श्रद्धा, एकता व सामाजिक सलोख्याची पावन वाटचाल',
    invitationBadge: 'अतिशय महत्त्वपूर्ण अधिकृत सूचना',
    invitationText: 'श्री सद्गुरु साईनाथांच्या कृपाशिर्वादासह बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता श्री साईबाबा मंदिर, खिराडे कंपाऊंड, गणेश नगर, भांडुप (प.), मुंबई येथून श्री साईंच्या पालखीसह पदयात्रेचा शुभारंभ होणार आहे. तरी समस्त साईभक्तांनी अथांग भक्तीच्या या दिंडीरुपी भवसागरात सामील होऊन आपली सेवा श्री साईचरणी अर्पण करावी व कृतार्थ व्हावे.',
    overviewP1: 'दरवर्षी २३ डिसेंबरला, हजारो साईभक्त श्री साई पालखी पदयात्रेसाठी एकत्र येतात, हा श्री साईबाबा मंदिर, भांडुप, मुंबई ते समाधी मंदिर, शिर्डी असा एक पवित्र प्रवास आहे.',
    overviewP2: 'हा प्रवास पहाटे ४:०० वाजता काकड आरतीने सुरू होतो, त्यानंतर पालखी सोहळ्याची तयारी होते. सकाळी ८:०० वाजेपर्यंत, पालखीचा प्रवास सुरू होतो, ज्यामध्ये १५,००० हून अधिक भाविक भक्तीने एकत्र येतात, श्रद्धेने चालतात आणि साईबाबांच्या नावाचा जप करतात.',
    overviewP3: 'तीर्थयात्रेपेक्षा अधिक, साई पालखी पदयात्रा ही श्रद्धा, एकता आणि सामाजिक जबाबदारीची सामूहिक अभिव्यक्ती आहे.',
    pillarsTitle: 'पदयात्रेचे दोन मुख्य उद्देश व संदेश',
    pillar1Title: '१. सर्वधर्म समभाव सद्भावना यात्रा',
    pillar1Desc: 'श्री साईबाबांच्या "सबका मालिक एक" या शिकवणीचा प्रसार करणे, जात-धर्म-पंथाच्या भिंती ओलांडून सर्व समाजाला एका प्रेमाच्या धाग्यात बांधणे आणि राष्ट्रीय एकात्मता दृढ करणे हा या यात्रेचा मुख्य गाभा आहे.',
    pillar2Title: '२. व्यसनमुक्ती अभियान',
    pillar2Desc: 'पदयात्रेदरम्यान दारू, तंबाखू, गुटखा यांसारख्या घातक व्यसनांपासून मुक्त होऊन निरोगी, चारित्र्यसंपन्न आणि संस्कारक्षम जीवन जगण्याचा संदेश दिला जातो. हजारो तरुणांना व्यसनमुक्तीची शपथ दिली जाते.',
    routineTitle: 'पालखीतील आमची दैनिक दिनचर्या (Daily Schedule in Palkhi)',
    routineSubtitle: 'पहाटे ३ च्या दादांच्या शिटीपासून रात्रीच्या मुक्कामापर्यंतचा शिस्तबद्ध, भक्तीमय व सेवाभावी प्रवास.',
    routineItems: [
      { time: '३:०० AM', title: 'दादांची जागृती शिटी', desc: 'दादांच्या शिटीच्या आवाजाने शिबिर जागे होते; पदयात्री प्रातर्विधी आटोपून सामान सेवा वाहनात ठेवतात.' },
      { time: '४:३० AM', title: 'काकड आरती व साई स्नान', desc: 'चरण पादुकांचे पूजन, मंगल काकड आरती आणि सर्व पदयात्रींना गरमागरम चहा व ताज्या पोह्यांचा नाश्ता.' },
      { time: '५:३० AM', title: 'पालखी प्रस्थान व प्रभात फेरी', desc: 'सद्गुरु साईनाथांच्या जयघोषात भगवे ध्वज फडकावत पालखीची सकाळची शांत व भक्तीमय वाटचाल.' },
      { time: '८:३० AM', title: 'ग्रामीण स्वागत व फळ वाटप', desc: 'महामार्गावरील गावकरी व सेवा मंडळांतर्फे रांगोळी, पुष्पवृष्टी, ताजी फळे व लिंबू सरबत वाटप.' },
      { time: '१२:३० PM', title: 'दुपारचा विसावा व महाप्रसाद', desc: 'नियोजित आश्रम/शाळेत आगमन; गरमागरम सात्विक महाप्रसाद (डाळ, भात, भाजी, पोळी, खीर) व विश्रांती.' },
      { time: '३:३० PM', title: 'लेझीम, ढोल-ताशा व दुपारची वाटचाल', desc: 'तरुणांचे लेझीम पथक, ढोल-ताशांच्या गजरात आणि साईनामाच्या जयघोषात दुपारचा टप्पा उत्साहाने सुरू.' },
      { time: '७:०० PM', title: 'धूप आरती व संध्या सत्संग', desc: 'मुक्कामाच्या स्थळी आगमन, सुगंधी धूप, दीप आणि भजनांच्या सुरात सायंकाळची मंगल धूप आरती.' },
      { time: '८:३० PM', title: 'भोजन, वैद्यकीय सेवा व रात्रीचा विसावा', desc: 'गरम रात्रीचे भोजन, डॉक्टर पथकातर्फे पायांची मालिश, मलमपट्टी, औषधोपचार व शांत रात्रीचा मुक्काम.' }
    ],
    scheduleTitle: 'पदयात्रा दैनिक मार्ग वेळापत्रक २०२६ (९ दिवसांचे टप्पे)',
    scheduleSubtitle: 'मुंबई ते शिर्डी संपूर्ण २१०+ किमी पदभ्रमण तपशील',
    scheduleHeaders: ['टप्पा', 'दिनांक', 'सकाळची वाटचाल (Morning Route)', 'रात्रीचा मुक्काम (Night Stay & Route)', 'अंतर'],
    scheduleDays: [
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
    gratitudeTitle: 'कृतज्ञतापूर्वक आभार व संपर्क व्यवस्था',
    gratitudeText: 'श्री साई पालखी पदयात्रेचे हे २५+ वर्षांचे यशस्वी आयोजन महाराष्ट्र पोलीस, बृहन्मुंबई महानगरपालिका, ठाणे महानगरपालिका, श्री साईबाबा संस्थान ट्रस्ट, शिर्डी, महाराष्ट्र राज्य विद्युत वितरण कंपनी मर्यादित, विविध देवस्थान ट्रस्ट, सामाजिक संस्था, अन्नदाते, वैद्यकीय स्वयंसेवक आणि लाखो साईभक्तांच्या अविरत सहकार्यामुळेच शक्य होते.',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥"',
    author: '— श्री साईबाबा',
    contactsTitle: 'मंडळ संपर्क प्रतिनिधी'
  },

  hi: {
    langName: 'हिन्दी (Hindi)',
    mandalName: 'श्री साईं भजन सांस्कृतिक मंडल (रजि.)',
    regNo: '(रजि.क्रं. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई. • धर्मदाय ट्रस्ट क्र. एफ २२६७०.)',
    address: 'कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८',
    badge: 'वार्षिक पदयात्रा महोत्सव • २३ दिसंबर से ३१ दिसंबर २०२६ (वर्ष २८ वां)',
    title: 'श्री साई पालखी पदयात्रा विवरण पत्र',
    subtitle: 'भांडुप से शिर्डी — श्रद्धा, एकता और सामाजिक सद्भाव की पावन पदयात्रा',
    invitationBadge: 'अति महत्वपूर्ण आधिकारिक सूचना',
    invitationText: 'श्री सद्गुरु साईनाथ के कृपाशीर्वाद से बुधवार दि. २३ दिसंबर २०२६ को प्रातः ठीक ७.०० बजे श्री साईबाबा मंदिर, खिराडे कंपाउंड, गणेश नगर, भांडुप (प.), मुंबई से श्री साईं की पालखी के साथ पदयात्रा का शुभारंभ होगा। अतः समस्त साईं भक्त अथाह भक्ति के इस डिंडीरूपी भवसागर में सम्मिलित होकर अपनी सेवा श्री साईं चरणों में अर्पित कर कृतार्थ हों।',
    overviewP1: 'हर साल २३ दिसंबर को, हजारों साईं भक्त श्री साई पालखी पदयात्रा के लिए एकत्रित होते हैं, यह श्री साईबाबा मंदिर, भांडुप, मुंबई से समाधि मंदिर, शिर्डी तक की एक पावन पदयात्रा है।',
    overviewP2: 'यह यात्रा प्रातः ४:०० बजे काकड़ आरती से शुरू होती है, जिसके बाद पालखी की तैयारियां होती हैं। सुबह ८:०० बजे तक १५,००० से अधिक भक्त साईं नाम का जयघोष करते हुए श्रद्धापूर्वक कदम बढ़ाते हैं।',
    overviewP3: 'केवल एक तीर्थयात्रा ही नहीं, बल्कि श्री साई पालखी पदयात्रा श्रद्धा, सामाजिक एकता और निःस्वार्थ सेवा की एक जीवंत सामूहिक अभिव्यक्ति है।',
    pillarsTitle: 'पदयात्रा के दो मुख्य उद्देश्य व संदेश',
    pillar1Title: '१. सर्वधर्म समभाव सद्भावना यात्रा',
    pillar1Desc: 'श्री साईबाबा की "सबका मालिक एक" की शिक्षा का प्रचार, जाति-धर्म-संप्रदाय से परे सभी को प्रेम के सूत्र में बांधना और राष्ट्रीय अखंडता को मजबूत करना इस यात्रा का मुख्य संदेश है।',
    pillar2Title: '२. व्यसनमुक्ति अभियान',
    pillar2Desc: 'पदयात्रा के दौरान शराब, तंबाकू और अन्य नशों से मुक्त होकर स्वस्थ, अनुशासित और संस्कारित जीवन जीने का संदेश दिया जाता है। हजारों युवाओं को व्यसनमुक्ति का संकल्प दिलाया जाता है।',
    routineTitle: 'पालखी में हमारी दैनिक दिनचर्या (Daily Routine in Palkhi)',
    routineSubtitle: 'सुबह ३ बजे दादा की सीटी से लेकर रात के विश्राम तक का अनुशासित और भक्तिमय सफर।',
    routineItems: [
      { time: '३:०० AM', title: 'दादा की जागृति सीटी', desc: 'दादा की सीटी की गूंज से पूरा शिविर जाग जाता है; भक्त नित्यकर्म निपटाकर सामान सेवा वाहनों में सुरक्षित रखते हैं।' },
      { time: '४:३० AM', title: 'काकड़ आरती व साई स्नान', desc: 'चरण पादुकाओं का पूजन, काकड़ आरती और उसके पश्चात सभी पदयात्रियों को गर्म चाय व ताजे पोहे का नाश्ता।' },
      { time: '५:३० AM', title: 'पालखी प्रस्थान व प्रभात फेरी', desc: 'सद्गुरु साईनाथ के जयकारे के साथ भगवा ध्वज लहराते हुए पालखी की शांत व भक्तिमय प्रभात यात्रा।' },
      { time: '८:३० AM', title: 'ग्रामीण स्वागत व फल वितरण', desc: 'राजमार्ग के ग्रामीण व सेवा मंडलों द्वारा रंगोली, पुष्पवर्षा, ताजे फल व नींबू शरबत का भावपूर्ण वितरण।' },
      { time: '१२:३० PM', title: 'दोपहर का विश्राम व महाप्रसाद', desc: 'निर्धारित आश्रम/विद्यालय में पड़ाव; गरमागरम सात्विक महाप्रसाद (दाल, भात, सब्जी, रोटी, खीर) व विश्राम।' },
      { time: '३:३० PM', title: 'लेझिम, ढोल-ताशा व दोपहर का सफर', desc: 'युवाओं की लेझिम टोली, ढोल-ताशों की थाप और साईं भजनों के साथ दोपहर के चरण की पदयात्रा।' },
      { time: '७:०० PM', title: 'धूप आरती व संध्या सत्संग', desc: 'रात्रि पड़ाव पर आगमन, सुगंधित धूप, दीप और सामूहिक भजनों की गूंज के साथ भावपूर्ण धूप आरती।' },
      { time: '८:३० PM', title: 'भोजन, चिकित्सा सेवा व रात्रि विश्राम', desc: 'गर्म रात्रि भोजन, डॉक्टर टीम द्वारा पैरों की मालिश, मरहम-पट्टी, दवाएं और शांतिपूर्ण रात्रि विश्राम।' }
    ],
    scheduleTitle: 'पदयात्रा दैनिक मार्ग समय सारणी २०२६ (९ दिवसीय चरण)',
    scheduleSubtitle: 'मुंबई से शिर्डी संपूर्ण २१०+ किमी पदभ्रमण विवरण',
    scheduleHeaders: ['चरण', 'दिनांक', 'सुबह का मार्ग (Morning Route)', 'रात्रि पड़ाव (Night Stay & Route)', 'दूरी'],
    scheduleDays: [
      { day: 'चरण १', date: '२३ दिसंबर', morning: 'श्री साई मंदिर, खिराडे कंपाउंड, गणेश नगर, भांडुप (प.) से श्री साईबाबा मंदिर, वर्तकनगर, ठाणे', night: 'वर्तकनगर, ठाणे से राधेकृष्ण वेयरहाउस, टाटा हाउसिंग के सामने (रात्रि विश्राम)', dist: '२४ किमी' },
      { day: 'चरण २', date: '२४ दिसंबर', morning: 'राधेकृष्ण वेयरहाउस, टाटा हाउसिंग के सामने से शिवसाई रैन बसेरा आश्रम ट्रस्ट, पड़घा', night: 'शिवसाई रैन बसेरा आश्रम, पड़घा से एस. एस. जोंधले कॉलेज, आसनगांव / शहापुर (रात्रि विश्राम)', dist: '२८ किमी' },
      { day: 'चरण ३', date: '२५ दिसंबर', morning: 'एस. एस. जोंधले कॉलेज, आसनगांव से काव्या बिल्डकॉन, मुंबई-नासिक हाइवे, खर्डी', night: 'काव्या बिल्डकॉन, खर्डी से तळ्याचा माळ, लतीफ वाड़ी, कसारा (रात्रि विश्राम)', dist: '३२ किमी' },
      { day: 'चरण ४', date: '२६ दिसंबर', morning: 'तळ्याचा माळ, कसारा घाट चढ़ाई से श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी', night: 'श्री ओंकारेश्वर मंदिर, इगतपुरी से स्वराज होटल / बेलगांव फाटा, लक्ष्मी कुबेर मंदिर के पास (रात्रि विश्राम)', dist: '२६ किमी' },
      { day: 'चरण ५', date: '२७ दिसंबर', morning: 'बेलगांव फाटा से हनुमान मंदिर, पिंपलगांव मोर (दोपहर का विश्राम व स्वास्थ्य शिविर)', night: 'पिंपलगांव मोर से छत्रपति शिवाजी विद्यालय, देंडे फाटा चांदवड़ / पांढुर्ली (रात्रि विश्राम)', dist: '२९ किमी' },
      { day: 'चरण ६', date: '२८ दिसंबर', morning: 'देंडे फाटा / पांढुर्ली से बंधन लॉज, भटुवाड़ी सिन्नर (दोपहर का विश्राम)', night: 'भटुवाड़ी सिन्नर से श्री म्हाळसापती साई निवारा / भक्त निवास, वावी (रात्रि विश्राम)', dist: '३१ किमी' },
      { day: 'चरण ७', date: '२९ दिसंबर', morning: 'श्री म्हाळसापती साई निवारा, वावी से कवडदरा ग्रामपंचायत मारुति मंदिर', night: 'कवडदरा से श्री औताडे विद्यालय, पोहेगांव (रात्रि विश्राम)', dist: '२७ किमी' },
      { day: 'चरण ८', date: '३० दिसंबर', morning: 'श्री औताडे विद्यालय, पोहेगांव से शिर्डी पावन नगरी में भव्य पालखी आगमन व शोभायात्रा', night: 'शिर्डी आगमन, श्री साईबाबा समाधि मंदिर में ध्वज पूजन व संस्थान द्वारा स्वागत', dist: '१८ किमी' },
      { day: 'चरण ९', date: '३१ दिसं - १ जन', morning: 'श्री साई समाधि मंदिर दर्शन, महाप्रसाद वितरण व नववर्ष साई महाअभिषेक', night: 'सद्गुरु साईनाथ के मंगल आशीर्वाद लेकर मुंबई वापसी की यात्रा', dist: 'भक्तिमय समापन' }
    ],
    gratitudeTitle: 'कृतज्ञतापूर्वक आभार व संपर्क व्यवस्था',
    gratitudeText: 'श्री साई पालखी पदयात्रा का यह २५+ वर्षों का सफल आयोजन महाराष्ट्र पुलिस, मनपा, विभिन्न देवस्थान ट्रस्ट, सामाजिक संस्थाएं, अन्नदाता, चिकित्सा दल और लाखों साईभक्तों के निस्वार्थ सहयोग से ही संभव होता है।',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥"',
    author: '— श्री साईबाबा',
    contactsTitle: 'मंडल संपर्क प्रतिनिधि'
  },

  en: {
    langName: 'English',
    mandalName: 'Shree Sai Bhajan Sanskrutik Mandal (Regd.)',
    regNo: '(Reg. No. 960/1999 G.B.B.S.D. Maharashtra State Mumbai • Charity Trust No. F-22670)',
    address: 'Registered Address: 26 AADARSH CO OP HSG SOC, S ROAD, BHANDUP WEST, MUMBAI, MAHARASHTRA, 400078.',
    badge: 'Annual Pilgrimage Festival • 23rd December to 31st December 2026 (28th Year)',
    title: 'Shri Sai Palkhi Padyatra Information Brochure',
    subtitle: 'Bhandup to Shirdi — A Sacred Pilgrimage of Faith, Unity & Social Harmony',
    invitationBadge: 'Official Sacred Commencement Announcement',
    invitationText: 'With the divine blessings of Shri Sadguru Sainath Maharaj, the 28th Annual Shri Sai Palkhi Padyatra will commence on Wednesday, 23rd December 2026 at sharp 7:00 AM from Shri Saibaba Mandir, Khirade Compound, Ganesh Nagar, Bhandup (West), Mumbai. All Sai devotees are cordially invited to participate in this grand ocean of devotion and offer their sacred seva at the lotus feet of Sadguru Sainath.',
    overviewP1: 'Every year on 23rd December, thousands of Sai devotees come together for the Shri Sai Palkhi Padyatra, a sacred journey on foot from Shree Saibaba Mandir, Bhandup, Mumbai, to the Holy Samadhi Mandir in Shirdi.',
    overviewP2: 'The sacred journey begins in the early hours of the morning with Kakad Aarti at 4:00 AM, followed by divine preparations for the Palkhi procession. By 8:00 AM, the Palkhi begins its march, with 15,000+ devotees joining together in devotion, walking with faith and chanting the holy name of Sai Baba.',
    overviewP3: 'Far beyond a pilgrimage, the Sai Palkhi Padyatra is a living collective expression of faith, social harmony, universal brotherhood, and selfless seva.',
    pillarsTitle: 'Our Two Core Missions & Sacred Pillars',
    pillar1Title: '1. Sarva Dharma Sadbhavna Yatra',
    pillar1Desc: 'Inspired by Sai Baba’s timeless message of "Sabka Malik Ek", this pilgrimage dissolves all barriers of caste, creed, and community, fostering universal brotherhood, mutual respect, and national harmony.',
    pillar2Title: '2. Vyasan Mukti Abhiyan (De-addiction Mission)',
    pillar2Desc: 'Active public awareness drives along highways and rural villages discouraging alcohol, tobacco, and substance abuse, empowering youth and families towards a healthy, disciplined, and spiritual lifestyle.',
    routineTitle: 'Daily Routine in the Palkhi (How Our Day Goes)',
    routineSubtitle: 'A disciplined, uplifting 24-hour cycle of devotion, selfless service, and joyful camaraderie on the open highway.',
    routineItems: [
      { time: '3:00 AM', title: "Dada's Wake-up Whistle", desc: 'The morning begins with Dada blowing the traditional wake-up whistle. Padyatris wake up, finish ablutions, and pack luggage into service trucks.' },
      { time: '4:30 AM', title: 'Kakad Aarti & Sai Snan', desc: 'The sacred silver Charan and Sai idol receive holy snan followed by the soul-stirring Kakad Aarti. Hot tea and freshly cooked poha breakfast are served.' },
      { time: '5:30 AM', title: 'Palkhi Prasthan (Morning Walk)', desc: 'With sacred chants of "Shri Satchidananda Sadguru Sainath Maharaj Ki Jai", saffron flags take flight. The Palkhi resumes its march in the cool dawn.' },
      { time: '8:30 AM', title: 'Village Reception & Fruits', desc: 'Local villagers and seva mandals along the highway welcome the Palkhi with rangoli, flower petals, fresh bananas, apples, and cold lime juice.' },
      { time: '12:30 PM', title: 'Midday Halt & Mahaprasad', desc: 'The procession halts at designated ashrams or schools. A complete freshly prepared satvik meal (Dal, Rice, Sabji, Chapati, Kheer) is distributed with rest.' },
      { time: '3:30 PM', title: 'Afternoon Walk with Lezim & Dhol', desc: 'Youth volunteers and troupes lead with traditional Lezim, Dhol-Tasha, and devotional dance, invigorating pilgrims for the scenic afternoon miles.' },
      { time: '7:00 PM', title: 'Dhoop Aarti at Evening Camp', desc: 'Arrival at the night shelter venue. The evening Dhoop Aarti is performed with sacred incense, lamps, and chorus bhajans echoing across the camp.' },
      { time: '8:30 PM', title: 'Dinner, Medical Care & Night Rest', desc: 'Hot dinner is served. The Mandal doctor team treats blisters and muscle strain with oil massages, hot fomentation, and medicine before quiet night rest.' }
    ],
    scheduleTitle: 'Official 9-Day Itinerary & Route Schedule 2026',
    scheduleSubtitle: 'Mumbai to Shirdi 210+ km Sacred Route Details',
    scheduleHeaders: ['Stage', 'Date', 'Morning Walk Route', 'Night Halt Venue & Route', 'Distance'],
    scheduleDays: [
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
    gratitudeTitle: 'Gratitude, Support & Committee Contacts',
    gratitudeText: 'A journey of this scale is made possible not by one organization alone, but by the relentless devotion of Maharashtra Police, Brihanmumbai Municipal Corporation, Thane Municipal Corporation, Shree Saibaba Sansthan Trust, Shirdi, Maharashtra State Electricity Distribution Company Limited (MSEDCL), temple trusts, village panchayats, doctors, voluntary donors, and millions of Sai devotees.',
    quote: '"माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥"',
    author: '— Shri Sai Baba',
    contactsTitle: 'Committee Contact Representatives'
  }
};

function generateHTML(langCode) {
  const d = data[langCode];
  const isEn = langCode === 'en';

  return `<!DOCTYPE html>
<html lang="${langCode}">
<head>
<meta charset="utf-8">
<title>${d.title} - ${d.langName}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Inter:wght@400;500;600;700&display=swap');

  @page {
    size: A4 portrait;
    margin: 12mm 12mm 14mm 12mm;
    @bottom-center {
      content: "Page " counter(page);
    }
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: ${isEn ? "'Inter', -apple-system, sans-serif" : "'Noto Sans Devanagari', -apple-system, sans-serif"};
    color: #1c1917;
    background: #ffffff;
    font-size: 11pt;
    line-height: 1.5;
  }

  .header-card {
    border: 2px solid #8B1E13;
    border-radius: 12px;
    padding: 14px 18px;
    background: #FFFBF5;
    margin-bottom: 16px;
    text-align: center;
  }

  .invocation {
    font-size: 9.5pt;
    font-weight: 700;
    color: #8B1E13;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
  }

  .mandal-title {
    font-family: ${isEn ? "'Playfair Display', serif" : "'Noto Sans Devanagari', serif"};
    font-size: 19pt;
    font-weight: 800;
    color: #8B1E13;
    line-height: 1.2;
    margin-bottom: 3px;
  }

  .reg-no {
    font-size: 8.5pt;
    font-weight: 600;
    color: #57534e;
    margin-bottom: 2px;
  }

  .address {
    font-size: 8pt;
    color: #78716c;
  }

  .badge-banner {
    display: inline-block;
    background: #8B1E13;
    color: #ffffff;
    font-size: 9pt;
    font-weight: 700;
    padding: 4px 16px;
    border-radius: 20px;
    margin-top: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .doc-title-section {
    text-align: center;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1.5px solid #e7e5e4;
  }

  .doc-title {
    font-family: ${isEn ? "'Playfair Display', serif" : "'Noto Sans Devanagari', serif"};
    font-size: 16pt;
    font-weight: 800;
    color: #9A1C1F;
    margin-bottom: 3px;
  }

  .doc-subtitle {
    font-size: 10pt;
    font-weight: 600;
    color: #78350f;
  }

  .announcement-box {
    border: 2px solid #b45309;
    background: #fffbeb;
    border-radius: 10px;
    padding: 12px 14px;
    margin-bottom: 14px;
  }

  .announcement-badge {
    font-size: 8pt;
    font-weight: 800;
    color: #b45309;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
    display: block;
  }

  .announcement-text {
    font-size: 10.5pt;
    font-weight: 600;
    color: #451a03;
    line-height: 1.55;
  }

  .overview-section {
    margin-bottom: 14px;
    font-size: 10pt;
    color: #292524;
    line-height: 1.55;
  }

  .overview-section p {
    margin-bottom: 8px;
    text-align: justify;
  }

  .section-title {
    font-family: ${isEn ? "'Playfair Display', serif" : "'Noto Sans Devanagari', serif"};
    font-size: 12.5pt;
    font-weight: 800;
    color: #8B1E13;
    border-left: 4px solid #8B1E13;
    padding-left: 8px;
    margin: 16px 0 10px 0;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }

  .pillars-grid {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
  }

  .pillar-card {
    flex: 1;
    border: 1px solid #fed7aa;
    background: #fffaf5;
    border-radius: 8px;
    padding: 10px 12px;
  }

  .pillar-title {
    font-size: 10.5pt;
    font-weight: 700;
    color: #9a3412;
    margin-bottom: 4px;
  }

  .pillar-desc {
    font-size: 9pt;
    color: #44403c;
    line-height: 1.45;
  }

  .routine-table, .schedule-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 14px;
    font-size: 8.5pt;
  }

  .routine-table th, .schedule-table th {
    background: #8B1E13;
    color: #ffffff;
    padding: 6px 8px;
    text-align: left;
    font-weight: 700;
    font-size: 8.5pt;
  }

  .routine-table td, .schedule-table td {
    border: 1px solid #e7e5e4;
    padding: 5.5px 8px;
    vertical-align: top;
  }

  .routine-table tr:nth-child(even), .schedule-table tr:nth-child(even) {
    background: #fafaf9;
  }

  .time-cell, .stage-cell {
    font-weight: 700;
    color: #9a3412;
    white-space: nowrap;
    width: 75px;
  }

  .date-cell {
    font-weight: 700;
    color: #1c1917;
    white-space: nowrap;
    width: 90px;
  }

  .dist-cell {
    font-weight: 700;
    color: #8B1E13;
    white-space: nowrap;
    text-align: center;
    width: 70px;
  }

  .page-break {
    page-break-after: always;
    height: 0;
  }

  .contacts-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    font-size: 8pt;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed #d6d3d1;
  }

  .contact-item {
    background: #fbfbfa;
    border: 1px solid #e7e5e4;
    border-radius: 4px;
    padding: 4px 6px;
  }

  .contact-name {
    font-weight: 700;
    color: #8B1E13;
  }

  .contact-phone {
    font-family: monospace;
    font-size: 7.5pt;
    color: #292524;
  }

  .gratitude-box {
    background: #FFFBF5;
    border: 1px solid #fed7aa;
    border-radius: 8px;
    padding: 10px 12px;
    margin-top: 12px;
    text-align: center;
  }

  .quote-text {
    font-style: italic;
    font-weight: 700;
    font-size: 9.5pt;
    color: #451a03;
    margin-bottom: 2px;
  }

  .quote-author {
    font-size: 7.5pt;
    font-weight: 700;
    color: #b45309;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .footer-note {
    font-size: 7pt;
    color: #a8a29e;
    text-align: center;
    margin-top: 10px;
  }
</style>
</head>
<body>

  <!-- HEADER -->
  <div class="header-card">
    <div class="invocation">।। श्री गणेशाय नमः ।। &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ।। ॐ श्री साईनाथाय नमः ।।</div>
    <div class="mandal-title">${d.mandalName}</div>
    <div class="reg-no">${d.regNo}</div>
    <div class="address">${d.address}</div>
    <div class="badge-banner">${d.badge}</div>
  </div>

  <!-- TITLE -->
  <div class="doc-title-section">
    <h1 class="doc-title">${d.title}</h1>
    <p class="doc-subtitle">${d.subtitle}</p>
  </div>

  <!-- AUSPICIOUS INVITATION ANNOUNCEMENT -->
  <div class="announcement-box">
    <span class="announcement-badge">❖ ${d.invitationBadge} ❖</span>
    <p class="announcement-text">${d.invitationText}</p>
  </div>

  <!-- OVERVIEW PARAGRAPHS -->
  <div class="overview-section">
    <p>${d.overviewP1}</p>
    <p>${d.overviewP2}</p>
    <p>${d.overviewP3}</p>
  </div>

  <!-- SACRED PILLARS -->
  <div class="section-title">${d.pillarsTitle}</div>
  <div class="pillars-grid">
    <div class="pillar-card">
      <div class="pillar-title">${d.pillar1Title}</div>
      <div class="pillar-desc">${d.pillar1Desc}</div>
    </div>
    <div class="pillar-card">
      <div class="pillar-title">${d.pillar2Title}</div>
      <div class="pillar-desc">${d.pillar2Desc}</div>
    </div>
  </div>

  <!-- PAGE BREAK FOR CLEAN A4 SEPARATION -->
  <div class="page-break"></div>

  <!-- DAILY ROUTINE TABLE -->
  <div class="section-title">${d.routineTitle}</div>
  <p style="font-size: 8.5pt; color: #57534e; margin-bottom: 6px;">${d.routineSubtitle}</p>
  <table class="routine-table">
    <thead>
      <tr>
        <th style="width: 75px;">वेळ / Time</th>
        <th style="width: 160px;">कार्यक्रम / Activity</th>
        <th>तपशील / Description</th>
      </tr>
    </thead>
    <tbody>
      ${d.routineItems.map(item => `
        <tr>
          <td class="time-cell">${item.time}</td>
          <td style="font-weight: 700; color: #1c1917;">${item.title}</td>
          <td>${item.desc}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- DETAILED 9-DAY SCHEDULE TABLE -->
  <div class="section-title">${d.scheduleTitle}</div>
  <p style="font-size: 8.5pt; color: #57534e; margin-bottom: 6px;">${d.scheduleSubtitle}</p>
  <table class="schedule-table">
    <thead>
      <tr>
        <th style="width: 55px;">${d.scheduleHeaders[0]}</th>
        <th style="width: 80px;">${d.scheduleHeaders[1]}</th>
        <th>${d.scheduleHeaders[2]}</th>
        <th>${d.scheduleHeaders[3]}</th>
        <th style="width: 65px; text-align: center;">${d.scheduleHeaders[4]}</th>
      </tr>
    </thead>
    <tbody>
      ${d.scheduleDays.map(day => `
        <tr>
          <td class="stage-cell">${day.day}</td>
          <td class="date-cell">${day.date}</td>
          <td>${day.morning}</td>
          <td>${day.night}</td>
          <td class="dist-cell">${day.dist}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- GRATITUDE & COMMITTEE CONTACTS -->
  <div class="section-title">${d.gratitudeTitle}</div>
  <p style="font-size: 8.5pt; color: #44403c; line-height: 1.45;">${d.gratitudeText}</p>

  <div class="gratitude-box">
    <div class="quote-text">${d.quote}</div>
    <div class="quote-author">${d.author}</div>
  </div>

  <div style="font-size: 8.5pt; font-weight: 700; color: #8B1E13; margin-top: 10px;">${d.contactsTitle}:</div>
  <div class="contacts-grid">
    ${contacts.map(c => `
      <div class="contact-item">
        <div class="contact-name">${langCode === 'en' ? c.nameEn : langCode === 'hi' ? c.nameHi : c.nameMr}</div>
        <div class="contact-phone">${c.phone}</div>
      </div>
    `).join('')}
  </div>

  <div class="footer-note">
    अधिकृत संकेतस्थळ (Official Website): https://shrisaibhajansanskrutikmandal.com • पदयात्रा २०२६
  </div>

</body>
</html>`;
}

// Generate for all 3 languages
const langs = [
  { code: 'mr', filename: 'shri_sai_palkhi_padyatra_info_marathi.pdf', label: 'Marathi' },
  { code: 'hi', filename: 'shri_sai_palkhi_padyatra_info_hindi.pdf', label: 'Hindi' },
  { code: 'en', filename: 'shri_sai_palkhi_padyatra_info_english.pdf', label: 'English' }
];

const outDirPublic = path.join(__dirname, '../frontend/public/docs');
const outDirRoot = path.join(__dirname, '..');

fs.mkdirSync(outDirPublic, { recursive: true });

for (const lang of langs) {
  const htmlContent = generateHTML(lang.code);
  const tempHtmlPath = path.join('/tmp', `padyatra_${lang.code}.html`);
  const outPdfPublic = path.join(outDirPublic, lang.filename);
  const outPdfRoot = path.join(outDirRoot, `Shri_Sai_Palkhi_Padyatra_Info_${lang.label}.pdf`);

  fs.writeFileSync(tempHtmlPath, htmlContent, 'utf8');

  console.log(`Generating ${lang.label} PDF...`);
  const cmd = `"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${outPdfPublic}" "${tempHtmlPath}"`;
  execSync(cmd, { stdio: 'inherit' });

  // Copy to root directory
  fs.copyFileSync(outPdfPublic, outPdfRoot);
  console.log(`✓ Saved to: ${outPdfPublic}`);
  console.log(`✓ Saved to: ${outPdfRoot}`);
}

console.log('All 3 PDFs generated successfully!');

