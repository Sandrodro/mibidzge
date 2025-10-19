/**
 * News website selectors (Radiotavisupleba.ge and generic news sites)
 */

export interface SiteSelectors {
  textSelectors: string[];
  imageSelectors: string[];
}

/**
 * Get news site selectors based on domain
 */
export function getNewsSelectors(): SiteSelectors {
  const hostname = window.location.hostname;

  if (hostname.includes('radiotavisupleba.ge')) {
    return getRadioTavisuplebaSelectors();
  }

  // Generic news site selectors
  return getGenericNewsSelectors();
}

/**
 * Radio Tavisupleba specific selectors
 */
function getRadioTavisuplebaSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Article headlines
      'h1',
      'h2.title',
      '.article__title',
      // Article paragraphs
      '.article__text p',
      '.wsw p',
      // Author names
      '.author__name',
      '.article__author',
      // Article summaries
      '.article__lead',
      // List items in articles
      '.article__text li',
    ],
    imageSelectors: [
      // Article images
      '.article__cover img',
      '.article__image img',
      '.media-block__image img',
      // Featured images
      '.featured__image img',
      // Gallery images
      '.gallery__image img',
    ],
  };
}

/**
 * Generic news site selectors
 */
function getGenericNewsSelectors(): SiteSelectors {
  return {
    textSelectors: [
      // Common headline tags
      'h1',
      'h2',
      'h3',
      // Article paragraphs
      'article p',
      '.article p',
      '.story p',
      '.post-content p',
      // Author elements
      '.author',
      '.byline',
      '[rel="author"]',
      // Lead/summary text
      '.lead',
      '.summary',
      '.excerpt',
    ],
    imageSelectors: [
      // Article images
      'article img',
      '.article img',
      '.story img',
      // Featured images
      '.featured-image img',
      '.hero-image img',
      // News thumbnails
      '.thumbnail img',
      '.news-image img',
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
  if (text.trim().length < 20) {
    return false;
  }

  // Skip if element contains other block elements
  const blockElements = element.querySelectorAll('div, p, h1, h2, h3, h4, h5, h6');
  if (blockElements.length > 0) {
    return false;
  }

  // Skip if element is not visible
  if (element instanceof HTMLElement) {
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
  }

  // Skip navigation, footer, and sidebar elements
  const skipContainers = element.closest('nav, footer, aside, .sidebar, .menu');
  if (skipContainers) {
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

  // Skip if image is too small (likely an icon or logo)
  if (width < 100 || height < 100) {
    return false;
  }

  // Skip if not visible
  const style = window.getComputedStyle(img);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return false;
  }

  // Skip logos and icons
  if (img.alt?.toLowerCase().includes('logo') ||
      img.className?.toLowerCase().includes('logo') ||
      img.className?.toLowerCase().includes('icon')) {
    return false;
  }

  // Skip ads
  if (img.closest('.ad, .advertisement, [id*="ad-"]')) {
    return false;
  }

  return true;
}

/**
 * Extract person/subject name from article context
 * This helps create better image generation prompts
 */
export function extractSubjectFromContext(element: Element): string | null {
  // Try to find the article title
  const article = element.closest('article');
  if (article) {
    const title = article.querySelector('h1, h2, .title');
    if (title?.textContent) {
      // Simple extraction - look for capitalized words that might be names
      const words = title.textContent.split(' ');
      const capitalizedWords = words.filter(w => /^[A-ZА-Я]/.test(w) && w.length > 2);

      if (capitalizedWords.length > 0) {
        return capitalizedWords.slice(0, 3).join(' '); // Take first 3 capitalized words
      }
    }
  }

  return null;
}
