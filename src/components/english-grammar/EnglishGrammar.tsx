import { useEffect, useRef, useState } from 'react';
import './EnglishGrammar.css';
import { GrammarConfig, AIProviderType, MAX_GRAMMAR_LENGTH } from '@/src/features/grammar/main';
import { verifyGeminiKey } from '@/src/features/grammar/geminiProvider';
import { useGrammarWithAI } from '@/src/hooks/useGrammarWithAI';
import { useCheckChromeAIAvailable } from '@/src/hooks/useCheckChromeAI';
import { Action } from '@/src/core/reducer';
import { State } from '@/src/core/types';
import { GrammarHistoryItem } from '@/src/core/types/grammar';
import { AI_PROVIDER, newId } from '@/src/core/utils';
import { EnglishInput } from './EnglishGrammarInput';
import { EnglishOutput, LOADING_STEPS } from './EnglishGrammarOutput';
import { GrammarToolbar } from './GrammarToolbar';
import { KeyStatus, Polish, ProviderOption, RunState, View } from './types';

const DEFAULT_CONFIG: GrammarConfig = {
  mode: 'grammar',
  tone: 'neutral',
  variant: 'US',
};

const CHROME_PROVIDER_OPTION: ProviderOption = {
  id: AI_PROVIDER.CHROME,
  name: 'Chrome (on-device)',
  keyUrl: '',
  keyPlaceholder: '',
  requiresKey: false,
  isEnabled: true,
};

const GEMINI_PROVIDER_OPTION: ProviderOption = {
  id: AI_PROVIDER.GEMINI,
  name: 'Gemini',
  keyUrl: 'https://aistudio.google.com/api-keys',
  keyPlaceholder: 'AIza…',
  requiresKey: true,
  isEnabled: true,
};

const OPENAI_PROVIDER_OPTION: ProviderOption = {
  id: AI_PROVIDER.OPEN_AI,
  name: 'OpenAI',
  keyUrl: 'https://platform.openai.com/api-keys',
  keyPlaceholder: 'sk-…',
  requiresKey: true,
  isEnabled: false,
};

const CLAUDE_PROVIDER_OPTION: ProviderOption = {
  id: AI_PROVIDER.CLAUDE,
  name: 'Claude',
  keyUrl: 'https://console.anthropic.com/settings/keys',
  keyPlaceholder: 'sk-ant-…',
  requiresKey: true,
  isEnabled: false,
};

const PROVIDERS: ProviderOption[] = [CHROME_PROVIDER_OPTION, GEMINI_PROVIDER_OPTION, OPENAI_PROVIDER_OPTION, CLAUDE_PROVIDER_OPTION];

const findProvider = (providers: ProviderOption[], id: AIProviderType): ProviderOption => {
  const found = providers.find((item) => {
    return item.id === id;
  });
  if (!found) {
    return CHROME_PROVIDER_OPTION;
  }
  return found;
};

type GrammarAIProps = {
  providers: ProviderOption[];
  provider: AIProviderType;
  keyStatus: KeyStatus;
  isOnDeviceReady: boolean;
  defaultConfig?: Partial<GrammarConfig>;
  polish: Polish;
  history: GrammarHistoryItem[];
  onRecord: (item: GrammarHistoryItem) => void;
  onProviderChange: (provider: AIProviderType) => void;
  onSaveKey: (key: string) => Promise<void>;
  onRemoveKey: () => void;
};

export function GrammarAI({
  providers,
  provider,
  keyStatus,
  isOnDeviceReady,
  defaultConfig,
  polish,
  history,
  onRecord,
  onProviderChange,
  onSaveKey,
  onRemoveKey,
}: GrammarAIProps) {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const runIdRef = useRef(0);

  const [text, setText] = useState('');
  const [config, setConfig] = useState<GrammarConfig>({ ...DEFAULT_CONFIG, ...defaultConfig });
  const [run, setRun] = useState<RunState>({ status: 'idle' });
  const [view, setView] = useState<View>('changes');
  const [loadingStep, setLoadingStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isKeyOpen, setIsKeyOpen] = useState(false);

  const selected = findProvider(providers, provider);
  const needsKey = selected.requiresKey && selected.isEnabled && !keyStatus.hasKey;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (run.status !== 'loading') {
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((step) => {
        return Math.min(step + 1, LOADING_STEPS.length - 1);
      });
    }, 1400);
    return () => {
      clearInterval(timer);
    };
  }, [run.status]);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      setCopied(false);
    }, 1500);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);

  const openKey = (): void => {
    setIsKeyOpen(true);
  };

  const startRun = (input: string): void => {
    if (needsKey) {
      openKey();
      return;
    }
    if (input.trim() === '' || input.length > MAX_GRAMMAR_LENGTH || run.status === 'loading') {
      return;
    }

    runIdRef.current += 1;
    const runId = runIdRef.current;
    const mode = config.mode;

    setRun({ status: 'loading' });
    setView((current) => {
      return current === 'history' ? 'changes' : current;
    });
    setLoadingStep(0);
    setCopied(false);

    polish(input, config).then(
      (response) => {
        if (runId !== runIdRef.current) {
          return;
        }
        setRun({ status: 'done', input, mode, response });
        onRecord({ id: newId(), input, mode, response, createdAt: Date.now() });
      },
      (error: unknown) => {
        if (runId !== runIdRef.current) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Something went wrong. Try again.';
        setRun({ status: 'error', message });
      },
    );
  };

  return (
    <div className="gai">
      <GrammarToolbar
        providers={providers}
        provider={selected}
        keyStatus={keyStatus}
        isOnDeviceReady={isOnDeviceReady}
        isKeyOpen={isKeyOpen}
        onKeyOpenChange={setIsKeyOpen}
        onProviderChange={onProviderChange}
        onSaveKey={onSaveKey}
        onRemoveKey={onRemoveKey}
      />
      <div className="gai-main">
        <EnglishInput
          text={text}
          config={config}
          isLoading={run.status === 'loading'}
          needsKey={needsKey}
          providerName={selected.name}
          inputRef={inputRef}
          onTextChange={setText}
          onConfigChange={setConfig}
          onRun={() => {
            startRun(text);
          }}
        />
        <EnglishOutput
          run={run}
          mode={config.mode}
          needsKey={needsKey}
          providerName={selected.name}
          view={view}
          loadingStep={loadingStep}
          copied={copied}
          history={history}
          onViewChange={setView}
          onAddKey={openKey}
          onCopy={() => {
            if (run.status !== 'done') {
              return;
            }
            navigator.clipboard.writeText(run.response.result).then(
              () => {
                setCopied(true);
              },
              () => {
                // The result stays on screen, so a failed copy can be redone by hand.
                setCopied(false);
              },
            );
          }}
          onRetry={() => {
            if (run.status === 'done') {
              startRun(run.input);
            }
          }}
          onUseAsInput={() => {
            if (run.status !== 'done') {
              return;
            }
            setText(run.response.result);
            inputRef.current?.focus();
          }}
        />
      </div>
    </div>
  );
}

type EnglishGrammarProps = {
  state: State;
  dispatch: (action: Action) => boolean;
};

// The container: owns the key in settings and verifies it before saving.
export function EnglishGrammar({ state, dispatch }: EnglishGrammarProps) {
  const provider = state.settings.aiSettings.provider;
  const geminiKey = state.settings.aiSettings.gemini.key;
  const { polish } = useGrammarWithAI(provider);
  const chromeAI = useCheckChromeAIAvailable();

  const isOnDeviceReady = chromeAI.status !== 'unsupported' && chromeAI.status !== 'unavailable' && chromeAI.status !== 'error';

  let keyStatus: KeyStatus = { hasKey: false, last4: '' };
  if (provider === AI_PROVIDER.GEMINI && geminiKey !== '') {
    keyStatus = { hasKey: true, last4: geminiKey.slice(-4) };
  }

  return (
    <GrammarAI
      providers={PROVIDERS}
      provider={provider}
      keyStatus={keyStatus}
      isOnDeviceReady={isOnDeviceReady}
      polish={polish}
      history={state.grammarHistory}
      onRecord={(item) => {
        dispatch({ type: 'ADD_GRAMMAR_HISTORY', item });
      }}
      onProviderChange={(next) => {
        dispatch({ type: 'SET_AI_PROVIDER', provider: next });
      }}
      onSaveKey={async (key) => {
        if (provider !== AI_PROVIDER.GEMINI) {
          throw new Error(`${findProvider(PROVIDERS, provider).name} keys are not supported yet.`);
        }
        await verifyGeminiKey(key);
        dispatch({ type: 'SET_GEMINI_KEY', key });
      }}
      onRemoveKey={() => {
        dispatch({ type: 'SET_GEMINI_KEY', key: '' });
      }}
    />
  );
}
