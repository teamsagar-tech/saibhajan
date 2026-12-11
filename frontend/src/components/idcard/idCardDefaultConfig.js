/**
 * Helper to ensure uploaded documents and photos under /uploads/ load with JWT session authentication.
 */
export const getAuthMediaUrl = (url, token) => {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:') || url.startsWith('blob:') || !url.startsWith('/uploads/')) return url;
  if (url.includes('session=') || url.includes('token=')) return url;
  const adminToken = token || (typeof localStorage !== 'undefined' ? localStorage.getItem('adminToken') : null);
  if (!adminToken) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}session=${encodeURIComponent(adminToken)}`;
};

/**
 * 1. Official 2026 Front ID Card (1007 x 1538 px, ratio 0.6547)
 * Calibrated exactly to match production PDF generator in receiptEmailService.js
 */
export const CONFIG_2026_FRONT = {
  templateName: 'Padyatra 2026 Official Badge (Front)',
  backgroundUrl: '/id_2026_front.jpg',
  canvasWidth: 1007,
  canvasHeight: 1538,
  aspectRatio: 1007 / 1538, // 0.6547

  elements: {
    // 1. Devotee Photo - fits seamlessly into the central circular halo
    photo: {
      id: 'photo',
      label: 'पदयात्री फोटो (Photo)',
      type: 'image',
      enabled: true,
      x: 30.19, // % from left (304 / 1007)
      y: 43.56, // % from top (670 / 1538)
      width: 39.62, // % width (399 / 1007)
      height: 28.61, // % height (440 / 1538)
      borderRadius: 6,
      border: 'none',
      borderColor: '#ca8a04',
      borderWidth: 2,
      shadow: false,
      objectFit: 'cover',
      description: 'Devotee passport photo frame box'
    },

    // 2. Padyatri Kramank - centered in white pill box under "पदयात्री क्र."
    kramank: {
      id: 'kramank',
      label: 'पदयात्री क्रमांक (Token / Kramank)',
      type: 'text',
      enabled: true,
      x: 31.08, // 313 / 1007
      y: 35.6, // open white band below "पदयात्री क्र." pill (548 / 1538)
      width: 37.74, // 380 / 1007
      height: 6.7, // 103 / 1538
      fontSize: 30,
      fontWeight: '900',
      fontFamily: 'Poppins, Noto Sans Devanagari, sans-serif',
      color: '#b91c1c', // Deep Crimson Red
      textAlign: 'center',
      prefix: '',
      suffix: '',
      useDevanagariDigits: false,
      textShadow: false,
      sampleValue: '108',
      description: 'Registration form number / Padyatri serial'
    },

    // 3. Devotee Name - centered in white banner
    name: {
      id: 'name',
      label: 'पदयात्री नाव (Devotee Name)',
      type: 'text',
      enabled: true,
      x: 15.29, // 154 / 1007
      y: 74.77, // 1150 / 1538
      width: 69.22, // 697 / 1007
      height: 7.35, // 113 / 1538
      fontSize: 22,
      englishFontSize: 13,
      fontWeight: '800',
      fontFamily: 'Noto Sans Devanagari, Poppins, sans-serif',
      color: '#0f172a',
      englishColor: '#475569',
      textAlign: 'center',
      showBothLanguages: false,
      sampleValue: 'संदीप रमेश कदम',
      sampleEnglishValue: 'Sandeep Ramesh Kadam',
      description: 'Full participant name in Marathi and English'
    },

    // 4. QR Code - centered in bottom white square (px 426..602 x 1289..1465)
    qrCode: {
      id: 'qrCode',
      label: 'हजेरी स्कॅनर QR (Attendance QR)',
      type: 'qrcode',
      enabled: true,
      x: 42.7, // 430 / 1007 (4px inner padding inside 426..602)
      y: 84.07, // 1293 / 1538 (4px inner padding inside 1289..1465)
      width: 16.68, // 168 / 1007
      height: 10.92, // 168 / 1538
      backgroundColor: '#ffffff',
      padding: 0,
      borderRadius: 2,
      description: 'Encrypted QR code for on-field attendance checkpoint scans'
    },

    // 5. Blood Group (Optional overlay)
    bloodGroup: {
      id: 'bloodGroup',
      label: 'रक्तगट (Blood Group)',
      type: 'badge',
      enabled: false,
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

    // 6. Mobile Number (Optional overlay)
    mobileNumber: {
      id: 'mobileNumber',
      label: 'मोबाईल क्रमांक (Mobile)',
      type: 'text',
      enabled: false,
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

    // 7. Emergency Contact (Optional overlay)
    emergencyContact: {
      id: 'emergencyContact',
      label: 'आपत्कालीन संपर्क (Emergency)',
      type: 'text',
      enabled: false,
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

/**
 * 2. Official 2026 Back Ornamental Cover (1006 x 1538 px)
 */
export const CONFIG_2026_BACK = {
  templateName: 'Padyatra 2026 Official Back Cover',
  backgroundUrl: '/id_2026_back.jpg',
  canvasWidth: 1006,
  canvasHeight: 1538,
  aspectRatio: 1006 / 1538,
  elements: {}
};

/**
 * 3. Legacy 2025 Template (2010 x 2600 px)
 */
export const CONFIG_2025_LEGACY = {
  templateName: 'Padyatra 2025 Legacy Badge',
  backgroundUrl: '/id_card_template_2025.jpg',
  canvasWidth: 2010,
  canvasHeight: 2600,
  aspectRatio: 2010 / 2600, // 0.773

  elements: {
    photo: {
      id: 'photo',
      label: 'पदयात्री फोटो (Photo)',
      type: 'image',
      enabled: true,
      x: 28.2,
      y: 45.6,
      width: 43.6,
      height: 33.8,
      borderRadius: 12,
      border: 'none',
      borderColor: '#ca8a04',
      borderWidth: 2,
      shadow: true,
      objectFit: 'cover',
      description: 'Devotee passport photo frame box'
    },
    kramank: {
      id: 'kramank',
      label: 'पदयात्री क्रमांक (Token / Kramank)',
      type: 'text',
      enabled: true,
      x: 48.0,
      y: 40.2,
      width: 40.0,
      fontSize: 26,
      fontWeight: '900',
      fontFamily: 'Poppins, Noto Sans Devanagari, sans-serif',
      color: '#b91c1c',
      textAlign: 'left',
      prefix: '',
      suffix: '',
      useDevanagariDigits: false,
      textShadow: false,
      sampleValue: '108',
      description: 'Registration form number / Padyatri serial'
    },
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
      color: '#0f172a',
      englishColor: '#475569',
      textAlign: 'center',
      showBothLanguages: true,
      sampleValue: 'संदीप रमेश कदम',
      sampleEnglishValue: 'Sandeep Ramesh Kadam',
      description: 'Full participant name in Marathi and English'
    },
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

// Default is now the Official 2026 Front ID Card
export const DEFAULT_ID_CARD_CONFIG = CONFIG_2026_FRONT;

export const AVAILABLE_TEMPLATES = [
  {
    id: '2026_front',
    name: '🚩 अधिकृत 2026 ओळखपत्र (Official 2026 Front)',
    url: '/id_2026_front.jpg',
    width: 1007,
    height: 1538,
    config: CONFIG_2026_FRONT
  },
  {
    id: '2026_back',
    name: '🚩 अधिकृत 2026 मागील कव्हर (Official 2026 Back)',
    url: '/id_2026_back.jpg',
    width: 1006,
    height: 1538,
    config: CONFIG_2026_BACK
  },
  {
    id: '2025_legacy',
    name: '📜 जुने 2025 टेम्पलेट (Legacy 2025 Template)',
    url: '/id_card_template_2025.jpg',
    width: 2010,
    height: 2600,
    config: CONFIG_2025_LEGACY
  }
];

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
  photoUrl: '/saibaba_color_portrait.jpg'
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
