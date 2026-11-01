import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Registration from './Registration.js';

const Attendance = sequelize.define('Attendance', {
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
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  day: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('Present', 'Absent'),
    defaultValue: 'Present'
  },
  session: {
    type: DataTypes.ENUM('Morning', 'Evening'),
    defaultValue: 'Morning',
    allowNull: false
  },
  markedBy: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'attendances',
  indexes: [
    {
      unique: true,
      fields: ['registrationId', 'year', 'day', 'session']
    }
  ]
});

// Relationships
Registration.hasMany(Attendance, { foreignKey: 'registrationId' });
Attendance.belongsTo(Registration, { foreignKey: 'registrationId' });

export default Attendance;
