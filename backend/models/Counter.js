import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Counter = sequelize.define('Counter', {
  year: { 
    type: DataTypes.INTEGER, 
    primaryKey: true 
  },
  seq: { 
    type: DataTypes.INTEGER, 
    defaultValue: 1 
  }
}, {
  timestamps: true,
  tableName: 'counters'
});

export default Counter;
