import crypto from 'crypto';
import Setting from '../models/Setting.js';
import dotenv from 'dotenv';

dotenv.config();

// Testing / UAT default credentials from paymentgateway/UAT 8.txt
const DEFAULT_MID = '100000000007164';
const DEFAULT_AGG_ID = 'A100000000007164';
const DEFAULT_KEY = 'db06cca0-838b-4e01-8b20-6ac446ffb6bd';
const DEFAULT_INITIATE_URL = 'https://pgpayuat.icicibank.com/tsp/pg/api/v2/initiateSale';
const DEFAULT_COMMAND_URL = 'https://pgpayuat.icicibank.com/tsp/pg/api/command';

const getConfig = async () => {
  const midSetting = await Setting.findByPk('ICICI_MID').catch(() => null);
  const aggIdSetting = await Setting.findByPk('ICICI_AGG_ID').catch(() => null);
  const keySetting = await Setting.findByPk('ICICI_KEY').catch(() => null);
  const initiateUrlSetting = await Setting.findByPk('ICICI_INITIATE_URL').catch(() => null);

  return {
    merchantId: midSetting?.value || process.env.ICICI_MID || DEFAULT_MID,
    aggregatorID: aggIdSetting?.value || process.env.ICICI_AGG_ID || DEFAULT_AGG_ID,
    key: keySetting?.value || process.env.ICICI_KEY || DEFAULT_KEY,
    initiateUrl: initiateUrlSetting?.value || process.env.ICICI_INITIATE_URL || DEFAULT_INITIATE_URL,
    commandUrl: process.env.ICICI_COMMAND_URL || DEFAULT_COMMAND_URL
  };
};

export const formatTxnDate = (d = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  const YYYY = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const DD = pad(d.getDate());
  const HH = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${YYYY}${MM}${DD}${HH}${mm}${ss}`;
};

export const calculateSecureHash = (params, secretKey) => {
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== 'secureHash' && k !== 'securehash' && params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort();

  const hashText = sortedKeys.map((k) => String(params[k])).join('');
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(hashText);
  return hmac.digest('hex');
};

export const initiateSale = async ({
  merchantTxnNo,
  amount,
  customerName,
  customerEmail,
  customerMobile,
  returnURL,
  addlParam1 = '',
  addlParam2 = ''
}) => {
  const config = await getConfig();

  // Clean and format mobile number (ensure 10 to 12 digits)
  const cleanMobile = String(customerMobile || '9869983860').replace(/[^0-9]/g, '');
  const mobile = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;

  const txnDate = formatTxnDate();
  const formattedAmount = Number(amount).toFixed(2);

  // Always guarantee HTTPS on returnURL to prevent Chrome "Form is not secure" warning
  let finalReturnURL = returnURL || 'https://shrisaibhajansanskrutikmandal.com/api/payment/callback';
  if (finalReturnURL.startsWith('http://')) {
    finalReturnURL = finalReturnURL.replace('http://', 'https://');
  }

  const payload = {
    merchantId: config.merchantId,
    aggregatorID: config.aggregatorID,
    merchantTxnNo: String(merchantTxnNo),
    amount: formattedAmount,
    currencyCode: '356', // INR
    payType: '0',
    customerEmailID: customerEmail || 'info@shreesaibhajan.org',
    transactionType: 'SALE',
    returnURL: finalReturnURL,
    txnDate: txnDate,
    customerMobileNo: mobile,
    customerName: customerName || 'Shri Sai Devotee',
    addlParam1: String(addlParam1),
    addlParam2: String(addlParam2)
  };

  payload.secureHash = calculateSecureHash(payload, config.key);

  console.log('[ICICI PG] Initiating sale request:', {
    merchantTxnNo,
    amount: formattedAmount,
    customerMobile: mobile,
    initiateUrl: config.initiateUrl
  });

  const response = await fetch(config.initiateUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const responseText = await response.text();
  console.log('[ICICI PG] Response:', responseText);

  let data;
  try {
    data = JSON.parse(responseText);
  } catch (err) {
    throw new Error(`Invalid JSON from ICICI Bank gateway: ${responseText}`);
  }

  if (data.responseCode === 'R1000' && data.redirectURI && data.tranCtx) {
    const paymentURL = `${data.redirectURI}?tranCtx=${encodeURIComponent(data.tranCtx)}`;
    return {
      success: true,
      paymentURL,
      tranCtx: data.tranCtx,
      merchantTxnNo,
      data
    };
  }

  return {
    success: false,
    message: data.respdescription || data.responseCode || 'Failed to initiate payment with ICICI Bank Gateway',
    data
  };
};

export const checkPaymentStatus = async (merchantTxnNo) => {
  const config = await getConfig();

  const payload = {
    aggregatorID: config.aggregatorID,
    merchantId: config.merchantId,
    merchantTxnNo: String(merchantTxnNo),
    originalTxnNo: String(merchantTxnNo),
    transactionType: 'STATUS'
  };

  payload.secureHash = calculateSecureHash(payload, config.key);

  const response = await fetch(config.commandUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  return await response.json();
};

export default {
  initiateSale,
  checkPaymentStatus,
  calculateSecureHash,
  formatTxnDate
};

