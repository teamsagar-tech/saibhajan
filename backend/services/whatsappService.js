import axios from 'axios';
import Setting from '../models/Setting.js';

const PRIMARY_WABA_PHONE_ID = '1329552293585635';
const PRIMARY_WABA_TOKEN = 'd72aaa510632b0841ddc60d21101024a8c6ed72b2ebfb7e70faa83725b2769568f63e4275c9eafee8a9dfad7d1851f3c';
const PRIMARY_WABA_ID = '1109851134758469';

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
            code: "mr"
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
    const target = normalizeMobile(mobileNumber);
    if (!target || target.length < 12) {
      console.warn(`[WhatsAppService] Skipping invalid phone number: ${mobileNumber}`);
      return false;
    }

    // 1. Send Meta-approved OTP Authentication template with Copy Code button (mr, with en_US fallback)
    for (const lang of ['mr', 'en_US']) {
      try {
        const payload = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: target,
          type: 'template',
          template: {
            name: 'saibhajan_otp',
            language: { code: lang },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: String(otpCode) }
                ]
              },
              {
                type: 'button',
                sub_type: 'url',
                index: '0',
                parameters: [
                  { type: 'text', text: String(otpCode) }
                ]
              }
            ]
          }
        };

        const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
          },
          timeout: 10000
        });

        console.log(`[WhatsAppService] Approved OTP Template (${lang}) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
        return { success: true, messageId: res.data?.messages?.[0]?.id };
      } catch (templateErr) {
        console.warn(`[WhatsAppService] Template (${lang}) failed for ${target}:`, templateErr.response?.data || templateErr.message);
      }
    }

    // 2. Direct text message fallback
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n*वार्षिक शिर्डी पालखी पदयात्रा २०२६*\n\nजय साईराम,\nआपला पदयात्रा पडताळणी ओटीपी (OTP) खालीलप्रमाणे आहे:\n\n🔐 *ओटीपी कोड: ${otpCode}*\n\nहा ओटीपी कोणाशीही शेअर करू नका. कृपया नोंदणी फॉर्म पूर्ण करण्यासाठी हा कोड प्रविष्ट करा.\n\n— *श्री साईभजन सांस्कृतिक मंडळ (रजि.)*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendRegistrationSuccess(mobileNumber, name, formNumber) {
    const target = normalizeMobile(mobileNumber);
    if (target && target.length >= 12) {
      try {
        const payload = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: target,
          type: 'template',
          template: {
            name: 'saibhajan_registration_success',
            language: { code: 'mr' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: String(name || 'साईभक्त').trim() },
                  { type: 'text', text: String(formNumber) }
                ]
              }
            ]
          }
        };
        const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}` },
          timeout: 10000
        });
        console.log(`[WhatsAppService] Registration Success Template (mr) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
        return { success: true, messageId: res.data?.messages?.[0]?.id };
      } catch (templateErr) {
        console.warn(`[WhatsAppService] Registration template failed for ${target}, falling back to text:`, templateErr.response?.data || templateErr.message);
      }
    }
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n*वार्षिक शिर्डी पालखी पदयात्रा २०२६*\n\nजय साईराम *${name}*,\nआपली वार्षिक शिर्डी पदयात्रा नोंदणी यशस्वी झाली आहे!\n\n📋 *आपला अधिकृत फॉर्म क्र.:* *#${formNumber}*\n📅 पदयात्रा कालावधी: २३ डिसेंबर ते ३१ डिसेंबर\n📍 मार्ग: भांडुप (मुंबई) ते श्री क्षेत्र शिर्डी\n\nआपला डिजिटल पास व ओळखपत्र पाहण्यासाठी भेट द्या:\nhttps://shrisaibhajansanskrutikmandal.com/payment\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendPaymentSuccess(mobileNumber, name, amount, receiptNumber) {
    const feeText = Number(amount) === 0 ? 'मोफत फॉर्म (₹0)' : `₹${amount}`;
    const target = normalizeMobile(mobileNumber);
    if (target && target.length >= 12) {
      try {
        const payload = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: target,
          type: 'template',
          template: {
            name: 'saibhajan_payment_success',
            language: { code: 'mr' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: String(name || 'साईभक्त').trim() },
                  { type: 'text', text: feeText },
                  { type: 'text', text: String(receiptNumber || 'PAID') }
                ]
              }
            ]
          }
        };
        const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}` },
          timeout: 10000
        });
        console.log(`[WhatsAppService] Payment Success Template (mr) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
        return { success: true, messageId: res.data?.messages?.[0]?.id };
      } catch (templateErr) {
        console.warn(`[WhatsAppService] Payment success template failed for ${target}, falling back to text:`, templateErr.response?.data || templateErr.message);
      }
    }
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n\nजय साईराम *${name}*,\nआपले पदयात्रा नोंदणी शुल्क *${feeText}* यशस्वीरित्या नोंदवले गेले आहे.\n\n🧾 पावती क्र.: *${receiptNumber}*\nआपला अधिकृत डिजिटल प्रवेश पास व पावती तात्काळ डाउनलोड करण्यासाठी भेट द्या:\nhttps://shrisaibhajansanskrutikmandal.com/payment\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  async sendPaymentLink(mobileNumber, name, paymentLink) {
    const target = normalizeMobile(mobileNumber);
    const cleanName = String(name || 'साईभक्त').trim();
    const cleanLink = String(paymentLink || '').trim();
    const idMatch = cleanLink.match(/[?&]id=([^&]+)/);
    const regIdParam = idMatch ? idMatch[1] : '';

    if (target && target.length >= 12 && regIdParam) {
      try {
        const payload = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: target,
          type: 'template',
          template: {
            name: 'saibhajan_payment_link',
            language: { code: 'mr' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: cleanName },
                  { type: 'text', text: cleanLink }
                ]
              },
              {
                type: 'button',
                sub_type: 'url',
                index: '0',
                parameters: [
                  { type: 'text', text: String(regIdParam) }
                ]
              }
            ]
          }
        };
        const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}` },
          timeout: 10000
        });
        console.log(`[WhatsAppService] Payment Link Template (mr) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
        return { success: true, messageId: res.data?.messages?.[0]?.id };
      } catch (templateErr) {
        console.warn(`[WhatsAppService] Payment link template failed for ${target}, falling back to text:`, templateErr.response?.data || templateErr.message);
      }
    }
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n\nजय साईराम *${cleanName}*,\nआपल्या शिर्डी पदयात्रा नोंदणीचे शुल्क भरण्यासाठी कृपया खालील सुरक्षित लिंकवर क्लिक करा:\n${cleanLink}\n\n— *श्री साईभजन सांस्कृतिक मंडळ*`;
    return this.sendTextMessage(mobileNumber, text);
  }

  /**
   * Guardian Confirmation Notification:
   * Sends clear notification to the devotee's guardian confirming the Padyatri is attending the Padyatra.
   * Uses the Meta-approved UTILITY template (guardian_notification) with direct text fallback.
   */
  async sendGuardianConfirmation(mobileNumber, padyatriName, formNumber) {
    const target = normalizeMobile(mobileNumber);
    if (!target || target.length < 12) {
      console.warn(`[WhatsAppService] Skipping invalid phone number: ${mobileNumber}`);
      return false;
    }

    // 1. Try approved Meta UTILITY template in Marathi (mr)
    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: target,
        type: 'template',
        template: {
          name: 'guardian_notification',
          language: { code: 'mr' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: String(padyatriName) },
                { type: 'text', text: String(formNumber) }
              ]
            }
          ]
        }
      };

      const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
        },
        timeout: 10000
      });

      console.log(`[WhatsAppService] Guardian Template (mr) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
      return { success: true, messageId: res.data?.messages?.[0]?.id };
    } catch (templateErr) {
      console.warn(`[WhatsAppService] Guardian template (mr) failed for ${target}:`, templateErr.response?.data || templateErr.message);
    }

    // 2. Direct Marathi text message fallback (Never English)
    const text = `🚩 *श्री साईभजन सांस्कृतिक मंडळ (भांडुप)* 🚩\n*वार्षिक शिर्डी पालखी पदयात्रा सोहळा २०२६* (२३ ते ३१ डिसेंबर)\n\nप्रिय पालक/नातेवाईक,\nआपले पाल्य / कुटुंबीय *${padyatriName}* (नोंदणी क्र. #${formNumber}) हे यावर्षीच्या श्री साईबाबा पालखी पदयात्रेत (भांडुप ते शिर्डी - ९ दिवसीय पायी वारी) सहभागी होत आहेत.\n\n📋 *पदयात्री तपशील:*\n• पदयात्रीचे नाव: *${padyatriName}*\n• अधिकृत फॉर्म / पास क्र.: *#${formNumber}*\n• पदयात्रा कालावधी: २३ डिसेंबर ते ३१ डिसेंबर\n• मार्ग: भांडुप (मुंबई) ते श्री क्षेत्र शिर्डी\n\nआपत्कालीन संपर्क व सुरक्षेसाठी आपला मोबाईल नंबर अधिकृत पालकाचा संपर्क म्हणून नोंदवला गेला आहे. पदयात्रेदरम्यान संपूर्ण वैद्यकीय पथक, रुग्णवाहिका, सुरक्षा, भोजन व मुक्काम व्यवस्था मंडळाकडून उपलब्ध असेल.\n\n🌐 अधिकृत पोर्टल: https://shrisaibhajansanskrutikmandal.com\n\n— *श्री साईभजन सांस्कृतिक मंडळ (रजि.)*`;

    return this.sendTextMessage(mobileNumber, text);
  }

  /**
   * Document Re-upload Request (Marathi, Template + Button Only):
   * Strictly sends ONLY via the Meta-approved Marathi UTILITY template (saibhajan_reupload_document)
   * with the secure upload link inside the URL button ONLY — never sends a conversation text fallback
   * and never puts the link in message body text.
   */
  async sendDocumentReuploadRequest(mobileNumber, name, formNumber, docLabelMr, reuploadToken) {
    const target = normalizeMobile(mobileNumber);
    if (!target || target.length < 12) {
      console.warn(`[WhatsAppService] Skipping invalid phone number for re-upload request: ${mobileNumber}`);
      return { success: false, error: 'Invalid mobile number' };
    }

    const cleanName = String(name || 'साईभक्त').trim();
    const cleanFormNo = String(formNumber ?? '').trim() || '—';
    const cleanDocLabel = String(docLabelMr || 'आधार कार्ड').trim();
    const cleanToken = String(reuploadToken || '').trim();

    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: target,
        type: 'template',
        template: {
          name: 'saibhajan_reupload_document',
          language: { code: 'mr' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: cleanName },
                { type: 'text', text: cleanFormNo },
                { type: 'text', text: cleanDocLabel }
              ]
            },
            {
              type: 'button',
              sub_type: 'url',
              index: '0',
              parameters: [
                { type: 'text', text: cleanToken }
              ]
            }
          ]
        }
      };

      const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
        },
        timeout: 10000
      });

      console.log(`[WhatsAppService] Re-upload Request Template (mr) sent to ${target}:`, res.data?.messages?.[0]?.id || 'OK');
      return { success: true, channel: 'template', messageId: res.data?.messages?.[0]?.id };
    } catch (templateErr) {
      const errData = templateErr.response?.data?.error || templateErr.response?.data || templateErr.message;
      const errCode = templateErr.response?.data?.error?.code;
      console.error(`[WhatsAppService] Re-upload template failed for ${target} (no text fallback sent):`, errData);
      const isPending = errCode === 132001;
      return {
        success: false,
        templatePending: isPending,
        error: isPending
          ? 'WhatsApp template "saibhajan_reupload_document" (mr) is still pending Meta approval. Please retry once Meta approves it.'
          : (typeof errData === 'string' ? errData : (errData?.message || 'WhatsApp template delivery failed'))
      };
    }
  }

  /**
   * Single-Page ID Card PDF Delivery (Marathi, UTILITY Template + DOCUMENT Header Only):
   * Strictly sends ONLY via Meta-approved Marathi UTILITY templates:
   * 1. Attempts `saibhajan_payment_idcard` (Combines Payment Amount + Receipt # + Form # + ID Card PDF in 1 message)
   * 2. Falls back to `saibhajan_id_card_pdf` (Attaching the single-page Front-Only ID Card PDF with Name + Form #)
   * Never sends a 24h free-form text fallback.
   */
  async sendIDCardPDF(mobileNumber, name, formNumber, documentUrl, filename, paymentInfo = null) {
    const target = normalizeMobile(mobileNumber);
    if (!target || target.length < 12) {
      console.warn(`[WhatsAppService] Skipping invalid phone number for ID Card PDF: ${mobileNumber}`);
      return { success: false, error: 'Invalid mobile number' };
    }

    const cleanName = String(name || 'साईभक्त').trim();
    const cleanFormNo = String(formNumber ?? '').trim() || '—';
    const safeFilename = filename || `Saibhajan_ID_Card_${cleanFormNo}.pdf`;

    // 1. If payment info is provided, attempt combined template: saibhajan_payment_idcard_v2 (with WhatsApp Group), fallback to saibhajan_payment_idcard
    if (paymentInfo && (paymentInfo.amount !== undefined || paymentInfo.receiptNo)) {
      const feeText = Number(paymentInfo.amount) === 0 ? 'मोफत फॉर्म (₹0)' : `₹${Number(paymentInfo.amount || 0).toLocaleString('en-IN')}`;
      const receiptText = String(paymentInfo.receiptNo || `receipt_order_${cleanFormNo}`);

      for (const tplName of ['saibhajan_payment_idcard_v2', 'saibhajan_payment_idcard']) {
        try {
          const combinedPayload = {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: target,
            type: 'template',
            template: {
              name: tplName,
              language: { code: 'mr' },
              components: [
                {
                  type: 'header',
                  parameters: [
                    {
                      type: 'document',
                      document: {
                        link: documentUrl,
                        filename: safeFilename
                      }
                    }
                  ]
                },
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: cleanName },
                    { type: 'text', text: feeText },
                    { type: 'text', text: receiptText },
                    { type: 'text', text: cleanFormNo }
                  ]
                }
              ]
            }
          };

          const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, combinedPayload, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
            },
            timeout: 15000
          });

          console.log(`[WhatsAppService] Combined Payment+ID Card PDF Template ${tplName} (mr) sent to ${target} (Form #${cleanFormNo}):`, res.data?.messages?.[0]?.id || 'OK');
          return { success: true, channel: 'template', template: tplName, messageId: res.data?.messages?.[0]?.id };
        } catch (combinedErr) {
          console.warn(`[WhatsAppService] Combined template ${tplName} not ready or failed (${combinedErr.response?.data?.error?.message || combinedErr.message}), trying fallback...`);
        }
      }
    }

    // 2. Standard approved template: saibhajan_id_card_pdf (Approved UTILITY on Meta)
    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: target,
        type: 'template',
        template: {
          name: 'saibhajan_id_card_pdf',
          language: { code: 'mr' },
          components: [
            {
              type: 'header',
              parameters: [
                {
                  type: 'document',
                  document: {
                    link: documentUrl,
                    filename: safeFilename
                  }
                }
              ]
            },
            {
              type: 'body',
              parameters: [
                { type: 'text', text: cleanName },
                { type: 'text', text: cleanFormNo }
              ]
            }
          ]
        }
      };

      const res = await axios.post(`https://waba.mpocket.in/api/${PRIMARY_WABA_PHONE_ID}/messages`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PRIMARY_WABA_TOKEN}`
        },
        timeout: 15000
      });

      console.log(`[WhatsAppService] Single-Page ID Card PDF Template (mr) sent to ${target} (Form #${cleanFormNo}):`, res.data?.messages?.[0]?.id || 'OK');
      return { success: true, channel: 'template', template: 'saibhajan_id_card_pdf', messageId: res.data?.messages?.[0]?.id };
    } catch (templateErr) {
      const errData = templateErr.response?.data?.error || templateErr.response?.data || templateErr.message;
      const errCode = templateErr.response?.data?.error?.code;
      console.error(`[WhatsAppService] ID Card PDF template failed for ${target} (no text fallback sent):`, errData);
      const isPending = errCode === 132001;
      return {
        success: false,
        templatePending: isPending,
        error: isPending
          ? 'WhatsApp template "saibhajan_id_card_pdf" (mr) is still pending Meta approval.'
          : (typeof errData === 'string' ? errData : (errData?.message || 'WhatsApp ID card template delivery failed'))
      };
    }
  }
}

export default new WhatsAppService();
