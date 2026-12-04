import { useCallback, useEffect, useState } from 'react';

export type ChromeAIStatus = 'checking' | 'unsupported' | 'unavailable' | 'downloadable' | 'downloading' | 'available' | 'error';

export interface ChromeAIOptions {
  expectedInputs?: Array<{
    type: 'text';
    languages: string[];
  }>;
  expectedOutputs?: Array<{
    type: 'text';
    languages: string[];
  }>;
}

const DEFAULT_OPTIONS: ChromeAIOptions = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
};

export const useCheckChromeAIAvailable = (options: ChromeAIOptions = DEFAULT_OPTIONS) => {
  const [status, setStatus] = useState<ChromeAIStatus>('checking');
  const [error, setError] = useState<Error | null>(null);

  const checkAvailability = useCallback(async () => {
    setStatus('checking');
    setError(null);

    try {
      if (!('LanguageModel' in self)) {
        setStatus('unsupported');
        return;
      }

      const availability = await LanguageModel.availability({
        expectedInputs: options.expectedInputs,
        expectedOutputs: options.expectedOutputs,
      });

      setStatus(availability as ChromeAIStatus);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to check Chrome AI availability'));

      setStatus('error');
    }
  }, [options]);

  const downloadLanguageModel = async () => {};

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  return {
    status,
    error,
    isSupported: status !== 'unsupported',
    isAvailable: status === 'available',
    isLoading: status === 'checking' || status === 'downloading',
    checkAvailability,
    downloadLanguageModel,
  };
};
