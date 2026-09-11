import Setting from '../models/Setting.js';

export const syncToGoogleSheets = async (registration, payment) => {
  try {
    const webhookSetting = await Setting.findByPk('GOOGLE_SHEETS_WEBHOOK_URL');
    if (!webhookSetting || !webhookSetting.value) {
      console.log('[Google Sheets Sync] Aborted: GOOGLE_SHEETS_WEBHOOK_URL is not configured.');
      return false;
    }

    const payload = {
      formNumber: registration.formNumber,
      fullName: registration.fullName,
      address: registration.address || 'N/A',
      mobileNumber: registration.mobileNumber,
      amountPaid: payment.amount,
      transactionId: payment.razorpayPaymentId || payment.status,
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
      return true;
    } else {
      console.error(`[Google Sheets Sync] Failed to sync. Status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error('[Google Sheets Sync] Error syncing to Sheets:', error);
    return false;
  }
};
