import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/saibhajan')
  .then(async () => {
    console.log('MongoDB connected');
    
    // Check if admin exists
    const existingAdmin = await Admin.findOne({ email: 'admin@saibhajan.com' });
    if (existingAdmin) {
      console.log('Admin already exists!');
      process.exit(0);
    }

    const admin = new Admin({
      name: 'Super Admin',
      email: 'admin@saibhajan.com',
      password: 'password123',
      role: 'SuperAdmin'
    });

    await admin.save();
    console.log('Admin user seeded successfully: admin@saibhajan.com / password123');
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
