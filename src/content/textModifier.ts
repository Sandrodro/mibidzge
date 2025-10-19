/**
 * Text modification engine using LLM for dynamic insertion
 */

import {
  MODIFIED_TEXT_CLASS,
  DATA_ORIGINAL_TEXT,
  DATA_ELEMENT_ID,
  DATA_MODIFICATION_TIME,
  generateElementId,
  HABIT_SUBJECTS,
  MESSAGE_TYPES,
} from '@/utils/constants';
import type { HabitSettings, ModificationContext, TextModificationRequest, TextModificationResponse } from '@/utils/types';
import { addModification } from '@/utils/storage';

/**
 * Modify text content using LLM
 */
export async function modifyText(
  element: Element,
  settings: HabitSettings
): Promise<ModificationContext | null> {
  if (!element.textContent) {
    return null;
  }

  const originalText = element.textContent.trim();

  // Get habit subject
  let habitSubject: string;
  if (settings.habitType === 'custom' && settings.customText) {
    habitSubject = settings.customText;
  } else {
    habitSubject = HABIT_SUBJECTS[settings.habitType];
  }

  if (!habitSubject) {
    return null;
  }

  // Generate element ID
  const elementId = generateElementId();

  try {
    // Request text modification from background script
    const request: TextModificationRequest = {
      originalText,
      habitSubject,
      elementId,
    };

    const response = await sendMessageToBackground({
      type: MESSAGE_TYPES.MODIFY_TEXT,
      payload: request,
    });

    if (response.type === MESSAGE_TYPES.TEXT_MODIFIED) {
      const result = response.payload as TextModificationResponse;

      if (result.success && result.modifiedText) {
        // Create modification context
        const context: ModificationContext = {
          originalText,
          modifiedText: result.modifiedText,
          timestamp: Date.now(),
          elementId,
        };

        // Apply modification to element
        applyTextModification(element, context);

        // Save to history
        addModification(context);

        return context;
      } else {
        console.error('[Mibidzge] Text modification failed:', result.error);
        return null;
      }
    } else {
      throw new Error(response.error || 'Unknown error');
    }
  } catch (error: any) {
    console.error('[Mibidzge] Error modifying text:', error);
    return null;
  }
}

/**
 * Apply modification to DOM element
 */
function applyTextModification(element: Element, context: ModificationContext): void {
  // Store original text
  element.setAttribute(DATA_ORIGINAL_TEXT, context.originalText);
  element.setAttribute(DATA_ELEMENT_ID, context.elementId);
  element.setAttribute(DATA_MODIFICATION_TIME, context.timestamp.toString());

  // Create modified HTML with styled span
  const modifiedHTML = createModifiedHTML(context.originalText, context.modifiedText);

  // Update element content
  element.innerHTML = modifiedHTML;
}

/**
 * Create HTML with modified text highlighted
 */
function createModifiedHTML(originalText: string, modifiedText: string): string {
  // Find the differences between original and modified text
  const addedParts = findAddedText(originalText, modifiedText);

  if (addedParts.length === 0) {
    return modifiedText;
  }

  // Wrap added parts in spans with styling
  let result = modifiedText;

  addedParts.forEach((part) => {
    const span = `<span class="${MODIFIED_TEXT_CLASS}" title="Original: ${escapeHtml(originalText)}">${escapeHtml(part)}</span>`;
    result = result.replace(part, span);
  });

  return result;
}

/**
 * Find text that was added (simple diff)
 */
function findAddedText(original: string, modified: string): string[] {
  const originalWords = original.split(' ');
  const modifiedWords = modified.split(' ');

  const added: string[] = [];
  let i = 0;
  let j = 0;

  while (j < modifiedWords.length) {
    if (i < originalWords.length && modifiedWords[j] === originalWords[i]) {
      i++;
      j++;
    } else {
      // Found added text
      const addedPhrase: string[] = [];
      while (j < modifiedWords.length && (i >= originalWords.length || modifiedWords[j] !== originalWords[i])) {
        addedPhrase.push(modifiedWords[j]);
        j++;
      }
      if (addedPhrase.length > 0) {
        added.push(addedPhrase.join(' '));
      }
    }
  }

  return added;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Restore original text
 */
export function restoreOriginalText(element: Element): void {
  const originalText = element.getAttribute(DATA_ORIGINAL_TEXT);

  if (originalText) {
    element.textContent = originalText;
    element.removeAttribute(DATA_ORIGINAL_TEXT);
    element.removeAttribute(DATA_ELEMENT_ID);
    element.removeAttribute(DATA_MODIFICATION_TIME);
  }
}

/**
 * Check if element has been modified
 */
export function isModified(element: Element): boolean {
  return element.hasAttribute(DATA_ORIGINAL_TEXT);
}

/**
 * Send message to background script
 */
function sendMessageToBackground(message: any): Promise<any> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}
