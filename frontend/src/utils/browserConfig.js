/**
 * Captures comprehensive client browser and device configuration for audit and security tracking.
 */
export function getBrowserConfig() {
  try {
    const nav = typeof window !== 'undefined' ? window.navigator : {};
    const screen = typeof window !== 'undefined' ? window.screen : {};
    const ua = nav.userAgent || '';

    // 1. Device Type Detection
    let deviceType = 'Desktop';
    if (/tablet|ipad|playbook|silk/i.test(ua)) {
      deviceType = 'Tablet';
    } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated/i.test(ua)) {
      deviceType = 'Mobile';
    }

    // 2. Browser Name & Version Detection
    let browserName = 'Unknown Browser';
    let browserVersion = '';
    if (/Edg\/([0-9.]+)/i.test(ua)) {
      browserName = 'Edge';
      browserVersion = ua.match(/Edg\/([0-9.]+)/i)?.[1] || '';
    } else if (/SamsungBrowser\/([0-9.]+)/i.test(ua)) {
      browserName = 'Samsung Internet';
      browserVersion = ua.match(/SamsungBrowser\/([0-9.]+)/i)?.[1] || '';
    } else if (/OPR\/([0-9.]+)/i.test(ua) || /Opera\/([0-9.]+)/i.test(ua)) {
      browserName = 'Opera';
      browserVersion = ua.match(/(?:OPR|Opera)\/([0-9.]+)/i)?.[1] || '';
    } else if (/Chrome\/([0-9.]+)/i.test(ua)) {
      browserName = 'Chrome';
      browserVersion = ua.match(/Chrome\/([0-9.]+)/i)?.[1] || '';
    } else if (/Firefox\/([0-9.]+)/i.test(ua)) {
      browserName = 'Firefox';
      browserVersion = ua.match(/Firefox\/([0-9.]+)/i)?.[1] || '';
    } else if (/Safari\/([0-9.]+)/i.test(ua) && !/Chrome/i.test(ua)) {
      browserName = 'Safari';
      browserVersion = ua.match(/Version\/([0-9.]+)/i)?.[1] || '';
    }

    // 3. Operating System Detection
    let os = 'Unknown OS';
    if (/Android/i.test(ua)) {
      os = 'Android';
      const match = ua.match(/Android\s([0-9.]+)/i);
      if (match) os = `Android ${match[1]}`;
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      os = 'iOS';
      const match = ua.match(/OS\s([0-9_]+)/i);
      if (match) os = `iOS ${match[1].replace(/_/g, '.')}`;
    } else if (/Windows NT 10.0/i.test(ua)) {
      os = 'Windows 10/11';
    } else if (/Windows/i.test(ua)) {
      os = 'Windows';
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      os = 'macOS';
      const match = ua.match(/Mac OS X\s([0-9_]+)/i);
      if (match) os = `macOS ${match[1].replace(/_/g, '.')}`;
    } else if (/Linux/i.test(ua)) {
      os = 'Linux';
    }

    // 4. Timezone & Locale
    let timezone = '';
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {}

    return {
      userAgent: ua,
      browserName,
      browserVersion,
      os,
      deviceType,
      platform: nav.platform || '',
      language: nav.language || nav.userLanguage || '',
      languages: Array.isArray(nav.languages) ? nav.languages.join(', ') : (nav.language || ''),
      screenResolution: `${screen.width || 0}x${screen.height || 0}`,
      screenColorDepth: screen.colorDepth ? `${screen.colorDepth}-bit` : '',
      viewportSize: typeof window !== 'undefined' ? `${window.innerWidth || 0}x${window.innerHeight || 0}` : '',
      devicePixelRatio: typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1,
      timezone,
      timezoneOffset: new Date().getTimezoneOffset(),
      touchSupport: typeof window !== 'undefined' ? (('ontouchstart' in window) || (nav.maxTouchPoints > 0)) : false,
      cookiesEnabled: nav.cookieEnabled ?? true,
      onlineStatus: nav.onLine ?? true,
      hardwareConcurrency: nav.hardwareConcurrency || null,
      deviceMemory: nav.deviceMemory ? `${nav.deviceMemory} GB` : null,
      connectionType: nav.connection?.effectiveType || null,
      submittedAt: new Date().toISOString()
    };
  } catch (err) {
    console.error('Error generating browser config:', err);
    return {
      userAgent: typeof window !== 'undefined' ? window.navigator?.userAgent : 'Unknown',
      error: err.message,
      submittedAt: new Date().toISOString()
    };
  }
}

