import axios from 'axios';
import Setting from '../models/Setting.js';

const PRIMARY_WABA_PHONE_ID = '1328564937013940';
const PRIMARY_WABA_TOKEN = 'dba4a0c022b57b5b83d44824b7743817df871d0f471e9732ecaa580facdcada1';

const FALLBACK_WABA_PHONE_ID = '107053422282430';
const FALLBACK_WABA_TOKEN = 'Snna4WqD8SY38zo8E17q7ETGWaDQeo77tyrsqmuHevHhxKoS40R';

function normalizeMobile(phoneNumber) {
  let target = String(phoneNumber || '').replace(/\D/g, '');
  if (target.length === 10) {
    target = '91' + target;
  }
  return target;
}

class WhatsAppService {
  async getSettings() {
    const settings = await Setting.findAll({
      where: {
        key: [
          'WABA_API_URL',
          'WABA_ACCESS_TOKEN',
          'WABA_PHONE_NUMBER_ID',
          'WABA_TEMPLATE_OTP',
          'WABA_TEMPLATE_REGISTRATION',
          'WABA_TEMPLATE_PAYMENT',
          'WABA_TEMPLATE_PAYMENT_LINK',
          'WABA_TEMPLATE_GUARDIAN'
        ]
      }
    });

    const config = {};
    settings.forEach(s => config[s.key] = s.value);
    
    return {
      apiUrl: config['WABA_API_URL'] || 'https://waba.mpocket.in/api/v1/messages',
      token: config['WABA_ACCESS_TOKEN'] || process.env.WABA_ACCESS_TOKEN || PRIMARY_WABA_TOKEN,
      phoneNumberId: config['WABA_PHONE_NUMBER_ID'] || process.env.WABA_PHONE_NUMBER_ID || PRIMARY_WABA_PHONE_ID,
      templateOtp: config['WABA_TEMPLATE_OTP'] || 'otp_verification',
      templateRegistration: config['WABA_TEMPLATE_REGISTRATION'] || 'registration_success',
      templatePayment: config['WABA_TEMPLATE_PAYMENT'] || 'payment_success',
      templatePaymentLink: config['WABA_TEMPLATE_PAYMENT_LINK'] || 'payment_link',
      templateGuardian: config['WABA_TEMPLATE_GUARDIAN'] || 'guardian_notification'
    };
  }

  /**
   * Dispatches text message directly via verified WABA Cloud gateway
   */
  async sendTextMessage(mobileNumber, textMessage) {
    const target = normalizeMobile(mobileNumber);
    if (!target || target.length < 12) {
      console.warn(`[WhatsAppService] Skipping invalid phone number: ${mobileNumber}`);
      return false;
    }

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: target,
      type: 'text',
      text: {
        body: textMessage
      }
    };

    // Attempt 1: Primary WABA Gateway
    try {
      const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
        },
        timeout: 10000
      });
      console.log(`[WhatsAppService] Message sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
      return { success: true, messageId: res.data?.messages?.[0]?.id };
    } catch (primaryErr) {
      console.warn(`[WhatsAppService] Primary WABA failed for ${target}:`, primaryErr.response?.data || primaryErr.message);
    }

    // Attempt 2: Fallback WABA Gateway
    try {
      const resFallback = await axios.post(`https://waba.mpocket.in/api/${FALLBACK_WABA_PHONE_ID}/messages`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${FALLBACK_WABA_TOKEN}`
        },
        timeout: 10000
      });
      console.log(`[WhatsAppService] Fallback message sent to ${target}:`, resFallback.data?.messages?.[0]?.id || 'OK');
      return { success: true, messageId: resFallback.data?.messages?.[0]?.id };
    } catch (fallbackErr) {
      console.error(`[WhatsAppService] All WABA gateways failed for ${target}:`, fallbackErr.response?.data || fallbackErr.message);
      return { success: false, error: fallbackErr.message };
    }
  }

  async sendTemplateMessage(mobileNumber, templateName, parameters = []) {
    const config = await this.getSettings();
    const target = normalizeMobile(mobileNumber);

    try {
      const payload = {
        messaging_product: "whatsapp",
        to: target,
        type: "template",
        template: {
          name: templateName,
          language: {
            code: "en"
          },
          components: [
            {
              type: "body",
              parameters: parameters
            }
          ]
        }
      };

      const response = await axios.post(`https://waba.mpocket.in/api/${config.phoneNumberId}/messages`, payload, {
        headers: {
          'Authorization': `Bearer ${config.token}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      console.warn(`[WhatsAppService] Template message failed for ${target}, trying text fallback...`);
      return false;
    }
  }

  async sendOTP(mobileNumber, otpCode) {
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n\nआपला पदयात्रा पडताळणी ओटीपी (OTP): *${otpCode}*\n\nहा ओटीपी कोणाशीही शेअर करू नका.`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendRegistrationSuccess(mobileNumber, name, formNumber) {
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n*वार्षिक शिर्डी पालखी पदयात्रा २०२६*\n\nजय साईराम *${name}*,\nआपली वार्षिक शिर्डी पदयात्रा नोंदणी यशस्वी झाली आहे!\n\n📋 *आपला अधिकृत फॉर्म क्र.:* *#${formNumber}*\n📅 पदयात्रा कालावधी: २३ डिसेंबर ते ३१ डिसेंबर\n📍 मार्ग: भांडुप (मुंबई) ते श्री क्षेत्र शिर्डी\n\nआपला डिजिटल पास व ओळखपत्र पाहण्यासाठी भेट द्या:\nhttps://shrisaibhajansanskrutikmandal.com/payment\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendPaymentSuccess(mobileNumber, name, amount, receiptNumber) {
    const feeText = Number(amount) === 0 ? 'मोफत फॉर्म (₹0)' : `₹${amount}`;
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n\nजय साईराम *${name}*,\nआपले पदयात्रा नोंदणी शुल्क *${feeText}* यशस्वीरित्या नोंदवले गेले आहे.\n\n🧾 पावती क्र.: *${receiptNumber}*\nआपला अधिकृत डिजिटल प्रवेश पास व पावती तात्काळ डाउनलोड करण्यासाठी भेट द्या:\nhttps://shrisaibhajansanskrutikmandal.com/payment\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendPaymentLink(mobileNumber, name, paymentLink) {
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n\nजय साईराम *${name}*,\nआपल्या शिर्डी पदयात्रा नोंदणीचे शुल्क भरण्यासाठी कृपया खालील सुरक्षित लिंकवर क्लिक करा:\n${paymentLink}\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  /**
   * Guardian Confirmation Notification:
   * Sends clear notification to the devotee's guardian confirming the Padyatri is attending the Padyatra.
   */
  async sendGuardianConfirmation(mobileNumber, padyatriName, formNumber) {
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n*वार्षिक शिर्डी पालखी पदयात्रा सोहळा* (२३ ते ३१ डिसेंबर)\n\nप्रिय पालक/नातेवाईक,\nआपले पाल्य / कुटुंबीय *${padyatriName}* (नोंदणी क्र. #${formNumber}) हे यावर्षीच्या श्री साईबाबा पालखी पदयात्रेत (भांडुप ते शिर्डी - ९ दिवसीय पायी वारी) सहभागी होत आहेत.\n\n📋 *पदयात्री तपशील:*\n• पदयात्रीचे नाव: *${padyatriName}*\n• अधिकृत फॉर्म / पास क्र.: *#${formNumber}*\n• पदयात्रा कालावधी: २३ डिसेंबर ते ३१ डिसेंबर\n• मार्ग: भांडुप (मुंबई) ते श्री क्षेत्र शिर्डी\n\nआपत्कालीन संपर्क व सुरक्षेसाठी आपला मोबाईल नंबर अधिकृत पालकाचा संपर्क म्हणून नोंदवला गेला आहे. पदयात्रेदरम्यान संपूर्ण वैद्यकीय पथक, रुग्णवाहिका, सुरक्षा, भोजन व मुक्काम व्यवस्था मंडळाकडून उपलब्ध असेल.\n\n📞 अधिक माहिती व मदत: +91 98699 83860\n🌐 अधिकृत पोर्टल: https://shrisaibhajansanskrutikmandal.com\n\n— *श्री साईभजन सांस्कृतिक मंडळ (रजि.)*`;

    return this.sendTextMessage(mobileNumber, text);
  }
}

export default new WhatsAppService();
