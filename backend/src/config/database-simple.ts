import path from 'path';
import { Sequelize } from 'sequelize';

// SQLite database path
const dbPath = path.join(__dirname, '../../database/career_quest.db');

console.log('🗄️  Connecting to SQLite database at:', dbPath);

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false, // Disable logging for now
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true,
  },
});

export { sequelize };
export default sequelize;
