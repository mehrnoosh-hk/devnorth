/// <reference types="vite/client" />
import { Pool, QueryResult, QueryResultRow } from '@neondatabase/serverless';

export interface IDatabaseService {
    /**
     * Executes a SQL query against the database.
     * @param text The SQL query string (can include $1, $2 placeholders).
     * @param params Optional array of parameters to bind to the query.
     * @returns A promise resolving to an array of rows.
     */
    query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]): Promise<T[]>;

    /**
     * Verifies connectivity to the database.
     */
    connect(): Promise<void>;

    /**
     * Closes the database connection pool.
     */
    disconnect(): Promise<void>;
}

export class NeonDatabaseService implements IDatabaseService {
    private static instance: NeonDatabaseService;
    private pool: Pool;

    private constructor() {
        // Prioritize Vite env vars, fallback to process.env (for scripts/testing)
        const connectionString = import.meta.env.VITE_NEON_DATABASE_URL || process.env.DATABASE_URL;

        if (!connectionString) {
            throw new Error('Neon Database connection string not found. Please set VITE_NEON_DATABASE_URL or DATABASE_URL.');
        }
        this.pool = new Pool({ connectionString });
    }

    /**
     * Retrieves the singleton instance of the database service.
     * @returns The singleton NeonDatabaseService instance.
     */
    public static getInstance(): NeonDatabaseService {
        if (!NeonDatabaseService.instance) {
            NeonDatabaseService.instance = new NeonDatabaseService();
        }
        return NeonDatabaseService.instance;
    }

    /**
     * Verifies connectivity by running a lightweight query (SELECT 1).
     * Useful for health checks or startup verification.
     */
    public async connect(): Promise<void> {
        try {
            await this.pool.query('SELECT 1');
            console.log('Successfully connected to Neon database.');
        } catch (error) {
            console.error('Failed to connect to Neon database:', error);
            throw error;
        }
    }


    /**
     * Gracefully closes the database connection pool.
     * Should be called when shutting down the application.
     */
    public async disconnect(): Promise<void> {
        await this.pool.end();
    }

    /**
     * Executes a SQL query with parameter binding.
     * @template T The expected row type (defaults to QueryResultRow).
     * @param text The SQL query string.
     * @param params An array of values to bind to placeholders.
     * @returns The resulting rows from the query.
     */
    public async query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]): Promise<T[]> {
        const start = performance.now();
        try {
            const result: QueryResult<T> = await this.pool.query(text, params);
            const duration = performance.now() - start;
            // Optional: Log query duration in dev
            if (import.meta.env.DEV) {
                console.log(`Query executing: ${text} | params: ${JSON.stringify(params)} | time: ${duration.toFixed(2)}ms`);
            }
            return result.rows;
        } catch (error) {
            console.error('Database Query Error:', error);
            throw error;
        }
    }
}

export const dbService = NeonDatabaseService.getInstance();
