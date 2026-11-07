import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Donation = sequelize.define('Donation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  receiptNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  donorName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  donorMarathiName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mobileNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  },
  panNumber: {
    type: DataTypes.STRING,
    allowNull: true
  },
  sevaType: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Padyatra Annadaan'
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  paymentMode: {
    type: DataTypes.STRING,
    defaultValue: 'ICICI Payment Gateway'
  },
  transactionId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  gatewayReference: {
    type: DataTypes.STRING,
    allowNull: true
  },
  paymentStatus: {
    type: DataTypes.ENUM('Pending', 'Completed', 'Failed'),
    defaultValue: 'Completed'
  },
  year: {
    type: DataTypes.INTEGER,
    defaultValue: 2026
  }
}, {
  timestamps: true,
  tableName: 'donations'
});

export default Donation;

