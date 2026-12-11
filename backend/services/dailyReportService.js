import * as XLSX from 'xlsx';
import axios from 'axios';
import { Op } from 'sequelize';
import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import Setting from '../models/Setting.js';

const RESEND_API_KEY_FALLBACK = process.env.RESEND_API_KEY || '';
const RESEND_FROM_FALLBACK = 'Shree Sai Bhajan Mandal <receipts@shrisaibhajansanskrutikmandal.com>';

function formatIST(date, withTime = true) {
  if (!date) return '—';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return String(date);
    const opts = {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    };
    if (withTime) {
      opts.hour = '2-digit';
      opts.minute = '2-digit';
      opts.hour12 = true;
    }
    return d.toLocaleString('en-IN', opts);
  } catch {
    return String(date);
  }
}

/**
 * Calculates the complete 24-hour range of the previous calendar day in IST (00:00:00 to 23:59:59 IST)
 * Used by the 00:10 AM automated report to deliver complete last day transactions & registrations.
 */
function getLastDayRangeIST() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
  const [year, month, day] = formatter.format(now).split('-').map(Number);
  const yesterdayUtc = new Date(Date.UTC(year, month - 1, day - 1));
  const yYear = yesterdayUtc.getUTCFullYear();
  const yMonth = String(yesterdayUtc.getUTCMonth() + 1).padStart(2, '0');
  const yDay = String(yesterdayUtc.getUTCDate()).padStart(2, '0');
  const yesterdayStr = `${yYear}-${yMonth}-${yDay}`;
  const startIST = new Date(`${yesterdayStr}T00:00:00.000+05:30`);
  const endIST = new Date(`${yesterdayStr}T23:59:59.999+05:30`);
  const formattedDisplay = `${yDay}/${yMonth}/${yYear}`;
  return { yesterdayStr, startIST, endIST, formattedDisplay };
}

class DailyReportService {
  async getResendConfig() {
    let apiKeySetting = null;
    let fromSetting = null;
    try {
      apiKeySetting = await Setting.findByPk('RESEND_API_KEY');
      fromSetting = await Setting.findByPk('RESEND_FROM');
    } catch (e) {
      console.warn('[DailyReport] DB Setting lookup warning:', e.message);
    }

    const apiKey = apiKeySetting?.value || process.env.RESEND_API_KEY || RESEND_API_KEY_FALLBACK;
    const from = fromSetting?.value || process.env.RESEND_FROM || RESEND_FROM_FALLBACK;

    return { apiKey, from };
  }

  async sendEmailViaResend({ to, subject, html, attachments = [] }) {
    const { apiKey, from } = await this.getResendConfig();
    if (!apiKey) {
      throw new Error('Resend API Key is not configured. Please set RESEND_API_KEY in Admin Settings or .env');
    }

    const recipientList = (Array.isArray(to) ? to : [to])
      .flatMap(item => String(item).split(','))
      .map(e => e.trim())
      .filter(Boolean);

    if (recipientList.length === 0) {
      throw new Error('No recipient email specified for report dispatch');
    }

    const payload = {
      from,
      to: recipientList,
      subject,
      html,
      attachments
    };

    const res = await axios.post('https://api.resend.com/emails', payload, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return res.data;
  }

  async getCurrentYear() {
    try {
      const yearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      return yearSetting ? parseInt(yearSetting.value, 10) : new Date().getFullYear();
    } catch {
      return new Date().getFullYear();
    }
  }

  // 1. Build Registration Excel Workbook (Excludes Pending / Failed payment forms)
  async buildRegistrationExcel(year = null) {
    const eventYear = year || await this.getCurrentYear();
    const registrations = await Registration.findAll({
      where: {
        year: eventYear,
        [Op.or]: [
          { paymentStatus: 'Completed' },
          { formNumber: 0 }
        ]
      },
      order: [['formNumber', 'ASC'], ['id', 'ASC']]
    });

    const formatRegRow = (r, idx) => {
      let dyn = {};
      try {
        dyn = typeof r.dynamicData === 'string' ? JSON.parse(r.dynamicData) : (r.dynamicData || {});
      } catch { }

      const docVerification = dyn.docVerification?.status || 'Pending';

      return {
        'Sr No': idx + 1,
        'Form #': r.formNumber ? `#${r.formNumber}` : '—',
        'Full Name': r.fullName || '—',
        'Marathi Name': r.marathiName || '—',
        'Mobile Number': r.mobileNumber || '—',
        'WhatsApp / Alternate': r.homeContactNumber || '—',
        'Date of Birth': r.dateOfBirth || '—',
        'Blood Group': r.bloodGroup || '—',
        'ID Proof Type': r.idProofType || '—',
        'Aadhaar / ID Number': r.idNumber || '—',
        'Profession': r.profession || '—',
        'Residential Address': r.address || '—',
        'Work Address': r.occupationAddress || '—',
        'Guardian Name': r.guardianName || '—',
        'Guardian Relation': r.guardianRelationship || '—',
        'Guardian Mobile': r.guardianMobileNumber || '—',
        'Payment Status': r.paymentStatus || 'Pending',
        'Approval Status': r.status || 'Pending Approval',
        'Doc Verification': docVerification,
        'Kit Delivered': r.kitDelivered ? 'Yes' : 'No',
        'Kit Delivered At': formatIST(r.kitDeliveredAt),
        'Kit Delivered By': r.kitDeliveredBy || '—',
        'Cash Collector': r.cashCollectorName || 'Online / Self',
        'Registered Date (IST)': formatIST(r.createdAt)
      };
    };

    const { yesterdayStr, startIST, endIST, formattedDisplay } = getLastDayRangeIST();
    const yesterdayRegs = registrations.filter(r => {
      const t = new Date(r.createdAt).getTime();
      return t >= startIST.getTime() && t <= endIST.getTime();
    });

    const yesterdayRows = yesterdayRegs.map(formatRegRow);
    const allRows = registrations.map(formatRegRow);

    const wb = XLSX.utils.book_new();

    const getColWidths = (dataRows) => {
      return Object.keys(dataRows[0] || {}).map(k => {
        let maxLen = k.length;
        for (let i = 0; i < Math.min(dataRows.length, 50); i++) {
          const val = String(dataRows[i][k] || '');
          if (val.length > maxLen) maxLen = val.length;
        }
        return { wch: Math.min(Math.max(maxLen + 3, 12), 40) };
      });
    };

    // Sheet 1: Last Day (कालच्या पूर्ण नोंदण्या)
    const yesterdayWs = XLSX.utils.json_to_sheet(yesterdayRows.length > 0 ? yesterdayRows : [{ 'माहिती': `दिनांक ${formattedDisplay} रोजी कोणतीही नवीन नोंदणी झाली नाही.` }]);
    if (yesterdayRows.length > 0) {
      yesterdayWs['!cols'] = getColWidths(yesterdayRows);
    }
    XLSX.utils.book_append_sheet(wb, yesterdayWs, `Last_Day_${yesterdayStr}`);

    // Sheet 2: All Cumulative Registrations
    const allWs = XLSX.utils.json_to_sheet(allRows);
    allWs['!cols'] = getColWidths(allRows);
    XLSX.utils.book_append_sheet(wb, allWs, `All_Registrations_${eventYear}`);

    // Summary Sheet (Only Confirmed / Paid & Free Forms — Pending Payment Excluded)
    const approvedCount = registrations.filter(r => r.status === 'Approved').length;
    const pendingCount = registrations.filter(r => r.status === 'Pending Approval').length;
    const paidCount = registrations.filter(r => (r.paymentStatus === 'Completed' || r.paymentStatus === 'Paid') && r.formNumber > 0 && !(r.formNumber >= 1801 && r.formNumber <= 2100)).length;
    const freeCount = registrations.filter(r => r.formNumber === 0 || (r.formNumber >= 1801 && r.formNumber <= 2100) || r.paymentStatus === 'Free').length;
    const kitDeliveredCount = registrations.filter(r => r.kitDelivered).length;

    const summaryRows = [
      { 'Metric': '=== कालच्या पूर्ण नोंदण्या (LAST DAY - PAID ONLY) ===', 'Value': formattedDisplay },
      { 'Metric': 'Last Day Confirmed Registrations', 'Value': yesterdayRegs.length },
      { 'Metric': '', 'Value': '' },
      { 'Metric': '=== एकूण संकलित पूर्ण नोंदणी (CUMULATIVE OVERALL) ===', 'Value': `पदयात्रा ${eventYear}` },
      { 'Metric': 'Total Confirmed Devotees', 'Value': registrations.length },
      { 'Metric': 'Approved Devotees', 'Value': approvedCount },
      { 'Metric': 'Pending Approval', 'Value': pendingCount },
      { 'Metric': 'Paid Completed (शुल्क भरलेले)', 'Value': paidCount },
      { 'Metric': 'Free / Om Forms (विनामूल्य / समर्पित)', 'Value': freeCount },
      { 'Metric': 'Total Revenue Collected', 'Value': `₹${(paidCount * 1700).toLocaleString('en-IN')}` },
      { 'Metric': 'Kit Delivered Count', 'Value': kitDeliveredCount },
      { 'Metric': 'Report Generated At', 'Value': formatIST(new Date()) }
    ];
    const summaryWs = XLSX.utils.json_to_sheet(summaryRows);
    summaryWs['!cols'] = [{ wch: 35 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const dateTag = new Date().toISOString().slice(0, 10);
    const filename = `Saibhajan_Padyatra_${eventYear}_Registrations_${yesterdayStr}_to_${dateTag}.xlsx`;

    return {
      buffer: excelBuffer,
      filename,
      year: eventYear,
      lastDayDate: formattedDisplay,
      lastDayCount: yesterdayRegs.length,
      totalCount: registrations.length,
      approvedCount,
      pendingCount,
      paidCount,
      kitDeliveredCount
    };
  }

  // 2. Build Transaction Excel Workbook (Strictly Paid only — excludes created / pending / failed)
  async buildTransactionExcel(year = null) {
    const eventYear = year || await this.getCurrentYear();
    const payments = await Payment.findAll({
      where: { year: eventYear, status: 'paid' },
      include: [{
        model: Registration,
        attributes: ['id', 'formNumber', 'fullName', 'marathiName', 'mobileNumber', 'paymentStatus'],
        where: {
          [Op.or]: [
            { paymentStatus: 'Completed' },
            { formNumber: 0 }
          ]
        },
        required: true
      }],
      order: [['id', 'DESC']]
    });

    const formatTxRow = (p, idx) => {
      const reg = p.Registration;
      return {
        'Sr No': idx + 1,
        'Receipt / Payment ID': `#${p.id}`,
        'Form #': reg?.formNumber ? `#${reg.formNumber}` : '—',
        'Devotee Name': reg?.fullName || '—',
        'Marathi Name': reg?.marathiName || '—',
        'Devotee Mobile': reg?.mobileNumber || '—',
        'Amount (₹)': p.amount,
        'Payment Mode': p.paymentMode || 'Online (Razorpay)',
        'Status': p.status || 'paid',
        'Collector Name': p.collectorName || (p.paymentMode === 'Razorpay' ? 'Razorpay Online' : '—'),
        'Razorpay Order ID': p.razorpayOrderId || '—',
        'Razorpay Payment ID': p.razorpayPaymentId || '—',
        'Coupon Code': p.couponCode || '—',
        'Transaction Date (IST)': formatIST(p.createdAt)
      };
    };

    const { yesterdayStr, startIST, endIST, formattedDisplay } = getLastDayRangeIST();
    const yesterdayPayments = payments.filter(p => {
      const t = new Date(p.createdAt).getTime();
      return t >= startIST.getTime() && t <= endIST.getTime();
    });

    const yesterdayRows = yesterdayPayments.map(formatTxRow);
    const allRows = payments.map(formatTxRow);

    const wb = XLSX.utils.book_new();

    const getColWidths = (dataRows) => {
      return Object.keys(dataRows[0] || {}).map(k => {
        let maxLen = k.length;
        for (let i = 0; i < Math.min(dataRows.length, 50); i++) {
          const val = String(dataRows[i][k] || '');
          if (val.length > maxLen) maxLen = val.length;
        }
        return { wch: Math.min(Math.max(maxLen + 3, 14), 35) };
      });
    };

    // Sheet 1: Last Day (कालचे पूर्ण व्यवहार)
    const yesterdayWs = XLSX.utils.json_to_sheet(yesterdayRows.length > 0 ? yesterdayRows : [{ 'माहिती': `दिनांक ${formattedDisplay} रोजी कोणतेही व्यवहार नोंदवले गेले नाहीत.` }]);
    if (yesterdayRows.length > 0) {
      yesterdayWs['!cols'] = getColWidths(yesterdayRows);
    }
    XLSX.utils.book_append_sheet(wb, yesterdayWs, `Last_Day_${yesterdayStr}`);

    // Sheet 2: All Cumulative Transactions
    const allWs = XLSX.utils.json_to_sheet(allRows);
    allWs['!cols'] = getColWidths(allRows);
    XLSX.utils.book_append_sheet(wb, allWs, `All_Transactions_${eventYear}`);

    // Metrics calculation (includes both Razorpay & ICICI Bank Payment Gateway under Online Payments)
    const isRazorpayMode = (p) => {
      const m = (p.paymentMode || '').toLowerCase();
      return m.includes('razorpay') || m.includes('icici') || m.includes('online');
    };
    const isCashMode = (p) => (p.paymentMode || '').toLowerCase().includes('cash');
    const isCouponMode = (p) => p.paymentMode === 'Coupon' || p.amount === 0 || (p.paymentMode && p.paymentMode.includes('Free'));

    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const razorpayPayments = payments.filter(isRazorpayMode);
    const cashPayments = payments.filter(isCashMode);
    const couponPayments = payments.filter(isCouponMode);

    const yesterdayRevenue = yesterdayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const yesterdayRazorpay = yesterdayPayments.filter(isRazorpayMode);
    const yesterdayCash = yesterdayPayments.filter(isCashMode);
    const yesterdayCoupon = yesterdayPayments.filter(isCouponMode);

    // Summary Sheet
    const summaryRows = [
      { 'Metric': '=== कालचे व्यवहार (LAST DAY) ===', 'Value': formattedDisplay },
      { 'Metric': 'Last Day Paid Transactions (पावत्या)', 'Value': yesterdayPayments.length },
      { 'Metric': 'Last Day Revenue Collected (₹)', 'Value': `₹${yesterdayRevenue.toLocaleString('en-IN')}` },
      { 'Metric': 'Last Day Online (Razorpay) (₹)', 'Value': `₹${yesterdayRazorpay.reduce((s, p) => s + p.amount, 0).toLocaleString('en-IN')} (${yesterdayRazorpay.length})` },
      { 'Metric': 'Last Day Cash Counter (₹)', 'Value': `₹${yesterdayCash.reduce((s, p) => s + p.amount, 0).toLocaleString('en-IN')} (${yesterdayCash.length})` },
      { 'Metric': 'Last Day Free / Coupons', 'Value': yesterdayCoupon.length },
      { 'Metric': '', 'Value': '' },
      { 'Metric': '=== एकूण संकलित हिशोब (CUMULATIVE OVERALL) ===', 'Value': `पदयात्रा ${eventYear}` },
      { 'Metric': 'Total Paid Transactions', 'Value': payments.length },
      { 'Metric': 'Total Revenue Collected (₹)', 'Value': `₹${totalRevenue.toLocaleString('en-IN')}` },
      { 'Metric': 'Online (Razorpay) Total (₹)', 'Value': `₹${razorpayPayments.reduce((s, p) => s + p.amount, 0).toLocaleString('en-IN')} (${razorpayPayments.length})` },
      { 'Metric': 'Cash Counter Total (₹)', 'Value': `₹${cashPayments.reduce((s, p) => s + p.amount, 0).toLocaleString('en-IN')} (${cashPayments.length})` },
      { 'Metric': 'Free Coupons / Waiver Count', 'Value': couponPayments.length },
      { 'Metric': 'Report Generated At', 'Value': formatIST(new Date()) }
    ];
    const summaryWs = XLSX.utils.json_to_sheet(summaryRows);
    summaryWs['!cols'] = [{ wch: 38 }, { wch: 28 }];
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Financial_Summary');

    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const dateTag = new Date().toISOString().slice(0, 10);
    const filename = `Saibhajan_Padyatra_${eventYear}_Transactions_${yesterdayStr}_to_${dateTag}.xlsx`;

    return {
      buffer: excelBuffer,
      filename,
      year: eventYear,
      lastDayDate: formattedDisplay,
      lastDayCount: yesterdayPayments.length,
      lastDayRevenue: yesterdayRevenue,
      lastDayRazorpayTotal: yesterdayRazorpay.reduce((s, p) => s + p.amount, 0),
      lastDayCashTotal: yesterdayCash.reduce((s, p) => s + p.amount, 0),
      lastDayRazorpayCount: yesterdayRazorpay.length,
      lastDayCashCount: yesterdayCash.length,
      lastDayCouponCount: yesterdayCoupon.length,
      totalCount: payments.length,
      totalRevenue,
      razorpayTotal: razorpayPayments.reduce((s, p) => s + p.amount, 0),
      cashTotal: cashPayments.reduce((s, p) => s + p.amount, 0),
      razorpayCount: razorpayPayments.length,
      cashCount: cashPayments.length,
      couponCount: couponPayments.length
    };
  }

  // 3. Dispatch Registration Excel Email to saibhajan.tech@gmail.com
  async sendRegistrationReport(targetEmail = null, year = null) {
    try {
      const emailSetting = await Setting.findByPk('REGISTRATION_REPORT_EMAILS');
      const recipients = targetEmail || emailSetting?.value || process.env.REGISTRATION_REPORT_EMAILS || 'saibhajan.tech@gmail.com';

      const regData = await this.buildRegistrationExcel(year);
      const dateStr = formatIST(new Date(), false);

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
          <div style="background: #b91c1c; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 20px;">॥ श्री साईभजन सांस्कृतिक मंडळ ॥</h1>
            <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.95;">पदयात्रा ${regData.year} - अधिकृत नोंदणी अहवाल (Registration Master Excel)</p>
          </div>
          <div style="padding: 24px;">
            <p style="font-size: 14px; color: #334155; margin-top: 0;">
              सस्नेह नमस्कार, पदयात्रा ${regData.year} साठीची संपूर्ण नोंदणी माहिती (.xlsx Excel) जोडलेली आहे.
            </p>

            <!-- Highlight Card: Last Day (कालच्या पूर्ण दिवसाच्या नोंदण्या) -->
            <div style="background: #fef2f2; border: 2px solid #ef4444; border-radius: 10px; padding: 14px 18px; margin: 16px 0;">
              <h3 style="margin: 0 0 8px; color: #991b1b; font-size: 14px;">🚩 कालच्या नोंदण्या (Last Day: ${regData.lastDayDate})</h3>
              <div style="font-size: 13px; color: #7f1d1d; display: flex; justify-content: space-between;">
                <span>काल झालेल्या नवीन नोंदण्या (New Registrations):</span>
                <strong style="font-size: 16px; color: #b91c1c;">${regData.lastDayCount}</strong>
              </div>
            </div>

            <h4 style="margin: 20px 0 8px; color: #334155; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">एकूण संकलित नोंदणी (Cumulative Overall Total):</h4>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 8px 0 16px;">
              <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                <th style="padding: 8px 12px; text-align: left;">तपशील (Metric)</th>
                <th style="padding: 8px 12px; text-align: right;">संख्या (Count)</th>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">एकूण नोंदणी (Total Registrations)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #b91c1c;">${regData.totalCount}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">मंजूर पदयात्री (Approved)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #16a34a;">${regData.approvedCount}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">प्रलंबित पडताळणी (Pending Approval)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #d97706;">${regData.pendingCount}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">शुल्क भरलेले (Paid Completed)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #15803d;">${regData.paidCount}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">किट वाटप पूर्ण (Kit Delivered)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #4338ca;">${regData.kitDeliveredCount}</td>
              </tr>
            </table>
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #15803d;">
              📎 <strong>${regData.filename}</strong> फाइल या ईमेलसोबत जोडलेली आहे (Sheet 1: कालच्या नोंदण्या, Sheet 2: सर्व नोंदण्या).
            </div>
          </div>
          <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px; text-align: center; font-size: 12px; color: #64748b;">
            Shree Sai Bhajan Mandal • भांडुप (प.), मुंबई • दैनिक नोंदणी अहवाल (${dateStr})
          </div>
        </div>
      `;

      const result = await this.sendEmailViaResend({
        to: recipients,
        subject: `श्री साईभजन सांस्कृतिक मंडळ - पदयात्रा ${regData.year} नोंदणी अहवाल (Registration Excel - कालच्या नोंदण्या: ${regData.lastDayDate})`,
        html,
        attachments: [
          {
            filename: regData.filename,
            content: regData.buffer.toString('base64')
          }
        ]
      });

      console.log(`[DailyReport] Registration Excel report dispatched to ${recipients}. Resend ID: ${result.id}`);
      return { success: true, recipients, resendId: result.id, filename: regData.filename, count: regData.totalCount, lastDayCount: regData.lastDayCount };
    } catch (err) {
      console.error('[DailyReport] Error sending registration report:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.message || err.message };
    }
  }

  // 4. Dispatch Transaction Excel Email to saibhajan1999@gmail.com
  async sendTransactionReport(targetEmail = null, year = null) {
    try {
      const emailSetting = await Setting.findByPk('TRANSACTION_REPORT_EMAILS');
      const recipients = targetEmail || emailSetting?.value || process.env.TRANSACTION_REPORT_EMAILS || 'saibhajan1999@gmail.com';

      const txData = await this.buildTransactionExcel(year);
      const dateStr = formatIST(new Date(), false);

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
          <div style="background: #0f766e; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 20px;">॥ श्री साईभजन सांस्कृतिक मंडळ ॥</h1>
            <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.95;">पदयात्रा ${txData.year} - जमा पावती व आर्थिक हिशोब (Transaction Master Excel)</p>
          </div>
          <div style="padding: 24px;">
            <p style="font-size: 14px; color: #334155; margin-top: 0;">
              सस्नेह नमस्कार, पदयात्रा ${txData.year} साठीची सर्व जमा पावती व आर्थिक व्यवहारांची तपशीलवार यादी (.xlsx Excel) जोडलेली आहे.
            </p>

            <!-- Highlight Card: Last Day Complete Transactions (कालच्या पूर्ण दिवसाचा हिशोब) -->
            <div style="background: #ecfdf5; border: 2px solid #059669; border-radius: 10px; padding: 16px; margin: 16px 0;">
              <h3 style="margin: 0 0 10px; color: #065f46; font-size: 15px;">📊 कालच्या पूर्ण दिवसाचा हिशोब (Last Day: ${txData.lastDayDate})</h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <tr>
                  <td style="padding: 5px 0; color: #064e3b;">कालची एकूण जमा रक्कम (Last Day Revenue):</td>
                  <td style="padding: 5px 0; text-align: right; font-weight: bold; color: #065f46; font-size: 16px;">₹${txData.lastDayRevenue.toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #064e3b;">कालच्या यशस्वी पावत्या (Last Day Transactions):</td>
                  <td style="padding: 5px 0; text-align: right; font-weight: bold; color: #0f172a;">${txData.lastDayCount}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #16a34a;">• कालचे ऑनलाइन (Razorpay):</td>
                  <td style="padding: 5px 0; text-align: right; font-weight: bold; color: #16a34a;">₹${txData.lastDayRazorpayTotal.toLocaleString('en-IN')} (${txData.lastDayRazorpayCount} पावत्या)</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #b45309;">• कालचे कॅश काउंटर (Cash):</td>
                  <td style="padding: 5px 0; text-align: right; font-weight: bold; color: #b45309;">₹${txData.lastDayCashTotal.toLocaleString('en-IN')} (${txData.lastDayCashCount} पावत्या)</td>
                </tr>
              </table>
            </div>

            <h4 style="margin: 20px 0 8px; color: #334155; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">एकूण संकलित हिशोब (Cumulative Overall Total):</h4>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 8px 0 16px;">
              <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                <th style="padding: 8px 12px; text-align: left;">तपशील (Metric)</th>
                <th style="padding: 8px 12px; text-align: right;">रक्कम / संख्या</th>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">एकूण जमा रक्कम (Total Revenue)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #0f766e; font-size: 15px;">₹${txData.totalRevenue.toLocaleString('en-IN')}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">एकूण यशस्वी पावत्या (Paid Transactions)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold;">${txData.totalCount}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">एकूण ऑनलाइन जमा (Razorpay)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #16a34a;">₹${txData.razorpayTotal.toLocaleString('en-IN')} (${txData.razorpayCount} पावत्या)</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">एकूण कॅश काउंटर जमा (Cash Counter)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold; color: #b45309;">₹${txData.cashTotal.toLocaleString('en-IN')} (${txData.cashCount} पावत्या)</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 12px;">सूट / कूपन (Free Forms)</td>
                <td style="padding: 8px 12px; text-align: right; font-weight: bold;">${txData.couponCount}</td>
              </tr>
            </table>
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #15803d;">
              📎 <strong>${txData.filename}</strong> फाइल या ईमेलसोबत जोडलेली आहे (Sheet 1: कालचे व्यवहार, Sheet 2: सर्व व्यवहार).
            </div>
          </div>
          <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px; text-align: center; font-size: 12px; color: #64748b;">
            Shree Sai Bhajan Mandal • भांडुप (प.), मुंबई • दैनिक आर्थिक अहवाल (${dateStr})
          </div>
        </div>
      `;

      const result = await this.sendEmailViaResend({
        to: recipients,
        subject: `श्री साईभजन सांस्कृतिक मंडळ - पदयात्रा ${txData.year} आर्थिक हिशोब व पावत्या (Transaction Excel - कालचे व्यवहार: ${txData.lastDayDate})`,
        html,
        attachments: [
          {
            filename: txData.filename,
            content: txData.buffer.toString('base64')
          }
        ]
      });

      console.log(`[DailyReport] Transaction Excel report dispatched to ${recipients}. Resend ID: ${result.id}`);
      return {
        success: true,
        recipients,
        resendId: result.id,
        filename: txData.filename,
        count: txData.totalCount,
        revenue: txData.totalRevenue,
        lastDayCount: txData.lastDayCount,
        lastDayRevenue: txData.lastDayRevenue
      };
    } catch (err) {
      console.error('[DailyReport] Error sending transaction report:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.message || err.message };
    }
  }

  // 5. Automated Daily Evening Dispatch (triggers both reports)
  async sendDailyEveningReport() {
    console.log('[DailyReport] Commencing automated daily evening Excel reports dispatch...');
    const regResult = await this.sendRegistrationReport();
    const txResult = await this.sendTransactionReport();

    console.log('[DailyReport] Daily evening dispatch completed.', {
      registrationReport: regResult,
      transactionReport: txResult
    });

    return { registration: regResult, transaction: txResult };
  }

  // Alias for backward compatibility
  async sendDailyMidnightReport() {
    return this.sendDailyEveningReport();
  }
}

export default new DailyReportService();
