const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const contacts = [
  { name: 'प्रदीप सुर्वे', phone: '9869 183 860' },
  { name: 'सुधीर राणे', phone: '9967 439 231' },
  { name: 'प्रसाद कोकाटे', phone: '9892 919 069' },
  { name: 'नितीन गायचोर', phone: '8108 844 922' },
  { name: 'प्रशांत घोरपडे', phone: '9820 698 203' },
  { name: 'सचिन धुमाळ', phone: '9833 604 163' },
  { name: 'प्रफुल्ल खानविलकर', phone: '7506 316 166' },
  { name: 'सुधीर सावंत', phone: '7666 017 901' },
  { name: 'अतुल कांबळे', phone: '8433 706 772' },
  { name: 'अविनाश कोकाटे', phone: '9819 640 501' },
  { name: 'दादा दहीतुले', phone: '8169 793 493' },
  { name: 'नितीन देवरुखकर', phone: '9867 111 490' }
];

const html = `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="utf-8">
<title>श्री साई पालखी पदयात्रा २०२६ - नोंदणी प्लेबुक व मार्गदर्शिका</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');

  @page {
    size: A4 portrait;
    margin: 12mm 12mm 14mm 12mm;
    @bottom-right {
      content: "पान " counter(page);
      font-size: 8.5pt;
      color: #666;
    }
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Noto Sans Devanagari', 'Inter', -apple-system, sans-serif;
    color: #1a1a1a;
    background: #ffffff;
    font-size: 9.5pt;
    line-height: 1.5;
  }

  .header-card {
    border: 2px solid #8B1E13;
    border-radius: 10px;
    padding: 12px 16px;
    background: #FFFDF9;
    margin-bottom: 12px;
    text-align: center;
  }

  .invocation {
    font-size: 9pt;
    font-weight: 700;
    color: #8B1E13;
    letter-spacing: 0.5px;
    margin-bottom: 2px;
  }

  .mandal-title {
    font-size: 16pt;
    font-weight: 800;
    color: #8B1E13;
    line-height: 1.2;
    margin-bottom: 2px;
  }

  .reg-no {
    font-size: 8pt;
    font-weight: 600;
    color: #57534e;
    margin-bottom: 2px;
  }

  .address {
    font-size: 7.5pt;
    color: #78716c;
    margin-bottom: 4px;
  }

  .doc-badge {
    display: inline-block;
    background: #8B1E13;
    color: #ffffff;
    font-size: 8.5pt;
    font-weight: 700;
    padding: 3px 14px;
    border-radius: 14px;
    margin-top: 4px;
    letter-spacing: 0.3px;
  }

  .doc-heading {
    text-align: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1.5px solid #e5e5e5;
  }

  .main-title {
    font-size: 14.5pt;
    font-weight: 800;
    color: #9A1C1F;
    margin-bottom: 3px;
  }

  .subtitle {
    font-size: 9pt;
    font-weight: 600;
    color: #78350f;
  }

  .meta-bar {
    display: flex;
    justify-content: space-between;
    background: #fef3c7;
    border: 1px solid #fde68a;
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 8.5pt;
    font-weight: 700;
    color: #92400e;
    margin-bottom: 12px;
  }

  .section {
    margin-bottom: 12px;
    page-break-inside: avoid;
  }

  .section-title {
    font-size: 11pt;
    font-weight: 800;
    color: #8B1E13;
    border-left: 4px solid #8B1E13;
    padding-left: 8px;
    margin: 10px 0 6px 0;
    background: #fff7ed;
    padding-top: 3px;
    padding-bottom: 3px;
    border-radius: 0 4px 4px 0;
  }

  .workflow-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 10px;
  }

  .workflow-card {
    border: 1px solid #fed7aa;
    background: #fffaf5;
    border-radius: 6px;
    padding: 8px 10px;
    font-size: 8.5pt;
    text-align: center;
  }

  .workflow-step-num {
    display: inline-block;
    background: #c2410c;
    color: #ffffff;
    font-weight: 800;
    font-size: 7.5pt;
    padding: 1px 7px;
    border-radius: 10px;
    margin-bottom: 4px;
  }

  .workflow-card-title {
    font-weight: 700;
    color: #7c2d12;
    margin-bottom: 3px;
    font-size: 9pt;
  }

  .workflow-card-desc {
    font-size: 8pt;
    color: #44403c;
    line-height: 1.35;
  }

  .field-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
    margin-bottom: 8px;
    font-size: 8.5pt;
  }

  .field-table th, .field-table td {
    border: 1px solid #d6d3d1;
    padding: 5px 8px;
    vertical-align: top;
    line-height: 1.4;
  }

  .field-table th {
    background: #f5f5f4;
    color: #1c1917;
    font-weight: 700;
    text-align: left;
  }

  .field-table td.field-name {
    font-weight: 700;
    color: #8B1E13;
    width: 25%;
  }

  .field-table td.field-rule {
    font-weight: 600;
    color: #b45309;
    width: 20%;
  }

  .alert-box {
    border-radius: 6px;
    padding: 8px 12px;
    margin: 8px 0;
    font-size: 8.5pt;
    line-height: 1.45;
  }

  .alert-warning {
    border-left: 4px solid #d97706;
    background: #fffbeb;
    color: #78350f;
  }

  .alert-info {
    border-left: 4px solid #2563eb;
    background: #eff6ff;
    color: #1e3a8a;
  }

  .alert-important {
    border-left: 4px solid #dc2626;
    background: #fef2f2;
    color: #991b1b;
  }

  .dodont-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
  }

  .dodont-card {
    border-radius: 6px;
    padding: 8px 10px;
    font-size: 8.5pt;
  }

  .dos-card {
    border: 1px solid #86efac;
    background: #f0fdf4;
  }

  .donts-card {
    border: 1px solid #fca5a5;
    background: #fef2f2;
  }

  .dodont-title {
    font-weight: 800;
    font-size: 9pt;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .dos-title { color: #166534; }
  .donts-title { color: #991b1b; }

  .dodont-list {
    list-style: none;
    padding-left: 0;
  }

  .dodont-list li {
    margin-bottom: 4px;
    line-height: 1.35;
    position: relative;
    padding-left: 14px;
  }

  .dodont-list li::before {
    position: absolute;
    left: 0;
  }

  .dos-list li::before { content: "✓"; color: #16a34a; font-weight: bold; }
  .donts-list li::before { content: "✕"; color: #dc2626; font-weight: bold; }

  .contacts-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    margin-top: 6px;
  }

  .contacts-table td {
    border: 1px solid #e7e5e4;
    padding: 4px 8px;
    background: #fafaf9;
  }

  .page-break-before {
    page-break-before: always;
  }

  .footer-note {
    border-top: 1px solid #e5e5e5;
    margin-top: 12px;
    padding-top: 6px;
    font-size: 8pt;
    color: #666;
    text-align: center;
  }
</style>
</head>
<body>

  <!-- MANDAL HEADER -->
  <div class="header-card">
    <div class="invocation">।। ॐ श्री साईनाथाय नमः ।। &nbsp;•&nbsp; श्रद्धा आणि सबुरी</div>
    <div class="mandal-title">श्री साईभजन सांस्कृतिक मंडळ (रजि.)</div>
    <div class="reg-no">नोंदणी क्र. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई • धर्मदाय विश्वस्त क्र. एफ २२६७०</div>
    <div class="address">कार्यालय: २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८</div>
    <div class="doc-badge">अधिकृत नोंदणी प्लेबुक व मार्गदर्शिका (Official Registration Playbook)</div>
  </div>

  <div class="doc-heading">
    <h1 class="main-title">श्री साई पालखी पदयात्रा २०२६ — नोंदणी प्रक्रिया व फॉर्म मार्गदर्शक</h1>
    <div class="subtitle">भांडुप ते शिर्डी पावन पदयात्रा • पदयात्रींसाठी संपूर्ण कार्यपद्धती व सूचना</div>
  </div>

  <div class="meta-bar">
    <span>🌐 अधिकृत नोंदणी पोर्टल: shrisaibhajansanskrutikmandal.com/register</span>
    <span>📅 नोंदणी सुरू: १ डिसेंबर २०२६</span>
    <span>📱 संपर्क सहाय्यता: २४x७ सक्रिय</span>
  </div>

  <!-- SECTION 1: HOW IT WORKS -->
  <div class="section">
    <div class="section-title">भाग १: नोंदणी प्रक्रिया कशी चालते? (How Registration Works)</div>
    <div class="workflow-grid">
      <div class="workflow-card">
        <div class="workflow-step-num">पायरी १</div>
        <div class="workflow-card-title">अर्ज सादर करणे</div>
        <div class="workflow-card-desc">पोर्टलवर जाऊन वैयक्तिक, पालक व आधार माहिती भरणे व WhatsApp OTP द्वारे पडताळणी करणे.</div>
      </div>
      <div class="workflow-card">
        <div class="workflow-step-num">पायरी २</div>
        <div class="workflow-card-title">मंडळ पडताळणी</div>
        <div class="workflow-card-desc">समितीद्वारे आधार कार्ड व भरलेल्या माहितीची तपासणी. मंजूर झाल्यावर WhatsApp वर मेसेज.</div>
      </div>
      <div class="workflow-card">
        <div class="workflow-step-num">पायरी ३</div>
        <div class="workflow-card-title">सुरक्षित शुल्क भरणा</div>
        <div class="workflow-card-desc">WhatsApp वर आलेल्या लिंकद्वारे UPI / कार्डने अधिकृत पदयात्रा प्रवेश शुल्क भरणे.</div>
      </div>
      <div class="workflow-card">
        <div class="workflow-step-num">पायरी ४</div>
        <div class="workflow-card-title">प्रवेश पत्रिका व पावती</div>
        <div class="workflow-card-desc">QR कोडसह अधिकृत पदयात्री प्रवेश पत्रिका प्रिंट करणे व पालकांना स्वयंचलित सूचना.</div>
      </div>
    </div>
  </div>

  <!-- SECTION 2: STEP BY STEP FORM FILLING -->
  <div class="section">
    <div class="section-title">भाग २: फॉर्म कसा भरावा? (विभागवार सविस्तर सूचना)</div>

    <!-- Group 1: Personal Details -->
    <h3 style="font-size: 9.5pt; font-weight: 700; color: #7c2d12; margin: 6px 0 3px 0;">१. वैयक्तिक माहिती (Personal Details)</h3>
    <table class="field-table">
      <thead>
        <tr>
          <th>रकाना (Field Name)</th>
          <th>नियम / अटी</th>
          <th>कशी माहिती भरावी (सूचना)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="field-name">पूर्ण नाव (Full Name in English)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>आधार कार्डवर असल्याप्रमाणे आपले संपूर्ण नाव इंग्रजीत टाईप करावे (उदा. Ramesh Suresh Patil).</td>
        </tr>
        <tr>
          <td class="field-name">नाव मराठीत (Name in Marathi)</td>
          <td class="field-rule">स्वयंचलित / दुरुस्तीक्षम</td>
          <td>इंग्रजीत नाव टाईप करताच मराठीत आपोआप तयार होते; काना-मात्रा किंवा वेलांटी बदलण्यासाठी स्वतः एडिट करू शकता.</td>
        </tr>
        <tr>
          <td class="field-name">जन्मतारीख (Date of Birth)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>कॅलेंडरमधून जन्मतारीख, महिना आणि वर्ष अचूक निवडावे.</td>
        </tr>
        <tr>
          <td class="field-name">लिंग (Gender)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>पुरुष (Male) / स्त्री (Female) / इतर यांपैकी योग्य पर्याय निवडावा.</td>
        </tr>
        <tr>
          <td class="field-name">रक्तगट (Blood Group)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>आपला अचूक रक्तगट निवडावा (A+, B+, AB+, O+, इत्यादी); वैद्यकीय आपत्कालीन सेवेसाठी हे आवश्यक आहे.</td>
        </tr>
        <tr>
          <td class="field-name">पासपोर्ट फोटो (Live Camera)</td>
          <td class="field-rule">लाईव्ह कॅमेरा अनिवार्य</td>
          <td>गॅलरीतील जुना फोटो चालणार नाही. <strong>'Take Photo'</strong> बटण दाबून कॅमेऱ्यासमोर चेहरा ठेवून थेट ताजा फोटो काढावा.</td>
        </tr>
      </tbody>
    </table>

    <!-- Group 2: Contact & Address -->
    <h3 style="font-size: 9.5pt; font-weight: 700; color: #7c2d12; margin: 8px 0 3px 0;">२. संपर्क व पत्ता (Contact & Address Details)</h3>
    <table class="field-table">
      <thead>
        <tr>
          <th>रकाना (Field Name)</th>
          <th>नियम / अटी</th>
          <th>कशी माहिती भरावी (सूचना)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="field-name">मोबाईल नंबर (Mobile Number)</td>
          <td class="field-rule">फक्त WhatsApp नंबर</td>
          <td>चालू असलेला १० अंकी व्हॉट्सॲप नंबरच टाकावा. यावर OTP, मंजुरी मेसेज व पेमेंट लिंक पाठवली जाते.</td>
        </tr>
        <tr>
          <td class="field-name">OTP पडताळणी (OTP Code)</td>
          <td class="field-rule">अनिवार्य पडताळणी</td>
          <td>मोबाईल नंबर टाकल्यावर ४-अंकी OTP पाठवला जातो; तो अचूक भरून नंबर सत्यापित करावा.</td>
        </tr>
        <tr>
          <td class="field-name">ईमेल पत्ता (Email Address)</td>
          <td class="field-rule">ऐच्छिक (Non-mandatory)</td>
          <td>ईमेल नसल्यास हा रकाना रिकामा सोडला तरी अर्ज सबमिट होतो.</td>
        </tr>
        <tr>
          <td class="field-name">घरचा संपूर्ण पत्ता (Full Address)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>घर क्र., इमारत, रस्ता, विभाग, शहर व ६ अंकी पिनकोड सविस्तर लिहावा.</td>
        </tr>
        <tr>
          <td class="field-name">व्यवसाय / नोकरी (Profession)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>आपल्या नोकरीचे किंवा व्यवसायाचे नाव व कामाचा परिसर लिहावा.</td>
        </tr>
      </tbody>
    </table>

  </div>

  <!-- SECTION 3: GUARDIAN DETAILS & ID PROOF (Page break for perfect layout) -->
  <div class="section page-break-before">
    <div class="section-title">भाग २ (पुढे): पालक माहिती व आधार कार्ड पडताळणी</div>

    <!-- Group 3: Guardian Details -->
    <h3 style="font-size: 9.5pt; font-weight: 700; color: #7c2d12; margin: 6px 0 3px 0;">३. पालक तपशील (Guardian Details — प्रत्येकासाठी १००% अनिवार्य)</h3>
    <div class="alert-box alert-important">
      <strong>⚠️ अत्यंत महत्त्वाची सूचना:</strong> पालक / कुटुंब प्रमुखांची माहिती भरणे सर्व पदयात्रींसाठी बंधनकारक आहे. पदयात्रेदरम्यान भाविकांची सुरक्षितता सुनिश्चित करणे आणि आपत्कालीन संपर्क साधणे यासाठी ही माहिती अनिवार्य करण्यात आली आहे. <strong>नोंदणी पूर्ण होताच पालकांच्या व्हॉट्सॲप नंबरवर स्वतंत्र पुष्टीकरण मेसेज पाठवला जातो.</strong>
    </div>

    <table class="field-table">
      <thead>
        <tr>
          <th>रकाना (Field Name)</th>
          <th>नियम / अटी</th>
          <th>कशी माहिती भरावी (सूचना)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="field-name">पालकांचे पूर्ण नाव (Guardian Name)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>वडील, आई, पती, पत्नी किंवा ज्येष्ठ कुटुंब प्रमुखांचे पूर्ण नाव लिहावे.</td>
        </tr>
        <tr>
          <td class="field-name">नाते (Relationship with Pilgrim)</td>
          <td class="field-rule">अनिवार्य (Mandatory)</td>
          <td>पालकांशी असलेले नाते निवडावे (Father / Mother / Spouse / Brother / Sister इ.).</td>
        </tr>
        <tr>
          <td class="field-name">पालकांचा WhatsApp नंबर</td>
          <td class="field-rule">अनिवार्य (१० अंकी)</td>
          <td>पालकांचा चालू असलेला १० अंकी व्हॉट्सॲप नंबरच द्यावा.</td>
        </tr>
        <tr>
          <td class="field-name">पालकांचा पत्ता (Guardian Address)</td>
          <td class="field-rule">ऐच्छिक / आवश्यक</td>
          <td>पदयात्री व पालकांचा पत्ता एकच असल्यास पुन्हा लिहिण्याची गरज नाही; वेगळा असल्यास नमूद करावा.</td>
        </tr>
      </tbody>
    </table>

    <!-- Group 4: ID Proof -->
    <h3 style="font-size: 9.5pt; font-weight: 700; color: #7c2d12; margin: 10px 0 3px 0;">४. ओळख पुरावा (Identity Proof — फक्त आधार कार्ड)</h3>
    <table class="field-table">
      <thead>
        <tr>
          <th>रकाना (Field Name)</th>
          <th>नियम / अटी</th>
          <th>कशी माहिती भरावी (सूचना)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="field-name">पुरावा प्रकार (ID Proof Type)</td>
          <td class="field-rule">फक्त Aadhaar Card</td>
          <td>शासकीय सुरक्षा मानकांनुसार फक्त <strong>आधार कार्ड</strong> हा एकच पुरावा ग्राह्य धरला जाईल.</td>
        </tr>
        <tr>
          <td class="field-name">आधार क्रमांक (Aadhaar Number)</td>
          <td class="field-rule">अचूक १२ अंक</td>
          <td>कोणतीही जागा (space) न सोडता अचूक १२ अंकी आधार नंबर टाईप करावा.</td>
        </tr>
        <tr>
          <td class="field-name">आधार कार्ड प्रत (Upload Document)</td>
          <td class="field-rule">स्पष्ट फोटो किंवा PDF</td>
          <td>आधार कार्डची पुढील व मागील बाजू स्पष्ट दिसणारा फोटो किंवा PDF अपलोड करावी.</td>
        </tr>
      </tbody>
    </table>

    <!-- Group 5: Medical History & Terms -->
    <h3 style="font-size: 9.5pt; font-weight: 700; color: #7c2d12; margin: 10px 0 3px 0;">५. वैद्यकीय इतिहास व नियम-अटींची संमती (Medical & Terms)</h3>
    <div class="alert-box alert-info">
      <strong>वैद्यकीय माहिती (ऐच्छिक):</strong> पदयात्रीला रक्तदाब, मधुमेह, दमा, सांधेदुखी किंवा इतर जुना आजार असल्यास चालू औषधांची नोंद करावी, जेणेकरून मार्गावरील वैद्यकीय पथकाला मदत होईल.
    </div>
    <p style="font-size: 8.5pt; color: #333; margin: 6px 0;">
      सर्व माहिती भरल्यानंतर तळाशी दिलेल्या <strong>"मी पदयात्रेचे सर्व नियम व अटी वाचल्या असून मला त्या पूर्णतः मान्य आहेत" (I Agree)</strong> या चौकटीवर टिक करून <strong>'नोंदणी पूर्ण करा (Submit)'</strong> बटण दाबावे.
    </p>

    <!-- SECTION 3: AFTER SUBMISSION -->
    <div class="section-title" style="margin-top: 14px;">भाग ३: अर्ज सबमिट केल्यानंतर काय होते? (Post-Submission Workflow)</div>
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; font-size: 8.5pt; line-height: 1.5;">
      <p><strong>१. तात्काळ फॉर्म नंबर:</strong> अर्ज सबमिट होताच स्क्रीनवर तुमचा अधिकृत फॉर्म नंबर (उदा. Form #123) दिसेल.</p>
      <p><strong>२. ॲडमिन मंजुरी:</strong> मंडळ समिती कागदपत्रे तपासून अर्ज मंजूर करते.</p>
      <p><strong>३. WhatsApp वर पेमेंट लिंक:</strong> अर्ज मंजूर होताच भाविकाच्या WhatsApp वर अधिकृत पेमेंट लिंक येते. भाविक UPI (GPay/PhonePe/Paytm) किंवा कार्डद्वारे प्रवेश शुल्क भरू शकतात.</p>
      <p><strong>४. डिजिटल प्रवेश पत्रिका (ID Card Pass):</strong> पेमेंट यशस्वी होताच २ पानी अधिकृत प्रवेश पत्रिका (QR कोडसह) तयार होते. ही पत्रिका प्रिंट करून पदयात्रेच्या दिवशी सोबत आणणे आवश्यक आहे.</p>
      <p><strong>५. पालकांना WhatsApp संदेश:</strong> व्यवहार पूर्ण होताच पालकांच्या मोबाईलवर सिस्टमद्वारे अधिकृत मेसेज पाठवला जातो की: <em>"जय साईराम! श्री साईभजन सांस्कृतिक मंडळाच्या २८ व्या वार्षिक शिर्डी पदयात्रेत आपले पाल्य [नाव] यांची नोंदणी यशस्वी झाली आहे."</em></p>
    </div>

  </div>

  <!-- SECTION 4: DOS & DON'TS & CONTACTS -->
  <div class="section page-break-before">
    <!-- महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान -->
    <div style="background: #fef2f2; border: 2px solid #dc2626; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px;">
      <div style="font-size: 10pt; font-weight: 800; color: #991b1b; margin-bottom: 5px;">
        ⚠️ महत्त्वाची सूचना : सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान
      </div>
      <p style="font-size: 8.5pt; color: #1e293b; line-height: 1.5; margin-bottom: 6px; text-align: justify;">
        श्री साईभजन सांस्कृतिक आयोजित भांडूप ते श्रीक्षेत्र शिर्डी पालखीसह पदयात्रा सोहळा हा सर्वधर्म समभाव, सद्भावना यात्रा व व्यसनमुक्ती अभियान (सप्ताह) असल्यामुळे २३ डिसेंबर ते ३० डिसेंबर या कालावधीत पालखीसह पदयात्रा सोहळ्यात समाविष्ट असलेले पदयात्री, सदस्य, सेवेकरी मद्यपान, अमली पदार्थ (चरस, गांजा, गर्द वगैरे) धुम्रपान, तंबाखू सेवन केलेला आढळल्या किंवा वरील अमली पदार्थ त्याच्या जवळ अथवा त्या बॅगमध्ये आढळल्यास त्या व्यक्तीवर कारवाई करण्यात येईल याची सर्व सभासद, पदयात्री, सेवेकरी यांनी नोंद घ्यावी.
      </p>
      <div style="text-align: center; background: #ffffff; border: 1px dashed #dc2626; border-radius: 4px; padding: 5px;">
        <strong style="color: #991b1b; font-size: 9pt;">“जन्मास यावे परि एकदा तरी शिर्डीस चालत जावे आणि जीवन व्यसनमुक्त असावे”</strong>
      </div>
    </div>

    <div class="section-title">भाग ४: पदयात्रींसाठी महत्त्वाचे नियम (Do's & Don'ts)</div>

    <div class="dodont-grid">
      <div class="dodont-card dos-card">
        <div class="dodont-title dos-title">काय करावे (Do's) ✅</div>
        <ul class="dodont-list dos-list">
          <li>स्वतःचा चालू असलेला WhatsApp नंबरच वापरावा.</li>
          <li>आधार कार्डचा स्वच्छ, न कापलेला व स्पष्ट फोटो जोडावा.</li>
          <li>पालकांचा चालू नंबरच द्यावा, ज्यावर SMS व WhatsApp येईल.</li>
          <li>लाईव्ह कॅमेऱ्यासमोर चेहरा ठेवून स्पष्ट ताजा फोटो काढावा.</li>
          <li>प्रवेश पत्रिका प्रिंट करून सुरक्षित ठेवावी व पदयात्रेत सोबत बाळगावी.</li>
          <li>चालू औषधोपचार असल्यास वैद्यकीय रकान्यात नोंद करावी.</li>
        </ul>
      </div>

      <div class="dodont-card donts-card">
        <div class="dodont-title donts-title">काय करू नये (Don'ts) ❌</div>
        <ul class="dodont-list donts-list">
          <li>फक्त कॉलिंग असलेला किंवा बंद असलेला नंबर देऊ नका.</li>
          <li>अस्पष्ट, अंधुक किंवा वाकडा फोटो अपलोड करू नका.</li>
          <li>पालकांचा रकाना रिकामा सोडू नका (फॉर्म सबमिट होणार नाही).</li>
          <li>गॅलरीतील जुना, सेल्फी किंवा चष्मा घातलेला फोटो वापरू नका.</li>
          <li>दुसऱ्या व्यक्तीचे आधार कार्ड वापरू नका (अर्ज बाद केला जाईल).</li>
          <li>पदयात्रेदरम्यान मंडळाच्या शिस्त व नियमांचे उल्लंघन करू नका.</li>
        </ul>
      </div>
    </div>

    <div class="section-title" style="margin-top: 14px;">भाग ५: मंडळ संपर्क प्रतिनिधी (Committee Contacts)</div>
    <p style="font-size: 8.5pt; color: #555; margin-bottom: 4px;">फॉर्म भरताना कोणतीही तांत्रिक अडचण आल्यास अथवा अधिक माहितीसाठी खालील प्रतिनिधींशी संपर्क साधावा:</p>

    <table class="contacts-table">
      <tbody>
        <tr>
          <td><strong>श्री प्रदिप (भाई) सुर्वे:</strong> ९८६९ ९८३ ८६०</td>
          <td><strong>श्री सुधीर (भाऊ) राणे:</strong> ९९६७ ४३९ २३१</td>
          <td><strong>श्री प्रसाद कोकाटे:</strong> ९८९२ ९१९ ०६९</td>
        </tr>
        <tr>
          <td><strong>श्री नितीन गायचोर:</strong> ८१०८ ८४४ ९२२</td>
          <td><strong>श्री प्रशांत घोरपडे:</strong> ९८२० ६९८ २०३</td>
          <td><strong>श्री सचिन धुमाळ:</strong> ९८३३ ६०४ १६३</td>
        </tr>
        <tr>
          <td><strong>श्री प्रफुल्ल खानविलकर:</strong> ७५०६ ३१६ १६६</td>
          <td><strong>श्री सुधीर सावंत:</strong> ७६६६ ०१७ ९०१</td>
          <td><strong>श्री अतुल कांबळे:</strong> ८४३३ ७०६ ७७२</td>
        </tr>
        <tr>
          <td><strong>श्री अविनाश कोकाटे:</strong> ९८१९ ६४० ५०१</td>
          <td><strong>श्री संतोष (दादा) दहितुले:</strong> ८१६९ ७९३ ४९३</td>
          <td><strong>श्री नितीन देवरुकर:</strong> ९८६७ १११ ४९०</td>
        </tr>
      </tbody>
    </table>

    <div class="footer-note">
      श्री साईभजन सांस्कृतिक मंडळ (रजि.) • अधिकृत संकेतस्थळ: https://shrisaibhajansanskrutikmandal.com • सर्व हक्क राखीव २०२६
    </div>
  </div>

</body>
</html>`;

const outputDir = path.resolve(__dirname, '..');
const publicDocsDir = path.resolve(__dirname, '../frontend/public/docs');

if (!fs.existsSync(publicDocsDir)) {
  fs.mkdirSync(publicDocsDir, { recursive: true });
}

const tempHtmlPath = path.resolve(outputDir, 'temp_registration_playbook.html');
const pdfFileName = 'Shri_Sai_Padyatra_Registration_Playbook_Marathi.pdf';
const pdfOutputPath = path.resolve(outputDir, pdfFileName);
const publicPdfPath = path.resolve(publicDocsDir, 'shri_sai_padyatra_registration_playbook_marathi.pdf');

fs.writeFileSync(tempHtmlPath, html, 'utf-8');

console.log('Generating Registration Playbook PDF in Marathi...');
execSync(`"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfOutputPath}" "${tempHtmlPath}"`);
fs.copyFileSync(pdfOutputPath, publicPdfPath);
fs.unlinkSync(tempHtmlPath);

console.log(`Successfully generated:\n${pdfOutputPath}\n${publicPdfPath}`);

