import sequelize from './backend/config/database.js';

const translations = {
  fullName: { mr: "पूर्ण नाव", hi: "पूरा नाम" },
  marathiName: { mr: "मराठीत नाव (ऐच्छिक)", hi: "मराठी में नाम (वैकल्पिक)" },
  dateOfBirth: { mr: "जन्म तारीख", hi: "जन्म तिथि" },
  bloodGroup: { mr: "रक्तगट", hi: "रक्त समूह" },
  mobileNumber: { mr: "मोबाईल नंबर", hi: "मोबाइल नंबर" },
  email: { mr: "ईमेल पत्ता", hi: "ईमेल पता" },
  homeContactNumber: { mr: "घरातील संपर्क क्रमांक", hi: "घर का संपर्क नंबर" },
  address: { mr: "संपूर्ण पत्ता", hi: "पूरा पता" },
  profession: { mr: "व्यवसाय", hi: "पेशा" },
  occupationAddress: { mr: "व्यवसाय / कार्यालयाचा पत्ता", hi: "पेशा / कार्यालय का पता" },
  idProofType: { mr: "ओळखपत्राचा प्रकार", hi: "पहचान पत्र का प्रकार" },
  idNumber: { mr: "ओळखपत्र क्रमांक", hi: "पहचान पत्र संख्या" },
  photoUrl: { mr: "पासपोर्ट फोटो", hi: "पासपोर्ट फोटो" },
  idProofUrl: { mr: "ओळखपत्राची प्रत", hi: "पहचान पत्र की प्रति" }
};

async function seed() {
  for (const [name, t] of Object.entries(translations)) {
    await sequelize.query(`UPDATE form_fields SET label_mr = ?, label_hi = ? WHERE name = ?`, {
      replacements: [t.mr, t.hi, name]
    });
  }
  console.log("Translations seeded locally.");
  process.exit();
}
seed().catch(console.error);
