import crypto from 'crypto';
import { Op } from 'sequelize';
import whatsappService from './whatsappService.js';
import { sendDevoteeReceiptAndIDCardEmail, generateSinglePageIDCard } from './receiptEmailService.js';
import Registration from '../models/Registration.js';
import Setting from '../models/Setting.js';

const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';
const PUBLIC_BASE_URL = (process.env.PUBLIC_URL || 'https://shrisaibhajansanskrutikmandal.com').replace(/\/$/, '');

const parseDyn = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch { return {}; }
  }
  return raw;
};

/**
 * Generates a compact (<115 char) HMAC-signed URL for /uploads/ID_Card_Single_<formNo>.pdf
 * so WABA gateways with VARCHAR(255) `url` columns accept & log it with HTTP 200.
 */
export const buildShortSignedIdCardUrl = (formNumber, ttlSeconds = 15 * 60) => {
  const formNo = String(formNumber);
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`wa_id:${formNo}:${exp}`)
    .digest('hex')
    .slice(0, 24);
  return `${PUBLIC_BASE_URL}/uploads/ID_Card_Single_${formNo}.pdf?e=${exp}&s=${sig}`;
};

/**
 * Generates a single-page Front-Only ID Card PDF (Name + Form Number + Photo + QR)
 * and delivers it via the Marathi Meta UTILITY template (saibhajan_id_card_pdf).
 * Tracks delivery & attempts in registration.dynamicData.whatsappIdCardSent to strictly prevent duplicates.
 */
export const dispatchWhatsAppSingleIDCard = async (registration, { force = false, paymentInfo = null } = {}) => {
  try {
    if (!registration || !registration.mobileNumber || Number(registration.formNumber) <= 0) {
      return { success: false, skipped: true, reason: 'Invalid registration or Form #0' };
    }

    const existingDyn = parseDyn(registration.dynamicData);
    if (!force && existingDyn?.whatsappIdCardSent?.sentAt) {
      return { success: true, alreadySent: true, info: existingDyn.whatsappIdCardSent };
    }

    // Generate single-page front-only ID Card PDF (ID_Card_Single_<formNumber>.pdf)
    const singleCard = await generateSinglePageIDCard(registration);
    if (!singleCard?.relativeUrl) {
      return { success: false, error: 'Failed to generate single-page ID card PDF' };
    }

    const signedDocUrl = buildShortSignedIdCardUrl(registration.formNumber, 15 * 60);
    const displayName = registration.marathiName || registration.fullName || 'साईभक्त';
    const filename = `Saibhajan_ID_Card_${registration.formNumber}.pdf`;

    const waRes = await whatsappService.sendIDCardPDF(
      registration.mobileNumber,
      displayName,
      registration.formNumber,
      signedDocUrl,
      filename,
      paymentInfo
    );

    // Mark sent on success OR if gateway returned an ambiguous 5xx (never loop-retry an ambiguous 500 that may have delivered)
    const shouldMarkHandled = Boolean(waRes?.success) || (!waRes?.templatePending && /500|Internal Server Error/i.test(String(waRes?.error || '')));
    if (shouldMarkHandled && typeof registration.save === 'function') {
      registration.dynamicData = {
        ...existingDyn,
        whatsappIdCardSent: {
          sentAt: new Date().toISOString(),
          messageId: waRes?.messageId || 'ambiguous_gateway_response',
          formNumber: registration.formNumber,
          file: singleCard.filename
        }
      };
      registration.changed('dynamicData', true);
      await registration.save();
    }

    return waRes;
  } catch (err) {
    console.error(`[WhatsAppIDCard] Failed for Form #${registration?.formNumber}:`, err.message);
    return { success: false, error: err.message };
  }
};

export const sendNotifications = async (registration, payment) => {
  try {
    console.log(`[Notifications] Sending payment success notifications for Form ${registration.formNumber}...`);

    const participantName = registration.fullName || registration.name || 'Participant';
    const amount = payment?.amount || 0;
    const receiptNo = `receipt_order_${registration.id}`;

    // 1. Send Official Receipt PDF + 2-Sided ID Card PDF directly via Email (Resend)
    try {
      const emailRes = await sendDevoteeReceiptAndIDCardEmail({ registration, payment });
      if (emailRes?.success) {
        console.log(`[Notifications] Email with Receipt + ID Card PDFs dispatched to ${emailRes.email} (Resend ID: ${emailRes.resendId})`);
      } else {
        console.log(`[Notifications] Email skipped/status for Form #${registration.formNumber}:`, emailRes?.reason || emailRes?.error);
      }
    } catch (emailErr) {
      console.error('[Notifications] Email dispatch failed:', emailErr.message);
    }

    // 2. COMBINED SINGLE WHATSAPP MESSAGE (ID Card PDF + Payment Confirmation)
    // Devotee receives strictly 1 message with ID Card PDF attachment & payment confirmation
    let devoteeWhatsAppDelivered = false;
    if (registration.photoUrl && Number(registration.formNumber) > 0) {
      try {
        const idCardWaRes = await dispatchWhatsAppSingleIDCard(registration, {
          paymentInfo: { amount, receiptNo }
        });
        if (idCardWaRes?.success) {
          devoteeWhatsAppDelivered = true;
          console.log(`[Notifications] Combined single WhatsApp message (ID Card PDF + Payment) dispatched for Form #${registration.formNumber}`);
        } else {
          console.warn(`[Notifications] Combined WhatsApp ID Card deferred for Form #${registration.formNumber}:`, idCardWaRes?.error || idCardWaRes?.reason);
        }
      } catch (idErr) {
        console.warn('[Notifications] Combined WhatsApp ID Card error:', idErr.message);
      }
    }

    // Fallback: If devotee has no photo or ID card could not be dispatched, send payment receipt template only
    if (!devoteeWhatsAppDelivered) {
      try {
        await whatsappService.sendPaymentSuccess(
          registration.mobileNumber,
          participantName,
          amount,
          receiptNo
        );
        console.log(`[Notifications] Fallback single WhatsApp payment receipt sent to ${registration.mobileNumber}`);
      } catch (waErr) {
        console.warn('[Notifications] Fallback WhatsApp payment receipt failed:', waErr.message);
      }
    }

    // 3. Send a message to the guardian confirming Padyatri attendance
    if (registration.guardianMobileNumber) {
      try {
        await whatsappService.sendGuardianConfirmation(
          registration.guardianMobileNumber,
          participantName,
          registration.formNumber
        );
        console.log(`[Notifications] WhatsApp guardian confirmation sent to ${registration.guardianMobileNumber}`);
      } catch (gErr) {
        console.warn('[Notifications] Failed to send guardian confirmation:', gErr.message);
      }
    }

    return true;
  } catch (error) {
    console.error('[Notifications] Failed:', error);
    return false;
  }
};

let morningDispatcherRunning = false;

/**
 * Automated Daytime Dispatcher (runs at 9:00 AM IST onwards, between 09:00 and 20:59 IST):
 * Sends the single-page ID Card PDF via Marathi UTILITY template to all already-registered
 * paid devotees who haven't received it on WhatsApp yet (and have a photo uploaded).
 */
export const startMorningIDCardDispatcher = (intervalMs = 5 * 60 * 1000) => {
  console.log(`[MorningIDCard] Scheduler armed (sends unsent single-page ID Card PDFs starting 09:00 AM IST, polling every ${Math.round(intervalMs / 1000)}s)`);

  const sweep = async () => {
    if (morningDispatcherRunning) return;

    // Only dispatch during polite daytime hours: 09:00 AM - 08:59 PM IST
    const istHour = parseInt(
      new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false }).format(new Date()),
      10
    );
    if (isNaN(istHour) || istHour < 9 || istHour >= 21) return;

    morningDispatcherRunning = true;
    try {
      const yearSetting = await Setting.findByPk('CURRENT_EVENT_YEAR');
      const curYear = yearSetting ? parseInt(yearSetting.value, 10) : new Date().getFullYear();

      const paidRegs = await Registration.findAll({
        where: {
          year: curYear,
          paymentStatus: 'Completed',
          formNumber: { [Op.gt]: 0 },
          mobileNumber: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] },
          photoUrl: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] }
        },
        order: [['formNumber', 'ASC']]
      });

      const unsent = paidRegs.filter((r) => !parseDyn(r.dynamicData)?.whatsappIdCardSent?.sentAt);
      if (unsent.length === 0) return;

      console.log(`[MorningIDCard] 9 AM+ IST sweep found ${unsent.length} paid devotee(s) pending single-page WhatsApp ID Card PDF...`);
      for (const reg of unsent) {
        const res = await dispatchWhatsAppSingleIDCard(reg);
        if (res?.templatePending) {
          console.warn('[MorningIDCard] Template saibhajan_id_card_pdf still pending Meta approval; will retry next cycle.');
          break;
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
    } catch (err) {
      console.error('[MorningIDCard] Sweep error:', err.message);
    } finally {
      morningDispatcherRunning = false;
    }
  };

  setInterval(sweep, intervalMs);
  // Also run once 20s after boot in case server restarts during daytime (>= 9 AM IST)
  setTimeout(sweep, 20000);
};
