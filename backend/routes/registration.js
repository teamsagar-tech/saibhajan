import express from 'express';
import Registration from '../models/Registration.js';
import OTP from '../models/OTP.js';
import Prebooking from '../models/Prebooking.js';
import Counter from '../models/Counter.js';
import Setting from '../models/Setting.js';
import FormField from '../models/FormField.js';
import sequelize from '../config/database.js';
import whatsappService from '../services/whatsappService.js';

const router = express.Router();

router.post('/request-otp', async (req, res) => {
  try {
    const { mobileNumber } = req.body;
    if (!mobileNumber) return res.status(400).json({ success: false, message: 'Mobile number is required' });

    // Check REGISTRATION_STATUS
    const statusSetting = await Setting.findByPk('REGISTRATION_STATUS');
    const registrationStatus = statusSetting ? statusSetting.value : 'OPEN';

    if (registrationStatus === 'CLOSED') {
      return res.status(403).json({ success: false, message: 'Registrations are currently closed.' });
    }

    if (registrationStatus === 'PREBOOKED_ONLY') {
      // Check if mobile number is in Prebookings
      const prebooked = await Prebooking.findOne({ where: { mobileNumber } });
      if (!prebooked) {
        return res.status(403).json({ success: false, message: 'Registrations are currently only open for reserved/pre-booked numbers.' });
      }
    }

    const otpCode = Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit OTP
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Send WhatsApp OTP
    console.log(`[WhatsApp] Sending OTP ${otpCode} to ${mobileNumber}`);
    const whatsappResult = await whatsappService.sendOTP(mobileNumber, otpCode);
    
    if (!whatsappResult) {
      console.warn(`[WhatsApp] Failed to send OTP to ${mobileNumber}. Check WABA configuration.`);
    }

    await OTP.create({ mobileNumber, otp: otpCode, expiresAt });
    res.json({ success: true, message: 'OTP sent successfully' });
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
    res.json({ 
      success: true, 
      status: statusSetting ? statusSetting.value : 'OPEN',
      terms: termsSetting ? termsSetting.value : ''
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { mobileNumber, otp, dynamicData, volunteerId, ...formData } = req.body;

    // 1. Verify OTP
    const validOtp = await OTP.findOne({
      where: { mobileNumber, otp },
      order: [['createdAt', 'DESC']]
    });

    if (!validOtp || validOtp.expiresAt < new Date()) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    // 2. Check Multiple Forms setting
    const allowMultipleSetting = await Setting.findByPk('ALLOW_MULTIPLE_FORMS_PER_NUMBER');
    const allowMultiple = allowMultipleSetting?.value === 'true';

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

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
    
    const prebooking = await Prebooking.findOne({
      where: { mobileNumber, year: currentYear, isClaimed: false },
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

    let registration;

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
        dynamicData: dynamicData || {},
        status: 'Pending Approval'
      }, { transaction });
    } else {
      // 4. Create new Registration
      registration = await Registration.create({
        ...formData,
        mobileNumber,
        formNumber: assignedFormNumber,
        year: currentYear,
        dynamicData: dynamicData || {}
      }, { transaction });
    }

    await transaction.commit();

    // 5. Trigger WhatsApp Notification asynchronously
    try {
      const participantName = formData.fullName || formData.name || 'Participant';
      whatsappService.sendRegistrationSuccess(mobileNumber, participantName, assignedFormNumber)
        .catch(err => console.error("Async WhatsApp error:", err));
    } catch (waErr) {
      console.error("Failed to enqueue WhatsApp message:", waErr);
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

export default router;
