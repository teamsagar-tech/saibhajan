import express from 'express';
import sequelize from './config/database.js';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Sequelize Connection & Sync
sequelize.sync({ alter: true }) // use { force: true } in dev to drop/recreate tables
  .then(() => console.log('MySQL connected and models synced'))
  .catch(err => console.error('MySQL connection error:', err));

import registrationRoutes from './routes/registration.js';
import uploadRoutes from './routes/upload.js';
import paymentRoutes from './routes/payment.js';
import adminRoutes from './routes/admin.js';
import path from 'path';

app.use('/api/registrations', registrationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Serve uploaded documents statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Saibhajan API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
