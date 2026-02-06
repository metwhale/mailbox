/**
 * Session management database operations
 */
import { getDatabase } from './index.js';
import { generateId, generateToken } from '../crypto.js';

export interface Session {
  id: string;
  token: string;
  created_at: number;
  expires_at: number;
}

// Session duration in seconds (default: 7 days)
const DEFAULT_SESSION_DURATION = 7 * 24 * 60 * 60;

/**
 * Creates a new session
 */
export function createSession(durationSeconds: number = DEFAULT_SESSION_DURATION): Session {
  const db = getDatabase();
  const id = generateId();
  const token = generateToken();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + durationSeconds;
  
  const stmt = db.prepare(`
    INSERT INTO sessions (id, token, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `);
  
  stmt.run(id, token, now, expiresAt);
  
  return {
    id,
    token,
    created_at: now,
    expires_at: expiresAt,
  };
}

/**
 * Gets a session by ID
 */
export function getSessionById(id: string): Session | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM sessions WHERE id = ?');
  const row = stmt.get(id) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformSession(row);
}

/**
 * Gets a session by token
 */
export function getSessionByToken(token: string): Session | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM sessions WHERE token = ?');
  const row = stmt.get(token) as Record<string, unknown> | undefined;
  
  if (!row) return null;
  
  return transformSession(row);
}

/**
 * Validates a session token and returns the session if valid
 */
export function validateSession(token: string): Session | null {
  const session = getSessionByToken(token);
  
  if (!session) return null;
  
  // Check if session is expired
  const now = Math.floor(Date.now() / 1000);
  if (session.expires_at < now) {
    // Clean up expired session
    deleteSession(session.id);
    return null;
  }
  
  return session;
}

/**
 * Extends a session's expiration time
 */
export function extendSession(id: string, durationSeconds: number = DEFAULT_SESSION_DURATION): Session | null {
  const db = getDatabase();
  const now = Math.floor(Date.now() / 1000);
  const newExpiresAt = now + durationSeconds;
  
  const stmt = db.prepare('UPDATE sessions SET expires_at = ? WHERE id = ?');
  const result = stmt.run(newExpiresAt, id);
  
  if (result.changes === 0) return null;
  
  return getSessionById(id);
}

/**
 * Deletes a session
 */
export function deleteSession(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM sessions WHERE id = ?');
  const result = stmt.run(id);
  
  return result.changes > 0;
}

/**
 * Deletes a session by token
 */
export function deleteSessionByToken(token: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM sessions WHERE token = ?');
  const result = stmt.run(token);
  
  return result.changes > 0;
}

/**
 * Cleans up expired sessions
 */
export function cleanupExpiredSessions(): number {
  const db = getDatabase();
  const now = Math.floor(Date.now() / 1000);
  
  const stmt = db.prepare('DELETE FROM sessions WHERE expires_at < ?');
  const result = stmt.run(now);
  
  return result.changes;
}

/**
 * Gets all active sessions
 */
export function getActiveSessions(): Session[] {
  const db = getDatabase();
  const now = Math.floor(Date.now() / 1000);
  
  const stmt = db.prepare('SELECT * FROM sessions WHERE expires_at >= ? ORDER BY created_at DESC');
  const rows = stmt.all(now) as Record<string, unknown>[];
  
  return rows.map(transformSession);
}

/**
 * Deletes all sessions (logout everywhere)
 */
export function deleteAllSessions(): number {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM sessions');
  const result = stmt.run();
  
  return result.changes;
}

/**
 * Transforms a database row to a Session object
 */
function transformSession(row: Record<string, unknown>): Session {
  return {
    id: row.id as string,
    token: row.token as string,
    created_at: row.created_at as number,
    expires_at: row.expires_at as number,
  };
}
