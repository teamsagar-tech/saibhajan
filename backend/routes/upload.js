import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';

const ALLOWED_DOC_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

const REUPLOAD_MAX_AGE_MS = 48 * 60 * 60 * 1000; // Strict 48-hour validity window

const verifyReuploadToken = (rawToken) => {
  const token = String(rawToken || '').trim();
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.s !== 'reupload' || !decoded.rid) return null;
    // Enforce strict 48-hour cap from iat (covers already-issued tokens too)
    if (!decoded.iat || (Date.now() - decoded.iat * 1000) > REUPLOAD_MAX_AGE_MS) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

const resolveUploadFolder = (req) => {
  const rawFormNo = req.body.formNumber;
  const rawRegId = req.body.registrationId;
  const formStr = rawFormNo !== undefined && rawFormNo !== null ? String(rawFormNo).trim() : '';
  const hasValidFormNo = formStr !== '' && formStr !== 'null' && formStr !== 'undefined';
  if (hasValidFormNo) return formStr;
  const regStr = rawRegId !== undefined && rawRegId !== null ? String(rawRegId).trim() : '';
  if (regStr && regStr !== 'null' && regStr !== 'undefined') return `pending_${regStr}`;
  return null;
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const folderName = resolveUploadFolder(req);
    if (!folderName) {
      return cb(new Error('Form Number or Registration ID is required to upload documents'));
    }
    const uploadPath = path.join(process.cwd(), 'uploads', folderName);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const fieldname = file.fieldname;
    cb(null, `${fieldname}${ext}`); // e.g., Photo.jpg, Aadhaar.pdf
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit (supports compressed photos & PDFs)
});

router.post('/', (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      console.error('Multer Upload Error:', err);
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const msg = err.code === 'LIMIT_FILE_SIZE'
        ? 'फाइल खूप मोठी आहे (कमाल १५ MB). कृपया लहान फोटो अपलोड करा.'
        : (err.message || 'File upload failed');
      return res.status(status).json({ success: false, message: msg });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files were uploaded.' });
    }
    
    const uploadedDocs = {};
    const folderName = resolveUploadFolder(req);
    const formNumber = req.body.formNumber;
    const registrationId = req.body.registrationId;
    
    for (const file of req.files) {
      const fieldname = file.fieldname;
      const ext = path.extname(file.originalname) || '.jpg';
      const relPath = `/uploads/${folderName}/${file.filename}`;
      if (fieldname.toLowerCase().includes('photo')) {
        uploadedDocs['photoUrl'] = relPath;
      } else if (fieldname.toLowerCase().includes('aadhaar') || fieldname.toLowerCase().includes('proof') || fieldname === 'idProofUrl') {
        uploadedDocs['idProofUrl'] = relPath;
      } else {
        uploadedDocs[`${fieldname.toLowerCase()}Url`] = relPath;
      }
    }
    
    // Update the DB with the document URLs (prefer exact registrationId, else current event year + formNumber)
    const { default: Registration } = await import('../models/Registration.js');
    const { default: Setting } = await import('../models/Setting.js');
    let targetReg = null;
    if (registrationId) {
      await Registration.update(uploadedDocs, { where: { id: registrationId } });
      targetReg = await Registration.findByPk(registrationId);
    } else {
      const yearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const curYear = yearSetting ? parseInt(yearSetting.value, 10) : new Date().getFullYear();
      const [updatedCount] = await Registration.update(uploadedDocs, { where: { formNumber, year: curYear } });
      if (updatedCount === 0) {
        await Registration.update(uploadedDocs, { where: { formNumber } });
      }
      targetReg = await Registration.findOne({ where: { formNumber, year: curYear } }) || await Registration.findOne({ where: { formNumber } });
    }

    // If new photo was uploaded and payment is completed, refresh ID card PDFs asynchronously
    if (uploadedDocs.photoUrl && targetReg && targetReg.paymentStatus === 'Completed') {
      try {
        const { generateDevoteeIDCard } = await import('../services/receiptEmailService.js');
        generateDevoteeIDCard(targetReg, { singlePage: false }).catch(() => {});
        generateDevoteeIDCard(targetReg, { singlePage: true }).catch(() => {});
      } catch (pdfErr) {
        console.warn('[Upload] Background ID card refresh warning:', pdfErr.message);
      }
    }
    
    res.json({ success: true, documents: uploadedDocs });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ success: false, message: 'File upload failed', error: error.message });
  }
});

// Scoped Devotee Document Re-upload Info (Zero PII — only Name, Form #, and Requested Doc Type)
router.get('/reupload-info', async (req, res) => {
  try {
    const decoded = verifyReuploadToken(req.query.token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'ही लिंक अवैध आहे किंवा तिची मुदत संपली आहे. कृपया मंडळाशी संपर्क साधा. (This upload link is invalid or expired.)'
      });
    }

    const { default: Registration } = await import('../models/Registration.js');
    const reg = await Registration.findByPk(decoded.rid, {
      attributes: ['id', 'formNumber', 'fullName', 'marathiName', 'photoUrl', 'idProofUrl', 'dynamicData']
    });
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    const dyn = typeof reg.dynamicData === 'string'
      ? (() => { try { return JSON.parse(reg.dynamicData); } catch { return {}; } })()
      : (reg.dynamicData || {});

    return res.json({
      success: true,
      data: {
        formNumber: reg.formNumber,
        fullName: reg.fullName,
        marathiName: reg.marathiName,
        docType: decoded.d || 'aadhar',
        hasPhoto: Boolean(reg.photoUrl),
        hasIdProof: Boolean(reg.idProofUrl),
        docStatus: dyn?.docVerification?.status || null,
        reason: dyn?.docVerification?.reason || null
      }
    });
  } catch (err) {
    console.error('Reupload info error:', err);
    return res.status(500).json({ success: false, message: 'Server error validating link.' });
  }
});

// Scoped Devotee Document Re-upload Handler (Token-verified, only accepts requested document(s))
router.post('/reupload-document', (req, res, next) => {
  memoryUpload.any()(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const msg = err.code === 'LIMIT_FILE_SIZE'
        ? 'फाइल खूप मोठी आहे (कमाल १५ MB). कृपया लहान फोटो अपलोड करा.'
        : (err.message || 'File upload failed');
      return res.status(status).json({ success: false, message: msg });
    }
    next();
  });
}, async (req, res) => {
  try {
    const decoded = verifyReuploadToken(req.body?.token || req.query?.token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'ही लिंक अवैध आहे किंवा तिची मुदत संपली आहे. कृपया नवीन लिंकसाठी मंडळाशी संपर्क साधा.'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'कृपया अपलोड करण्यासाठी कागदपत्र निवडा (Please select a document to upload).'
      });
    }

    const { default: Registration } = await import('../models/Registration.js');
    const reg = await Registration.findByPk(decoded.rid);
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    const docType = decoded.d || 'aadhar';
    const allowAadhar = docType === 'aadhar' || docType === 'both';
    const allowPhoto = docType === 'photo' || docType === 'both';

    const formFolder = String(reg.formNumber ?? reg.id);
    const uploadDir = path.join(process.cwd(), 'uploads', formFolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const updates = {};
    for (const file of req.files) {
      const fn = String(file.fieldname || '').toLowerCase();
      let rawExt = path.extname(file.originalname || '').toLowerCase();
      if (!ALLOWED_DOC_EXTS.has(rawExt)) {
        rawExt = file.mimetype === 'application/pdf' ? '.pdf' : '.jpg';
      }

      if (allowAadhar && (fn === 'idproofurl' || fn.includes('aadhaar') || fn.includes('aadhar') || fn.includes('proof'))) {
        if (rawExt === '.pdf' && !file.mimetype?.includes('pdf')) rawExt = '.jpg';
        const outName = `idProofUrl${rawExt}`;
        fs.writeFileSync(path.join(uploadDir, outName), file.buffer);
        updates.idProofUrl = `/uploads/${formFolder}/${outName}`;
      } else if (allowPhoto && fn.includes('photo')) {
        const photoExt = rawExt === '.pdf' ? '.jpg' : rawExt;
        const outName = `photoUrl${photoExt}`;
        fs.writeFileSync(path.join(uploadDir, outName), file.buffer);
        updates.photoUrl = `/uploads/${formFolder}/${outName}`;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: docType === 'aadhar'
          ? 'कृपया फक्त आधार कार्ड अपलोड करा (Please upload your Aadhaar Card).'
          : (docType === 'photo'
            ? 'कृपया फक्त पासपोर्ट फोटो अपलोड करा (Please upload your Passport Photo).'
            : 'कृपया आधार कार्ड किंवा पासपोर्ट फोटो अपलोड करा.')
      });
    }

    const existingDyn = typeof reg.dynamicData === 'string'
      ? (() => { try { return JSON.parse(reg.dynamicData); } catch { return {}; } })()
      : (reg.dynamicData || {});

    reg.set(updates);
    reg.dynamicData = {
      ...existingDyn,
      docVerification: {
        ...(existingDyn.docVerification || {}),
        status: 'reuploaded',
        reuploadedAt: new Date().toISOString(),
        reuploadedFields: Object.keys(updates)
      }
    };
    reg.changed('dynamicData', true);
    await reg.save();

    // Auto-regenerate ID Card PDF if Passport Photo was updated on a completed registration
    let regeneratedIdCard = false;
    if (updates.photoUrl && reg.paymentStatus === 'Completed' && reg.formNumber > 0) {
      try {
        const { default: Payment } = await import('../models/Payment.js');
        const { generateDevoteeIDCard, sendDevoteeReceiptAndIDCardEmail } = await import('../services/receiptEmailService.js');
        const idCard = await generateDevoteeIDCard(reg);
        if (idCard?.relativeUrl) {
          reg.otherUrl = idCard.relativeUrl;
          await reg.save();
          regeneratedIdCard = true;
        }
        if (reg.email && reg.email.includes('@')) {
          const payment = await Payment.findOne({ where: { registrationId: reg.id, status: 'paid' }, order: [['id', 'DESC']] });
          sendDevoteeReceiptAndIDCardEmail({ registration: reg, payment }).catch((e) =>
            console.warn(`[Reupload] Email resend warning for Form #${reg.formNumber}:`, e.message)
          );
        }
        const { dispatchWhatsAppSingleIDCard } = await import('../services/notifications.js');
        dispatchWhatsAppSingleIDCard(reg, { force: true }).catch((e) =>
          console.warn(`[Reupload] WhatsApp single-page ID card warning for Form #${reg.formNumber}:`, e.message)
        );
      } catch (pdfErr) {
        console.warn(`[Reupload] ID Card regeneration warning for Form #${reg.formNumber}:`, pdfErr.message);
      }
    }

    return res.json({
      success: true,
      message: 'आपले कागदपत्र यशस्वीरित्या अपलोड झाले आहे! धन्यवाद, जय साईराम. (Your document has been uploaded successfully!)',
      updatedFields: Object.keys(updates),
      regeneratedIdCard
    });
  } catch (err) {
    console.error('Reupload document error:', err);
    return res.status(500).json({ success: false, message: 'कागदपत्र अपलोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.' });
  }
});

export default router;
