import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';

const Admin = sequelize.define('Admin', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  email: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true 
  },
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  marathiName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  signatureUrl: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  mobileNumber: {
    type: DataTypes.STRING,
    allowNull: true // True for now so existing seeds don't break immediately, but should be populated
  },
  role: { 
    type: DataTypes.STRING(50), 
    defaultValue: 'Organizer' 
  }
}, {
  timestamps: true,
  tableName: 'admins',
  hooks: {
    beforeCreate: async (admin) => {
      if (admin.password) {
        admin.password = await bcrypt.hash(admin.password, 10);
      }
    },
    beforeUpdate: async (admin) => {
      if (admin.changed('password')) {
        admin.password = await bcrypt.hash(admin.password, 10);
      }
    }
  }
});

Admin.prototype.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default Admin;
