import express from 'express';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';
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
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import whatsappService from '../services/whatsappService.js';
import { generateRegistrationFormPDF } from '../services/form_pdf.js';
import dailyReportService from '../services/dailyReportService.js';
import { getCurrentRegistrationFee } from '../services/feeService.js';
import { sendKitDeliveryConfirmation } from '../services/kitDeliveryService.js';
import { getClientIp } from '../utils/clientInfo.js';
import { allocateFormNumber, assignFormNumberOnPayment } from '../services/numberAllocator.js';
import { getUnpaidAutoCancelHours, getPaymentExpiryMeta, cancelSingleExpiredRegistration } from './payment.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';

const setAdminUploadsCookie = (req, res, token) => {
  if (!token) return;
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('saibhajan_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
    setAdminUploadsCookie(req, res, token);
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
    // Ensure admin browser has the HttpOnly uploads session cookie so /uploads/*.pdf & image links authenticate cleanly
    if (!(req.headers.cookie || '').includes('saibhajan_session=')) {
      setAdminUploadsCookie(req, res, token);
    }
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
    const pendingApprovalRegistrations = await Registration.count({ where: { status: 'Pending Approval', year: filterYear } });

    // Paid registrations count (Excluding Form 0 and Free book 1801-2100 so paid count matches actual revenue)
    const paidRegistrations = await Registration.count({
      where: {
        paymentStatus: { [Op.in]: ['Completed', 'Paid'] },
        formNumber: {
          [Op.and]: [
            { [Op.gt]: 0 },
            { [Op.notBetween]: [1801, 2100] }
          ]
        },
        year: filterYear
      }
    });

    // Free / Om registrations count (Form 0 Om + Free book 1801-2100 + paymentStatus Free)
    const freeRegistrations = await Registration.count({
      where: {
        [Op.or]: [
          { formNumber: 0 },
          { formNumber: { [Op.between]: [1801, 2100] } },
          { paymentStatus: 'Free' }
        ],
        year: filterYear
      }
    });

    // Pending payment registrations count (paymentStatus Pending or null, including Payment-First unassigned formNumber=NULL, excluding Form 0 and Free book)
    const pendingPaymentRegistrations = await Registration.count({
      where: {
        [Op.and]: [
          {
            [Op.or]: [
              { paymentStatus: 'Pending' },
              { paymentStatus: null }
            ]
          },
          {
            [Op.or]: [
              { formNumber: { [Op.is]: null } },
              {
                formNumber: {
                  [Op.and]: [
                    { [Op.ne]: 0 },
                    { [Op.notBetween]: [1801, 2100] }
                  ]
                }
              }
            ]
          }
        ],
        year: filterYear
      }
    });

    const successfulPayments = await Payment.findAll({ where: { status: 'paid', year: filterYear } });
    const totalRevenue = successfulPayments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      success: true,
      stats: {
        totalRegistrations,
        approvedRegistrations,
        pendingRegistrations: pendingPaymentRegistrations,
        paidRegistrations,
        freeRegistrations,
        pendingPaymentRegistrations,
        totalRevenue
      }
    });
  } catch (err) {
    console.error('Fetch stats error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- REGISTRATIONS ---
router.get('/registrations', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const registrations = await Registration.findAll({ where: { year: filterYear }, order: [['createdAt', 'DESC']] });

    // Ensure otherUrl dynamically points to the current official 2026 ID card PDF for paid registrations
    const mapped = registrations.map(r => {
      const plain = r.toJSON ? r.toJSON() : { ...r };
      if (plain.paymentStatus === 'Completed' && plain.formNumber) {
        plain.otherUrl = `/uploads/ID_Card_${plain.formNumber}.pdf`;
      }
      return plain;
    });

    res.json({ success: true, data: mapped });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

import { generateBatchIDCards } from '../services/pdf.js';

router.post('/print-ids', authenticate, async (req, res) => {
  try {
    const { registrationIds, markAsPrinted = false } = req.body;
    if (!registrationIds || registrationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No registrations provided' });
    }

    const registrations = await Registration.findAll({
      where: {
        id: registrationIds,
        status: 'Approved',
        photoUrl: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] },
        [Op.or]: [
          { paymentStatus: 'Completed' },
          { formNumber: 0 }
        ]
      },
      order: [['formNumber', 'ASC']]
    });

    if (registrations.length === 0) {
      return res.status(404).json({ success: false, message: 'No valid approved registrations found' });
    }

    const pdfUrl = await generateBatchIDCards(registrations);
    const shouldMarkPrinted = markAsPrinted === true || markAsPrinted === 'true';
    const printedAt = new Date();
    const printedBy = req.admin?.name || req.admin?.email || 'Admin';

    if (shouldMarkPrinted) {
      await Registration.update(
        {
          idCardPrinted: true,
          idCardPrintedAt: printedAt,
          idCardPrintedBy: printedBy
        },
        {
          where: { id: registrations.map((r) => r.id) }
        }
      );
    }

    res.json({
      success: true,
      url: pdfUrl,
      markedAsPrinted: shouldMarkPrinted,
      printedIds: shouldMarkPrinted ? registrations.map((r) => r.id) : [],
      printedAt: shouldMarkPrinted ? printedAt.toISOString() : null,
      printedBy: shouldMarkPrinted ? printedBy : null
    });
  } catch (err) {
    console.error('Batch Print Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// --- PAYMENTS / TRANSACTIONS ---
router.get('/payments', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const payments = await Payment.findAll({
      where: { year: filterYear },
      include: [
        {
          model: Registration,
          attributes: ['id', 'formNumber', 'fullName', 'marathiName', 'mobileNumber']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: payments });
  } catch (err) {
    console.error('Fetch payments error:', err);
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
    if (registration.paymentStatus !== 'Completed' && registration.formNumber !== 0) {
      const expiryHours = await getUnpaidAutoCancelHours();
      if (getPaymentExpiryMeta(registration, expiryHours).isExpired) {
        const outcome = await cancelSingleExpiredRegistration(registration);
        if (outcome.status !== 'reconciled') {
          return res.status(410).json({
            success: false,
            expired: true,
            message: `This unpaid registration exceeded ${expiryHours} hours and has been auto-cancelled. Devotee must submit a new registration.`
          });
        }
      }
    }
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

import { generateDevoteeIDCard, generateReceiptPDF } from '../services/receiptEmailService.js';

// Helper to regenerate official 2026 Devotee ID Card & Receipt PDFs
async function refreshDevoteePdfs(reg, oldFormNo = null) {
  if (!reg) return;
  const uploadsDir = path.join(process.cwd(), 'uploads');
  const newFormNo = reg.formNumber;

  // 1. If oldFormNo is provided and different, remove old PDFs
  if (oldFormNo && Number(oldFormNo) !== Number(newFormNo)) {
    const oldFiles = [
      path.join(uploadsDir, `ID_Card_${oldFormNo}.pdf`),
      path.join(uploadsDir, `ID_Card_Single_${oldFormNo}.pdf`),
      path.join(uploadsDir, `Receipt_${oldFormNo}.pdf`),
      path.join(uploadsDir, `ID_Receipt_${oldFormNo}.pdf`)
    ];
    for (const f of oldFiles) {
      try {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      } catch (e) {
        console.warn(`Could not remove old PDF ${f}:`, e.message);
      }
    }

    // Also move/copy document folder if it was /uploads/${oldFormNo}
    const oldDir = path.join(uploadsDir, String(oldFormNo));
    const newDir = path.join(uploadsDir, String(newFormNo));
    if (fs.existsSync(oldDir) && !fs.existsSync(newDir)) {
      try {
        fs.renameSync(oldDir, newDir);
        const updates = {};
        if (reg.photoUrl && reg.photoUrl.includes(`/uploads/${oldFormNo}/`)) {
          updates.photoUrl = reg.photoUrl.replace(`/uploads/${oldFormNo}/`, `/uploads/${newFormNo}/`);
          reg.photoUrl = updates.photoUrl;
        }
        if (reg.idProofUrl && reg.idProofUrl.includes(`/uploads/${oldFormNo}/`)) {
          updates.idProofUrl = reg.idProofUrl.replace(`/uploads/${oldFormNo}/`, `/uploads/${newFormNo}/`);
          reg.idProofUrl = updates.idProofUrl;
        }
        if (Object.keys(updates).length > 0) {
          await reg.update(updates);
        }
      } catch (mvErr) {
        console.warn(`Could not move folder ${oldDir} to ${newDir}:`, mvErr.message);
      }
    }
  }

  // 2. Generate new PDFs if payment is completed
  if (reg.paymentStatus === 'Completed') {
    try {
      const newIdCard = path.join(uploadsDir, `ID_Card_${newFormNo}.pdf`);
      const newIdSingle = path.join(uploadsDir, `ID_Card_Single_${newFormNo}.pdf`);
      const newReceipt = path.join(uploadsDir, `Receipt_${newFormNo}.pdf`);
      if (fs.existsSync(newIdCard)) {
        try { fs.unlinkSync(newIdCard); } catch { }
      }
      if (fs.existsSync(newIdSingle)) {
        try { fs.unlinkSync(newIdSingle); } catch { }
      }
      if (fs.existsSync(newReceipt)) {
        try { fs.unlinkSync(newReceipt); } catch { }
      }

      await generateDevoteeIDCard(reg, { singlePage: false });
      await generateDevoteeIDCard(reg, { singlePage: true });

      const payment = await Payment.findOne({
        where: { registrationId: reg.id, status: 'paid' },
        order: [['id', 'DESC']]
      });
      await generateReceiptPDF(reg, payment || { amount: 1700, paymentMode: 'Online' });

      // Persist the updated official 2026 ID card URL in registration.otherUrl
      const expectedOtherUrl = `/uploads/ID_Card_${newFormNo}.pdf`;
      if (reg.otherUrl !== expectedOtherUrl) {
        await reg.update({ otherUrl: expectedOtherUrl });
        reg.otherUrl = expectedOtherUrl;
      }

      console.log(`[PDF Refresh] Successfully regenerated ID Card & Receipt for Form #${newFormNo} (${reg.fullName})`);
    } catch (pdfErr) {
      console.error(`[PDF Refresh Error] Form #${newFormNo}:`, pdfErr);
    }
  }
}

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
    let regDyn = registration.dynamicData;
    if (typeof regDyn === 'string') {
      try { regDyn = JSON.parse(regDyn); } catch { regDyn = {}; }
    }
    const isPaidOverride = String(regDyn?.formType || '').toLowerCase() === 'paid';
    const isFreeBook = Boolean(
      !isPaidOverride &&
      registration.formNumber &&
      registration.formNumber >= 1801 &&
      registration.formNumber <= 2100
    );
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

    // Payment-First ID Allocation: assign formNumber & move pending uploads if not yet assigned
    await assignFormNumberOnPayment(registration.id);
    await registration.reload();

    // Generate Official 2026 ID Card & Receipt PDFs
    await refreshDevoteePdfs(registration);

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
      const existingWithForm = await Registration.findOne({
        where: { formNumber: assignedFormNumber, year: currentYear },
        transaction
      });
      if (existingWithForm) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `फॉर्म क्रमांक #${assignedFormNumber} आधीच नोंदणीकृत आहे (${existingWithForm.fullName}). कृपया दुसरा फॉर्म क्रमांक वापरा.`
        });
      }
    } else {
      assignedFormNumber = await allocateFormNumber({
        aadharNumber: dynamicData?.idNumber || formData.idNumber || '',
        currentYear,
        isSaiBaba: false,
        prebookedOnly: false,
        transaction
      });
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

// Lookup Form Number Details (Check who is registered/prebooked at this form number)
router.get('/registrations/lookup-form-number', authenticate, async (req, res) => {
  try {
    const { formNumber, year } = req.query;
    const cleanFormNo = parseInt(formNumber, 10);
    if (isNaN(cleanFormNo) || cleanFormNo < 0) {
      return res.status(400).json({ success: false, message: 'Invalid form number' });
    }
    const filterYear = year ? parseInt(year, 10) : 2026;

    const registration = await Registration.findOne({
      where: { formNumber: cleanFormNo, year: filterYear },
      attributes: ['id', 'formNumber', 'fullName', 'marathiName', 'mobileNumber', 'idNumber', 'bloodGroup', 'photoUrl', 'status', 'paymentStatus']
    });

    const prebooking = await Prebooking.findOne({
      where: { formNumber: cleanFormNo, year: filterYear },
      attributes: ['id', 'formNumber', 'devoteeName', 'aadharNumber', 'mobileNumber', 'isClaimed']
    });

    return res.json({
      success: true,
      formNumber: cleanFormNo,
      isRegistered: !!registration,
      registration: registration || null,
      prebooking: prebooking || null
    });
  } catch (err) {
    console.error('Error looking up form number:', err);
    res.status(500).json({ success: false, message: 'Server error while checking form number' });
  }
});

// Change / Shift / Swap Form Number
router.post('/registrations/change-form-number', authenticate, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { sourceFormNumber, targetFormNumber, year } = req.body;
    const sourceFormNo = parseInt(sourceFormNumber, 10);
    const targetFormNo = parseInt(targetFormNumber, 10);

    if (isNaN(sourceFormNo) || isNaN(targetFormNo) || sourceFormNo < 0 || targetFormNo < 0) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Valid positive form numbers are required.' });
    }

    if (sourceFormNo === targetFormNo) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Source and Target form numbers cannot be the same.' });
    }

    const filterYear = year ? parseInt(year, 10) : 2026;

    // 1. Fetch Source Registration
    const sourceReg = await Registration.findOne({
      where: { formNumber: sourceFormNo, year: filterYear },
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    if (!sourceReg) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: `फॉर्म क्र. #${sourceFormNo} ची नोंदणी सापडली नाही. (Form #${sourceFormNo} is not registered yet.)`
      });
    }

    // 2. Fetch Target Registration
    const targetReg = await Registration.findOne({
      where: { formNumber: targetFormNo, year: filterYear },
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    // Devotee A Prebooking
    const cleanSourceAadhaar = String(sourceReg.idNumber || '').replace(/\D/g, '').trim();
    const pbSource = await Prebooking.findOne({
      where: {
        [Op.or]: [
          { aadharNumber: cleanSourceAadhaar },
          { formNumber: sourceFormNo }
        ],
        year: filterYear
      },
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    if (!targetReg) {
      // ------------------------------------------------------------------------
      // SCENARIO A: SHIFT (Target is vacant / not registered)
      // ------------------------------------------------------------------------
      const pbTarget = await Prebooking.findOne({
        where: { formNumber: targetFormNo, year: filterYear },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      const TEMP_FORM_NO = -99999;

      if (pbTarget && pbSource && pbTarget.id !== pbSource.id) {
        // Swap prebooking numbers so target reservation is preserved at source
        await pbTarget.update({ formNumber: TEMP_FORM_NO }, { transaction: t });
        await pbSource.update({ formNumber: targetFormNo, isClaimed: true, claimedAt: pbSource.claimedAt || new Date() }, { transaction: t });
        await pbTarget.update({ formNumber: sourceFormNo }, { transaction: t });
      } else if (pbSource) {
        await pbSource.update({ formNumber: targetFormNo, isClaimed: true, claimedAt: pbSource.claimedAt || new Date() }, { transaction: t });
      } else if (pbTarget) {
        await pbTarget.update({
          aadharNumber: cleanSourceAadhaar || pbTarget.aadharNumber,
          devoteeName: sourceReg.fullName,
          mobileNumber: sourceReg.mobileNumber,
          isClaimed: true,
          claimedAt: new Date()
        }, { transaction: t });
      }

      // Update Registration
      await sourceReg.update({ formNumber: targetFormNo }, { transaction: t });

      await t.commit();

      // Regenerate Official 2026 ID Cards & Receipts and clean up old PDFs
      await refreshDevoteePdfs(sourceReg, sourceFormNo);

      return res.json({
        success: true,
        mode: 'SHIFT',
        message: `फॉर्म यशस्वीरित्या स्थलांतरित केला: ${sourceReg.fullName} (#${sourceFormNo} ➔ #${targetFormNo})`,
        data: {
          devotee: sourceReg.fullName,
          oldFormNumber: sourceFormNo,
          newFormNumber: targetFormNo
        }
      });
    } else {
      // ------------------------------------------------------------------------
      // SCENARIO B: SWAP (Target is already registered by targetReg)
      // ------------------------------------------------------------------------
      const cleanTargetAadhaar = String(targetReg.idNumber || '').replace(/\D/g, '').trim();
      const pbTarget = await Prebooking.findOne({
        where: {
          [Op.or]: [
            { aadharNumber: cleanTargetAadhaar },
            { formNumber: targetFormNo }
          ],
          year: filterYear
        },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      const TEMP_FORM_NO = -99999;

      // Swap Registrations using temporary form number to prevent any constraint conflict
      await sourceReg.update({ formNumber: TEMP_FORM_NO }, { transaction: t });
      await targetReg.update({ formNumber: sourceFormNo }, { transaction: t });
      await sourceReg.update({ formNumber: targetFormNo }, { transaction: t });

      // Swap Prebookings if they exist
      if (pbSource && pbTarget && pbSource.id !== pbTarget.id) {
        await pbSource.update({ formNumber: TEMP_FORM_NO }, { transaction: t });
        await pbTarget.update({ formNumber: sourceFormNo }, { transaction: t });
        await pbSource.update({ formNumber: targetFormNo }, { transaction: t });
      } else if (pbSource) {
        await pbSource.update({ formNumber: targetFormNo }, { transaction: t });
      } else if (pbTarget) {
        await pbTarget.update({ formNumber: sourceFormNo }, { transaction: t });
      }

      await t.commit();

      // Regenerate Official 2026 ID Cards & Receipts for both devotees
      await refreshDevoteePdfs(sourceReg, sourceFormNo);
      await refreshDevoteePdfs(targetReg, targetFormNo);

      return res.json({
        success: true,
        mode: 'SWAP',
        message: `फॉर्म क्रमांक अदलाबदल (Swap) यशस्वी: ${sourceReg.fullName} (#${sourceFormNo} ➔ #${targetFormNo}) आणि ${targetReg.fullName} (#${targetFormNo} ➔ #${sourceFormNo})`,
        data: {
          devotee1: { name: sourceReg.fullName, oldFormNumber: sourceFormNo, newFormNumber: targetFormNo },
          devotee2: { name: targetReg.fullName, oldFormNumber: targetFormNo, newFormNumber: sourceFormNo }
        }
      });
    }
  } catch (error) {
    if (t) await t.rollback();
    console.error("Error in change-form-number:", error);
    return res.status(500).json({ success: false, message: error.message || 'फॉर्म क्रमांक बदलताना त्रुटी आली.' });
  }
});

const memoryDocUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

// Admin Direct Upload / Change Document or Photo
router.post('/registrations/:id/upload-documents', authenticate, (req, res, next) => {
  memoryDocUpload.any()(req, res, (err) => {
    if (err) {
      console.error('Admin Document Upload Multer Error:', err);
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ success: false, message: err.message || 'File upload failed' });
    }
    next();
  });
}, async (req, res) => {
  try {
    const reg = await Registration.findByPk(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'अपलोड करण्यासाठी कोणतीही फाइल निवडली नाही (No file selected).' });
    }

    const formFolder = String(reg.formNumber ?? reg.id);
    const uploadDir = path.join(process.cwd(), 'uploads', formFolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const updates = {};
    for (const file of req.files) {
      const fn = String(file.fieldname || '').toLowerCase();
      let rawExt = path.extname(file.originalname || '').toLowerCase();
      if (!['.jpg', '.jpeg', '.png', '.webp', '.pdf'].includes(rawExt)) {
        rawExt = file.mimetype === 'application/pdf' ? '.pdf' : '.jpg';
      }

      if (fn.includes('photo') || fn === 'photourl') {
        const photoExt = rawExt === '.pdf' ? '.jpg' : rawExt;
        const outName = `photoUrl_${Date.now()}${photoExt}`;
        fs.writeFileSync(path.join(uploadDir, outName), file.buffer);
        updates.photoUrl = `/uploads/${formFolder}/${outName}`;
      } else if (fn.includes('idproof') || fn.includes('aadhaar') || fn.includes('proof')) {
        const outName = `idProofUrl_${Date.now()}${rawExt}`;
        fs.writeFileSync(path.join(uploadDir, outName), file.buffer);
        updates.idProofUrl = `/uploads/${formFolder}/${outName}`;
      }
    }

    // Update dynamicData to mark verified by admin
    let existingDyn = typeof reg.dynamicData === 'string'
      ? (() => { try { return JSON.parse(reg.dynamicData); } catch { return {}; } })()
      : (reg.dynamicData || {});

    existingDyn.docVerification = {
      ...(existingDyn.docVerification || {}),
      status: 'verified',
      verifiedAt: new Date().toISOString(),
      verifiedBy: req.admin?.name || 'Admin',
      updatedDirectlyByAdmin: true,
      updatedFields: Object.keys(updates)
    };

    updates.dynamicData = existingDyn;

    await Registration.update(updates, { where: { id: reg.id } });
    await reg.reload();

    // Regenerate Official 2026 ID Card & Receipt PDFs
    await refreshDevoteePdfs(reg);

    return res.json({
      success: true,
      message: 'कागदपत्र / फोटो यशस्वीरित्या अपडेट केले!',
      data: {
        id: reg.id,
        formNumber: reg.formNumber,
        photoUrl: reg.photoUrl,
        idProofUrl: reg.idProofUrl,
        dynamicData: reg.dynamicData
      }
    });
  } catch (err) {
    console.error('Admin Upload documents error:', err);
    res.status(500).json({ success: false, message: 'Server error uploading documents', error: err.message });
  }
});

// Request Devotee to Re-upload Document via WhatsApp
router.post('/registrations/:id/request-reupload', authenticate, async (req, res) => {
  try {
    const { docType } = req.body; // 'aadhar', 'photo', or 'both'
    const reg = await Registration.findByPk(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });

    if (!reg.mobileNumber) {
      return res.status(400).json({ success: false, message: 'या भाविकाचा मोबाईल नंबर उपलब्ध नाही.' });
    }

    // Generate reupload token (valid for 48 hours)
    const token = jwt.sign(
      { s: 'reupload', rid: reg.id, d: docType || 'aadhar' },
      JWT_SECRET,
      { expiresIn: '48h' }
    );

    const docLabelMr = docType === 'photo'
      ? 'पासपोर्ट फोटो'
      : (docType === 'both' ? 'आधार कार्ड व फोटो' : 'आधार कार्ड');

    const participantName = reg.marathiName
      ? `${reg.fullName} (${reg.marathiName})`
      : reg.fullName;

    // Send via WhatsApp
    let waRes = null;
    try {
      waRes = await whatsappService.sendDocumentReuploadRequest(
        reg.mobileNumber,
        participantName,
        reg.formNumber,
        docLabelMr,
        token
      );
    } catch (waErr) {
      console.warn('WhatsApp reupload request send error:', waErr.message);
    }

    // Update dynamicData
    let existingDyn = typeof reg.dynamicData === 'string'
      ? (() => { try { return JSON.parse(reg.dynamicData); } catch { return {}; } })()
      : (reg.dynamicData || {});

    existingDyn.docVerification = {
      ...(existingDyn.docVerification || {}),
      status: 'rejected',
      docType: docType || 'aadhar',
      requestedAt: new Date().toISOString(),
      requestedBy: req.admin?.name || 'Admin'
    };

    await Registration.update({ dynamicData: existingDyn }, { where: { id: reg.id } });

    const baseUrl = process.env.PUBLIC_BASE_URL || 'https://shrisaibhajansanskrutikmandal.com';
    const reuploadUrl = `${baseUrl}/reupload?token=${token}`;

    return res.json({
      success: true,
      message: `${docLabelMr} पुन्हा अपलोड करण्यासाठी मराठी व्हॉट्सॲप संदेश पाठवला!`,
      reuploadUrl,
      whatsappResult: waRes
    });
  } catch (err) {
    console.error('Request reupload error:', err);
    res.status(500).json({ success: false, message: 'Server error requesting re-upload' });
  }
});

// Verify Devotee Documents (STRICTLY INTERNAL: Zero WhatsApp / Email dispatched)
router.post('/registrations/:id/verify-documents', authenticate, async (req, res) => {
  try {
    const reg = await Registration.findByPk(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });

    let existingDyn = typeof reg.dynamicData === 'string'
      ? (() => { try { return JSON.parse(reg.dynamicData); } catch { return {}; } })()
      : (reg.dynamicData || {});

    existingDyn.docVerification = {
      ...(existingDyn.docVerification || {}),
      status: 'verified',
      verifiedAt: new Date().toISOString(),
      verifiedBy: req.admin?.name || 'Admin'
    };

    // Use direct Registration.update to write to MySQL JSON field reliably
    await Registration.update({ dynamicData: existingDyn }, { where: { id: reg.id } });

    // Internal only - do NOT send any WhatsApp or Email!
    return res.json({
      success: true,
      message: `Form #${reg.formNumber} कागदपत्रे यशस्वीरित्या पडताळली (Verified)!`,
      data: { id: reg.id, dynamicData: existingDyn }
    });
  } catch (err) {
    console.error('Verify documents error:', err);
    res.status(500).json({ success: false, message: 'Server error verifying documents' });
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
    await registration.reload();

    // Auto-regenerate official ID card & receipt PDFs with updated data (e.g. corrected Marathi name)
    await refreshDevoteePdfs(registration);

    res.json({ success: true, message: 'Registration updated successfully', data: registration });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Force refresh devotee ID Card & Receipt PDF
router.post('/registrations/:id/refresh-pdf', authenticate, async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    await refreshDevoteePdfs(registration);

    res.json({
      success: true,
      message: `ID Card and Receipt refreshed for Form #${registration.formNumber}`,
      otherUrl: registration.otherUrl
    });
  } catch (err) {
    console.error('Refresh PDF error:', err);
    res.status(500).json({ success: false, message: 'Failed to refresh PDF', error: err.message });
  }
});

// --- EXCEL REPORTS ENDPOINTS ---

// Send Registration Excel Report (to saibhajan.tech@gmail.com by default)
router.post('/reports/send-registration-excel', authenticate, async (req, res) => {
  try {
    const { email, year } = req.body;
    const result = await dailyReportService.sendRegistrationReport(email, year);
    if (result.success) {
      res.json({ success: true, message: `Registration Excel report dispatched to ${result.recipients}`, data: result });
    } else {
      res.status(500).json({ success: false, message: result.error });
    }
  } catch (err) {
    console.error('Send registration report error:', err);
    res.status(500).json({ success: false, message: 'Server error sending registration report', error: err.message });
  }
});

// Send Transaction Excel Report (to saibhajan1999@gmail.com by default)
router.post('/reports/send-transaction-excel', authenticate, async (req, res) => {
  try {
    const { email, year } = req.body;
    const result = await dailyReportService.sendTransactionReport(email, year);
    if (result.success) {
      res.json({ success: true, message: `Transaction Excel report dispatched to ${result.recipients}`, data: result });
    } else {
      res.status(500).json({ success: false, message: result.error });
    }
  } catch (err) {
    console.error('Send transaction report error:', err);
    res.status(500).json({ success: false, message: 'Server error sending transaction report', error: err.message });
  }
});

// Trigger Both Reports Immediately
router.post('/reports/trigger-daily-reports', authenticate, async (req, res) => {
  try {
    const result = await dailyReportService.sendDailyMidnightReport();
    res.json({ success: true, message: 'Daily reports triggered successfully', data: result });
  } catch (err) {
    console.error('Trigger daily reports error:', err);
    res.status(500).json({ success: false, message: 'Failed to trigger daily reports', error: err.message });
  }
});

// Direct Download Registration Excel
router.get('/reports/download-registration-excel', authenticate, async (req, res) => {
  try {
    const year = req.query.year ? parseInt(req.query.year, 10) : null;
    const data = await dailyReportService.buildRegistrationExcel(year);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${data.filename}"`);
    res.send(data.buffer);
  } catch (err) {
    console.error('Download registration excel error:', err);
    res.status(500).json({ success: false, message: 'Error generating Excel file' });
  }
});

// Direct Download Transaction Excel
router.get('/reports/download-transaction-excel', authenticate, async (req, res) => {
  try {
    const year = req.query.year ? parseInt(req.query.year, 10) : null;
    const data = await dailyReportService.buildTransactionExcel(year);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${data.filename}"`);
    res.send(data.buffer);
  } catch (err) {
    console.error('Download transaction excel error:', err);
    res.status(500).json({ success: false, message: 'Error generating Excel file' });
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

// Helper to parse datetime-local (IST) or ISO date strings safely
const parseExpiryDate = (raw) => {
  if (raw === null || raw === undefined) return null;
  const str = String(raw).trim();
  if (!str) return null;
  // If datetime-local without timezone (YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss), treat as IST (+05:30)
  let normalized = str;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(str)) {
    normalized = `${str}:00+05:30`;
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(str)) {
    normalized = `${str}+05:30`;
  }
  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
};

// --- PREBOOKINGS ---
router.get('/prebookings', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);

    const [prebookings, expirySetting] = await Promise.all([
      Prebooking.findAll({
        where: { year: filterYear },
        order: [['formNumber', 'ASC']]
      }),
      Setting.findByPk('RESERVATION_EXPIRY_DATE')
    ]);

    const globalExpiry = expirySetting?.value ? String(expirySetting.value).trim() : '';
    const globalExpiryDate = parseExpiryDate(globalExpiry);
    const now = new Date();

    const enriched = prebookings.map((pb) => {
      const json = pb.toJSON();
      const effectiveExp = json.expiresAt ? new Date(json.expiresAt) : globalExpiryDate;
      json.isExpired = !json.isClaimed && Boolean(effectiveExp && now > effectiveExp);
      return json;
    });

    res.json({ success: true, data: enriched, globalExpiry });
  } catch (err) {
    console.error('Error fetching prebookings:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/prebookings/expiry', authenticate, async (req, res) => {
  try {
    const { expiryDate } = req.body;
    const raw = expiryDate ? String(expiryDate).trim() : '';
    let valueToStore = '';
    if (raw) {
      const parsed = parseExpiryDate(raw);
      if (!parsed) {
        return res.status(400).json({ success: false, message: 'अवैध तारीख किंवा वेळ (Invalid expiry date format).' });
      }
      // Store ISO format with explicit IST offset if datetime-local was sent
      valueToStore = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)
        ? `${raw}:00+05:30`
        : (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(raw) ? `${raw}+05:30` : raw);
    }

    await Setting.upsert({ key: 'RESERVATION_EXPIRY_DATE', value: valueToStore });
    res.json({ success: true, globalExpiry: valueToStore, message: valueToStore ? 'Global reservation expiry updated' : 'Global reservation expiry cleared' });
  } catch (err) {
    console.error('Error updating global reservation expiry:', err);
    res.status(500).json({ success: false, message: err.message || 'Server Error' });
  }
});

router.post('/prebookings', authenticate, async (req, res) => {
  try {
    const { aadharNumber, formNumber, devoteeName, mobileNumber, expiresAt } = req.body;
    const targetYear = await getFilterYear(req.body.year);

    const cleanFormNo = parseInt(formNumber, 10);
    if (!cleanFormNo || isNaN(cleanFormNo) || cleanFormNo <= 0) {
      return res.status(400).json({ success: false, message: 'वैध फॉर्म क्रमांक प्रविष्ट करा (Valid positive Form Number required).' });
    }

    const cleanAadhar = String(aadharNumber || '').trim();
    if (!cleanAadhar) {
      return res.status(400).json({ success: false, message: 'आधार क्रमांक आवश्यक आहे (Aadhaar number is required).' });
    }

    // 1. Check if formNumber already exists in Prebooking for this year
    const existingPbForm = await Prebooking.findOne({
      where: { formNumber: cleanFormNo, year: targetYear }
    });
    if (existingPbForm) {
      return res.status(400).json({
        success: false,
        message: `फॉर्म क्रमांक #${cleanFormNo} आधीच प्री-बुकिंगमध्ये नोंदणीकृत आहे (${existingPbForm.devoteeName || 'नाव उपलब्ध नाही'} - आधार: ${existingPbForm.aadharNumber}). एका क्रमांकावर दोन व्यक्तींची नोंदणी करता येणार नाही.`
      });
    }

    // 2. Check if formNumber already exists in Registration for this year
    const existingRegForm = await Registration.findOne({
      where: { formNumber: cleanFormNo, year: targetYear }
    });
    if (existingRegForm) {
      return res.status(400).json({
        success: false,
        message: `फॉर्म क्रमांक #${cleanFormNo} आधीच प्रत्यक्ष नोंदणीमध्ये वापरला गेला आहे (${existingRegForm.fullName}).`
      });
    }

    // 3. Check if aadharNumber already exists in Prebooking for this year
    const existingPbAadhar = await Prebooking.findOne({
      where: { aadharNumber: cleanAadhar, year: targetYear }
    });
    if (existingPbAadhar) {
      return res.status(400).json({
        success: false,
        message: `आधार क्रमांक ${cleanAadhar} आधीच फॉर्म क्रमांक #${existingPbAadhar.formNumber} (${existingPbAadhar.devoteeName || ''}) साठी प्री-बुक केलेला आहे.`
      });
    }

    // 4. Check if aadharNumber already exists in Registration for this year
    const existingRegAadhar = await Registration.findOne({
      where: { idNumber: cleanAadhar, year: targetYear }
    });
    if (existingRegAadhar) {
      return res.status(400).json({
        success: false,
        message: `आधार क्रमांक ${cleanAadhar} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत आहे (फॉर्म क्रमांक #${existingRegAadhar.formNumber} - ${existingRegAadhar.fullName}).`
      });
    }

    const prebooking = await Prebooking.create({
      aadharNumber: cleanAadhar,
      formNumber: cleanFormNo,
      devoteeName: devoteeName ? String(devoteeName).trim() : null,
      mobileNumber: mobileNumber ? String(mobileNumber).trim() : null,
      year: targetYear,
      isClaimed: false,
      expiresAt: parseExpiryDate(expiresAt)
    });
    res.json({ success: true, data: prebooking });
  } catch (err) {
    console.error('Error adding prebooking:', err);
    res.status(500).json({ success: false, message: err.message || 'Server Error' });
  }
});

router.post('/prebookings/bulk', authenticate, async (req, res) => {
  try {
    const { records, skipDuplicates = false } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'कोणताही डेटा सापडला नाही (No records provided).' });
    }

    const targetYear = await getFilterYear(req.body.year);

    // Fetch existing prebookings and registrations for this year
    const existingPbs = await Prebooking.findAll({
      where: { year: targetYear },
      attributes: ['id', 'formNumber', 'aadharNumber', 'devoteeName', 'mobileNumber']
    });

    const existingRegs = await Registration.findAll({
      where: { year: targetYear, formNumber: { [Op.ne]: null } },
      attributes: ['id', 'formNumber', 'idNumber', 'fullName', 'mobileNumber']
    });

    const pbFormMap = new Map();
    const pbAadharMap = new Map();
    for (const pb of existingPbs) {
      pbFormMap.set(Number(pb.formNumber), pb);
      if (pb.aadharNumber) pbAadharMap.set(String(pb.aadharNumber).trim(), pb);
    }

    const regFormMap = new Map();
    const regAadharMap = new Map();
    for (const reg of existingRegs) {
      regFormMap.set(Number(reg.formNumber), reg);
      if (reg.idNumber) regAadharMap.set(String(reg.idNumber).trim(), reg);
    }

    const validToInsert = [];
    const conflicts = [];
    const batchForms = new Map();   // formNumber -> row index
    const batchAadhars = new Map(); // aadharNumber -> row index

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const rowNum = i + 1;
      const rawFormNo = r.formNumber || r.FormNumber;
      const formNo = parseInt(rawFormNo, 10);
      const rawAadhar = r.aadharNumber || r.AadhaarNumber || r.mobileNumber || r.MobileNumber;
      const aadhar = String(rawAadhar || '').trim();
      const rawName = r.devoteeName || r.DevoteeName || r.name || r.Name || '';
      const name = String(rawName).trim();
      const rawMobile = r.mobileNumber || r.MobileNumber || r.mobile || r.Mobile || '';
      const mobile = String(rawMobile).trim() || null;
      const expiresAt = r.expiresAt || r.ExpiresAt || null;

      if (!formNo || isNaN(formNo) || formNo <= 0) {
        conflicts.push({
          row: rowNum,
          formNumber: rawFormNo || 'N/A',
          aadharNumber: aadhar,
          devoteeName: name,
          reason: 'अवैध फॉर्म क्रमांक (Invalid form number)'
        });
        continue;
      }

      if (!aadhar) {
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: 'N/A',
          devoteeName: name,
          reason: 'आधार क्रमांक रिकामा आहे (Aadhaar number missing)'
        });
        continue;
      }

      // 1. Check duplicate within uploaded batch
      if (batchForms.has(formNo)) {
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `CSV फाइलमध्ये फॉर्म #${formNo} डबल आला आहे (Row ${batchForms.get(formNo)} आणि Row ${rowNum})`
        });
        continue;
      }

      if (batchAadhars.has(aadhar)) {
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `CSV फाइलमध्ये आधार ${aadhar} डबल आला आहे (Row ${batchAadhars.get(aadhar)} आणि Row ${rowNum})`
        });
        continue;
      }

      // 2. Check already in Prebookings table
      if (pbFormMap.has(formNo)) {
        const existing = pbFormMap.get(formNo);
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `फॉर्म #${formNo} आधीच सिस्टीममध्ये प्री-बुक आहे (${existing.devoteeName || 'नाव नाही'} - आधार: ${existing.aadharNumber})`
        });
        continue;
      }

      if (pbAadharMap.has(aadhar)) {
        const existing = pbAadharMap.get(aadhar);
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `आधार ${aadhar} आधीच फॉर्म #${existing.formNumber} (${existing.devoteeName || ''}) साठी प्री-बुक आहे`
        });
        continue;
      }

      // 3. Check already in Registration table
      if (regFormMap.has(formNo)) {
        const existing = regFormMap.get(formNo);
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `फॉर्म #${formNo} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत आहे (${existing.fullName})`
        });
        continue;
      }

      if (regAadharMap.has(aadhar)) {
        const existing = regAadharMap.get(aadhar);
        conflicts.push({
          row: rowNum,
          formNumber: formNo,
          aadharNumber: aadhar,
          devoteeName: name,
          reason: `आधार ${aadhar} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत आहे (फॉर्म #${existing.formNumber} - ${existing.fullName})`
        });
        continue;
      }

      batchForms.set(formNo, rowNum);
      batchAadhars.set(aadhar, rowNum);
      validToInsert.push({
        formNumber: formNo,
        aadharNumber: aadhar,
        devoteeName: name || null,
        mobileNumber: mobile || null,
        year: targetYear,
        isClaimed: false,
        expiresAt: parseExpiryDate(expiresAt)
      });
    }

    // If conflicts exist and skipDuplicates is not explicitly approved
    if (conflicts.length > 0 && !skipDuplicates) {
      return res.status(400).json({
        success: false,
        hasDuplicates: true,
        message: `इम्पोर्ट अडवले: ${conflicts.length} डुप्लिकेट क्रमांक / त्रुटी आढळल्या (उदा. फॉर्म #${conflicts[0].formNumber}: ${conflicts[0].reason}). एकाच क्रमांकावर अनेक व्यक्तींची नोंदणी करता येणार नाही.`,
        conflicts: conflicts.slice(0, 100),
        totalConflicts: conflicts.length,
        validCount: validToInsert.length
      });
    }

    if (validToInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'कोणताही नवीन वैध रेकॉर्ड शिल्लक नाही. सर्व क्रमांक आधीच सिस्टीममध्ये अस्तित्वात आहेत किंवा डुप्लिकेट आहेत.'
      });
    }

    await Prebooking.bulkCreate(validToInsert);

    res.json({
      success: true,
      count: validToInsert.length,
      skippedCount: conflicts.length,
      message: conflicts.length > 0
        ? `यशस्वी! ${validToInsert.length} नवीन प्री-बुकिंग्स जोडल्या. ${conflicts.length} डुप्लिकेट क्रमांक वगळले.`
        : `यशस्वी! सर्व ${validToInsert.length} प्री-बुकिंग्स जोडल्या.`
    });
  } catch (err) {
    console.error('Error in prebookings bulk import:', err);
    res.status(500).json({ success: false, message: err.message || 'Server Error' });
  }
});

router.put('/prebookings/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { aadharNumber, devoteeName, mobileNumber, formNumber, expiresAt } = req.body;

    const prebooking = await Prebooking.findByPk(id);
    if (!prebooking) {
      return res.status(404).json({ success: false, message: 'Prebooking record not found' });
    }

    if (formNumber !== undefined) {
      const cleanFormNo = parseInt(formNumber, 10);
      if (!cleanFormNo || isNaN(cleanFormNo) || cleanFormNo <= 0) {
        return res.status(400).json({ success: false, message: 'Valid positive form number required' });
      }

      if (cleanFormNo !== prebooking.formNumber) {
        // Check other prebookings
        const existingPbForm = await Prebooking.findOne({
          where: {
            formNumber: cleanFormNo,
            year: prebooking.year,
            id: { [Op.ne]: prebooking.id }
          }
        });
        if (existingPbForm) {
          return res.status(400).json({
            success: false,
            message: `फॉर्म क्रमांक #${cleanFormNo} आधीच इतर प्री-बुकिंगमध्ये नोंदणीकृत आहे (${existingPbForm.devoteeName || 'नाव उपलब्ध नाही'} - आधार: ${existingPbForm.aadharNumber}).`
          });
        }

        // Check registrations
        const existingRegForm = await Registration.findOne({
          where: {
            formNumber: cleanFormNo,
            year: prebooking.year
          }
        });
        if (existingRegForm && existingRegForm.idNumber !== prebooking.aadharNumber) {
          return res.status(400).json({
            success: false,
            message: `फॉर्म क्रमांक #${cleanFormNo} आधीच प्रत्यक्ष नोंदणीमध्ये इतर भक्ताकडे नोंदणीकृत आहे (${existingRegForm.fullName}).`
          });
        }
        prebooking.formNumber = cleanFormNo;
      }
    }

    if (aadharNumber !== undefined) {
      const cleanAadhar = String(aadharNumber).trim();
      if (!cleanAadhar) {
        return res.status(400).json({ success: false, message: 'Aadhaar number cannot be empty' });
      }

      if (cleanAadhar !== prebooking.aadharNumber) {
        // Check other prebookings
        const existingPbAadhar = await Prebooking.findOne({
          where: {
            aadharNumber: cleanAadhar,
            year: prebooking.year,
            id: { [Op.ne]: prebooking.id }
          }
        });
        if (existingPbAadhar) {
          return res.status(400).json({
            success: false,
            message: `आधार क्रमांक ${cleanAadhar} आधीच फॉर्म क्रमांक #${existingPbAadhar.formNumber} (${existingPbAadhar.devoteeName || ''}) साठी नोंदणीकृत आहे.`
          });
        }

        // Check registrations
        const existingRegAadhar = await Registration.findOne({
          where: {
            idNumber: cleanAadhar,
            year: prebooking.year
          }
        });
        if (existingRegAadhar && existingRegAadhar.formNumber !== prebooking.formNumber) {
          return res.status(400).json({
            success: false,
            message: `आधार क्रमांक ${cleanAadhar} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत आहे (फॉर्म क्रमांक #${existingRegAadhar.formNumber} - ${existingRegAadhar.fullName}).`
          });
        }
        prebooking.aadharNumber = cleanAadhar;
      }
    }

    if (devoteeName !== undefined) {
      prebooking.devoteeName = devoteeName ? String(devoteeName).trim() : null;
    }

    if (mobileNumber !== undefined) {
      prebooking.mobileNumber = mobileNumber ? String(mobileNumber).trim() : null;
    }

    if (expiresAt !== undefined) {
      prebooking.expiresAt = parseExpiryDate(expiresAt);
    }

    await prebooking.save();
    res.json({ success: true, message: 'Prebooking updated successfully', data: prebooking });
  } catch (err) {
    console.error('Error updating prebooking:', err);
    res.status(500).json({ success: false, message: err.message || 'Server Error' });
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

// --- EXPORT PREBOOKING CONTACTS (REGISTERED VS NON-REGISTERED) ---
router.get('/prebookings/export-contacts', authenticate, async (req, res) => {
  try {
    const { type = 'non-registered' } = req.query;
    const filterYear = await getFilterYear(req.query.year);

    if (type === 'registered') {
      const regs = await Registration.findAll({
        where: { year: filterYear },
        attributes: ['fullName', 'mobileNumber', 'formNumber'],
        order: [['formNumber', 'ASC']]
      });

      const lines = ['name,mobile(with 91)'];
      const seen = new Set();
      for (const r of regs) {
        const name = (r.fullName || '').trim();
        let rawMobile = String(r.mobileNumber || '').replace(/\D/g, '');
        if (rawMobile.startsWith('91') && rawMobile.length === 12) rawMobile = rawMobile.slice(2);
        const mobile = rawMobile.length === 10 ? `91${rawMobile}` : (rawMobile ? `91${rawMobile}` : '');
        if (name && mobile && !seen.has(mobile)) {
          seen.add(mobile);
          lines.push(`"${name.replace(/"/g, '""')}",${mobile}`);
        }
      }

      const csv = lines.join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=registered_devotees_${filterYear}_${Date.now()}.csv`);
      return res.send(csv);
    } else {
      const pbs = await Prebooking.findAll({
        where: { year: filterYear, isClaimed: false },
        order: [['formNumber', 'ASC']]
      });

      const lines = ['name,mobile(with 91)'];
      const seen = new Set();
      for (const pb of pbs) {
        const name = (pb.devoteeName || '').trim();
        if (!name || name.startsWith('Reserved Slot #')) continue;

        let rawMobile = String(pb.mobileNumber || '').replace(/\D/g, '');
        if (rawMobile.startsWith('91') && rawMobile.length === 12) rawMobile = rawMobile.slice(2);
        const mobile = rawMobile.length === 10 ? `91${rawMobile}` : (rawMobile ? `91${rawMobile}` : '');
        if (name && mobile && !seen.has(mobile)) {
          seen.add(mobile);
          lines.push(`"${name.replace(/"/g, '""')}",${mobile}`);
        }
      }

      const csv = lines.join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=non_registered_devotees_${filterYear}_${Date.now()}.csv`);
      return res.send(csv);
    }
  } catch (err) {
    console.error('Error exporting contacts CSV:', err);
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
        'kitDeliveredBy', 'kitDeliveryChannel', 'photoUrl'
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
    } catch (e) { }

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

// ============================================================================
// DRIVERS & HELPERS MANAGEMENT (FIXED SLOT: 1801 - 2000)
// ============================================================================
const DRIVER_SLOT_MIN = 1801;
const DRIVER_SLOT_MAX = 2000;

const parseDynamicJson = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch { return {}; }
  }
  return raw;
};

const normalizeExcelHeader = (h) =>
  String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const buildDriverSlotStats = (rows) => {
  const usedSet = new Set();
  let freeCount = 0;
  let paidCompletedCount = 0;
  let paidPendingCount = 0;

  for (const r of rows) {
    if (r.formNumber >= DRIVER_SLOT_MIN && r.formNumber <= DRIVER_SLOT_MAX) {
      usedSet.add(r.formNumber);
    }
    const dyn = parseDynamicJson(r.dynamicData);
    const fType = String(dyn?.formType || 'free').toLowerCase();
    if (fType === 'paid') {
      if (r.paymentStatus === 'Completed') paidCompletedCount += 1;
      else paidPendingCount += 1;
    } else {
      freeCount += 1;
    }
  }

  const availableNumbers = [];
  for (let n = DRIVER_SLOT_MIN; n <= DRIVER_SLOT_MAX; n++) {
    if (!usedSet.has(n)) availableNumbers.push(n);
  }

  return {
    slotMin: DRIVER_SLOT_MIN,
    slotMax: DRIVER_SLOT_MAX,
    totalSlot: DRIVER_SLOT_MAX - DRIVER_SLOT_MIN + 1,
    usedCount: usedSet.size,
    availableCount: availableNumbers.length,
    nextAvailableFormNumber: availableNumbers[0] || null,
    freeCount,
    paidCompletedCount,
    paidPendingCount,
    availableNumbers: availableNumbers.slice(0, 50)
  };
};

// 1. List all Drivers & Helpers in 1801 - 2000 slot
router.get('/drivers-helpers', authenticate, async (req, res) => {
  try {
    const filterYear = await getFilterYear(req.query.year);
    const rows = await Registration.findAll({
      where: {
        year: filterYear,
        formNumber: { [Op.between]: [DRIVER_SLOT_MIN, DRIVER_SLOT_MAX] }
      },
      order: [['formNumber', 'ASC']]
    });

    const formatted = rows.map((r) => {
      const dyn = parseDynamicJson(r.dynamicData);
      return {
        id: r.id,
        formNumber: r.formNumber,
        year: r.year,
        fullName: r.fullName,
        marathiName: r.marathiName || '',
        mobileNumber: r.mobileNumber || '',
        idNumber: r.idNumber || '',
        bloodGroup: r.bloodGroup || '',
        photoUrl: r.photoUrl || null,
        idProofUrl: r.idProofUrl || null,
        status: r.status,
        paymentStatus: r.paymentStatus,
        formType: String(dyn?.formType || 'free').toLowerCase() === 'paid' ? 'paid' : 'free',
        vehicleNumber: dyn?.vehicleNumber || '',
        department: dyn?.department || r.profession || '',
        vehicleModel: dyn?.vehicleModel || '',
        vehicleSize: dyn?.vehicleSize || '',
        createdAt: r.createdAt
      };
    });

    res.json({
      success: true,
      data: formatted,
      summary: buildDriverSlotStats(rows)
    });
  } catch (err) {
    console.error('[DriversHelpers] Fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching drivers & helpers' });
  }
});

// 2. Download Sample CSV / Excel template for Drivers & Helpers (1801 - 2000)
router.get('/drivers-helpers/sample-template', authenticate, (req, res) => {
  try {
    const format = String(req.query.format || 'xlsx').toLowerCase() === 'csv' ? 'csv' : 'xlsx';
    const sampleRows = [
      {
        'Form Number': 1801,
        'Full Name': 'Ramesh Tukaram Shinde',
        'Marathi Name': 'रमेश तुकाराम शिंदे',
        'Mobile Number': '9820011223',
        'Aadhar Number': '511122837339',
        'Vehicle Number': 'MH-03-EV-7533',
        'Role / Department': 'Driver - Bhajan Sound',
        'Vehicle Model': 'Tata-S',
        'Form Type': 'Free'
      },
      {
        'Form Number': 1802,
        'Full Name': 'Suresh Ganpat Pawar',
        'Marathi Name': 'सुरेश गणपत पवार',
        'Mobile Number': '9820044556',
        'Aadhar Number': '376513540582',
        'Vehicle Number': 'MH-04-KU-3565',
        'Role / Department': 'Helper - Catering',
        'Vehicle Model': 'Eicher',
        'Form Type': 'Paid'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleRows);
    if (format === 'csv') {
      const csv = XLSX.utils.sheet_to_csv(ws);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="drivers_helpers_1801_2000_sample.csv"');
      return res.status(200).send('\uFEFF' + csv);
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Drivers_1801_2000');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="drivers_helpers_1801_2000_sample.xlsx"');
    return res.status(200).send(buffer);
  } catch (err) {
    console.error('[DriversHelpers] Sample template error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate sample file' });
  }
});

// 3. Parse & Preview uploaded Excel/CSV file (without writing to DB yet)
router.post('/drivers-helpers/parse-file', authenticate, memoryDocUpload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'Please upload an Excel (.xlsx/.xls) or CSV file.' });
    }

    const filterYear = await getFilterYear(req.body.year || req.query.year);
    const defaultFormType = String(req.body.defaultFormType || 'free').toLowerCase() === 'paid' ? 'paid' : 'free';

    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    if (!sheetName) {
      return res.status(400).json({ success: false, message: 'Uploaded workbook has no sheets.' });
    }
    const matrix = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });

    // Auto-detect header row (supports row 0 or row 1 like Transport List 2026-27)
    let headerIdx = -1;
    let colMap = {};
    for (let i = 0; i < Math.min(matrix.length, 10); i++) {
      const normCells = matrix[i].map(normalizeExcelHeader);
      const hasName = normCells.some((c) => c === 'name' || c === 'fullname' || c === 'drivername');
      const hasMobOrAadhar = normCells.some((c) =>
        ['mobno', 'mobile', 'mobilenumber', 'phone', 'aadharno', 'aadhar', 'aadharnumber', 'aadhaar', 'aadhaarnumber'].includes(c)
      );
      if (hasName && hasMobOrAadhar) {
        headerIdx = i;
        normCells.forEach((c, idx) => {
          if (['formno', 'formnumber', 'slot', 'slotno'].includes(c) && colMap.formNumber === undefined) colMap.formNumber = idx;
          if (['name', 'fullname', 'drivername'].includes(c) && colMap.fullName === undefined) colMap.fullName = idx;
          if (['marathiname', 'namemarathi'].includes(c) && colMap.marathiName === undefined) colMap.marathiName = idx;
          if (['mobno', 'mobile', 'mobilenumber', 'phone', 'contact'].includes(c) && colMap.mobileNumber === undefined) colMap.mobileNumber = idx;
          if (['aadharno', 'aadhar', 'aadharnumber', 'aadhaar', 'aadhaarno', 'aadhaarnumber', 'idnumber'].includes(c) && colMap.aadharNumber === undefined) colMap.aadharNumber = idx;
          if (['vehicleno', 'vehiclenumber', 'vehno', 'gadino'].includes(c) && colMap.vehicleNumber === undefined) colMap.vehicleNumber = idx;
          if (['content', 'role', 'department', 'roledepartment', 'dept', 'work'].includes(c) && colMap.department === undefined) colMap.department = idx;
          if (['model', 'vehiclemodel'].includes(c) && colMap.vehicleModel === undefined) colMap.vehicleModel = idx;
          if (['size', 'vehiclesize'].includes(c) && colMap.vehicleSize === undefined) colMap.vehicleSize = idx;
          if (['formtype', 'type', 'paymenttype', 'feetype'].includes(c) && colMap.formType === undefined) colMap.formType = idx;
        });
        break;
      }
    }

    if (headerIdx === -1) {
      return res.status(400).json({
        success: false,
        message: 'Could not detect Name / Mobile / Aadhar columns. Please download and use the Sample Excel/CSV format.'
      });
    }

    // Load existing registrations in 1801-2000 & all existing Aadhars to validate conflicts
    const [existingSlotRows, allExistingRegs] = await Promise.all([
      Registration.findAll({
        where: { year: filterYear, formNumber: { [Op.between]: [DRIVER_SLOT_MIN, DRIVER_SLOT_MAX] } },
        attributes: ['id', 'formNumber']
      }),
      Registration.findAll({
        attributes: ['id', 'formNumber', 'idNumber', 'fullName']
      })
    ]);

    const usedSlotSet = new Set(existingSlotRows.map((r) => r.formNumber));
    const existingAadharMap = new Map(allExistingRegs.map((r) => [String(r.idNumber || '').replace(/\D/g, ''), r]));

    let nextAutoSlot = DRIVER_SLOT_MIN;
    const allocateNextSlot = () => {
      while (nextAutoSlot <= DRIVER_SLOT_MAX && usedSlotSet.has(nextAutoSlot)) {
        nextAutoSlot++;
      }
      if (nextAutoSlot > DRIVER_SLOT_MAX) return null;
      const chosen = nextAutoSlot;
      usedSlotSet.add(chosen);
      nextAutoSlot++;
      return chosen;
    };

    const seenAadharsInFile = new Set();
    const parsedRows = [];

    for (let rIdx = headerIdx + 1; rIdx < matrix.length; rIdx++) {
      const row = matrix[rIdx];
      if (!row || row.every((cell) => String(cell ?? '').trim() === '')) continue;

      const getVal = (idx) => (idx !== undefined ? String(row[idx] ?? '').trim() : '');
      const fullName = getVal(colMap.fullName);
      const marathiName = getVal(colMap.marathiName);
      const mobileDigits = getVal(colMap.mobileNumber).replace(/\D/g, '');
      const mobileNumber = mobileDigits.length > 10 && mobileDigits.startsWith('91') ? mobileDigits.slice(-10) : mobileDigits;
      const aadharNumber = getVal(colMap.aadharNumber).replace(/\D/g, '');
      const vehicleNumber = getVal(colMap.vehicleNumber).toUpperCase();
      const department = getVal(colMap.department);
      const vehicleModel = getVal(colMap.vehicleModel);
      const vehicleSize = getVal(colMap.vehicleSize);
      const rawFormType = getVal(colMap.formType).toLowerCase();
      const formType = rawFormType === 'paid' ? 'paid' : (rawFormType === 'free' ? 'free' : defaultFormType);
      const rawFormNo = getVal(colMap.formNumber).replace(/\D/g, '');

      // Skip section divider rows like "WATER Department"
      if (fullName && !mobileNumber && !aadharNumber && !vehicleNumber && !rawFormNo && fullName.toLowerCase().includes('department')) {
        continue;
      }

      const issues = [];
      if (!fullName) issues.push('Missing Name');
      if (mobileNumber.length !== 10) issues.push('Invalid/Missing 10-digit Mobile');
      if (aadharNumber.length !== 12) issues.push('Invalid/Missing 12-digit Aadhar');

      let assignedFormNumber = null;
      if (rawFormNo) {
        const parsedNo = parseInt(rawFormNo, 10);
        if (parsedNo < DRIVER_SLOT_MIN || parsedNo > DRIVER_SLOT_MAX) {
          issues.push(`Form #${parsedNo} outside 1801-2000`);
        } else if (usedSlotSet.has(parsedNo)) {
          issues.push(`Form #${parsedNo} already used`);
        } else {
          assignedFormNumber = parsedNo;
          usedSlotSet.add(parsedNo);
        }
      }

      if (aadharNumber.length === 12) {
        if (existingAadharMap.has(aadharNumber)) {
          const hit = existingAadharMap.get(aadharNumber);
          issues.push(`Aadhar already registered (Form #${hit.formNumber ?? hit.id})`);
        } else if (seenAadharsInFile.has(aadharNumber)) {
          issues.push('Duplicate Aadhar in file');
        } else {
          seenAadharsInFile.add(aadharNumber);
        }
      }

      if (issues.length === 0 && assignedFormNumber === null) {
        assignedFormNumber = allocateNextSlot();
        if (assignedFormNumber === null) {
          issues.push('No free slots left in 1801-2000');
        }
      }

      parsedRows.push({
        rowIndex: rIdx + 1,
        formNumber: assignedFormNumber,
        fullName,
        marathiName,
        mobileNumber,
        aadharNumber,
        vehicleNumber,
        department,
        vehicleModel,
        vehicleSize,
        formType,
        valid: issues.length === 0,
        issues
      });
    }

    const validCount = parsedRows.filter((r) => r.valid).length;
    res.json({
      success: true,
      fileName: req.file.originalname,
      totalRows: parsedRows.length,
      validCount,
      invalidCount: parsedRows.length - validCount,
      rows: parsedRows
    });
  } catch (err) {
    console.error('[DriversHelpers] Parse file error:', err);
    res.status(500).json({ success: false, message: 'Error parsing uploaded file: ' + err.message });
  }
});

// 4. Import / Add Drivers & Helpers directly into 1801 - 2000 fixed slot
router.post('/drivers-helpers/import', authenticate, async (req, res) => {
  try {
    const { rows = [], defaultFormType = 'free', year } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No rows provided to import.' });
    }

    const filterYear = await getFilterYear(year);
    const existingSlotRows = await Registration.findAll({
      where: { year: filterYear, formNumber: { [Op.between]: [DRIVER_SLOT_MIN, DRIVER_SLOT_MAX] } },
      attributes: ['formNumber']
    });
    const usedSet = new Set(existingSlotRows.map((r) => r.formNumber));

    const getNextSlot = () => {
      for (let n = DRIVER_SLOT_MIN; n <= DRIVER_SLOT_MAX; n++) {
        if (!usedSet.has(n)) {
          usedSet.add(n);
          return n;
        }
      }
      return null;
    };

    const inserted = [];
    const skipped = [];
    const adminName = req.admin?.name || 'Admin';

    for (const item of rows) {
      const fullName = String(item.fullName || '').trim();
      const marathiName = String(item.marathiName || '').trim() || null;
      const mobileDigits = String(item.mobileNumber || '').replace(/\D/g, '');
      const mobileNumber = mobileDigits.length > 10 && mobileDigits.startsWith('91') ? mobileDigits.slice(-10) : mobileDigits;
      const aadharNumber = String(item.aadharNumber || item.idNumber || '').replace(/\D/g, '');
      const vehicleNumber = String(item.vehicleNumber || '').trim().toUpperCase();
      const department = String(item.department || '').trim();
      const vehicleModel = String(item.vehicleModel || '').trim();
      const vehicleSize = String(item.vehicleSize || '').trim();
      const bloodGroup = String(item.bloodGroup || '').trim() || null;
      const formType = String(item.formType || defaultFormType || 'free').toLowerCase() === 'paid' ? 'paid' : 'free';

      if (!fullName || mobileNumber.length !== 10 || aadharNumber.length !== 12) {
        skipped.push({ fullName: fullName || '(Blank)', reason: 'Missing Name / 10-digit Mobile / 12-digit Aadhar' });
        continue;
      }

      const existingAadhar = await Registration.findOne({ where: { idNumber: aadharNumber } });
      if (existingAadhar) {
        skipped.push({ fullName, reason: `Aadhar already exists (Form #${existingAadhar.formNumber ?? existingAadhar.id})` });
        continue;
      }

      let targetFormNo = item.formNumber ? parseInt(item.formNumber, 10) : null;
      if (targetFormNo !== null) {
        if (isNaN(targetFormNo) || targetFormNo < DRIVER_SLOT_MIN || targetFormNo > DRIVER_SLOT_MAX) {
          skipped.push({ fullName, reason: `Form #${item.formNumber} must be between 1801 and 2000` });
          continue;
        }
        if (usedSet.has(targetFormNo)) {
          skipped.push({ fullName, reason: `Form #${targetFormNo} is already occupied` });
          continue;
        }
        usedSet.add(targetFormNo);
      } else {
        targetFormNo = getNextSlot();
        if (targetFormNo === null) {
          skipped.push({ fullName, reason: 'All 1801-2000 slots are full' });
          continue;
        }
      }

      const isFree = formType === 'free';
      const dynData = {
        isDriverHelper: true,
        formType,
        vehicleNumber,
        department,
        vehicleModel,
        vehicleSize,
        addedBy: adminName
      };

      const reg = await sequelize.transaction(async (t) => {
        const created = await Registration.create(
          {
            formNumber: targetFormNo,
            year: filterYear,
            fullName,
            marathiName,
            address: department ? `Transport Team (${department})` : 'Transport / Seva Team',
            mobileNumber,
            dateOfBirth: '1990-01-01',
            bloodGroup,
            idProofType: 'Aadhar Card',
            idNumber: aadharNumber,
            profession: department || 'Driver / Helper',
            status: 'Approved',
            paymentStatus: isFree ? 'Completed' : 'Pending',
            cashCollectorId: req.admin?.id || null,
            cashCollectorName: adminName,
            dynamicData: dynData
          },
          { transaction: t }
        );

        if (isFree) {
          await Payment.create(
            {
              registrationId: created.id,
              amount: 0,
              currency: 'INR',
              year: filterYear,
              paymentMode: 'Free Form (Book 1801-2100)',
              couponCode: 'BOOK_1801_2100',
              razorpayOrderId: 'FREE_BOOK_1801_2100',
              razorpayPaymentId: `FREE_DH_${Date.now()}_${targetFormNo}`,
              collectorId: req.admin?.id || null,
              collectorName: adminName,
              status: 'paid'
            },
            { transaction: t }
          );
        }
        return created;
      });

      inserted.push({
        id: reg.id,
        formNumber: reg.formNumber,
        fullName: reg.fullName,
        mobileNumber: reg.mobileNumber,
        vehicleNumber,
        formType,
        paymentStatus: reg.paymentStatus
      });
    }

    res.json({
      success: true,
      insertedCount: inserted.length,
      skippedCount: skipped.length,
      inserted,
      skipped,
      message: `${inserted.length} Driver/Helper entries added to 1801-2000 slot${skipped.length ? `, ${skipped.length} skipped` : ''}.`
    });
  } catch (err) {
    console.error('[DriversHelpers] Import error:', err);
    res.status(500).json({ success: false, message: 'Server error importing drivers & helpers: ' + err.message });
  }
});

// 5. Update Form Type (Free <-> Paid) or Vehicle/Slot details for a 1801-2000 Driver/Helper
router.patch('/drivers-helpers/:id', authenticate, async (req, res) => {
  try {
    const reg = await Registration.findByPk(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Record not found' });

    const { formNumber, formType, vehicleNumber, department, vehicleModel, fullName, marathiName, mobileNumber, aadharNumber, bloodGroup } = req.body;
    const dyn = parseDynamicJson(reg.dynamicData);

    if (formNumber !== undefined && Number(formNumber) !== reg.formNumber) {
      const nextNo = parseInt(formNumber, 10);
      if (isNaN(nextNo) || nextNo < DRIVER_SLOT_MIN || nextNo > DRIVER_SLOT_MAX) {
        return res.status(400).json({ success: false, message: 'Form number must be strictly between 1801 and 2000.' });
      }
      const conflict = await Registration.findOne({
        where: { year: reg.year, formNumber: nextNo, id: { [Op.ne]: reg.id } }
      });
      if (conflict) {
        return res.status(400).json({ success: false, message: `Form #${nextNo} is already assigned to ${conflict.fullName}.` });
      }
      reg.formNumber = nextNo;
    }

    if (fullName !== undefined && String(fullName).trim()) reg.fullName = String(fullName).trim();
    if (marathiName !== undefined) reg.marathiName = String(marathiName).trim() || null;
    if (bloodGroup !== undefined) reg.bloodGroup = String(bloodGroup).trim() || null;
    if (aadharNumber !== undefined) {
      const cleanAadhar = String(aadharNumber).replace(/\D/g, '');
      if (cleanAadhar.length !== 12) {
        return res.status(400).json({ success: false, message: 'Aadhar number must be exactly 12 digits.' });
      }
      if (cleanAadhar !== String(reg.idNumber || '').replace(/\D/g, '')) {
        const dup = await Registration.findOne({
          where: { idNumber: cleanAadhar, id: { [Op.ne]: reg.id } }
        });
        if (dup) {
          return res.status(400).json({ success: false, message: `Aadhar ${cleanAadhar} is already registered to ${dup.fullName}.` });
        }
        reg.idNumber = cleanAadhar;
      }
    }
    if (mobileNumber !== undefined) {
      const cleanMob = String(mobileNumber).replace(/\D/g, '').slice(-10);
      if (cleanMob.length !== 10) return res.status(400).json({ success: false, message: 'Mobile number must be 10 digits.' });
      reg.mobileNumber = cleanMob;
    }
    if (vehicleNumber !== undefined) dyn.vehicleNumber = String(vehicleNumber).trim().toUpperCase();
    if (department !== undefined) {
      dyn.department = String(department).trim();
      reg.profession = dyn.department || reg.profession;
    }
    if (vehicleModel !== undefined) dyn.vehicleModel = String(vehicleModel).trim();

    if (formType === 'free' || formType === 'paid') {
      const paidOnlineOrCash = await Payment.findOne({
        where: { registrationId: reg.id, status: 'paid', amount: { [Op.gt]: 0 } }
      });
      if (paidOnlineOrCash && formType === 'free') {
        return res.status(400).json({ success: false, message: 'Cannot switch to Free: devotee already has a paid transaction.' });
      }

      dyn.formType = formType;
      if (formType === 'free') {
        reg.paymentStatus = 'Completed';
        const existingFreePay = await Payment.findOne({ where: { registrationId: reg.id, status: 'paid', amount: 0 } });
        if (!existingFreePay) {
          await Payment.create({
            registrationId: reg.id,
            amount: 0,
            currency: 'INR',
            year: reg.year,
            paymentMode: 'Free Form (Book 1801-2100)',
            couponCode: 'BOOK_1801_2100',
            razorpayOrderId: 'FREE_BOOK_1801_2100',
            razorpayPaymentId: `FREE_DH_${Date.now()}_${reg.formNumber}`,
            status: 'paid'
          });
        }
      } else {
        // Switching to Paid: remove ₹0 free marker if any and mark Pending
        await Payment.destroy({ where: { registrationId: reg.id, amount: 0, status: 'paid' } });
        if (!paidOnlineOrCash) {
          reg.paymentStatus = 'Pending';
        }
      }
    }

    reg.dynamicData = dyn;
    await reg.save();
    res.json({ success: true, message: 'Driver/Helper record updated.', data: reg });
  } catch (err) {
    console.error('[DriversHelpers] Update error:', err);
    res.status(500).json({ success: false, message: 'Server error updating record' });
  }
});

export default router;
