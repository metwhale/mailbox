/**
 * Account database operations
 */
import { getDatabase } from './index.js';
import { encrypt, decrypt, generateId } from '../crypto.js';

export interface Account {
  id: string;
  name: string;
  email: string;
  imap_host: string;
  imap_port: number;
  imap_secure: boolean;
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  auth_type: 'password' | 'oauth2';
  password?: string; // Decrypted password (not stored)
  password_encrypted?: string;
  oauth2_access_token?: string;
  oauth2_refresh_token?: string;
  oauth2_expires_at?: number;
  is_active: boolean;
  last_sync_at?: number;
  created_at: number;
}

export interface CreateAccountInput {
  name: string;
  email: string;
  imap_host: string;
  imap_port?: number;
  imap_secure?: boolean;
  smtp_host: string;
  smtp_port?: number;
  smtp_secure?: boolean;
  auth_type?: 'password' | 'oauth2';
  password?: string;
  oauth2_access_token?: string;
  oauth2_refresh_token?: string;
  oauth2_expires_at?: number;
}

export interface UpdateAccountInput {
  name?: string;
  imap_host?: string;
  imap_port?: number;
  imap_secure?: boolean;
  smtp_host?: string;
  smtp_port?: number;
  smtp_secure?: boolean;
  auth_type?: 'password' | 'oauth2';
  password?: string;
  oauth2_access_token?: string;
  oauth2_refresh_token?: string;
  oauth2_expires_at?: number;
  is_active?: boolean;
}

/**
 * Creates a new email account
 */
export function createAccount(input: CreateAccountInput): Account {
  const db = getDatabase();
  const id = generateId();
  
  const stmt = db.prepare(`
    INSERT INTO accounts (
      id, name, email, imap_host, imap_port, imap_secure,
      smtp_host, smtp_port, smtp_secure, auth_type,
      password_encrypted, oauth2_access_token, oauth2_refresh_token, oauth2_expires_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    id,
    input.name,
    input.email,
    input.imap_host,
    input.imap_port ?? 993,
    input.imap_secure !== false ? 1 : 0,
    input.smtp_host,
    input.smtp_port ?? 465,
    input.smtp_secure !== false ? 1 : 0,
    input.auth_type ?? 'password',
    input.password ? encrypt(input.password) : null,
    input.oauth2_access_token ?? null,
    input.oauth2_refresh_token ?? null,
    input.oauth2_expires_at ?? null
  );
  
  return getAccountById(id)!;
}

/**
 * Gets an account by ID
 */
export function getAccountById(id: string): Account | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM accounts WHERE id = ?');
  const row = stmt.get(id) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformAccount(row);
}

/**
 * Gets an account by email
 */
export function getAccountByEmail(email: string): Account | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM accounts WHERE email = ?');
  const row = stmt.get(email) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformAccount(row);
}

/**
 * Gets all accounts
 */
export function getAllAccounts(): Account[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM accounts ORDER BY created_at DESC');
  const rows = stmt.all() as Record<string, unknown>[];
  
  return rows.map(transformAccount);
}

/**
 * Gets active accounts
 */
export function getActiveAccounts(): Account[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM accounts WHERE is_active = 1 ORDER BY created_at DESC');
  const rows = stmt.all() as Record<string, unknown>[];
  
  return rows.map(transformAccount);
}

/**
 * Updates an account
 */
export function updateAccount(id: string, input: UpdateAccountInput): Account | null {
  const db = getDatabase();
  const updates: string[] = [];
  const values: unknown[] = [];
  
  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.imap_host !== undefined) {
    updates.push('imap_host = ?');
    values.push(input.imap_host);
  }
  if (input.imap_port !== undefined) {
    updates.push('imap_port = ?');
    values.push(input.imap_port);
  }
  if (input.imap_secure !== undefined) {
    updates.push('imap_secure = ?');
    values.push(input.imap_secure ? 1 : 0);
  }
  if (input.smtp_host !== undefined) {
    updates.push('smtp_host = ?');
    values.push(input.smtp_host);
  }
  if (input.smtp_port !== undefined) {
    updates.push('smtp_port = ?');
    values.push(input.smtp_port);
  }
  if (input.smtp_secure !== undefined) {
    updates.push('smtp_secure = ?');
    values.push(input.smtp_secure ? 1 : 0);
  }
  if (input.auth_type !== undefined) {
    updates.push('auth_type = ?');
    values.push(input.auth_type);
  }
  if (input.password !== undefined) {
    updates.push('password_encrypted = ?');
    values.push(encrypt(input.password));
  }
  if (input.oauth2_access_token !== undefined) {
    updates.push('oauth2_access_token = ?');
    values.push(input.oauth2_access_token);
  }
  if (input.oauth2_refresh_token !== undefined) {
    updates.push('oauth2_refresh_token = ?');
    values.push(input.oauth2_refresh_token);
  }
  if (input.oauth2_expires_at !== undefined) {
    updates.push('oauth2_expires_at = ?');
    values.push(input.oauth2_expires_at);
  }
  if (input.is_active !== undefined) {
    updates.push('is_active = ?');
    values.push(input.is_active ? 1 : 0);
  }
  
  if (updates.length === 0) {
    return getAccountById(id);
  }
  
  values.push(id);
  const stmt = db.prepare(`UPDATE accounts SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  
  return getAccountById(id);
}

/**
 * Updates the last sync time for an account
 */
export function updateAccountLastSync(id: string): void {
  const db = getDatabase();
  const stmt = db.prepare('UPDATE accounts SET last_sync_at = unixepoch() WHERE id = ?');
  stmt.run(id);
}

/**
 * Deletes an account
 */
export function deleteAccount(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM accounts WHERE id = ?');
  const result = stmt.run(id);
  
  return result.changes > 0;
}

/**
 * Gets the decrypted password for an account
 */
export function getAccountPassword(id: string): string | null {
  const account = getAccountById(id);
  if (!account || !account.password_encrypted) return null;
  
  return decrypt(account.password_encrypted);
}

/**
 * Transforms a database row to an Account object
 */
function transformAccount(row: Record<string, unknown>): Account {
  return {
    id: row.id as string,
    name: row.name as string,
    email: row.email as string,
    imap_host: row.imap_host as string,
    imap_port: row.imap_port as number,
    imap_secure: row.imap_secure === 1,
    smtp_host: row.smtp_host as string,
    smtp_port: row.smtp_port as number,
    smtp_secure: row.smtp_secure === 1,
    auth_type: row.auth_type as 'password' | 'oauth2',
    password_encrypted: row.password_encrypted as string | undefined,
    oauth2_access_token: row.oauth2_access_token as string | undefined,
    oauth2_refresh_token: row.oauth2_refresh_token as string | undefined,
    oauth2_expires_at: row.oauth2_expires_at as number | undefined,
    is_active: row.is_active === 1,
    last_sync_at: row.last_sync_at as number | undefined,
    created_at: row.created_at as number,
  };
}
