import express from 'express';
import { Op } from 'sequelize';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import sequelize from '../config/database.js';
import Payment from '../models/Payment.js';
import Registration from '../models/Registration.js';
import Prebooking from '../models/Prebooking.js';
import Attendance from '../models/Attendance.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import Donation from '../models/Donation.js';
import OTP from '../models/OTP.js';
import iciciPaymentService from '../services/iciciPaymentService.js';
import { syncToGoogleSheets } from '../services/sheets.js';
import { generateIDCardAndReceipt } from '../services/pdf.js';
import { sendNotifications } from '../services/notifications.js';
import { getCurrentRegistrationFee } from '../services/feeService.js';
import whatsappService from '../services/whatsappService.js';
import { generateDevoteeIDCard, generateReceiptPDF } from '../services/receiptEmailService.js';
import { assignFormNumberOnPayment } from '../services/numberAllocator.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';

const normalizeTenDigit = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(-10);
  return digits;
};

const parseCookies = (req) => {
  const out = {};
  const header = req.headers?.cookie || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
};

export const issueDevoteePaySession = (req, res, registration) => {
  const token = jwt.sign(
    {
      scope: 'devotee_payment',
      registrationId: registration.id
    },
    JWT_SECRET,
    { expiresIn: '30m' }
  );
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('saibhajan_pay_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 60 * 1000
  });
  return token;
};

const hasValidPayAccess = (req, registrationId) => {
  if (!registrationId) return false;
  const cookies = parseCookies(req);
  const payHeader = req.header('x-pay-token');
  const payQuery = req.query?.payToken;
  const authHeader = req.header('Authorization')?.replace(/^Bearer\s+/i, '').trim();

  const candidates = [
    payHeader,
    payQuery,
    cookies.saibhajan_pay_session,
    cookies.saibhajan_session,
    cookies.adminToken,
    authHeader
  ].filter(Boolean);

  for (const token of candidates) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.scope === 'devotee_payment') {
        if (String(decoded.registrationId) === String(registrationId)) {
          return true;
        }
        continue;
      }
      if (decoded.scope === 'devotee_download' || decoded.scope === 'whatsapp_id_card') {
        continue;
      }
      if (decoded.id || decoded.username || decoded.role) {
        return true;
      }
    } catch {
      // try next candidate
    }
  }
  return false;
};

const issueDevoteePassSession = (req, res, registration) => {
  const token = jwt.sign(
    {
      scope: 'devotee_download',
      registrationId: registration.id,
      formNumber: registration.formNumber
    },
    JWT_SECRET,
    { expiresIn: '30m' }
  );
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('saibhajan_pass_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 60 * 1000
  });
  return token;
};

// We will initialize Razorpay dynamically per request.
const getRazorpayInstance = async () => {
  const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
  const keySecretSetting = await Setting.findByPk('RAZORPAY_KEY_SECRET');

  return new Razorpay({
    key_id: keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || 'dummy_key_id',
    key_secret: keySecretSetting?.value || process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret'
  });
};

const DEFAULT_RAZORPAY_CHARGE_PERCENT = 0;
const DEFAULT_RAZORPAY_GST_PERCENT = 18;

const getRazorpayChargeConfig = async () => {
  let chargePercent = DEFAULT_RAZORPAY_CHARGE_PERCENT;
  let gstPercent = DEFAULT_RAZORPAY_GST_PERCENT;
  try {
    const [chargeSetting, gstSetting] = await Promise.all([
      Setting.findByPk('RAZORPAY_TXN_CHARGE_PERCENT'),
      Setting.findByPk('RAZORPAY_GST_PERCENT')
    ]);
    if (chargeSetting?.value !== undefined && chargeSetting?.value !== null && String(chargeSetting.value).trim() !== '') {
      const parsed = parseFloat(chargeSetting.value);
      if (!isNaN(parsed) && parsed >= 0) chargePercent = parsed;
    }
    if (gstSetting?.value !== undefined && gstSetting?.value !== null && String(gstSetting.value).trim() !== '') {
      const parsed = parseFloat(gstSetting.value);
      if (!isNaN(parsed) && parsed >= 0) gstPercent = parsed;
    }
  } catch (err) {
    console.warn('[Payment] Failed to load Razorpay charge settings, using default 2% + 18% GST:', err.message);
  }
  return { chargePercent, gstPercent };
};

// Gross-up formula so full base fee (e.g. ₹1,700) settles in Mandal's bank account
// after Razorpay deducts (2% + 18% GST on fee = 2.36%) from gross amount.
const calculateRazorpayCharges = (subtotal, chargePercent, gstPercent = DEFAULT_RAZORPAY_GST_PERCENT) => {
  const cleanSubtotal = Math.max(0, Number(subtotal) || 0);
  if (cleanSubtotal === 0 || !chargePercent || chargePercent <= 0) {
    return {
      subtotal: cleanSubtotal,
      chargePercent: chargePercent || 0,
      gstPercent: gstPercent || 0,
      effectiveRatePercent: 0,
      transactionCharge: 0,
      totalAmount: cleanSubtotal
    };
  }
  const effectiveRate = (chargePercent / 100) * (1 + (gstPercent / 100)); // 0.02 * 1.18 = 0.0236
  const totalAmount = Math.ceil(cleanSubtotal / (1 - effectiveRate));     // 1700 / 0.9764 = 1741.09 -> 1742
  const transactionCharge = totalAmount - cleanSubtotal;                  // 42
  return {
    subtotal: cleanSubtotal,
    chargePercent,
    gstPercent,
    effectiveRatePercent: Math.round(effectiveRate * 10000) / 100,        // 2.36
    transactionCharge,
    totalAmount
  };
};

const getActivePaymentGateway = async () => {
  try {
    const setting = await Setting.findByPk('ACTIVE_PAYMENT_GATEWAY');
    const raw = String(setting?.value || process.env.ACTIVE_PAYMENT_GATEWAY || 'RAZORPAY').trim().toUpperCase();
    return raw === 'ICICI' ? 'ICICI' : 'RAZORPAY';
  } catch {
    return String(process.env.ACTIVE_PAYMENT_GATEWAY || 'RAZORPAY').trim().toUpperCase() === 'ICICI' ? 'ICICI' : 'RAZORPAY';
  }
};

const isRegistrationFreeBook = (reg) => {
  if (!reg || !reg.formNumber || reg.formNumber < 1801 || reg.formNumber > 2100) return false;
  let dyn = reg.dynamicData;
  if (typeof dyn === 'string') {
    try { dyn = JSON.parse(dyn); } catch { dyn = {}; }
  }
  if (String(dyn?.formType || '').toLowerCase() === 'paid') return false;
  return true;
};

router.get('/price', async (req, res) => {
  try {
    const { registrationId } = req.query;
    let feeInfo = await getCurrentRegistrationFee();
    let price = feeInfo.amount;
    let isFreeBook = false;

    if (registrationId) {
      const reg = await Registration.findByPk(registrationId);
      if (isRegistrationFreeBook(reg)) {
        price = 0;
        isFreeBook = true;
      }
    }

    const activeGateway = await getActivePaymentGateway();
    const { chargePercent: rawChargePercent, gstPercent } = await getRazorpayChargeConfig();
    const chargePercent = activeGateway === 'ICICI' ? 0 : rawChargePercent;
    const { effectiveRatePercent, transactionCharge, totalAmount } = calculateRazorpayCharges(price, chargePercent, gstPercent);

    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    res.json({
      success: true,
      activeGateway,
      price,
      chargePercent,
      gstPercent,
      effectiveRatePercent,
      transactionCharge,
      totalPayable: totalAmount,
      isFreeBook,
      isFreeForm: price === 0,
      currentSlab: feeInfo.currentSlab,
      allSlabs: feeInfo.allSlabs,
      razorpayKeyId: keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || ''
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/apply-coupon', async (req, res) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({ where: { code, isActive: true } });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid or expired coupon' });
    if (coupon.currentUses >= coupon.maxUses) return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });

    res.json({ success: true, discountAmount: coupon.discountAmount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Auto-reconcile any pending Razorpay order whose UPI/browser callback dropped on mobile app switch.
// Prevents double-charging and immediately confirms already-captured payments.
const reconcilePendingRazorpayOrders = async (req, res, registration) => {
  if (!registration || registration.paymentStatus === 'Completed') return null;

  try {
    // 0. Self-heal partial /verify interruptions: if a local 'paid' payment row ALREADY exists,
    // immediately finalize Registration, allocate formNumber, clean stale orders, and dispatch notifications!
    const existingPaidRow = await Payment.findOne({
      where: { registrationId: registration.id, status: 'paid' },
      order: [['id', 'DESC']]
    });
    if (existingPaidRow) {
      const [affected] = await Registration.update(
        { paymentStatus: 'Completed', status: 'Approved' },
        { where: { id: registration.id, paymentStatus: { [Op.ne]: 'Completed' } } }
      );
      await assignFormNumberOnPayment(registration.id);
      await Payment.update(
        { status: 'failed' },
        {
          where: {
            registrationId: registration.id,
            status: 'created',
            id: { [Op.ne]: existingPaidRow.id }
          }
        }
      ).catch(() => {});
      await registration.reload();

      if (affected > 0) {
        console.log(`[AutoReconcile] Self-healed paid Payment #${existingPaidRow.id} for Registration #${registration.id} -> Form #${registration.formNumber}`);
        try {
          await syncToGoogleSheets(registration, existingPaidRow);
          const pdfUrl = await generateIDCardAndReceipt(registration, existingPaidRow);
          if (pdfUrl) {
            registration.otherUrl = pdfUrl;
            await registration.save();
          }
          await sendNotifications(registration, existingPaidRow);
        } catch (hookErr) {
          console.error('[AutoReconcile] Post-payment hook error (self-heal):', hookErr);
        }
      }

      let passToken = null;
      let receiptPdfUrl = null;
      let idCardPdfUrl = null;
      if (req && res) {
        passToken = issueDevoteePassSession(req, res, registration);
        receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
        idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
      }
      return { reconciled: true, formNumber: registration.formNumber, passToken, receiptPdfUrl, idCardPdfUrl };
    }

    const pendingPayments = await Payment.findAll({
      where: { registrationId: registration.id, status: 'created' },
      order: [['id', 'DESC']],
      limit: 5
    });

    const razorpayOrders = pendingPayments.filter(
      (p) => p.razorpayOrderId && String(p.razorpayOrderId).startsWith('order_')
    );
    const iciciAttempts = pendingPayments.filter(
      (p) => p.razorpayOrderId && String(p.razorpayOrderId).startsWith('REG')
    );
    if (razorpayOrders.length === 0 && iciciAttempts.length === 0) return null;

    if (razorpayOrders.length > 0) {
      const rzp = await getRazorpayInstance();
      for (const payRow of razorpayOrders) {
      try {
        const order = await rzp.orders.fetch(payRow.razorpayOrderId);
        if (order && order.status === 'paid') {
          let capturedPayId = null;
          try {
            const rzpPayments = await rzp.orders.fetchPayments(payRow.razorpayOrderId);
            const captured = (rzpPayments?.items || []).find(
              (item) => item.status === 'captured' || item.status === 'authorized'
            );
            if (captured) capturedPayId = captured.id;
          } catch (fetchPayErr) {
            console.warn('[AutoReconcile] fetchPayments warning:', fetchPayErr.message);
          }

          // Atomically flip only if still Pending to avoid duplicate notifications on concurrent hits
          const [affected] = await Registration.update(
            { paymentStatus: 'Completed', status: 'Approved' },
            { where: { id: registration.id, paymentStatus: 'Pending' } }
          );

          // Payment-First ID Allocation: assign formNumber & move pending uploads atomically
          await assignFormNumberOnPayment(registration.id);

          await Payment.update(
            {
              razorpayPaymentId: capturedPayId || payRow.razorpayPaymentId || `RECON_${Date.now()}`,
              status: 'paid',
              paymentMode: 'Razorpay (Auto-Reconciled)'
            },
            { where: { id: payRow.id } }
          );

          // Mark other stale unpaid attempts for this registration as failed
          for (const other of razorpayOrders) {
            if (other.id !== payRow.id) {
              await Payment.update({ status: 'failed' }, { where: { id: other.id, status: 'created' } });
            }
          }

          await registration.reload();
          const updatedPayment = await Payment.findByPk(payRow.id);

          if (affected > 0) {
            console.log(`[AutoReconcile] Captured payment reconciled for Form #${registration.formNumber} (${payRow.razorpayOrderId} / ${capturedPayId})`);
            try {
              await syncToGoogleSheets(registration, updatedPayment);
              const pdfUrl = await generateIDCardAndReceipt(registration, updatedPayment);
              if (pdfUrl) {
                registration.otherUrl = pdfUrl;
                await registration.save();
              }
              await sendNotifications(registration, updatedPayment);
            } catch (hookErr) {
              console.error('[AutoReconcile] Post-payment hook error:', hookErr);
            }
          }

          let passToken = null;
          let receiptPdfUrl = null;
          let idCardPdfUrl = null;
          if (req && res) {
            passToken = issueDevoteePassSession(req, res, registration);
            receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
            idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
          }
          return { reconciled: true, formNumber: registration.formNumber, passToken, receiptPdfUrl, idCardPdfUrl };
        }
      } catch (orderErr) {
        console.warn(`[AutoReconcile] Order check skipped for ${payRow.razorpayOrderId}:`, orderErr.message);
      }
      }
    }

    // Also reconcile any pending ICICI transactions (merchantTxnNo starting with REG)
    if (iciciAttempts.length > 0) {
      for (const payRow of iciciAttempts) {
        try {
          const statusResp = await iciciPaymentService.checkPaymentStatus(payRow.razorpayOrderId);
          if (iciciPaymentService.isStatusPaid(statusResp)) {
            const iciciTxnId = statusResp.txnID || statusResp.paymentID || `ICICI_RECON_${Date.now()}`;
            const [affected] = await Registration.update(
              { paymentStatus: 'Completed', status: 'Approved' },
              { where: { id: registration.id, paymentStatus: { [Op.ne]: 'Completed' } } }
            );
            await assignFormNumberOnPayment(registration.id);
            await Payment.update(
              {
                razorpayPaymentId: iciciTxnId,
                status: 'paid',
                paymentMode: `ICICI (${statusResp.paymentMode || 'Auto-Reconciled'})`
              },
              { where: { id: payRow.id } }
            );
            await Payment.destroy({
              where: { registrationId: registration.id, status: 'created', id: { [Op.ne]: payRow.id } }
            }).catch(() => {});
            await registration.reload();
            const updatedPayment = await Payment.findByPk(payRow.id);

            if (affected > 0) {
              console.log(`[AutoReconcile] Reconciled ICICI payment for Form #${registration.formNumber} (${payRow.razorpayOrderId} / ${iciciTxnId})`);
              try {
                await syncToGoogleSheets(registration, updatedPayment);
                const pdfUrl = await generateIDCardAndReceipt(registration, updatedPayment);
                if (pdfUrl) {
                  registration.otherUrl = pdfUrl;
                  await registration.save();
                }
                await sendNotifications(registration, updatedPayment);
              } catch (hookErr) {
                console.error('[AutoReconcile] ICICI post-payment hook error:', hookErr);
              }
            }

            let passToken = null;
            let receiptPdfUrl = null;
            let idCardPdfUrl = null;
            if (req && res) {
              passToken = issueDevoteePassSession(req, res, registration);
              receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
              idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
            }
            return { reconciled: true, formNumber: registration.formNumber, passToken, receiptPdfUrl, idCardPdfUrl };
          }
        } catch (iciciErr) {
          console.warn(`[AutoReconcile] ICICI status check skipped for ${payRow.razorpayOrderId}:`, iciciErr.message);
        }
      }
    }
  } catch (err) {
    console.warn('[AutoReconcile] Error checking pending orders:', err.message);
  }
  return null;
};

router.get('/check-status/:id', async (req, res) => {
  try {
    if (!hasValidPayAccess(req, req.params.id)) {
      return res.status(401).json({
        success: false,
        requiresOtp: true,
        message: 'पेमेंट पान उघडण्यासाठी कृपया नोंदणीकृत मोबाईल नंबरवर WhatsApp OTP पडताळणी करा (OTP verification required to access payment page).'
      });
    }

    const registration = await Registration.findByPk(req.params.id, {
      attributes: ['id', 'formNumber', 'status', 'paymentStatus', 'fullName', 'marathiName', 'mobileNumber', 'email', 'year', 'photoUrl', 'idProofUrl', 'guardianMobileNumber', 'createdAt']
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        expired: true,
        message: 'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
      });
    }

    // If still Pending, check if Razorpay already captured an earlier UPI/card order
    let reconciledInfo = null;
    if (registration.paymentStatus === 'Pending') {
      const fullReg = await Registration.findByPk(registration.id);
      reconciledInfo = await reconcilePendingRazorpayOrders(req, res, fullReg);
      if (reconciledInfo?.reconciled) {
        await registration.reload();
      }
    }

    // Enforce exact 24h payment link expiry even before the 15-min background sweeper runs
    const expiryHours = await getUnpaidAutoCancelHours();
    const expiryMeta = getPaymentExpiryMeta(registration, expiryHours);
    if (expiryMeta.isExpired) {
      const fullReg = await Registration.findByPk(registration.id);
      if (fullReg) {
        const cancelResult = await cancelSingleExpiredRegistration(fullReg);
        if (cancelResult.status === 'reconciled') {
          await registration.reload();
        } else {
          return res.status(410).json({
            success: false,
            expired: true,
            expiryHours,
            message: `या फॉर्मची ${expiryHours} तासांची पेमेंट मुदत संपली आहे, त्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.`
          });
        }
      }
    }

    res.json({
      success: true,
      autoReconciled: Boolean(reconciledInfo?.reconciled),
      passToken: reconciledInfo?.passToken || null,
      receiptPdfUrl: reconciledInfo?.receiptPdfUrl || null,
      idCardPdfUrl: reconciledInfo?.idCardPdfUrl || null,
      data: {
        id: registration.id,
        formNumber: registration.formNumber,
        status: registration.status,
        paymentStatus: registration.paymentStatus,
        fullName: registration.fullName,
        mobileNumber: registration.mobileNumber,
        email: registration.email,
        year: registration.year,
        photoUrl: registration.photoUrl || null,
        idProofUrl: registration.idProofUrl || null,
        createdAt: registration.createdAt,
        paymentExpiresAt: expiryMeta.expiresAt ? expiryMeta.expiresAt.toISOString() : null,
        remainingSeconds: expiryMeta.remainingSeconds,
        expiryHours
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Secure Pass/Receipt Lookup Step 1: Verify Form Number + Mobile Number match, then send WhatsApp OTP
router.post('/lookup/request-otp', async (req, res) => {
  try {
    const { formNumber, mobileNumber } = req.body;
    const rawForm = String(formNumber || '').replace(/[^\d]/g, '').trim();
    const cleanMobile = normalizeTenDigit(mobileNumber);

    if (!rawForm || !cleanMobile || cleanMobile.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'कृपया वैध फॉर्म क्रमांक आणि १० अंकी मोबाईल क्रमांक प्रविष्ट करा (Please enter valid Form Number and Mobile Number).'
      });
    }

    const formNoNum = parseInt(rawForm, 10);
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : 2026;

    const registration = await Registration.findOne({
      where: { formNumber: formNoNum, year: curYear },
      order: [['id', 'DESC']]
    });

    if (!registration || normalizeTenDigit(registration.mobileNumber) !== cleanMobile) {
      return res.status(404).json({
        success: false,
        message: 'फॉर्म क्रमांक आणि मोबाईल क्रमांक जुळत नाही (Form number and mobile number do not match).'
      });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpKey = `lookup:${registration.formNumber}:${cleanMobile}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await OTP.destroy({ where: { mobileNumber: otpKey } });
    await OTP.create({ mobileNumber: otpKey, otp: otpCode, expiresAt });

    console.log(`[LookupOTP] Sending OTP ${otpCode} to ${cleanMobile} for Form #${registration.formNumber}`);
    await whatsappService.sendOTP(registration.mobileNumber, otpCode);

    return res.json({
      success: true,
      message: 'आपल्या नोंदणीकृत व्हॉट्सॲपवर OTP पाठवला आहे (OTP sent to your registered WhatsApp number).',
      maskedMobile: `XXXXXX${cleanMobile.slice(-4)}`
    });
  } catch (error) {
    console.error('[LookupOTP] Request error:', error);
    return res.status(500).json({ success: false, message: 'OTP पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.' });
  }
});

// Secure Pass/Receipt Lookup Step 2: Verify OTP and issue scoped 30-min download session for Receipt & ID Card PDFs
router.post('/lookup/verify-otp', async (req, res) => {
  try {
    const { formNumber, mobileNumber, otp } = req.body;
    const rawForm = String(formNumber || '').replace(/[^\d]/g, '').trim();
    const cleanMobile = normalizeTenDigit(mobileNumber);
    const cleanOtp = String(otp || '').replace(/\D/g, '').trim();

    if (!rawForm || !cleanMobile || !cleanOtp) {
      return res.status(400).json({ success: false, message: 'फॉर्म क्रमांक, मोबाईल क्रमांक आणि OTP आवश्यक आहे.' });
    }

    const formNoNum = parseInt(rawForm, 10);
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const curYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : 2026;

    const registration = await Registration.findOne({
      where: { formNumber: formNoNum, year: curYear },
      order: [['id', 'DESC']]
    });

    if (!registration || normalizeTenDigit(registration.mobileNumber) !== cleanMobile) {
      return res.status(404).json({
        success: false,
        message: 'फॉर्म क्रमांक आणि मोबाईल क्रमांक जुळत नाही.'
      });
    }

    const otpKey = `lookup:${registration.formNumber}:${cleanMobile}`;
    const otpRecord = await OTP.findOne({
      where: { mobileNumber: otpKey },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord || otpRecord.otp !== cleanOtp) {
      return res.status(400).json({ success: false, message: 'चुकीचा OTP! कृपया योग्य ६ अंकी OTP प्रविष्ट करा (Invalid OTP).' });
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.destroy({ where: { mobileNumber: otpKey } });
      return res.status(400).json({ success: false, message: 'OTP ची मुदत संपली आहे. कृपया नवीन OTP मागवा (OTP expired).' });
    }

    // Consume OTP (single-use)
    await OTP.destroy({ where: { mobileNumber: otpKey } });

    let receiptPdfUrl = null;
    let idCardPdfUrl = null;

    if (registration.paymentStatus === 'Completed') {
      const uploadsDir = path.join(process.cwd(), 'uploads');
      const idCardFile = path.join(uploadsDir, `ID_Card_${registration.formNumber}.pdf`);
      const receiptFile = path.join(uploadsDir, `Receipt_${registration.formNumber}.pdf`);

      const latestPayment = await Payment.findOne({
        where: { registrationId: registration.id, status: 'paid' },
        order: [['id', 'DESC']]
      });

      if (!fs.existsSync(idCardFile)) {
        await generateDevoteeIDCard(registration);
      }
      if (!fs.existsSync(receiptFile)) {
        await generateReceiptPDF(registration, latestPayment || { amount: 1700, paymentMode: 'Online (Razorpay)' });
      }

      const downloadToken = issueDevoteePassSession(req, res, registration);

      receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(downloadToken)}`;
      idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(downloadToken)}`;
      return res.json({
        success: true,
        passToken: downloadToken,
        data: {
          id: registration.id,
          formNumber: registration.formNumber,
          fullName: registration.fullName,
          marathiName: registration.marathiName,
          status: registration.status,
          paymentStatus: registration.paymentStatus,
          year: registration.year,
          receiptPdfUrl,
          idCardPdfUrl
        }
      });
    }

    return res.json({
      success: true,
      data: {
        id: registration.id,
        formNumber: registration.formNumber,
        fullName: registration.fullName,
        marathiName: registration.marathiName,
        status: registration.status,
        paymentStatus: registration.paymentStatus,
        year: registration.year,
        receiptPdfUrl,
        idCardPdfUrl
      }
    });
  } catch (error) {
    console.error('[LookupOTP] Verify error:', error);
    return res.status(500).json({ success: false, message: 'पडताळणी करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.' });
  }
});

// Payment Page Access Gate Step 1: Verify Registration ID + Mobile Number match, then send WhatsApp OTP
router.post('/pay-access/request-otp', async (req, res) => {
  try {
    const { registrationId, mobileNumber } = req.body;
    const cleanMobile = normalizeTenDigit(mobileNumber);

    if (!registrationId || !cleanMobile || cleanMobile.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'कृपया वैध १० अंकी नोंदणीकृत मोबाईल क्रमांक प्रविष्ट करा (Please enter valid 10-digit registered Mobile Number).'
      });
    }

    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        expired: true,
        message: 'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
      });
    }

    // Check 24h expiry first so expired links don't send OTPs for dead forms
    const expiryHours = await getUnpaidAutoCancelHours();
    const expiryMeta = getPaymentExpiryMeta(registration, expiryHours);
    if (expiryMeta.isExpired) {
      const cancelResult = await cancelSingleExpiredRegistration(registration);
      if (cancelResult.status === 'reconciled') {
        await registration.reload();
      } else {
        return res.status(410).json({
          success: false,
          expired: true,
          expiryHours,
          message: `या फॉर्मची ${expiryHours} तासांची पेमेंट मुदत संपली आहे, त्यामुळे हा फॉर्म व पेमेंट लिंक आपोआप रद्द झाली आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.`
        });
      }
    }

    if (normalizeTenDigit(registration.mobileNumber) !== cleanMobile) {
      return res.status(403).json({
        success: false,
        message: 'हा मोबाईल क्रमांक या नोंदणी अर्जाशी जुळत नाही (Mobile number does not match this registration).'
      });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpKey = `payaccess:${registration.id}:${cleanMobile}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OTP.destroy({ where: { mobileNumber: otpKey } });
    await OTP.create({ mobileNumber: otpKey, otp: otpCode, expiresAt });

    console.log(`[PayAccessOTP] Sending OTP to ${cleanMobile} for Reg #${registration.id}`);
    await whatsappService.sendOTP(registration.mobileNumber, otpCode);

    return res.json({
      success: true,
      message: 'आपल्या नोंदणीकृत व्हॉट्सॲपवर OTP पाठवला आहे (OTP sent to your registered WhatsApp number).',
      maskedMobile: `XXXXXX${cleanMobile.slice(-4)}`
    });
  } catch (error) {
    console.error('[PayAccessOTP] Request error:', error);
    return res.status(500).json({ success: false, message: 'OTP पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.' });
  }
});

// Payment Page Access Gate Step 2: Verify single-use OTP and issue 30-min payment session
router.post('/pay-access/verify-otp', async (req, res) => {
  try {
    const { registrationId, mobileNumber, otp } = req.body;
    const cleanMobile = normalizeTenDigit(mobileNumber);
    const cleanOtp = String(otp || '').replace(/\D/g, '').trim();

    if (!registrationId || !cleanMobile || !cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'नोंदणी क्रमांक, मोबाईल क्रमांक आणि ६ अंकी OTP आवश्यक आहे.'
      });
    }

    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        expired: true,
        message: 'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही.'
      });
    }

    if (normalizeTenDigit(registration.mobileNumber) !== cleanMobile) {
      return res.status(403).json({
        success: false,
        message: 'हा मोबाईल क्रमांक या नोंदणी अर्जाशी जुळत नाही.'
      });
    }

    const otpKey = `payaccess:${registration.id}:${cleanMobile}`;
    const otpRecord = await OTP.findOne({
      where: { mobileNumber: otpKey },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord || otpRecord.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'चुकीचा OTP! कृपया योग्य ६ अंकी OTP प्रविष्ट करा (Invalid OTP).'
      });
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.destroy({ where: { mobileNumber: otpKey } });
      return res.status(400).json({
        success: false,
        message: 'OTP ची मुदत संपली आहे. कृपया नवीन OTP मागवा (OTP expired).'
      });
    }

    // Consume OTP (single-use)
    await OTP.destroy({ where: { mobileNumber: otpKey } });

    const payToken = issueDevoteePaySession(req, res, registration);
    return res.json({
      success: true,
      payToken,
      message: 'पडताळणी यशस्वी! पेमेंट पान उघडत आहे (Verified successfully).'
    });
  } catch (error) {
    console.error('[PayAccessOTP] Verify error:', error);
    return res.status(500).json({ success: false, message: 'पडताळणी करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.' });
  }
});

router.post('/create-order', async (req, res) => {
  try {
    const { registrationId, couponCode } = req.body;

    if (!hasValidPayAccess(req, registrationId)) {
      return res.status(401).json({
        success: false,
        requiresOtp: true,
        message: 'पेमेंट सुरू करण्यासाठी कृपया WhatsApp OTP पडताळणी पूर्ण करा.'
      });
    }

    // Verify registration exists strictly by primary key ID (never fall back to formNumber to prevent colliding deleted unpaid IDs with other devotees' form numbers)
    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        expired: true,
        message: 'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
      });
    }

    // Prevent double-charging: if already paid in DB or already captured on Razorpay, return immediately!
    if (registration.paymentStatus === 'Completed') {
      await assignFormNumberOnPayment(registration.id);
      await registration.reload();
      const passToken = issueDevoteePassSession(req, res, registration);
      return res.json({
        success: true,
        alreadyPaid: true,
        formNumber: registration.formNumber,
        passToken,
        receiptPdfUrl: `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
        idCardPdfUrl: `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
        message: 'Payment already completed for this registration.'
      });
    }
    const reconciled = await reconcilePendingRazorpayOrders(req, res, registration);
    if (reconciled?.reconciled) {
      return res.json({
        success: true,
        alreadyPaid: true,
        autoReconciled: true,
        formNumber: reconciled.formNumber,
        passToken: reconciled.passToken,
        receiptPdfUrl: reconciled.receiptPdfUrl,
        idCardPdfUrl: reconciled.idCardPdfUrl,
        message: 'Previous UPI/Razorpay payment was already captured and verified!'
      });
    }

    // Enforce exact 24h payment link expiry before creating or reusing any Razorpay order
    const expiryHours = await getUnpaidAutoCancelHours();
    const expiryMeta = getPaymentExpiryMeta(registration, expiryHours);
    if (expiryMeta.isExpired) {
      const cancelResult = await cancelSingleExpiredRegistration(registration);
      if (cancelResult.status === 'reconciled') {
        await registration.reload();
        const passToken = issueDevoteePassSession(req, res, registration);
        return res.json({
          success: true,
          alreadyPaid: true,
          autoReconciled: true,
          formNumber: registration.formNumber,
          passToken,
          receiptPdfUrl: `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
          idCardPdfUrl: `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
          message: 'Previous UPI/Razorpay payment was already captured and verified!'
        });
      }
      return res.status(410).json({
        success: false,
        expired: true,
        expiryHours,
        message: `या फॉर्मची ${expiryHours} तासांची पेमेंट मुदत संपली आहे, त्यामुळे पेमेंट लिंक कालबाह्य (Expire) व फॉर्म रद्द झाला आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.`
      });
    }

    // Check if form belongs to Free Form Book (1801 to 2100) unless explicitly marked as Paid
    const isFreeBook = isRegistrationFreeBook(registration);

    // Get Base Fee dynamically
    const feeInfo = await getCurrentRegistrationFee();
    const baseFee = isFreeBook ? 0 : feeInfo.amount;
    let subtotal = baseFee;
    let discountAmount = 0;

    // Apply Coupon if valid
    let appliedCoupon = null;
    if (couponCode && !isFreeBook) {
      appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        discountAmount = Math.min(subtotal, appliedCoupon.discountAmount);
        subtotal = Math.max(0, subtotal - appliedCoupon.discountAmount);
      }
    }

    if (subtotal === 0) {
      // 100% Free via Free Form Book (1801-2100) or Coupon
      if (appliedCoupon) {
        appliedCoupon.currentUses += 1;
        await appliedCoupon.save();
      }

      const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : (registration.year || new Date().getFullYear());

      const paymentMode = isFreeBook ? 'Free Form (Book 1801-2100)' : 'Coupon';
      const appliedCode = isFreeBook ? 'BOOK_1801_2100' : (appliedCoupon?.code || couponCode);

      // Create Payment record with amount 0
      const payment = await Payment.create({
        registrationId: registration.id,
        amount: 0,
        currency: 'INR',
        year: currentYear,
        paymentMode,
        couponCode: appliedCode,
        razorpayOrderId: `FREE_${isFreeBook ? 'BOOK_1801_2100' : (appliedCoupon?.code || 'FREE')}`,
        razorpayPaymentId: `FREE_${Date.now()}`,
        status: 'paid'
      });

      registration.paymentStatus = 'Completed';
      registration.status = 'Approved';
      await registration.save();

      // Payment-First ID Allocation: ensure formNumber is allocated & pending files moved
      await assignFormNumberOnPayment(registration.id);
      await registration.reload();

      // Trigger Post-Payment Hooks for free registration
      try {
        await syncToGoogleSheets(registration, payment);
        const pdfUrl = await generateIDCardAndReceipt(registration, payment);
        if (pdfUrl) {
          registration.otherUrl = pdfUrl;
          await registration.save();
        }
        await sendNotifications(registration, payment);
      } catch (err) {
        console.error('Post-payment tasks failed:', err);
      }

      const passToken = issueDevoteePassSession(req, res, registration);
      const receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
      const idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
      return res.json({
        success: true,
        isFree: true,
        formNumber: registration.formNumber,
        paymentId: payment.id,
        passToken,
        receiptPdfUrl,
        idCardPdfUrl,
        message: isFreeBook
          ? 'Registration completed as Free Form (Book 1801-2100)'
          : 'Registration complete via 100% discount'
      });
    }

    const { chargePercent, gstPercent } = await getRazorpayChargeConfig();
    const { effectiveRatePercent, transactionCharge, totalAmount: amount } = calculateRazorpayCharges(subtotal, chargePercent, gstPercent);

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    const rzp = await getRazorpayInstance();

    // Check if an active created/pending payment already exists for this registration with matching amount
    const existingPendingPayment = await Payment.findOne({
      where: {
        registrationId: registration.id,
        status: 'created',
        year: currentYear
      },
      order: [['createdAt', 'DESC']]
    });

    let order = null;
    let payment = null;

    if (existingPendingPayment && Number(existingPendingPayment.amount) === Number(amount) && existingPendingPayment.razorpayOrderId) {
      try {
        const fetchedOrder = await rzp.orders.fetch(existingPendingPayment.razorpayOrderId);
        if (fetchedOrder && (fetchedOrder.status === 'created' || fetchedOrder.status === 'attempted')) {
          order = fetchedOrder;
          payment = existingPendingPayment;
          console.log(`[Payment] Reusing existing active Razorpay order ${order.id} for Reg #${registration.id}`);
        }
      } catch (fetchErr) {
        console.warn('[Payment] Could not fetch/reuse existing order:', fetchErr.message);
      }
    }

    if (!order) {
      const options = {
        amount: Math.round(amount * 100), // Razorpay takes amount in paise (includes 2% transaction charges)
        currency: 'INR',
        receipt: `receipt_order_${registration.id}`,
        notes: {
          registrationId: String(registration.id),
          baseFee: String(subtotal),
          transactionChargePercent: String(chargePercent),
          gstPercent: String(gstPercent),
          effectiveRatePercent: String(effectiveRatePercent),
          transactionCharge: String(transactionCharge),
          expiresAt: expiryMeta.expiresAt ? expiryMeta.expiresAt.toISOString() : ''
        }
      };
      order = await rzp.orders.create(options);

      if (existingPendingPayment) {
        // Update existing pending payment record with new order ID instead of creating duplicate row
        existingPendingPayment.amount = amount;
        existingPendingPayment.razorpayOrderId = order.id;
        existingPendingPayment.updatedAt = new Date();
        await existingPendingPayment.save();
        payment = existingPendingPayment;
        console.log(`[Payment] Updated existing pending payment #${payment.id} with new order ${order.id} (₹${amount})`);
      } else {
        payment = await Payment.create({
          registrationId: registration.id,
          amount,
          year: currentYear,
          razorpayOrderId: order.id,
          status: 'created'
        });
        console.log(`[Payment] Created new pending payment #${payment.id} with order ${order.id} (₹${amount})`);
      }
    }

    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    const razorpayKeyId = keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || '';

    res.json({
      success: true,
      order,
      paymentId: payment.id,
      appliedCoupon: appliedCoupon?.code,
      breakdown: {
        baseFee,
        discountAmount,
        subtotal,
        chargePercent,
        gstPercent,
        effectiveRatePercent,
        transactionCharge,
        totalAmount: amount
      },
      key: razorpayKeyId,
      paymentExpiresAt: expiryMeta.expiresAt ? expiryMeta.expiresAt.toISOString() : null,
      remainingSeconds: expiryMeta.remainingSeconds,
      expiryHours,
      prefill: {
        name: registration.fullName || '',
        contact: registration.mobileNumber || '',
        email: registration.email || ''
      }
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Could not create order' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const keySecretSetting = await Setting.findByPk('RAZORPAY_KEY_SECRET');
    const secret = keySecretSetting?.value || process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret';

    const expectedSign = crypto
      .createHmac("sha256", secret)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment is successful
      await Payment.update(
        { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, status: 'paid' },
        { where: { razorpayOrderId: razorpay_order_id } }
      );

      // Clean up previous abandoned 'created' attempts for this registration
      const { Op } = await import('sequelize');
      await Payment.update(
        { status: 'failed' },
        {
          where: {
            registrationId,
            status: 'created',
            razorpayOrderId: { [Op.ne]: razorpay_order_id }
          }
        }
      ).catch(err => console.warn('Could not clean previous created attempts:', err.message));

      const registration = await Registration.findByPk(registrationId);
      if (!registration) {
        console.warn(`[PaymentVerify] Late payment callback received for cancelled/expired Registration #${registrationId} (order: ${razorpay_order_id}, payment: ${razorpay_payment_id})`);
        return res.status(410).json({
          success: false,
          expired: true,
          message: `हा फॉर्म २४ तासांच्या पेमेंट मुदतीनंतर रद्द झाला होता. जर रक्कम कट झाली असेल तर कृपया मंडळाशी संपर्क साधा (Payment ID: ${razorpay_payment_id}).`
        });
      }

      // Atomic transition so concurrent /verify and background sweeper can never double-send emails/WhatsApp
      const [affected] = await Registration.update(
        { paymentStatus: 'Completed', status: 'Approved' },
        { where: { id: registration.id, paymentStatus: 'Pending' } }
      );

      // Payment-First ID Allocation: assign formNumber & move pending uploads atomically
      await assignFormNumberOnPayment(registration.id);
      await registration.reload();

      if (affected > 0) {
        const updatedPayment = await Payment.findOne({ where: { razorpayOrderId: razorpay_order_id } });

        try {
          await syncToGoogleSheets(registration, updatedPayment);
          const pdfUrl = await generateIDCardAndReceipt(registration, updatedPayment);
          if (pdfUrl) {
            registration.otherUrl = pdfUrl;
            await registration.save();
          }

          // Trigger WhatsApp / SMS Notifications
          await sendNotifications(registration, updatedPayment);
        } catch (err) {
          console.error('Post-payment tasks failed:', err);
        }
      }

      const passToken = issueDevoteePassSession(req, res, registration);
      const receiptPdfUrl = `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
      const idCardPdfUrl = `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`;
      return res.json({
        success: true,
        formNumber: registration.formNumber,
        passToken,
        receiptPdfUrl,
        idCardPdfUrl,
        message: "Payment verified successfully"
      });
    } else {
      await Payment.update(
        { status: 'failed' },
        { where: { razorpayOrderId: razorpay_order_id } }
      );
      return res.status(400).json({ success: false, message: "Invalid signature sent!" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal Server Error!" });
  }
});

// ============================================================================
// Online Donation Endpoints (Razorpay Integrated)
// ============================================================================
router.post('/razorpay/donation-order', async (req, res) => {
  try {
    const { donorName, mobileNumber, email, panNumber, sevaType, amount, address } = req.body;
    if (!donorName || !mobileNumber || !amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid donation details' });
    }

    const receiptNumber = `DON-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const rzp = await getRazorpayInstance();
    const order = await rzp.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency: 'INR',
      receipt: receiptNumber.slice(0, 40)
    });

    const donation = await Donation.create({
      receiptNumber,
      donorName,
      donorMarathiName: donorName,
      mobileNumber,
      email: email || '',
      panNumber: panNumber ? panNumber.toUpperCase().trim() : '',
      sevaType: sevaType || 'Padyatra Annadaan',
      amount: Number(amount),
      address: address || '',
      paymentMode: 'Razorpay',
      transactionId: order.id,
      paymentStatus: 'Pending',
      year: new Date().getFullYear()
    });

    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    const razorpayKeyId = keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || 'rzp_live_U1At7nTmP34iDx';

    res.json({
      success: true,
      order,
      receiptNumber: donation.receiptNumber,
      key: razorpayKeyId
    });
  } catch (err) {
    console.error('Error creating donation order:', err);
    res.status(500).json({ success: false, message: 'Failed to create donation order' });
  }
});

router.post('/razorpay/verify-donation', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, receiptNumber } = req.body;
    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const keySecretSetting = await Setting.findByPk('RAZORPAY_KEY_SECRET');
    const secret = keySecretSetting?.value || process.env.RAZORPAY_KEY_SECRET || '';

    const expectedSign = crypto
      .createHmac("sha256", secret)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      await Donation.update(
        {
          paymentStatus: 'Completed',
          transactionId: razorpay_payment_id,
          paymentMode: 'Razorpay'
        },
        { where: { receiptNumber } }
      );
      return res.json({ success: true, message: 'Donation verified successfully' });
    } else {
      await Donation.update(
        { paymentStatus: 'Failed' },
        { where: { receiptNumber } }
      );
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
  } catch (err) {
    console.error('Error verifying donation:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/donation', async (req, res) => {
  try {
    const { donorName, donorMarathiName, mobileNumber, email, panNumber, sevaType, amount, address, paymentMode } = req.body;

    if (!donorName || !mobileNumber || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Name, Mobile Number, and valid Donation Amount are required.'
      });
    }

    const receiptNumber = `DON-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const donation = await Donation.create({
      receiptNumber,
      donorName,
      donorMarathiName: donorMarathiName || donorName,
      mobileNumber,
      email: email || '',
      panNumber: panNumber ? panNumber.toUpperCase().trim() : '',
      sevaType: sevaType || 'Padyatra Annadaan',
      amount: Number(amount),
      address: address || '',
      paymentMode: paymentMode || 'ICICI Payment Gateway',
      transactionId: `TXN-${Date.now()}`,
      paymentStatus: 'Completed',
      year: new Date().getFullYear()
    });

    res.json({
      success: true,
      message: 'Donation registered successfully',
      receiptNumber: donation.receiptNumber,
      data: donation
    });
  } catch (error) {
    console.error('Error creating donation:', error);
    res.status(500).json({ success: false, message: 'Failed to process donation' });
  }
});

router.get('/donation/:idOrReceipt', async (req, res) => {
  try {
    const { idOrReceipt } = req.params;
    let donation;
    if (isNaN(idOrReceipt)) {
      donation = await Donation.findOne({ where: { receiptNumber: idOrReceipt } });
    } else {
      donation = await Donation.findByPk(idOrReceipt);
    }

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation record not found' });
    }

    res.json({ success: true, data: donation });
  } catch (error) {
    console.error('Error fetching donation:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============================================================================
// ICICI Bank Payment Gateway (Orange PG / Production) Initiation
// ============================================================================
router.post('/icici/initiate', async (req, res) => {
  try {
    const { registrationId, couponCode, donationData } = req.body;

    // Ensure Return URL is ALWAYS strictly HTTPS to avoid Chrome "Form is not secure" warning
    const host = req.headers['x-forwarded-host'] || req.get('host') || 'shrisaibhajansanskrutikmandal.com';
    const returnURL = `https://${host}/api/payment/callback`;

    // ------------------------------------------------------------------------
    // CASE 1: DONATION PAYMENT VIA ICICI PG
    // ------------------------------------------------------------------------
    if (donationData) {
      const { donorName, mobileNumber, email, panNumber, sevaType, amount, address } = donationData;
      if (!donorName || !mobileNumber || !amount || Number(amount) <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid donation details' });
      }

      const receiptNumber = `DON-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const merchantTxnNo = `DON${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;

      await Donation.create({
        receiptNumber,
        donorName,
        donorMarathiName: donorName,
        mobileNumber,
        email: email || '',
        panNumber: panNumber ? panNumber.toUpperCase().trim() : '',
        sevaType: sevaType || 'Padyatra Annadaan',
        amount: Number(amount),
        address: address || '',
        paymentMode: 'ICICI Payment Gateway',
        gatewayReference: merchantTxnNo,
        paymentStatus: 'Pending',
        year: new Date().getFullYear()
      });

      const saleResult = await iciciPaymentService.initiateSale({
        merchantTxnNo,
        amount: Number(amount),
        customerName: donorName,
        customerMobile: mobileNumber,
        customerEmail: email || 'info@shreesaibhajan.org',
        returnURL,
        addlParam1: 'Donation',
        addlParam2: receiptNumber
      });

      if (!saleResult.success) {
        return res.status(500).json({ success: false, message: saleResult.message || 'ICICI Bank Gateway initiation failed' });
      }

      return res.json({
        success: true,
        paymentURL: saleResult.paymentURL,
        merchantTxnNo,
        receiptNumber
      });
    }

    // ------------------------------------------------------------------------
    // CASE 2: REGISTRATION PAYMENT VIA ICICI PG
    // ------------------------------------------------------------------------
    if (!registrationId) {
      return res.status(400).json({ success: false, message: 'registrationId is required' });
    }

    if (!hasValidPayAccess(req, registrationId)) {
      return res.status(401).json({
        success: false,
        requiresOtp: true,
        message: 'पेमेंट सुरू करण्यासाठी कृपया WhatsApp OTP पडताळणी पूर्ण करा.'
      });
    }

    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        expired: true,
        message: 'हा फॉर्म किंवा पेमेंट लिंक २४ तासांनंतर कालबाह्य (Expire) होऊन रद्द झाली आहे किंवा सापडली नाही. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.'
      });
    }

    // Prevent double-charging: check already paid or reconcile earlier ICICI/Razorpay payment
    if (registration.paymentStatus === 'Completed') {
      await assignFormNumberOnPayment(registration.id);
      await registration.reload();
      const passToken = issueDevoteePassSession(req, res, registration);
      return res.json({
        success: true,
        alreadyPaid: true,
        formNumber: registration.formNumber,
        passToken,
        receiptPdfUrl: `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
        idCardPdfUrl: `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
        message: 'Payment already completed for this registration.'
      });
    }

    const reconciled = await reconcilePendingRazorpayOrders(req, res, registration);
    if (reconciled?.reconciled) {
      return res.json({
        success: true,
        alreadyPaid: true,
        autoReconciled: true,
        formNumber: reconciled.formNumber,
        passToken: reconciled.passToken,
        receiptPdfUrl: reconciled.receiptPdfUrl,
        idCardPdfUrl: reconciled.idCardPdfUrl,
        message: 'Previous payment was already captured and verified!'
      });
    }

    // Enforce exact 24h payment link expiry before initiating ICICI sale
    const expiryHours = await getUnpaidAutoCancelHours();
    const expiryMeta = getPaymentExpiryMeta(registration, expiryHours);
    if (expiryMeta.isExpired) {
      const cancelResult = await cancelSingleExpiredRegistration(registration);
      if (cancelResult.status === 'reconciled') {
        await registration.reload();
        const passToken = issueDevoteePassSession(req, res, registration);
        return res.json({
          success: true,
          alreadyPaid: true,
          autoReconciled: true,
          formNumber: registration.formNumber,
          passToken,
          receiptPdfUrl: `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
          idCardPdfUrl: `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`
        });
      }
      return res.status(410).json({
        success: false,
        expired: true,
        expiryHours,
        message: `या फॉर्मची ${expiryHours} तासांची पेमेंट मुदत संपली आहे, त्यामुळे पेमेंट लिंक कालबाह्य (Expire) व फॉर्म रद्द झाला आहे. कृपया पुन्हा नवीन नोंदणी फॉर्म भरा.`
      });
    }

    // Free Form Book (1801 to 2100, unless explicitly marked as Paid) + Dynamic fee + Coupon support
    const isFreeBook = isRegistrationFreeBook(registration);
    const feeInfo = await getCurrentRegistrationFee();
    let amount = isFreeBook ? 0 : feeInfo.amount;
    let appliedCoupon = null;

    if (couponCode && !isFreeBook) {
      appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        amount = Math.max(0, amount - appliedCoupon.discountAmount);
      }
    }

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : (registration.year || new Date().getFullYear());

    if (amount === 0) {
      if (appliedCoupon) {
        appliedCoupon.currentUses += 1;
        await appliedCoupon.save();
      }
      const paymentMode = isFreeBook ? 'Free Form (Book 1801-2100)' : 'Coupon';
      const appliedCode = isFreeBook ? 'BOOK_1801_2100' : (appliedCoupon?.code || couponCode);
      const payment = await Payment.create({
        registrationId: registration.id,
        amount: 0,
        currency: 'INR',
        year: currentYear,
        paymentMode,
        couponCode: appliedCode,
        razorpayOrderId: `FREE_${appliedCode}`,
        razorpayPaymentId: `FREE_${Date.now()}`,
        status: 'paid'
      });

      registration.paymentStatus = 'Completed';
      registration.status = 'Approved';
      await registration.save();
      await assignFormNumberOnPayment(registration.id);
      await registration.reload();

      try {
        await syncToGoogleSheets(registration, payment);
        const pdfUrl = await generateIDCardAndReceipt(registration, payment);
        if (pdfUrl) {
          registration.otherUrl = pdfUrl;
          await registration.save();
        }
        await sendNotifications(registration, payment);
      } catch (err) {
        console.error('Post-payment tasks failed (ICICI free):', err);
      }

      const passToken = issueDevoteePassSession(req, res, registration);
      return res.json({
        success: true,
        isFree: true,
        formNumber: registration.formNumber,
        paymentId: payment.id,
        passToken,
        receiptPdfUrl: `/uploads/Receipt_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`,
        idCardPdfUrl: `/uploads/ID_Card_${registration.formNumber}.pdf?session=${encodeURIComponent(passToken)}`
      });
    }

    const merchantTxnNo = `REG${registration.id}T${Date.now().toString().slice(-6)}`;

    const saleResult = await iciciPaymentService.initiateSale({
      merchantTxnNo,
      amount,
      customerName: registration.fullName,
      customerMobile: registration.mobileNumber,
      customerEmail: registration.email || 'info@shreesaibhajan.org',
      returnURL,
      addlParam1: 'Registration',
      addlParam2: String(registration.id)
    });

    if (!saleResult.success) {
      return res.status(500).json({ success: false, message: saleResult.message || 'ICICI Bank Gateway initiation failed' });
    }

    // Keep strictly ONE pending ('created') payment row per registration to prevent duplicate rows in Admin panel
    const existingPendingList = await Payment.findAll({
      where: {
        registrationId: registration.id,
        status: 'created',
        year: currentYear
      },
      order: [['id', 'DESC']]
    });

    if (existingPendingList.length > 0) {
      const primaryPending = existingPendingList[0];
      primaryPending.amount = amount;
      primaryPending.paymentMode = 'ICICI Payment Gateway';
      primaryPending.razorpayOrderId = merchantTxnNo;
      primaryPending.updatedAt = new Date();
      await primaryPending.save();

      // Remove any extra stale duplicate 'created' rows for this registration
      if (existingPendingList.length > 1) {
        const extraIds = existingPendingList.slice(1).map((p) => p.id);
        await Payment.destroy({ where: { id: extraIds, status: 'created' } }).catch(() => {});
      }
      console.log(`[ICICI PG] Updated single pending payment #${primaryPending.id} with latest txn ${merchantTxnNo} for Reg #${registration.id} (₹${amount})`);
    } else {
      const createdPay = await Payment.create({
        registrationId: registration.id,
        amount,
        year: currentYear,
        paymentMode: 'ICICI Payment Gateway',
        razorpayOrderId: merchantTxnNo,
        status: 'created'
      });
      console.log(`[ICICI PG] Created single pending payment #${createdPay.id} with txn ${merchantTxnNo} for Reg #${registration.id} (₹${amount})`);
    }

    return res.json({
      success: true,
      paymentURL: saleResult.paymentURL,
      merchantTxnNo,
      paymentExpiresAt: expiryMeta.expiresAt ? expiryMeta.expiresAt.toISOString() : null,
      remainingSeconds: expiryMeta.remainingSeconds
    });

  } catch (err) {
    console.error('[ICICI PG initiate error]:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error initiating ICICI payment' });
  }
});

// ============================================================================
// ICICI Bank & Universal Payment Gateway Return / Callback Endpoints
// Strictly verifies ICICI HMAC secureHash AND/OR S2S STATUS API before confirming
// ============================================================================
const handleGatewayCallback = async (req, res) => {
  try {
    const data = { ...req.query, ...req.body };
    console.log('[ICICI Callback / Return URL pinged]:', {
      method: req.method,
      merchantTxnNo: data.merchantTxnNo,
      responseCode: data.responseCode || data.Response_Code,
      txnID: data.txnID || data.paymentID,
      addlParam1: data.addlParam1,
      addlParam2: data.addlParam2
    });

    const respCode = String(data.responseCode || data.Response_Code || data.status || '').trim();
    const respDesc = String(data.responseDescription || data.respdescription || data.status_description || '').trim();
    const txnId = String(data.txnID || data.txnid || data.paymentID || data.Payment_ID || data.Unique_Ref_Number || '').trim();
    const merchantTxnNo = String(data.merchantTxnNo || data.ReferenceNo || data.order_id || '').trim();
    const addlParam1 = String(data.addlParam1 || '').trim();
    const addlParam2 = String(data.addlParam2 || data.registrationId || data.receiptNumber || '').trim();
    const paidAmount = String(data.amount || '').trim();
    const paymentMode = String(data.paymentMode || 'ICICI Gateway').trim();

    const rawSuccess =
      respCode === '0000/000' ||
      respCode === '0000' ||
      respCode === '000';

    // Cryptographic HMAC check + authoritative Server-to-Server STATUS API check
    let isVerifiedSuccess = false;
    let verifiedTxnId = txnId;
    const iciciConfig = await iciciPaymentService.getConfig();
    const hashValid = iciciPaymentService.verifyCallbackHash(data, iciciConfig.key);

    if (rawSuccess && merchantTxnNo) {
      let s2sPaid = false;
      try {
        const statusResp = await iciciPaymentService.checkPaymentStatus(merchantTxnNo);
        s2sPaid = iciciPaymentService.isStatusPaid(statusResp);
        if (statusResp?.txnID) verifiedTxnId = statusResp.txnID;
      } catch (statusErr) {
        console.warn(`[ICICI Callback] S2S status check warning for ${merchantTxnNo}:`, statusErr.message);
      }

      if (s2sPaid || hashValid) {
        isVerifiedSuccess = true;
      } else {
        console.error(`[ICICI Callback] SECURITY REJECT: Neither hashValid nor S2S confirmed PAID for ${merchantTxnNo}`);
      }
    }

    let issuedPassToken = null;
    let assignedFormNumber = null;

    // Handle Registration Success
    if (isVerifiedSuccess && (addlParam1 === 'Registration' || (!addlParam1 && addlParam2 && !isNaN(addlParam2)))) {
      const regId = parseInt(addlParam2, 10);
      try {
        const registration = await Registration.findByPk(regId);
        if (registration) {
          const [affected] = await Registration.update(
            { paymentStatus: 'Completed', status: 'Approved' },
            { where: { id: registration.id, paymentStatus: { [Op.ne]: 'Completed' } } }
          );

          // Payment-First ID Allocation: assign formNumber & move pending uploads atomically
          await assignFormNumberOnPayment(registration.id);
          await registration.reload();
          assignedFormNumber = registration.formNumber;

          const [updatedPayRows] = await Payment.update(
            {
              status: 'paid',
              razorpayPaymentId: verifiedTxnId || `ICICI-${Date.now()}`,
              paymentMode: `ICICI (${paymentMode})`
            },
            { where: { razorpayOrderId: merchantTxnNo } }
          );

          // If user paid on an earlier open ICICI tab whose merchantTxnNo was replaced in the single pending row,
          // update that pending row (or create a paid record) so payment history is always captured cleanly.
          if (updatedPayRows === 0) {
            const fallbackPending = await Payment.findOne({
              where: { registrationId: registration.id, status: 'created' },
              order: [['id', 'DESC']]
            });
            if (fallbackPending) {
              await fallbackPending.update({
                razorpayOrderId: merchantTxnNo,
                razorpayPaymentId: verifiedTxnId || `ICICI-${Date.now()}`,
                paymentMode: `ICICI (${paymentMode})`,
                status: 'paid'
              });
            } else {
              const alreadyRecorded = await Payment.findOne({
                where: { registrationId: registration.id, status: 'paid' }
              });
              if (!alreadyRecorded) {
                await Payment.create({
                  registrationId: registration.id,
                  amount: Number(paidAmount) || 1700,
                  year: registration.year || new Date().getFullYear(),
                  razorpayOrderId: merchantTxnNo,
                  razorpayPaymentId: verifiedTxnId || `ICICI-${Date.now()}`,
                  paymentMode: `ICICI (${paymentMode})`,
                  status: 'paid'
                });
              }
            }
          }

          await Payment.destroy({
            where: {
              registrationId: registration.id,
              status: 'created',
              razorpayOrderId: { [Op.ne]: merchantTxnNo }
            }
          }).catch(() => {});

          issuedPassToken = issueDevoteePassSession(req, res, registration);

          if (affected > 0) {
            (async () => {
              try {
                const payment = await Payment.findOne({ where: { razorpayOrderId: merchantTxnNo } });
                await syncToGoogleSheets(registration, payment);
                const pdfUrl = await generateIDCardAndReceipt(registration, payment);
                if (pdfUrl) {
                  registration.otherUrl = pdfUrl;
                  await registration.save();
                }
                await sendNotifications(registration, payment);
              } catch (postErr) {
                console.error('Error in post-payment tasks for ICICI:', postErr);
              }
            })();
          }
        }
      } catch (dbErr) {
        console.error('Error updating registration payment status:', dbErr);
      }
    } else if (!isVerifiedSuccess && merchantTxnNo) {
      await Payment.update(
        { status: 'failed' },
        { where: { razorpayOrderId: merchantTxnNo, status: 'created' } }
      ).catch(() => {});
    }

    // Handle Donation Success
    if (isVerifiedSuccess && (addlParam1 === 'Donation' || (typeof addlParam2 === 'string' && addlParam2.startsWith('DON')))) {
      try {
        await Donation.update(
          {
            paymentStatus: 'Completed',
            transactionId: verifiedTxnId || `ICICI-${Date.now()}`,
            paymentMode: `ICICI (${paymentMode})`
          },
          { where: { receiptNumber: addlParam2 } }
        );
      } catch (donErr) {
        console.error('Error updating donation status:', donErr);
      }
    }

    // If S2S JSON webhook, return JSON 200 AFTER updating DB
    if (req.xhr || req.headers.accept?.includes('application/json') || req.is('application/json')) {
      return res.status(200).json({
        success: isVerifiedSuccess,
        status: isVerifiedSuccess ? 'SUCCESS' : 'FAILED',
        formNumber: assignedFormNumber,
        timestamp: new Date().toISOString()
      });
    }

    const host = req.headers['x-forwarded-host'] || req.get('host') || 'shrisaibhajansanskrutikmandal.com';
    const redirectParams = new URLSearchParams();
    redirectParams.set('status', isVerifiedSuccess ? 'success' : 'failed');
    if (addlParam1 === 'Registration' || (!addlParam1 && addlParam2 && !isNaN(addlParam2))) {
      redirectParams.set('id', addlParam2);
      redirectParams.set('type', 'registration');
      if (issuedPassToken) redirectParams.set('session', issuedPassToken);
      if (assignedFormNumber != null) redirectParams.set('formNumber', String(assignedFormNumber));
    } else if (addlParam1 === 'Donation' || (typeof addlParam2 === 'string' && addlParam2.startsWith('DON'))) {
      redirectParams.set('receipt', addlParam2);
      redirectParams.set('type', 'donation');
    }
    if (paidAmount) redirectParams.set('amount', paidAmount);
    if (verifiedTxnId) redirectParams.set('txnId', verifiedTxnId);
    if (!isVerifiedSuccess && respDesc) redirectParams.set('reason', respDesc);

    const redirectUrl = `https://${host}/payment?${redirectParams.toString()}`;
    return res.redirect(303, redirectUrl);
  } catch (error) {
    console.error('Error handling payment gateway return/callback:', error);
    const host = req.headers['x-forwarded-host'] || req.get('host') || 'shrisaibhajansanskrutikmandal.com';
    return res.redirect(303, `https://${host}/payment?status=failed`);
  }
};

router.all('/callback', handleGatewayCallback);
router.all('/return', handleGatewayCallback);
router.all('/response', handleGatewayCallback);
router.all('/icici/callback', handleGatewayCallback);
router.all('/icici/return', handleGatewayCallback);
router.all('/icici/response', handleGatewayCallback);

const DEFAULT_UNPAID_AUTO_CANCEL_HOURS = 24;

export const getUnpaidAutoCancelHours = async (defaultHours = DEFAULT_UNPAID_AUTO_CANCEL_HOURS) => {
  try {
    const setting = await Setting.findByPk('UNPAID_AUTO_CANCEL_HOURS');
    if (setting?.value !== undefined && setting?.value !== null && String(setting.value).trim() !== '') {
      const parsed = parseFloat(setting.value);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch (err) {
    console.warn('[AutoCancel24h] Failed to load UNPAID_AUTO_CANCEL_HOURS setting, using default:', err.message);
  }
  return defaultHours;
};

export const getPaymentExpiryMeta = (registration, expiryHours = DEFAULT_UNPAID_AUTO_CANCEL_HOURS) => {
  if (!registration || !registration.createdAt || !expiryHours || expiryHours <= 0) {
    return { expiresAt: null, remainingSeconds: null, isExpired: false };
  }
  if (registration.paymentStatus === 'Completed' || registration.formNumber === 0) {
    return { expiresAt: null, remainingSeconds: null, isExpired: false };
  }
  const createdMs = new Date(registration.createdAt).getTime();
  if (isNaN(createdMs)) {
    return { expiresAt: null, remainingSeconds: null, isExpired: false };
  }
  const expiresAt = new Date(createdMs + expiryHours * 60 * 60 * 1000);
  const remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  return {
    expiresAt,
    remainingSeconds,
    isExpired: remainingSeconds <= 0
  };
};

/**
 * Safely cancels a single unpaid expired registration after double-verifying
 * both local DB payments and live Razorpay API. Rescues & reconciles if paid.
 */
export async function cancelSingleExpiredRegistration(reg, sharedRzp = null) {
  if (!reg || reg.paymentStatus === 'Completed' || reg.formNumber === 0) {
    return { status: 'skipped' };
  }

  // 1. Local DB paid check
  const localPaidCount = await Payment.count({
    where: { registrationId: reg.id, status: 'paid' }
  });
  if (localPaidCount > 0) {
    console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} (${reg.fullName}) — local paid payment exists.`);
    return { status: 'skipped' };
  }

  // 2. Live Razorpay reconciliation check first — rescues any paid devotee whose callback dropped
  await reconcilePendingRazorpayOrders(null, null, reg);
  await reg.reload();
  if (reg.paymentStatus === 'Completed') {
    console.log(`[AutoCancel24h] Rescued & reconciled paid Registration #${reg.id} -> Form #${reg.formNumber} (${reg.fullName})`);
    return { status: 'reconciled', formNumber: reg.formNumber };
  }

  // 3. Exhaustive Razorpay order verification (every order_* attempt must be confirmed unpaid)
  const allPayments = await Payment.findAll({
    where: { registrationId: reg.id }
  });
  const rzpOrders = allPayments.filter(
    (p) => p.razorpayOrderId && String(p.razorpayOrderId).startsWith('order_')
  );

  if (rzpOrders.length > 0) {
    const rzp = sharedRzp || await getRazorpayInstance();
    for (const payRow of rzpOrders) {
      try {
        const order = await rzp.orders.fetch(payRow.razorpayOrderId);
        if (order && order.status === 'paid') {
          console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} — Razorpay order ${payRow.razorpayOrderId} is PAID.`);
          return { status: 'skipped' };
        }
        const orderPayments = await rzp.orders.fetchPayments(payRow.razorpayOrderId);
        const hasCaptured = (orderPayments?.items || []).some(
          (item) => item.status === 'captured' || item.status === 'authorized'
        );
        if (hasCaptured) {
          console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} — Razorpay order ${payRow.razorpayOrderId} has captured/authorized payment.`);
          return { status: 'skipped' };
        }
      } catch (rzpErr) {
        console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} — Razorpay verification error for ${payRow.razorpayOrderId}: ${rzpErr.message}`);
        return { status: 'skipped' };
      }
    }
  }

  // Also verify every ICICI payment attempt before cancelling
  const iciciOrders = allPayments.filter(
    (p) => p.razorpayOrderId && String(p.razorpayOrderId).startsWith('REG')
  );
  if (iciciOrders.length > 0) {
    for (const payRow of iciciOrders) {
      try {
        const statusResp = await iciciPaymentService.checkPaymentStatus(payRow.razorpayOrderId);
        if (iciciPaymentService.isStatusPaid(statusResp)) {
          console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} — ICICI txn ${payRow.razorpayOrderId} is PAID.`);
          return { status: 'skipped' };
        }
      } catch (iciciErr) {
        console.warn(`[AutoCancel24h] Skipping Registration #${reg.id} — ICICI verification error for ${payRow.razorpayOrderId}: ${iciciErr.message}`);
        return { status: 'skipped' };
      }
    }
  }

  const ageHours = Math.round((Date.now() - new Date(reg.createdAt).getTime()) / (60 * 60 * 1000));
  const regSnapshot = {
    id: reg.id,
    formNumber: reg.formNumber,
    fullName: reg.fullName,
    idNumber: reg.idNumber,
    year: reg.year
  };

  // 4. Atomic deletion inside transaction (releases Aadhaar unique index & any claimed prebooking)
  const deleted = await sequelize.transaction(async (t) => {
    const freshReg = await Registration.findByPk(regSnapshot.id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!freshReg || freshReg.paymentStatus === 'Completed' || freshReg.formNumber === 0) {
      return false;
    }

    const paidInTx = await Payment.count({
      where: { registrationId: freshReg.id, status: 'paid' },
      transaction: t
    });
    if (paidInTx > 0) return false;

    await Attendance.destroy({
      where: { registrationId: freshReg.id },
      transaction: t
    });

    await Payment.destroy({
      where: { registrationId: freshReg.id, status: { [Op.ne]: 'paid' } },
      transaction: t
    });

    if (freshReg.idNumber && freshReg.year) {
      const claimedPrebooking = await Prebooking.findOne({
        where: {
          aadharNumber: freshReg.idNumber,
          year: freshReg.year,
          isClaimed: true
        },
        transaction: t
      });
      if (claimedPrebooking) {
        const otherReg = await Registration.count({
          where: {
            id: { [Op.ne]: freshReg.id },
            idNumber: freshReg.idNumber,
            year: freshReg.year
          },
          transaction: t
        });
        if (otherReg === 0 && (freshReg.formNumber === null || freshReg.formNumber === claimedPrebooking.formNumber)) {
          await claimedPrebooking.update({ isClaimed: false, claimedAt: null }, { transaction: t });
        }
      }
    }

    const destroyedCount = await Registration.destroy({
      where: {
        id: freshReg.id,
        paymentStatus: { [Op.ne]: 'Completed' }
      },
      transaction: t
    });
    return destroyedCount > 0;
  });

  if (!deleted) {
    return { status: 'skipped' };
  }

  // 5. Clean up uploaded documents after commit
  try {
    const uploadsRoot = path.join(process.cwd(), 'uploads');
    const pendingDir = path.join(uploadsRoot, `pending_${regSnapshot.id}`);
    if (fs.existsSync(pendingDir)) {
      fs.rmSync(pendingDir, { recursive: true, force: true });
    }

    if (regSnapshot.formNumber && regSnapshot.formNumber > 0) {
      const otherUsingFormNumber = await Registration.count({
        where: { formNumber: regSnapshot.formNumber }
      });
      if (otherUsingFormNumber === 0) {
        const formDir = path.join(uploadsRoot, String(regSnapshot.formNumber));
        if (fs.existsSync(formDir)) {
          fs.rmSync(formDir, { recursive: true, force: true });
        }
        for (const pdfName of [
          `ID_Card_${regSnapshot.formNumber}.pdf`,
          `Receipt_${regSnapshot.formNumber}.pdf`,
          `pass_${regSnapshot.formNumber}.pdf`
        ]) {
          const pdfPath = path.join(uploadsRoot, pdfName);
          if (fs.existsSync(pdfPath)) {
            fs.unlinkSync(pdfPath);
          }
        }
      }
    }
  } catch (fsErr) {
    console.warn(`[AutoCancel24h] File cleanup warning for Registration #${regSnapshot.id}:`, fsErr.message);
  }

  console.log(
    `[AutoCancel24h] Cancelled unpaid Registration #${regSnapshot.id} (${regSnapshot.fullName}, age: ${ageHours}h, formNumber: ${regSnapshot.formNumber ?? 'unassigned'})`
  );
  return { status: 'cancelled', id: regSnapshot.id };
}

/**
 * Automatically cancels & cleans up unpaid registration forms older than 24 hours
 * (configurable via Setting `UNPAID_AUTO_CANCEL_HOURS`; set to 0 to disable).
 */
export async function cancelExpiredUnpaidRegistrations(defaultExpiryHours = DEFAULT_UNPAID_AUTO_CANCEL_HOURS) {
  const summary = { checked: 0, cancelled: 0, reconciled: 0, skipped: 0, cancelledIds: [] };
  const expiryHours = await getUnpaidAutoCancelHours(defaultExpiryHours);
  if (expiryHours <= 0) {
    return { ...summary, disabled: true };
  }

  const cutoff = new Date(Date.now() - expiryHours * 60 * 60 * 1000);
  const expiredUnpaid = await Registration.findAll({
    where: {
      paymentStatus: { [Op.ne]: 'Completed' },
      createdAt: { [Op.lt]: cutoff },
      [Op.or]: [
        { formNumber: { [Op.is]: null } },
        { formNumber: { [Op.ne]: 0 } }
      ]
    },
    order: [['id', 'ASC']],
    limit: 50
  });

  if (expiredUnpaid.length === 0) return summary;

  const rzp = await getRazorpayInstance();
  for (const reg of expiredUnpaid) {
    summary.checked += 1;
    try {
      const outcome = await cancelSingleExpiredRegistration(reg, rzp);
      if (outcome.status === 'cancelled') {
        summary.cancelled += 1;
        summary.cancelledIds.push(reg.id);
      } else if (outcome.status === 'reconciled') {
        summary.reconciled += 1;
      } else {
        summary.skipped += 1;
      }
    } catch (regErr) {
      console.error(`[AutoCancel24h] Error processing Registration #${reg.id}:`, regErr.message);
      summary.skipped += 1;
    }
  }

  return summary;
}

let reconcilerIntervalHandle = null;
let reconcilerRunning = false;
let cancellerIntervalHandle = null;
let cancellerRunning = false;

export function startPendingPaymentReconciler(intervalMs = 60 * 1000) {
  if (reconcilerIntervalHandle) return;
  console.log(`[AutoReconcile] Background Razorpay sweeper started (every ${Math.round(intervalMs / 1000)}s)`);
  console.log(`[AutoCancel24h] Background 24h unpaid form auto-canceller started (every 15m)`);

  const sweep = async () => {
    if (reconcilerRunning) return;
    reconcilerRunning = true;
    try {
      const lookbackSince = new Date(Date.now() - 48 * 60 * 60 * 1000);
      const pendingRegs = await Registration.findAll({
        where: {
          paymentStatus: 'Pending',
          createdAt: { [Op.gte]: lookbackSince }
        },
        order: [['id', 'DESC']],
        limit: 25
      });

      if (pendingRegs.length === 0) return;

      for (const reg of pendingRegs) {
        await reconcilePendingRazorpayOrders(null, null, reg);
      }
    } catch (err) {
      console.warn('[AutoReconcile] Background sweep warning:', err.message);
    } finally {
      reconcilerRunning = false;
    }
  };

  const sweepExpiredUnpaid = async () => {
    if (cancellerRunning) return;
    cancellerRunning = true;
    try {
      const result = await cancelExpiredUnpaidRegistrations(DEFAULT_UNPAID_AUTO_CANCEL_HOURS);
      if (result.cancelled > 0 || result.reconciled > 0) {
        console.log(
          `[AutoCancel24h] Sweep done: checked=${result.checked}, cancelled=${result.cancelled}, reconciled=${result.reconciled}, skipped=${result.skipped}`
        );
      }
    } catch (err) {
      console.warn('[AutoCancel24h] Background sweep warning:', err.message);
    } finally {
      cancellerRunning = false;
    }
  };

  // Run an initial reconciler sweep 15s after boot, then every intervalMs
  setTimeout(sweep, 15 * 1000);
  reconcilerIntervalHandle = setInterval(sweep, intervalMs);

  // Run an initial 24h expiry cancellation sweep 30s after boot, then every 15 minutes
  setTimeout(sweepExpiredUnpaid, 30 * 1000);
  cancellerIntervalHandle = setInterval(sweepExpiredUnpaid, 15 * 60 * 1000);
}

export default router;
