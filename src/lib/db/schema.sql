-- Email Aggregator Database Schema
-- SQLite with FTS5 for full-text search

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Settings table for application configuration
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER DEFAULT (unixepoch())
);

-- Email accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  imap_host TEXT NOT NULL,
  imap_port INTEGER DEFAULT 993,
  imap_secure INTEGER DEFAULT 1,
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER DEFAULT 465,
  smtp_secure INTEGER DEFAULT 1,
  auth_type TEXT DEFAULT 'password',
  password_encrypted TEXT,
  oauth2_access_token TEXT,
  oauth2_refresh_token TEXT,
  oauth2_expires_at INTEGER,
  is_active INTEGER DEFAULT 1,
  last_sync_at INTEGER,
  created_at INTEGER DEFAULT (unixepoch())
);

-- Email folders table
CREATE TABLE IF NOT EXISTS folders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  type TEXT,
  unread_count INTEGER DEFAULT 0,
  total_count INTEGER DEFAULT 0,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Create index for folder lookups
CREATE INDEX IF NOT EXISTS idx_folders_account_id ON folders(account_id);

-- Emails table
CREATE TABLE IF NOT EXISTS emails (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  folder_id TEXT NOT NULL,
  message_id TEXT,
  thread_id TEXT,
  uid INTEGER,
  subject TEXT,
  from_address TEXT,
  from_name TEXT,
  to_addresses TEXT,
  cc_addresses TEXT,
  date INTEGER,
  snippet TEXT,
  body_text TEXT,
  body_html TEXT,
  has_attachments INTEGER DEFAULT 0,
  attachments TEXT,
  is_read INTEGER DEFAULT 0,
  is_starred INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  raw_headers TEXT,
  created_at INTEGER DEFAULT (unixepoch()),
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE CASCADE
);

-- Create indexes for email queries
CREATE INDEX IF NOT EXISTS idx_emails_account_id ON emails(account_id);
CREATE INDEX IF NOT EXISTS idx_emails_folder_id ON emails(folder_id);
CREATE INDEX IF NOT EXISTS idx_emails_date ON emails(date DESC);
CREATE INDEX IF NOT EXISTS idx_emails_thread_id ON emails(thread_id);
CREATE INDEX IF NOT EXISTS idx_emails_message_id ON emails(message_id);
CREATE INDEX IF NOT EXISTS idx_emails_is_read ON emails(is_read);
CREATE INDEX IF NOT EXISTS idx_emails_is_starred ON emails(is_starred);

-- FTS5 virtual table for full-text search
CREATE VIRTUAL TABLE IF NOT EXISTS emails_fts USING fts5(
  subject, from_address, from_name, body_text,
  content='emails', content_rowid='rowid'
);

-- FTS5 triggers for automatic indexing on INSERT
CREATE TRIGGER IF NOT EXISTS emails_ai AFTER INSERT ON emails BEGIN
  INSERT INTO emails_fts(rowid, subject, from_address, from_name, body_text)
  VALUES (new.rowid, new.subject, new.from_address, new.from_name, new.body_text);
END;

-- FTS5 triggers for automatic indexing on DELETE
CREATE TRIGGER IF NOT EXISTS emails_ad AFTER DELETE ON emails BEGIN
  INSERT INTO emails_fts(emails_fts, rowid, subject, from_address, from_name, body_text)
  VALUES('delete', old.rowid, old.subject, old.from_address, old.from_name, old.body_text);
END;

-- FTS5 triggers for automatic indexing on UPDATE
CREATE TRIGGER IF NOT EXISTS emails_au AFTER UPDATE ON emails BEGIN
  INSERT INTO emails_fts(emails_fts, rowid, subject, from_address, from_name, body_text)
  VALUES('delete', old.rowid, old.subject, old.from_address, old.from_name, old.body_text);
  INSERT INTO emails_fts(rowid, subject, from_address, from_name, body_text)
  VALUES (new.rowid, new.subject, new.from_address, new.from_name, new.body_text);
END;

-- Sessions table for authentication
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  token TEXT UNIQUE NOT NULL,
  created_at INTEGER DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL
);

-- Create index for session token lookups
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- Sync state table for tracking IMAP synchronization
CREATE TABLE IF NOT EXISTS sync_state (
  account_id TEXT PRIMARY KEY,
  folder_path TEXT,
  last_uid INTEGER DEFAULT 0,
  last_sync_at INTEGER,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Insert default settings
INSERT OR IGNORE INTO settings (key, value) VALUES 
  ('theme', 'system'),
  ('language', 'zh-CN'),
  ('sync_interval_minutes', '5'),
  ('max_emails_per_folder', '1000'),
  ('auto_mark_read', 'false'),
  ('notifications_enabled', 'true');
