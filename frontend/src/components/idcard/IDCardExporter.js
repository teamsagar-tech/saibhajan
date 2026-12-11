import QRCode from 'qrcode';
import { getAuthMediaUrl } from './idCardDefaultConfig';

// Helper to convert English digits to Devanagari digits
export const toDevanagariDigits = (num) => {
  if (num === null || num === undefined) return '';
  const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/[0-9]/g, (w) => devanagariDigits[+w]);
};

// Helper to load an image as HTMLImageElement
export const loadImage = (src) => {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn('Failed to load image:', src);
      resolve(null);
    };
    img.src = src;
  });
};

/**
 * Renders an ID card to an HTML5 Canvas at full template resolution
 */
export async function renderIDCardToCanvas(devotee, config, backgroundUrl = '/id_2026_front.jpg') {
  const canvasWidth = config.canvasWidth || 1007;
  const canvasHeight = config.canvasHeight || 1538;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');

  // 1. Draw Background Image
  const bgImg = await loadImage(backgroundUrl);
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, canvasWidth, canvasHeight);
  } else {
    // Fallback gradient if background fails to load
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.strokeStyle = '#e3000f';
    ctx.lineWidth = 12;
    ctx.strokeRect(40, 40, canvasWidth - 80, canvasHeight - 80);
  }

  const { elements = {} } = config;

  // 2. Draw Devotee Photo ("phptp")
  const photoConfig = elements.photo;
  if (photoConfig && photoConfig.enabled !== false) {
    const px = (photoConfig.x / 100) * canvasWidth;
    const py = (photoConfig.y / 100) * canvasHeight;
    const pw = (photoConfig.width / 100) * canvasWidth;
    const ph = (photoConfig.height / 100) * canvasHeight;
    const radius = ((photoConfig.borderRadius || 8) / 100) * (pw / 4);

    const photoSrc = getAuthMediaUrl(devotee.photoUrl || (devotee.photo ? devotee.photo : null));
    const photoImg = await loadImage(photoSrc);

    ctx.save();
    // Rounded clipping path
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, [radius]);
    ctx.clip();

    if (photoImg) {
      // Calculate object-fit: cover
      const imgAspect = photoImg.width / photoImg.height;
      const boxAspect = pw / ph;
      let drawW, drawH, drawX, drawY;

      if (imgAspect > boxAspect) {
        drawH = ph;
        drawW = ph * imgAspect;
        drawX = px - (drawW - pw) / 2;
        drawY = py;
      } else {
        drawW = pw;
        drawH = pw / imgAspect;
        drawX = px;
        drawY = py - (drawH - ph) / 2;
      }

      ctx.drawImage(photoImg, drawX, drawY, drawW, drawH);
    } else {
      // Elegant placeholder
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(px, py, pw, ph);

      // Devotee silhouette watermark
      ctx.fillStyle = '#94a3b8';
      ctx.font = `bold ${Math.round(pw * 0.1)}px "Noto Sans Devanagari", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('फोटो उपलब्ध नाही', px + pw / 2, py + ph / 2 - 15);
      ctx.font = `${Math.round(pw * 0.07)}px "Poppins", sans-serif`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('(Photo Placeholder)', px + pw / 2, py + ph / 2 + 25);
    }
    ctx.restore();

    // Optional border around photo frame
    if (photoConfig.border && photoConfig.border !== 'none') {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, [radius]);
      ctx.strokeStyle = photoConfig.borderColor || '#ca8a04';
      ctx.lineWidth = photoConfig.borderWidth || 4;
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Draw Padyatri Kramank ("Padyatri kramank")
  const kramankConfig = elements.kramank;
  if (kramankConfig && kramankConfig.enabled !== false) {
    const kx = (kramankConfig.x / 100) * canvasWidth;
    const ky = (kramankConfig.y / 100) * canvasHeight;
    const kw = ((kramankConfig.width || 37.74) / 100) * canvasWidth;
    const kh = ((kramankConfig.height || 6.7) / 100) * canvasHeight;
    const rawVal = devotee.formNumber === 0 ? 'ॐ' : (devotee.formNumber || devotee.id || kramankConfig.sampleValue || '101');
    const displayVal = (kramankConfig.useDevanagariDigits && rawVal !== 'ॐ') 
      ? toDevanagariDigits(rawVal) 
      : String(rawVal);
    const text = `${kramankConfig.prefix || ''}${displayVal}${kramankConfig.suffix || ''}`;

    const scaleFactor = canvasWidth / 420;
    const fontSize = Math.round((kramankConfig.fontSize || 30) * scaleFactor);
    const align = kramankConfig.textAlign || 'center';
    const targetX = align === 'center' ? kx + kw / 2 : align === 'right' ? kx + kw : kx;
    const targetY = ky + kh / 2;

    ctx.save();
    ctx.font = `${kramankConfig.fontWeight || '900'} ${fontSize}px "Poppins", "Noto Sans Devanagari", sans-serif`;
    ctx.fillStyle = kramankConfig.color || '#b91c1c';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    if (kramankConfig.textShadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }

    ctx.fillText(text, targetX, targetY, kw);
    ctx.restore();
  }

  // 4. Draw Devotee Name ("name & other details")
  const nameConfig = elements.name;
  if (nameConfig && nameConfig.enabled !== false) {
    const nx = (nameConfig.x / 100) * canvasWidth;
    const ny = (nameConfig.y / 100) * canvasHeight;
    const nw = ((nameConfig.width || 69.22) / 100) * canvasWidth;
    const nh = ((nameConfig.height || 7.35) / 100) * canvasHeight;

    const scaleFactor = canvasWidth / 420;
    const marathiName = devotee.marathiName || devotee.fullName || nameConfig.sampleValue || 'संदीप रमेश कदम';
    const englishName = devotee.fullName || nameConfig.sampleEnglishValue || 'Sandeep Ramesh Kadam';

    ctx.save();
    ctx.textAlign = nameConfig.textAlign || 'center';
    ctx.textBaseline = 'middle';

    const targetX = (nameConfig.textAlign || 'center') === 'center' ? nx + nw / 2 : nameConfig.textAlign === 'right' ? nx + nw : nx;
    const targetY = ny + nh / 2;

    if (nameConfig.showBothLanguages && marathiName !== englishName) {
      // Primary Marathi Name
      const primaryFontSize = Math.round((nameConfig.fontSize || 22) * scaleFactor);
      ctx.font = `${nameConfig.fontWeight || '800'} ${primaryFontSize}px "Noto Sans Devanagari", "Poppins", sans-serif`;
      ctx.fillStyle = nameConfig.color || '#111827';
      ctx.fillText(marathiName, targetX, targetY - primaryFontSize * 0.42, nw);

      // Secondary English Name
      const secondaryFontSize = Math.round((nameConfig.englishFontSize || 13) * scaleFactor);
      ctx.font = `600 ${secondaryFontSize}px "Poppins", sans-serif`;
      ctx.fillStyle = nameConfig.englishColor || '#475569';
      ctx.fillText(englishName, targetX, targetY + primaryFontSize * 0.58, nw);
    } else {
      // Single Name Line
      const fontSize = Math.round((nameConfig.fontSize || 22) * scaleFactor);
      ctx.font = `${nameConfig.fontWeight || '800'} ${fontSize}px "Noto Sans Devanagari", "Poppins", sans-serif`;
      ctx.fillStyle = nameConfig.color || '#111827';
      ctx.fillText(marathiName || englishName, targetX, targetY, nw);
    }
    ctx.restore();
  }

  // 5. Draw Blood Group (रक्तगट)
  const bgConfig = elements.bloodGroup;
  if (bgConfig && bgConfig.enabled !== false) {
    const scaleFactor = canvasWidth / 500;
    const bx = (bgConfig.x / 100) * canvasWidth;
    const by = (bgConfig.y / 100) * canvasHeight;
    const bgVal = devotee.bloodGroup || bgConfig.sampleValue || 'O+';
    const text = `${bgConfig.prefix || 'रक्तगट: '}${bgVal}`;
    const fontSize = Math.round((bgConfig.fontSize || 14) * scaleFactor);

    ctx.save();
    ctx.font = `${bgConfig.fontWeight || '700'} ${fontSize}px "Poppins", "Noto Sans Devanagari", sans-serif`;

    if (bgConfig.isBadge) {
      const textMetrics = ctx.measureText(text);
      const padX = fontSize * 0.8;
      const padY = fontSize * 0.4;
      const badgeW = textMetrics.width + padX * 2;
      const badgeH = fontSize * 1.6;

      ctx.fillStyle = bgConfig.backgroundColor || '#fee2e2';
      ctx.beginPath();
      ctx.roundRect(bx - padX, by - badgeH / 2, badgeW, badgeH, [badgeH / 2]);
      ctx.fill();

      if (bgConfig.borderColor) {
        ctx.strokeStyle = bgConfig.borderColor;
        ctx.lineWidth = 2 * scaleFactor;
        ctx.stroke();
      }
    }

    ctx.fillStyle = bgConfig.color || '#dc2626';
    ctx.textAlign = bgConfig.textAlign || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, by);
    ctx.restore();
  }

  // 6. Draw Mobile Number (मोबाईल)
  const mobileConfig = elements.mobileNumber;
  if (mobileConfig && mobileConfig.enabled !== false) {
    const scaleFactor = canvasWidth / 500;
    const mx = (mobileConfig.x / 100) * canvasWidth;
    const my = (mobileConfig.y / 100) * canvasHeight;
    const mobVal = devotee.mobileNumber || mobileConfig.sampleValue || '9876543210';
    const text = `${mobileConfig.prefix || 'मो.: '}${mobVal}`;
    const fontSize = Math.round((mobileConfig.fontSize || 14) * scaleFactor);

    ctx.save();
    ctx.font = `${mobileConfig.fontWeight || '600'} ${fontSize}px "Poppins", sans-serif`;
    ctx.fillStyle = mobileConfig.color || '#1e293b';
    ctx.textAlign = mobileConfig.textAlign || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, mx, my);
    ctx.restore();
  }

  // 7. Draw Emergency Contact (आपत्कालीन संपर्क)
  const emergencyConfig = elements.emergencyContact;
  if (emergencyConfig && emergencyConfig.enabled !== false) {
    const scaleFactor = canvasWidth / 500;
    const ex = (emergencyConfig.x / 100) * canvasWidth;
    const ey = (emergencyConfig.y / 100) * canvasHeight;
    const emVal = devotee.emergencyContact || devotee.guardianMobileNumber || emergencyConfig.sampleValue || '9812345678';
    const text = `${emergencyConfig.prefix || 'आपत्कालीन: '}${emVal}`;
    const fontSize = Math.round((emergencyConfig.fontSize || 12) * scaleFactor);

    ctx.save();
    ctx.font = `${emergencyConfig.fontWeight || '600'} ${fontSize}px "Noto Sans Devanagari", "Poppins", sans-serif`;
    ctx.fillStyle = emergencyConfig.color || '#475569';
    ctx.textAlign = emergencyConfig.textAlign || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ex, ey);
    ctx.restore();
  }

  // 8. Draw QR Code (Attendance Scanner QR)
  const qrConfig = elements.qrCode;
  if (qrConfig && qrConfig.enabled !== false) {
    const qx = (qrConfig.x / 100) * canvasWidth;
    const qy = (qrConfig.y / 100) * canvasHeight;
    const qw = (qrConfig.width / 100) * canvasWidth;
    const qh = (qrConfig.height / 100) * canvasHeight;

    const qrData = JSON.stringify({
      formNumber: devotee.formNumber,
      name: devotee.fullName,
      mobile: devotee.mobileNumber,
      bloodGroup: devotee.bloodGroup,
      year: devotee.year || 2026
    });

    try {
      const qrDataUrl = await QRCode.toDataURL(qrData, {
        margin: 1,
        errorCorrectionLevel: 'M',
        width: Math.round(qw * 2)
      });
      const qrImg = await loadImage(qrDataUrl);
      if (qrImg) {
        ctx.save();
        ctx.fillStyle = qrConfig.backgroundColor || '#ffffff';
        const rad = Math.round(qw * 0.04);
        ctx.beginPath();
        ctx.roundRect(qx, qy, qw, qh, [rad]);
        ctx.fill();

        const pad = Math.round((qrConfig.padding ?? 0) * (canvasWidth / 420));
        const qrSide = Math.min(qw - pad * 2, qh - pad * 2);
        const drawX = qx + (qw - qrSide) / 2;
        const drawY = qy + (qh - qrSide) / 2;
        ctx.drawImage(qrImg, drawX, drawY, qrSide, qrSide);
        ctx.restore();
      }
    } catch (qrErr) {
      console.error('Error generating QR code in canvas:', qrErr);
    }
  }

  // 9. Draw Custom Badge / Category if enabled
  const customConfig = elements.customBadge;
  if (customConfig && customConfig.enabled) {
    const scaleFactor = canvasWidth / 500;
    const cx = (customConfig.x / 100) * canvasWidth;
    const cy = (customConfig.y / 100) * canvasHeight;
    const cw = (customConfig.width / 100) * canvasWidth;
    const text = devotee.category || customConfig.sampleValue || 'पदयात्री';
    const fontSize = Math.round((customConfig.fontSize || 12) * scaleFactor);

    ctx.save();
    ctx.font = `${customConfig.fontWeight || '700'} ${fontSize}px "Noto Sans Devanagari", "Poppins", sans-serif`;
    
    const badgeH = fontSize * 1.7;
    ctx.fillStyle = customConfig.backgroundColor || '#dcfce7';
    ctx.beginPath();
    ctx.roundRect(cx, cy - badgeH / 2, cw, badgeH, [8 * scaleFactor]);
    ctx.fill();

    if (customConfig.borderColor) {
      ctx.strokeStyle = customConfig.borderColor;
      ctx.lineWidth = 2 * scaleFactor;
      ctx.stroke();
    }

    ctx.fillStyle = customConfig.color || '#15803d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx + cw / 2, cy);
    ctx.restore();
  }

  return canvas;
}

/**
 * Downloads a single ID card as a high-resolution PNG image (2010x2600 px)
 */
export async function downloadIDCardAsPNG(devotee, config, backgroundUrl) {
  const canvas = await renderIDCardToCanvas(devotee, config, backgroundUrl);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve(false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const formNo = devotee.formNumber === 0 ? 'Om' : (devotee.formNumber || 'Card');
      const cleanName = (devotee.fullName || 'Devotee').replace(/[^a-zA-Z0-9_-]/g, '_');
      a.href = url;
      a.download = `Saibhajan_IDCard_${formNo}_${cleanName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve(true);
    }, 'image/png');
  });
}
