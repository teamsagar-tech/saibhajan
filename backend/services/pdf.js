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

      // Fetch background Setting
      const bgSetting = await Setting.findByPk('ID_CARD_BACKGROUND_URL');
      let bgPath = null;
      if (bgSetting && bgSetting.value) {
        try {
          const possibleBgPath = path.join(process.cwd(), bgSetting.value);
          if (fs.existsSync(possibleBgPath)) {
            bgPath = possibleBgPath;
          }
        } catch (e) {
          console.error('Could not load background image:', e);
        }
      }

      for (let i = 0; i < registrations.length; i++) {
        const registration = registrations[i];
        
        if (i > 0) {
          doc.addPage();
        }

        if (bgPath) {
          doc.image(bgPath, 0, 0, { width: 595.28, height: 841.89 });
        } else {
          doc.fillColor('black');
          doc.rect(50, 50, 500, 250).stroke();
        }

        const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
          formNumber: registration.formNumber,
          name: registration.fullName,
          bloodGroup: registration.bloodGroup
        }));

        doc.fillColor('black');
        doc.fontSize(20).text('SAIBHAJAN PADYATRA ID CARD', 0, 70, { align: 'center' });
        
        doc.fontSize(14).text(`Form No: ${registration.formNumber}`, 70, 120);
        doc.text(`Name (English): ${registration.fullName}`, 70, 140);
        doc.text(`Name (Marathi): ${registration.marathiName || 'N/A'}`, 70, 160);
        doc.text(`DOB: ${registration.dateOfBirth}`, 70, 180);
        doc.text(`Blood Group: ${registration.bloodGroup}`, 70, 200);
        doc.text(`Mobile: ${registration.mobileNumber}`, 70, 220);
        doc.text(`Year: ${registration.year}`, 70, 240);
        
        doc.image(qrDataUrl, 400, 120, { width: 100 });
      }

      doc.end();

      writeStream.on('finish', () => resolve(`/uploads/${filename}`));
      writeStream.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
};
