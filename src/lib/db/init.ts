#!/usr/bin/env tsx
/**
 * Database initialization script
 * Run with: npm run db:init
 */
import { initializeDatabase, closeDatabase, getDatabaseStats } from './index.js';

console.log('=== Email Aggregator Database Initialization ===\n');

try {
  // Initialize the database
  initializeDatabase();
  
  // Get and display stats
  const stats = getDatabaseStats();
  console.log('\nDatabase Statistics:');
  console.log(`  Accounts: ${stats.accounts}`);
  console.log(`  Emails: ${stats.emails}`);
  console.log(`  Folders: ${stats.folders}`);
  
  console.log('\n✅ Database initialization complete!');
} catch (error) {
  console.error('❌ Database initialization failed:', error);
  process.exit(1);
} finally {
  closeDatabase();
}
