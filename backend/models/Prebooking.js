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
      fields: ['aadharNumber', 'year']
    }
  ]
});

export default Prebooking;
