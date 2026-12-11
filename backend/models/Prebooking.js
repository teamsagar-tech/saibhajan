import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Prebooking = sequelize.define('Prebooking', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  aadharNumber: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  formNumber: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },
  devoteeName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mobileNumber: {
    type: DataTypes.STRING,
    allowNull: true
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  isClaimed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  claimedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'prebookings',
  indexes: [
    {
      unique: true,
      fields: ['aadharNumber', 'year']
    }
  ]
});

export default Prebooking;
