import PDFDocument from 'pdfkit';
import path from 'path';
import fs from 'fs';

export async function generateRegistrationFormPDF(registration, formFields) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const filename = `Registration_Form_${registration.formNumber}.pdf`;
      const uploadPath = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
      
      const pdfPath = path.join(uploadPath, filename);
      const writeStream = fs.createWriteStream(pdfPath);
      
      doc.pipe(writeStream);
      
      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('Shri Sai Bhajan Sanskrutik Mandal', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).font('Helvetica').text(`Registration Form #${registration.formNumber}`, { align: 'center' });
      doc.moveDown(2);
      
      // Basic Info
      doc.fontSize(12).font('Helvetica-Bold').text('Core Details', { underline: true });
      doc.moveDown(0.5);
      
      const coreFields = [
        { label: 'Full Name', value: registration.fullName },
        { label: 'Mobile Number', value: registration.mobileNumber },
        { label: 'Status', value: registration.status },
        { label: 'Payment Status', value: registration.paymentStatus },
      ];
      
      coreFields.forEach(f => {
        doc.font('Helvetica-Bold').text(`${f.label}: `, { continued: true }).font('Helvetica').text(f.value || 'N/A');
        doc.moveDown(0.3);
      });
      
      doc.moveDown(1);
      
      // Dynamic Data
      doc.fontSize(12).font('Helvetica-Bold').text('Additional Details', { underline: true });
      doc.moveDown(0.5);
      
      const dynamicData = typeof registration.dynamicData === 'string' ? JSON.parse(registration.dynamicData || '{}') : (registration.dynamicData || {});
      
      formFields.forEach(field => {
        if (!field.isCore && field.type !== 'file') {
          const val = dynamicData[field.name];
          doc.font('Helvetica-Bold').text(`${field.label}: `, { continued: true }).font('Helvetica').text(val || 'N/A');
          doc.moveDown(0.3);
        }
      });
      
      doc.end();
      
      writeStream.on('finish', () => resolve(`/uploads/${filename}`));
      writeStream.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
}
