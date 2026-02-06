/**
 * Settings database operations
 */
import { getDatabase } from './index.js';

export interface Setting {
  key: string;
  value: string;
  updated_at: number;
}

// Default settings keys
export const SETTING_KEYS = {
  THEME: 'theme',
  LANGUAGE: 'language',
  SYNC_INTERVAL_MINUTES: 'sync_interval_minutes',
  MAX_EMAILS_PER_FOLDER: 'max_emails_per_folder',
  AUTO_MARK_READ: 'auto_mark_read',
  NOTIFICATIONS_ENABLED: 'notifications_enabled',
} as const;

/**
 * Gets a setting by key
 */
export function getSetting(key: string): string | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const row = stmt.get(key) as { value: string } | undefined;
  
  return row?.value ?? null;
}

/**
 * Gets a setting with a default value
 */
export function getSettingWithDefault(key: string, defaultValue: string): string {
  return getSetting(key) ?? defaultValue;
}

/**
 * Gets a setting as a number
 */
export function getSettingAsNumber(key: string, defaultValue: number): number {
  const value = getSetting(key);
  if (value === null) return defaultValue;
  
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Gets a setting as a boolean
 */
export function getSettingAsBoolean(key: string, defaultValue: boolean): boolean {
  const value = getSetting(key);
  if (value === null) return defaultValue;
  
  return value === 'true' || value === '1';
}

/**
 * Sets a setting value
 */
export function setSetting(key: string, value: string): void {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, unixepoch())
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = unixepoch()
  `);
  
  stmt.run(key, value);
}

/**
 * Sets multiple settings at once
 */
export function setSettings(settings: Record<string, string>): void {
  const db = getDatabase();
  
  const stmt = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, unixepoch())
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = unixepoch()
  `);
  
  const setMany = db.transaction((entries: [string, string][]) => {
    for (const [key, value] of entries) {
      stmt.run(key, value);
    }
  });
  
  setMany(Object.entries(settings));
}

/**
 * Gets all settings
 */
export function getAllSettings(): Setting[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM settings ORDER BY key');
  const rows = stmt.all() as Record<string, unknown>[];
  
  return rows.map(row => ({
    key: row.key as string,
    value: row.value as string,
    updated_at: row.updated_at as number,
  }));
}

/**
 * Gets all settings as a key-value object
 */
export function getSettingsObject(): Record<string, string> {
  const settings = getAllSettings();
  return Object.fromEntries(settings.map(s => [s.key, s.value]));
}

/**
 * Deletes a setting
 */
export function deleteSetting(key: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM settings WHERE key = ?');
  const result = stmt.run(key);
  
  return result.changes > 0;
}

/**
 * Resets a setting to its default value (by deleting it)
 */
export function resetSetting(key: string): boolean {
  return deleteSetting(key);
}

/**
 * Gets application configuration object
 */
export function getAppConfig() {
  return {
    theme: getSettingWithDefault(SETTING_KEYS.THEME, 'system') as 'light' | 'dark' | 'system',
    language: getSettingWithDefault(SETTING_KEYS.LANGUAGE, 'zh-CN'),
    syncIntervalMinutes: getSettingAsNumber(SETTING_KEYS.SYNC_INTERVAL_MINUTES, 5),
    maxEmailsPerFolder: getSettingAsNumber(SETTING_KEYS.MAX_EMAILS_PER_FOLDER, 1000),
    autoMarkRead: getSettingAsBoolean(SETTING_KEYS.AUTO_MARK_READ, false),
    notificationsEnabled: getSettingAsBoolean(SETTING_KEYS.NOTIFICATIONS_ENABLED, true),
  };
}
