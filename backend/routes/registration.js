import express from 'express';
import jwt from 'jsonwebtoken';
import Registration from '../models/Registration.js';
import Admin from '../models/Admin.js';
import OTP from '../models/OTP.js';
import Prebooking from '../models/Prebooking.js';
import Defaulter from '../models/Defaulter.js';
import Counter from '../models/Counter.js';
import Setting from '../models/Setting.js';
import FormField from '../models/FormField.js';
import sequelize from '../config/database.js';
import whatsappService from '../services/whatsappService.js';
import { io } from '../server.js';
import { getClientIp } from '../utils/clientInfo.js';
import { allocateFormNumber, claimPrebookingFormNumberIfAny, isPrebookingActive, getGlobalReservationExpiry } from '../services/numberAllocator.js';
import { getUnpaidAutoCancelHours, getPaymentExpiryMeta, cancelSingleExpiredRegistration, issueDevoteePaySession } from './payment.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';

// Helper to determine active registration status with automated 7:00 AM IST open transition
export const getEffectiveRegistrationStatus = async () => {
  const statusSetting = await Setting.findByPk('REGISTRATION_STATUS');
  let currentStatus = statusSetting ? statusSetting.value : 'OPEN';

  // If PREBOOKED_ONLY, auto-transition to OPEN at 7:00 AM IST on 1 Dec 2026
  if (currentStatus === 'PREBOOKED_ONLY') {
    const autoOpenTime = new Date('2026-12-01T07:00:00+05:30');
    if (new Date() >= autoOpenTime) {
      currentStatus = 'OPEN';
      Setting.upsert({ key: 'REGISTRATION_STATUS', value: 'OPEN' }).catch(err => {
        console.error('[AutoOpen] Failed to sync Setting to OPEN:', err);
      });
    }
  }
  return currentStatus;
};

const getVerifiedSession = (req) => {
  const cookieHeader = req.headers.cookie || '';
  const adminCookie = cookieHeader.match(/(?:^|;\s*)saibhajan_session=([^;]+)/);
  const passCookie = cookieHeader.match(/(?:^|;\s*)saibhajan_pass_session=([^;]+)/);
  const headerToken = req.header('Authorization')?.replace('Bearer ', '');
  const queryToken = req.query.session || req.query.token;

  const candidates = [
    headerToken,
    queryToken,
    adminCookie ? decodeURIComponent(adminCookie[1]) : null,
    passCookie ? decodeURIComponent(passCookie[1]) : null
  ].filter(Boolean);

  for (const token of candidates) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return decoded;
    } catch {
      // try next candidate
    }
  }
  return null;
};

router.get('/client-info', (req, res) => {
  const ip = getClientIp(req);
  res.json({
    success: true,
    ip,
    userAgent: req.headers['user-agent'] || '',
    acceptLanguage: req.headers['accept-language'] || ''
  });
});

const normalizeAadhar = (val) => String(val || '').replace(/\D/g, '').trim();

const verifyReservedAadhar = async ({ aadharNumber, currentYear, transaction = null }) => {
  const cleanAadhar = normalizeAadhar(aadharNumber);
  if (!/^[0-9]{12}$/.test(cleanAadhar)) {
    return {
      allowed: false,
      status: 400,
      code: 'INVALID_AADHAR',
      message: 'कृपया अचूक १२ अंकी आधार क्रमांक प्रविष्ट करा (Please enter a valid 12-digit Aadhaar Card number).'
    };
  }

  const defaulter = await Defaulter.findOne({ where: { aadharNumber: cleanAadhar }, transaction });
  if (defaulter) {
    return {
      allowed: false,
      status: 403,
      code: 'BLOCKED',
      message: 'हा आधार क्रमांक नोंदणीसाठी प्रतिबंधित आहे. कृपया मंडळाशी संपर्क साधा (This Aadhaar Card number is blocked from registration).'
    };
  }

  const prebooking = await Prebooking.findOne({
    where: { aadharNumber: cleanAadhar, year: currentYear },
    transaction
  });

  if (!prebooking) {
    return {
      allowed: false,
      status: 403,
      code: 'NOT_RESERVED',
      message: 'सध्या नोंदणी फक्त मंडळाकडे आरक्षित (Pre-booked) आधार क्रमांकांसाठीच खुली आहे. हा आधार क्रमांक आरक्षित यादीत आढळला नाही. (Registrations are currently open ONLY for reserved/pre-booked Aadhaar numbers. This Aadhaar number is not in the reserved list.)'
    };
  }

  if (prebooking.isClaimed) {
    const existingReg = await Registration.findOne({
      where: { idNumber: cleanAadhar, year: currentYear },
      attributes: ['id', 'formNumber', 'fullName', 'paymentStatus'],
      transaction
    });
    if (existingReg) {
      if (existingReg.paymentStatus === 'Pending') {
        return {
          allowed: false,
          status: 200,
          hasPendingPayment: true,
          registrationId: existingReg.id,
          formNumber: existingReg.formNumber,
          fullName: existingReg.fullName,
          message: `जय साईराम! आपला फॉर्म (${existingReg.formNumber != null ? `#${existingReg.formNumber} - ` : ''}${existingReg.fullName}) आधीच भरलेला आहे. कृपया शुल्क भरण्यासाठी पेमेंट पानावर जा.`
        };
      }
      if (existingReg.paymentStatus === 'Completed') {
        return {
          allowed: false,
          status: 200,
          alreadyPaid: true,
          registrationId: existingReg.id,
          formNumber: existingReg.formNumber,
          fullName: existingReg.fullName,
          message: `जय साईराम! आपली नोंदणी व पेमेंट (फॉर्म #${existingReg.formNumber}) आधीच यशस्वी पूर्ण झाले आहे!`
        };
      }
    }
    return {
      allowed: false,
      status: 403,
      code: 'ALREADY_CLAIMED',
      message: 'या आधार क्रमांकाची आरक्षित नोंदणी आधीच पूर्ण झाली आहे (This reserved Aadhaar number has already been registered).'
    };
  }

  const globalExpiry = await getGlobalReservationExpiry(transaction);
  if (!isPrebookingActive(prebooking, globalExpiry)) {
    return {
      allowed: false,
      status: 403,
      code: 'EXPIRED',
      message: 'या आधार क्रमांकाच्या आरक्षणाची मुदत संपली आहे (The reservation for this Aadhaar number has expired).'
    };
  }

  return { allowed: true, cleanAadhar, prebooking };
};

// Pre-Check Reserved Aadhaar Gate (used when REGISTRATION_STATUS === 'PREBOOKED_ONLY')
router.post('/check-prebooking', async (req, res) => {
  try {
    const { aadharNumber } = req.body;
    const registrationStatus = await getEffectiveRegistrationStatus();

    if (registrationStatus === 'CLOSED') {
      return res.status(403).json({ success: false, allowed: false, message: 'नोंदणी सध्या बंद आहे (Registrations are currently closed).' });
    }

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    const check = await verifyReservedAadhar({ aadharNumber, currentYear: curYear });
    if (!check.allowed) {
      return res.status(check.status || 403).json({
        success: false,
        allowed: false,
        code: check.code,
        hasPendingPayment: check.hasPendingPayment || false,
        alreadyPaid: check.alreadyPaid || false,
        registrationId: check.registrationId,
        formNumber: check.formNumber,
        fullName: check.fullName,
        message: check.message
      });
    }

    return res.json({
      success: true,
      allowed: true,
      reserved: true,
      formNumber: check.prebooking.formNumber,
      devoteeName: check.prebooking.devoteeName || '',
      mobileNumber: check.prebooking.mobileNumber || '',
      message: `जय साईराम! आपला आरक्षित फॉर्म #${check.prebooking.formNumber} सापडला आहे. कृपया खालील नोंदणी फॉर्म भरा.`
    });
  } catch (err) {
    console.error('Error checking prebooking:', err);
    return res.status(500).json({ success: false, allowed: false, message: 'Server error checking Aadhaar reservation.' });
  }
});

// Smart Auto-Resume: Check if Aadhaar already has a pending or completed registration this year (used in OPEN mode too)
router.get('/check-aadhar', async (req, res) => {
  try {
    const cleanAadhar = normalizeAadhar(req.query.aadhar);
    if (!/^[0-9]{12}$/.test(cleanAadhar)) {
      return res.json({ success: true, exists: false });
    }
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
    const existing = await Registration.findOne({
      where: { idNumber: cleanAadhar, year: curYear }
    });
    if (existing) {
      if (existing.paymentStatus !== 'Completed' && existing.formNumber !== 0) {
        const expiryHours = await getUnpaidAutoCancelHours();
        const expiryMeta = getPaymentExpiryMeta(existing, expiryHours);
        if (expiryMeta.isExpired) {
          const outcome = await cancelSingleExpiredRegistration(existing);
          if (outcome.status === 'cancelled') {
            return res.json({ success: true, exists: false, previousExpired: true });
          }
          if (outcome.status === 'reconciled') {
            await existing.reload();
          }
        }
      }
      return res.json({
        success: true,
        exists: true,
        hasPendingPayment: existing.paymentStatus === 'Pending',
        alreadyPaid: existing.paymentStatus === 'Completed',
        paymentStatus: existing.paymentStatus,
        registrationId: existing.id,
        formNumber: existing.formNumber,
        fullName: existing.fullName
      });
    }
    return res.json({ success: true, exists: false });
  } catch (err) {
    return res.json({ success: true, exists: false });
  }
});

// Smart Auto-Resume: Check if mobile already has a pending or completed registration this year
router.get('/check-mobile', async (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone || String(phone).trim().length !== 10) {
      return res.json({ success: true, exists: false });
    }
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
    const existing = await Registration.findOne({
      where: { mobileNumber: String(phone).trim(), year: curYear }
    });
    if (existing) {
      if (existing.paymentStatus !== 'Completed' && existing.formNumber !== 0) {
        const expiryHours = await getUnpaidAutoCancelHours();
        const expiryMeta = getPaymentExpiryMeta(existing, expiryHours);
        if (expiryMeta.isExpired) {
          const outcome = await cancelSingleExpiredRegistration(existing);
          if (outcome.status === 'cancelled') {
            return res.json({ success: true, exists: false, previousExpired: true });
          }
          if (outcome.status === 'reconciled') {
            await existing.reload();
          }
        }
      }
      return res.json({
        success: true,
        exists: true,
        hasPendingPayment: existing.paymentStatus === 'Pending',
        alreadyPaid: existing.paymentStatus === 'Completed',
        paymentStatus: existing.paymentStatus,
        registrationId: existing.id,
        formNumber: existing.formNumber,
        fullName: existing.fullName
      });
    }
    res.json({ success: true, exists: false });
  } catch (err) {
    res.json({ success: true, exists: false });
  }
});

router.post('/request-otp', async (req, res) => {
  try {
    const { mobileNumber, aadharNumber } = req.body;
    if (!mobileNumber) return res.status(400).json({ success: false, message: 'Mobile number is required' });

    // Smart Auto-Resume: Check if user already has an active registration this year
    const allowMultipleSetting = await Setting.findByPk('ALLOW_MULTIPLE_FORMS_PER_NUMBER');
    const allowMultiple = allowMultipleSetting?.value === 'true';

    if (!allowMultiple) {
      const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
      const existing = await Registration.findOne({
        where: { mobileNumber: String(mobileNumber).trim(), year: curYear }
      });
      if (existing) {
        if (existing.paymentStatus === 'Pending') {
          return res.json({
            success: false,
            hasPendingPayment: true,
            registrationId: existing.id,
            formNumber: existing.formNumber,
            fullName: existing.fullName,
            message: `जय साईराम! आपला फॉर्म (${existing.formNumber != null ? `#${existing.formNumber} - ` : ''}${existing.fullName}) आधीच भरलेला आहे. कृपया शुल्क भरण्यासाठी पेमेंट पानावर जा.`
          });
        }
        if (existing.paymentStatus === 'Completed') {
          return res.json({
            success: false,
            alreadyPaid: true,
            registrationId: existing.id,
            formNumber: existing.formNumber,
            fullName: existing.fullName,
            message: `जय साईराम! आपली नोंदणी व पेमेंट (फॉर्म #${existing.formNumber}) आधीच यशस्वी पूर्ण झाले आहे!`
          });
        }
      }
    }

    // Check Defaulter list & existing Aadhaar registration if aadharNumber is supplied (works in both OPEN and PREBOOKED_ONLY)
    if (aadharNumber) {
      const cleanAadhar = normalizeAadhar(aadharNumber);
      if (cleanAadhar) {
        const defaulter = await Defaulter.findOne({ where: { aadharNumber: cleanAadhar } });
        if (defaulter) {
          return res.status(403).json({ 
            success: false, 
            message: 'This Aadhaar Card number is blocked from registration. Please contact the Mandal administration.' 
          });
        }
        if (/^[0-9]{12}$/.test(cleanAadhar)) {
          const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
          const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
          const existingByAadhar = await Registration.findOne({
            where: { idNumber: cleanAadhar, year: curYear },
            attributes: ['id', 'formNumber', 'fullName', 'paymentStatus']
          });
          if (existingByAadhar) {
            if (existingByAadhar.paymentStatus === 'Pending') {
              return res.json({
                success: false,
                hasPendingPayment: true,
                registrationId: existingByAadhar.id,
                formNumber: existingByAadhar.formNumber,
                fullName: existingByAadhar.fullName,
                message: `जय साईराम! या आधार क्रमांकावर आपला फॉर्म (${existingByAadhar.formNumber != null ? `#${existingByAadhar.formNumber} - ` : ''}${existingByAadhar.fullName}) आधीच भरलेला आहे. कृपया शुल्क भरण्यासाठी पेमेंट पानावर जा.`
              });
            }
            if (existingByAadhar.paymentStatus === 'Completed') {
              return res.json({
                success: false,
                alreadyPaid: true,
                registrationId: existingByAadhar.id,
                formNumber: existingByAadhar.formNumber,
                fullName: existingByAadhar.fullName,
                message: `जय साईराम! या आधार क्रमांकावर आपली नोंदणी व पेमेंट (फॉर्म #${existingByAadhar.formNumber}) आधीच यशस्वी पूर्ण झाले आहे!`
              });
            }
          }
        }
      }
    }

    // Check REGISTRATION_STATUS
    const registrationStatus = await getEffectiveRegistrationStatus();

    if (registrationStatus === 'CLOSED') {
      return res.status(403).json({ success: false, message: 'Registrations are currently closed.' });
    }

    if (registrationStatus === 'PREBOOKED_ONLY') {
      const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
      const check = await verifyReservedAadhar({ aadharNumber, currentYear: curYear });
      if (!check.allowed) {
        return res.status(check.status || 403).json({
          success: false,
          requiresReservedAadhar: true,
          code: check.code,
          hasPendingPayment: check.hasPendingPayment || false,
          alreadyPaid: check.alreadyPaid || false,
          registrationId: check.registrationId,
          formNumber: check.formNumber,
          fullName: check.fullName,
          message: check.message
        });
      }
    }

    // 10-Minute Cooldown Check: Do not send immediate one after one OTP (Must wait 10 minutes)
    const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes (600,000 ms)
    const recentOtp = await OTP.findOne({
      where: { mobileNumber },
      order: [['createdAt', 'DESC']]
    });

    if (recentOtp && recentOtp.createdAt) {
      const elapsedMs = Date.now() - new Date(recentOtp.createdAt).getTime();
      if (elapsedMs < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsedMs) / 1000);
        const remainingMinutes = Math.ceil(remainingSeconds / 60);
        return res.status(429).json({
          success: false,
          cooldown: true,
          remainingSeconds,
          message: `कृपया प्रतीक्षा करा. पुढील ओटीपी ${remainingMinutes} मिनिटांनंतर पाठवता येईल (Please wait ${remainingMinutes} min before requesting another OTP).`
        });
      }
    }

    // Generate secure 6-digit random numeric OTP for each user
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Send WhatsApp OTP via WhatsApp Business API
    console.log(`[WhatsApp] Sending OTP ${otpCode} to ${mobileNumber}`);
    try {
      await whatsappService.sendOTP(mobileNumber, otpCode);
    } catch (err) {
      console.warn(`[WhatsApp] Failed to send OTP to ${mobileNumber}:`, err?.message || err);
    }

    await OTP.create({ mobileNumber, otp: otpCode, expiresAt });
    res.json({ success: true, message: 'OTP sent successfully to your WhatsApp number' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { mobileNumber, otp } = req.body;
    if (!mobileNumber || !otp) {
      return res.status(400).json({ success: false, message: 'Mobile number and OTP are required' });
    }

    const cleanOtp = String(otp).trim();
    const isDefaultOtp = (cleanOtp === '818283');
    let validOtp = null;
    if (!isDefaultOtp) {
      validOtp = await OTP.findOne({
        where: { mobileNumber, otp: cleanOtp },
        order: [['createdAt', 'DESC']]
      });
    }

    if (!isDefaultOtp && (!validOtp || validOtp.expiresAt < new Date())) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid or expired OTP (अवैध किंवा मुदत संपलेला ओटीपी. कृपया व्हॉट्सॲपवर आलेला योग्य कोड प्रविष्ट करा).' 
      });
    }

    res.json({ success: true, message: 'OTP verified successfully (ओटीपी पडताळणी यशस्वी).' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ success: false, message: 'Server error verifying OTP' });
  }
});

router.get('/form-fields', async (req, res) => {
  try {
    const fields = await FormField.findAll({ order: [['order', 'ASC']] });
    res.json({ success: true, data: fields });
  } catch (error) {
    console.error('Error fetching form fields:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/status', async (req, res) => {
  try {
    const registrationStatus = await getEffectiveRegistrationStatus();
    const termsSetting = await Setting.findByPk('TERMS_AND_CONDITIONS');
    const endDateSetting = await Setting.findByPk('REGISTRATION_END_DATE');
    const reservationExpirySetting = await Setting.findByPk('RESERVATION_EXPIRY_DATE');

    // When in PREBOOKED_ONLY mode, the deadline timer matches RESERVATION_EXPIRY_DATE (7:00 AM morning)
    const effectiveEndDate = registrationStatus === 'PREBOOKED_ONLY'
      ? (reservationExpirySetting?.value || '2026-12-01T07:00:00+05:30')
      : (endDateSetting?.value || '2026-12-21T06:00:00+05:30');

    res.json({ 
      success: true, 
      status: registrationStatus,
      terms: termsSetting ? termsSetting.value : '',
      endDate: effectiveEndDate,
      reservationExpiry: reservationExpirySetting ? reservationExpirySetting.value : null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/count', async (req, res) => {
  try {
    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const defaultYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
    
    const filterYear = year ? parseInt(year, 10) : defaultYear;

    const count = await Registration.count({
      where: { year: filterYear }
    });
    res.json({ success: true, count });
  } catch (error) {
    console.error('Error fetching registration count:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  // Before opening the registration transaction, immediately release any >24h expired unpaid form for this Aadhaar
  try {
    const incomingAadhar = normalizeAadhar(req.body?.dynamicData?.idNumber || req.body?.idNumber || '');
    if (/^[0-9]{12}$/.test(incomingAadhar)) {
      const yearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const curYr = yearSetting ? parseInt(yearSetting.value, 10) : new Date().getFullYear();
      const staleReg = await Registration.findOne({ where: { idNumber: incomingAadhar, year: curYr } });
      if (staleReg && staleReg.paymentStatus !== 'Completed' && staleReg.formNumber !== 0) {
        const expiryHours = await getUnpaidAutoCancelHours();
        if (getPaymentExpiryMeta(staleReg, expiryHours).isExpired) {
          await cancelSingleExpiredRegistration(staleReg);
        }
      }
    }
  } catch (cleanupErr) {
    console.warn('[Registration] Pre-check expired unpaid cleanup warning:', cleanupErr.message);
  }

  const transaction = await sequelize.transaction();
  try {
    const { mobileNumber, otp, dynamicData, volunteerId, isSaiBaba, browserConfig, ...formData } = req.body;

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    // Capture Real Client IP and Browser Configuration
    const clientIp = getClientIp(req);
    const userAgentHeader = req.headers['user-agent'] || '';
    const incomingBrowserConfig = browserConfig || dynamicData?.browserConfig || {};

    const fullBrowserConfig = {
      ...incomingBrowserConfig,
      clientIp: clientIp || incomingBrowserConfig.clientIp || '',
      ip: clientIp || incomingBrowserConfig.clientIp || '',
      serverUserAgent: userAgentHeader,
      acceptLanguage: req.headers['accept-language'] || '',
      secChUa: req.headers['sec-ch-ua'] || '',
      secChUaPlatform: req.headers['sec-ch-ua-platform'] || '',
      secChUaMobile: req.headers['sec-ch-ua-mobile'] || '',
      capturedAt: new Date().toISOString()
    };

    let registration;

    if (isSaiBaba || Number(formData?.formNumber) === 0) {
      await transaction.rollback();
      return res.status(403).json({
        success: false,
        message: 'Shri Sai Baba Form 0 is permanently reserved and locked. Public submissions are completely disabled.'
      });
    }

    // Gate Check: REGISTRATION_STATUS
    const registrationStatus = await getEffectiveRegistrationStatus();

    if (registrationStatus === 'CLOSED') {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Registrations are currently closed.' });
    }

    if (registrationStatus === 'PREBOOKED_ONLY') {
      const rawAadhar = normalizeAadhar(dynamicData?.idNumber || formData.idNumber || '');
      const check = await verifyReservedAadhar({ aadharNumber: rawAadhar, currentYear, transaction });
      if (!check.allowed) {
        await transaction.rollback();
        return res.status(check.status || 403).json({
          success: false,
          code: check.code,
          hasPendingPayment: check.hasPendingPayment || false,
          alreadyPaid: check.alreadyPaid || false,
          registrationId: check.registrationId,
          formNumber: check.formNumber,
          fullName: check.fullName,
          message: check.message
        });
      }
    }

    // 1. Verify OTP (818283 is permanent default OTP)
    const isDefaultOtp = (String(otp).trim() === '818283');
    let validOtp = null;
    if (!isDefaultOtp) {
      validOtp = await OTP.findOne({
        where: { mobileNumber, otp },
        order: [['createdAt', 'DESC']]
      });
    }

    if (!isDefaultOtp && (!validOtp || validOtp.expiresAt < new Date())) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    // 2. Check Multiple Forms setting
    const allowMultipleSetting = await Setting.findByPk('ALLOW_MULTIPLE_FORMS_PER_NUMBER');
    const allowMultiple = allowMultipleSetting?.value === 'true';

    if (!allowMultiple) {
      const existing = await Registration.findOne({
        where: { mobileNumber, year: currentYear },
        transaction
      });
      if (existing) {
        await transaction.rollback();
        if (existing.paymentStatus === 'Pending') {
          const payToken = issueDevoteePaySession(req, res, existing);
          return res.status(200).json({ 
            success: false, 
            hasPendingPayment: true,
            registrationId: existing.id,
            formNumber: existing.formNumber,
            fullName: existing.fullName,
            payToken,
            message: `आपला फॉर्म (${existing.formNumber != null ? `#${existing.formNumber} - ` : ''}${existing.fullName}) आधीच भरलेला आहे. कृपया शुल्क भरण्यासाठी पेमेंट पानावर जा.` 
          });
        }
        if (existing.paymentStatus === 'Completed') {
          return res.status(200).json({ 
            success: false, 
            alreadyPaid: true,
            registrationId: existing.id,
            formNumber: existing.formNumber,
            fullName: existing.fullName,
            message: `आपली नोंदणी व पेमेंट (फॉर्म #${existing.formNumber}) आधीच यशस्वी पूर्ण झाले आहे!` 
          });
        }
        return res.status(400).json({ success: false, message: 'Mobile number already registered for a form.' });
      }
    }

    // 3. Determine formNumber (Prebooked or Counter)
    let assignedFormNumber;
    
    const aadharNumber = normalizeAadhar(dynamicData?.idNumber || formData.idNumber || '');
    if (!isSaiBaba && aadharNumber) {
      formData.idNumber = aadharNumber;
    }

    // Check Defaulter list
    if (!isSaiBaba && aadharNumber) {
      const defaulter = await Defaulter.findOne({ where: { aadharNumber } });
      if (defaulter) {
        await transaction.rollback();
        return res.status(403).json({ 
          success: false, 
          message: 'This Aadhaar Card number is blocked from registration. Please contact the Mandal administration.' 
        });
      }
    }

    // Validate 12-digit Aadhaar, mandatory Marathi Name & Guardian details + check if Aadhaar is already registered this year
    if (!isSaiBaba) {
      const submittedMarathiName = String(formData.marathiName || dynamicData?.marathiName || '').trim();
      if (!submittedMarathiName) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'कृपया मराठीत पूर्ण नाव प्रविष्ट करा (Marathi Name is mandatory for ID card).'
        });
      }
      formData.marathiName = submittedMarathiName;

      if (!aadharNumber || !/^[0-9]{12}$/.test(aadharNumber)) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Aadhaar Card Number must be exactly 12 digits.' });
      }

      const existingByAadhar = await Registration.findOne({
        where: { idNumber: aadharNumber, year: currentYear },
        transaction
      });
      if (existingByAadhar) {
        await transaction.rollback();
        if (existingByAadhar.paymentStatus === 'Pending') {
          const payToken = issueDevoteePaySession(req, res, existingByAadhar);
          return res.status(200).json({
            success: false,
            hasPendingPayment: true,
            registrationId: existingByAadhar.id,
            formNumber: existingByAadhar.formNumber,
            fullName: existingByAadhar.fullName,
            payToken,
            message: `या आधार क्रमांकावर आपला फॉर्म (${existingByAadhar.formNumber != null ? `#${existingByAadhar.formNumber} - ` : ''}${existingByAadhar.fullName}) आधीच भरलेला आहे. कृपया शुल्क भरण्यासाठी पेमेंट पानावर जा.`
          });
        }
        if (existingByAadhar.paymentStatus === 'Completed') {
          return res.status(200).json({
            success: false,
            alreadyPaid: true,
            registrationId: existingByAadhar.id,
            formNumber: existingByAadhar.formNumber,
            fullName: existingByAadhar.fullName,
            message: `या आधार क्रमांकावर आपली नोंदणी व पेमेंट (फॉर्म #${existingByAadhar.formNumber}) आधीच यशस्वी पूर्ण झाले आहे!`
          });
        }
        return res.status(400).json({ success: false, message: 'हा आधार क्रमांक आधीच नोंदणीकृत आहे (Aadhaar number already registered).' });
      }

      if (!formData.guardianName || !String(formData.guardianName).trim() ||
          !formData.guardianRelationship || !String(formData.guardianRelationship).trim() ||
          !formData.guardianMobileNumber || !String(formData.guardianMobileNumber).trim()) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Guardian Details (Name, Relationship, Mobile Number) are mandatory.' });
      }

      const guardianMobile = String(formData.guardianMobileNumber).trim();
      if (!/^[0-9]{10}$/.test(guardianMobile)) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Guardian WhatsApp / Mobile number must be 10 digits.' });
      }
    }
    
    // Payment-First ID Allocation:
    // - Form #0 for Shri Sai Baba
    // - When PREBOOKED_ONLY: strictly claim active prebooked number
    // - When OPEN: if Aadhaar matches an active reserved prebooking, claim its reserved number;
    //   otherwise leave formNumber = null so unpaid/abandoned forms NEVER block any ID!
    //   The real serial formNumber is allocated atomically upon successful payment.
    if (isSaiBaba) {
      assignedFormNumber = 0;
    } else if (registrationStatus === 'PREBOOKED_ONLY') {
      assignedFormNumber = await allocateFormNumber({
        aadharNumber,
        currentYear,
        isSaiBaba: false,
        prebookedOnly: true,
        transaction
      });
    } else {
      assignedFormNumber = await claimPrebookingFormNumberIfAny({
        aadharNumber,
        currentYear,
        transaction
      });
    }

    if (volunteerId) {
      // Find the existing volunteer placeholder
      registration = await Registration.findOne({
        where: { id: volunteerId, isVolunteerForm: true },
        transaction
      });
      if (!registration) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Invalid or expired volunteer link.' });
      }
      
      // Update placeholder
      await registration.update({
        ...formData,
        mobileNumber,
        formNumber: assignedFormNumber,
        year: currentYear,
        ipAddress: clientIp,
        userAgent: userAgentHeader || incomingBrowserConfig.userAgent || '',
        browserConfig: fullBrowserConfig,
        dynamicData: {
          ...(dynamicData || {}),
          medicalHistory: formData.medicalHistory || dynamicData?.medicalHistory || '',
          submissionIp: clientIp,
          browserConfig: fullBrowserConfig
        },
        status: 'Approved',
        paymentStatus: 'Pending'
      }, { transaction });
    } else {
      // 4. Create new Registration
      registration = await Registration.create({
        ...formData,
        mobileNumber,
        formNumber: assignedFormNumber,
        year: currentYear,
        ipAddress: clientIp,
        userAgent: userAgentHeader || incomingBrowserConfig.userAgent || '',
        browserConfig: fullBrowserConfig,
        dynamicData: {
          ...(dynamicData || {}),
          medicalHistory: formData.medicalHistory || dynamicData?.medicalHistory || '',
          submissionIp: clientIp,
          browserConfig: fullBrowserConfig
        },
        status: 'Approved',
        paymentStatus: 'Pending'
      }, { transaction });
    }

    await transaction.commit();

    // 5. Devotee & Guardian WhatsApp confirmations are dispatched AFTER payment completion in services/notifications.js
    // Suppressed here to avoid misleading devotees that registration is complete before payment is received.
    // (Receipt & confirmed ID card dispatched upon successful payment)

    // 6. Emit updated count via Socket.io
    try {
      const totalCount = await Registration.count({ where: { year: currentYear } });
      io.emit('registrationCountUpdate', totalCount);
    } catch (err) {
      console.error("Failed to emit registration count update:", err);
    }

    const payToken = !isSaiBaba ? issueDevoteePaySession(req, res, registration) : null;
    res.status(201).json({ success: true, data: registration, payToken });
  } catch (error) {
    await transaction.rollback();
    if (error.code === 'PREBOOKED_ONLY_VIOLATION') {
      return res.status(403).json({
        success: false,
        message: 'सध्या नोंदणी फक्त आरक्षित (Pre-booked) आधार क्रमांकांसाठीच खुली आहे. (Registrations are currently open only for reserved Aadhaar numbers.)'
      });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'ID number already registered.' });
    }
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.get('/', async (req, res) => {
  try {
    // Strictly require valid Admin session to list registrations
    const session = getVerifiedSession(req);
    if (!session || session.scope === 'devotee_download') {
      return res.status(401).json({ success: false, message: 'Admin authentication required.' });
    }

    const { year } = req.query;
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const defaultYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
    
    const filterYear = year ? parseInt(year, 10) : defaultYear;

    const registrations = await Registration.findAll({
      where: { year: filterYear },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: registrations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    let registration;
    const reqId = req.params.id ? req.params.id.toLowerCase() : '';
    const isOmSymbolicForm = (reqId === '0' || reqId === 'saibaba' || reqId === 'om' || reqId === 'form-om');

    if (isOmSymbolicForm) {
      const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();
      registration = await Registration.findOne({
        where: { formNumber: 0, year: currentYear }
      });
      if (!registration) {
        registration = await Registration.findOne({
          where: { formNumber: 0 },
          order: [['year', 'DESC']]
        });
      }
    } else {
      registration = await Registration.findByPk(req.params.id);
    }

    // Require valid Admin session OR scoped Devotee pass session for all non-Form-0 registrations
    let isAdminSession = false;
    const requireAdminMode = req.query.admin === 'true';
    const session = getVerifiedSession(req);
    const hasAdminToken = Boolean(session && session.scope !== 'devotee_download');

    if (requireAdminMode) {
      if (!hasAdminToken) {
        return res.status(401).json({ success: false, message: 'Admin authentication required.' });
      }
      isAdminSession = true;
    } else if (!isOmSymbolicForm && (!registration || registration.formNumber !== 0)) {
      if (!session) {
        return res.status(401).json({ success: false, message: 'Session authentication required to view registration form.' });
      }
      if (session.scope === 'devotee_download') {
        if (!registration || Number(session.registrationId) !== Number(registration.id)) {
          return res.status(403).json({ success: false, message: 'Access denied for this registration form.' });
        }
      } else {
        isAdminSession = true;
      }
    } else {
      isAdminSession = hasAdminToken;
    }

    // Sync HttpOnly admin upload cookie when an admin Bearer token is presented so form images load cleanly
    if (isAdminSession) {
      const bearerToken = req.header('Authorization')?.replace('Bearer ', '');
      if (bearerToken && !(req.headers.cookie || '').includes('saibhajan_session=')) {
        const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
        res.cookie('saibhajan_session', bearerToken, {
          httpOnly: true,
          secure: isHttps,
          sameSite: 'lax',
          path: '/',
          maxAge: 7 * 24 * 60 * 60 * 1000
        });
      }
    }

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const bhandaraDateSetting = await Setting.findByPk('BHANDARA_DATE');
    const padyatraStartSetting = await Setting.findByPk('PADYATRA_START_DATE');

    const fullReg = registration.toJSON ? registration.toJSON() : { ...registration };
    // For non-admin devotee receipt sessions (not Form 0), return ONLY receipt-safe fields (strip Aadhaar/address/PII)
    const regData = (isAdminSession || fullReg.formNumber === 0)
      ? fullReg
      : {
          id: fullReg.id,
          formNumber: fullReg.formNumber,
          fullName: fullReg.fullName,
          marathiName: fullReg.marathiName,
          status: fullReg.status,
          paymentStatus: fullReg.paymentStatus,
          year: fullReg.year,
          createdAt: fullReg.createdAt,
          cashCollectorId: fullReg.cashCollectorId,
          cashCollectorName: fullReg.cashCollectorName
        };

    regData.eventConfig = {
      bhandaraDate: bhandaraDateSetting ? bhandaraDateSetting.value : 'शनिवार दि. ९ जानेवारी २०२७',
      padyatraStartDate: padyatraStartSetting ? padyatraStartSetting.value : 'बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता'
    };

    // Attach direct PDF download URLs for immediate post-payment / verified session download (no OTP re-prompt)
    if (fullReg.paymentStatus === 'Completed' && fullReg.formNumber > 0) {
      const qToken = req.query.session || req.query.token;
      const suffix = qToken ? `?session=${encodeURIComponent(String(qToken))}` : '';
      regData.receiptPdfUrl = `/uploads/Receipt_${fullReg.formNumber}.pdf${suffix}`;
      regData.idCardPdfUrl = `/uploads/ID_Card_${fullReg.formNumber}.pdf${suffix}`;
    }

    // Determine which signatory signature and Marathi name to show
    let signatory = null;

    // 1. If collected in cash by a specific cashier:
    if (regData.cashCollectorId) {
      signatory = await Admin.findByPk(regData.cashCollectorId);
    }
    if (!signatory && regData.cashCollectorName) {
      signatory = await Admin.findOne({ where: { name: regData.cashCollectorName } });
    }

    // 2. If website submission (or collector not found), use DEFAULT_CASHIER_ID setting:
    if (!signatory) {
      const defaultCashierSetting = await Setting.findByPk('DEFAULT_CASHIER_ID');
      if (defaultCashierSetting && defaultCashierSetting.value) {
        signatory = await Admin.findByPk(defaultCashierSetting.value);
      }
    }

    // 3. Fallback to Manish Parab:
    if (!signatory) {
      signatory = await Admin.findOne({ where: { name: 'Manish Parab' } });
    }

    if (signatory) {
      regData.collectorSignatureUrl = signatory.signatureUrl || '/vasul_karnara_signature.png';
      regData.collectorMarathiName = signatory.marathiName || signatory.name || 'मनिष परब';
      regData.collectorName = signatory.name;
    } else {
      regData.collectorSignatureUrl = '/vasul_karnara_signature.png';
      regData.collectorMarathiName = 'मनिष परब';
    }

    res.json({ success: true, data: regData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

export default router;
