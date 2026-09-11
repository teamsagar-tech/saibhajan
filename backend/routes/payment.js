import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import { syncToGoogleSheets } from '../services/sheets.js';
import { generateIDCardAndReceipt } from '../services/pdf.js';
import { sendNotifications } from '../services/notifications.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// We will initialize Razorpay dynamically per request.
const getRazorpayInstance = async () => {
  const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
  const keySecretSetting = await Setting.findByPk('RAZORPAY_KEY_SECRET');
  
  return new Razorpay({
    key_id: keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || 'dummy_key_id',
    key_secret: keySecretSetting?.value || process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret'
  });
};

router.get('/price', async (req, res) => {
  try {
    const feeSetting = await Setting.findByPk('REGISTRATION_FEE');
    res.json({ success: true, price: parseInt(feeSetting?.value || '1700', 10) });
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

router.get('/check-status/:id', async (req, res) => {
  try {
    const registration = await Registration.findByPk(req.params.id, {
      attributes: ['id', 'status', 'paymentStatus', 'fullName']
    });
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.json({ success: true, data: registration });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/create-order', async (req, res) => {
  try {
    const { registrationId, couponCode } = req.body;
    
    // Verify registration exists
    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    // Get Base Fee
    const feeSetting = await Setting.findByPk('REGISTRATION_FEE');
    let amount = parseInt(feeSetting?.value || '1700', 10);
    
    // Apply Coupon if valid
    let appliedCoupon = null;
    if (couponCode) {
      appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        amount = Math.max(0, amount - appliedCoupon.discountAmount);
      }
    }

    if (amount === 0) {
      // 100% Free via coupon
      if (appliedCoupon) {
        appliedCoupon.currentUses += 1;
        await appliedCoupon.save();
      }
      registration.paymentStatus = 'Completed';
      await registration.save();
      
      // Trigger Post-Payment Hooks for free registration
      try {
        await syncToGoogleSheets(registration, { amount: 0, status: 'free' });
        const pdfUrl = await generateIDCardAndReceipt(registration, { amount: 0, status: 'free' });
        registration.otherUrl = pdfUrl;
        await registration.save();
        await sendNotifications(registration, { amount: 0, status: 'free' });
      } catch (err) {
        console.error('Post-payment tasks failed:', err);
      }
      
      return res.json({ success: true, isFree: true, message: 'Registration complete via 100% discount' });
    }

    const options = {
      amount: amount * 100, // Razorpay takes amount in paise
      currency: 'INR',
      receipt: `receipt_order_${registration.id}`
    };

    const rzp = await getRazorpayInstance();
    const order = await rzp.orders.create(options);
    
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    // Save pending payment record
    const payment = await Payment.create({
      registrationId: registration.id,
      amount,
      year: currentYear,
      razorpayOrderId: order.id,
      status: 'created'
    });

    res.json({ success: true, order, paymentId: payment.id, appliedCoupon: appliedCoupon?.code });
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

      await Registration.update({ paymentStatus: 'Completed' }, { where: { formNumber: registrationId } });

      // Trigger Google Sheets & PDF Generation
      const registration = await Registration.findByPk(registrationId);
      const updatedPayment = await Payment.findOne({ where: { razorpayOrderId: razorpay_order_id } });
      
      try {
        await syncToGoogleSheets(registration, updatedPayment);
        const pdfUrl = await generateIDCardAndReceipt(registration, updatedPayment);
        // Save the generated document URL to registration
        await Registration.update({ otherUrl: pdfUrl }, { where: { formNumber: registrationId } });
        
        // Trigger WhatsApp / SMS Notifications
        await sendNotifications(registration, updatedPayment);
      } catch (err) {
        console.error('Post-payment tasks failed:', err);
      }

      return res.json({ success: true, message: "Payment verified successfully" });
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

export default router;
