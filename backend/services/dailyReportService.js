import axios from 'axios';
import { Op } from 'sequelize';
import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import Setting from '../models/Setting.js';

class DailyReportService {
  async getResendConfig() {
    const apiKeySetting = await Setting.findByPk('RESEND_API_KEY');
    const fromSetting = await Setting.findByPk('RESEND_FROM');

    const apiKey = apiKeySetting?.value || process.env.RESEND_API_KEY;
    const from = fromSetting?.value || process.env.RESEND_FROM || 'Shree Saibhajan Mandal <onboarding@resend.dev>';

    return { apiKey, from };
  }

  async compileReportData(targetDate = new Date()) {
    const currentYearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
    const currentYear = currentYearSetting ? parseInt(currentYearSetting.value, 10) : new Date().getFullYear();

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Registrations
    const totalRegistrations = await Registration.count({ where: { year: currentYear } });
    const todayRegistrations = await Registration.count({
      where: {
        year: currentYear,
        createdAt: { [Op.between]: [startOfDay, endOfDay] }
      }
    });

    const approvedCount = await Registration.count({ where: { year: currentYear, status: 'Approved' } });
    const pendingCount = await Registration.count({ where: { year: currentYear, status: 'Pending Approval' } });
    const rejectedCount = await Registration.count({ where: { year: currentYear, status: 'Rejected' } });

    // 2. Payments
    const allPayments = await Payment.findAll({ where: { year: currentYear, status: 'paid' } });
    const todayPayments = await Payment.findAll({
      where: {
        year: currentYear,
        status: 'paid',
        createdAt: { [Op.between]: [startOfDay, endOfDay] }
      }
    });

    const totalRevenue = allPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const todayRevenue = todayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    const razorpayPayments = todayPayments.filter(p => p.paymentMode === 'Razorpay');
    const cashPayments = todayPayments.filter(p => p.paymentMode === 'Cash');
    const couponPayments = todayPayments.filter(p => p.paymentMode === 'Coupon' || p.amount === 0);

    // Today's list of new registrants
    const todayRegistrantList = await Registration.findAll({
      where: {
        year: currentYear,
        createdAt: { [Op.between]: [startOfDay, endOfDay] }
      },
      attributes: ['formNumber', 'fullName', 'mobileNumber', 'status', 'paymentStatus'],
      order: [['formNumber', 'ASC']]
    });

    return {
      dateStr: startOfDay.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      year: currentYear,
      totalRegistrations,
      todayRegistrations,
      approvedCount,
      pendingCount,
      rejectedCount,
      totalRevenue,
      todayRevenue,
      razorpayCount: razorpayPayments.length,
      razorpayTotal: razorpayPayments.reduce((s, p) => s + p.amount, 0),
      cashCount: cashPayments.length,
      cashTotal: cashPayments.reduce((s, p) => s + p.amount, 0),
      couponCount: couponPayments.length,
      todayRegistrantList
    };
  }

  generateHtml(data) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 20px; }
    .container { max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { background: #dc2626; color: #ffffff; padding: 24px; text-align: center; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
    .content { padding: 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { background: #f1f5f9; text-align: left; padding: 10px 12px; font-weight: 700; color: #475569; border-bottom: 2px solid #cbd5e1; }
    td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
    .badge-approved { background: #dcfce7; color: #166534; }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>श्री साईभजन सांस्कृतिक मंडळ</h1>
      <p>Padyatra ${data.year} • Daily Registration & Collection Summary • ${data.dateStr}</p>
    </div>
    <div class="content">
      <div style="margin-bottom: 16px;">
        <h3 style="margin: 0 0 12px; font-size: 16px; color: #334155;">Key Highlights (${data.dateStr})</h3>
        <table>
          <tr>
            <td><strong>Today's New Registrations:</strong></td>
            <td style="font-weight: bold; color: #dc2626;">${data.todayRegistrations}</td>
            <td><strong>Total Registrations (Cumulative):</strong></td>
            <td style="font-weight: bold;">${data.totalRegistrations}</td>
          </tr>
          <tr>
            <td><strong>Total Approved:</strong></td>
            <td style="color: #16a34a; font-weight: bold;">${data.approvedCount}</td>
            <td><strong>Pending Approval:</strong></td>
            <td style="color: #d97706; font-weight: bold;">${data.pendingCount}</td>
          </tr>
          <tr>
            <td><strong>Today's Total Revenue:</strong></td>
            <td style="color: #dc2626; font-weight: bold;">₹${data.todayRevenue.toLocaleString('en-IN')}</td>
            <td><strong>Total Overall Revenue:</strong></td>
            <td style="font-weight: bold;">₹${data.totalRevenue.toLocaleString('en-IN')}</td>
          </tr>
        </table>
      </div>

      <h3 style="margin: 0 0 12px; font-size: 16px; color: #334155;">Today's Payments Breakdown</h3>
      <table>
        <thead>
          <tr>
            <th>Payment Channel</th>
            <th>Transactions</th>
            <th>Amount Collected</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Online (Razorpay)</td>
            <td>${data.razorpayCount}</td>
            <td>₹${data.razorpayTotal.toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td>Cash Counter</td>
            <td>${data.cashCount}</td>
            <td>₹${data.cashTotal.toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td>Free Coupon / Discount (₹0)</td>
            <td>${data.couponCount}</td>
            <td>₹0</td>
          </tr>
        </tbody>
      </table>

      ${data.todayRegistrantList.length > 0 ? `
        <div style="margin-top: 20px;">
          <h3 style="margin: 20px 0 12px; font-size: 16px; color: #334155;">Today's Registrations (${data.todayRegistrantList.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Form #</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${data.todayRegistrantList.slice(0, 50).map(r => `
                <tr>
                  <td>#${r.formNumber || '—'}</td>
                  <td>${r.fullName}</td>
                  <td>${r.mobileNumber || '—'}</td>
                  <td><span class="badge ${r.status === 'Approved' ? 'badge-approved' : 'badge-pending'}">${r.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${data.todayRegistrantList.length > 50 ? `<p style="font-size: 11px; color: #64748b; margin-top: 6px;">Showing first 50 of ${data.todayRegistrantList.length} records.</p>` : ''}
        </div>
      ` : '<p style="color: #64748b; font-size: 13px; margin-top: 20px;">No new registrations were submitted today.</p>'}
    </div>
    <div class="footer">
      This is an automated system report dispatched at 12:00 AM midnight.<br/>
      Shree Saibhajan Sanskrutik Mandal (Reg.) • Bhandup (W), Mumbai
    </div>
  </div>
</body>
</html>
    `;
  }

  async sendEmailViaResend({ to, subject, html }) {
    const { apiKey, from } = await this.getResendConfig();
    if (!apiKey) {
      throw new Error('Resend API Key is not configured. Please set RESEND_API_KEY in Admin Settings or .env');
    }

    const payload = {
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html
    };

    const res = await axios.post('https://api.resend.com/emails', payload, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return res.data;
  }

  async sendDailyMidnightReport() {
    try {
      console.log('[DailyReport] Compiling daily midnight report...');
      const data = await this.compileReportData();
      const html = this.generateHtml(data);

      const emailsSetting = await Setting.findByPk('DAILY_REPORT_EMAILS');
      const recipientEmails = (emailsSetting?.value || process.env.DAILY_REPORT_EMAILS || 'admin@shrisaibhajansanskrutikmandal.com')
        .split(',')
        .map(e => e.trim())
        .filter(Boolean);

      if (recipientEmails.length === 0) {
        console.warn('[DailyReport] No recipient email addresses configured in DAILY_REPORT_EMAILS.');
        return false;
      }

      const subject = `Padyatra ${data.year} Daily Registration Report - ${data.dateStr}`;
      const result = await this.sendEmailViaResend({
        to: recipientEmails,
        subject,
        html
      });

      console.log(`[DailyReport] Daily report dispatched via Resend to ${recipientEmails.join(', ')}`, result);
      return true;
    } catch (err) {
      console.error('[DailyReport] Error sending daily report:', err.response?.data || err.message);
      return false;
    }
  }

  async sendTestReport(targetEmail) {
    const data = await this.compileReportData();
    const html = this.generateHtml(data);

    const subject = `[TEST REPORT] Padyatra ${data.year} Daily Registration Report - ${data.dateStr}`;
    return this.sendEmailViaResend({
      to: targetEmail,
      subject,
      html
    });
  }
}

export default new DailyReportService();
