const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const html = `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="utf-8">
<title>श्री साई पालखी पदयात्रा — संपूर्ण अधिकृत माहिती</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800;900&family=Noto+Serif+Devanagari:wght@400;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');

  @page {
    size: A4 portrait;
    margin: 12mm 12mm 14mm 12mm;
    @bottom-right {
      content: "पान " counter(page);
      font-size: 8pt;
      color: #64748b;
    }
    @bottom-left {
      content: "श्री साईभजन सांस्कृतिक मंडळ (रजि.) • https://shrisaibhajansanskrutikmandal.com/v2/padyatra";
      font-size: 7.5pt;
      color: #94a3b8;
    }
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Noto Sans Devanagari', -apple-system, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 9.5pt;
    line-height: 1.6;
  }

  .header {
    border-bottom: 2.5px solid #b91c1c;
    padding-bottom: 10px;
    margin-bottom: 14px;
    text-align: center;
  }
  .om-sainath {
    font-size: 9pt;
    font-weight: 800;
    color: #b91c1c;
    letter-spacing: 1px;
    margin-bottom: 2px;
  }
  .mandal-title {
    font-family: 'Noto Serif Devanagari', serif;
    font-size: 17pt;
    font-weight: 900;
    color: #991b1b;
    margin-bottom: 2px;
    letter-spacing: 0.5px;
  }
  .mandal-reg {
    font-size: 8pt;
    color: #475569;
    font-weight: 600;
  }
  .page-badge-bar {
    background: linear-gradient(135deg, #b91c1c 0%, #d97706 100%);
    color: #ffffff;
    padding: 6px 14px;
    border-radius: 6px;
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .badge-text {
    font-size: 11pt;
    font-weight: 800;
  }
  .badge-tagline {
    font-size: 8.5pt;
    color: #fef3c7;
    font-weight: 600;
  }

  .section-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-left: 4px solid #b91c1c;
    border-radius: 8px;
    padding: 12px 14px;
    margin-bottom: 12px;
  }
  .section-title {
    font-family: 'Noto Serif Devanagari', serif;
    font-size: 11.5pt;
    font-weight: 800;
    color: #991b1b;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
    border-bottom: 1px solid #fecaca;
    padding-bottom: 4px;
  }

  p {
    margin-bottom: 7px;
    text-align: justify;
    font-size: 9.5pt;
    line-height: 1.6;
  }

  .objectives-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
  }
  .objective-box {
    background: #fefce8;
    border: 1px solid #fde047;
    border-radius: 6px;
    padding: 8px 10px;
  }
  .objective-title {
    font-size: 10pt;
    font-weight: 800;
    color: #854d0e;
    margin-bottom: 3px;
  }

  .highlight-quote {
    background: #fffbeb;
    border: 1px dashed #d97706;
    border-radius: 6px;
    padding: 8px 12px;
    text-align: center;
    font-weight: 800;
    color: #92400e;
    font-size: 10pt;
    margin: 8px 0;
  }

  /* Routine Timeline */
  .routine-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 6px;
  }
  .routine-item {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 7px 9px;
  }
  .routine-header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 3px;
  }
  .routine-time {
    background: #fee2e2;
    color: #991b1b;
    font-size: 8pt;
    font-weight: 800;
    padding: 1.5px 6px;
    border-radius: 4px;
    font-family: 'Inter', sans-serif;
  }
  .routine-title {
    font-weight: 800;
    font-size: 9pt;
    color: #0f172a;
  }
  .routine-desc {
    font-size: 8.5pt;
    color: #334155;
    line-height: 1.5;
  }

  /* Schedule Table */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 8.5pt;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 5px 7px;
    vertical-align: middle;
    text-align: left;
  }
  th {
    background: #fee2e2;
    font-weight: 800;
    color: #7f1d1d;
    font-size: 8.5pt;
  }
  tr:nth-child(even) td {
    background: #f8fafc;
  }
  .col-stage { width: 9%; font-weight: 700; text-align: center; }
  .col-date { width: 17%; font-weight: 700; color: #991b1b; }
  .col-day { width: 33%; }
  .col-night { width: 33%; }
  .col-km { width: 8%; font-weight: 800; text-align: center; color: #b45309; }

  .page-break {
    page-break-before: always;
  }

  .footer-contact-box {
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 10px 14px;
    margin-top: 10px;
    font-size: 8.5pt;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>
</head>
<body>

  <!-- PAGE 1: Header + Overview + Purpose + Universal Brotherhood -->
  <div class="header">
    <div class="om-sainath">॥ ॐ श्री साईनाथाय नमः ॥</div>
    <div class="mandal-title">श्री साईभजन सांस्कृतिक मंडळ (रजि.)</div>
    <div class="mandal-reg">नोंदणी क्र. ९६०/१९९९ जी.बी.बी.एस.डी. महाराष्ट्र राज्य मुंबई • धर्मदाय विश्वस्त क्र. एफ २२६७०</div>
    <div class="page-badge-bar">
      <span class="badge-text">भांडुप ते शिर्डी पालखीसह पदयात्रा सोहळा</span>
      <span class="badge-tagline">सर्वधर्म समभाव सद्भावना यात्रा व व्यसनमुक्ती अभियान</span>
    </div>
  </div>

  <div class="section-card">
    <div class="section-title">
      <span>१. भांडुप ते शिर्डी — श्रद्धा, एकता व सामाजिक सलोख्याची पावन वाटचाल</span>
    </div>
    <p>प्रतिवर्षी २३ डिसेंबर रोजी, हजारो साईभक्त श्री साई पालखी पदयात्रेत सहभागी होण्यासाठी एकत्र येतात. मुंबईतील भांडुप येथील श्री साईबाबा मंदिरापासून शिर्डी येथील समाधी मंदिरापर्यंत निघणारी ही पवित्र पदयात्रा श्रद्धा आणि भक्तीचा एक अनोखा सोहळा आहे.</p>
    <p>पहाटे ४:०० वाजता काकड आरतीने दिवसाची सुरुवात होते. त्यानंतर पालखी प्रस्थानाची तयारी केली जाते. सकाळी ८:०० वाजता श्री साई पालखीचा प्रवास सुरू होतो. यावेळी पदयात्री साईभक्तांना निरोप देण्यासाठी १५,००० हून अधिक साईभक्त साईनामाचा जयघोष करत, श्रद्धा आणि भक्तिभावाने या पवित्र यात्रेत वर्तक नगर ठाणे (प्रति शिर्डी) येथपर्यंत येतात. या सर्व साईभक्तांची महाप्रसादाची व्यवस्था करण्यात येते.</p>
    <p>साई पालखी पदयात्रा ही केवळ धार्मिक यात्रा नसून श्रद्धा, एकता आणि सामाजिक बांधिलकीचा सामूहिक आविष्कार आहे.</p>

    <div class="objectives-grid">
      <div class="objective-box">
        <div class="objective-title">❖ सर्वधर्म समभाव सद्भावना यात्रा</div>
        <p style="font-size: 8.5pt; margin: 0;">साईबाबांच्या विश्वबंधुत्वाच्या संदेशातून सर्व धर्म आणि समाजांमध्ये सलोखा, परस्पर आदर आणि एकतेची भावना निर्माण करणे.</p>
      </div>
      <div class="objective-box">
        <div class="objective-title">❖ व्यसनमुक्ती अभियान</div>
        <p style="font-size: 8.5pt; margin: 0;">निरोगी, शिस्तबद्ध आणि व्यसनमुक्त जीवनाचे महत्त्व पटवून देणे तसेच व्यक्ती आणि कुटुंबांना उज्ज्वल भविष्यासाठी प्रेरित करणे.</p>
      </div>
    </div>

    <p><strong>सर्वांना एकत्र आणणारी पवित्र यात्रा:</strong> शिर्डीकडे टाकले जाणारे प्रत्येक पाऊल जात, धर्म आणि सामाजिक भेदभाव विसरून सर्व भक्तांना एकत्र आणते. सर्वत्र घुमणारा “साईनामाचा गजर” भक्ती, एकात्मता आणि सकारात्मकतेचे वातावरण निर्माण करतो.</p>

    <div class="highlight-quote">
      एक यात्रा. एक श्रद्धा. एक संदेश.
    </div>
  </div>

  <!-- Section 2: Daily Routine -->
  <div class="section-card">
    <div class="section-title">
      <span>२. आमच्या श्री साई पालखी पदयात्रेतील एक दिवस — दिनचर्या</span>
    </div>
    <p style="font-size: 8.5pt; color: #475569; margin-bottom: 6px;">
      <em>प्रत्येक पाऊल श्रद्धेचे, प्रत्येक मुक्काम सेवेचा • पहाटेच्या पहिल्या शिट्टीपासून रात्रीच्या भोजनापर्यंत प्रत्येक क्षण साई सेवेच्या समर्पणाची साक्ष देतो.</em>
    </p>

    <div class="routine-grid">
      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">पहाटे ३:००</span>
          <span class="routine-title">सेवेची पहिली शिट्टी</span>
        </div>
        <div class="routine-desc">स्वयंसेवक आपले लाडके “दादा” यांच्या पहिल्या शिट्टीने दिवसाची सुरुवात होते. होम पूजा व आरतीनंतर सेवा समिती सर्वांसाठी गरमागरम चहाची व्यवस्था करते.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">पहाटे ५:३०</span>
          <span class="routine-title">पदयात्रेचा शुभारंभ</span>
        </div>
        <div class="routine-desc">सर्वप्रथम पहिले निशाण मार्गस्थ होते. त्यानंतर श्री साई पालखी, साईरथ आणि पदयात्री भक्तिभावाने यात्रेत सहभागी होतात.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">सकाळी ८:००–९:००</span>
          <span class="routine-title">नाश्ता सेवा</span>
        </div>
        <div class="routine-desc">पहिल्या विश्रांतीच्या ठिकाणी पावभाजी, उपमा, इडली-सांबार, मिसळपाव अशा विविध पदार्थांसह चहाची व्यवस्था केली जाते.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">दुपारी १२:३०</span>
          <span class="routine-title">महाप्रसादाचे भोजन</span>
        </div>
        <div class="routine-desc">सुमारे १,८०० पदयात्रींसाठी भाजी, भात, डाळ, चपाती, भाकरी व गोड पदार्थ. दुपारच्या माध्यान्ह आरतीच्या वेळी साईंना नैवेद्य समर्पण केला जातो.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">संध्याकाळी ७:०० वाजता</span>
          <span class="routine-title">धूप आरती आणि अल्पोपहार</span>
        </div>
        <div class="routine-desc">सांज आरती (धूप आरती) करून पुढील प्रवासापूर्वी चहा, चकली, बिस्किटे आणि चिवडा अशा अल्पोपहाराची व्यवस्था केली जाते.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">रात्री ८:०० वाजता</span>
          <span class="routine-title">रात्रीचा मुक्काम — भोजन व विश्रांती</span>
        </div>
        <div class="routine-desc">सामानाची व्यवस्था व विश्रांतीसाठी तंबू. ताजे भाजी, डाळ, भात, चपाती, भाकरी असे भोजन. प्रथम भोजन श्री साई पालखीला समर्पण केले जाते.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">रात्री १०:०० ते ११:००</span>
          <span class="routine-title">श्री साईभजनांचा कार्यक्रम</span>
        </div>
        <div class="routine-desc">दिवसभराच्या पवित्र पदयात्रेनंतर रात्री भक्तीभावाने श्री साईभजनांचा सुरेल कार्यक्रम संपन्न होतो. सर्व भाविक टाळ-मृदंगाच्या गजरात तल्लीन होतात.</div>
      </div>

      <div class="routine-item">
        <div class="routine-header">
          <span class="routine-time">अखंड सेवा</span>
          <span class="routine-title">शेवटच्या पदयात्रीपर्यंत सेवा</span>
        </div>
        <div class="routine-desc">शेवटचे निशाण मुक्कामस्थळी पोहोचेपर्यंत भोजन काउंटर सुरू ठेवले जातात. स्वयंसेवक मुक्कामाला आधी भेट देऊन सर्व व्यवस्था करतात.</div>
      </div>
    </div>

    <div style="text-align: center; margin-top: 6px; font-weight: 700; color: #991b1b; font-size: 8.5pt;">
      एक पालखी. एक प्रवास. हजारो हृदये. एक साई.
    </div>
  </div>

  <!-- PAGE BREAK FOR SCHEDULE TABLE -->
  <div class="page-break"></div>

  <!-- PAGE 2: Padyatra Schedule Table -->
  <div class="header" style="margin-bottom: 10px;">
    <div class="om-sainath">॥ ॐ श्री साईनाथाय नमः ॥</div>
    <div class="mandal-title" style="font-size: 15pt;">श्री साई पालखी पदयात्रा २०२६ — अधिकृत वेळापत्रक</div>
    <div class="mandal-reg">भांडुप (मुंबई) ते श्रीक्षेत्र शिर्डी • २३ डिसेंबर ते ३० डिसेंबर २०२६ (८ दिवसांचे टप्पे)</div>
  </div>

  <div class="section-card">
    <div class="section-title">
      <span>३. पदयात्रेचे वेळापत्रक (Padyatra Schedule 2026)</span>
    </div>

    <table>
      <thead>
        <tr>
          <th class="col-stage">टप्पा</th>
          <th class="col-date">दिनांक</th>
          <th class="col-day">दुपारचा प्रवास</th>
          <th class="col-night">रात्रीचा प्रवास</th>
          <th class="col-km">अंतर</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="col-stage">टप्पा १</td>
          <td class="col-date">बुधवार, २३ डिसेंबर २०२६</td>
          <td class="col-day">श्री साई मंदिर, खिराडे कंपाउंड, भांडुप ते श्री साई मंदिर, वर्तक नगर, ठाणे.</td>
          <td class="col-night">श्री साईबाबा मंदिर, वर्तक नगर ते (आरकेजी) राधाकृष्ण वेअर हाऊस, कल्याण.</td>
          <td class="col-km">२७ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा २</td>
          <td class="col-date">गुरुवार, २४ डिसेंबर २०२६</td>
          <td class="col-day">(आरकेजी) राधाकृष्ण वेअर हाऊस, कल्याण ते रेन बसेरा आश्रम, पडघा.</td>
          <td class="col-night">रेन बसेरा आश्रम, पडघा ते जोंधळे कॉलेज, आसनगाव, शहापूर.</td>
          <td class="col-km">४० किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ३</td>
          <td class="col-date">शुक्रवार, २५ डिसेंबर २०२६</td>
          <td class="col-day">जोंधळे कॉलेज, आसनगाव, शहापूर ते श्री स्वामी समर्थ सेवा केंद्र (श्री भैरवनाथ हॉलच्या बाजूला), खर्डी.</td>
          <td class="col-night">श्री स्वामी समर्थ सेवा केंद्र (श्री भैरवनाथ हॉलच्या बाजूला), खर्डी ते श्री साई पालखी निवारा, कसारा (श्री महेश अग्रवाल).</td>
          <td class="col-km">३२ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ४</td>
          <td class="col-date">शनिवार, २६ डिसेंबर २०२६</td>
          <td class="col-day">श्री साई पालखी निवारा, कसारा (श्री महेश अग्रवाल) ते श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी.</td>
          <td class="col-night">श्री ओंकारेश्वर महादेव मंदिर, इगतपुरी ते अनुसया लाउंज, बेलगाव तारळे, पिंपळगाव मोरच्या पुढे.</td>
          <td class="col-km">४२ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ५</td>
          <td class="col-date">रविवार, २७ डिसेंबर २०२६</td>
          <td class="col-day">अनुसया लाउंज, बेलगाव तारळे, पिंपळगाव मोरच्या पुढे ते न्यू इंग्लिश स्कूल, कडवडरा, श्री हनुमान मंदिर.</td>
          <td class="col-night">न्यू इंग्लिश स्कूल, कडवडरा, श्री हनुमान मंदिर ते शुभंकर लॉन्स, पांढुर्ली (श्री दळवी साहेब).</td>
          <td class="col-km">३२ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ६</td>
          <td class="col-date">सोमवार, २८ डिसेंबर २०२६</td>
          <td class="col-day">शुभंकर लॉन्स, पांढुर्ली (श्री दळवी साहेब) ते बंधन लॉन्स, भटवाडी, सिन्नर.</td>
          <td class="col-night">बंधन लॉन्स, भटवाडी, सिन्नर ते माध्यमिक विद्यालय, दातली.</td>
          <td class="col-km">३२ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ७</td>
          <td class="col-date">मंगळवार, २९ डिसेंबर २०२६</td>
          <td class="col-day">माध्यमिक विद्यालय, दातली ते साई सिद्धी कॉम्प्लेक्स, वावी टोल नाक्याजवळ.</td>
          <td class="col-night">साई सिद्धी कॉम्प्लेक्स, वावी टोल नाक्याजवळ ते न्यू इंग्लिश स्कूल, देर्डे फाटा, चांदवड.</td>
          <td class="col-km">३६ किमी</td>
        </tr>
        <tr>
          <td class="col-stage">टप्पा ८</td>
          <td class="col-date">बुधवार, ३० डिसेंबर २०२६</td>
          <td class="col-day">न्यू इंग्लिश स्कूल, देर्डे फाटा, चांदवड ते श्री साई आश्रम निवारा क्रमांक २, शिर्डी.</td>
          <td class="col-night">श्री साई आश्रम निवारा क्रमांक २, शिर्डी ते श्री साई मंदिर, शिर्डी.</td>
          <td class="col-km">१४ किमी</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="section-card">
    <div class="section-title">
      <span>४. कृतज्ञतापूर्वक आभार (ॐ साई राम)</span>
    </div>
    <p>श्री साई पालखी पदयात्रेचे हे २५+ वर्षांचे यशस्वी आयोजन महाराष्ट्र पोलीस, बृहन्मुंबई महानगरपालिका, ठाणे महानगरपालिका, श्री साईबाबा संस्थान ट्रस्ट, शिर्डी, महाराष्ट्र राज्य विद्युत वितरण कंपनी मर्यादित, विविध देवस्थान ट्रस्ट, सामाजिक संस्था, अन्नदाते, वैद्यकीय स्वयंसेवक आणि लाखो साईभक्तांच्या अविरत सहकार्यामुळेच शक्य होते.</p>
    <div class="highlight-quote" style="font-size: 10.5pt; font-family: 'Noto Serif Devanagari', serif;">
      "माझा जो जाहला काया-वाचा-मनीं । तयाचा मी ऋणी सर्वकाळ ॥"<br>
      <span style="font-size: 9.5pt; font-weight: normal; color: #451a03;">— श्री साईबाबा</span>
    </div>
  </div>

  <div class="section-card" style="padding: 8px 12px; margin-bottom: 8px;">
    <div style="text-align: center; font-size: 10.5pt; font-weight: 800; color: #1e293b; margin-bottom: 5px; letter-spacing: 0.5px;">
      संपर्क (अधिकृत संपर्क प्रतिनिधी)
    </div>
    <div style="border: 1.5px solid #1e293b; border-radius: 4px; overflow: hidden; background: #ffffff;">
      <div style="padding: 4px 6px; border-bottom: 1px solid #1e293b; font-size: 7.5pt; text-align: center; font-weight: 600; color: #0f172a;">
        श्री प्रदिप (भाई) सुर्वे - ९८६९९८३८६०, श्री सुधीर (भाऊ) राणे - ९९६७४३९२३१, श्री प्रसाद कोकाटे - ९८९२९१९०६९
      </div>
      <div style="padding: 4px 6px; border-bottom: 1px solid #1e293b; font-size: 7.5pt; text-align: center; font-weight: 600; color: #0f172a;">
        श्री नितीन गायचोर - ८१०८८४४९२२, श्री प्रशांत घोरपडे - ९८२०६९८२०३, श्री सचिन धुमाळ - ९८३३६०४१६३
      </div>
      <div style="padding: 4px 6px; border-bottom: 1px solid #1e293b; font-size: 7.5pt; text-align: center; font-weight: 600; color: #0f172a;">
        श्री प्रफुल्ल खानविलकर - ७५०६३१६१६६, श्री सुधीर सावंत - ७६६६०१७९०१, श्री अतुल कांबळे - ८४३३७०६७७२
      </div>
      <div style="padding: 4px 6px; font-size: 7.5pt; text-align: center; font-weight: 600; color: #0f172a;">
        श्री अविनाश कोकाटे - ९८१९६४०५०१, श्री संतोष (दादा) दहितुले - ८१६९७९३४९३, श्री नितीन देवरुकर - ९८६७१११४९०
      </div>
    </div>
  </div>

  <div class="section-card">
    <div class="section-title">
      <span>५. पवित्र पदयात्रेत सहभागी व्हा (नोंदणी सुरू आहे • २०२६)</span>
    </div>
    <p>भक्तीच्या पावन प्रवाहात सामील व्हा. आपले नाव, ओळखपत्र पास आणि बसची व्यवस्था आजच निश्चित करा.</p>
    <div class="footer-contact-box">
      <div>
        <strong>नोंदणीकृत कार्यालय पत्ता:</strong> २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८.<br>
        <strong>अधिकृत मोबाईल:</strong> +९१ ९८६९९ ८३८६० | <strong>ईमेल:</strong> info@shreesaibhajan.org | <strong>PAN:</strong> AAGTS3159L
      </div>
      <div style="text-align: right; min-width: 140px;">
        <span style="font-size: 8pt; font-weight: 700; color: #b91c1c;">ऑनलाईन नोंदणी करा:</span><br>
        <span style="font-size: 7.5pt; color: #0284c7;">shrisaibhajansanskrutikmandal.com</span>
      </div>
    </div>
  </div>

</body>
</html>`;

const outputDir = path.resolve(__dirname, '..');
const publicDocsDir = path.resolve(__dirname, '../frontend/public/docs');
const distDocsDir = path.resolve(__dirname, '../frontend/dist/docs');

[publicDocsDir, distDocsDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const tempHtmlPath = path.resolve(outputDir, 'temp_padyatra_page_pdf.html');
const pdfFileName = 'Shri_Sai_Palkhi_Padyatra_Marathi_Content.pdf';
const rootPdfPath = path.resolve(outputDir, pdfFileName);
const publicPdfPath = path.resolve(publicDocsDir, 'shri_sai_palkhi_padyatra_marathi_content.pdf');
const distPdfPath = path.resolve(distDocsDir, 'shri_sai_palkhi_padyatra_marathi_content.pdf');

fs.writeFileSync(tempHtmlPath, html, 'utf-8');

console.log('Generating Dedicated Padyatra Marathi Content PDF...');
execSync(`"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${rootPdfPath}" "${tempHtmlPath}"`);
fs.copyFileSync(rootPdfPath, publicPdfPath);
fs.copyFileSync(rootPdfPath, distPdfPath);
fs.unlinkSync(tempHtmlPath);

console.log(`Successfully generated:\n${rootPdfPath}\n${publicPdfPath}\n${distPdfPath}`);

