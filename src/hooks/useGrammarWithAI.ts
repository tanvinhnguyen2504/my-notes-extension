import { useCallback, useEffect, useRef } from 'react';
import { AIProviderType, GrammarAIProviderFactory, GrammarConfig, GrammarResponse } from '../features/grammar/main';

export const useGrammarWithAI = (providerType: AIProviderType = 'chrome') => {
  const providerRef = useRef<GrammarAIProviderFactory | null>(null);

  useEffect(() => {
    const provider = new GrammarAIProviderFactory(providerType);
    providerRef.current = provider;

    return () => {
      providerRef.current = null;
      void provider.dispose();
    };
  }, [providerType]);

  const polish = useCallback((text: string, config: GrammarConfig): Promise<GrammarResponse> => {
    const provider = providerRef.current;
    if (!provider) {
      return Promise.reject(new Error('The AI is still starting. Try again in a moment.'));
    }
    return provider.correct({ ...config, text });
  }, []);

  return { polish };
};
