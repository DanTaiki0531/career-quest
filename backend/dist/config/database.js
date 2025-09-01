"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sequelize = exports.pgPool = exports.isPostgreSQL = exports.closeConnection = exports.executeQuery = exports.initializeDatabase = exports.testConnection = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const pg_1 = require("pg");
const sequelize_1 = require("sequelize");
dotenv_1.default.config();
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
        storage: process.env.DB_PATH || path_1.default.join(__dirname, '../../database/career_quest.db'),
    }
};
// Try SQLite first for development
let sequelize;
let isPostgreSQL = false;
exports.isPostgreSQL = isPostgreSQL;
console.log('🗄️  Using SQLite database for development');
exports.sequelize = sequelize = new sequelize_1.Sequelize({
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
exports.isPostgreSQL = isPostgreSQL = false;
console.log('✅ SQLite database connection established');
// PostgreSQL connection pool for raw queries (when needed)
let pgPool = null;
exports.pgPool = pgPool;
if (isPostgreSQL) {
    exports.pgPool = pgPool = new pg_1.Pool({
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
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');
        return true;
    }
    catch (error) {
        console.error('❌ Unable to connect to the database:', error);
        return false;
    }
};
exports.testConnection = testConnection;
const initializeDatabase = async () => {
    try {
        await sequelize.sync({ force: false });
        console.log('✅ Database synchronized successfully.');
    }
    catch (error) {
        console.error('❌ Database synchronization failed:', error);
        throw error;
    }
};
exports.initializeDatabase = initializeDatabase;
// Query helper functions with type safety
const executeQuery = async (query, values) => {
    try {
        if (isPostgreSQL && pgPool) {
            const result = await pgPool.query(query, values);
            return result.rows;
        }
        else {
            const [results] = await sequelize.query(query, {
                replacements: values,
            });
            return results;
        }
    }
    catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};
exports.executeQuery = executeQuery;
const closeConnection = async () => {
    try {
        if (pgPool) {
            await pgPool.end();
            console.log('✅ PostgreSQL pool closed.');
        }
        await sequelize.close();
        console.log('✅ Sequelize connection closed.');
    }
    catch (error) {
        console.error('❌ Error closing database connections:', error);
        throw error;
    }
};
exports.closeConnection = closeConnection;
exports.default = sequelize;
//# sourceMappingURL=database.js.map