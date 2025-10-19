/**
 * Background service worker for Mibidzge extension
 * Handles API calls and message passing between components
 */

import { getSettings } from '@/utils/storage';
import { MESSAGE_TYPES } from '@/utils/constants';
import { generateImage } from './imageGenerator';
import { modifyTextWithLLM } from './textModifier';
import type { ContentScriptMessage, BackgroundMessage, ImageGenerationRequest, TextModificationRequest } from '@/utils/types';

console.log('[Mibidzge] Background service worker loaded');

/**
 * Handle messages from content scripts
 */
chrome.runtime.onMessage.addListener(
  (
    message: ContentScriptMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: BackgroundMessage) => void
  ) => {
    console.log('[Mibidzge] Received message:', message.type);

    // Handle async operations
    (async () => {
      try {
        switch (message.type) {
          case MESSAGE_TYPES.GET_SETTINGS: {
            const settings = await getSettings();
            sendResponse({
              type: MESSAGE_TYPES.SETTINGS_RESPONSE,
              payload: settings,
            });
            break;
          }

          case MESSAGE_TYPES.MODIFY_TEXT: {
            const request = message.payload as TextModificationRequest;
            await handleTextModification(request, sendResponse);
            break;
          }

          case MESSAGE_TYPES.GENERATE_IMAGE: {
            const request = message.payload as ImageGenerationRequest;
            await handleImageGeneration(request, sendResponse);
            break;
          }

          case MESSAGE_TYPES.PING: {
            sendResponse({ type: MESSAGE_TYPES.PONG });
            break;
          }

          default:
            sendResponse({
              type: MESSAGE_TYPES.ERROR,
              error: `Unknown message type: ${message.type}`,
            });
        }
      } catch (error: any) {
        console.error('[Mibidzge] Error handling message:', error);
        sendResponse({
          type: MESSAGE_TYPES.ERROR,
          error: error.message || 'Unknown error',
        });
      }
    })();

    // Return true to indicate async response
    return true;
  }
);

/**
 * Handle text modification request
 */
async function handleTextModification(
  request: TextModificationRequest,
  sendResponse: (response: BackgroundMessage) => void
): Promise<void> {
  try {
    // Get settings for API key
    const settings = await getSettings();

    if (!settings.openaiApiKey) {
      sendResponse({
        type: MESSAGE_TYPES.ERROR,
        error: 'OpenAI API key not configured. Please add your API key in the extension settings.',
      });
      return;
    }

    // Modify text using LLM
    const result = await modifyTextWithLLM(request, settings.openaiApiKey);

    sendResponse({
      type: MESSAGE_TYPES.TEXT_MODIFIED,
      payload: result,
    });
  } catch (error: any) {
    console.error('[Mibidzge] Error in text modification:', error);
    sendResponse({
      type: MESSAGE_TYPES.ERROR,
      error: error.message || 'Failed to modify text',
    });
  }
}

/**
 * Handle image generation request
 */
async function handleImageGeneration(
  request: ImageGenerationRequest,
  sendResponse: (response: BackgroundMessage) => void
): Promise<void> {
  try {
    // Get settings for API key
    const settings = await getSettings();

    if (!settings.openaiApiKey) {
      sendResponse({
        type: MESSAGE_TYPES.ERROR,
        error: 'OpenAI API key not configured. Please add your API key in the extension settings.',
      });
      return;
    }

    // Generate image
    const result = await generateImage(request, settings.openaiApiKey);

    sendResponse({
      type: MESSAGE_TYPES.IMAGE_GENERATED,
      payload: result,
    });
  } catch (error: any) {
    console.error('[Mibidzge] Error in image generation:', error);
    sendResponse({
      type: MESSAGE_TYPES.ERROR,
      error: error.message || 'Failed to generate image',
    });
  }
}

/**
 * Handle extension installation
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Mibidzge] Extension installed/updated:', details.reason);

  if (details.reason === 'install') {
    // Open settings page on first install
    chrome.tabs.create({
      url: chrome.runtime.getURL('src/sidepanel/index.html'),
    });
  }
});

/**
 * Handle extension icon click - open side panel
 */
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    // Open side panel
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

export {};
