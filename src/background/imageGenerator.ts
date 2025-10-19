/**
 * Image generation using OpenAI DALL-E 3 API
 */

import OpenAI from 'openai';
import type { ImageGenerationRequest, ImageGenerationResponse } from '@/utils/types';

/**
 * Generate an image using DALL-E 3 API
 */
export async function generateImage(
  request: ImageGenerationRequest,
  apiKey: string
): Promise<ImageGenerationResponse> {
  try {
    if (!apiKey) {
      return {
        success: false,
        elementId: request.elementId,
        error: 'OpenAI API key not configured',
      };
    }

    const openai = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: false, // This runs in background script, not browser
    });

    console.log('[Mibidzge] Generating image with prompt:', request.prompt);
    if (request.context) {
      console.log('[Mibidzge] Context:', request.context);
    }

    // Use DALL-E 3 for image generation
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: request.prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
    });

    const imageUrl = response.data?.[0]?.url;

    if (!imageUrl) {
      return {
        success: false,
        elementId: request.elementId,
        error: 'No image URL returned from API',
      };
    }

    console.log('[Mibidzge] Image generated successfully');

    return {
      success: true,
      imageUrl,
      elementId: request.elementId,
    };
  } catch (error: any) {
    console.error('[Mibidzge] Error generating image:', error);

    let errorMessage = 'Failed to generate image';
    if (error.response) {
      errorMessage = error.response.data?.error?.message || errorMessage;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return {
      success: false,
      elementId: request.elementId,
      error: errorMessage,
    };
  }
}

/**
 * Build a prompt for image generation based on healthy habit and context
 */
export function buildImagePrompt(habitSubject: string, context?: string): string {
  // Build prompt with habit as main focus, context for details
  let prompt = `Create an image that depicts the healthy habit - ${habitSubject}. This habit must be the main focus.`;

  if (context && context.trim().length > 0) {
    prompt += ` Use this additional context to add details to the image - ${context}`;
  }

  return prompt;
}
