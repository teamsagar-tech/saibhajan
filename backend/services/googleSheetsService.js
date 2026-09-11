import Setting from '../models/Setting.js';

/**
 * Sends participant data to the Google Apps Script Webhook
 * @param {Object} registration 
 * @param {Object} payment 
 */
export const syncRegistrationToSheets = async (registration, payment) => {
  try {
    const webhookSetting = await Setting.findByPk('GOOGLE_SHEETS_WEBHOOK_URL');
    if (!webhookSetting || !webhookSetting.value) {
      console.log('[Google Sheets Sync] Aborted: GOOGLE_SHEETS_WEBHOOK_URL is not configured.');
      return;
    }

    const payload = {
      formNumber: registration.formNumber,
      fullName: registration.fullName,
      address: registration.address || 'N/A',
      mobileNumber: registration.mobileNumber,
      amountPaid: payment.amount,
      transactionId: payment.razorpayPaymentId || payment.id,
      paymentDate: new Date().toISOString()
    };

    console.log(`[Google Sheets Sync] Syncing Form #${payload.formNumber} to webhook...`);

    const response = await fetch(webhookSetting.value, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      console.log(`[Google Sheets Sync] Successfully synced Form #${payload.formNumber}`);
    } else {
      console.error(`[Google Sheets Sync] Failed to sync. Status: ${response.status}`);
    }
  } catch (error) {
    console.error('[Google Sheets Sync] Error syncing to Sheets:', error);
  }
};
