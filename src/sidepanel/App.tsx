/**
 * Settings UI for Mibidzge extension
 */

import { useState, useEffect } from 'react';
import { getSettings, saveSettings } from '@/utils/storage';
import type { HabitSettings, HabitType } from '@/utils/types';
import { MIN_MODIFICATION_INTERVAL, MAX_MODIFICATION_INTERVAL, MIN_QUOTA, MAX_QUOTA } from '@/utils/constants';

export default function App() {
  const [settings, setSettings] = useState<HabitSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const loadedSettings = await getSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  async function handleSave() {
    if (!settings) return;

    setIsSaving(true);
    setSaveMessage('');

    try {
      await saveSettings(settings);
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  function updateSetting<K extends keyof HabitSettings>(
    key: K,
    value: HabitSettings[K]
  ) {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-start justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Mibidzge</h1>
              <p className="text-gray-600">Healthy Habit Nudge Extension</p>
            </div>

            {/* Master Enable/Disable Toggle Button */}
            <button
              onClick={async () => {
                const newEnabled = !settings.enabled;
                updateSetting('enabled', newEnabled);
                // Auto-save when toggling
                try {
                  await saveSettings({ ...settings, enabled: newEnabled });
                  console.log('[Mibidzge] Extension', newEnabled ? 'enabled' : 'disabled');
                } catch (error) {
                  console.error('[Mibidzge] Failed to save enabled state:', error);
                }
              }}
              className={`px-6 py-3 rounded-lg font-semibold text-white transition-all duration-200 ${
                settings.enabled
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-500 hover:bg-gray-600'
              }`}
            >
              {settings.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        {/* Main Settings Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
          {/* Habit Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Healthy Habit
            </label>
            <select
              value={settings.habitType}
              onChange={(e) => updateSetting('habitType', e.target.value as HabitType)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="water">💧 Drink Water</option>
              <option value="posture">🪑 Sit Straight</option>
              <option value="eyes">👀 Rest Eyes</option>
              <option value="breaks">🚶 Take Breaks</option>
              <option value="custom">✏️ Custom Habit</option>
            </select>
          </div>

          {/* Custom Habit Text */}
          {settings.habitType === 'custom' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Habit Description
              </label>
              <input
                type="text"
                value={settings.customText || ''}
                onChange={(e) => updateSetting('customText', e.target.value)}
                placeholder="e.g., stretching regularly"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-sm text-gray-500">
                Describe your habit (e.g., "stretching regularly", "deep breathing")
              </p>
            </div>
          )}

          {/* OpenAI API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key
            </label>
            <input
              type="password"
              value={settings.openaiApiKey || ''}
              onChange={(e) => updateSetting('openaiApiKey', e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
            <p className="mt-1 text-sm text-gray-500">
              Get your API key from{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                OpenAI Platform
              </a>
            </p>
          </div>

          {/* Feature Toggles */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Text Modification</h4>
                <p className="text-sm text-gray-600">Modify text content on web pages</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableTextModification}
                onChange={(e) => updateSetting('enableTextModification', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Image Generation</h4>
                <p className="text-sm text-gray-600">Generate modified images (uses DALL-E)</p>
                <p className="text-xs text-orange-600 mt-1">⚠️ Costs API credits</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableImageModification}
                onChange={(e) => updateSetting('enableImageModification', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Modification Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Modification Interval: {settings.modificationInterval === 0 ? 'Every page load' : `${settings.modificationInterval} seconds`}
            </label>
            <input
              type="range"
              min={MIN_MODIFICATION_INTERVAL}
              max={MAX_MODIFICATION_INTERVAL}
              step={10}
              value={settings.modificationInterval}
              onChange={(e) => updateSetting('modificationInterval', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Every page load</span>
              <span>{MAX_MODIFICATION_INTERVAL}s</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {settings.modificationInterval === 0
                ? 'Modifications happen every time you load a page'
                : `Modifications happen every ${settings.modificationInterval} seconds`}
            </p>
          </div>

          {/* Modification Quota */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Modifications per Page: {settings.modificationQuota}
            </label>
            <input
              type="range"
              min={MIN_QUOTA}
              max={MAX_QUOTA}
              value={settings.modificationQuota}
              onChange={(e) => updateSetting('modificationQuota', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{MIN_QUOTA}</span>
              <span>{MAX_QUOTA}</span>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            {isSaving ? (
              <>
                <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </button>

          {/* Save Message */}
          {saveMessage && (
            <div
              className={`p-4 rounded-lg text-center ${
                saveMessage.includes('success')
                  ? 'bg-green-50 text-green-800'
                  : 'bg-red-50 text-red-800'
              }`}
            >
              {saveMessage}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Built with ❤️ for healthier browsing habits</p>
        </div>
      </div>
    </div>
  );
}
