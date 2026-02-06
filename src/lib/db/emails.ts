/**
 * Email database operations
 */
import { getDatabase } from './index.js';
import { generateId } from '../crypto.js';

export interface Email {
  id: string;
  account_id: string;
  folder_id: string;
  message_id?: string;
  thread_id?: string;
  uid?: number;
  subject?: string;
  from_address?: string;
  from_name?: string;
  to_addresses?: string;
  cc_addresses?: string;
  date?: number;
  snippet?: string;
  body_text?: string;
  body_html?: string;
  has_attachments: boolean;
  attachments?: string;
  is_read: boolean;
  is_starred: boolean;
  is_deleted: boolean;
  raw_headers?: string;
  created_at: number;
}

export interface CreateEmailInput {
  account_id: string;
  folder_id: string;
  message_id?: string;
  thread_id?: string;
  uid?: number;
  subject?: string;
  from_address?: string;
  from_name?: string;
  to_addresses?: string;
  cc_addresses?: string;
  date?: number;
  snippet?: string;
  body_text?: string;
  body_html?: string;
  has_attachments?: boolean;
  attachments?: string;
  is_read?: boolean;
  is_starred?: boolean;
  raw_headers?: string;
}

export interface UpdateEmailInput {
  is_read?: boolean;
  is_starred?: boolean;
  is_deleted?: boolean;
  folder_id?: string;
}

export interface EmailListOptions {
  account_id?: string;
  folder_id?: string;
  is_read?: boolean;
  is_starred?: boolean;
  is_deleted?: boolean;
  limit?: number;
  offset?: number;
  order_by?: 'date' | 'created_at';
  order?: 'ASC' | 'DESC';
}

/**
 * Creates a new email
 */
export function createEmail(input: CreateEmailInput): Email {
  const db = getDatabase();
  const id = generateId();
  
  const stmt = db.prepare(`
    INSERT INTO emails (
      id, account_id, folder_id, message_id, thread_id, uid,
      subject, from_address, from_name, to_addresses, cc_addresses,
      date, snippet, body_text, body_html, has_attachments, attachments,
      is_read, is_starred, raw_headers
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    id,
    input.account_id,
    input.folder_id,
    input.message_id ?? null,
    input.thread_id ?? null,
    input.uid ?? null,
    input.subject ?? null,
    input.from_address ?? null,
    input.from_name ?? null,
    input.to_addresses ?? null,
    input.cc_addresses ?? null,
    input.date ?? null,
    input.snippet ?? null,
    input.body_text ?? null,
    input.body_html ?? null,
    input.has_attachments ? 1 : 0,
    input.attachments ?? null,
    input.is_read ? 1 : 0,
    input.is_starred ? 1 : 0,
    input.raw_headers ?? null
  );
  
  return getEmailById(id)!;
}

/**
 * Bulk creates emails (for sync operations)
 */
export function createEmailsBulk(inputs: CreateEmailInput[]): number {
  const db = getDatabase();
  
  const stmt = db.prepare(`
    INSERT INTO emails (
      id, account_id, folder_id, message_id, thread_id, uid,
      subject, from_address, from_name, to_addresses, cc_addresses,
      date, snippet, body_text, body_html, has_attachments, attachments,
      is_read, is_starred, raw_headers
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const insertMany = db.transaction((emails: CreateEmailInput[]) => {
    let count = 0;
    for (const input of emails) {
      const id = generateId();
      stmt.run(
        id,
        input.account_id,
        input.folder_id,
        input.message_id ?? null,
        input.thread_id ?? null,
        input.uid ?? null,
        input.subject ?? null,
        input.from_address ?? null,
        input.from_name ?? null,
        input.to_addresses ?? null,
        input.cc_addresses ?? null,
        input.date ?? null,
        input.snippet ?? null,
        input.body_text ?? null,
        input.body_html ?? null,
        input.has_attachments ? 1 : 0,
        input.attachments ?? null,
        input.is_read ? 1 : 0,
        input.is_starred ? 1 : 0,
        input.raw_headers ?? null
      );
      count++;
    }
    return count;
  });
  
  return insertMany(inputs);
}

/**
 * Gets an email by ID
 */
export function getEmailById(id: string): Email | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM emails WHERE id = ?');
  const row = stmt.get(id) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformEmail(row);
}

/**
 * Gets an email by message ID
 */
export function getEmailByMessageId(messageId: string, accountId: string): Email | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM emails WHERE message_id = ? AND account_id = ?');
  const row = stmt.get(messageId, accountId) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformEmail(row);
}

/**
 * Gets emails with filtering options
 */
export function getEmails(options: EmailListOptions = {}): Email[] {
  const db = getDatabase();
  const conditions: string[] = [];
  const values: unknown[] = [];
  
  if (options.account_id) {
    conditions.push('account_id = ?');
    values.push(options.account_id);
  }
  if (options.folder_id) {
    conditions.push('folder_id = ?');
    values.push(options.folder_id);
  }
  if (options.is_read !== undefined) {
    conditions.push('is_read = ?');
    values.push(options.is_read ? 1 : 0);
  }
  if (options.is_starred !== undefined) {
    conditions.push('is_starred = ?');
    values.push(options.is_starred ? 1 : 0);
  }
  if (options.is_deleted !== undefined) {
    conditions.push('is_deleted = ?');
    values.push(options.is_deleted ? 1 : 0);
  } else {
    // By default, exclude deleted emails
    conditions.push('is_deleted = 0');
  }
  
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = options.order_by || 'date';
  const order = options.order || 'DESC';
  const limit = options.limit || 50;
  const offset = options.offset || 0;
  
  const stmt = db.prepare(`
    SELECT * FROM emails
    ${whereClause}
    ORDER BY ${orderBy} ${order}
    LIMIT ? OFFSET ?
  `);
  
  values.push(limit, offset);
  const rows = stmt.all(...values) as Record<string, unknown>[];
  
  return rows.map(transformEmail);
}

/**
 * Gets emails by thread ID
 */
export function getEmailsByThreadId(threadId: string, accountId: string): Email[] {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT * FROM emails 
    WHERE thread_id = ? AND account_id = ? AND is_deleted = 0
    ORDER BY date ASC
  `);
  const rows = stmt.all(threadId, accountId) as Record<string, unknown>[];
  
  return rows.map(transformEmail);
}

/**
 * Updates an email
 */
export function updateEmail(id: string, input: UpdateEmailInput): Email | null {
  const db = getDatabase();
  const updates: string[] = [];
  const values: unknown[] = [];
  
  if (input.is_read !== undefined) {
    updates.push('is_read = ?');
    values.push(input.is_read ? 1 : 0);
  }
  if (input.is_starred !== undefined) {
    updates.push('is_starred = ?');
    values.push(input.is_starred ? 1 : 0);
  }
  if (input.is_deleted !== undefined) {
    updates.push('is_deleted = ?');
    values.push(input.is_deleted ? 1 : 0);
  }
  if (input.folder_id !== undefined) {
    updates.push('folder_id = ?');
    values.push(input.folder_id);
  }
  
  if (updates.length === 0) {
    return getEmailById(id);
  }
  
  values.push(id);
  const stmt = db.prepare(`UPDATE emails SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  
  return getEmailById(id);
}

/**
 * Marks multiple emails as read/unread
 */
export function markEmailsAsRead(ids: string[], isRead: boolean): number {
  const db = getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  const stmt = db.prepare(`UPDATE emails SET is_read = ? WHERE id IN (${placeholders})`);
  const result = stmt.run(isRead ? 1 : 0, ...ids);
  
  return result.changes;
}

/**
 * Marks multiple emails as starred/unstarred
 */
export function markEmailsAsStarred(ids: string[], isStarred: boolean): number {
  const db = getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  const stmt = db.prepare(`UPDATE emails SET is_starred = ? WHERE id IN (${placeholders})`);
  const result = stmt.run(isStarred ? 1 : 0, ...ids);
  
  return result.changes;
}

/**
 * Soft deletes an email
 */
export function deleteEmail(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('UPDATE emails SET is_deleted = 1 WHERE id = ?');
  const result = stmt.run(id);
  
  return result.changes > 0;
}

/**
 * Permanently deletes an email
 */
export function permanentlyDeleteEmail(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM emails WHERE id = ?');
  const result = stmt.run(id);
  
  return result.changes > 0;
}

/**
 * Gets email count for a folder
 */
export function getEmailCountByFolder(folderId: string): { total: number; unread: number } {
  const db = getDatabase();
  
  const totalStmt = db.prepare('SELECT COUNT(*) as count FROM emails WHERE folder_id = ? AND is_deleted = 0');
  const unreadStmt = db.prepare('SELECT COUNT(*) as count FROM emails WHERE folder_id = ? AND is_deleted = 0 AND is_read = 0');
  
  const total = (totalStmt.get(folderId) as { count: number }).count;
  const unread = (unreadStmt.get(folderId) as { count: number }).count;
  
  return { total, unread };
}

/**
 * Transforms a database row to an Email object
 */
function transformEmail(row: Record<string, unknown>): Email {
  return {
    id: row.id as string,
    account_id: row.account_id as string,
    folder_id: row.folder_id as string,
    message_id: row.message_id as string | undefined,
    thread_id: row.thread_id as string | undefined,
    uid: row.uid as number | undefined,
    subject: row.subject as string | undefined,
    from_address: row.from_address as string | undefined,
    from_name: row.from_name as string | undefined,
    to_addresses: row.to_addresses as string | undefined,
    cc_addresses: row.cc_addresses as string | undefined,
    date: row.date as number | undefined,
    snippet: row.snippet as string | undefined,
    body_text: row.body_text as string | undefined,
    body_html: row.body_html as string | undefined,
    has_attachments: row.has_attachments === 1,
    attachments: row.attachments as string | undefined,
    is_read: row.is_read === 1,
    is_starred: row.is_starred === 1,
    is_deleted: row.is_deleted === 1,
    raw_headers: row.raw_headers as string | undefined,
    created_at: row.created_at as number,
  };
}
