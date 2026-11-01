import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const FormField = sequelize.define('FormField', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  label: {
    type: DataTypes.STRING,
    allowNull: false
  },
  label_mr: {
    type: DataTypes.STRING,
    allowNull: true
  },
  label_hi: {
    type: DataTypes.STRING,
    allowNull: true
  },
  type: {
    type: DataTypes.STRING, // 'text', 'email', 'number', 'date', 'select', 'radio', 'checkbox', 'file'
    allowNull: false,
    defaultValue: 'text'
  },
  group: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'Personal Information'
  },
  options: {
    type: DataTypes.JSON, // For select/radio options: ['Option 1', 'Option 2']
    allowNull: true
  },
  validations: {
    type: DataTypes.JSON, // e.g., { required: true, minLength: 10 }
    allowNull: true
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  isCore: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  timestamps: true,
  tableName: 'form_fields'
});

export default FormField;
