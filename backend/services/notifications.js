import whatsappService from './whatsappService.js';

export const sendNotifications = async (registration, payment) => {
  try {
    console.log(`[Notifications] Sending payment success notification for Form ${registration.formNumber}...`);
    
    // Attempt to send WhatsApp notification
    const participantName = registration.fullName || registration.name || 'Participant';
    const amount = payment.amount || 0;
    const receiptNo = `receipt_order_${registration.id}`; // using the generated ID or razorpayOrderId

    await whatsappService.sendPaymentSuccess(
      registration.mobileNumber,
      participantName,
      amount,
      receiptNo
    );
    
    console.log(`[Notifications] WhatsApp payment receipt sent to ${registration.mobileNumber}`);
    return true;
  } catch (error) {
    console.error('[Notifications] Failed:', error);
    return false;
  }
};
