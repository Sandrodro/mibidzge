/**
 * Constants for habit phrases and configuration
 */

import type { HabitPhrase, HabitType } from './types';

// Habit subjects for LLM prompts
export const HABIT_SUBJECTS: Record<HabitType, string> = {
  water: 'drinking water',
  posture: 'sitting straight with good posture',
  eyes: 'looking into the distance to rest eyes',
  breaks: 'taking breaks and standing up',
  custom: '', // Will be populated from user settings
};

// Image generation prompts
export const HABIT_IMAGE_PROMPTS: Record<HabitType, string> = {
  water: 'holding a water bottle',
  posture: 'sitting with perfect posture',
  eyes: 'looking into the distance, resting eyes',
  breaks: 'taking a break, standing up',
  custom: '',
};

// Keep HABIT_PHRASES for backwards compatibility (can be removed if not needed)
export const HABIT_PHRASES: Record<HabitType, HabitPhrase> = {
  water: {
    type: 'water',
    phrases: [],
    imagePromptSuffix: 'holding a water bottle',
  },
  posture: {
    type: 'posture',
    phrases: [],
    imagePromptSuffix: 'sitting with perfect posture',
  },
  eyes: {
    type: 'eyes',
    phrases: [],
    imagePromptSuffix: 'looking into the distance, resting eyes',
  },
  breaks: {
    type: 'breaks',
    phrases: [],
    imagePromptSuffix: 'taking a break, standing up',
  },
  custom: {
    type: 'custom',
    phrases: [],
    imagePromptSuffix: '',
  },
};

// Class name for modified text
export const MODIFIED_TEXT_CLASS = 'mibidzge-modified';
export const MODIFIED_IMAGE_CLASS = 'mibidzge-modified-image';
export const IMAGE_LOADING_CLASS = 'mibidzge-image-loading';

// Data attributes for storing original content
export const DATA_ORIGINAL_TEXT = 'data-mibidzge-original';
export const DATA_ORIGINAL_SRC = 'data-mibidzge-original-src';
export const DATA_ELEMENT_ID = 'data-mibidzge-id';
export const DATA_MODIFICATION_TIME = 'data-mibidzge-time';

// Modification interval constants in seconds (0 = every page load)
export const MIN_MODIFICATION_INTERVAL = 0; // 0 = every page load
export const MAX_MODIFICATION_INTERVAL = 300; // 300 seconds (5 minutes) maximum

// Modification quota constants
export const MIN_QUOTA = 1;
export const MAX_QUOTA = 20;

// Image editing settings (using DALL-E 2 for image editing)
export const IMAGE_SIZE = '1024x1024'; // DALL-E 2 supports: 256x256, 512x512, 1024x1024

// Selectors for modification targets
export const TEXT_SELECTORS = {
  // Generic selectors for text content
  headlines: 'h1, h2, h3, h4, h5, h6',
  paragraphs: 'p',
  listItems: 'li',
  spans: 'span',
  divs: 'div',
};

export const IMAGE_SELECTORS = {
  general: 'img',
  avatars: 'img[class*="avatar"], img[class*="profile"]',
  news: 'img[class*="article"], img[class*="news"], img[class*="thumbnail"]',
};

// Site-specific configuration
export const SITE_CONFIGS = {
  GOOGLE_MAIL: {
    domain: 'mail.google.com',
    textSelectors: [
      '.ao T', // Email subject
      '.a3s', // Email body
      '.gD', // Email sender name
    ],
    imageSelectors: [
      '.ajn', // Profile images
    ],
  },
  GOOGLE_DOCS: {
    domain: 'docs.google.com',
    textSelectors: [
      '.kix-paragraphrenderer', // Document paragraphs
    ],
    imageSelectors: [],
  },
  GOOGLE_CHAT: {
    domain: 'chat.google.com',
    textSelectors: [
      '.nF6pT', // Chat message text
    ],
    imageSelectors: [
      '.VfPpkd-kBDsod', // Profile images
    ],
  },
  CHATGPT: {
    domain: 'chat.openai.com',
    textSelectors: [
      '[data-message-author-role]', // Message content
      '.markdown', // Markdown content
    ],
    imageSelectors: [],
  },
  CHATGPT_NEW: {
    domain: 'chatgpt.com',
    textSelectors: [
      '[data-message-author-role]', // Message content
      '.markdown', // Markdown content
    ],
    imageSelectors: [],
  },
  NEWS: {
    domain: 'radiotavisupleba.ge',
    textSelectors: [
      'h1', 'h2', 'h3', // Headlines
      '.article-content p', // Article paragraphs
      '.author', // Author names
    ],
    imageSelectors: [
      '.article-image img', // Article images
      '.featured-image img', // Featured images
    ],
  },
};

// Message types for communication between content script and background
export const MESSAGE_TYPES = {
  GENERATE_IMAGE: 'GENERATE_IMAGE',
  MODIFY_TEXT: 'MODIFY_TEXT',
  GET_SETTINGS: 'GET_SETTINGS',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  IMAGE_GENERATED: 'IMAGE_GENERATED',
  TEXT_MODIFIED: 'TEXT_MODIFIED',
  SETTINGS_RESPONSE: 'SETTINGS_RESPONSE',
  ERROR: 'ERROR',
  PING: 'PING',
  PONG: 'PONG',
} as const;

// Element ID generator
let elementIdCounter = 0;
export const generateElementId = (): string => {
  return `mibidzge-${Date.now()}-${elementIdCounter++}`;
};

// Random phrase selector
export const getRandomPhrase = (phrases: string[]): string => {
  if (phrases.length === 0) return '';
  return phrases[Math.floor(Math.random() * phrases.length)];
};
