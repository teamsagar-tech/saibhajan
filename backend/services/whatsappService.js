import axios from 'axios';
import Setting from '../models/Setting.js';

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
          'WABA_TEMPLATE_PAYMENT_LINK'
        ]
      }
    });

    const config = {};
    settings.forEach(s => config[s.key] = s.value);
    
    return {
      apiUrl: config['WABA_API_URL'] || 'https://waba.mpocket.in/api/v1/messages',
      token: config['WABA_ACCESS_TOKEN'] || process.env.WABA_ACCESS_TOKEN,
      phoneNumberId: config['WABA_PHONE_NUMBER_ID'] || process.env.WABA_PHONE_NUMBER_ID,
      templateOtp: config['WABA_TEMPLATE_OTP'] || 'otp_verification',
      templateRegistration: config['WABA_TEMPLATE_REGISTRATION'] || 'registration_success',
      templatePayment: config['WABA_TEMPLATE_PAYMENT'] || 'payment_success',
      templatePaymentLink: config['WABA_TEMPLATE_PAYMENT_LINK'] || 'payment_link'
    };
  }

  async sendTemplateMessage(mobileNumber, templateName, parameters = []) {
    const config = await this.getSettings();

    if (!config.token) {
      console.warn('WABA_ACCESS_TOKEN not set in DB, skipping WhatsApp message.');
      return false;
    }

    try {
      let formattedMobile = String(mobileNumber).trim();
      if (formattedMobile.length === 10) {
        formattedMobile = `91${formattedMobile}`;
      } else if (formattedMobile.startsWith('+')) {
        formattedMobile = formattedMobile.substring(1);
      }

      const payload = {
        messaging_product: "whatsapp",
        to: formattedMobile,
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

      if (config.phoneNumberId) {
        payload.phone_number_id = config.phoneNumberId;
      }

      const response = await axios.post(config.apiUrl, payload, {
        headers: {
          'Authorization': `Bearer ${config.token}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error(`Error sending WhatsApp message to ${mobileNumber}:`, error.response?.data || error.message);
      return false;
    }
  }

  async sendOTP(mobileNumber, otpCode) {
    const config = await this.getSettings();
    const parameters = [
      { type: 'text', text: String(otpCode) }
    ];
    return this.sendTemplateMessage(mobileNumber, config.templateOtp, parameters);
  }

  async sendRegistrationSuccess(mobileNumber, name, formNumber) {
    const config = await this.getSettings();
    const parameters = [
      { type: 'text', text: name },
      { type: 'text', text: String(formNumber) }
    ];
    return this.sendTemplateMessage(mobileNumber, config.templateRegistration, parameters);
  }

  async sendPaymentSuccess(mobileNumber, name, amount, receiptNumber) {
    const config = await this.getSettings();
    const parameters = [
      { type: 'text', text: name },
      { type: 'text', text: String(amount) },
      { type: 'text', text: String(receiptNumber) }
    ];
    return this.sendTemplateMessage(mobileNumber, config.templatePayment, parameters);
  }

  async sendPaymentLink(mobileNumber, name, paymentLink) {
    const config = await this.getSettings();
    const parameters = [
      { type: 'text', text: name },
      { type: 'text', text: paymentLink }
    ];
    return this.sendTemplateMessage(mobileNumber, config.templatePaymentLink, parameters);
  }

  async sendGuardianConfirmation(mobileNumber, padyatriName, formNumber) {
    const config = await this.getSettings();
    const template = config['WABA_TEMPLATE_GUARDIAN'] || config.templateRegistration || 'guardian_notification';
    const parameters = [
      { type: 'text', text: padyatriName },
      { type: 'text', text: String(formNumber) }
    ];
    return this.sendTemplateMessage(mobileNumber, template, parameters);
  }
}

export default new WhatsAppService();
