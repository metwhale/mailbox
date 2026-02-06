/**
 * Database connection and initialization module
 */
import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path - stored in data directory
const DB_PATH = process.env.DATABASE_PATH || join(__dirname, '../../../data/email-aggregator.db');

let db: Database.Database | null = null;

/**
 * Gets or creates the database connection
 */
export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    
    // Enable WAL mode for better performance
    db.pragma('journal_mode = WAL');
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Optimize for performance
    db.pragma('synchronous = NORMAL');
    db.pragma('cache_size = -64000'); // 64MB cache
    db.pragma('temp_store = MEMORY');
  }
  
  return db;
}

/**
 * Initializes the database schema
 */
export function initializeDatabase(): void {
  const database = getDatabase();
  
  // Read and execute schema
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');
  
  // Execute schema in a transaction
  database.exec(schema);
  
  console.log('Database initialized successfully');
}

/**
 * Closes the database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('Database connection closed');
  }
}

/**
 * Runs a database migration (for future use)
 */
export function runMigration(sql: string): void {
  const database = getDatabase();
  database.exec(sql);
}

/**
 * Gets database statistics
 */
export function getDatabaseStats(): {
  accounts: number;
  emails: number;
  folders: number;
} {
  const database = getDatabase();
  
  const accountCount = database.prepare('SELECT COUNT(*) as count FROM accounts').get() as { count: number };
  const emailCount = database.prepare('SELECT COUNT(*) as count FROM emails').get() as { count: number };
  const folderCount = database.prepare('SELECT COUNT(*) as count FROM folders').get() as { count: number };
  
  return {
    accounts: accountCount.count,
    emails: emailCount.count,
    folders: folderCount.count,
  };
}

export { db };
