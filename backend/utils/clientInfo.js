/**
 * Extracts and cleans the real client IP address from request headers or socket.
 * Handles Nginx reverse proxies, Cloudflare, and IPv6-mapped IPv4 addresses.
 */
export function getClientIp(req) {
  if (!req) return '';

  const forwarded = req.headers ? req.headers['x-forwarded-for'] : null;
  if (forwarded) {
    const firstIp = String(forwarded).split(',')[0].trim();
    if (firstIp) return cleanIp(firstIp);
  }

  const realIp = req.headers ? req.headers['x-real-ip'] : null;
  if (realIp) return cleanIp(String(realIp).trim());

  const cfIp = req.headers ? req.headers['cf-connecting-ip'] : null;
  if (cfIp) return cleanIp(String(cfIp).trim());

  const socketIp = req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress || '';
  return cleanIp(String(socketIp).trim());
}

function cleanIp(rawIp) {
  if (!rawIp) return '';
  let ip = rawIp.trim();
  // Strip IPv6 mapped IPv4 prefix (e.g., ::ffff:192.168.1.1)
  if (ip.startsWith('::ffff:')) {
    ip = ip.replace('::ffff:', '');
  }
  // Standardize localhost
  if (ip === '::1') {
    ip = '127.0.0.1';
  }
  return ip;
}

