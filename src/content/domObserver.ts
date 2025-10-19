/**
 * DOM Mutation Observer for detecting new content
 */

import type { HabitSettings } from '@/utils/types';
import { modifyText } from './textModifier';
import { modifyImage } from './imageModifier';
import { getGoogleSelectors, isValidTextElement as googleIsValidText, isValidImage as googleIsValidImage } from './selectors/google';
import { getChatGPTSelectors, isValidTextElement as chatgptIsValidText, isValidImage as chatgptIsValidImage } from './selectors/chatgpt';
import { getNewsSelectors, isValidTextElement as newsIsValidText, isValidImage as newsIsValidImage } from './selectors/news';

export class ContentObserver {
  private observer: MutationObserver | null = null;
  private settings: HabitSettings;
  private modificationsCount = 0;
  private textSelectors: string[] = [];
  private imageSelectors: string[] = [];
  private isValidTextFn: (element: Element) => boolean;
  private isValidImageFn: (img: HTMLImageElement) => boolean;

  constructor(settings: HabitSettings) {
    this.settings = settings;

    // Determine selectors based on current site
    const { textSelectors, imageSelectors, isValidTextFn, isValidImageFn } = this.getSiteSelectors();
    this.textSelectors = textSelectors;
    this.imageSelectors = imageSelectors;
    this.isValidTextFn = isValidTextFn;
    this.isValidImageFn = isValidImageFn;
  }

  /**
   * Get selectors based on current website
   */
  private getSiteSelectors(): {
    textSelectors: string[];
    imageSelectors: string[];
    isValidTextFn: (element: Element) => boolean;
    isValidImageFn: (img: HTMLImageElement) => boolean;
  } {
    const hostname = window.location.hostname;

    // Google Workspace sites
    if (hostname.includes('google.com')) {
      const selectors = getGoogleSelectors();
      return {
        ...selectors,
        isValidTextFn: googleIsValidText,
        isValidImageFn: googleIsValidImage,
      };
    }

    // ChatGPT sites
    if (hostname.includes('openai.com') || hostname.includes('chatgpt.com')) {
      const selectors = getChatGPTSelectors();
      return {
        ...selectors,
        isValidTextFn: chatgptIsValidText,
        isValidImageFn: chatgptIsValidImage,
      };
    }

    // News sites
    const selectors = getNewsSelectors();
    return {
      ...selectors,
      isValidTextFn: newsIsValidText,
      isValidImageFn: newsIsValidImage,
    };
  }

  /**
   * Start observing DOM mutations
   */
  public start(): void {
    console.log('[Mibidzge] Starting content observer');

    // Modify existing content first
    this.modifyExistingContent();

    // Set up mutation observer for new content
    this.observer = new MutationObserver((mutations) => {
      this.handleMutations(mutations);
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /**
   * Stop observing
   */
  public stop(): void {
    console.log('[Mibidzge] Stopping content observer');

    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  /**
   * Update settings
   */
  public updateSettings(settings: HabitSettings): void {
    this.settings = settings;

    // Reset modification count if disabled
    if (!settings.enabled) {
      this.stop();
    } else if (!this.observer) {
      this.start();
    }
  }

  /**
   * Handle DOM mutations
   */
  private handleMutations(mutations: MutationRecord[]): void {
    if (!this.settings.enabled) {
      return;
    }

    // Check if we've reached the quota
    if (this.modificationsCount >= this.settings.modificationQuota) {
      return;
    }

    // Process added nodes
    for (const mutation of mutations) {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        this.processAddedNodes(mutation.addedNodes);
      }
    }
  }

  /**
   * Process added nodes
   */
  private processAddedNodes(nodes: NodeList): void {
    nodes.forEach((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
      }

      const element = node as Element;

      // Modify text if enabled
      if (this.settings.enableTextModification) {
        this.findAndModifyText(element);
      }

      // Modify images if enabled
      if (this.settings.enableImageModification) {
        this.findAndModifyImages(element);
      }
    });
  }

  /**
   * Modify existing content on page load
   */
  private async modifyExistingContent(): Promise<void> {
    console.log('[Mibidzge] Modifying existing content');

    if (this.settings.enableTextModification) {
      await this.findAndModifyText(document.body);
    }

    if (this.settings.enableImageModification) {
      this.findAndModifyImages(document.body);
    }
  }

  /**
   * Find and modify text elements
   */
  private async findAndModifyText(root: Element): Promise<void> {
    if (this.modificationsCount >= this.settings.modificationQuota) {
      return;
    }

    // Find elements matching our selectors
    const elements: Element[] = [];
    this.textSelectors.forEach((selector) => {
      try {
        const found = root.querySelectorAll(selector);
        elements.push(...Array.from(found));
      } catch (e) {
        console.warn('[Mibidzge] Invalid selector:', selector);
      }
    });

    // Filter valid elements that are also in viewport
    const validElements = elements
      .filter((el) => this.isValidTextFn(el))
      .filter((el) => this.isInViewport(el));

    console.log(`[Mibidzge] Found ${validElements.length} text elements in viewport`);

    // Randomly select elements to modify based on remaining quota
    const remaining = this.settings.modificationQuota - this.modificationsCount;
    const toModify = this.selectRandomElements(validElements, remaining);

    // Modify selected elements
    for (const element of toModify) {
      const context = await modifyText(element, this.settings);
      if (context) {
        this.modificationsCount++;
        console.log('[Mibidzge] Modified text:', context.elementId);
      }
    }
  }

  /**
   * Find and modify images
   */
  private findAndModifyImages(root: Element): void {
    if (this.modificationsCount >= this.settings.modificationQuota) {
      return;
    }

    // Also try generic img selector as fallback
    const selectorsToUse = this.imageSelectors.length > 0
      ? [...this.imageSelectors, 'img']
      : ['img'];

    console.log('[Mibidzge] Image selectors:', selectorsToUse);

    // Find images matching our selectors
    const imageSet = new Set<HTMLImageElement>(); // Avoid duplicates

    selectorsToUse.forEach((selector) => {
      try {
        const found = root.querySelectorAll(selector);
        found.forEach((el) => {
          if (el instanceof HTMLImageElement) {
            imageSet.add(el);
          }
        });
      } catch (e) {
        console.warn('[Mibidzge] Invalid selector:', selector);
      }
    });

    const allImages = Array.from(imageSet);
    console.log(`[Mibidzge] Total images found on page: ${allImages.length}`);

    // Filter valid images
    const validImages = allImages.filter((img) => {
      const isValid = this.isValidImageFn(img);
      if (!isValid) {
        console.log(`[Mibidzge] Image rejected by validation:`, {
          src: img.src.substring(0, 50),
          width: img.width,
          height: img.height,
          offsetWidth: img.offsetWidth,
          offsetHeight: img.offsetHeight,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight
        });
      }
      return isValid;
    });

    console.log(`[Mibidzge] Valid images after validation: ${validImages.length}`);

    // Filter by viewport
    const inViewport = validImages.filter((img) => {
      const inView = this.isInViewport(img);
      if (!inView) {
        console.log(`[Mibidzge] Image not in viewport:`, img.src.substring(0, 50));
      }
      return inView;
    });

    console.log(`[Mibidzge] Found ${inViewport.length} images in viewport`);

    // Randomly select images to modify based on remaining quota
    const remaining = this.settings.modificationQuota - this.modificationsCount;
    const toModify = this.selectRandomElements(inViewport, remaining);

    // Modify selected images
    toModify.forEach((img) => {
      modifyImage(img, this.settings);
      this.modificationsCount++;
      console.log('[Mibidzge] Modifying image:', img.src);
    });
  }

  /**
   * Randomly select N elements from array
   */
  private selectRandomElements<T>(elements: T[], count: number): T[] {
    if (elements.length <= count) {
      return elements;
    }

    // Shuffle and take first N elements
    const shuffled = [...elements].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Reset modification count (called when interval resets)
   */
  public resetCount(): void {
    this.modificationsCount = 0;
    console.log('[Mibidzge] Reset modification count');
  }

  /**
   * Start a new modification cycle (reset count and re-modify content)
   */
  public async startNewCycle(): Promise<void> {
    console.log('[Mibidzge] Starting new modification cycle');
    this.modificationsCount = 0;
    await this.modifyExistingContent();
  }

  /**
   * Get current modification count
   */
  public getCount(): number {
    return this.modificationsCount;
  }

  /**
   * Check if element is visible in viewport (at least partially)
   */
  private isInViewport(element: Element): boolean {
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const windowWidth = window.innerWidth || document.documentElement.clientWidth;

    // Check if at least partially visible
    return (
      rect.bottom > 0 &&
      rect.top < windowHeight &&
      rect.right > 0 &&
      rect.left < windowWidth &&
      rect.width > 0 &&
      rect.height > 0
    );
  }
}
