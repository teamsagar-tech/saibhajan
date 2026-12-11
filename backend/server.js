import express from 'express';
import fs from 'fs';
import sequelize from './config/database.js';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Trust reverse proxy (Nginx) for client IP detection
app.set('trust proxy', true);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sequelize Connection & Sync
// Disable alter: true to prevent ER_TOO_MANY_KEYS loop on startup
sequelize.sync()
  .then(() => {
    console.log('MySQL connected and models synced');
    startPendingPaymentReconciler(60 * 1000);
  })
  .catch(err => console.error('MySQL connection error:', err));

import registrationRoutes from './routes/registration.js';
import uploadRoutes from './routes/upload.js';
import paymentRoutes, { startPendingPaymentReconciler } from './routes/payment.js';
import adminRoutes from './routes/admin.js';
import websiteAdminRoutes from './routes/websiteAdmin.js';
import instagramRoutes from './routes/instagram.js';
import path from 'path';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'saibhajan_jwt_secret_mandal_2026';
const PUBLIC_UPLOAD_PREFIXES = ['/signatures/', '/system/', '/templates/'];

// Verify compact HMAC signature (?e=<exp>&s=<24-hex>) for WhatsApp single-page ID Card PDFs (<115 chars URL)
const verifyShortMediaSig = (reqPath, expParam, sigParam) => {
  if (!expParam || !sigParam) return false;
  const match = reqPath.match(/^\/ID_Card_Single_(\d+)\.pdf$/);
  if (!match) return false;
  const formNo = match[1];
  const exp = parseInt(String(expParam), 10);
  if (isNaN(exp) || Date.now() > exp * 1000) return false;
  const expected = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`wa_id:${formNo}:${exp}`)
    .digest('hex')
    .slice(0, 24);
  const actual = String(sigParam);
  if (actual.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
  } catch {
    return false;
  }
};

// Protect devotee uploaded documents (Aadhaar / ID proofs, photos, generated PDFs) with session key
const requireUploadsSession = (req, res, next) => {
  let reqPath = req.path || '';
  try {
    reqPath = decodeURIComponent(reqPath);
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid document path' });
  }

  // Block path traversal attempts
  if (reqPath.includes('..')) {
    return res.status(400).json({ success: false, message: 'Invalid document path' });
  }

  // Allow non-sensitive public branding/template assets (collector signatures, blank card templates)
  if (PUBLIC_UPLOAD_PREFIXES.some((prefix) => reqPath.startsWith(prefix))) {
    return next();
  }

  // Allow compact HMAC-signed single-page ID card URLs for Meta WhatsApp CDN (<115 chars total)
  if (verifyShortMediaSig(reqPath, req.query.e, req.query.s)) {
    res.setHeader('Cache-Control', 'private, no-store');
    return next();
  }

  // Extract session key from HttpOnly cookie, Authorization Bearer header, or ?session= / ?token= query param
  const cookieHeader = req.headers.cookie || '';
  const cookieMatch = cookieHeader.match(/(?:^|;\s*)saibhajan_session=([^;]+)/);
  const passCookieMatch = cookieHeader.match(/(?:^|;\s*)saibhajan_pass_session=([^;]+)/);
  const cookieToken = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
  const passCookieToken = passCookieMatch ? decodeURIComponent(passCookieMatch[1]) : null;
  const headerToken = req.header('Authorization')?.replace('Bearer ', '');
  const queryToken = req.query.session || req.query.token;
  const token = headerToken || queryToken || cookieToken || passCookieToken;

  if (!token) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({
      success: false,
      message: 'Session key required to view devotee documents. Please login to the admin portal.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Scoped WhatsApp media token: ONLY permit Meta CDN to fetch this devotee's single-page ID Card PDF
    if (decoded.scope === 'whatsapp_id_card') {
      const formNo = String(decoded.formNumber);
      if (reqPath !== `/ID_Card_Single_${formNo}.pdf`) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(403).json({
          success: false,
          message: 'Access restricted to scoped ID card document.'
        });
      }
    }

    // Scoped devotee download token: ONLY permit their own Receipt PDF & ID Card PDF
    if (decoded.scope === 'devotee_download') {
      const formNo = String(decoded.formNumber);
      const allowedPaths = [
        `/ID_Card_${formNo}.pdf`,
        `/Receipt_${formNo}.pdf`
      ];
      if (!allowedPaths.includes(reqPath)) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(403).json({
          success: false,
          message: 'Access restricted to your own receipt and ID card PDF.'
        });
      }
    }

    res.setHeader('Cache-Control', 'private, no-store');
    return next();
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session key. Please login again.'
    });
  }
};

app.use('/api/registrations', registrationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/website', websiteAdminRoutes);
app.use('/api/instagram', instagramRoutes);

// Dynamic generator & validator for devotee ID Cards & Receipts
app.use('/uploads', requireUploadsSession, async (req, res, next) => {
  const reqPath = decodeURIComponent(req.path || '');
  const idMatch = reqPath.match(/^\/ID_Card_(\d+)\.pdf$/);
  const idSingleMatch = reqPath.match(/^\/ID_Card_Single_(\d+)\.pdf$/);
  const rcptMatch = reqPath.match(/^\/Receipt_(\d+)\.pdf$/);

  const matchedFormNo = idMatch?.[1] || idSingleMatch?.[1] || rcptMatch?.[1];
  if (matchedFormNo) {
    const formNo = parseInt(matchedFormNo, 10);
    const filePath = path.join(process.cwd(), 'uploads', reqPath.slice(1));

    try {
      const { default: Registration } = await import('./models/Registration.js');
      const { default: Payment } = await import('./models/Payment.js');
      const { generateDevoteeIDCard, generateReceiptPDF } = await import('./services/receiptEmailService.js');

      const reg = await Registration.findOne({ where: { formNumber: formNo } });

      // If no active registration has this form number, clean up stale orphaned PDF
      if (!reg) {
        if (fs.existsSync(filePath)) {
          try { fs.unlinkSync(filePath); } catch {}
        }
        return res.status(404).json({ success: false, message: `No active registration found for Form #${formNo}` });
      }

      // If PDF file is missing or out-of-date and devotee is paid, generate dynamically on-the-fly!
      if (!fs.existsSync(filePath) && reg.paymentStatus === 'Completed') {
        if (idMatch) {
          await generateDevoteeIDCard(reg, { singlePage: false });
        } else if (idSingleMatch) {
          await generateDevoteeIDCard(reg, { singlePage: true });
        } else if (rcptMatch) {
          const payment = await Payment.findOne({ where: { registrationId: reg.id, status: 'paid' }, order: [['id', 'DESC']] });
          await generateReceiptPDF(reg, payment || { amount: 1700, paymentMode: 'Online' });
        }
      }
    } catch (err) {
      console.warn(`[Dynamic PDF Middleware] Failed for Form #${formNo}:`, err.message);
    }
  }
  next();
});

// Serve uploaded documents behind session key verification
app.use('/uploads', requireUploadsSession, express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Saibhajan API is running' });
});

import { Server } from 'socket.io';
import http from 'http';

const server = http.createServer(app);
export const io = new Server(server, {
  path: '/api/socket.io',
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

import cron from 'node-cron';
import dailyReportService from './services/dailyReportService.js';

// Schedule daily report email every night at 12:10 AM IST (00:10)
// Configurable via Setting 'DAILY_REPORT_CRON' (default: '10 0 * * *')
const setupDailyReportCron = async () => {
  let cronExp = '10 0 * * *'; // 00:10 AM IST every day (covers complete previous day)
  try {
    const { default: Setting } = await import('./models/Setting.js');
    const cronSetting = await Setting.findByPk('DAILY_REPORT_CRON');
    if (cronSetting?.value && cron.validate(cronSetting.value)) {
      cronExp = cronSetting.value;
    }
  } catch (e) {
    console.warn('[Cron] Failed to fetch custom cron setting, using default 00:10 AM IST:', e.message);
  }

  console.log(`[Cron] Scheduled Daily Report cron job at "${cronExp}" (Asia/Kolkata)`);

  cron.schedule(cronExp, async () => {
    console.log(`[Cron] Running scheduled daily report dispatch (${cronExp}) in Asia/Kolkata...`);
    try {
      await dailyReportService.sendDailyMidnightReport();
    } catch (cronErr) {
      console.error('[Cron] Failed to run daily report:', cronErr);
    }
  }, {
    timezone: 'Asia/Kolkata'
  });
};

setupDailyReportCron();

// Automatically open registration for all at 7:00 AM IST on 1 Dec 2026
const setupAutoOpenRegistrationCron = () => {
  cron.schedule('0 7 1 12 *', async () => {
    console.log('[Cron] It is 7:00 AM IST on 1 Dec 2026! Opening registration channel for all...');
    try {
      const { default: Setting } = await import('./models/Setting.js');
      await Setting.upsert({ key: 'REGISTRATION_STATUS', value: 'OPEN' });
      console.log('[Cron] Successfully opened registration channel (REGISTRATION_STATUS = OPEN)');
    } catch (err) {
      console.error('[Cron] Failed to open registration channel:', err);
    }
  }, {
    timezone: 'Asia/Kolkata'
  });
};

setupAutoOpenRegistrationCron();

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
