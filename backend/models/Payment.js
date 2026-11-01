import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Registration from './Registration.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  registrationId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: {
      model: Registration,
      key: 'id'
    }
  },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  currency: { type: DataTypes.STRING, defaultValue: 'INR' },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  paymentMode: {
    type: DataTypes.STRING,
    defaultValue: 'Razorpay'
  },
  collectorId: { type: DataTypes.INTEGER, allowNull: true },
  collectorName: { type: DataTypes.STRING, allowNull: true },
  couponCode: { type: DataTypes.STRING, allowNull: true },
  razorpayOrderId: { type: DataTypes.STRING, allowNull: true },
  razorpayPaymentId: { type: DataTypes.STRING, allowNull: true },
  razorpaySignature: { type: DataTypes.STRING, allowNull: true },
  status: { 
    type: DataTypes.ENUM('created', 'paid', 'failed'), 
    defaultValue: 'created' 
  }
}, {
  timestamps: true,
  tableName: 'payments'
});

// Setup relationships
Registration.hasMany(Payment, { foreignKey: 'registrationId' });
Payment.belongsTo(Registration, { foreignKey: 'registrationId' });

export default Payment;
