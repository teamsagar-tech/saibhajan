import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import Donation from '../models/Donation.js';
import { syncToGoogleSheets } from '../services/sheets.js';
import { generateIDCardAndReceipt } from '../services/pdf.js';
import { sendNotifications } from '../services/notifications.js';
import { getCurrentRegistrationFee } from '../services/feeService.js';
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
    const feeInfo = await getCurrentRegistrationFee();
    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    res.json({ 
      success: true, 
      price: feeInfo.amount,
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

    // Get Base Fee dynamically
    const feeInfo = await getCurrentRegistrationFee();
    let amount = feeInfo.amount;
    
    // Apply Coupon if valid
    let appliedCoupon = null;
    if (couponCode) {
      appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        amount = Math.max(0, amount - appliedCoupon.discountAmount);
      }
    }

    if (amount === 0) {
      // 100% Free via coupon - Item #15: must register amount as ₹0 in records and reports
      if (appliedCoupon) {
        appliedCoupon.currentUses += 1;
        await appliedCoupon.save();
      }

      const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : (registration.year || new Date().getFullYear());

      // Create Payment record with amount 0
      const payment = await Payment.create({
        registrationId: registration.id,
        amount: 0,
        currency: 'INR',
        year: currentYear,
        paymentMode: 'Coupon',
        couponCode: appliedCoupon?.code || couponCode,
        razorpayOrderId: `COUPON_${appliedCoupon?.code || 'FREE'}`,
        razorpayPaymentId: `FREE_${Date.now()}`,
        status: 'paid'
      });

      registration.paymentStatus = 'Completed';
      await registration.save();
      
      // Trigger Post-Payment Hooks for free registration
      try {
        await syncToGoogleSheets(registration, payment);
        const pdfUrl = await generateIDCardAndReceipt(registration, payment);
        registration.otherUrl = pdfUrl;
        await registration.save();
        await sendNotifications(registration, payment);
      } catch (err) {
        console.error('Post-payment tasks failed:', err);
      }
      
      return res.json({ success: true, isFree: true, paymentId: payment.id, message: 'Registration complete via 100% discount' });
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

    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    const razorpayKeyId = keyIdSetting?.value || process.env.RAZORPAY_KEY_ID || '';

    res.json({ 
      success: true, 
      order, 
      paymentId: payment.id, 
      appliedCoupon: appliedCoupon?.code,
      key: razorpayKeyId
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

      const registration = await Registration.findByPk(registrationId);
      if (!registration) {
        return res.status(404).json({ success: false, message: "Registration not found" });
      }

      registration.paymentStatus = 'Completed';
      await registration.save();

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

// ============================================================================
// Online Donation Endpoints
// ============================================================================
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
// ICICI Bank & Universal Payment Gateway Return / Callback Endpoints
// Used by ICICI Bank Payment Gateway for Browser Redirection & Webhooks
// ============================================================================
const handleGatewayCallback = async (req, res) => {
  try {
    const data = { ...req.query, ...req.body };
    console.log('[Payment Gateway Callback / Return URL pinged]:', {
      method: req.method,
      query: req.query,
      body: req.body,
      headers: {
        'content-type': req.headers['content-type'],
        'user-agent': req.headers['user-agent']
      }
    });

    // If request is from an API / S2S Webhook / Verification check:
    if (req.xhr || req.headers.accept?.includes('application/json') || req.is('application/json')) {
      return res.status(200).json({
        success: true,
        message: 'Payment response processed successfully',
        status: 'SUCCESS',
        timestamp: new Date().toISOString()
      });
    }

    // If browser POST / GET redirection from bank back to website:
    const registrationId = data.registrationId || data.mandatory_fields || data.udf1 || data.ReferenceNo || data.order_id || '';
    const receiptNumber = data.receiptNumber || data.udf2 || '';
    const txnStatus = data.status || data.Response_Code || data.status_description || 'success';
    const txnId = data.txnid || data.txn_id || data.Payment_ID || data.Unique_Ref_Number || '';
    const type = data.type || (receiptNumber ? 'donation' : (registrationId ? 'registration' : ''));

    const redirectParams = new URLSearchParams();
    if (txnStatus) redirectParams.set('status', txnStatus);
    if (registrationId) redirectParams.set('id', registrationId);
    if (receiptNumber) redirectParams.set('receipt', receiptNumber);
    if (type) redirectParams.set('type', type);
    if (txnId) redirectParams.set('txnId', txnId);

    return res.redirect(303, `/payment?${redirectParams.toString()}`);
  } catch (error) {
    console.error('Error handling payment gateway return/callback:', error);
    return res.redirect(303, '/payment?status=completed');
  }
};

router.all('/callback', handleGatewayCallback);
router.all('/return', handleGatewayCallback);
router.all('/response', handleGatewayCallback);
router.all('/icici/callback', handleGatewayCallback);
router.all('/icici/return', handleGatewayCallback);
router.all('/icici/response', handleGatewayCallback);

export default router;
