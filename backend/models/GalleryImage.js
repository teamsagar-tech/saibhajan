import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const GalleryImage = sequelize.define('GalleryImage', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  imageUrl: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true
  },
  groupName: {
    type: DataTypes.STRING,
    defaultValue: 'General'
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  timestamps: true,
  tableName: 'gallery_images'
});

export default GalleryImage;
