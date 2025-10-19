/**
 * Type definitions for the Mibidzge extension
 */

export type HabitType = 'water' | 'posture' | 'eyes' | 'breaks' | 'custom';

export interface HabitSettings {
  enabled: boolean;
  habitType: HabitType;
  customText?: string;
  modificationInterval: number; // seconds between modification cycles (0 = every page load)
  modificationQuota: number;    // max modifications per page load
  enableTextModification: boolean;
  enableImageModification: boolean;
  openaiApiKey?: string;
  lastModificationTime?: number; // timestamp (only used if modificationInterval > 0)
}

export interface HabitPhrase {
  type: HabitType;
  phrases: string[];
  imagePromptSuffix: string;
}

export interface ModificationContext {
  originalText: string;
  modifiedText: string;
  timestamp: number;
  elementId: string;
}

export interface ImageModificationContext {
  originalSrc: string;
  modifiedSrc?: string;
  elementId: string;
  timestamp: number;
  status: 'pending' | 'loading' | 'complete' | 'error';
  error?: string;
}

export interface ContentScriptMessage {
  type: 'GENERATE_IMAGE' | 'MODIFY_TEXT' | 'GET_SETTINGS' | 'UPDATE_SETTINGS' | 'PING';
  payload?: any;
}

export interface BackgroundMessage {
  type: 'IMAGE_GENERATED' | 'TEXT_MODIFIED' | 'SETTINGS_RESPONSE' | 'ERROR' | 'PONG';
  payload?: any;
  error?: string;
}

export interface TextModificationRequest {
  originalText: string;
  habitSubject: string; // e.g., "drinking water", "sitting straight"
  elementId: string;
}

export interface TextModificationResponse {
  success: boolean;
  modifiedText?: string;
  elementId: string;
  error?: string;
}

export interface ImageGenerationRequest {
  prompt: string;
  elementId: string;
  context?: string; // Webpage context (header + nearby text)
}

export interface ImageGenerationResponse {
  success: boolean;
  imageUrl?: string;
  elementId: string;
  error?: string;
}

// Default settings
export const DEFAULT_SETTINGS: HabitSettings = {
  enabled: true,
  habitType: 'water',
  modificationInterval: 0, // 0 = modify on every page load (otherwise in seconds)
  modificationQuota: 5,    // 5 modifications per page
  enableTextModification: true,
  enableImageModification: false, // Disabled by default due to API costs
  lastModificationTime: 0,
};

// Storage keys
export const STORAGE_KEYS = {
  SETTINGS: 'habit_settings',
  MODIFICATION_HISTORY: 'modification_history',
  IMAGE_CACHE: 'image_cache',
} as const;
