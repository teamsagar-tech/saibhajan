import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Prebooking = sequelize.define('Prebooking', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  mobileNumber: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  formNumber: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  isClaimed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: true,
  tableName: 'prebookings',
  indexes: [
    {
      unique: true,
      fields: ['mobileNumber', 'year']
    }
  ]
});

export default Prebooking;
