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

      const doc = new PDFDocument({ size: 'A4', margin: 0 });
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
        const defaultTemplate = path.join(process.cwd(), 'uploads', 'templates', 'id_card_template_2025.jpg');
        if (fs.existsSync(defaultTemplate)) bgPath = defaultTemplate;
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
        photo: { x: 28.2, y: 45.6, width: 43.6, height: 33.8, enabled: true },
        kramank: { x: 48.0, y: 40.2, fontSize: 24, color: '#b91c1c', enabled: true },
        name: { x: 6.0, y: 80.8, width: 88.0, fontSize: 20, enabled: true },
        bloodGroup: { x: 8.0, y: 87.0, fontSize: 13, color: '#dc2626', enabled: true },
        mobileNumber: { x: 35.0, y: 87.0, fontSize: 13, color: '#1e293b', enabled: true },
        emergencyContact: { x: 8.0, y: 90.8, fontSize: 11, color: '#475569', enabled: true },
        qrCode: { x: 77.5, y: 85.0, width: 14.5, height: 11.2, enabled: true }
      };

      const cardWidth = 595.28;
      const cardHeight = 841.89;

      for (let i = 0; i < registrations.length; i++) {
        const registration = registrations[i];
        
        if (i > 0) {
          doc.addPage();
        }

        // 1. Draw Template Background
        if (bgPath) {
          doc.image(bgPath, 0, 0, { width: cardWidth, height: cardHeight });
        } else {
          doc.fillColor('black');
          doc.rect(50, 50, 500, 250).stroke();
        }

        // 2. Draw Devotee Photo ("phptp")
        if (elements.photo && elements.photo.enabled !== false && registration.photoUrl) {
          try {
            const cleanPhotoPath = registration.photoUrl.startsWith('/') ? registration.photoUrl.slice(1) : registration.photoUrl;
            const fullPhotoPath = path.join(process.cwd(), cleanPhotoPath);
            if (fs.existsSync(fullPhotoPath)) {
              const px = (elements.photo.x / 100) * cardWidth;
              const py = (elements.photo.y / 100) * cardHeight;
              const pw = (elements.photo.width / 100) * cardWidth;
              const ph = (elements.photo.height / 100) * cardHeight;

              doc.save();
              // Clip rounded rect
              doc.roundedRect(px, py, pw, ph, 8).clip();
              doc.image(fullPhotoPath, px, py, {
                fit: [pw, ph],
                align: 'center',
                valign: 'center'
              });
              doc.restore();
            }
          } catch (pErr) {
            console.warn('Could not draw photo on PDF:', pErr);
          }
        }

        // 3. Draw Kramank ("Padyatri kramank")
        if (elements.kramank && elements.kramank.enabled !== false) {
          const kx = (elements.kramank.x / 100) * cardWidth;
          const ky = (elements.kramank.y / 100) * cardHeight;
          const rawNum = registration.formNumber === 0 ? 'ॐ' : (registration.formNumber || registration.id || 'N/A');
          
          doc.save();
          if (hasPoppins) {
            doc.font('Poppins-SemiBold');
          } else if (hasDevanagari) {
            doc.font('Devanagari-Bold');
          } else {
            doc.font('Helvetica-Bold');
          }
          doc.fontSize(elements.kramank.fontSize || 22)
             .fillColor(elements.kramank.color || '#b91c1c')
             .text(String(rawNum), kx, ky, { lineBreak: false });
          doc.restore();
        }

        // 4. Draw Name ("name & other details")
        if (elements.name && elements.name.enabled !== false) {
          const nx = (elements.name.x / 100) * cardWidth;
          const ny = (elements.name.y / 100) * cardHeight;
          const nw = (elements.name.width / 100) * cardWidth;
          const nameText = registration.marathiName || registration.fullName || '';

          doc.save();
          if (hasDevanagari) {
            doc.font('Devanagari-Bold');
          } else {
            doc.font('Helvetica-Bold');
          }
          doc.fontSize(elements.name.fontSize || 20)
             .fillColor(elements.name.color || '#0f172a')
             .text(nameText, nx, ny, { width: nw, align: elements.name.textAlign || 'center' });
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
          doc.fontSize(elements.bloodGroup.fontSize || 12)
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
          doc.fontSize(elements.mobileNumber.fontSize || 12)
             .fillColor(elements.mobileNumber.color || '#1e293b')
             .text(`मो.: ${registration.mobileNumber}`, mx, my, { lineBreak: false });
          doc.restore();
        }

        // 7. Draw QR Code
        if (elements.qrCode && elements.qrCode.enabled !== false) {
          try {
            const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
              formNumber: registration.formNumber,
              name: registration.fullName,
              mobile: registration.mobileNumber,
              bloodGroup: registration.bloodGroup,
              year: registration.year || 2026
            }));

            const qx = (elements.qrCode.x / 100) * cardWidth;
            const qy = (elements.qrCode.y / 100) * cardHeight;
            const qw = (elements.qrCode.width / 100) * cardWidth;

            // White rounded box behind QR
            doc.save();
            doc.roundedRect(qx, qy, qw, qw, 4).fill('#ffffff');
            doc.image(qrDataUrl, qx + 2, qy + 2, { width: qw - 4 });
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
