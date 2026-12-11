/**
 * Client-side browser image compressor.
 * Shrinks raw 4-12 MB mobile camera photos to ~120-250 KB crisp JPEGs
 * so uploads complete in < 1 second even on slow mobile networks.
 * Non-image files (e.g. PDFs) and already small images are returned as-is.
 */
export async function compressImageFile(file, options = {}) {
  const { maxDimension = 1200, quality = 0.82, skipUnderBytes = 250 * 1024 } = options;

  if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
    return file;
  }

  // Skip animated GIFs or already compact files
  if (file.type === 'image/gif' || file.size <= skipUnderBytes) {
    return file;
  }

  try {
    const img = await loadImageFromFile(file);
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    if (!origW || !origH) return file;

    let targetW = origW;
    let targetH = origH;
    if (origW > maxDimension || origH > maxDimension) {
      if (origW >= origH) {
        targetW = maxDimension;
        targetH = Math.round((origH * maxDimension) / origW);
      } else {
        targetH = maxDimension;
        targetW = Math.round((origW * maxDimension) / origH);
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = (file.name || 'upload').replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now()
    });
  } catch (err) {
    console.warn('[imageCompress] Falling back to original file:', err);
    return file;
  }
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}
