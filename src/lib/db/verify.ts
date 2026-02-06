#!/usr/bin/env tsx
/**
 * Database verification script
 * Tests all database operations and FTS5 functionality
 */
import { initializeDatabase, closeDatabase, getDatabase } from './index.js';
import { createAccount, getAccountById, getAccountPassword, deleteAccount } from './accounts.js';
import { createEmail, getEmailById, deleteEmail, permanentlyDeleteEmail } from './emails.js';
import { createFolder, getFolderById, deleteFolder } from './folders.js';
import { setSetting, getSetting, getAppConfig } from './settings.js';
import { createSession, validateSession, deleteSession } from './sessions.js';
import { searchEmails, getSearchIndexStats } from './search.js';
import { encrypt, decrypt } from '../crypto.js';

console.log('=== Database Verification Tests ===\n');

let passed = 0;
let failed = 0;

function test(name: string, fn: () => boolean) {
  try {
    if (fn()) {
      console.log(`✅ ${name}`);
      passed++;
    } else {
      console.log(`❌ ${name}`);
      failed++;
    }
  } catch (error) {
    console.log(`❌ ${name}: ${error}`);
    failed++;
  }
}

// Initialize database
initializeDatabase();

// Test 1: Encryption round-trip
test('Encryption/Decryption round-trip', () => {
  const original = 'my-secret-password-123!@#';
  const encrypted = encrypt(original);
  const decrypted = decrypt(encrypted);
  return decrypted === original && encrypted !== original;
});

// Test 2: Create account with encrypted password
test('Create account with encrypted password', () => {
  const account = createAccount({
    name: 'Test Account',
    email: 'test@example.com',
    imap_host: 'imap.example.com',
    smtp_host: 'smtp.example.com',
    password: 'secret123',
  });
  return account.id !== undefined && account.email === 'test@example.com';
});

// Test 3: Get account password (decrypted)
test('Get decrypted password from account', () => {
  const accounts = getDatabase().prepare('SELECT id FROM accounts WHERE email = ?').get('test@example.com') as { id: string };
  const password = getAccountPassword(accounts.id);
  return password === 'secret123';
});

// Test 4: Create folder
test('Create folder', () => {
  const accounts = getDatabase().prepare('SELECT id FROM accounts WHERE email = ?').get('test@example.com') as { id: string };
  const folder = createFolder({
    account_id: accounts.id,
    name: 'INBOX',
    path: 'INBOX',
    type: 'inbox',
  });
  return folder.id !== undefined && folder.name === 'INBOX';
});

// Test 5: Create email (triggers FTS5 indexing)
test('Create email and auto-index in FTS5', () => {
  const accounts = getDatabase().prepare('SELECT id FROM accounts WHERE email = ?').get('test@example.com') as { id: string };
  const folders = getDatabase().prepare('SELECT id FROM folders WHERE account_id = ?').get(accounts.id) as { id: string };
  
  const email = createEmail({
    account_id: accounts.id,
    folder_id: folders.id,
    subject: 'Important Meeting Tomorrow',
    from_address: 'sender@example.com',
    from_name: 'John Doe',
    body_text: 'Please join us for the quarterly planning meeting.',
    date: Math.floor(Date.now() / 1000),
  });
  
  return email.id !== undefined && email.subject === 'Important Meeting Tomorrow';
});

// Test 6: FTS5 search works
test('FTS5 search finds indexed email', () => {
  const results = searchEmails('meeting');
  return results.length > 0 && (results[0].subject?.includes('Meeting') ?? false);
});

// Test 7: FTS5 search with sender
test('FTS5 search by sender', () => {
  const results = searchEmails('John');
  return results.length > 0;
});

// Test 8: Settings operations
test('Settings CRUD operations', () => {
  setSetting('test_key', 'test_value');
  const value = getSetting('test_key');
  return value === 'test_value';
});

// Test 9: App config
test('Get app configuration', () => {
  const config = getAppConfig();
  return config.theme !== undefined && config.syncIntervalMinutes > 0;
});

// Test 10: Session management
test('Session creation and validation', () => {
  const session = createSession(3600);
  const validated = validateSession(session.token);
  const isValid = validated !== null && validated.id === session.id;
  deleteSession(session.id);
  return isValid;
});

// Test 11: Update email triggers FTS5 update
test('Email update triggers FTS5 re-index', () => {
  const accounts = getDatabase().prepare('SELECT id FROM accounts WHERE email = ?').get('test@example.com') as { id: string };
  const folders = getDatabase().prepare('SELECT id FROM folders WHERE account_id = ?').get(accounts.id) as { id: string };
  
  // Create another email
  const email = createEmail({
    account_id: accounts.id,
    folder_id: folders.id,
    subject: 'Budget Review',
    from_address: 'finance@example.com',
    from_name: 'Finance Team',
    body_text: 'Attached is the quarterly budget spreadsheet.',
  });
  
  // Update it
  getDatabase().prepare('UPDATE emails SET subject = ? WHERE id = ?').run('Updated Budget Review', email.id);
  
  // Search should find updated content
  const results = searchEmails('Updated Budget');
  return results.length > 0;
});

// Test 12: Delete email triggers FTS5 cleanup
test('Email delete triggers FTS5 cleanup', () => {
  // Search for 'Budget' should find it
  let results = searchEmails('Budget');
  const countBefore = results.length;
  
  // Permanently delete the email
  if (results.length > 0) {
    permanentlyDeleteEmail(results[0].id);
  }
  
  // Search should not find it anymore
  results = searchEmails('Updated Budget');
  return results.length < countBefore;
});

// Test 13: FTS5 index stats
test('FTS5 index statistics', () => {
  const stats = getSearchIndexStats();
  return stats.total_rows >= 0;
});

// Cleanup: Delete test data
console.log('\n--- Cleanup ---');
const accounts = getDatabase().prepare('SELECT id FROM accounts WHERE email = ?').get('test@example.com') as { id: string } | undefined;
if (accounts) {
  deleteAccount(accounts.id);
  console.log('Cleaned up test account and related data');
}

// Close database
closeDatabase();

// Summary
console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
