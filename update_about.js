const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'frontend/src/locales/en.js');
const mrPath = path.join(__dirname, 'frontend/src/locales/mr.js');
const hiPath = path.join(__dirname, 'frontend/src/locales/hi.js');
const aboutPagePath = path.join(__dirname, 'frontend/src/v2/pages/AboutPageV2.jsx');

const updateLocale = (filePath, localeKey, newAboutData) => {
  let content = fs.readFileSync(filePath, 'utf8');
  // Simple regex to replace the about: { ... } block
  const aboutRegex = /about: \{[\s\S]*?\},\n  activities:/;
  
  let newAboutString = 'about: {\n';
  for (const [key, value] of Object.entries(newAboutData)) {
    newAboutString += `    ${key}: ${JSON.stringify(value)},\n`;
  }
  newAboutString = newAboutString.slice(0, -2) + '\n  },\n  activities:';

  content = content.replace(aboutRegex, newAboutString);
  fs.writeFileSync(filePath, content, 'utf8');
};

const enAbout = {
  heritage: "Our Heritage",
  title: "Hitguj <1>Saibhajanache</1>",
  subtitle: "About the Institution in Brief",
  intro1: "With the blessings of Sadguru Shri Sainath Maharaj, Shree Saibhajan Sanskrutik Mandal was established in 1999. To spread and practice the teachings of Shri Sainath—such as social reform, bringing all religions together (Sarva Dharma Samabhav), Shraddha-Saburi (Faith and Patience), compassion for all living beings, and 'Sabka Malik Ek'—the Mandal organizes an annual padayatra (foot pilgrimage) from Bhandup (Mumbai) to Shirdi between 23rd December and 30th December.",
  intro2: "Shree Saibhajan is not merely an institution; it is a family. Every Sai worker, volunteer, devotee, guide, donor, and advertiser eagerly participates in our well-planned programs. Here, there are no 'office bearers'—everyone is a member of the family.",
  initiativesTitle: "Our Initiatives",
  initiativesSubtitle: "Our Mandal operates across religious, educational, health, environmental, and social sectors.",
  religiousTitle: "Religious",
  religiousDesc: "Annual Padayatra from Bhandup to Shirdi (23 Dec - 30 Dec) promoting Sarva Dharma Samabhav and Vyasanmukti (addiction-free life), along with Sai Bhandara (Maha Prasad) and Annadaan.",
  educationalTitle: "Educational",
  educationalDesc: "Under the 'Vidyarthi Dattak Yojana' (Student Adoption Scheme), we support around 150 needy and meritorious students (1st to 10th std) annually. This includes providing uniforms, school bags, umbrellas, notebooks, textbooks, compass boxes, school fees, building funds, computer fees, and tuition fees. We also run a Study Center and Book Bank, and offer Career Guidance & Counseling for 10th and 12th standard students.",
  healthTitle: "Health",
  healthDesc: "We operate the 'Shree Saibhajan Arogya Kendra' (Health Center) providing treatments by expert doctors at minimal charitable rates. We also have a Pathology Center for all types of blood tests at low rates, and regularly organize Health Camps.",
  environmentTitle: "Environment",
  environmentDesc: "Inspired by Sai Baba, who used to plant and water saplings in Shirdi, we actively undertake Tree Plantation Drives ('Plant Trees, Save Trees') and participate in the Swachh Bharat Abhiyan by organizing cleanliness drives during our Padayatra.",
  socialTitle: "Social",
  socialDesc: "Under the 'Gram Sudhar Abhiyan' (Village Improvement Campaign), we distribute food, clothes, grains, and essential items in tribal hamlets like Varaskol Pada (Khardi, Tal. Kasara) and Datli (Sinnar). We also organize health checkup camps in Pimpalgaon Mor.",
  culturalTitle: "Cultural",
  culturalDesc: "We organize a special Deepavali Utsav bringing together the adopted students and their parents. We also host cultural programs to encourage the students' artistic and athletic talents.",
  futureGoalsTitle: "Our Future Goals",
  goal1: "Fully Equipped Cardiac Ambulance",
  goal2: "Yoga Center for Mental Health",
  goal3: "Dialysis Center",
  goal4: "Public Awareness on Organ Donation",
  goal5: "Computer Training Center",
  goal6: "Generic Medical Store",
  gratitudeTitle: "Our Gratitude",
  gratitudeText: "To all the generous donors, advertisers, Sai Sevaks who enhance the glory of the Sai Palkhi, brothers and sisters, participating pilgrims, and the citizens of Bhandup and Mumbai who shower their love on all our activities—the Shree Saibhajan Sanskrutik Mandal will forever remain indebted for your invaluable contributions.",
  signoff: "Yours faithfully,",
  signoffName: "Shree Saibhajan"
};

const mrAbout = {
  heritage: "आमचा वारसा",
  title: "हितगुज <1>साईभजनचे</1>",
  subtitle: "संस्थेबद्दल थोडक्यात",
  intro1: "सद्गुरू श्री साईनाथ महाराजांच्या कृपाशिर्वादाने १९९९ मध्ये श्रीसाईभजन सांस्कृतिक मंडळाची स्थापना झाली. थोर समाजसुधारक, समाज प्रबोधनकार, सर्व धर्मीयांना एकत्र घेऊन धर्माने चालणारे, सर्वधर्म समभाव, सर्वप्रती सद्भावना, श्रध्दा-सबुरी, भुतदया, सबका मालिक एक आणि विश्वबंधुत्व अशा श्री सद्गुरू श्री साईनाथांच्या शिकवणीचा प्रचार आणि प्रसार करून ते कृतीत आणण्याच्या उद्देशाने प्रतिवर्षी २३ डिसेंबर ते ३० डिसेंबर या कालावधीमध्ये भांडुप (मुंबई) ते श्री क्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा मंडळ करते.",
  intro2: "श्री साईभजनच्या नियोजनबद्ध आणि यशस्वी अशा प्रत्येक कार्यक्रमाची माहिती संबंधीत प्रत्येक साई कार्यकर्ता, साई सेवक, साईभक्त, मार्गदर्शक, देणगीदार आणि जाहिरातदार यांना साईप्रेरणेने आपसूकच माहिती असते. श्री साईभजन ही एक संस्था नसून परिवार आहे आणि येथे पदाधिकारी हे पद नसून प्रत्येकजण परिवारातील सदस्य आहेत.",
  initiativesTitle: "संस्थेचे उपक्रम",
  initiativesSubtitle: "श्रीसाईभजन सांस्कृतिक मंडळ ही संस्था धार्मिक, शैक्षणिक, आरोग्य, पर्यावरण व सामाजिक क्षेत्रात कार्यरत आहे.",
  religiousTitle: "धार्मिक",
  religiousDesc: "प्रतिवर्षी दि. २३ डिसेंबर ते ३० डिसेंबर भांडुप ते शिर्डी पालखीसह पदयात्रा सोहळा (सर्व धर्म समभाव, सद्भावनायात्रा आणि व्यसनमुक्ती अभियान) तसेच श्री साईभंडारा (सहभोजन, अन्नदान).",
  educationalTitle: "शैक्षणिक",
  educationalDesc: "विद्यार्थी दत्तक योजना अंतर्गत प्रतिवर्षी १ ली ते १० वीच्या सरासरी १५० गरजू व गुणवंत विद्यार्थ्यांचा समावेश (गणवेश, स्कुल बॅग, छत्री, वह्या, पुस्तके, कंपास बॉक्स, शालेय फी, संगणक फी इ.). अध्ययन केंद्र आणि पुस्तक पेढी, तसेच १० वी व १२ वीच्या विद्यार्थ्यांसाठी करिअर गाईडन्स व काऊंसिलींग.",
  healthTitle: "आरोग्य",
  healthDesc: "श्रीसाईभजन आरोग्य केंद्र अंतर्गत अल्प (चॅरिटेबल) दरांमध्ये तज्ञ डॉक्टरांद्वारे तपासणी व उपचार. श्रीसाईभजन रक्तनिदान केंद्र (पॅथॉलॉजीमध्ये) रक्तांच्या सर्व प्रकारच्या चाचण्या अल्पदरात. आरोग्य शिबिरांचे आयोजन.",
  environmentTitle: "पर्यावरण",
  environmentDesc: "श्री सद्गुरू साईनाथ महाराजांनी शिर्डी येथे स्वतः वेगवेगळ्या फूलाफळांची झाडे लावून बाग फुलविली होती. याच विचारातून 'झाडे लावा झाडे जगवा' अभियानाद्वारे वृक्षारोपण आणि 'स्वच्छ भारत अभियानाद्वारे' पदयात्रे दरम्यान स्वच्छता मोहीम.",
  socialTitle: "सामाजिक",
  socialDesc: "ग्राम सुधार अभियान अंतर्गत वरसकोळ पाडा (खर्डी) येथे आदिवासी पाड्यांमध्ये अन्नदान व वस्त्रदान, धान्य तसेच जीवनावश्यक वस्तूंचे वाटप आणि दातली (सिन्नर), पिंपळगाव मोर येथे आरोग्य तपासणी शिबिराचे आयोजन.",
  culturalTitle: "सांस्कृतिक",
  culturalDesc: "विद्यार्थी दत्तक योजनेतील पालक आणि पाल्य यांच्या समवेत दिपावली उत्सव तसेच त्यांच्यातील कला आणि क्रीडा गुणांना प्रोत्साहन देण्यासाठी सांस्कृतिक कार्यक्रमांचे आयोजन.",
  futureGoalsTitle: "मंडळाची आगामी उद्दिष्टे",
  goal1: "कार्डिअॅक सुसज्ज रुग्णवाहिका",
  goal2: "मनस्वास्थ्यासाठी योग केंद्र",
  goal3: "डायलिसीस सेंटर",
  goal4: "अवयव दानाबद्दल जनजागृती",
  goal5: "संगणक प्रशिक्षण",
  goal6: "जेनेरिक मेडीकल स्टोअर",
  gratitudeTitle: "कृतज्ञता",
  gratitudeText: "श्री सद्गुरू साईनाथ महाराज हेच संस्थापक, आयोजक, मार्गदर्शक असलेल्या या श्री साईभजन सांस्कृतिक मंडळावर उदारहस्ते मदत करणारे देणगीदार, जाहिरातदार, साईपालखीची शोभा वाढविणारे साईसेवक, बंधु-भगिनी, पदयात्रेत सामील होणारे पदयात्री तसेच मंडळाच्या सर्व उपक्रमांवर प्रेम करणारे समस्त भांडुपकर, मुंबईकर जनताजनार्दन यांच्या अमुल्य योगदानासाठी श्री साईभजन सांस्कृतिक मंडळ सदैव ऋणी राहील.",
  signoff: "आपले स्नेहांकित,",
  signoffName: "श्री साईभजन"
};

const hiAbout = {
  heritage: "हमारी विरासत",
  title: "हितगुज <1>साईभजनचे</1>",
  subtitle: "संस्था के बारे में संक्षेप में",
  intro1: "सद्गुरु श्री साईनाथ महाराज के आशीर्वाद से 1999 में श्री साईभजन सांस्कृतिक मंडल की स्थापना हुई। महान समाज सुधारक श्री साईनाथ की शिक्षाओं—सर्व धर्म समभाव, श्रद्धा-सबूरी, भूतदया (जीवों पर दया), 'सबका मालिक एक' और विश्वबंधुत्व—का प्रचार-प्रसार करने और उन्हें आचरण में लाने के उद्देश्य से हर साल 23 दिसंबर से 30 दिसंबर तक भांडुप (मुंबई) से शिरडी तक पालकी के साथ पदयात्रा का आयोजन किया जाता है।",
  intro2: "श्री साईभजन केवल एक संस्था नहीं बल्कि एक परिवार है। यहाँ कोई 'पदाधिकारी' नहीं है, बल्कि हर कोई इस परिवार का सदस्य है। प्रत्येक साई कार्यकर्ता, सेवक, भक्त, मार्गदर्शक और दानदाता हमारी पहलों में उत्साहपूर्वक भाग लेते हैं।",
  initiativesTitle: "संस्था की पहल",
  initiativesSubtitle: "श्री साईभजन सांस्कृतिक मंडल धार्मिक, शैक्षिक, स्वास्थ्य, पर्यावरण और सामाजिक क्षेत्रों में कार्यरत है।",
  religiousTitle: "धार्मिक",
  religiousDesc: "हर साल 23 दिसंबर से 30 दिसंबर तक भांडुप से शिरडी तक पालकी पदयात्रा (सर्व धर्म समभाव और व्यसनमुक्ति अभियान), साथ ही श्री साई भंडारा (महाप्रसाद और अन्नदान)।",
  educationalTitle: "शैक्षिक",
  educationalDesc: "विद्यार्थी दत्तक योजना (छात्र गोद लेने की योजना) के तहत हर साल पहली से 10वीं कक्षा के लगभग 150 जरूरतमंद और मेधावी छात्रों की मदद (यूनिफॉर्म, स्कूल बैग, किताबें, फीस आदि)। अध्ययन केंद्र, बुक बैंक, और 10वीं-12वीं के छात्रों के लिए करियर मार्गदर्शन।",
  healthTitle: "स्वास्थ्य",
  healthDesc: "श्री साईभजन आरोग्य केंद्र के तहत रियायती दरों पर विशेषज्ञ डॉक्टरों द्वारा इलाज। पैथोलॉजी में सभी प्रकार की रक्त जांच और नियमित स्वास्थ्य शिविर।",
  environmentTitle: "पर्यावरण",
  environmentDesc: "साईं बाबा के वृक्षारोपण के विचारों से प्रेरित होकर 'पेड़ लगाओ, पेड़ बचाओ' अभियान और पदयात्रा के दौरान 'स्वच्छ भारत अभियान' के तहत स्वच्छता अभियान।",
  socialTitle: "सामाजिक",
  socialDesc: "ग्राम सुधार अभियान के तहत आदिवासी क्षेत्रों (जैसे वारसकोल पाडा, खर्डी) में अन्न और वस्त्र दान, तथा दातली और पिंपलगांव मोर में स्वास्थ्य शिविरों का आयोजन।",
  culturalTitle: "सांस्कृतिक",
  culturalDesc: "विद्यार्थी दत्तक योजना के छात्रों और उनके माता-पिता के साथ दीपावली उत्सव, और बच्चों की कला व खेल प्रतिभा को बढ़ावा देने के लिए सांस्कृतिक कार्यक्रम।",
  futureGoalsTitle: "मंडल के आगामी लक्ष्य",
  goal1: "सुसज्जित कार्डियक एम्बुलेंस",
  goal2: "मानसिक स्वास्थ्य के लिए योग केंद्र",
  goal3: "डायलिसिस सेंटर",
  goal4: "अंगदान के बारे में जन जागरूकता",
  goal5: "कंप्यूटर प्रशिक्षण",
  goal6: "जेनेरिक मेडिकल स्टोर",
  gratitudeTitle: "आभार",
  gratitudeText: "श्री सद्गुरु साईनाथ महाराज ही इस मंडल के संस्थापक और मार्गदर्शक हैं। हम उन सभी दानदाताओं, विज्ञापनदाताओं, साई सेवकों, पदयात्रियों और भांडुप व मुंबई के निवासियों के सदैव आभारी रहेंगे जो हमारे सभी उपक्रमों में अमूल्य योगदान देते हैं।",
  signoff: "आपके स्नेहांकित,",
  signoffName: "श्री साईभजन"
};

updateLocale(enPath, 'about', enAbout);
updateLocale(mrPath, 'about', mrAbout);
updateLocale(hiPath, 'about', hiAbout);

console.log("Locales updated!");

