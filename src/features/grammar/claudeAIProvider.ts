import { GrammarAIProvider, AIProviderType, GrammarResponse } from './main';

export class GrammarAIClaudeProvider implements GrammarAIProvider {
  readonly type: AIProviderType = 'claude';

  async correct(): Promise<GrammarResponse> {
    throw new Error('The Claude provider is not set up yet.');
  }

  async dispose(): Promise<void> {
    return;
  }
}
