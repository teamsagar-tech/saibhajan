import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Registration = sequelize.define('Registration', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  formNumber: { 
    type: DataTypes.INTEGER, 
    allowNull: true // Assigned dynamically
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  marathiName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  fullName: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.TEXT, allowNull: false },
  mobileNumber: { type: DataTypes.STRING, allowNull: true },
  homeContactNumber: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  dateOfBirth: { type: DataTypes.DATEONLY, allowNull: false },
  bloodGroup: { type: DataTypes.STRING, allowNull: true },
  idProofType: { type: DataTypes.STRING, allowNull: false },
  idNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  
  profession: { type: DataTypes.STRING, allowNull: false },
  occupationAddress: { type: DataTypes.TEXT },

  guardianName: { type: DataTypes.STRING },
  guardianRelationship: { type: DataTypes.STRING },
  guardianMobileNumber: { type: DataTypes.STRING },

  photoUrl: { type: DataTypes.STRING, allowNull: true },
  idProofUrl: { type: DataTypes.STRING, allowNull: true },
  panUrl: { type: DataTypes.STRING },
  drivingLicenceUrl: { type: DataTypes.STRING },
  otherUrl: { type: DataTypes.STRING },

  paymentStatus: {
    type: DataTypes.ENUM('Pending', 'Completed', 'Failed'),
    defaultValue: 'Pending'
  },
  status: {
    type: DataTypes.ENUM('Pending Approval', 'Approved', 'Rejected'),
    defaultValue: 'Approved'
  },
  isVolunteerForm: { type: DataTypes.BOOLEAN, defaultValue: false },
  cashCollectorId: { type: DataTypes.INTEGER, allowNull: true },
  cashCollectorName: { type: DataTypes.STRING, allowNull: true },
  kitDelivered: { type: DataTypes.BOOLEAN, defaultValue: false },
  kitDeliveredAt: { type: DataTypes.DATE, allowNull: true },
  kitDeliveredBy: { type: DataTypes.STRING, allowNull: true },
  kitDeliveryChannel: { type: DataTypes.STRING, allowNull: true },
  idCardPrinted: { type: DataTypes.BOOLEAN, defaultValue: false },
  idCardPrintedAt: { type: DataTypes.DATE, allowNull: true },
  idCardPrintedBy: { type: DataTypes.STRING, allowNull: true },
  ipAddress: { type: DataTypes.STRING, allowNull: true },
  userAgent: { type: DataTypes.TEXT, allowNull: true },
  browserConfig: { type: DataTypes.JSON, allowNull: true },
  dynamicData: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'registrations'
});

export default Registration;
