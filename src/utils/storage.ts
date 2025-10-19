/**
 * Storage utility functions for Chrome extension storage API
 */

import { DEFAULT_SETTINGS, STORAGE_KEYS } from './types';
import type { HabitSettings, ModificationContext } from './types';

/**
 * Get habit settings from storage
 */
export async function getSettings(): Promise<HabitSettings> {
  try {
    const result = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
    return result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;
  } catch (error) {
    console.error('[Mibidzge] Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save habit settings to storage
 */
export async function saveSettings(settings: Partial<HabitSettings>): Promise<void> {
  try {
    const currentSettings = await getSettings();
    const updatedSettings = { ...currentSettings, ...settings };
    await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: updatedSettings });
  } catch (error) {
    console.error('[Mibidzge] Error saving settings:', error);
    throw error;
  }
}

/**
 * Update a single setting
 */
export async function updateSetting<K extends keyof HabitSettings>(
  key: K,
  value: HabitSettings[K]
): Promise<void> {
  try {
    const settings = await getSettings();
    settings[key] = value;
    await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: settings });
  } catch (error) {
    console.error('[Mibidzge] Error updating setting:', error);
    throw error;
  }
}

/**
 * Reset settings to defaults
 */
export async function resetSettings(): Promise<void> {
  try {
    await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS });
  } catch (error) {
    console.error('[Mibidzge] Error resetting settings:', error);
    throw error;
  }
}

/**
 * Get modification history
 */
export async function getModificationHistory(): Promise<ModificationContext[]> {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.MODIFICATION_HISTORY);
    return result[STORAGE_KEYS.MODIFICATION_HISTORY] || [];
  } catch (error) {
    console.error('[Mibidzge] Error getting modification history:', error);
    return [];
  }
}

/**
 * Add modification to history
 */
export async function addModification(modification: ModificationContext): Promise<void> {
  try {
    const history = await getModificationHistory();
    history.push(modification);

    // Keep only last 100 modifications
    const trimmedHistory = history.slice(-100);

    await chrome.storage.local.set({
      [STORAGE_KEYS.MODIFICATION_HISTORY]: trimmedHistory,
    });
  } catch (error) {
    console.error('[Mibidzge] Error adding modification:', error);
  }
}

/**
 * Clear modification history
 */
export async function clearModificationHistory(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.MODIFICATION_HISTORY]: [] });
  } catch (error) {
    console.error('[Mibidzge] Error clearing modification history:', error);
  }
}


/**
 * Listen to settings changes
 */
export function onSettingsChange(
  callback: (newSettings: HabitSettings, oldSettings: HabitSettings) => void
): void {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'sync' && changes[STORAGE_KEYS.SETTINGS]) {
      const newSettings = changes[STORAGE_KEYS.SETTINGS].newValue;
      const oldSettings = changes[STORAGE_KEYS.SETTINGS].oldValue;
      callback(newSettings, oldSettings);
    }
  });
}

/**
 * Check if enough time has passed since last modification
 * Returns true if modificationInterval is 0 (always modify) or if enough time has passed
 */
export async function shouldModify(): Promise<boolean> {
  try {
    const settings = await getSettings();

    if (!settings.enabled) {
      return false;
    }

    // If interval is 0, always modify (on every page load)
    if (settings.modificationInterval === 0) {
      return true;
    }

    const now = Date.now();
    const lastModification = settings.lastModificationTime || 0;
    const intervalMs = settings.modificationInterval * 1000; // Convert seconds to ms

    return (now - lastModification) >= intervalMs;
  } catch (error) {
    console.error('[Mibidzge] Error checking modification time:', error);
    return false;
  }
}

/**
 * Update last modification time (only called when using intervals)
 */
export async function updateLastModificationTime(): Promise<void> {
  try {
    await updateSetting('lastModificationTime', Date.now());
  } catch (error) {
    console.error('[Mibidzge] Error updating modification time:', error);
  }
}
