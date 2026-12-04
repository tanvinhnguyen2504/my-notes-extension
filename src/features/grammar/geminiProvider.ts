import { loadSettings } from '@/src/storages/settings';
import {
  AIProviderType,
  buildGrammarPrompt,
  GrammarAIOptions,
  GrammarAIProvider,
  GrammarRequest,
  GrammarResponse,
  parseGrammarResponse,
  RESPONSE_SCHEMA,
  UNREADABLE_ANSWER,
} from './main';
import { isDOMError, isRecord } from '@/src/core/utils';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
export const GEMINI_DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_TIMEOUT_MS = 30_000;

export type GeminiErrorCode =
  | 'no-key'
  | 'invalid-key'
  | 'quota'
  | 'model'
  | 'blocked'
  | 'too-long'
  | 'server'
  | 'network'
  | 'timeout'
  | 'unknown';

export class GeminiAPIError extends Error {
  constructor(
    message: string,
    readonly code: GeminiErrorCode,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'GeminiAPIError';
  }
}

type GeminiSettings = {
  apiKey: string;
  model: string;
};

type GeminiErrorInfo = {
  message: string;
  reason: string;
};

type GeminiCandidate = {
  text: string;
  finishReason: string;
  blockReason: string;
};

// The response bodies are read field by field rather than cast, the same way
// the storage normalizers treat anything that crosses a boundary.
const readErrorInfo = (body: unknown): GeminiErrorInfo => {
  const error = isRecord(body) && isRecord(body.error) ? body.error : {};
  const details = Array.isArray(error.details) ? error.details : [];

  const withReason = details.find((detail: unknown) => {
    return isRecord(detail) && typeof detail.reason === 'string';
  });

  return {
    message: typeof error.message === 'string' ? error.message : '',
    reason: isRecord(withReason) && typeof withReason.reason === 'string' ? withReason.reason : '',
  };
};

const readCandidate = (data: unknown): GeminiCandidate => {
  const feedback = isRecord(data) && isRecord(data.promptFeedback) ? data.promptFeedback : {};
  const candidates = isRecord(data) && Array.isArray(data.candidates) ? data.candidates : [];
  const first: unknown = candidates[0];
  const candidate = isRecord(first) ? first : {};
  const content = isRecord(candidate.content) ? candidate.content : {};
  const parts = Array.isArray(content.parts) ? content.parts : [];

  // Thinking models return their reasoning as `thought` parts; only the answer counts.
  const text = parts
    .filter((part: unknown) => {
      return isRecord(part) && part.thought !== true && typeof part.text === 'string';
    })
    .map((part: Record<string, unknown>) => {
      return String(part.text);
    })
    .join('');

  return {
    text,
    finishReason: typeof candidate.finishReason === 'string' ? candidate.finishReason : '',
    blockReason: typeof feedback.blockReason === 'string' ? feedback.blockReason : '',
  };
};

const toGeminiError = (status: number, body: unknown, model: string): GeminiAPIError => {
  const { message, reason } = readErrorInfo(body);

  if (reason === 'API_KEY_INVALID' || /api key not valid/i.test(message)) {
    return new GeminiAPIError('Your Gemini API key is not valid. Check the key above.', 'invalid-key', status);
  }

  switch (status) {
    case 401:
    case 403:
      return new GeminiAPIError(
        'This Gemini API key is not allowed to use the model. Check the key in Google AI Studio.',
        'invalid-key',
        status,
      );
    case 404:
      return new GeminiAPIError(`The Gemini model "${model}" is not available.`, 'model', status);
    case 429:
      return new GeminiAPIError('You have reached the free Gemini limit for now. Wait a minute, or try again tomorrow.', 'quota', status);
    default:
      if (status >= 500) {
        return new GeminiAPIError('Gemini is busy right now. Try again in a moment.', 'server', status);
      }
      return new GeminiAPIError(message || `Gemini request failed (${status}).`, 'unknown', status);
  }
};

const withTimeout = (signal: AbortSignal | undefined, ms: number): AbortSignal => {
  const timeout = AbortSignal.timeout(ms);
  if (!signal) {
    return timeout;
  }
  return AbortSignal.any([signal, timeout]);
};

const geminiFetch = async (url: string, apiKey: string, model: string, init: RequestInit): Promise<unknown> => {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        ...init.headers,
      },
    });
  } catch (error) {
    if (isDOMError(error, 'TimeoutError')) {
      throw new GeminiAPIError('Gemini took too long to answer. Try again.', 'timeout');
    }
    if (isDOMError(error, 'AbortError')) {
      // The caller cancelled on purpose; let the UI decide what that means.
      throw error;
    }
    throw new GeminiAPIError('Could not reach Gemini. Check your internet connection.', 'network');
  }

  const body: unknown = await response.json().catch(() => {
    return {};
  });

  if (!response.ok) {
    throw toGeminiError(response.status, body, model);
  }
  return body;
};

const buildRequestBody = (request: GrammarRequest) => {
  return {
    contents: [{ role: 'user', parts: [{ text: buildGrammarPrompt(request) }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: RESPONSE_SCHEMA,
      temperature: request.mode === 'grammar' ? 0.1 : 0.4,
    },
  };
};

// The cheapest authenticated call: listing one model proves the key works
// without spending generation quota.
export const verifyGeminiKey = async (apiKey: string): Promise<void> => {
  try {
    await geminiFetch(`${GEMINI_BASE_URL}/models?pageSize=1`, apiKey, GEMINI_DEFAULT_MODEL, {
      method: 'GET',
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof GeminiAPIError && error.code === 'invalid-key') {
      throw new Error('Gemini rejected this key. Check it and try again.');
    }
    throw error;
  }
};

export class GrammarAIGeminiProvider implements GrammarAIProvider {
  readonly type: AIProviderType = 'gemini';

  // Read per run, so a key saved in the panel applies without recreating the provider.
  private async getGeminiSettings(): Promise<GeminiSettings> {
    const settings = await loadSettings();
    const gemini = settings.aiSettings.gemini;

    return {
      apiKey: gemini.key.trim(),
      model: gemini.model.trim() || GEMINI_DEFAULT_MODEL,
    };
  }

  async correct(request: GrammarRequest, options?: GrammarAIOptions): Promise<GrammarResponse> {
    const { apiKey, model } = await this.getGeminiSettings();
    if (apiKey === '') {
      throw new GeminiAPIError('Add your Gemini API key above to use Gemini.', 'no-key');
    }

    const url = `${GEMINI_BASE_URL}/models/${encodeURIComponent(model)}:generateContent`;
    const data = await geminiFetch(url, apiKey, model, {
      method: 'POST',
      body: JSON.stringify(buildRequestBody(request)),
      signal: withTimeout(options?.signal, GEMINI_TIMEOUT_MS),
    });

    const candidate = readCandidate(data);

    if (candidate.blockReason !== '') {
      throw new GeminiAPIError('Gemini refused to process this text.', 'blocked');
    }
    if (candidate.text === '') {
      if (candidate.finishReason === 'SAFETY' || candidate.finishReason === 'PROHIBITED_CONTENT') {
        throw new GeminiAPIError('Gemini refused to process this text.', 'blocked');
      }
      throw new GeminiAPIError(UNREADABLE_ANSWER, 'unknown');
    }
    if (candidate.finishReason === 'MAX_TOKENS') {
      throw new GeminiAPIError('The text is too long for one run. Try a shorter part.', 'too-long');
    }

    return parseGrammarResponse(candidate.text);
  }

  async dispose(): Promise<void> {
    return;
  }
}
