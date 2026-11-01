// Default layout configuration calibrated specifically for "new Size 02 2025.jpeg" (2010x2600 px)
export const DEFAULT_ID_CARD_CONFIG = {
  templateName: 'Padyatra 2025-2026 Official Badge',
  backgroundUrl: '/id_card_template_2025.jpg',
  canvasWidth: 2010,
  canvasHeight: 2600,
  aspectRatio: 2010 / 2600, // 0.773 (approx standard vertical event badge)

  elements: {
    // 1. Devotee Photo ("phptp")
    photo: {
      id: 'photo',
      label: 'पदयात्री फोटो (Photo)',
      type: 'image',
      enabled: true,
      x: 28.2, // % from left
      y: 45.6, // % from top (fits inside golden frame)
      width: 43.6, // % of card width
      height: 33.8, // % of card height
      borderRadius: 12, // in px
      border: 'none',
      borderColor: '#ca8a04',
      borderWidth: 2,
      shadow: true,
      objectFit: 'cover',
      description: 'Devotee passport photo frame box'
    },

    // 2. Padyatri Kramank ("Padyatri kramank")
    kramank: {
      id: 'kramank',
      label: 'पदयात्री क्रमांक (Token / Kramank)',
      type: 'text',
      enabled: true,
      x: 48.0, // aligned next to "पदयात्री क्रमांक :"
      y: 40.2, // vertical baseline
      width: 40.0,
      fontSize: 26, // scaled base points
      fontWeight: '900',
      fontFamily: 'Poppins, Noto Sans Devanagari, sans-serif',
      color: '#b91c1c', // sacred vermilion red
      textAlign: 'left',
      prefix: '',
      suffix: '',
      useDevanagariDigits: false, // toggle to show १०१ or 101
      textShadow: false,
      sampleValue: '108',
      description: 'Registration form number / Padyatri serial'
    },

    // 3. Devotee Name ("name & other details")
    name: {
      id: 'name',
      label: 'पदयात्री नाव (Devotee Name)',
      type: 'text',
      enabled: true,
      x: 6.0,
      y: 80.8,
      width: 88.0,
      fontSize: 22,
      englishFontSize: 14,
      fontWeight: '800',
      fontFamily: 'Noto Sans Devanagari, Poppins, sans-serif',
      color: '#0f172a', // slate-900
      englishColor: '#475569', // slate-600
      textAlign: 'center',
      showBothLanguages: true, // Marathi primary + English secondary
      sampleValue: 'संदीप रमेश कदम',
      sampleEnglishValue: 'Sandeep Ramesh Kadam',
      description: 'Full participant name in Marathi and English'
    },

    // 4. Blood Group (रक्तगट)
    bloodGroup: {
      id: 'bloodGroup',
      label: 'रक्तगट (Blood Group)',
      type: 'badge',
      enabled: true,
      x: 8.0,
      y: 87.0,
      width: 24.0,
      fontSize: 13,
      fontWeight: '700',
      fontFamily: 'Poppins, sans-serif',
      color: '#dc2626',
      backgroundColor: '#fee2e2',
      borderColor: '#fca5a5',
      isBadge: true,
      textAlign: 'left',
      prefix: 'रक्तगट: ',
      sampleValue: 'O+',
      description: 'Devotee blood group for medical readiness'
    },

    // 5. Mobile Number (मोबाईल)
    mobileNumber: {
      id: 'mobileNumber',
      label: 'मोबाईल क्रमांक (Mobile)',
      type: 'text',
      enabled: true,
      x: 35.0,
      y: 87.0,
      width: 38.0,
      fontSize: 13,
      fontWeight: '700',
      fontFamily: 'Poppins, sans-serif',
      color: '#1e293b',
      textAlign: 'left',
      prefix: 'मो.: ',
      sampleValue: '9876543210',
      description: 'Devotee active mobile number'
    },

    // 6. Emergency Contact (आपत्कालीन संपर्क)
    emergencyContact: {
      id: 'emergencyContact',
      label: 'आपत्कालीन संपर्क (Emergency)',
      type: 'text',
      enabled: true,
      x: 8.0,
      y: 90.8,
      width: 66.0,
      fontSize: 11.5,
      fontWeight: '600',
      fontFamily: 'Noto Sans Devanagari, Poppins, sans-serif',
      color: '#475569',
      textAlign: 'left',
      prefix: 'आपत्कालीन: ',
      sampleValue: 'रमेश कदम (9812345678)',
      description: 'Emergency contact guardian / family'
    },

    // 7. QR Code (Attendance Scanner QR)
    qrCode: {
      id: 'qrCode',
      label: 'हजेरी स्कॅनर QR (Attendance QR)',
      type: 'qrcode',
      enabled: true,
      x: 77.5,
      y: 85.0,
      width: 14.5,
      height: 11.2,
      backgroundColor: '#ffffff',
      padding: 4,
      borderRadius: 8,
      description: 'Encrypted QR code for on-field attendance checkpoint scans'
    },

    // 8. Custom Category / Badge
    customBadge: {
      id: 'customBadge',
      label: 'पदयात्री वर्ग (Category / Role)',
      type: 'badge',
      enabled: false,
      x: 75.0,
      y: 39.5,
      width: 18.0,
      fontSize: 11,
      fontWeight: '700',
      fontFamily: 'Noto Sans Devanagari, sans-serif',
      color: '#15803d',
      backgroundColor: '#dcfce7',
      borderColor: '#86efac',
      textAlign: 'center',
      sampleValue: 'पदयात्री',
      description: 'Custom label (e.g. Volunteer, Committee, Seva)'
    }
  }
};

// Rich sample devotee for instant live previews
export const SAMPLE_DEVOTEE = {
  id: 108,
  formNumber: 108,
  fullName: 'Sandeep Ramesh Kadam',
  marathiName: 'संदीप रमेश कदम',
  mobileNumber: '98201 23456',
  bloodGroup: 'O+',
  guardianName: 'रमेश कदम',
  guardianMobileNumber: '98123 45678',
  emergencyContact: 'रमेश कदम (98123 45678)',
  address: 'भांडुप (पश्चिम), मुंबई - ४०००७८',
  city: 'Mumbai',
  year: 2026,
  status: 'Approved',
  category: 'पदयात्री',
  photoUrl: '/hero_saibaba.jpg' // Using a good local sample image
};

export const COLOR_SWATCHES = [
  { name: 'Mandal Sacred Red', hex: '#b91c1c' },
  { name: 'Crimson Vermilion', hex: '#dc2626' },
  { name: 'Deep Saffron Orange', hex: '#ea580c' },
  { name: 'Temple Gold', hex: '#ca8a04' },
  { name: 'Golden Amber', hex: '#d97706' },
  { name: 'Midnight Slate', hex: '#0f172a' },
  { name: 'Navy Blue', hex: '#1e3a8a' },
  { name: 'Emerald Green', hex: '#15803d' },
  { name: 'Pure Black', hex: '#000000' },
  { name: 'Pure White', hex: '#ffffff' }
];
