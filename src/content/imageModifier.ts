/**
 * Image modification engine for generating modified images with AI
 */

import {
  MODIFIED_IMAGE_CLASS,
  IMAGE_LOADING_CLASS,
  DATA_ORIGINAL_SRC,
  DATA_ORIGINAL_TEXT,
  DATA_ELEMENT_ID,
  DATA_MODIFICATION_TIME,
  generateElementId,
  HABIT_SUBJECTS,
  MESSAGE_TYPES,
} from '@/utils/constants';
import type { HabitSettings, ImageGenerationRequest, ImageGenerationResponse } from '@/utils/types';
import { buildImagePrompt } from '@/background/imageGenerator';

/**
 * Get original text from element, falling back to textContent if not modified
 */
function getOriginalText(element: Element): string {
  const originalText = element.getAttribute(DATA_ORIGINAL_TEXT);
  return originalText || element.textContent || '';
}

/**
 * Extract the main header/title from the webpage
 */
function extractPageHeader(): string {
  // Try to get page header in order of priority
  const h1 = document.querySelector('h1');
  if (h1) {
    const text = getOriginalText(h1).trim();
    if (text) return text.slice(0, 200);
  }

  const title = document.querySelector('title');
  if (title) {
    const text = getOriginalText(title).trim();
    if (text) return text.slice(0, 200);
  }

  const headerH1 = document.querySelector('header h1');
  if (headerH1) {
    const text = getOriginalText(headerH1).trim();
    if (text) return text.slice(0, 200);
  }

  return '';
}

/**
 * Extract text content near an image element
 */
function extractNearbyText(img: HTMLImageElement): string {
  const textParts: string[] = [];

  // Check parent elements (up to 3 levels)
  let currentElement: HTMLElement | null = img.parentElement;
  let level = 0;

  while (currentElement && level < 3) {
    // Get direct text content (not including nested elements' text)
    const text = Array.from(currentElement.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent?.trim())
      .filter(text => text && text.length > 0)
      .join(' ');

    if (text) {
      textParts.push(text);
    }

    // Also check for text in sibling elements (use original text if modified)
    if (level === 0) {
      const siblings = Array.from(currentElement.parentElement?.children || []);
      siblings.forEach(sibling => {
        if (sibling !== currentElement) {
          // Use original text if element was modified by extension
          const siblingText = getOriginalText(sibling).trim();
          if (siblingText.length > 0 && siblingText.length < 500) {
            textParts.push(siblingText);
          }
        }
      });
    }

    currentElement = currentElement.parentElement;
    level++;
  }

  // Combine and limit length
  const combined = textParts.join(' ').slice(0, 200);
  return combined;
}

/**
 * Build context string combining page header and nearby text
 */
function buildImageContext(img: HTMLImageElement): string {
  const header = extractPageHeader();
  const nearby = extractNearbyText(img);

  const parts: string[] = [];

  if (header) {
    parts.push(`Page: ${header}`);
  }

  if (nearby) {
    parts.push(`Context: ${nearby}`);
  }

  // Limit total context to 300 characters
  return parts.join('. ').slice(0, 300);
}

/**
 * Modify an image by generating a new version with AI
 */
export async function modifyImage(
  img: HTMLImageElement,
  settings: HabitSettings
): Promise<void> {
  // Store original src
  const originalSrc = img.src;
  const elementId = generateElementId();

  img.setAttribute(DATA_ORIGINAL_SRC, originalSrc);
  img.setAttribute(DATA_ELEMENT_ID, elementId);
  img.setAttribute(DATA_MODIFICATION_TIME, Date.now().toString());

  // Add loading state
  addLoadingState(img);

  try {
    // Get habit subject
    let habitSubject: string;
    if (settings.habitType === 'custom' && settings.customText) {
      habitSubject = settings.customText;
    } else {
      habitSubject = HABIT_SUBJECTS[settings.habitType];
    }

    // Extract webpage context
    const context = buildImageContext(img);

    // Build generation prompt with context
    const prompt = buildImagePrompt(habitSubject, context);

    console.log('PROMPT: ', prompt)

    // Request image generation from background script
    const request: ImageGenerationRequest = {
      prompt,
      elementId,
      context,
    };

    const response = await sendMessageToBackground({
      type: MESSAGE_TYPES.GENERATE_IMAGE,
      payload: request,
    });

    if (response.type === MESSAGE_TYPES.IMAGE_GENERATED) {
      const result = response.payload as ImageGenerationResponse;

      if (result.success && result.imageUrl) {
        // Replace image
        replaceImage(img, result.imageUrl);
      } else {
        // Error occurred
        console.error('[Mibidzge] Image generation failed:', result.error);
        removeLoadingState(img);
        showError(img, result.error || 'Failed to generate image');
      }
    } else {
      throw new Error(response.error || 'Unknown error');
    }
  } catch (error: any) {
    console.error('[Mibidzge] Error modifying image:', error);
    removeLoadingState(img);
    showError(img, error.message);
  }
}

/**
 * Add loading state to image
 */
function addLoadingState(img: HTMLImageElement): void {
  // Add loading class
  img.classList.add(IMAGE_LOADING_CLASS);

  // Create loading overlay
  const overlay = document.createElement('div');
  overlay.className = 'mibidzge-loading-overlay';
  overlay.innerHTML = `
    <div class="mibidzge-spinner"></div>
    <div class="mibidzge-loading-text">Generating...</div>
  `;

  // Wrap image if not already wrapped
  if (!img.parentElement?.classList.contains('mibidzge-image-wrapper')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'mibidzge-image-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-block';

    img.parentNode?.insertBefore(wrapper, img);
    wrapper.appendChild(img);
    wrapper.appendChild(overlay);
  }
}

/**
 * Remove loading state from image
 */
function removeLoadingState(img: HTMLImageElement): void {
  img.classList.remove(IMAGE_LOADING_CLASS);

  // Remove overlay
  const wrapper = img.parentElement;
  if (wrapper?.classList.contains('mibidzge-image-wrapper')) {
    const overlay = wrapper.querySelector('.mibidzge-loading-overlay');
    overlay?.remove();
  }
}

/**
 * Replace image with generated version
 */
function replaceImage(img: HTMLImageElement, newSrc: string): void {
  removeLoadingState(img);

  // Set new src
  img.src = newSrc;

  // Add modified class
  img.classList.add(MODIFIED_IMAGE_CLASS);

  // Add visual indicator
  addModificationIndicator(img);

  console.log('[Mibidzge] Image replaced successfully');
}

/**
 * Add visual indicator that image was modified
 */
function addModificationIndicator(img: HTMLImageElement): void {
  const wrapper = img.parentElement;
  if (!wrapper?.classList.contains('mibidzge-image-wrapper')) {
    return;
  }

  const indicator = document.createElement('div');
  indicator.className = 'mibidzge-indicator';
  indicator.title = 'This image has been modified to remind you of your healthy habit';
  indicator.innerHTML = '💧'; // Water drop emoji - can be customized based on habit

  wrapper.appendChild(indicator);
}

/**
 * Show error message on image
 */
function showError(img: HTMLImageElement, message: string): void {
  const wrapper = img.parentElement;
  if (!wrapper?.classList.contains('mibidzge-image-wrapper')) {
    return;
  }

  const errorDiv = document.createElement('div');
  errorDiv.className = 'mibidzge-error';
  errorDiv.textContent = `Failed: ${message}`;

  wrapper.appendChild(errorDiv);

  // Remove error after 5 seconds
  setTimeout(() => {
    errorDiv.remove();
  }, 5000);
}

/**
 * Restore original image
 */
export function restoreOriginalImage(img: HTMLImageElement): void {
  const originalSrc = img.getAttribute(DATA_ORIGINAL_SRC);

  if (originalSrc) {
    img.src = originalSrc;
    img.classList.remove(MODIFIED_IMAGE_CLASS, IMAGE_LOADING_CLASS);
    img.removeAttribute(DATA_ORIGINAL_SRC);
    img.removeAttribute(DATA_ELEMENT_ID);
    img.removeAttribute(DATA_MODIFICATION_TIME);

    // Remove wrapper and indicators
    const wrapper = img.parentElement;
    if (wrapper?.classList.contains('mibidzge-image-wrapper')) {
      const parent = wrapper.parentElement;
      if (parent) {
        parent.insertBefore(img, wrapper);
        wrapper.remove();
      }
    }
  }
}

/**
 * Check if image has been modified
 */
export function isModified(img: HTMLImageElement): boolean {
  return img.hasAttribute(DATA_ORIGINAL_SRC);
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
