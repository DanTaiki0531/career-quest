import dotenv from 'dotenv';
import path from 'path';
import { Pool } from 'pg';
import { Sequelize } from 'sequelize';

dotenv.config();

const isDevelopment = process.env.NODE_ENV !== 'production';

// Database connection configuration
const DB_CONFIG = {
  postgres: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'career_quest',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  },
  sqlite: {
    storage: process.env.DB_PATH || path.join(__dirname, '../../database/career_quest.db'),
  }
};

// Try SQLite first for development
let sequelize: Sequelize;
let isPostgreSQL = false;

console.log('🗄️  Using SQLite database for development');
sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: DB_CONFIG.sqlite.storage,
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

isPostgreSQL = false;
console.log('✅ SQLite database connection established');

// PostgreSQL connection pool for raw queries (when needed)
let pgPool: Pool | null = null;

if (isPostgreSQL) {
  pgPool = new Pool({
    host: DB_CONFIG.postgres.host,
    port: DB_CONFIG.postgres.port,
    database: DB_CONFIG.postgres.database,
    user: DB_CONFIG.postgres.username,
    password: DB_CONFIG.postgres.password,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
}

// Database utility functions
export const testConnection = async (): Promise<boolean> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    return false;
  }
};

export const initializeDatabase = async (): Promise<void> => {
  try {
    await sequelize.sync({ force: false });
    console.log('✅ Database synchronized successfully.');
  } catch (error) {
    console.error('❌ Database synchronization failed:', error);
    throw error;
  }
};

// Query helper functions with type safety
export const executeQuery = async <T = any>(
  query: string, 
  values?: any[]
): Promise<T[]> => {
  try {
    if (isPostgreSQL && pgPool) {
      const result = await pgPool.query(query, values);
      return result.rows as T[];
    } else {
      const [results] = await sequelize.query(query, {
        replacements: values,
      });
      return results as T[];
    }
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export const closeConnection = async (): Promise<void> => {
  try {
    if (pgPool) {
      await pgPool.end();
      console.log('✅ PostgreSQL pool closed.');
    }
    await sequelize.close();
    console.log('✅ Sequelize connection closed.');
  } catch (error) {
    console.error('❌ Error closing database connections:', error);
    throw error;
  }
};

export { isPostgreSQL, pgPool, sequelize };
export default sequelize;
