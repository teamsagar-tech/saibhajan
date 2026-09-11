import express from 'express';
import Admin from '../models/Admin.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import Prebooking from '../models/Prebooking.js';
import Payment from '../models/Payment.js';
import FormField from '../models/FormField.js';
import OTP from '../models/OTP.js';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import whatsappService from '../services/whatsappService.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ success: true, token, admin: { name: admin.name, email: admin.email, role: admin.role } });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Middleware to authenticate
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: 'Access denied' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.admin = verified;
    next();
  } catch (err) {
    res.status(400).json({ success: false, message: 'Invalid token' });
  }
};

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

// --- DASHBOARD STATS ---
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const defaultYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
    const filterYear = year ? parseInt(year, 10) : defaultYear;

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
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const filterYear = year ? parseInt(year, 10) : (currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear());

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
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const filterYear = year ? parseInt(year, 10) : (currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear());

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
    
    if (status === 'Approved') {
      // Assuming frontend runs on port 5173 for local dev, or dynamic host
      const paymentLink = `http://localhost:5173/payment?id=${registration.id}`;
      whatsappService.sendPaymentLink(registration.mobileNumber, registration.fullName, paymentLink)
        .catch(err => console.error("Failed to send WhatsApp payment link:", err));
    }

    res.json({ success: true, data: registration });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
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

    const feeSetting = await Setting.findByPk('REGISTRATION_FEE');
    const amount = parseInt(feeSetting?.value || '1700', 10);

    // Create a Cash Payment Record
    const payment = await Payment.create({
      registrationId: registration.id,
      amount,
      year: registration.year,
      paymentMode: 'Cash',
      status: 'paid'
    });

    // Update Registration Status
    await registration.update({ status: 'Approved', paymentStatus: 'Completed' });

    // Generate ID Card
    await generateIDCardAndReceipt(registration, payment);

    // Send WhatsApp Receipt
    whatsappService.sendPaymentSuccess(registration.mobileNumber, registration.fullName, amount, payment.id)
      .catch(err => console.error("Failed to send WhatsApp cash receipt:", err));

    res.json({ success: true, message: 'Marked as Paid via Cash successfully', data: registration });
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
    const { mobileNumber, dynamicData, ...formData } = req.body;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    // Determine formNumber (No prebooking check for cash forms for simplicity, just counter)
    let counter = await Counter.findByPk(currentYear, { transaction, lock: true });
    if (!counter) {
      counter = await Counter.create({ year: currentYear, seq: 1 }, { transaction });
    }
    const assignedFormNumber = counter.seq;
    counter.seq += 1;
    await counter.save({ transaction });

    // Create Registration as Pending Approval (or Approved?). 
    // We'll set it to Pending Approval, and let the frontend call pay-cash immediately after files upload.
    const registration = await Registration.create({
      ...formData,
      mobileNumber: mobileNumber || null,
      formNumber: assignedFormNumber,
      year: currentYear,
      dynamicData: dynamicData || {},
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

    res.json({ success: true, message: 'OTPs sent to applicant and admin.' });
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
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const filterYear = year ? parseInt(year, 10) : (currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear());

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
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const filterYear = year ? parseInt(year, 10) : (currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear());

    const prebookings = await Prebooking.findAll({ where: { year: filterYear } });
    res.json({ success: true, data: prebookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/prebookings', authenticate, async (req, res) => {
  try {
    const { mobileNumber, formNumber } = req.body;
    const year = new Date().getFullYear();
    const prebooking = await Prebooking.create({ mobileNumber, formNumber, year });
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
      mobileNumber: String(r.mobileNumber).trim(),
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

export default router;
