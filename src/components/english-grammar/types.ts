import { AIProviderType, GrammarConfig, GrammarResponse, Mode } from '@/src/features/grammar/main';

export type ProviderOption = {
  id: AIProviderType;
  name: string;
  keyUrl: string;
  keyPlaceholder: string;
  requiresKey: boolean;
  // false = listed in the select but not choosable yet.
  isEnabled: boolean;
};

// Only the tail of the key ever reaches the view.
export type KeyStatus = {
  hasKey: boolean;
  last4: string;
};

export type Polish = (text: string, config: GrammarConfig) => Promise<GrammarResponse>;

export type View = 'changes' | 'clean' | 'history';

export type RunState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; input: string; mode: Mode; response: GrammarResponse };
