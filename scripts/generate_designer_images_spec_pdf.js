const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const html = `<!DOCTYPE html>
<html lang="mr">
<head>
  <meta charset="UTF-8">
  <title>Shri Sai Bhajan V2 - Designer Image Specifications Sheet</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');

    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
      @bottom-right {
        content: counter(page) " / " counter(pages);
      }
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1c1917;
      background-color: #ffffff;
      line-height: 1.45;
      font-size: 9.5pt;
      -webkit-font-smoothing: antialiased;
    }

    .page-break {
      page-break-after: always;
      break-after: page;
    }

    .header-box {
      border-bottom: 2.5px solid #b45309;
      padding-bottom: 12px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .header-left h1 {
      font-family: 'Playfair Display', 'Noto Sans Devanagari', serif;
      font-size: 16pt;
      font-weight: 800;
      color: #991b1b;
      letter-spacing: -0.2px;
      margin-bottom: 3px;
    }

    .header-left .subtitle {
      font-size: 10pt;
      font-weight: 700;
      color: #b45309;
    }

    .header-left .tagline {
      font-size: 8pt;
      color: #78716c;
      margin-top: 2px;
    }

    .header-right {
      text-align: right;
      font-size: 8pt;
      color: #57534e;
    }

    .header-right .badge {
      display: inline-block;
      background: #fef3c7;
      color: #92400e;
      padding: 3px 8px;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 8pt;
      border: 1px solid #fde68a;
      margin-bottom: 4px;
    }

    .section-title {
      font-size: 11pt;
      font-weight: 800;
      color: #7f1d1d;
      border-left: 4px solid #ea580c;
      padding-left: 8px;
      margin: 14px 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    /* Master Table */
    table.spec-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      font-size: 8.5pt;
      background: #ffffff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      border-radius: 6px;
      overflow: hidden;
    }

    table.spec-table th {
      background: #991b1b;
      color: #ffffff;
      padding: 8px 7px;
      text-align: left;
      font-weight: 700;
      border: 1px solid #7f1d1d;
      font-size: 8pt;
      letter-spacing: 0.2px;
    }

    table.spec-table td {
      padding: 6.5px 7px;
      border: 1px solid #e7e5e4;
      vertical-align: middle;
      color: #292524;
    }

    table.spec-table tr:nth-child(even) {
      background-color: #fafaf9;
    }

    table.spec-table tr:hover {
      background-color: #fffbeb;
    }

    .pill-size {
      display: inline-block;
      font-family: monospace;
      font-weight: 700;
      color: #0c4a6e;
      background: #e0f2fe;
      padding: 2px 5px;
      border-radius: 4px;
      font-size: 8pt;
    }

    .pill-ratio {
      display: inline-block;
      font-weight: 700;
      color: #92400e;
      background: #fef3c7;
      padding: 2px 5px;
      border-radius: 4px;
      font-size: 7.5pt;
    }

    .pill-format {
      display: inline-block;
      font-weight: 600;
      color: #166534;
      background: #dcfce7;
      padding: 2px 5px;
      border-radius: 4px;
      font-size: 7.5pt;
    }

    /* Guidelines Cards Grid */
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 8px;
    }

    .card {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 8.5pt;
    }

    .card h3 {
      font-size: 9.5pt;
      color: #b45309;
      font-weight: 700;
      margin-bottom: 5px;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .card ul {
      padding-left: 15px;
      color: #44403c;
    }

    .card li {
      margin-bottom: 3.5px;
    }

    .notice-box {
      background: #fff7ed;
      border: 1.5px solid #fdba74;
      border-radius: 8px;
      padding: 10px 14px;
      margin-top: 12px;
      font-size: 8.5pt;
      color: #9a3412;
    }

    .notice-box strong {
      color: #7c2d12;
    }

    .footer-note {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #e7e5e4;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #a8a29e;
    }
  </style>
</head>
<body>

  <!-- PAGE 1: MASTER TABLE & DESIGNER SPECIFICATIONS -->
  <div class="page-container page-break">
    <div class="header-box">
      <div class="header-left">
        <h1>श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.)</h1>
        <div class="subtitle">वेबसाईट व्ही२ (V2) - संपूर्ण डिझायनर इमेज साईझ शीट</div>
        <div class="tagline">Official Digital Asset Specifications & Production Guidelines for Graphics & Photography</div>
      </div>
      <div class="header-right">
        <div class="badge">SPECIFICATION SHEET</div><br>
        <strong>URL:</strong> shrisaibhajansanskrutikmandal.com/v2<br>
        <strong>आवृत्ती:</strong> २.० (नोव्हेंबर २०२६)
      </div>
    </div>

    <div class="section-title">१. सर्वसमावेशक प्रतिमा आकार तक्ता (Master Image Dimensions Table)</div>

    <table class="spec-table">
      <thead>
        <tr>
          <th style="width: 23%;">Asset Type</th>
          <th style="width: 25%;">Target Page / Section</th>
          <th style="width: 17%;">Recommended Size</th>
          <th style="width: 11%;">Aspect Ratio</th>
          <th style="width: 14%;">Best Format</th>
          <th style="width: 10%;">Max Size</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Hero Slider (Desktop/Mobile)</strong></td>
          <td>Home Page Top Carousel (२ स्लाइड्स)</td>
          <td><span class="pill-size">1920 × 1080 px</span></td>
          <td><span class="pill-ratio">16:9</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 350 KB</td>
        </tr>
        <tr>
          <td><strong>About Hero Banner</strong></td>
          <td>About Us Page Top Hero Banner</td>
          <td><span class="pill-size">1920 × 1080 px</span></td>
          <td><span class="pill-ratio">16:9</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 300 KB</td>
        </tr>
        <tr>
          <td><strong>Mandal Calligraphy Logo</strong></td>
          <td>Header Navbar & Dark Footer</td>
          <td><span class="pill-size">1400 × 180 px</span></td>
          <td><span class="pill-ratio">~8:1 Widescreen</span></td>
          <td><span class="pill-format">Transparent PNG</span></td>
          <td>&lt; 80 KB</td>
        </tr>
        <tr>
          <td><strong>Sai Baba Round Avatar</strong></td>
          <td>Navbar, Footer & Blessings Badge</td>
          <td><span class="pill-size">400 × 400 px</span></td>
          <td><span class="pill-ratio">1:1 Square</span></td>
          <td><span class="pill-format">WebP / PNG</span></td>
          <td>&lt; 90 KB</td>
        </tr>
        <tr>
          <td><strong>Official Mandal Seal / Logo</strong></td>
          <td>Official Branding & Favicon Seal</td>
          <td><span class="pill-size">512 × 512 px</span></td>
          <td><span class="pill-ratio">1:1 Square</span></td>
          <td><span class="pill-format">Transparent PNG / SVG</span></td>
          <td>&lt; 70 KB</td>
        </tr>
        <tr>
          <td><strong>Historic Landmark Card</strong></td>
          <td>Home 28-Yr Legacy Section</td>
          <td><span class="pill-size">1200 × 900 px</span></td>
          <td><span class="pill-ratio">4:3 Standard</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 220 KB</td>
        </tr>
        <tr>
          <td><strong>Home Story / Article Lead</strong></td>
          <td>Home Featured Cards (Main)</td>
          <td><span class="pill-size">1200 × 675 px</span></td>
          <td><span class="pill-ratio">16:9 Wide</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 200 KB</td>
        </tr>
        <tr>
          <td><strong>Home Story Sub-Cards (x2)</strong></td>
          <td>Home Featured Cards (Sub)</td>
          <td><span class="pill-size">800 × 450 px</span></td>
          <td><span class="pill-ratio">16:9 Wide</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 150 KB</td>
        </tr>
        <tr>
          <td><strong>Activity Showcase (5 slots)</strong></td>
          <td>Activities Page Editorial Cards</td>
          <td><span class="pill-size">1200 × 750 px</span></td>
          <td><span class="pill-ratio">16:10</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 220 KB</td>
        </tr>
        <tr>
          <td><strong>Article Hub Feature</strong></td>
          <td>Articles Page Lead Showcase</td>
          <td><span class="pill-size">1600 × 900 px</span></td>
          <td><span class="pill-ratio">16:9 Wide</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 250 KB</td>
        </tr>
        <tr>
          <td><strong>Article Grid Cards</strong></td>
          <td>Articles Page Article Listing</td>
          <td><span class="pill-size">800 × 500 px</span></td>
          <td><span class="pill-ratio">16:10</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 140 KB</td>
        </tr>
        <tr>
          <td><strong>Gallery Photos (Landscape)</strong></td>
          <td>Photo Gallery (8 Categories)</td>
          <td><span class="pill-size">1200 × 800 px</span></td>
          <td><span class="pill-ratio">3:2 Photo</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 250 KB</td>
        </tr>
        <tr>
          <td><strong>Gallery Photos (Portrait)</strong></td>
          <td>Photo Gallery Vertical Showcase</td>
          <td><span class="pill-size">1200 × 1800 px</span></td>
          <td><span class="pill-ratio">2:3 Portrait</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 280 KB</td>
        </tr>
        <tr>
          <td><strong>Audio Album Art</strong></td>
          <td>Devotional Audio Sanctuary Player</td>
          <td><span class="pill-size">600 × 600 px</span></td>
          <td><span class="pill-ratio">1:1 Square</span></td>
          <td><span class="pill-format">WebP / JPG</span></td>
          <td>&lt; 100 KB</td>
        </tr>
        <tr>
          <td><strong>Padyatri Official ID Card</strong></td>
          <td>Padayatra Registration Print</td>
          <td><span class="pill-size">2010 × 2600 px</span></td>
          <td><span class="pill-ratio">~3:4 (300 DPI)</span></td>
          <td><span class="pill-format">Print JPG / PDF</span></td>
          <td>&lt; 1.5 MB</td>
        </tr>
      </tbody>
    </table>

    <div class="notice-box">
      <strong>डिझायनरसाठी महत्त्वाच्या तांत्रिक सूचना (Technical Notes for Designer):</strong><br>
      • <strong>Color Space:</strong> सर्व इमेजेस <strong>sRGB</strong> कलर प्रोफाईलमध्ये एक्सपोर्ट कराव्यात, जेणेकरून मोबाईल व स्क्रीनवर रंग फिके पडणार नाहीत.<br>
      • <strong>Focal Safe Zone:</strong> मुख्य व्यक्तींचे चेहरे, बाबांची मूर्ती व महत्त्वाचा मजकूर इमेजेसच्या मध्यभागी (Central 85% area) असावा, जेणेकरून मोबाईल व्ह्यूमध्ये क्रॉप होणार नाही.<br>
      • <strong>Format & Compression:</strong> फोटोंसाठी <strong>WebP (82-85% quality)</strong> किंवा ऑप्टिमाइझ्ड <strong>JPG</strong> वापरावा. लोगोस व कॅलिग्राफीसाठी पारदर्शक <strong>PNG</strong> द्यावी.
    </div>

    <div class="footer-note">
      <span>श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.) • अधिकृत वेबसाईट V2 डॉक्युमेंट</span>
      <span>पान १ / २ • Official Specifications</span>
    </div>
  </div>

  <!-- PAGE 2: GALLERY CATEGORIES & REQUIREMENTS -->
  <div class="page-container">
    <div class="header-box">
      <div class="header-left">
        <h1>श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.)</h1>
        <div class="subtitle">वेबसाईट व्ही२ (V2) - छायाचित्र गॅलरी तपशील (८ उपक्रम वर्गवारी)</div>
      </div>
      <div class="header-right">
        <div class="badge">GALLERY SPECIFICATION</div><br>
        <strong>URL:</strong> shrisaibhajansanskrutikmandal.com/v2/gallery
      </div>
    </div>

    <div class="section-title">२. छायाचित्र गॅलरी - ८ उपक्रम वर्गवारी व विषय (Photo Gallery Breakdown)</div>
    <div class="grid-2">
      <div class="card">
        <h3>१. धार्मिक उपक्रम (Religious)</h3>
        <ul>
          <li><strong>१६०० × ९०० px (१६:९):</strong> श्री साई पालखी दर्शन, महाआरती सोहळा व मंदिरामधील पूजा.</li>
          <li><strong>१२०० × १८०० px (२:३):</strong> श्री साई सच्चरित्रा अखंड पारायण सोहळा व भाविकांची उपस्थिती.</li>
        </ul>
      </div>

      <div class="card">
        <h3>२. शैक्षणिक उपक्रम (Educational)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> विद्यार्थी दत्तक योजना - शालेय साहित्य, दप्तर, वह्या व गणवेश वाटप.</li>
          <li><strong>१२०० × ८०० px (३:२):</strong> अभ्यास केंद्र, पुस्तक पेढी व १०वी/१२वी गुणवंत विद्यार्थी सत्कार सोहळा.</li>
        </ul>
      </div>

      <div class="card">
        <h3>३. आरोग्य सेवा (Healthcare)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> भव्य रक्तदान शिबिर - जीवनदान सेवा व रक्तदात्यांचा सहभाग.</li>
          <li><strong>१२०० × ९०० px (४:३):</strong> आदिवासी पाड्यांमध्ये मोफत आरोग्य तपासणी, औषधोपचार शिबिर.</li>
        </ul>
      </div>

      <div class="card">
        <h3>४. पर्यावरण संवर्धन (Environment)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> 'झाडे लावा झाडे जगवा' - भव्य वृक्षारोपण मोहीम व झाडांची जोपासना.</li>
          <li><strong>१२०० × ८०० px (३:२):</strong> 'स्वच्छ भारत अभियान' - पदयात्रा मार्गावर स्वयंसेवकांची स्वच्छता मोहीम.</li>
        </ul>
      </div>

      <div class="card">
        <h3>५. अन्नदान व साई भंडारा (Annadaan)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> महाप्रसाद तयारी, भव्य कढई व स्वयंपाकातील भाविकांचे सेवाकार्य.</li>
          <li><strong>१२०० × ८०० px (३:२):</strong> १,५०,०००+ भाविकांना महाप्रसाद वाटप, अन्नछत्र व सहभोजन.</li>
        </ul>
      </div>

      <div class="card">
        <h3>६. सामाजिक सेवा (Social Welfare)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> कोरोना संकट व आपत्ती काळात ३,३४० कुटुंबांना अन्नधान्य शिधा किट वाटप.</li>
          <li><strong>१२०० × ८०० px (३:२):</strong> वरसकोळ पाडा (खर्डी) आदिवासी कुटुंबांना धान्य, कपडे व चादर वाटप.</li>
        </ul>
      </div>

      <div class="card">
        <h3>७. सांस्कृतिक उपक्रम (Cultural)</h3>
        <ul>
          <li><strong>१२०० × ८०० px (३:२):</strong> अखंड हरिनाम सप्ताह, भजन संध्या व कीर्तन महोत्सवातील भक्तिमय वातावरण.</li>
          <li><strong>१२०० × ९०० px (४:३):</strong> पारंपारिक लेझीम पथक, ढोल-ताशा गजर व सांस्कृतिक मिरवणूक.</li>
        </ul>
      </div>

      <div class="card">
        <h3>८. वार्षिक शिर्डी पदयात्रा (Padyatra)</h3>
        <ul>
          <li><strong>१६०० × ९०० px (१६:९):</strong> भांडुप प्रस्थान सोहळा, सजलेली पालखी व १५,०००+ पदयात्री.</li>
          <li><strong>१२०० × १८०० px (२:३):</strong> कसारा घाटातून शिर्डीच्या दिशेने पायी चालणाऱ्या भक्तांची अखंड वारी.</li>
        </ul>
      </div>
    </div>

    <div class="notice-box" style="margin-top: 14px;">
      <strong>लाईटबॉक्स दर्शक (Lightbox Viewer) सूचना:</strong><br>
      गॅलरीमधील प्रत्येक छायाचित्रावर क्लिक केल्यावर ते हाय-डेफिनिशन (HD) फुल-स्क्रीन लाईटबॉक्समध्ये उघडते. त्यामुळे छायाचित्रे अस्पष्ट (blur) होणार नाहीत याची दक्षता घेऊन किमान १६०० पिक्सेल रिझोल्यूशनची मूळ प्रत वापरावी.
    </div>

    <div class="footer-note">
      <span>श्री साईभजन सांस्कृतिक मंडळ, भांडुप (प.) • अधिकृत वेबसाईट V2 डॉक्युमेंट</span>
      <span>पान २ / २ • Official Specifications</span>
    </div>
  </div>

</body>
</html>`;

const outputDir = path.resolve(__dirname, '..');
const publicDocsDir = path.resolve(__dirname, '../frontend/public/docs');

if (!fs.existsSync(publicDocsDir)) {
  fs.mkdirSync(publicDocsDir, { recursive: true });
}

const tempHtmlPath = path.resolve(outputDir, 'temp_designer_specs.html');
const pdfFileName = 'Shri_Sai_Bhajan_V2_Designer_Image_Specs.pdf';
const pdfOutputPath = path.resolve(outputDir, pdfFileName);
const publicPdfPath = path.resolve(publicDocsDir, 'shri_sai_bhajan_v2_designer_image_specs.pdf');

fs.writeFileSync(tempHtmlPath, html, 'utf-8');

console.log('Generating Designer Image Specs PDF...');
execSync(`"${CHROME_BIN}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfOutputPath}" "${tempHtmlPath}"`);
fs.copyFileSync(pdfOutputPath, publicPdfPath);
fs.unlinkSync(tempHtmlPath);

console.log(`Successfully generated:\n${pdfOutputPath}\n${publicPdfPath}`);
