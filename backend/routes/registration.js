import express from 'express';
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

const router = express.Router();

router.get('/client-info', (req, res) => {
  const ip = getClientIp(req);
  res.json({
    success: true,
    ip,
    userAgent: req.headers['user-agent'] || '',
    acceptLanguage: req.headers['accept-language'] || ''
  });
});

router.post('/request-otp', async (req, res) => {
  try {
    const { mobileNumber, aadharNumber } = req.body;
    if (!mobileNumber) return res.status(400).json({ success: false, message: 'Mobile number is required' });

    // Check Defaulter list if aadharNumber is supplied
    if (aadharNumber) {
      const cleanAadhar = String(aadharNumber).trim();
      const defaulter = await Defaulter.findOne({ where: { aadharNumber: cleanAadhar } });
      if (defaulter) {
        return res.status(403).json({ 
          success: false, 
          message: 'This Aadhaar Card number is blocked from registration. Please contact the Mandal administration.' 
        });
      }
    }

    // Check REGISTRATION_STATUS
    const statusSetting = await Setting.findByPk('REGISTRATION_STATUS');
    const registrationStatus = statusSetting ? statusSetting.value : 'OPEN';

    if (registrationStatus === 'CLOSED') {
      return res.status(403).json({ success: false, message: 'Registrations are currently closed.' });
    }

    if (registrationStatus === 'PREBOOKED_ONLY') {
      if (!aadharNumber) {
        return res.status(400).json({ success: false, message: 'Please provide Aadhaar Card Number first to check Pre-Booking status.' });
      }
      // Check if aadhaar number is in Prebookings
      const prebooked = await Prebooking.findOne({ where: { aadharNumber } });
      if (!prebooked) {
        return res.status(403).json({ success: false, message: 'Registrations are currently only open for reserved/pre-booked numbers.' });
      }
    }

    const otpCode = '818283'; // Default OTP requested: 818283
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Send WhatsApp OTP (non-blocking)
    console.log(`[WhatsApp] Sending OTP ${otpCode} to ${mobileNumber}`);
    whatsappService.sendOTP(mobileNumber, otpCode).catch(err => {
      console.warn(`[WhatsApp] Failed to send OTP to ${mobileNumber}:`, err?.message || err);
    });

    await OTP.create({ mobileNumber, otp: otpCode, expiresAt });
    res.json({ success: true, message: 'OTP sent successfully', otp: otpCode });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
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
    const statusSetting = await Setting.findByPk('REGISTRATION_STATUS');
    const termsSetting = await Setting.findByPk('TERMS_AND_CONDITIONS');
    const endDateSetting = await Setting.findByPk('REGISTRATION_END_DATE');
    res.json({ 
      success: true, 
      status: statusSetting ? statusSetting.value : 'OPEN',
      terms: termsSetting ? termsSetting.value : '',
      endDate: endDateSetting ? endDateSetting.value : null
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

    if (isSaiBaba) {
      // Form 0 for Shri Sai Baba
      // No OTP verification, no mobile/email restriction, no notification sent
      const safeIdNumber = formData.idNumber || dynamicData?.idNumber || `SAIBABA-0-${currentYear}`;
      const safeMobile = mobileNumber || formData.mobileNumber || '0000000000';
      const safeFullName = formData.fullName || 'Shri Sainath Maharaj';
      const safeMarathiName = formData.marathiName || 'श्री साईनाथ महाराज';
      const safeDob = (formData.dateOfBirth && typeof formData.dateOfBirth === 'string' && formData.dateOfBirth.trim() !== '') ? formData.dateOfBirth : '1838-09-28';
      const safeBloodGroup = (formData.bloodGroup && typeof formData.bloodGroup === 'string' && formData.bloodGroup.trim() !== '') ? formData.bloodGroup : 'Universal';
      const safeAddress = formData.address || 'श्री साईबाबा संस्थान समाधी मंदिर, मु. पो. शिर्डी, ता. राहाता, जि. अहमदनगर - ४२३१०९ / श्री साईभजन सांस्कृतिक मंडळ, २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८';
      const safeProfession = formData.profession || 'ईश्वर सेवा व मार्गदर्शन (Divine Guide & Universal Seva)';
      const safeIdProofType = formData.idProofType || 'Special';

      const saiData = {
        ...formData,
        fullName: safeFullName,
        marathiName: safeMarathiName,
        mobileNumber: safeMobile,
        idNumber: safeIdNumber,
        idProofType: safeIdProofType,
        dateOfBirth: safeDob,
        bloodGroup: safeBloodGroup,
        address: safeAddress,
        profession: safeProfession,
        formNumber: 0,
        year: currentYear,
        ipAddress: clientIp,
        userAgent: userAgentHeader || incomingBrowserConfig.userAgent || '',
        browserConfig: fullBrowserConfig,
        dynamicData: {
          ...(dynamicData || {}),
          submissionIp: clientIp,
          browserConfig: fullBrowserConfig
        },
        status: 'Approved',
        paymentStatus: 'Completed'
      };

      // Check if Form 0 already exists for this year
      const existingSai = await Registration.findOne({
        where: { formNumber: 0, year: currentYear },
        transaction
      });

      if (existingSai) {
        await existingSai.update(saiData, { transaction });
        registration = existingSai;
      } else {
        registration = await Registration.create(saiData, { transaction });
      }

      await transaction.commit();

      // Emit updated count via Socket.io
      try {
        const totalCount = await Registration.count({ where: { year: currentYear } });
        io.emit('registrationCountUpdate', totalCount);
      } catch (err) {
        console.error("Failed to emit registration count update:", err);
      }

      return res.status(201).json({ success: true, data: registration });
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
        return res.status(400).json({ success: false, message: 'Mobile number already registered for a form.' });
      }
    }

    // 3. Determine formNumber (Prebooked or Counter)
    let assignedFormNumber;
    
    const aadharNumber = String(dynamicData?.idNumber || formData.idNumber || '').trim();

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

    // Validate 12-digit Aadhaar & Guardian details
    if (!isSaiBaba) {
      if (!aadharNumber || !/^[0-9]{12}$/.test(aadharNumber)) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Aadhaar Card Number must be exactly 12 digits.' });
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
    
    const prebooking = await Prebooking.findOne({
      where: { aadharNumber: aadharNumber || '', year: currentYear, isClaimed: false },
      transaction
    });

    if (prebooking) {
      assignedFormNumber = prebooking.formNumber;
      prebooking.isClaimed = true;
      await prebooking.save({ transaction });
    } else {
      // Get from counter
      let counter = await Counter.findByPk(currentYear, { transaction, lock: true });
      if (!counter) {
        counter = await Counter.create({ year: currentYear, seq: 1 }, { transaction });
      }
      assignedFormNumber = counter.seq;
      counter.seq += 1;
      await counter.save({ transaction });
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
        status: 'Pending Approval'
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
        }
      }, { transaction });
    }

    await transaction.commit();

    // 5. Trigger WhatsApp Notification asynchronously to Devotee and Guardian
    try {
      const participantName = formData.fullName || formData.name || 'Participant';
      whatsappService.sendRegistrationSuccess(mobileNumber, participantName, assignedFormNumber)
        .catch(err => console.error("Async WhatsApp devotee error:", err));

      if (formData.guardianMobileNumber) {
        whatsappService.sendGuardianConfirmation(
          formData.guardianMobileNumber,
          participantName,
          assignedFormNumber
        ).catch(err => console.error("Async WhatsApp guardian error:", err));
      }
    } catch (waErr) {
      console.error("Failed to enqueue WhatsApp message:", waErr);
    }

    // 6. Emit updated count via Socket.io
    try {
      const totalCount = await Registration.count({ where: { year: currentYear } });
      io.emit('registrationCountUpdate', totalCount);
    } catch (err) {
      console.error("Failed to emit registration count update:", err);
    }

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    await transaction.rollback();
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'ID number already registered.' });
    }
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.get('/', async (req, res) => {
  try {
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
    if (reqId === '0' || reqId === 'saibaba' || reqId === 'om' || reqId === 'form-om') {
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
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const bhandaraDateSetting = await Setting.findByPk('BHANDARA_DATE');
    const padyatraStartSetting = await Setting.findByPk('PADYATRA_START_DATE');

    const regData = registration.toJSON ? registration.toJSON() : { ...registration };
    regData.eventConfig = {
      bhandaraDate: bhandaraDateSetting ? bhandaraDateSetting.value : 'शनिवार दि. ९ जानेवारी २०२७',
      padyatraStartDate: padyatraStartSetting ? padyatraStartSetting.value : 'बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता'
    };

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
