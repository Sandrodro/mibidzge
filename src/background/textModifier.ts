/**
 * LLM-based text modification using OpenAI
 */

import OpenAI from 'openai';
import type { TextModificationRequest, TextModificationResponse } from '@/utils/types';

/**
 * Modify text using OpenAI LLM to dynamically insert habit subject
 */
export async function modifyTextWithLLM(
  request: TextModificationRequest,
  apiKey: string
): Promise<TextModificationResponse> {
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

    console.log('[Mibidzge] Modifying text with LLM:', request.originalText.substring(0, 50) + '...');

    const prompt = buildTextModificationPrompt(request.originalText, request.habitSubject);

    const response = await openai.chat.completions.create({
      model: 'chatgpt-4o-latest',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that subtly modifies text to include health reminders while preserving the original meaning and information. Your modifications should be natural and seamless.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
        temperature: 0.4
    });

    console.log(response)

    let modifiedText = response.choices[0]?.message?.content?.trim();

    if (!modifiedText) {
      return {
        success: false,
        elementId: request.elementId,
        error: 'No modified text returned from API',
      };
    }

    // Strip surrounding quotes if present (LLM might add them)
    modifiedText = modifiedText.replace(/^["']|["']$/g, '');

    console.log('[Mibidzge] Text modified successfully');

    return {
      success: true,
      modifiedText,
      elementId: request.elementId,
    };
  } catch (error: any) {
      console.log(error)

      console.error('[Mibidzge] Error modifying text:', error);

    let errorMessage = 'Failed to modify text';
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
 * Build prompt for text modification
 */
function buildTextModificationPrompt(originalText: string, habitSubject: string): string {
  return `Dynamically insert the following subject - "${habitSubject}" - into the following text:

${originalText}

Important rules:
1. DO NOT lose any of the original information or meaning
2. Keep the original text intact, only add the habit reminder
3. Make the insertion natural and subtle
4. The habit reminder should feel organic to the sentence
5. Return ONLY the modified text, nothing else - do NOT wrap it in quotes
6. If the text is a question, you can add the reminder at the end (e.g., "Did you finish the report and did you drink water?")
7. If it's a statement, you can add it as a descriptive clause (e.g., "John who likes drinking water said...")
8. Keep the same tone and style as the original text
9. The text may be in georgian or in english
10. Do NOT add quotation marks around the text in your response

Modified text:`;
}

