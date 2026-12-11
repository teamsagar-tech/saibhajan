import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Setting from '../models/Setting.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const RESEND_API_KEY_FALLBACK = process.env.RESEND_API_KEY || '';
const RESEND_FROM_FALLBACK = 'Shree Sai Bhajan Mandal <receipts@shrisaibhajansanskrutikmandal.com>';

/**
 * Generates Official Devotee 2-sided ID Card (Exact standard 245.5 x 374.4 pts)
 * Page 1: Front Data Card (Photo, centered Kramank, centered Marathi Name, centered QR Code)
 * Page 2: Back Ornamental Cover (Sai Baba portrait, Padyatra dates, Mandal info)
 */
export async function generateDevoteeIDCard(registration, { singlePage = false } = {}) {
  const frontJpg = path.join(BACKEND_ROOT, 'assets', 'templates', 'id_2026_front.jpg');
  const backJpg = path.join(BACKEND_ROOT, 'assets', 'templates', 'id_2026_back.jpg');
  const frontTemplate = fs.existsSync(frontJpg) ? frontJpg : path.join(BACKEND_ROOT, 'assets', 'templates', 'id_2026_front.png');
  const backTemplate = fs.existsSync(backJpg) ? backJpg : path.join(BACKEND_ROOT, 'assets', 'templates', 'id_2026_back.png');

  const cardWidth = 245.5; // pts
  const cardHeight = 374.4; // pts

  const doc = new PDFDocument({
    size: [cardWidth, cardHeight],
    margin: 0
  });

  const uploadDir = path.join(BACKEND_ROOT, 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const filename = singlePage
    ? `ID_Card_Single_${registration.formNumber ?? registration.id}.pdf`
    : `ID_Card_${registration.formNumber ?? registration.id}.pdf`;
  const outPath = path.join(uploadDir, filename);
  const writeStream = fs.createWriteStream(outPath);
  doc.pipe(writeStream);

  // Fonts
  const fontDevBold = path.join(BACKEND_ROOT, 'assets', 'fonts', 'NotoSansDevanagari-Bold.ttf');
  const fontDevRegular = path.join(BACKEND_ROOT, 'assets', 'fonts', 'NotoSansDevanagari-Regular.ttf');
  const fontPoppins = path.join(BACKEND_ROOT, 'assets', 'fonts', 'Poppins-SemiBold.ttf');

  if (fs.existsSync(fontDevBold)) doc.registerFont('Devanagari-Bold', fontDevBold);
  if (fs.existsSync(fontDevRegular)) doc.registerFont('Devanagari-Regular', fontDevRegular);
  if (fs.existsSync(fontPoppins)) doc.registerFont('Poppins-SemiBold', fontPoppins);

  const rx = cardWidth / 1007;
  const ry = cardHeight / 1538;

  // ================= PAGE 1: FRONT (Data Card) =================
  if (fs.existsSync(frontTemplate)) {
    doc.image(frontTemplate, 0, 0, { width: cardWidth, height: cardHeight });
  }

  // 1. Kramank / ID Number - Optically centered in open white space below the pill
  const kramankBoxX = 314 * rx;
  const kramankBoxW = (695 - 314) * rx;
  const kramankBoxY = 550 * ry;
  const kramankText = registration.formNumber === 0 ? 'ॐ' : String(registration.formNumber || registration.id || 'N/A');

  doc.save();
  if (registration.formNumber === 0 && fs.existsSync(fontDevBold)) {
    doc.font('Devanagari-Bold');
  } else {
    doc.font(fs.existsSync(fontPoppins) ? 'Poppins-SemiBold' : 'Helvetica-Bold');
  }
  const numDigits = String(kramankText).length;
  doc.fontSize(numDigits > 3 ? 18 : 21);
  doc.fillColor('#b91c1c'); // Deep Crimson Red
  doc.text(kramankText, kramankBoxX, kramankBoxY, {
    width: kramankBoxW,
    align: 'center',
    lineBreak: false
  });
  doc.restore();

  // 2. Devotee Photo - Seamlessly fitted inside inner frame with clean margin above name banner
  const photoX = 304 * rx;
  const photoY = 670 * ry;
  const photoW = 399 * rx;
  const photoH = 440 * ry;

  let photoPath = null;
  if (registration.photoUrl) {
    const cleanPath = String(registration.photoUrl).replace(/^\/+/, '');
    const possiblePaths = [
      path.join(BACKEND_ROOT, cleanPath),
      path.join(BACKEND_ROOT, '..', 'html', cleanPath),
      path.join(BACKEND_ROOT, '..', 'frontend', 'public', cleanPath)
    ];
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        photoPath = p;
        break;
      }
    }
  }

  if (!photoPath) {
    const fallbackCandidates = [
      path.join(BACKEND_ROOT, 'assets', 'templates', 'saibaba_color_portrait.jpg'),
      path.join(BACKEND_ROOT, '..', 'html', 'saibaba_color_portrait.jpg'),
      path.join(BACKEND_ROOT, '..', 'frontend', 'public', 'saibaba_color_portrait.jpg')
    ];
    for (const fb of fallbackCandidates) {
      if (fs.existsSync(fb)) {
        photoPath = fb;
        break;
      }
    }
  }

  if (photoPath && fs.existsSync(photoPath)) {
    try {
      doc.save();
      doc.roundedRect(photoX, photoY, photoW, photoH, 2).clip();
      doc.image(photoPath, photoX, photoY, {
        cover: [photoW, photoH],
        align: 'center',
        valign: 'center'
      });
      doc.restore();
    } catch (pErr) {
      console.warn('[ReceiptService] Photo drawing fallback:', pErr.message);
    }
  }

  // 3. Name in Marathi - Centered vertically & horizontally inside white name banner (px 154..851 x 1150..1263)
  const nameBoxX = 154 * rx;
  const nameBoxTopY = 1150 * ry;
  const nameBoxW = 697 * rx;
  const nameBoxH = 113 * ry;
  const marathiName = String(registration.marathiName || registration.fullName || '').trim();
  const hasLatinChars = /[A-Za-z]/.test(marathiName);

  doc.save();
  // Always prefer Poppins-SemiBold (supports Devanagari conjuncts like कृष्णा + Latin cleanly without fontkit GPOS anchor crashes)
  const nameLen = marathiName.length;
  const nameFontSize = nameLen > 26 ? 11 : nameLen > 20 ? 12.5 : 14;
  doc.fillColor('#0f172a'); // Deep Slate Dark
  const fontCandidates = [
    fs.existsSync(fontPoppins) ? 'Poppins-SemiBold' : null,
    !hasLatinChars && fs.existsSync(fontDevBold) ? 'Devanagari-Bold' : null,
    'Helvetica-Bold'
  ].filter(Boolean);

  let renderedName = false;
  for (const fontName of fontCandidates) {
    try {
      doc.font(fontName).fontSize(nameFontSize);
      const displayStr = fontName === 'Helvetica-Bold'
        ? String(registration.fullName || marathiName).trim()
        : marathiName;
      const textH = doc.heightOfString(displayStr, { width: nameBoxW, lineBreak: false });
      const centeredNameY = nameBoxTopY + (nameBoxH - textH) / 2;
      doc.text(displayStr, nameBoxX, centeredNameY, {
        width: nameBoxW,
        align: 'center',
        lineBreak: false
      });
      renderedName = true;
      break;
    } catch (fontErr) {
      console.warn(`[ReceiptService] Font ${fontName} failed for "${marathiName}":`, fontErr.message);
    }
  }
  if (!renderedName) {
    doc.font('Helvetica-Bold').fontSize(nameFontSize);
    const fbStr = String(registration.fullName || '');
    const textH = doc.heightOfString(fbStr, { width: nameBoxW, lineBreak: false });
    doc.text(fbStr, nameBoxX, nameBoxTopY + (nameBoxH - textH) / 2, {
      width: nameBoxW,
      align: 'center',
      lineBreak: false
    });
  }
  doc.restore();

  // 4. QR Code - Centered in all 4 directions inside white QR square
  const qrSize = 37.5; // pts
  const qrX = (515.5 * rx) - (qrSize / 2);
  const qrY = (1379.0 * ry) - (qrSize / 2);

  try {
    const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
      formNumber: registration.formNumber,
      name: registration.fullName,
      mobile: registration.mobileNumber,
      bloodGroup: registration.bloodGroup,
      year: registration.year || 2026
    }), { margin: 0, errorCorrectionLevel: 'M' });

    const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');
    doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
  } catch (qrErr) {
    console.warn('[ReceiptService] QR drawing fallback:', qrErr.message);
  }

  // ================= PAGE 2: BACK (Ornamental Side - skipped for single-page WhatsApp ID Card) =================
  if (!singlePage) {
    doc.addPage({ size: [cardWidth, cardHeight], margin: 0 });
    if (fs.existsSync(backTemplate)) {
      doc.image(backTemplate, 0, 0, { width: cardWidth, height: cardHeight });
    }
  }

  doc.end();

  return new Promise((resolve, reject) => {
    writeStream.on('finish', () => resolve({ filename, path: outPath, relativeUrl: `/uploads/${filename}` }));
    writeStream.on('error', reject);
  });
}

export async function generateSinglePageIDCard(registration) {
  return generateDevoteeIDCard(registration, { singlePage: true });
}

/**
 * Generates Official 2-Page A4 Devotee Payment Receipt & प्रतिज्ञा
 * Exact visual replica of the HTML receipt shown after payment (PadyatriFormView.jsx).
 * Lightweight pure PDFKit implementation (zero headless browser / Chromium overhead).
 */
export async function generateReceiptPDF(registration, payment) {
  const page1Tpl = path.join(BACKEND_ROOT, 'assets', 'templates', 'receipt_2026_page1.png');
  const page2Tpl = path.join(BACKEND_ROOT, 'assets', 'templates', 'receipt_2026_page2.png');
  const fontPoppins = path.join(BACKEND_ROOT, 'assets', 'fonts', 'Poppins-SemiBold.ttf');
  const fontDevBold = path.join(BACKEND_ROOT, 'assets', 'fonts', 'NotoSansDevanagari-Bold.ttf');

  const A4_W = 595.28;
  const A4_H = 841.89;
  const rx = A4_W / 2479;
  const ry = A4_H / 3508;

  const doc = new PDFDocument({ size: [A4_W, A4_H], margin: 0 });

  const uploadDir = path.join(BACKEND_ROOT, 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const filename = `Receipt_${registration.formNumber ?? registration.id}.pdf`;
  const outPath = path.join(uploadDir, filename);
  const writeStream = fs.createWriteStream(outPath);
  doc.pipe(writeStream);

  if (fs.existsSync(fontPoppins)) doc.registerFont('Poppins-SemiBold', fontPoppins);
  if (fs.existsSync(fontDevBold)) doc.registerFont('Devanagari-Bold', fontDevBold);

  const textFont = fs.existsSync(fontPoppins) ? 'Poppins-SemiBold' : 'Helvetica-Bold';

  // Format date matching PadyatriFormView.jsx (DD / MM / YYYY)
  const rawDate = registration.createdAt ? new Date(registration.createdAt) : new Date();
  const validDate = isNaN(rawDate.getTime()) ? new Date() : rawDate;
  const day = String(validDate.getDate()).padStart(2, '0');
  const month = String(validDate.getMonth() + 1).padStart(2, '0');
  const year = String(validDate.getFullYear());
  const formattedDate = `${day} / ${month} / ${year}`;

  const formLabel = registration.formNumber === 0
    ? 'ॐ'
    : `#${registration.formNumber !== undefined && registration.formNumber !== null ? registration.formNumber : (registration.id || '—')}`;

  const fullName = String(registration.fullName || '').trim();
  const marathiName = String(registration.marathiName || '').trim();
  const displayName = marathiName && marathiName !== fullName
    ? `${fullName} (${marathiName})`
    : (fullName || marathiName || '—');

  // ================= PAGE 1: OFFICIAL RECEIPT (पावती) =================
  if (fs.existsSync(page1Tpl)) {
    doc.image(page1Tpl, 0, 0, { width: A4_W, height: A4_H });
  }

  // 1. पदयात्री क्रं.
  doc.save();
  if (registration.formNumber === 0 && fs.existsSync(fontDevBold)) {
    doc.font('Devanagari-Bold');
  } else {
    doc.font(textFont);
  }
  doc.fontSize(10.5).fillColor('#0f172a');
  doc.text(formLabel, 345 * rx, 141.5, { lineBreak: false });
  doc.restore();

  // 2. दिनांक
  doc.save();
  doc.font(textFont).fontSize(10).fillColor('#0f172a');
  doc.text(formattedDate, 2075 * rx, 142.0, { lineBreak: false });
  doc.restore();

  // 3. साईभक्त श्री. (English + Marathi seamlessly in Poppins-SemiBold)
  doc.save();
  const nameFontSize = displayName.length > 52 ? 8.5 : (displayName.length > 40 ? 9.5 : 10);
  doc.font(textFont).fontSize(nameFontSize).fillColor('#0f172a');
  doc.text(displayName, 345 * rx, 160.5, {
    width: (2185 - 345) * rx,
    lineBreak: false
  });
  doc.restore();

  // ================= PAGE 2: प्रतिज्ञा व व्यसनमुक्ती अभियान =================
  doc.addPage({ size: [A4_W, A4_H], margin: 0 });
  if (fs.existsSync(page2Tpl)) {
    doc.image(page2Tpl, 0, 0, { width: A4_W, height: A4_H });
  }

  // Devotee signature name under dashed line
  const signName = `(${fullName || marathiName || 'Devotee'})`;
  doc.save();
  doc.font(textFont).fontSize(9).fillColor('#475569');
  doc.text(signName, 1820 * rx, 310.0, {
    width: 550 * rx,
    align: 'center',
    lineBreak: false
  });
  doc.restore();

  doc.end();

  return new Promise((resolve, reject) => {
    writeStream.on('finish', () => resolve({ filename, path: outPath, relativeUrl: `/uploads/${filename}` }));
    writeStream.on('error', reject);
  });
}

/**
 * Dispatches Official Devotee Email with Receipt & 2-sided ID Card PDF attachments directly via Resend
 */
export async function sendDevoteeReceiptAndIDCardEmail({ registration, payment, toEmail = null }) {
  try {
    // 1. Generate both PDF files locally
    const idCardResult = await generateDevoteeIDCard(registration);
    const receiptResult = await generateReceiptPDF(registration, payment);

    // Save relative URL on registration if Sequelize instance
    if (idCardResult.relativeUrl && typeof registration.save === 'function') {
      registration.otherUrl = idCardResult.relativeUrl;
      await registration.save().catch(() => { });
    }

    // 2. Identify Recipient Email
    const dynamicData = typeof registration.dynamicData === 'string'
      ? (() => { try { return JSON.parse(registration.dynamicData); } catch { return {}; } })()
      : (registration.dynamicData || {});

    const recipientEmail = String(toEmail || registration.email || dynamicData?.email || '').trim();
    if (!recipientEmail || !recipientEmail.includes('@')) {
      console.log(`[ReceiptEmail] No email address provided for Form #${registration.formNumber}. PDFs generated & saved locally.`);
      return { success: false, reason: 'No valid recipient email address', idCardResult, receiptResult };
    }

    // 3. Fetch Resend Config
    let apiKeySetting = null;
    let fromSetting = null;
    try {
      apiKeySetting = await Setting.findByPk('RESEND_API_KEY');
      fromSetting = await Setting.findByPk('RESEND_FROM');
    } catch (dbErr) {
      console.warn('[ReceiptEmail] Using fallback Resend config:', dbErr.message);
    }

    const apiKey = apiKeySetting?.value || process.env.RESEND_API_KEY || RESEND_API_KEY_FALLBACK;
    const from = fromSetting?.value || process.env.RESEND_FROM || RESEND_FROM_FALLBACK;

    // 4. Read PDF Buffers for Direct Attachments
    const idCardBuffer = fs.readFileSync(idCardResult.path);
    const receiptBuffer = fs.readFileSync(receiptResult.path);

    const formIdTag = registration.formNumber ?? registration.id;
    const attachments = [
      {
        filename: `Saibhajan_ID_Card_${formIdTag}.pdf`,
        content: idCardBuffer.toString('base64')
      },
      {
        filename: `Saibhajan_Receipt_${formIdTag}.pdf`,
        content: receiptBuffer.toString('base64')
      }
    ];

    const participantName = registration.marathiName && registration.marathiName !== registration.fullName
      ? `${registration.fullName} (${registration.marathiName})`
      : (registration.fullName || registration.marathiName || 'साईभक्त');

    const amountPaid = payment?.amount !== undefined ? payment.amount : 1700;
    const paymentMode = payment?.paymentMode || 'Online (Razorpay)';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #fed7aa; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #78350f, #9a3412); color: #ffffff; padding: 24px 20px; text-align: center;">
          <div style="background-color: #ffffff; display: inline-block; padding: 6px 14px; border-radius: 10px; margin-bottom: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <img src="https://shrisaibhajansanskrutikmandal.com/logo.png" alt="Shri Sai Bhajan Mandal" style="max-height: 52px; display: block; margin: 0 auto;" />
          </div>
          <h1 style="margin: 0 0 4px 0; font-size: 21px; font-weight: bold; letter-spacing: 0.5px;">॥ श्री साईभजन सांस्कृतिक मंडळ ॥</h1>
          <p style="margin: 0; font-size: 13px; opacity: 0.95;">भांडुप (प.), मुंबई - ४०००७८ • वर्ष २८ वे</p>
        </div>
        
        <div style="padding: 24px 20px;">
          <h2 style="color: #9a3412; font-size: 18px; margin-top: 0; margin-bottom: 12px;">ओम साईराम, ${participantName}</h2>
          <p style="color: #334155; font-size: 14px; line-height: 1.6; margin-top: 0;">
            आपली <strong>भांडुप ते शिर्डी भव्य पालखी पदयात्रा २०२६</strong> साठीची अधिकृत नोंदणी व शुल्क यशस्वीरित्या पूर्ण झाले आहे.
          </p>

          <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr>
                <td style="padding: 6px 0; color: #78350f; font-weight: bold; width: 45%;">पदयात्री क्र. (Form No.):</td>
                <td style="padding: 6px 0; color: #b91c1c; font-weight: bold; font-size: 18px;">#${formIdTag}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #78350f;">नाव (Devotee Name):</td>
                <td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${participantName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #78350f;">प्रवेश शुल्क (Fee Paid):</td>
                <td style="padding: 6px 0; color: #15803d; font-weight: bold;">₹${amountPaid} (${paymentMode})</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #78350f;">पदयात्रा प्रस्थान:</td>
                <td style="padding: 6px 0; color: #0f172a;">बुधवार दि. २३ डिसेंबर २०२६, सकाळी ठिक ७.०० वाजता</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #78350f;">महापूजा व भंडारा:</td>
                <td style="padding: 6px 0; color: #0f172a;">शनिवार दि. ९ जानेवारी २०२७</td>
              </tr>
            </table>
          </div>

          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px 16px; margin-top: 18px;">
            <p style="color: #15803d; font-size: 13px; line-height: 1.6; margin: 0; font-weight: 500;">
              📎 या ईमेल सोबत आपले <strong>अधिकृत पदयात्री ओळखपत्र (ID Card PDF)</strong> आणि <strong>प्रवेश पत्रिका / पावती (Receipt PDF)</strong> थेट जोडलेले आहेत. खाली दिलेल्या अटॅचमेंट्समधून दोन्ही PDF लगेच डाऊनलोड करू शकता.
            </p>
          </div>
        </div>

        <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 20px; text-align: center; font-size: 12px; color: #64748b;">
          श्री साईभजन सांस्कृतिक मंडळ (रजि.) • २६, आदर्श सहकार सोसायटी, भांडुप (प.), मुंबई - ४०० ०७८<br/>
          अधिकृत संपर्क: info@shreesaibhajan.org
        </div>
      </div>
    `;

    const payload = {
      from,
      to: [recipientEmail],
      subject: `श्री साईभजन सांस्कृतिक मंडळ - पदयात्रा २०२६ अधिकृत पावती व ओळखपत्र (Form #${formIdTag})`,
      html,
      attachments
    };

    const res = await axios.post('https://api.resend.com/emails', payload, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[ReceiptEmail] Email successfully dispatched to ${recipientEmail} for Form #${formIdTag}. Resend ID: ${res.data.id}`);
    return { success: true, email: recipientEmail, resendId: res.data.id, idCardPath: idCardResult.path, receiptPath: receiptResult.path };
  } catch (err) {
    console.error(`[ReceiptEmail] Failed to send email for Form #${registration?.formNumber}:`, err.response?.data || err.message);
    return { success: false, error: err.message };
  }
}

export default {
  generateDevoteeIDCard,
  generateSinglePageIDCard,
  generateReceiptPDF,
  sendDevoteeReceiptAndIDCardEmail
};
