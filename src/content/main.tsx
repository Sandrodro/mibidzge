/**
 * Main content script for Mibidzge extension
 * Initializes the content modification system
 */

import { getSettings, shouldModify, updateLastModificationTime, onSettingsChange } from '@/utils/storage';
import { ContentObserver } from './domObserver';
import type { HabitSettings } from '@/utils/types';
import './content.css';

console.log('[Mibidzge] Content script loaded');

let observer: ContentObserver | null = null;
let intervalTimer: number | null = null;

/**
 * Initialize the extension
 */
async function initialize(): Promise<void> {
  try {
    // Get current settings
    const settings = await getSettings();

    console.log('[Mibidzge] Settings loaded:', settings);

    if (!settings.enabled) {
      console.log('[Mibidzge] Extension is disabled');
      return;
    }

    // Check if we should modify content now
    const should = await shouldModify();

    if (should) {
      // Start observing and modifying content
      startObserver(settings);

      // Update last modification time (only if using intervals)
      if (settings.modificationInterval > 0) {
        await updateLastModificationTime();
      }
    } else {
      console.log('[Mibidzge] Not time to modify yet, waiting for interval');
    }

    // Set up interval timer if using intervals (modificationInterval > 0)
    if (settings.modificationInterval > 0) {
      startIntervalTimer(settings);
    }
  } catch (error) {
    console.error('[Mibidzge] Error initializing:', error);
  }
}

/**
 * Start the content observer
 */
function startObserver(settings: HabitSettings): void {
  if (observer) {
    observer.stop();
  }

  observer = new ContentObserver(settings);
  observer.start();
}

/**
 * Stop the content observer
 */
function stopObserver(): void {
  if (observer) {
    observer.stop();
    observer = null;
  }
}

/**
 * Start interval timer for next modification cycle (only used when modificationInterval > 0)
 */
function startIntervalTimer(settings: HabitSettings): void {
  if (intervalTimer) {
    clearInterval(intervalTimer);
  }

  const intervalMs = settings.modificationInterval * 1000; // Convert seconds to ms

  intervalTimer = window.setInterval(async () => {
    const should = await shouldModify();

    if (should && settings.enabled) {
      console.log('[Mibidzge] Interval triggered, starting new modification cycle');

      // Start new modification cycle
      if (observer) {
        await observer.startNewCycle();
      } else {
        startObserver(settings);
      }

      // Update last modification time
      await updateLastModificationTime();
    }
  }, intervalMs);

  console.log(`[Mibidzge] Interval timer set for ${settings.modificationInterval} seconds`);
}

/**
 * Listen for settings changes
 */
onSettingsChange((newSettings, oldSettings) => {
  console.log('[Mibidzge] Settings changed:', newSettings);

  // Handle enable/disable
  if (newSettings.enabled !== oldSettings.enabled) {
    if (newSettings.enabled) {
      initialize();
    } else {
      stopObserver();
      if (intervalTimer) {
        clearInterval(intervalTimer);
        intervalTimer = null;
      }
    }
    return;
  }

  // Update observer settings
  if (observer) {
    observer.updateSettings(newSettings);
  }

  // Restart interval if interval changed
  if (newSettings.modificationInterval !== oldSettings.modificationInterval) {
    if (intervalTimer) {
      clearInterval(intervalTimer);
      intervalTimer = null;
    }

    // Start new interval timer if interval > 0, otherwise stop the timer
    if (newSettings.modificationInterval > 0) {
      startIntervalTimer(newSettings);
    }
  }
});

/**
 * Clean up on page unload
 */
window.addEventListener('beforeunload', () => {
  stopObserver();
  if (intervalTimer) {
    clearInterval(intervalTimer);
  }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
