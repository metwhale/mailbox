/**
 * FTS5 Full-text search operations
 */
import { getDatabase } from './index.js';
import type { Email } from './emails.js';

export interface SearchResult {
  id: string;
  account_id: string;
  folder_id: string;
  subject?: string;
  from_address?: string;
  from_name?: string;
  snippet?: string;
  date?: number;
  is_read: boolean;
  is_starred: boolean;
  rank: number;
}

export interface SearchOptions {
  account_id?: string;
  folder_id?: string;
  limit?: number;
  offset?: number;
}

/**
 * Searches emails using FTS5 full-text search
 * @param query - Search query (supports FTS5 syntax: AND, OR, NOT, phrases, etc.)
 * @param options - Search options for filtering
 */
export function searchEmails(query: string, options: SearchOptions = {}): SearchResult[] {
  const db = getDatabase();
  
  if (!query.trim()) {
    return [];
  }
  
  // Build the WHERE clause for additional filters
  const conditions: string[] = ['e.is_deleted = 0'];
  const values: unknown[] = [];
  
  if (options.account_id) {
    conditions.push('e.account_id = ?');
    values.push(options.account_id);
  }
  
  if (options.folder_id) {
    conditions.push('e.folder_id = ?');
    values.push(options.folder_id);
  }
  
  const whereClause = conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '';
  const limit = options.limit || 50;
  const offset = options.offset || 0;
  
  // Escape special FTS5 characters in query for safety
  const safeQuery = escapeFtsQuery(query);
  
  const stmt = db.prepare(`
    SELECT 
      e.id,
      e.account_id,
      e.folder_id,
      e.subject,
      e.from_address,
      e.from_name,
      e.snippet,
      e.date,
      e.is_read,
      e.is_starred,
      bm25(emails_fts) as rank
    FROM emails_fts
    JOIN emails e ON emails_fts.rowid = e.rowid
    WHERE emails_fts MATCH ?
    ${whereClause}
    ORDER BY rank
    LIMIT ? OFFSET ?
  `);
  
  const rows = stmt.all(safeQuery, ...values, limit, offset) as Record<string, unknown>[];
  
  return rows.map(row => ({
    id: row.id as string,
    account_id: row.account_id as string,
    folder_id: row.folder_id as string,
    subject: row.subject as string | undefined,
    from_address: row.from_address as string | undefined,
    from_name: row.from_name as string | undefined,
    snippet: row.snippet as string | undefined,
    date: row.date as number | undefined,
    is_read: row.is_read === 1,
    is_starred: row.is_starred === 1,
    rank: row.rank as number,
  }));
}

/**
 * Searches emails and returns highlighted snippets
 */
export function searchEmailsWithHighlight(
  query: string,
  options: SearchOptions = {}
): Array<SearchResult & { highlight: string }> {
  const db = getDatabase();
  
  if (!query.trim()) {
    return [];
  }
  
  const conditions: string[] = ['e.is_deleted = 0'];
  const values: unknown[] = [];
  
  if (options.account_id) {
    conditions.push('e.account_id = ?');
    values.push(options.account_id);
  }
  
  if (options.folder_id) {
    conditions.push('e.folder_id = ?');
    values.push(options.folder_id);
  }
  
  const whereClause = conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '';
  const limit = options.limit || 50;
  const offset = options.offset || 0;
  
  const safeQuery = escapeFtsQuery(query);
  
  const stmt = db.prepare(`
    SELECT 
      e.id,
      e.account_id,
      e.folder_id,
      e.subject,
      e.from_address,
      e.from_name,
      e.snippet,
      e.date,
      e.is_read,
      e.is_starred,
      bm25(emails_fts) as rank,
      highlight(emails_fts, 3, '<mark>', '</mark>') as highlight
    FROM emails_fts
    JOIN emails e ON emails_fts.rowid = e.rowid
    WHERE emails_fts MATCH ?
    ${whereClause}
    ORDER BY rank
    LIMIT ? OFFSET ?
  `);
  
  const rows = stmt.all(safeQuery, ...values, limit, offset) as Record<string, unknown>[];
  
  return rows.map(row => ({
    id: row.id as string,
    account_id: row.account_id as string,
    folder_id: row.folder_id as string,
    subject: row.subject as string | undefined,
    from_address: row.from_address as string | undefined,
    from_name: row.from_name as string | undefined,
    snippet: row.snippet as string | undefined,
    date: row.date as number | undefined,
    is_read: row.is_read === 1,
    is_starred: row.is_starred === 1,
    rank: row.rank as number,
    highlight: row.highlight as string,
  }));
}

/**
 * Counts search results
 */
export function countSearchResults(query: string, options: SearchOptions = {}): number {
  const db = getDatabase();
  
  if (!query.trim()) {
    return 0;
  }
  
  const conditions: string[] = ['e.is_deleted = 0'];
  const values: unknown[] = [];
  
  if (options.account_id) {
    conditions.push('e.account_id = ?');
    values.push(options.account_id);
  }
  
  if (options.folder_id) {
    conditions.push('e.folder_id = ?');
    values.push(options.folder_id);
  }
  
  const whereClause = conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '';
  const safeQuery = escapeFtsQuery(query);
  
  const stmt = db.prepare(`
    SELECT COUNT(*) as count
    FROM emails_fts
    JOIN emails e ON emails_fts.rowid = e.rowid
    WHERE emails_fts MATCH ?
    ${whereClause}
  `);
  
  const result = stmt.get(safeQuery, ...values) as { count: number };
  return result.count;
}

/**
 * Rebuilds the FTS5 index (useful after bulk operations)
 */
export function rebuildSearchIndex(): void {
  const db = getDatabase();
  db.exec("INSERT INTO emails_fts(emails_fts) VALUES('rebuild')");
}

/**
 * Optimizes the FTS5 index
 */
export function optimizeSearchIndex(): void {
  const db = getDatabase();
  db.exec("INSERT INTO emails_fts(emails_fts) VALUES('optimize')");
}

/**
 * Gets FTS5 index statistics
 */
export function getSearchIndexStats(): { total_rows: number } {
  const db = getDatabase();
  const stmt = db.prepare('SELECT COUNT(*) as total_rows FROM emails_fts');
  const result = stmt.get() as { total_rows: number };
  return result;
}

/**
 * Escapes special FTS5 query characters
 * FTS5 special characters: " * ^ - : ( )
 */
function escapeFtsQuery(query: string): string {
  // For simple queries, wrap terms in quotes to escape special chars
  // For advanced users, they can use FTS5 syntax directly
  
  // If query already contains FTS5 operators, use as-is
  if (/[*"^:]/.test(query) || /\b(AND|OR|NOT)\b/.test(query)) {
    return query;
  }
  
  // Split into terms and wrap each in quotes
  return query
    .split(/\s+/)
    .filter(term => term.length > 0)
    .map(term => `"${term.replace(/"/g, '""')}"`)
    .join(' ');
}

/**
 * Advanced search with field-specific queries
 */
export function advancedSearch(options: {
  subject?: string;
  from?: string;
  body?: string;
  account_id?: string;
  folder_id?: string;
  limit?: number;
  offset?: number;
}): SearchResult[] {
  const queryParts: string[] = [];
  
  if (options.subject) {
    queryParts.push(`subject:${escapeFtsQuery(options.subject)}`);
  }
  if (options.from) {
    const fromQuery = escapeFtsQuery(options.from);
    queryParts.push(`(from_address:${fromQuery} OR from_name:${fromQuery})`);
  }
  if (options.body) {
    queryParts.push(`body_text:${escapeFtsQuery(options.body)}`);
  }
  
  if (queryParts.length === 0) {
    return [];
  }
  
  const query = queryParts.join(' AND ');
  
  return searchEmails(query, {
    account_id: options.account_id,
    folder_id: options.folder_id,
    limit: options.limit,
    offset: options.offset,
  });
}
