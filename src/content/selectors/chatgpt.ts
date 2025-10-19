/**
 * ChatGPT selectors for chat.openai.com and chatgpt.com
 */

export interface SiteSelectors {
  textSelectors: string[];
  imageSelectors: string[];
}

/**
 * Get ChatGPT selectors
 */
export function getChatGPTSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Message content (both user and assistant)
      '[data-message-author-role="user"] .whitespace-pre-wrap',
      '[data-message-author-role="assistant"] .whitespace-pre-wrap',
      // Message text in markdown
      '.markdown p',
      '.markdown li',
      // Chat titles in sidebar
      '.group\\/button span',
    ],
    imageSelectors: [
      // Profile images (if any)
      '.rounded-full img',
    ],
  };
}

/**
 * Check if element is suitable for text modification
 */
export function isValidTextElement(element: Element): boolean {
  // Skip if already modified
  if (element.hasAttribute('data-mibidzge-original')) {
    return false;
  }

  // Skip if element is too short
  const text = element.textContent || '';
  if (text.trim().length < 15) {
    return false;
  }

  // Skip if element contains code blocks
  if (element.closest('pre, code')) {
    return false;
  }

  // Skip if element is not visible
  if (element instanceof HTMLElement) {
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
  }

  // Skip if it's a system message
  if (element.textContent?.includes('ChatGPT') && element.textContent?.includes('OpenAI')) {
    return false;
  }

  return true;
}

/**
 * Check if image is suitable for modification
 */
export function isValidImage(img: HTMLImageElement): boolean {
  // Skip if already modified
  if (img.hasAttribute('data-mibidzge-original-src')) {
    return false;
  }

  // Skip if no src
  if (!img.src) {
    return false;
  }

  // Check image size using offsetWidth/offsetHeight (rendered size) or naturalWidth/naturalHeight (actual size)
  const width = img.offsetWidth || img.naturalWidth || img.width;
  const height = img.offsetHeight || img.naturalHeight || img.height;

  // Skip if image is too small (likely an icon)
  if (width < 50 || height < 50) {
    return false;
  }

  // Skip if not visible
  const style = window.getComputedStyle(img);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return false;
  }

  return true;
}
