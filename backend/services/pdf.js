import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import Setting from '../models/Setting.js';

export const generateIDCardAndReceipt = async (registration, payment) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 0 });
      const filename = `ID_Receipt_${registration.formNumber}.pdf`;
      const pdfPath = path.join(process.cwd(), 'uploads', filename);

      const writeStream = fs.createWriteStream(pdfPath);
      doc.pipe(writeStream);

      // Fetch background Setting
      const bgSetting = await Setting.findByPk('ID_CARD_BACKGROUND_URL');
      if (bgSetting && bgSetting.value) {
        try {
          const bgPath = path.join(process.cwd(), bgSetting.value);
          if (fs.existsSync(bgPath)) {
            doc.image(bgPath, 0, 0, { width: 595.28, height: 841.89 }); // A4 size in points
          }
        } catch (e) {
          console.error('Could not load background image:', e);
        }
      }

      // Generate QR Code with all participant information
      const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
        Name: registration.fullName,
        FormNo: registration.formNumber,
        Mobile: registration.mobileNumber,
        Address: registration.address,
        Guardian: registration.guardianName,
        Contact: registration.guardianMobileNumber,
        Emergency: registration.emergencyContact || registration.guardianMobileNumber
      }));

      // ID Card Section (Top half)
      doc.fillColor('black');
      if (!bgSetting || !bgSetting.value) {
        doc.rect(50, 50, 500, 250).stroke();
      }
      doc.fontSize(20).text('SAIBHAJAN PADYATRA 2026', 0, 70, { align: 'center' });

      // If we had a Marathi font, we would load it here. For now, PDFKit default font does not support complex Devanagari well, 
      // but we will output it (it might require font registration later).
      // doc.font('path/to/mangal.ttf'); // Needed for real Marathi support

      doc.fontSize(14).text(`Form No: ${registration.formNumber}`, 70, 120);
      doc.text(`Name (English): ${registration.fullName}`, 70, 140);
      doc.text(`Name (Marathi): ${registration.marathiName || 'N/A'}`, 70, 160);
      // We removed age from model, use DOB instead
      doc.text(`DOB: ${registration.dateOfBirth}`, 70, 180);
      doc.text(`Blood Group: ${registration.bloodGroup}`, 70, 200);
      doc.text(`Mobile: ${registration.mobileNumber}`, 70, 220);

      doc.image(qrDataUrl, 400, 120, { width: 100 });

      // Receipt Section (Bottom half)
      if (!bgSetting || !bgSetting.value) {
        doc.rect(50, 450, 500, 250).stroke();
      }
      doc.fontSize(20).text('PAYMENT RECEIPT', 0, 470, { align: 'center' });
      doc.fontSize(14).text(`Transaction ID: ${payment.razorpayPaymentId || payment.status}`, 70, 520);
      doc.text(`Amount Paid: Rs. ${payment.amount}`, 70, 540);
      doc.text(`Status: ${payment.status.toUpperCase()}`, 70, 560);
      doc.text(`Date: ${new Date().toLocaleString()}`, 70, 580);

      doc.end();

      writeStream.on('finish', () => resolve(`/uploads/${filename}`));
      writeStream.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
};

export const generateBatchIDCards = async (registrations) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!registrations || registrations.length === 0) {
        return reject(new Error("No registrations provided"));
      }

      const doc = new PDFDocument({ autoFirstPage: false, margin: 0 });
      const filename = `Batch_ID_Cards_${Date.now()}.pdf`;
      const pdfPath = path.join(process.cwd(), 'uploads', filename);

      const writeStream = fs.createWriteStream(pdfPath);
      doc.pipe(writeStream);

      // Register Devanagari & Poppins fonts
      const fontBoldPath = path.join(process.cwd(), 'assets', 'fonts', 'NotoSansDevanagari-Bold.ttf');
      const fontRegularPath = path.join(process.cwd(), 'assets', 'fonts', 'NotoSansDevanagari-Regular.ttf');
      const fontPoppinsPath = path.join(process.cwd(), 'assets', 'fonts', 'Poppins-SemiBold.ttf');

      const hasDevanagari = fs.existsSync(fontBoldPath);
      if (hasDevanagari) {
        doc.registerFont('Devanagari-Bold', fontBoldPath);
        if (fs.existsSync(fontRegularPath)) doc.registerFont('Devanagari-Regular', fontRegularPath);
      }
      const hasPoppins = fs.existsSync(fontPoppinsPath);
      if (hasPoppins) {
        doc.registerFont('Poppins-SemiBold', fontPoppinsPath);
      }

      // Fetch background Setting
      const bgSetting = await Setting.findByPk('ID_CARD_BACKGROUND_URL');
      let bgPath = null;
      if (bgSetting && bgSetting.value) {
        try {
          const possibleBgPath = path.join(process.cwd(), bgSetting.value);
          if (fs.existsSync(possibleBgPath)) bgPath = possibleBgPath;
        } catch (e) {
          console.error('Could not load background image:', e);
        }
      }
      if (!bgPath) {
        const template2026 = path.join(process.cwd(), 'assets', 'templates', 'id_2026_front.jpg');
        const defaultTemplate = path.join(process.cwd(), 'uploads', 'templates', 'id_card_template_2025.jpg');
        if (fs.existsSync(template2026)) {
          bgPath = template2026;
        } else if (fs.existsSync(defaultTemplate)) {
          bgPath = defaultTemplate;
        }
      }

      // Fetch Studio layout configuration
      const studioSetting = await Setting.findByPk('ID_CARD_STUDIO_CONFIG');
      let config = null;
      if (studioSetting && studioSetting.value) {
        try {
          config = JSON.parse(studioSetting.value);
        } catch (e) {
          console.warn('Could not parse studio config, using defaults');
        }
      }

      const elements = config?.elements || {
        photo: { x: 30.19, y: 43.56, width: 39.62, height: 28.61, enabled: true },
        kramank: { x: 31.08, y: 35.6, width: 37.74, height: 6.7, fontSize: 30, textAlign: 'center', color: '#b91c1c', enabled: true },
        name: { x: 15.29, y: 74.77, width: 69.22, height: 7.35, fontSize: 22, textAlign: 'center', color: '#0f172a', enabled: true },
        bloodGroup: { x: 8.0, y: 87.0, fontSize: 13, color: '#dc2626', enabled: false },
        mobileNumber: { x: 35.0, y: 87.0, fontSize: 13, color: '#1e293b', enabled: false },
        emergencyContact: { x: 8.0, y: 90.8, fontSize: 11, color: '#475569', enabled: false },
        qrCode: { x: 42.7, y: 84.07, width: 16.68, height: 10.92, enabled: true }
      };

      // Use exact 1007 x 1538 card aspect ratio (245.5 x 374.4 pts) so template & overlays never stretch
      const cardWidth = 245.5;
      const cardHeight = 374.4;
      const fontScale = cardWidth / 420; // IDCardCanvas preview uses 420px width

      for (let i = 0; i < registrations.length; i++) {
        const registration = registrations[i];

        doc.addPage({ size: [cardWidth, cardHeight], margin: 0 });

        // 1. Draw Template Background
        if (bgPath) {
          doc.image(bgPath, 0, 0, { width: cardWidth, height: cardHeight });
        } else {
          doc.fillColor('black');
          doc.rect(20, 20, cardWidth - 40, cardHeight - 40).stroke();
        }

        // 2. Draw Devotee Photo ("phptp")
        if (elements.photo && elements.photo.enabled !== false) {
          try {
            let fullPhotoPath = null;
            if (registration.photoUrl) {
              const cleanPhotoPath = registration.photoUrl.startsWith('/') ? registration.photoUrl.slice(1) : registration.photoUrl;
              const candidate = path.join(process.cwd(), cleanPhotoPath);
              if (fs.existsSync(candidate)) fullPhotoPath = candidate;
            }
            if (!fullPhotoPath && registration.formNumber === 0) {
              const saiFallback = path.join(process.cwd(), 'assets', 'templates', 'saibaba_color_portrait.jpg');
              if (fs.existsSync(saiFallback)) fullPhotoPath = saiFallback;
            }
            if (fullPhotoPath) {
              const px = (elements.photo.x / 100) * cardWidth;
              const py = (elements.photo.y / 100) * cardHeight;
              const pw = (elements.photo.width / 100) * cardWidth;
              const ph = (elements.photo.height / 100) * cardHeight;

              doc.save();
              doc.roundedRect(px, py, pw, ph, 3).clip();
              doc.image(fullPhotoPath, px, py, {
                cover: [pw, ph],
                align: 'center',
                valign: 'center'
              });
              doc.restore();
            }
          } catch (pErr) {
            console.warn('Could not draw photo on PDF:', pErr);
          }
        }

        // 3. Draw Kramank ("Padyatri kramank") — optically centered inside box
        if (elements.kramank && elements.kramank.enabled !== false) {
          const kx = (elements.kramank.x / 100) * cardWidth;
          const ky = (elements.kramank.y / 100) * cardHeight;
          const kw = ((elements.kramank.width || 37.74) / 100) * cardWidth;
          const kh = ((elements.kramank.height || 6.7) / 100) * cardHeight;
          const rawNum = registration.formNumber === 0 ? 'ॐ' : String(registration.formNumber || registration.id || 'N/A');
          const kFontSize = Math.round(((elements.kramank.fontSize || 30) * fontScale) * 10) / 10;

          doc.save();
          if (registration.formNumber === 0 && hasDevanagari) {
            doc.font('Devanagari-Bold');
          } else if (hasPoppins) {
            doc.font('Poppins-SemiBold');
          } else if (hasDevanagari) {
            doc.font('Devanagari-Bold');
          } else {
            doc.font('Helvetica-Bold');
          }
          const isOm = registration.formNumber === 0;
          doc.fontSize(isOm ? 18 : rawNum.length > 3 ? Math.min(kFontSize, 18) : Math.max(kFontSize, 21));
          const kTextH = doc.heightOfString(rawNum, { width: kw, lineBreak: false });
          // Optical baseline offset so digits & ॐ sit dead-center vertically below "पदयात्री क्र." pill
          const centeredY = ky + (kh - kTextH) / 2 + (isOm ? 4.5 : 2.5);
          doc.fillColor(elements.kramank.color || '#b91c1c')
            .text(rawNum, kx, centeredY, {
              width: kw,
              align: elements.kramank.textAlign || 'center',
              lineBreak: false
            });
          doc.restore();
        }

        // 4. Draw Name ("name & other details") — optically centered inside white banner
        if (elements.name && elements.name.enabled !== false) {
          const nx = (elements.name.x / 100) * cardWidth;
          const ny = (elements.name.y / 100) * cardHeight;
          const nw = ((elements.name.width || 69.22) / 100) * cardWidth;
          const nh = ((elements.name.height || 7.35) / 100) * cardHeight;
          const nameText = String(registration.marathiName || registration.fullName || '').trim();
          const baseNameSize = nameText.length > 26 ? 11 : nameText.length > 20 ? 12.5 : 13.5;

          doc.save();
          if (hasPoppins) {
            doc.font('Poppins-SemiBold');
          } else if (hasDevanagari && !/[A-Za-z]/.test(nameText)) {
            doc.font('Devanagari-Bold');
          } else {
            doc.font('Helvetica-Bold');
          }
          doc.fontSize(baseNameSize);
          const nTextH = doc.heightOfString(nameText, { width: nw, lineBreak: false });
          const centeredY = ny + (nh - nTextH) / 2;
          doc.fillColor(elements.name.color || '#0f172a')
            .text(nameText, nx, centeredY, {
              width: nw,
              align: elements.name.textAlign || 'center',
              lineBreak: false
            });
          doc.restore();
        }

        // 5. Draw Blood Group
        if (elements.bloodGroup && elements.bloodGroup.enabled !== false && registration.bloodGroup) {
          const bx = (elements.bloodGroup.x / 100) * cardWidth;
          const by = (elements.bloodGroup.y / 100) * cardHeight;

          doc.save();
          if (hasDevanagari) {
            doc.font('Devanagari-Bold');
          } else {
            doc.font('Helvetica-Bold');
          }
          doc.fontSize(Math.round((elements.bloodGroup.fontSize || 12) * fontScale))
            .fillColor(elements.bloodGroup.color || '#dc2626')
            .text(`रक्तगट: ${registration.bloodGroup}`, bx, by, { lineBreak: false });
          doc.restore();
        }

        // 6. Draw Mobile Number
        if (elements.mobileNumber && elements.mobileNumber.enabled !== false && registration.mobileNumber) {
          const mx = (elements.mobileNumber.x / 100) * cardWidth;
          const my = (elements.mobileNumber.y / 100) * cardHeight;

          doc.save();
          if (hasPoppins) {
            doc.font('Poppins-SemiBold');
          } else {
            doc.font('Helvetica-Bold');
          }
          doc.fontSize(Math.round((elements.mobileNumber.fontSize || 12) * fontScale))
            .fillColor(elements.mobileNumber.color || '#1e293b')
            .text(`मो.: ${registration.mobileNumber}`, mx, my, { lineBreak: false });
          doc.restore();
        }

        // 7. Draw QR Code — centered cleanly inside bottom white square
        if (elements.qrCode && elements.qrCode.enabled !== false) {
          try {
            const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
              formNumber: registration.formNumber,
              name: registration.fullName,
              mobile: registration.mobileNumber,
              bloodGroup: registration.bloodGroup,
              year: registration.year || 2026
            }), { margin: 0, errorCorrectionLevel: 'M' });

            const qx = (elements.qrCode.x / 100) * cardWidth;
            const qy = (elements.qrCode.y / 100) * cardHeight;
            const qw = ((elements.qrCode.width || 16.68) / 100) * cardWidth;
            const qh = ((elements.qrCode.height || 10.92) / 100) * cardHeight;
            const qrSide = Math.min(qw, qh);
            const drawX = qx + (qw - qrSide) / 2;
            const drawY = qy + (qh - qrSide) / 2;

            doc.save();
            doc.image(qrDataUrl, drawX, drawY, { width: qrSide, height: qrSide });
            doc.restore();
          } catch (qrErr) {
            console.error('Error drawing QR code on batch PDF:', qrErr);
          }
        }
      }

      doc.end();

      writeStream.on('finish', () => resolve(`/uploads/${filename}`));
      writeStream.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
};
