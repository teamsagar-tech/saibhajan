import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Coupon = sequelize.define('Coupon', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  code: { 
    type: DataTypes.STRING, 
    allowNull: false,
    unique: true
  },
  discountAmount: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  maxUses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  currentUses: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  timestamps: true,
  tableName: 'coupons'
});

export default Coupon;
