import crypto from 'crypto';

const MID = '100000000007164';
const AGG_ID = 'A100000000007164';
const KEY = 'db06cca0-838b-4e01-8b20-6ac446ffb6bd';
const INITIATE_URL = 'https://pgpayuat.icicibank.com/tsp/pg/api/v2/initiateSale';

function formatTxnDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const YYYY = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const DD = pad(d.getDate());
  const HH = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${YYYY}${MM}${DD}${HH}${mm}${ss}`;
}

function calculateSecureHash(params, secretKey) {
  // Sort keys alphabetically, excluding secureHash
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== 'secureHash' && params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort();

  console.log('Sorted Keys:', sortedKeys.join(', '));
  const hashText = sortedKeys.map((k) => String(params[k])).join('');
  console.log('Hash Text:', hashText);

  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(hashText);
  return hmac.digest('hex');
}

async function testInitiateSale() {
  const merchantTxnNo = 'TEST' + Date.now();
  const txnDate = formatTxnDate();

  const reqBody = {
    merchantId: MID,
    aggregatorID: AGG_ID,
    merchantTxnNo: merchantTxnNo,
    amount: '10.00',
    currencyCode: '356',
    payType: '0',
    customerEmailID: 'info@shreesaibhajan.org',
    transactionType: 'SALE',
    returnURL: 'https://shrisaibhajansanskrutikmandal.com/api/payment/callback',
    txnDate: txnDate,
    customerMobileNo: '9869983860',
    customerName: 'Shri Sai Devotee',
    addlParam1: 'Registration',
    addlParam2: '101'
  };

  const hash = calculateSecureHash(reqBody, KEY);
  reqBody.secureHash = hash;

  console.log('Request Payload:', JSON.stringify(reqBody, null, 2));

  try {
    const res = await fetch(INITIATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reqBody)
    });

    const text = await res.text();
    console.log('Response Status:', res.status);
    console.log('Response Body:', text);

    try {
      const data = JSON.parse(text);
      if (data.redirectURI && data.tranCtx) {
        const fullRedirect = `${data.redirectURI}?tranCtx=${data.tranCtx}`;
        console.log('\n>>> SUCCESS! Payment Redirect URL:', fullRedirect);
      }
    } catch (e) {
      console.error('Failed to parse JSON:', e);
    }
  } catch (err) {
    console.error('API Call Error:', err);
  }
}

testInitiateSale();

