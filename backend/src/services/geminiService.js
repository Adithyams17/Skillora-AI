import { GoogleGenAI } from '@google/genai';

let cachedClient = null;
let cachedKey = null;

export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key !== 'your_gemini_api_key');
}

function getClient() {
  if (!isGeminiConfigured()) return null;
  const key = process.env.GEMINI_API_KEY.trim();
  if (!cachedClient || cachedKey !== key) {
    cachedClient = new GoogleGenAI({ apiKey: key });
    cachedKey = key;
  }
  return cachedClient;
}

/**
 * Generates structured JSON using Google Gemini API with timeout and graceful fallback.
 * Returns parsed JSON object or null if API key is missing or call fails.
 */
export async function generateStructuredJSON(prompt, { model = 'gemini-2.5-flash', timeoutMs = 15000 } = {}) {
  const client = getClient();
  if (!client) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const responsePromise = client.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const response = await Promise.race([
      responsePromise,
      new Promise((_, reject) => {
        controller.signal.addEventListener('abort', () => reject(new Error('Gemini request timed out')));
      }),
    ]);

    clearTimeout(timer);

    const rawText = typeof response?.text === 'function' ? response.text() : response?.text;
    if (!rawText) return null;

    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    return JSON.parse(cleaned);
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[GeminiService] Falling back to deterministic engine:', error.message);
    }
    return null;
  }
}
