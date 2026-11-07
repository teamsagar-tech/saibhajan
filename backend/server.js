import express from 'express';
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
  .then(() => console.log('MySQL connected and models synced'))
  .catch(err => console.error('MySQL connection error:', err));

import registrationRoutes from './routes/registration.js';
import uploadRoutes from './routes/upload.js';
import paymentRoutes from './routes/payment.js';
import adminRoutes from './routes/admin.js';
import websiteAdminRoutes from './routes/websiteAdmin.js';
import instagramRoutes from './routes/instagram.js';
import path from 'path';

app.use('/api/registrations', registrationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/website', websiteAdminRoutes);
app.use('/api/instagram', instagramRoutes);

// Serve uploaded documents statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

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

// Schedule daily report email at 12:00 AM midnight IST
cron.schedule('0 0 * * *', async () => {
  console.log('[Cron] Running scheduled daily midnight report at 12:00 AM IST...');
  try {
    await dailyReportService.sendDailyMidnightReport();
  } catch (cronErr) {
    console.error('[Cron] Failed to run daily midnight report:', cronErr);
  }
}, {
  timezone: 'Asia/Kolkata'
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
