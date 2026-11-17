import express from 'express';
import Admin from '../models/Admin.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import Prebooking from '../models/Prebooking.js';
import Defaulter from '../models/Defaulter.js';
import Attendance from '../models/Attendance.js';
import Payment from '../models/Payment.js';
import FormField from '../models/FormField.js';
import OTP from '../models/OTP.js';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import whatsappService from '../services/whatsappService.js';
import { generateRegistrationFormPDF } from '../services/form_pdf.js';
import dailyReportService from '../services/dailyReportService.js';
import { getCurrentRegistrationFee } from '../services/feeService.js';
import { sendKitDeliveryConfirmation } from '../services/kitDeliveryService.js';
import { getClientIp } from '../utils/clientInfo.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, admin: { name: admin.name, email: admin.email, role: admin.role } });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Middleware to authenticate
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '') || req.query.token;
  if (!token) return res.status(401).json({ success: false, message: 'Access denied. Please login.' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.admin = verified;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// --- USER & CASHIER MANAGEMENT ---
router.get('/users', authenticate, async (req, res) => {
  try {
    if (req.admin.role === 'Cashier' || req.admin.role === 'AttendanceTaker') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const users = await Admin.findAll({
      attributes: ['id', 'name', 'marathiName', 'signatureUrl', 'email', 'mobileNumber', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: users });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ success: false, message: 'Server error fetching users' });
  }
});

router.post('/users', authenticate, async (req, res) => {
  try {
    if (req.admin.role === 'Cashier' || req.admin.role === 'AttendanceTaker') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { name, marathiName, signatureUrl, email, password, mobileNumber, role = 'Cashier' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Admin.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    const newUser = await Admin.create({
      name: name.trim(),
      marathiName: marathiName ? marathiName.trim() : null,
      signatureUrl: signatureUrl ? signatureUrl.trim() : null,
      email: normalizedEmail,
      password: password.trim(),
      mobileNumber: mobileNumber ? mobileNumber.trim() : null,
      role: role.trim()
    });

    res.json({
      success: true,
      message: `User ${newUser.name} created successfully with role ${newUser.role}`,
      user: {
        id: newUser.id,
        name: newUser.name,
        marathiName: newUser.marathiName,
        signatureUrl: newUser.signatureUrl,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ success: false, message: 'Server error creating user' });
  }
});

router.post('/users/:id/signature', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { signatureBase64, marathiName } = req.body;

    // Superadmin or self can update signature
    if (req.admin.role === 'Cashier' && Number(req.admin.id) !== Number(id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const user = await Admin.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (marathiName !== undefined) {
      user.marathiName = marathiName ? marathiName.trim() : null;
    }

    if (signatureBase64) {
      const matches = signatureBase64.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const ext = matches[1].includes('jpeg') ? 'jpg' : 'png';
        const buffer = Buffer.from(matches[2], 'base64');
        const sigDir = path.join(process.cwd(), 'uploads', 'signatures');
        if (!fs.existsSync(sigDir)) fs.mkdirSync(sigDir, { recursive: true });

        const fileName = `signature_${user.id}_${Date.now()}.${ext}`;
        const filePath = path.join(sigDir, fileName);
        fs.writeFileSync(filePath, buffer);

        user.signatureUrl = `/uploads/signatures/${fileName}`;
      } else if (signatureBase64.startsWith('/')) {
        user.signatureUrl = signatureBase64;
      }
    }

    await user.save();

    res.json({
      success: true,
      message: `Signature and Marathi name updated for ${user.name}`,
      user: {
        id: user.id,
        name: user.name,
        marathiName: user.marathiName,
        signatureUrl: user.signatureUrl
      }
    });
  } catch (err) {
    console.error('Error updating user signature:', err);
    res.status(500).json({ success: false, message: 'Server error updating signature' });
  }
});

router.delete('/users/:id', authenticate, async (req, res) => {
  try {
    if (req.admin.role === 'Cashier' || req.admin.role === 'AttendanceTaker') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { id } = req.params;
    if (Number(id) === Number(req.admin.id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    const user = await Admin.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.destroy();
    res.json({ success: true, message: `User ${user.name} removed successfully` });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
});

router.put('/users/:id/password', authenticate, async (req, res) => {
  try {
    if (req.admin.role === 'Cashier' || req.admin.role === 'AttendanceTaker') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { id } = req.params;
    const { password } = req.body;
    if (!password || password.trim().length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }

    const user = await Admin.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.password = password.trim();
    await user.save();

    res.json({ success: true, message: `Password for ${user.name} updated successfully` });
  } catch (err) {
    console.error('Error updating password:', err);
    res.status(500).json({ success: false, message: 'Server error updating password' });
  }
});

// --- AVAILABLE YEARS ---
router.get('/available-years', authenticate, async (req, res) => {
  try {
    // Get distinct years from registrations
    const regs = await Registration.findAll({ attributes: ['year'], group: ['year'] });
    const regYears = regs.map(r => r.year);

    // Get current event year from settings
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const defaultYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    // Combine and deduplicate
    const allYears = Array.from(new Set([...regYears, defaultYear]));

    // Filter out years before 2026 (system start year) and sort
    const validYears = allYears.filter(y => y >= 2026).sort((a, b) => b - a); // Descending order (newest first)

    res.json({ success: true, data: validYears, defaultYear });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Helper to safely parse year filter
const getFilterYear = async (rawYear) => {
  if (rawYear && rawYear !== 'undefined' && rawYear !== 'null') {
    const parsed = parseInt(rawYear, 10);
    if (!isNaN(parsed)) return parsed;
  }
  const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
  return currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
};

// --- DASHBOARD STATS ---
router.get('/stats', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const totalRegistrations = await Registration.count({ where: { year: filterYear } });
    const approvedRegistrations = await Registration.count({ where: { status: 'Approved', year: filterYear } });
    const pendingRegistrations = await Registration.count({ where: { status: 'Pending Approval', year: filterYear } });
    
    const successfulPayments = await Payment.findAll({ where: { status: 'paid', year: filterYear } });
    const totalRevenue = successfulPayments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      success: true,
      stats: { totalRegistrations, approvedRegistrations, pendingRegistrations, totalRevenue }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- REGISTRATIONS ---
router.get('/registrations', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const registrations = await Registration.findAll({ where: { year: filterYear }, order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: registrations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

import { generateBatchIDCards } from '../services/pdf.js';

router.post('/print-ids', authenticate, async (req, res) => {
  try {
    const { registrationIds } = req.body;
    if (!registrationIds || registrationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No registrations provided' });
    }

    const registrations = await Registration.findAll({
      where: { id: registrationIds, status: 'Approved' }
    });

    if (registrations.length === 0) {
      return res.status(404).json({ success: false, message: 'No valid approved registrations found' });
    }

    const pdfUrl = await generateBatchIDCards(registrations);
    res.json({ success: true, url: pdfUrl });
  } catch (err) {
    console.error('Batch Print Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- PAYMENTS / TRANSACTIONS ---
router.get('/payments', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const payments = await Payment.findAll({ where: { year: filterYear }, order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.put('/registrations/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    await Registration.update({ status }, { where: { id: req.params.id } });
    const registration = await Registration.findByPk(req.params.id);
    
    if (status === 'Approved' && registration.mobileNumber) {
      const appUrlSetting = await Setting.findByPk('APP_URL');
      const origin = req.get('origin') || (req.headers.referer ? new URL(req.headers.referer).origin : null);
      const baseUrl = appUrlSetting?.value || process.env.APP_URL || origin || 'https://shrisaibhajansanskrutikmandal.com';
      const cleanBaseUrl = baseUrl.replace(/\/$/, '');
      const paymentLink = `${cleanBaseUrl}/payment?id=${registration.id}`;

      whatsappService.sendPaymentLink(registration.mobileNumber, registration.fullName, paymentLink)
        .catch(err => console.error("Failed to send WhatsApp payment link:", err));
    }

    res.json({ success: true, data: registration });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Resend Payment Link via WhatsApp
router.post('/registrations/:id/resend-payment-link', authenticate, async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });
    if (registration.status !== 'Approved') {
      return res.status(400).json({ success: false, message: 'Registration must be approved before sending payment link' });
    }
    if (!registration.mobileNumber) {
      return res.status(400).json({ success: false, message: 'No mobile number associated with this registration' });
    }

    const appUrlSetting = await Setting.findByPk('APP_URL');
    const origin = req.get('origin') || (req.headers.referer ? new URL(req.headers.referer).origin : null);
    const baseUrl = appUrlSetting?.value || process.env.APP_URL || origin || 'https://shrisaibhajansanskrutikmandal.com';
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');
    const paymentLink = `${cleanBaseUrl}/payment?id=${registration.id}`;

    await whatsappService.sendPaymentLink(registration.mobileNumber, registration.fullName, paymentLink);
    res.json({ success: true, message: 'Payment link sent successfully via WhatsApp' });
  } catch (err) {
    console.error('Error resending payment link:', err);
    res.status(500).json({ success: false, message: 'Failed to send payment link' });
  }
});

import { generateIDCardAndReceipt } from '../services/pdf.js';

router.put('/registrations/:id/pay-cash', authenticate, async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });
    
    if (registration.paymentStatus === 'Completed') {
      return res.status(400).json({ success: false, message: 'Payment already completed' });
    }

    // Authenticate Cash Collector
    const adminUser = await Admin.findByPk(req.admin.id);
    if (!adminUser) return res.status(401).json({ success: false, message: 'Admin not found' });

    const confirmationPassword = req.body.password || req.body.confirmationPassword;
    if (confirmationPassword) {
      const isMatch = await adminUser.comparePassword(confirmationPassword);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid admin/cashier password' });
      }
    }

    const collectorId = adminUser.id;
    const collectorName = adminUser.name || 'Admin Collector';

    const feeInfo = await getCurrentRegistrationFee();
    const isFreeBook = registration.formNumber >= 1801 && registration.formNumber <= 2100;
    const amount = isFreeBook ? 0 : feeInfo.amount;
    const paymentMode = isFreeBook ? 'Free Form (Book 1801-2100)' : 'Cash';

    // Create a Cash Payment Record with authenticated collector
    const payment = await Payment.create({
      registrationId: registration.id,
      amount,
      year: registration.year,
      paymentMode,
      collectorId,
      collectorName,
      status: 'paid'
    });

    // Update Registration Status
    await registration.update({ 
      status: 'Approved', 
      paymentStatus: 'Completed',
      cashCollectorId: collectorId,
      cashCollectorName: collectorName
    });

    // Generate ID Card
    await generateIDCardAndReceipt(registration, payment);

    // Send WhatsApp Receipt to Padyatri
    whatsappService.sendPaymentSuccess(registration.mobileNumber, registration.fullName, amount, payment.id)
      .catch(err => console.error("Failed to send WhatsApp cash receipt:", err));

    // Send Guardian Confirmation
    if (registration.guardianMobileNumber) {
      whatsappService.sendGuardianConfirmation(
        registration.guardianMobileNumber,
        registration.fullName,
        registration.formNumber
      ).catch(err => console.warn("Failed to send guardian WhatsApp cash receipt:", err));
    }

    res.json({ 
      success: true, 
      message: isFreeBook 
        ? `Approved as Free Form (Book 1801-2100) by ${collectorName}` 
        : `Marked as Paid via Cash by ${collectorName}`, 
      data: registration 
    });
  } catch (err) {
    console.error('Cash Payment Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

import sequelize from '../config/database.js';
import Counter from '../models/Counter.js';

router.post('/registrations/cash', authenticate, async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { mobileNumber, dynamicData, browserConfig, formNumber: customFormNumber, ...formData } = req.body;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    const clientIp = getClientIp(req);
    const userAgentHeader = req.headers['user-agent'] || '';
    const incomingBrowserConfig = browserConfig || dynamicData?.browserConfig || {};

    const fullBrowserConfig = {
      ...incomingBrowserConfig,
      clientIp: clientIp || incomingBrowserConfig.clientIp || '',
      ip: clientIp || incomingBrowserConfig.clientIp || '',
      serverUserAgent: userAgentHeader,
      acceptLanguage: req.headers['accept-language'] || '',
      cashierEntry: true,
      capturedAt: new Date().toISOString()
    };

    const adminUser = await Admin.findByPk(req.admin.id);
    const collectorId = adminUser ? adminUser.id : req.admin.id;
    const collectorName = adminUser ? adminUser.name : 'Admin Collector';

    // Determine formNumber (Custom specified e.g. Book 1801-2100 or from Counter)
    let assignedFormNumber;
    if (customFormNumber && !isNaN(customFormNumber)) {
      assignedFormNumber = parseInt(customFormNumber, 10);
    } else {
      let counter = await Counter.findByPk(currentYear, { transaction, lock: true });
      if (!counter) {
        counter = await Counter.create({ year: currentYear, seq: 1 }, { transaction });
      }
      assignedFormNumber = counter.seq;
      counter.seq += 1;
      await counter.save({ transaction });
    }

    const registration = await Registration.create({
      ...formData,
      mobileNumber: mobileNumber || null,
      formNumber: assignedFormNumber,
      year: currentYear,
      cashCollectorId: collectorId,
      cashCollectorName: collectorName,
      ipAddress: clientIp,
      userAgent: userAgentHeader || incomingBrowserConfig.userAgent || '',
      browserConfig: fullBrowserConfig,
      dynamicData: {
        ...(dynamicData || {}),
        medicalHistory: formData.medicalHistory || dynamicData?.medicalHistory || '',
        submissionIp: clientIp,
        browserConfig: fullBrowserConfig
      },
      status: 'Pending Approval',
      paymentStatus: 'Pending'
    }, { transaction });

    await transaction.commit();
    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    await transaction.rollback();
    console.error('Cash Registration Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Form PDF Route
router.get('/registrations/:id/pdf', authenticate, async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Not found' });
    const formFields = await FormField.findAll({ order: [['orderIndex', 'ASC']] });
    const pdfUrl = await generateRegistrationFormPDF(registration, formFields);
    res.json({ success: true, url: pdfUrl });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Double-OTP Edit Flow
router.post('/registrations/:id/request-edit', authenticate, async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    const admin = await Admin.findByPk(req.admin.id);
    if (!admin || !admin.mobileNumber) {
      return res.status(400).json({ success: false, message: 'Admin mobile number not configured.' });
    }

    const applicantOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const adminOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    // Upsert Applicant OTP
    const existingApplicantOtp = await OTP.findOne({ where: { mobileNumber: registration.mobileNumber } });
    if (existingApplicantOtp) {
      await existingApplicantOtp.update({ otp: applicantOtp, expiresAt });
    } else {
      await OTP.create({ mobileNumber: registration.mobileNumber, otp: applicantOtp, expiresAt });
    }

    // Upsert Admin OTP
    const existingAdminOtp = await OTP.findOne({ where: { mobileNumber: admin.mobileNumber } });
    if (existingAdminOtp) {
      await existingAdminOtp.update({ otp: adminOtp, expiresAt });
    } else {
      await OTP.create({ mobileNumber: admin.mobileNumber, otp: adminOtp, expiresAt });
    }

    // TODO: Actually send the SMS/WhatsApp via integration. For now, logging.
    console.log(`[DEV OTP] Applicant (${registration.mobileNumber}): ${applicantOtp}`);
    console.log(`[DEV OTP] Admin (${admin.mobileNumber}): ${adminOtp}`);

    res.json({ 
      success: true, 
      message: 'OTPs sent to applicant and admin.',
      devOtps: { applicantOtp, adminOtp }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.put('/registrations/:id/edit', authenticate, async (req, res) => {
  try {
    const { applicantOtp, adminOtp, updatedFields } = req.body;
    
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });
    
    const admin = await Admin.findByPk(req.admin.id);

    // Verify Applicant OTP
    const appOtpRecord = await OTP.findOne({ where: { mobileNumber: registration.mobileNumber, otp: applicantOtp } });
    if (!appOtpRecord || appOtpRecord.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired Applicant OTP' });
    }

    // Verify Admin OTP
    const admOtpRecord = await OTP.findOne({ where: { mobileNumber: admin.mobileNumber, otp: adminOtp } });
    if (!admOtpRecord || admOtpRecord.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired Admin OTP' });
    }

    // Ensure we don't update critical non-editable fields if they shouldn't be edited
    // You can filter `updatedFields` here if necessary.
    
    await registration.update(updatedFields);

    res.json({ success: true, message: 'Registration updated successfully', data: registration });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- SETTINGS ---
router.get('/settings', authenticate, async (req, res) => {
  try {
    const settings = await Setting.findAll();
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/settings', authenticate, async (req, res) => {
  try {
    const { key, value } = req.body;
    await Setting.upsert({ key, value });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Admin Background Upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'uploads', 'system');
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `id_background_${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

router.post('/upload-background', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    
    const bgUrl = `/uploads/system/${req.file.filename}`;
    await Setting.upsert({ key: 'ID_CARD_BACKGROUND_URL', value: bgUrl });
    
    res.json({ success: true, url: bgUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Upload Failed' });
  }
});

// --- COUPONS ---
router.get('/coupons', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const coupons = await Coupon.findAll({ where: { year: filterYear } });
    res.json({ success: true, data: coupons });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/coupons', authenticate, async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.json({ success: true, data: coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.put('/coupons/:id', authenticate, async (req, res) => {
  try {
    await Coupon.update(req.body, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.delete('/coupons/:id', authenticate, async (req, res) => {
  try {
    await Coupon.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- PREBOOKINGS ---
router.get('/prebookings', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const prebookings = await Prebooking.findAll({ where: { year: filterYear } });
    res.json({ success: true, data: prebookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/prebookings', authenticate, async (req, res) => {
  try {
    const { aadharNumber, formNumber } = req.body;
    const year = new Date().getFullYear();
    const prebooking = await Prebooking.create({ aadharNumber, formNumber, year });
    res.json({ success: true, data: prebooking });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/prebookings/bulk', authenticate, async (req, res) => {
  try {
    const { records } = req.body;
    const year = new Date().getFullYear();
    
    // Add year to each record
    const recordsWithYear = records.map(r => ({
      aadharNumber: String(r.aadharNumber).trim(),
      formNumber: parseInt(r.formNumber, 10),
      year,
      isClaimed: false
    }));

    await Prebooking.bulkCreate(recordsWithYear, { ignoreDuplicates: true });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.delete('/prebookings/:id', authenticate, async (req, res) => {
  try {
    await Prebooking.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- FORM BUILDER (DYNAMIC FIELDS) ---
router.get('/form-fields', authenticate, async (req, res) => {
  try {
    const fields = await FormField.findAll({ order: [['order', 'ASC']] });
    res.json({ success: true, data: fields });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/form-fields', authenticate, async (req, res) => {
  try {
    const field = await FormField.create(req.body);
    res.json({ success: true, data: field });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.put('/form-fields/:id', authenticate, async (req, res) => {
  try {
    await FormField.update(req.body, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.delete('/form-fields/:id', authenticate, async (req, res) => {
  try {
    const field = await FormField.findByPk(req.params.id);
    if (!field) return res.status(404).json({ success: false, message: 'Not found' });
    if (field.isCore) return res.status(400).json({ success: false, message: 'Cannot delete core system fields' });
    
    await field.destroy();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.put('/form-fields/reorder/update', authenticate, async (req, res) => {
  try {
    const { fields } = req.body; // array of { id, order }
    for (const f of fields) {
      await FormField.update({ order: f.order }, { where: { id: f.id } });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- VOLUNTEER LINK ---
router.post('/volunteer-link', authenticate, async (req, res) => {
  try {
    // Create an empty "blocked" registration record for this volunteer link
    const placeholder = await Registration.create({
      fullName: 'Volunteer Reserved',
      address: 'Reserved',
      profession: 'Reserved',
      idNumber: `VOLUNTEER-${Date.now()}`,
      idProofType: 'None',
      mobileNumber: '0000000000',
      dateOfBirth: new Date(),
      bloodGroup: 'N/A',
      guardianName: 'Reserved',
      guardianRelationship: 'Reserved',
      guardianMobileNumber: '0000000000',
      photoUrl: '',
      idProofUrl: '',
      status: 'Pending Approval',
      isVolunteerForm: true
    });

    res.json({ success: true, volunteerId: placeholder.id, formNumber: placeholder.formNumber });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- DEFAULTER LIST (BLOCK AADHAAR NUMBERS) ---
router.get('/defaulters', authenticate, async (req, res) => {
  try {
    const defaulters = await Defaulter.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: defaulters });
  } catch (err) {
    console.error('Error fetching defaulters:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/defaulters', authenticate, async (req, res) => {
  try {
    const { aadharNumber, name, reason } = req.body;
    if (!aadharNumber || !/^[0-9]{12}$/.test(String(aadharNumber).trim())) {
      return res.status(400).json({ success: false, message: 'Aadhaar Card number must be exactly 12 digits.' });
    }

    const adminUser = await Admin.findByPk(req.admin.id);
    const addedBy = adminUser ? adminUser.name : 'Admin';

    const [defaulter, created] = await Defaulter.findOrCreate({
      where: { aadharNumber: String(aadharNumber).trim() },
      defaults: {
        aadharNumber: String(aadharNumber).trim(),
        name: name || null,
        reason: reason || 'Flagged for mischievous activity',
        addedBy
      }
    });

    if (!created) {
      return res.status(400).json({ success: false, message: 'This Aadhaar card number is already in the defaulter list.' });
    }

    res.json({ success: true, data: defaulter, message: 'Aadhaar number added to defaulter block list.' });
  } catch (err) {
    console.error('Error adding defaulter:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.delete('/defaulters/:id', authenticate, async (req, res) => {
  try {
    await Defaulter.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Aadhaar number unblocked successfully.' });
  } catch (err) {
    console.error('Error removing defaulter:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- ATTENDANCE TRACKING ---
router.get('/attendance', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);
    const day = req.query.day ? parseInt(req.query.day, 10) : 1;
    
    // Auto-detect current session if not specified: before 14:00 is Morning, 14:00+ is Evening
    const currentHour = new Date().getHours();
    const session = req.query.session || (currentHour < 14 ? 'Morning' : 'Evening');

    // Fetch all approved registrations for this year
    const registrations = await Registration.findAll({
      where: { year: filterYear, status: 'Approved' },
      attributes: ['id', 'formNumber', 'fullName', 'marathiName', 'mobileNumber', 'idNumber', 'bloodGroup', 'photoUrl', 'year'],
      order: [['formNumber', 'ASC']]
    });

    // Fetch all attendance marks for this day, session, and year
    const attendances = await Attendance.findAll({
      where: { year: filterYear, day, session }
    });

    const attendanceMap = {};
    attendances.forEach(a => {
      attendanceMap[a.registrationId] = a.status;
    });

    const totalDaysSetting = await Setting.findByPk('TOTAL_PADYATRA_DAYS');
    const totalDays = parseInt(totalDaysSetting?.value || '10', 10);

    const payload = {
      registrations,
      attendanceMap,
      day,
      session,
      totalDays,
      year: filterYear
    };

    res.json({
      success: true,
      ...payload,
      data: payload
    });
  } catch (err) {
    console.error('Error fetching attendance:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

const handleSaveAttendance = async (req, res) => {
  try {
    const { registrationId, day, session = 'Morning', status = 'Present', year } = req.body;
    const adminUser = await Admin.findByPk(req.admin.id);
    const markedBy = adminUser ? adminUser.name : 'Attendance Taker';
    const filterYear = year || (await getFilterYear());

    const [record, created] = await Attendance.findOrCreate({
      where: { 
        registrationId: parseInt(registrationId, 10), 
        year: filterYear, 
        day: parseInt(day, 10),
        session
      },
      defaults: {
        registrationId: parseInt(registrationId, 10),
        year: filterYear,
        day: parseInt(day, 10),
        session,
        status,
        markedBy
      }
    });

    if (!created) {
      await record.update({ status, markedBy });
    }

    res.json({ success: true, data: record });
  } catch (err) {
    console.error('Error marking attendance:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

router.post('/attendance', authenticate, handleSaveAttendance);
router.post('/attendance/mark', authenticate, handleSaveAttendance);

// Quick PIN-based authentication for Standalone Attendance Scanner Kiosk
router.post('/attendance/verify-pin', async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) {
      return res.status(400).json({ success: false, message: 'Please enter the scanner PIN' });
    }

    const pinSetting = await Setting.findByPk('ATTENDANCE_SCANNER_PIN');
    const validPin = pinSetting ? pinSetting.value.trim() : '1234';

    if (String(pin).trim() !== validPin) {
      return res.status(401).json({ success: false, message: 'Incorrect PIN. Please try again.' });
    }

    let attendanceAdmin = await Admin.findOne({ where: { role: 'AttendanceTaker' } });
    if (!attendanceAdmin) {
      attendanceAdmin = await Admin.findOne({ where: { email: 'attendance@saibhajan.com' } });
    }
    if (!attendanceAdmin) {
      attendanceAdmin = await Admin.create({
        name: 'Attendance Counter',
        email: 'attendance@saibhajan.com',
        password: 'password123',
        role: 'AttendanceTaker'
      });
    }

    const token = jwt.sign(
      { id: attendanceAdmin.id, role: 'AttendanceTaker' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: attendanceAdmin.id,
        name: attendanceAdmin.name,
        role: 'AttendanceTaker'
      },
      message: 'PIN verified successfully'
    });
  } catch (err) {
    console.error('Error verifying scanner PIN:', err);
    res.status(500).json({ success: false, message: 'Server error verifying PIN' });
  }
});

// Quick PIN-based authentication for Standalone Kit Delivery Scanner Kiosk
router.post(['/kit-delivery/verify-pin', '/kit/verify-pin'], async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) {
      return res.status(400).json({ success: false, message: 'Please enter the scanner PIN' });
    }

    const pinSetting = await Setting.findByPk('KIT_SCANNER_PIN');
    const fallbackSetting = await Setting.findByPk('ATTENDANCE_SCANNER_PIN');
    const validPin = pinSetting ? pinSetting.value.trim() : (fallbackSetting ? fallbackSetting.value.trim() : '1234');

    if (String(pin).trim() !== validPin) {
      return res.status(401).json({ success: false, message: 'Incorrect PIN. Please try again.' });
    }

    let kitAdmin = await Admin.findOne({ where: { role: 'KitDistributor' } });
    if (!kitAdmin) {
      kitAdmin = await Admin.findOne({ where: { email: 'kitdesk@saibhajan.com' } });
    }
    if (!kitAdmin) {
      kitAdmin = await Admin.create({
        name: 'Kit Distribution Desk',
        email: 'kitdesk@saibhajan.com',
        password: 'password123',
        role: 'KitDistributor'
      });
    }

    const token = jwt.sign(
      { id: kitAdmin.id, role: 'KitDistributor' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: kitAdmin.id,
        name: kitAdmin.name,
        role: 'KitDistributor'
      },
      message: 'PIN verified successfully'
    });
  } catch (err) {
    console.error('Error verifying kit scanner PIN:', err);
    res.status(500).json({ success: false, message: 'Server error verifying PIN' });
  }
});

// Quick QR / Barcode Scan Endpoint
router.post('/attendance/scan', authenticate, async (req, res) => {
  try {
    const { scanData, day = 1, session = 'Morning', year } = req.body;
    if (!scanData) {
      return res.status(400).json({ success: false, message: 'No scan data provided' });
    }

    const filterYear = year || (await getFilterYear());
    const adminUser = await Admin.findByPk(req.admin.id);
    const markedBy = adminUser ? adminUser.name : 'Attendance Taker';

    let targetFormNo = null;
    let targetId = null;
    let targetAadhaar = null;
    let targetMobile = null;

    const rawStr = String(scanData).trim();

    // 1. Try parsing JSON if ID card QR contains JSON string
    try {
      if (rawStr.startsWith('{') && rawStr.endsWith('}')) {
        const parsed = JSON.parse(rawStr);
        if (parsed.FormNo !== undefined) targetFormNo = parsed.FormNo;
        else if (parsed.formNumber !== undefined) targetFormNo = parsed.formNumber;
        else if (parsed.formNo !== undefined) targetFormNo = parsed.formNo;
        else if (parsed.form_no !== undefined) targetFormNo = parsed.form_no;

        if (parsed.id !== undefined) targetId = parsed.id;
        else if (parsed.ID !== undefined) targetId = parsed.ID;
        else if (parsed.registrationId !== undefined) targetId = parsed.registrationId;

        if (parsed.Aadhaar) targetAadhaar = parsed.Aadhaar;
        else if (parsed.idNumber) targetAadhaar = parsed.idNumber;

        if (parsed.Mobile) targetMobile = parsed.Mobile;
        else if (parsed.mobileNumber) targetMobile = parsed.mobileNumber;
      }
    } catch (e) { /* not json */ }

    // 2. If not parsed from JSON, check for plain numbers or URLs
    if (targetFormNo === null && targetId === null) {
      const urlMatch = rawStr.match(/registrations\/([0-9]+)/i);
      if (urlMatch) {
        targetId = parseInt(urlMatch[1], 10);
      } else {
        const cleaned = rawStr.replace(/^[#]/, '').trim();
        if (/^[0-9]{12}$/.test(cleaned)) {
          targetAadhaar = cleaned;
        } else if (/^[0-9]{10}$/.test(cleaned)) {
          targetMobile = cleaned;
        } else if (/^[0-9]+$/.test(cleaned)) {
          targetFormNo = parseInt(cleaned, 10);
        }
      }
    }

    // 3. Find registration
    let registration = null;
    if (targetFormNo !== null && targetFormNo !== undefined) {
      registration = await Registration.findOne({ where: { formNumber: targetFormNo, year: filterYear } });
    }
    if (!registration && targetId) {
      registration = await Registration.findOne({ where: { id: targetId, year: filterYear } });
    }
    if (!registration && targetAadhaar) {
      registration = await Registration.findOne({ where: { idNumber: targetAadhaar, year: filterYear } });
    }
    if (!registration && targetMobile) {
      registration = await Registration.findOne({ where: { mobileNumber: targetMobile, year: filterYear } });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: `Pilgrim not found for scanned data: "${rawStr.slice(0, 30)}"`
      });
    }

    if (registration.status !== 'Approved') {
      return res.status(400).json({
        success: false,
        registration,
        message: `Registration #${registration.formNumber} is ${registration.status} (Not Approved)`
      });
    }

    // Check if already marked present
    const existing = await Attendance.findOne({
      where: {
        registrationId: registration.id,
        year: filterYear,
        day: parseInt(day, 10),
        session
      }
    });

    if (existing && existing.status === 'Present') {
      return res.json({
        success: true,
        alreadyMarked: true,
        registration,
        message: `Already Marked: ${registration.fullName} (Form #${registration.formNumber}) • Day ${day} (${session})`
      });
    }

    // Mark Present
    await Attendance.upsert({
      registrationId: registration.id,
      year: filterYear,
      day: parseInt(day, 10),
      session,
      status: 'Present',
      markedBy
    });

    res.json({
      success: true,
      alreadyMarked: false,
      registration,
      message: `✓ Marked Present: ${registration.fullName} (Form #${registration.formNumber}) • Day ${day} (${session})`
    });
  } catch (err) {
    console.error('Error scanning attendance:', err);
    res.status(500).json({ success: false, message: 'Server error processing scan' });
  }
});

router.get('/attendance/matrix', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);
    const registrations = await Registration.findAll({
      where: { year: filterYear, status: 'Approved' },
      attributes: ['id', 'formNumber', 'fullName', 'mobileNumber', 'idNumber', 'bloodGroup'],
      order: [['formNumber', 'ASC']]
    });

    const attendances = await Attendance.findAll({ where: { year: filterYear } });
    const totalDaysSetting = await Setting.findByPk('TOTAL_PADYATRA_DAYS');
    const totalDays = parseInt(totalDaysSetting?.value || '10', 10);

    const attendanceMatrix = {};
    attendances.forEach(a => {
      if (!attendanceMatrix[a.registrationId]) attendanceMatrix[a.registrationId] = {};
      const sessKey = `${a.day}_${a.session || 'Morning'}`;
      attendanceMatrix[a.registrationId][sessKey] = a.status;
      if (a.status === 'Present' || !attendanceMatrix[a.registrationId][a.day]) {
        attendanceMatrix[a.registrationId][a.day] = a.status;
      }
    });

    const payload = { registrations, attendanceMatrix, totalDays, year: filterYear };
    res.json({ success: true, ...payload, data: payload });
  } catch (err) {
    console.error('Error fetching attendance matrix:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- DAILY MIDNIGHT REPORT TEST ---
router.post('/send-test-report', authenticate, async (req, res) => {
  try {
    const { targetEmail } = req.body;
    const emailToSend = targetEmail || (await Setting.findByPk('DAILY_REPORT_EMAILS'))?.value || 'admin@shrisaibhajansanskrutikmandal.com';
    const firstEmail = emailToSend.split(',')[0].trim();

    await dailyReportService.sendTestReport(firstEmail);
    res.json({ success: true, message: `Test report dispatched successfully via Resend to ${firstEmail}` });
  } catch (err) {
    console.error('Error sending test report:', err.response?.data || err.message);
    res.status(500).json({ 
      success: false, 
      message: err.response?.data?.message || err.message || 'Failed to dispatch test report via Resend' 
    });
  }
});

// --- KIT DELIVERY / DISTRIBUTION ENDPOINTS ---

// 1. Get Kit Distribution List and Summary Stats
router.get('/kit-distribution', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);
    const registrations = await Registration.findAll({
      where: { year: filterYear, status: 'Approved' },
      attributes: [
        'id', 'formNumber', 'fullName', 'marathiName', 'mobileNumber', 
        'email', 'idNumber', 'bloodGroup', 'kitDelivered', 'kitDeliveredAt', 
        'kitDeliveredBy', 'kitDeliveryChannel', 'profilePhotoUrl'
      ],
      order: [['formNumber', 'ASC']]
    });

    const totalDevotees = registrations.length;
    const deliveredCount = registrations.filter(r => r.kitDelivered).length;
    const pendingCount = totalDevotees - deliveredCount;

    res.json({
      success: true,
      data: registrations,
      stats: {
        totalDevotees,
        deliveredCount,
        pendingCount
      }
    });
  } catch (err) {
    console.error('Error fetching kit distribution:', err);
    res.status(500).json({ success: false, message: 'Server error fetching kit distribution' });
  }
});

// 2. Scan Kit Delivery via QR / Barcode / Form No / Aadhaar / Mobile
router.post('/kit-delivery/scan', authenticate, async (req, res) => {
  try {
    const { scanData, channel = 'WHATSAPP', year } = req.body;
    if (!scanData) {
      return res.status(400).json({ success: false, message: 'No scan data provided' });
    }

    const filterYear = year || (await getFilterYear());
    const adminUser = await Admin.findByPk(req.admin.id);
    const deliveredBy = adminUser ? adminUser.name : 'Kit Distribution Desk';

    let targetFormNo = null;
    let targetId = null;
    let targetAadhaar = null;
    let targetMobile = null;

    const rawStr = String(scanData).trim();

    // Try parsing JSON QR
    try {
      if (rawStr.startsWith('{') && rawStr.endsWith('}')) {
        const parsed = JSON.parse(rawStr);
        if (parsed.FormNo !== undefined) targetFormNo = parsed.FormNo;
        else if (parsed.formNumber !== undefined) targetFormNo = parsed.formNumber;
        else if (parsed.formNo !== undefined) targetFormNo = parsed.formNo;

        if (parsed.id !== undefined) targetId = parsed.id;
        else if (parsed.registrationId !== undefined) targetId = parsed.registrationId;

        if (parsed.Aadhaar) targetAadhaar = parsed.Aadhaar;
        else if (parsed.idNumber) targetAadhaar = parsed.idNumber;

        if (parsed.Mobile) targetMobile = parsed.Mobile;
        else if (parsed.mobileNumber) targetMobile = parsed.mobileNumber;
      }
    } catch (e) {}

    // Check URLs or plain numbers
    if (targetFormNo === null && targetId === null) {
      const urlMatch = rawStr.match(/registrations\/([0-9]+)/i);
      if (urlMatch) {
        targetId = parseInt(urlMatch[1], 10);
      } else {
        const cleaned = rawStr.replace(/^[#]/, '').trim();
        if (/^[0-9]{12}$/.test(cleaned)) {
          targetAadhaar = cleaned;
        } else if (/^[0-9]{10}$/.test(cleaned)) {
          targetMobile = cleaned;
        } else if (/^[0-9]+$/.test(cleaned)) {
          targetFormNo = parseInt(cleaned, 10);
        }
      }
    }

    // Find registration
    let registration = null;
    if (targetFormNo !== null && targetFormNo !== undefined) {
      registration = await Registration.findOne({ where: { formNumber: targetFormNo, year: filterYear } });
    }
    if (!registration && targetId) {
      registration = await Registration.findOne({ where: { id: targetId, year: filterYear } });
    }
    if (!registration && targetAadhaar) {
      registration = await Registration.findOne({ where: { idNumber: targetAadhaar, year: filterYear } });
    }
    if (!registration && targetMobile) {
      registration = await Registration.findOne({ where: { mobileNumber: targetMobile, year: filterYear } });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: `Pilgrim not found for scanned ID: "${rawStr.slice(0, 30)}"`
      });
    }

    if (registration.status !== 'Approved') {
      return res.status(400).json({
        success: false,
        registration,
        message: `Registration #${registration.formNumber} is ${registration.status} (Not Approved)`
      });
    }

    // Check if already delivered
    if (registration.kitDelivered) {
      const deliveredDateStr = registration.kitDeliveredAt 
        ? new Date(registration.kitDeliveredAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
        : 'Previously';

      return res.json({
        success: true,
        alreadyDelivered: true,
        registration,
        message: `Already Delivered: ${registration.fullName} (Form #${registration.formNumber}) on ${deliveredDateStr}`
      });
    }

    // Mark Kit Delivered
    const deliveryTimestamp = new Date();
    await registration.update({
      kitDelivered: true,
      kitDeliveredAt: deliveryTimestamp,
      kitDeliveredBy: deliveredBy,
      kitDeliveryChannel: channel
    });

    // Send confirmation in background
    sendKitDeliveryConfirmation(registration, channel, deliveredBy);

    res.json({
      success: true,
      alreadyDelivered: false,
      registration,
      message: `✓ Kit Delivered: ${registration.fullName} (Form #${registration.formNumber}) • Notification: ${channel}`
    });
  } catch (err) {
    console.error('Error scanning kit delivery:', err);
    res.status(500).json({ success: false, message: 'Server error processing kit delivery' });
  }
});

// 3. Manual 1-click Toggle
router.post('/kit-delivery/toggle/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { channel = 'WHATSAPP' } = req.body;
    const registration = await Registration.findByPk(id);

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const adminUser = await Admin.findByPk(req.admin.id);
    const deliveredBy = adminUser ? adminUser.name : 'Admin Desk';

    const newStatus = !registration.kitDelivered;
    await registration.update({
      kitDelivered: newStatus,
      kitDeliveredAt: newStatus ? new Date() : null,
      kitDeliveredBy: newStatus ? deliveredBy : null,
      kitDeliveryChannel: newStatus ? channel : null
    });

    if (newStatus) {
      sendKitDeliveryConfirmation(registration, channel, deliveredBy);
    }

    res.json({
      success: true,
      kitDelivered: newStatus,
      registration,
      message: newStatus ? `Kit marked as delivered for ${registration.fullName}` : `Kit delivery reverted for ${registration.fullName}`
    });
  } catch (err) {
    console.error('Error toggling kit delivery:', err);
    res.status(500).json({ success: false, message: 'Server error toggling kit delivery' });
  }
});

// 4. Export Kit Delivery Report CSV with Date & Time
router.get('/kit-delivery/export-csv', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);
    const registrations = await Registration.findAll({
      where: { year: filterYear, status: 'Approved' },
      order: [['formNumber', 'ASC']]
    });

    let csv = 'Form Number,Full Name,Marathi Name,Mobile Number,Email,Aadhaar Number,Blood Group,Kit Status,Delivery Date Time (IST),Delivered By,Notification Channel\n';

    registrations.forEach(r => {
      const formNo = r.formNumber || r.id;
      const name = `"${(r.fullName || '').replace(/"/g, '""')}"`;
      const marathiName = `"${(r.marathiName || '').replace(/"/g, '""')}"`;
      const mobile = r.mobileNumber || '';
      const email = r.email || '';
      const aadhaar = r.idNumber || '';
      const bloodGroup = r.bloodGroup || '';
      const status = r.kitDelivered ? 'DELIVERED' : 'PENDING';
      const deliveredTime = r.kitDeliveredAt 
        ? `"${new Date(r.kitDeliveredAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}"`
        : '""';
      const deliveredBy = `"${(r.kitDeliveredBy || '').replace(/"/g, '""')}"`;
      const channel = r.kitDeliveryChannel || '';

      csv += `${formNo},${name},${marathiName},${mobile},${email},${aadhaar},${bloodGroup},${status},${deliveredTime},${deliveredBy},${channel}\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=kit_delivery_report_${filterYear}.csv`);
    res.status(200).send(csv);
  } catch (err) {
    console.error('Error exporting kit delivery CSV:', err);
    res.status(500).json({ success: false, message: 'Server error generating kit delivery report' });
  }
});

export default router;
