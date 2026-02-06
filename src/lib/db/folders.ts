/**
 * Folder database operations
 */
import { getDatabase } from './index.js';
import { generateId } from '../crypto.js';

export interface Folder {
  id: string;
  account_id: string;
  name: string;
  path: string;
  type?: string;
  unread_count: number;
  total_count: number;
}

export interface CreateFolderInput {
  account_id: string;
  name: string;
  path: string;
  type?: string;
}

export interface UpdateFolderInput {
  name?: string;
  type?: string;
  unread_count?: number;
  total_count?: number;
}

// Standard folder types
export const FOLDER_TYPES = {
  INBOX: 'inbox',
  SENT: 'sent',
  DRAFTS: 'drafts',
  TRASH: 'trash',
  SPAM: 'spam',
  ARCHIVE: 'archive',
  STARRED: 'starred',
  ALL: 'all',
  CUSTOM: 'custom',
} as const;

/**
 * Creates a new folder
 */
export function createFolder(input: CreateFolderInput): Folder {
  const db = getDatabase();
  const id = generateId();
  
  const stmt = db.prepare(`
    INSERT INTO folders (id, account_id, name, path, type)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(id, input.account_id, input.name, input.path, input.type ?? null);
  
  return getFolderById(id)!;
}

/**
 * Bulk creates or updates folders (for sync operations)
 */
export function upsertFolders(inputs: CreateFolderInput[]): number {
  const db = getDatabase();
  
  const upsertStmt = db.prepare(`
    INSERT INTO folders (id, account_id, name, path, type)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      type = excluded.type
  `);
  
  const upsertMany = db.transaction((folders: CreateFolderInput[]) => {
    let count = 0;
    for (const input of folders) {
      // Check if folder exists by account_id and path
      const existing = getFolderByPath(input.account_id, input.path);
      const id = existing?.id ?? generateId();
      
      upsertStmt.run(id, input.account_id, input.name, input.path, input.type ?? null);
      count++;
    }
    return count;
  });
  
  return upsertMany(inputs);
}

/**
 * Gets a folder by ID
 */
export function getFolderById(id: string): Folder | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM folders WHERE id = ?');
  const row = stmt.get(id) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformFolder(row);
}

/**
 * Gets a folder by account ID and path
 */
export function getFolderByPath(accountId: string, path: string): Folder | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM folders WHERE account_id = ? AND path = ?');
  const row = stmt.get(accountId, path) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformFolder(row);
}

/**
 * Gets all folders for an account
 */
export function getFoldersByAccountId(accountId: string): Folder[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM folders WHERE account_id = ? ORDER BY name');
  const rows = stmt.all(accountId) as Record<string, unknown>[];
  
  return rows.map(transformFolder);
}

/**
 * Gets folders by type across all accounts
 */
export function getFoldersByType(type: string): Folder[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM folders WHERE type = ?');
  const rows = stmt.all(type) as Record<string, unknown>[];
  
  return rows.map(transformFolder);
}

/**
 * Updates a folder
 */
export function updateFolder(id: string, input: UpdateFolderInput): Folder | null {
  const db = getDatabase();
  const updates: string[] = [];
  const values: unknown[] = [];
  
  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.type !== undefined) {
    updates.push('type = ?');
    values.push(input.type);
  }
  if (input.unread_count !== undefined) {
    updates.push('unread_count = ?');
    values.push(input.unread_count);
  }
  if (input.total_count !== undefined) {
    updates.push('total_count = ?');
    values.push(input.total_count);
  }
  
  if (updates.length === 0) {
    return getFolderById(id);
  }
  
  values.push(id);
  const stmt = db.prepare(`UPDATE folders SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  
  return getFolderById(id);
}

/**
 * Updates folder counts
 */
export function updateFolderCounts(id: string, totalCount: number, unreadCount: number): void {
  const db = getDatabase();
  const stmt = db.prepare('UPDATE folders SET total_count = ?, unread_count = ? WHERE id = ?');
  stmt.run(totalCount, unreadCount, id);
}

/**
 * Recalculates and updates folder counts from emails table
 */
export function recalculateFolderCounts(id: string): Folder | null {
  const db = getDatabase();
  
  const countStmt = db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) as unread
    FROM emails 
    WHERE folder_id = ? AND is_deleted = 0
  `);
  
  const counts = countStmt.get(id) as { total: number; unread: number };
  
  updateFolderCounts(id, counts.total, counts.unread);
  
  return getFolderById(id);
}

/**
 * Deletes a folder
 */
export function deleteFolder(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM folders WHERE id = ?');
  const result = stmt.run(id);
  
  return result.changes > 0;
}

/**
 * Deletes all folders for an account
 */
export function deleteFoldersByAccountId(accountId: string): number {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM folders WHERE account_id = ?');
  const result = stmt.run(accountId);
  
  return result.changes;
}

/**
 * Transforms a database row to a Folder object
 */
function transformFolder(row: Record<string, unknown>): Folder {
  return {
    id: row.id as string,
    account_id: row.account_id as string,
    name: row.name as string,
    path: row.path as string,
    type: row.type as string | undefined,
    unread_count: row.unread_count as number,
    total_count: row.total_count as number,
  };
}
