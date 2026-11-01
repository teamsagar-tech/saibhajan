import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PageContent = sequelize.define('PageContent', {
  pageName: { 
    type: DataTypes.STRING, 
    primaryKey: true
  },
  contentData: { 
    type: DataTypes.JSON, 
    allowNull: false 
  }
}, {
  timestamps: true,
  tableName: 'page_contents'
});

export default PageContent;
