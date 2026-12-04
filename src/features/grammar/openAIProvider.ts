import { GrammarAIProvider, AIProviderType, GrammarResponse } from './main';

export class GrammarAIOpenAIProvider implements GrammarAIProvider {
  readonly type: AIProviderType = 'open-ai';

  async correct(): Promise<GrammarResponse> {
    throw new Error('The OpenAI provider is not set up yet.');
  }

  async dispose(): Promise<void> {
    return;
  }
}
