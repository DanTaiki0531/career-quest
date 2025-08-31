import path from 'path';
import { Sequelize } from 'sequelize';

const isDevelopment = process.env.NODE_ENV !== 'production';

// SQLite database configuration
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '../../database/career_quest.db'),
  logging: isDevelopment ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export default sequelize;
