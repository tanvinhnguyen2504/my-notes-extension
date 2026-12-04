import {
  GrammarAIProvider,
  AIProviderType,
  GrammarRequest,
  GrammarAIOptions,
  GrammarResponse,
  MODE_INSTRUCTIONS,
  parseGrammarResponse,
  RESPONSE_SCHEMA,
  buildGrammarPrompt,
} from './main';

export class GrammarAIChromeProvider implements GrammarAIProvider {
  readonly type: AIProviderType = 'chrome';
  // A promise, not the session, so two quick runs share one create().
  private session: Promise<LanguageModel> | null = null;

  private async createSession(): Promise<LanguageModel> {
    if (!('LanguageModel' in self)) {
      console.log('Case 1');
      throw new Error('This browser has no built-in AI. It needs a recent Chrome with Gemini Nano enabled.');
    }

    const availability = await LanguageModel.availability();
    if (availability === 'unavailable') {
      throw new Error('Chrome built-in AI is not available on this device.');
    }

    return LanguageModel.create({
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Downloaded ${e.loaded * 100}%`);
        });
      },
    });
  }

  private getSession(): Promise<LanguageModel> {
    if (!this.session) {
      console.log('Case 1');
      this.session = this.createSession().catch((error: unknown) => {
        this.session = null;
        throw error;
      });
    }
    console.log('Case 2');
    return this.session;
  }

  // buildGrammarPrompt(request: GrammarRequest): string {
  //   const spelling = request.variant === 'US' ? 'American' : 'British';

  //   return [
  //     MODE_INSTRUCTIONS[request.mode],
  //     `Use a ${request.tone} tone and ${spelling} English spelling.`,
  //     'Answer in JSON. "result" is the full rewritten text.',
  //     '"changes" lists each edit as {"from", "to", "why"}, where "why" is one short reason.',
  //     '"note" is one short tip for the writer, or "" if there is nothing worth adding.',
  //     '',
  //     'Text:',
  //     '"""',
  //     request.text,
  //     '"""',
  //   ].join('\n');
  // }

  async correct(request: GrammarRequest, options?: GrammarAIOptions): Promise<GrammarResponse> {
    console.log('correct...');
    const base = await this.getSession();
    console.log(base, 'base...');
    // A fresh clone per run keeps earlier texts out of the context window.
    const session = await base.clone({ signal: options?.signal });

    try {
      const raw = await session.prompt(buildGrammarPrompt(request), {
        responseConstraint: RESPONSE_SCHEMA,
        signal: options?.signal,
      });
      return parseGrammarResponse(raw);
    } finally {
      session.destroy();
    }
  }

  async dispose(): Promise<void> {
    const pending = this.session;
    this.session = null;
    if (!pending) {
      return;
    }

    try {
      const session = await pending;
      session.destroy();
    } catch {
      // Creation already failed, so there is nothing to destroy.
    }
  }
}
