/**
 * Google Workspace selectors for Gmail, Docs, and Chat
 */

export interface SiteSelectors {
  textSelectors: string[];
  imageSelectors: string[];
}

/**
 * Get selectors based on current Google domain
 */
export function getGoogleSelectors(): SiteSelectors {
  const hostname = window.location.hostname;

  if (hostname.includes('mail.google.com')) {
    return getGmailSelectors();
  } else if (hostname.includes('docs.google.com')) {
    return getGoogleDocsSelectors();
  } else if (hostname.includes('chat.google.com')) {
    return getGoogleChatSelectors();
  }

  return { textSelectors: [], imageSelectors: [] };
}

/**
 * Gmail-specific selectors
 */
function getGmailSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Email subject in conversation view
      'h2.hP',
      // Email subject in list view
      '.bog span',
      // Email body text
      '.a3s.aiL div',
      '.a3s.aiL p',
      // Email sender name
      '.gD',
      '.yW span',
    ],
    imageSelectors: [
      // Profile pictures
      '.ajn img',
      '.aSK img',
    ],
  };
}

/**
 * Google Docs-specific selectors
 */
function getGoogleDocsSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Document paragraphs
      '.kix-paragraphrenderer',
      // Document headings
      '.kix-paragraphrenderer[role="heading"]',
    ],
    imageSelectors: [
      // Images in document
      '.kix-canvas-tile-content img',
    ],
  };
}

/**
 * Google Chat-specific selectors
 */
function getGoogleChatSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Chat message text
      '.nF6pT',
      // Message previews
      '.V6i6Oc',
      // User names in messages
      '.yiH0M',
    ],
    imageSelectors: [
      // Profile images
      '.VfPpkd-kBDsod img',
      '.Pj71Yd img',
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
  if (text.trim().length < 10) {
    return false;
  }

  // Skip if element contains other elements (we want leaf nodes)
  if (element.children.length > 0) {
    return false;
  }

  // Skip if element is not visible
  if (element instanceof HTMLElement) {
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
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
