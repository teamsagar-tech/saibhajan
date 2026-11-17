import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';
import Coupon from '../models/Coupon.js';
import Donation from '../models/Donation.js';
import iciciPaymentService from '../services/iciciPaymentService.js';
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
    const { registrationId } = req.query;
    let feeInfo = await getCurrentRegistrationFee();
    let price = feeInfo.amount;
    let isFreeBook = false;

    if (registrationId) {
      const reg = await Registration.findByPk(registrationId);
      if (reg && reg.formNumber >= 1801 && reg.formNumber <= 2100) {
        price = 0;
        isFreeBook = true;
      }
    }

    const keyIdSetting = await Setting.findByPk('RAZORPAY_KEY_ID');
    res.json({ 
      success: true, 
      price,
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

    // Check if form belongs to Free Form Book (1801 to 2100)
    const isFreeBook = registration.formNumber >= 1801 && registration.formNumber <= 2100;

    // Get Base Fee dynamically
    const feeInfo = await getCurrentRegistrationFee();
    let amount = isFreeBook ? 0 : feeInfo.amount;
    
    // Apply Coupon if valid
    let appliedCoupon = null;
    if (couponCode && !isFreeBook) {
      appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        amount = Math.max(0, amount - appliedCoupon.discountAmount);
      }
    }

    if (amount === 0) {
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
      
      return res.json({ 
        success: true, 
        isFree: true, 
        paymentId: payment.id, 
        message: isFreeBook 
          ? 'Registration completed as Free Form (Book 1801-2100)' 
          : 'Registration complete via 100% discount' 
      });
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
    const secret = keySecretSetting?.value || process.env.RAZORPAY_KEY_SECRET || 'VKwuSoZvJOcT1APgzqfggq4L';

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
// ICICI Bank Payment Gateway (Orange PG / TSP) Initiation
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
        paymentMode: 'ICICI PG (Test)',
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

    const registration = await Registration.findByPk(registrationId);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    // Get dynamic fee slab
    const feeInfo = await getCurrentRegistrationFee();
    let amount = feeInfo.amount;

    if (couponCode) {
      const appliedCoupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (appliedCoupon && appliedCoupon.currentUses < appliedCoupon.maxUses) {
        amount = Math.max(0, amount - appliedCoupon.discountAmount);
      }
    }

    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    const merchantTxnNo = `REG${registration.id}${Date.now().toString().slice(-6)}`;

    // Create pending payment record
    await Payment.create({
      registrationId: registration.id,
      amount,
      year: currentYear,
      paymentMode: 'ICICI PG (Test)',
      razorpayOrderId: merchantTxnNo,
      status: 'created'
    });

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

    return res.json({
      success: true,
      paymentURL: saleResult.paymentURL,
      merchantTxnNo
    });

  } catch (err) {
    console.error('[ICICI PG initiate error]:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error initiating ICICI payment' });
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

    // Extract return parameters from ICICI / Universal Gateway
    const respCode = data.responseCode || data.Response_Code || data.status || '';
    const respDesc = data.respdescription || data.status_description || '';
    const isSuccess = 
      respCode === '0000/000' || 
      respCode === '0000' || 
      respCode === '000' || 
      respCode === 'R1000' || 
      respCode === 'SUCCESS' || 
      respCode === 'success' ||
      (typeof respDesc === 'string' && respDesc.toLowerCase().includes('success'));

    const txnId = data.txnID || data.txnid || data.paymentID || data.Payment_ID || data.Unique_Ref_Number || '';
    const merchantTxnNo = data.merchantTxnNo || data.ReferenceNo || data.order_id || '';
    const addlParam1 = data.addlParam1 || '';
    const addlParam2 = data.addlParam2 || data.registrationId || data.receiptNumber || '';
    const paidAmount = data.amount || '';
    const paymentMode = data.paymentMode || 'ICICI Gateway';

    // Handle Registration Success
    if (isSuccess && (addlParam1 === 'Registration' || (!addlParam1 && addlParam2 && !isNaN(addlParam2)))) {
      const regId = parseInt(addlParam2, 10);
      try {
        const registration = await Registration.findByPk(regId);
        if (registration) {
          registration.paymentStatus = 'Completed';
          await registration.save();

          await Payment.update(
            { 
              status: 'paid', 
              razorpayPaymentId: txnId || `ICICI-${Date.now()}`,
              paymentMode: `ICICI (${paymentMode})`
            },
            { where: { razorpayOrderId: merchantTxnNo } }
          );

          // Trigger Post-Payment Hooks asynchronously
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
      } catch (dbErr) {
        console.error('Error updating registration payment status:', dbErr);
      }
    }

    // Handle Donation Success
    if (isSuccess && (addlParam1 === 'Donation' || (typeof addlParam2 === 'string' && addlParam2.startsWith('DON')))) {
      try {
        await Donation.update(
          { 
            paymentStatus: 'Completed', 
            transactionId: txnId || `ICICI-${Date.now()}`,
            paymentMode: `ICICI (${paymentMode})`
          },
          { where: { receiptNumber: addlParam2 } }
        );
      } catch (donErr) {
        console.error('Error updating donation status:', donErr);
      }
    }

    const redirectParams = new URLSearchParams();
    redirectParams.set('status', isSuccess ? 'success' : 'failed');
    if (addlParam1 === 'Registration' || (!addlParam1 && addlParam2 && !isNaN(addlParam2))) {
      redirectParams.set('id', addlParam2);
      redirectParams.set('type', 'registration');
    } else if (addlParam1 === 'Donation' || (typeof addlParam2 === 'string' && addlParam2.startsWith('DON'))) {
      redirectParams.set('receipt', addlParam2);
      redirectParams.set('type', 'donation');
    }
    if (paidAmount) redirectParams.set('amount', paidAmount);
    if (txnId) redirectParams.set('txnId', txnId);
    if (!isSuccess && respDesc) redirectParams.set('reason', respDesc);

    const host = req.headers['x-forwarded-host'] || req.get('host') || 'shrisaibhajansanskrutikmandal.com';
    const redirectUrl = `https://${host}/payment?${redirectParams.toString()}`;
    return res.redirect(303, redirectUrl);
  } catch (error) {
    console.error('Error handling payment gateway return/callback:', error);
    const host = req.headers['x-forwarded-host'] || req.get('host') || 'shrisaibhajansanskrutikmandal.com';
    return res.redirect(303, `https://${host}/payment?status=completed`);
  }
};

router.all('/callback', handleGatewayCallback);
router.all('/return', handleGatewayCallback);
router.all('/response', handleGatewayCallback);
router.all('/icici/callback', handleGatewayCallback);
router.all('/icici/return', handleGatewayCallback);
router.all('/icici/response', handleGatewayCallback);

export default router;
