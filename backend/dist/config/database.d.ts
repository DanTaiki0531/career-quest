import { Pool } from 'pg';
import { Sequelize } from 'sequelize';
declare let sequelize: Sequelize;
declare let isPostgreSQL: boolean;
declare let pgPool: Pool | null;
export declare const testConnection: () => Promise<boolean>;
export declare const initializeDatabase: () => Promise<void>;
export declare const executeQuery: <T = any>(query: string, values?: any[]) => Promise<T[]>;
export declare const closeConnection: () => Promise<void>;
export { isPostgreSQL, pgPool, sequelize };
export default sequelize;
//# sourceMappingURL=database.d.ts.map