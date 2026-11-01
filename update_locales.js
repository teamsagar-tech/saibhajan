const fs = require('fs');

const mrAdditions = {
  registration: {
    cashRegistration: "रोख नोंदणी (Cash Registration)",
    formTitle: "पदयात्री प्रवेश पत्रिका",
    formSubtitle: "Pilgrim Entry Form",
    mandalName: "श्री साई भजन सांस्कृतिक मंडळ, भांडुप",
    feeText: "Registration Fee / प्रवेश शुल्क : ₹1,700",
    totalDevotees: "एकूण पदयात्री",
    closesIn: "नोंदणी बंद होण्यास वेळ"
  },
  fields: {
    fullName: "पूर्ण नाव",
    marathiName: "मराठीत नाव (ऐच्छिक)",
    dateOfBirth: "जन्म तारीख",
    bloodGroup: "रक्तगट",
    mobileNumber: "मोबाईल नंबर",
    email: "ईमेल पत्ता",
    homeContactNumber: "घरातील संपर्क क्रमांक",
    address: "संपूर्ण पत्ता",
    profession: "व्यवसाय",
    occupationAddress: "व्यवसाय / कार्यालयाचा पत्ता",
    idProofType: "ओळखपत्राचा प्रकार",
    idNumber: "ओळखपत्र क्रमांक",
    photoUrl: "पासपोर्ट फोटो",
    idProofUrl: "ओळखपत्राची प्रत"
  }
};

const hiAdditions = {
  registration: {
    cashRegistration: "नकद पंजीकरण",
    formTitle: "पदयात्री प्रवेश पत्रिका",
    formSubtitle: "Pilgrim Entry Form",
    mandalName: "श्री साई भजन सांस्कृतिक मंडल, भांडुप",
    feeText: "Registration Fee / प्रवेश शुल्क : ₹1,700",
    totalDevotees: "कुल पदयात्री",
    closesIn: "पंजीकरण बंद होने में समय"
  },
  fields: {
    fullName: "पूरा नाम",
    marathiName: "मराठी में नाम (वैकल्पिक)",
    dateOfBirth: "जन्म तिथि",
    bloodGroup: "रक्त समूह",
    mobileNumber: "मोबाइल नंबर",
    email: "ईमेल पता",
    homeContactNumber: "घर का संपर्क नंबर",
    address: "पूरा पता",
    profession: "पेशा",
    occupationAddress: "पेशा / कार्यालय का पता",
    idProofType: "पहचान पत्र का प्रकार",
    idNumber: "पहचान पत्र संख्या",
    photoUrl: "पासपोर्ट फोटो",
    idProofUrl: "पहचान पत्र की प्रति"
  }
};

const updateFile = (file, additions) => {
  let content = fs.readFileSync(file, 'utf8');
  // Hacky regex to inject into the default export object
  content = content.replace(/export default\s+\{/, "export default {\n  registration: " + JSON.stringify(additions.registration, null, 2) + ",\n  fields: " + JSON.stringify(additions.fields, null, 2) + ",");
  fs.writeFileSync(file, content);
};

updateFile('./frontend/src/locales/mr.js', mrAdditions);
updateFile('./frontend/src/locales/hi.js', hiAdditions);
updateFile('./frontend/src/locales/en.js', { registration: {}, fields: {} }); // We can just rely on defaults for EN or let fallback handle it. Wait, t('fields.fullName', 'Full Name') handles EN defaults.
console.log('Locales updated');
