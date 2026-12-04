import { AIProviderType } from '@/src/core/types';
import { GrammarAIChromeProvider } from './chromeAIProvider';
import { GrammarAIClaudeProvider } from './claudeAIProvider';
import { GrammarAIGeminiProvider } from './geminiProvider';
import { GrammarAIOpenAIProvider } from './openAIProvider';
import { isRecord } from '@/src/core/utils';

export type { AIProviderType } from '@/src/core/types';
export type Mode = 'grammar' | 'professional' | 'concise' | 'bullets' | 'translate';
export type Tone = 'neutral' | 'formal' | 'casual';
export type EnglishVariant = 'US' | 'UK';

export const MAX_GRAMMAR_LENGTH = 3000;

export interface GrammarConfig {
  mode: Mode;
  tone: Tone;
  variant: EnglishVariant;
}

export interface GrammarRequest extends GrammarConfig {
  text: string;
}

export interface GrammarChange {
  from: string;
  to: string;
  why: string;
}

export interface GrammarResponse {
  result: string;
  changes: GrammarChange[];
  note: string;
}

export interface GrammarAIOptions {
  signal?: AbortSignal;
}

export interface GrammarAIProvider {
  readonly type: AIProviderType;
  correct(request: GrammarRequest, options?: GrammarAIOptions): Promise<GrammarResponse>;
  dispose(): Promise<void>;
}

export class GrammarAIProviderFactory {
  provider: GrammarAIProvider = null as unknown as GrammarAIProvider;
  constructor(providerType: AIProviderType) {
    switch (providerType) {
      case 'open-ai':
        this.provider = new GrammarAIOpenAIProvider();
        break;
      case 'claude':
        this.provider = new GrammarAIClaudeProvider();
        break;
      case 'gemini':
        this.provider = new GrammarAIGeminiProvider();
        break;
      case 'chrome':
      default:
        this.provider = new GrammarAIChromeProvider();
        break;
    }
  }

  correct(request: GrammarRequest, options?: GrammarAIOptions): Promise<GrammarResponse> {
    return this.provider.correct(request, options);
  }

  dispose(): Promise<void> {
    return this.provider.dispose();
  }
}

export const MODE_INSTRUCTIONS: Record<Mode, string> = {
  grammar: 'Fix grammar, spelling and punctuation only. Keep the wording and meaning otherwise unchanged.',
  professional: 'Rewrite it so it reads clear and professional, keeping the meaning.',
  concise: 'Shorten it: remove filler and repetition, keep every key point.',
  bullets: 'Turn it into a short bullet list, one "- " item per line.',
  translate: 'Translate it from Vietnamese into natural English.',
};

export const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    result: { type: 'string' },
    changes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          from: { type: 'string' },
          to: { type: 'string' },
          why: { type: 'string' },
        },
        required: ['from', 'to', 'why'],
      },
    },
    note: { type: 'string' },
  },
  required: ['result', 'changes', 'note'],
};

export const UNREADABLE_ANSWER = 'The AI returned an answer that could not be read. Try again.';

export const parseGrammarResponse = (raw: string): GrammarResponse => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(UNREADABLE_ANSWER);
  }

  if (!isRecord(parsed) || typeof parsed.result !== 'string' || parsed.result.trim() === '') {
    throw new Error(UNREADABLE_ANSWER);
  }

  const changes = Array.isArray(parsed.changes) ? parsed.changes : [];

  return {
    result: parsed.result.trim(),
    changes: changes.filter((change: unknown): change is GrammarChange => {
      return isRecord(change) && typeof change.from === 'string' && typeof change.to === 'string' && typeof change.why === 'string';
    }),
    note: typeof parsed.note === 'string' ? parsed.note.trim() : '',
  };
};

export const buildGrammarPrompt = (request: GrammarRequest): string => {
  const spelling = request.variant === 'US' ? 'American' : 'British';

  return [
    MODE_INSTRUCTIONS[request.mode],
    `Use a ${request.tone} tone and ${spelling} English spelling.`,
    'Answer in JSON. "result" is the full rewritten text.',
    '"changes" lists each edit as {"from", "to", "why"}, where "why" is one short reason.',
    '"note" is one short tip for the writer, or "" if there is nothing worth adding.',
    '',
    'Text:',
    '"""',
    request.text,
    '"""',
  ].join('\n');
};
