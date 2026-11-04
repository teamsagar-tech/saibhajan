import whatsappService from './whatsappService.js';
import dailyReportService from './dailyReportService.js';
import Setting from '../models/Setting.js';

/**
 * Sends delivery confirmation via selected runtime channel (WHATSAPP, EMAIL, BOTH, or NONE).
 */
export async function sendKitDeliveryConfirmation(registration, channel = 'WHATSAPP', deliveredBy = 'Admin') {
  const results = { whatsapp: false, email: false };
  if (!channel || channel === 'NONE') return results;

  const participantName = registration.fullName || registration.name || 'पदयात्री';
  const formNo = registration.formNumber || registration.id;
  const mobile = registration.mobileNumber;
  const email = registration.email;
  const deliveryDateStr = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  // 1. WhatsApp Confirmation
  if (channel === 'WHATSAPP' || channel === 'BOTH') {
    if (mobile) {
      try {
        const config = await whatsappService.getSettings();
        const kitTemplate = config['WABA_TEMPLATE_KIT'];

        if (kitTemplate) {
          const params = [
            { type: 'text', text: participantName },
            { type: 'text', text: String(formNo) }
          ];
          results.whatsapp = await whatsappService.sendTemplateMessage(mobile, kitTemplate, params);
        } else if (config.templateRegistration) {
          // Send official template
          results.whatsapp = await whatsappService.sendTemplateMessage(mobile, config.templateRegistration, [
            { type: 'text', text: participantName },
            { type: 'text', text: String(formNo) }
          ]);
        }
        console.log(`[KitDelivery] WhatsApp confirmation dispatched to ${mobile} for Form #${formNo}`);
      } catch (err) {
        console.error('[KitDelivery] Failed to send WhatsApp notification:', err.message);
      }
    }
  }

  // 2. Email Confirmation
  if (channel === 'EMAIL' || channel === 'BOTH') {
    if (email) {
      try {
        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #fed7aa; border-radius: 12px; overflow: hidden; background: #ffffff;">
            <div style="background: #e3000f; color: white; padding: 20px; text-align: center;">
              <h2 style="margin: 0; font-size: 20px; font-weight: bold;">श्री साईभजन सांस्कृतिक मंडळ (रजि.)</h2>
              <p style="margin: 5px 0 0 0; font-size: 13px; opacity: 0.9;">भांडुप ते शिर्डी पालखीसह पदयात्रा सोहळा</p>
            </div>
            <div style="padding: 24px;">
              <p style="font-size: 16px; color: #1e293b; margin-top: 0;">सस्नेह नमस्कार साईभक्त <strong>${participantName}</strong>,</p>
              
              <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0; border-radius: 6px;">
                <p style="margin: 0; font-size: 16px; color: #065f46; font-weight: bold;">
                  ✓ आपला पदयात्रा किट (Padyatra Kit) सुपूर्द करण्यात आला आहे.
                </p>
                <div style="margin-top: 10px; font-size: 13px; color: #334155; line-height: 1.6;">
                  <div>• <strong>फॉर्म क्रं.:</strong> #${formNo}</div>
                  <div>• <strong>सुपूर्द तारीख व वेळ:</strong> ${deliveryDateStr}</div>
                  <div>• <strong>सुपूर्द करणारा:</strong> ${deliveredBy || 'मंडळ स्वयंसेवक'}</div>
                </div>
              </div>

              <p style="font-size: 14px; color: #475569; line-height: 1.6;">
                आपण पदयात्रा किट प्राप्त केल्याची नोंद अधिकृत सिस्टीममध्ये झाली आहे. पदयात्रेदरम्यान मंडळाच्या सर्व नियमांचे पालन करून शिर्डी पदयात्रेचा आनंद घ्यावा ही नम्र विनंती.
              </p>

              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #f1f5f9; text-align: center; color: #94a3b8; font-size: 12px;">
                ।। ॐ श्री साईनाथाय नमः ।।<br/>
                श्री साईभजन सांस्कृतिक मंडळ, २६, आदर्श सहकार सोसायटी, गणेश नगर, गणेश पथ, भांडुप (प.), मुंबई - ४०० ०७८
              </div>
            </div>
          </div>
        `;

        results.email = await dailyReportService.sendEmailViaResend({
          to: [email],
          subject: `किट वाटप पावती - फॉर्म #${formNo} | श्री साईभजन सांस्कृतिक मंडळ`,
          html
        });
        console.log(`[KitDelivery] Email confirmation dispatched to ${email} for Form #${formNo}`);
      } catch (err) {
        console.error('[KitDelivery] Failed to send Email notification:', err.message);
      }
    }
  }

  return results;
}

