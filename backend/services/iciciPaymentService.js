import crypto from 'crypto';
import Setting from '../models/Setting.js';
import dotenv from 'dotenv';

dotenv.config();

// Official ICICI Bank Orange PG Production defaults (MID released 10 Dec 2026)
const PROD_MID = '100000000580484';
const PROD_AGG_ID = '100000000580483';
const PROD_INITIATE_URL = 'https://pgpay.icicibank.com/pg/api/v2/initiateSale';
const PROD_COMMAND_URL = 'https://pgpay.icicibank.com/pg/api/command';

export const getConfig = async () => {
  const [midSetting, aggIdSetting, keySetting, initiateUrlSetting, commandUrlSetting] = await Promise.all([
    Setting.findByPk('ICICI_MID').catch(() => null),
    Setting.findByPk('ICICI_AGG_ID').catch(() => null),
    Setting.findByPk('ICICI_KEY').catch(() => null),
    Setting.findByPk('ICICI_INITIATE_URL').catch(() => null),
    Setting.findByPk('ICICI_COMMAND_URL').catch(() => null)
  ]);

  const merchantId = String(midSetting?.value || process.env.ICICI_MID || PROD_MID).trim();
  const aggregatorID = String(aggIdSetting?.value || process.env.ICICI_AGG_ID || PROD_AGG_ID).trim();
  const key = String(keySetting?.value || process.env.ICICI_KEY || '').trim();
  const initiateUrl = String(initiateUrlSetting?.value || process.env.ICICI_INITIATE_URL || PROD_INITIATE_URL).trim();
  const commandUrl = String(commandUrlSetting?.value || process.env.ICICI_COMMAND_URL || PROD_COMMAND_URL).trim();

  return { merchantId, aggregatorID, key, initiateUrl, commandUrl };
};

// ICICI expects IST timestamp YYYYMMDDHHmmss
export const formatTxnDate = (d = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value || '00';
  return `${get('year')}${get('month')}${get('day')}${get('hour')}${get('minute')}${get('second')}`;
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

export const verifyCallbackHash = (params, secretKey) => {
  if (!secretKey) return false;
  const received = String(params.secureHash || params.securehash || '').trim().toLowerCase();
  if (!received || received.length !== 64) return false;

  const check = (candidateObj) => {
    const expected = calculateSecureHash(candidateObj, secretKey).toLowerCase();
    try {
      return crypto.timingSafeEqual(Buffer.from(received, 'utf8'), Buffer.from(expected, 'utf8'));
    } catch {
      return false;
    }
  };

  if (check(params)) return true;
  // ICICI Orange PG omits boolean fields (e.g. oth_charge: false) from response secureHash
  const withoutBooleans = Object.fromEntries(
    Object.entries(params).filter(([, v]) => typeof v !== 'boolean' && (typeof v !== 'object' || v === null))
  );
  return check(withoutBooleans);
};

export const isStatusPaid = (statusData) => {
  if (!statusData || typeof statusData !== 'object') return false;
  const txnRespCode = String(statusData.txnResponseCode || '').trim();
  const respCode = String(statusData.responseCode || '').trim();
  const txnStatus = String(statusData.txnStatus || '').trim().toUpperCase();
  return (
    txnRespCode === '0000' ||
    txnRespCode === '000' ||
    txnRespCode === '0000/000' ||
    txnStatus === 'SUC' ||
    txnStatus === 'SUCCESS' ||
    (respCode === '0000' && txnStatus !== 'REJ' && txnStatus !== 'FAIL' && txnStatus !== 'PEN')
  );
};

// Lightweight Devanagari -> ASCII English transliterator so ICICI receives the devotee's real English name
// even if the devotee typed Marathi into the English Full Name field.
const DEVANAGARI_VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ॲ': 'a'
};
const DEVANAGARI_MATRAS = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'u',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'a'
};
const DEVANAGARI_CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'क्ष': 'ksh', 'ज्ञ': 'dny'
};

export const devanagariToEnglish = (input) => {
  const str = String(input || '').trim();
  if (!/[\u0900-\u097F]/.test(str)) return str;
  const words = str.split(/\s+/);
  return words
    .map((word) => {
      let out = '';
      const chars = Array.from(word);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const next = chars[i + 1];
        if (DEVANAGARI_CONSONANTS[ch]) {
          out += DEVANAGARI_CONSONANTS[ch];
          if (next === '्') {
            i++; // Halant suppresses inherent 'a'
          } else if (next && DEVANAGARI_MATRAS[next]) {
            out += DEVANAGARI_MATRAS[next];
            i++;
          } else if (i < chars.length - 1) {
            out += 'a';
          }
        } else if (DEVANAGARI_VOWELS[ch]) {
          out += DEVANAGARI_VOWELS[ch];
        } else if (ch === 'ं' || ch === 'ँ') {
          out += 'n';
        } else if (ch === 'ः') {
          out += 'h';
        } else if (/[A-Za-z]/.test(ch)) {
          out += ch;
        }
      }
      return out ? out.charAt(0).toUpperCase() + out.slice(1) : '';
    })
    .filter(Boolean)
    .join(' ');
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
  if (!config.key) {
    return {
      success: false,
      message: 'ICICI Production Secret Key (ICICI_KEY) is not configured yet.'
    };
  }

  // Clean and format mobile number (ensure 10 to 12 digits)
  const cleanMobile = String(customerMobile || '9869983860').replace(/[^0-9]/g, '');
  const mobile = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;

  // Use devotee's English name directly; if they typed Marathi in fullName, transliterate Devanagari -> English ASCII
  const rawName = String(customerName || '').trim();
  const asciiOnly = rawName.replace(/[^A-Za-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  const candidateName = asciiOnly.length >= 2 ? asciiOnly : devanagariToEnglish(rawName);
  const sanitizedName = candidateName
    .replace(/[^A-Za-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
  const safeCustomerName = sanitizedName.length >= 2 ? sanitizedName : 'Shri Sai Devotee';

  // ICICI also validates email format strictly — fallback to trust email if empty or malformed
  const rawEmail = String(customerEmail || '').trim();
  const safeEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(rawEmail)
    ? rawEmail
    : 'info@shreesaibhajan.org';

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
    customerEmailID: safeEmail,
    transactionType: 'SALE',
    returnURL: finalReturnURL,
    txnDate: txnDate,
    customerMobileNo: mobile,
    customerName: safeCustomerName,
    addlParam1: String(addlParam1),
    addlParam2: String(addlParam2)
  };

  payload.secureHash = calculateSecureHash(payload, config.key);

  console.log('[ICICI PG] Initiating sale request:', {
    merchantId: config.merchantId,
    aggregatorID: config.aggregatorID,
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
    message: data.errorMsg || data.responseDescription || data.respdescription || data.responseCode || 'Failed to initiate payment with ICICI Bank Gateway',
    data
  };
};

export const checkPaymentStatus = async (merchantTxnNo) => {
  const config = await getConfig();
  if (!config.key) {
    throw new Error('ICICI Production Secret Key (ICICI_KEY) is not configured');
  }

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

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from ICICI Status API: ${text}`);
  }
};

export default {
  getConfig,
  initiateSale,
  checkPaymentStatus,
  calculateSecureHash,
  verifyCallbackHash,
  isStatusPaid,
  formatTxnDate
};
