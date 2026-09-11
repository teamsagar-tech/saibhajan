import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const OTP = sequelize.define('OTP', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  mobileNumber: { 
    type: DataTypes.STRING, 
    allowNull: false
  },
  otp: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  timestamps: true,
  tableName: 'otps'
});

export default OTP;
