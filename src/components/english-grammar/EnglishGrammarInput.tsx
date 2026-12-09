import { EnglishVariant, GrammarConfig, MAX_GRAMMAR_LENGTH, Mode, Tone } from '@/src/features/grammar/main';
import { Segmented, SegmentedOption } from './Segmented';

const MODES: (SegmentedOption<Mode> & { action: string })[] = [
  { value: 'grammar', label: 'Grammar', title: 'Fix grammar, spelling and punctuation only', action: 'Fix grammar' },
  { value: 'professional', label: 'Rewrite', title: 'Rewrite it so it reads clear and professional', action: 'Rewrite' },
  { value: 'concise', label: 'Concise', title: 'Shorten it, keeping every key point', action: 'Shorten' },
  { value: 'bullets', label: 'Bullets', title: 'Turn it into a short bullet list', action: 'Make bullets' },
  { value: 'translate', label: 'VI → EN', title: 'Translate Vietnamese into natural English', action: 'Translate' },
];

const TONES: SegmentedOption<Tone>[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'formal', label: 'Formal' },
  { value: 'casual', label: 'Casual' },
];

const VARIANTS: SegmentedOption<EnglishVariant>[] = [
  { value: 'US', label: 'US', title: 'American spelling' },
  { value: 'UK', label: 'UK', title: 'British spelling' },
];

const actionFor = (mode: Mode): string => {
  const found = MODES.find((item) => {
    return item.value === mode;
  });
  return found ? found.action : 'Run';
};

export const modeLabel = (mode: Mode): string => {
  const found = MODES.find((item) => {
    return item.value === mode;
  });
  return found ? found.label : mode;
};

type EnglishInputProps = {
  text: string;
  config: GrammarConfig;
  isLoading: boolean;
  needsKey: boolean;
  providerName: string;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onTextChange(text: string): void;
  onConfigChange(config: GrammarConfig): void;
  onRun(): void;
};

export function EnglishInput({
  text,
  config,
  isLoading,
  needsKey,
  providerName,
  inputRef,
  onTextChange,
  onConfigChange,
  onRun,
}: EnglishInputProps) {
  const isEmpty = text.trim() === '';
  const isTooLong = text.length > MAX_GRAMMAR_LENGTH;
  const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

  const renderRunContent = (): React.ReactNode => {
    if (isLoading) {
      return (
        <>
          <span className="gai-spinner" aria-hidden="true" />
          Working…
        </>
      );
    }
    if (needsKey) {
      return `Add a ${providerName} key to start`;
    }
    return (
      <>
        ✦ {actionFor(config.mode)}
        <kbd className="gai-kbd" aria-hidden="true">
          {isMac ? '⌘ ↵' : 'Ctrl ↵'}
        </kbd>
      </>
    );
  };

  return (
    <section className="gai-card gai-input-card">
      <div className="gai-field">
        <textarea
          id="english-grammar-input"
          ref={inputRef}
          className="gai-textarea"
          placeholder="Paste an English (or Vietnamese) sentence…"
          aria-label="Text to polish"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => {
            onTextChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
              event.preventDefault();
              onRun();
            }
          }}
        />
        <span className="gai-counter" data-over={String(isTooLong)}>
          {text.length} / {MAX_GRAMMAR_LENGTH}
        </span>
      </div>

      <Segmented
        label="Mode"
        className="gai-seg-full gai-seg-accent"
        options={MODES}
        value={config.mode}
        onChange={(mode) => {
          onConfigChange({ ...config, mode });
        }}
      />

      <div className="gai-prefs">
        <div className="gai-pref">
          <span className="gai-pref-label" aria-hidden="true">
            Tone
          </span>
          <Segmented
            label="Tone"
            options={TONES}
            value={config.tone}
            onChange={(tone) => {
              onConfigChange({ ...config, tone });
            }}
          />
        </div>
        <div className="gai-pref">
          <span className="gai-pref-label" aria-hidden="true">
            English
          </span>
          <Segmented
            label="English"
            options={VARIANTS}
            value={config.variant}
            onChange={(variant) => {
              onConfigChange({ ...config, variant });
            }}
          />
        </div>
      </div>

      <button
        id="btn-grammar-run"
        className="gai-run"
        type="button"
        data-loading={String(isLoading)}
        data-status={needsKey ? 'missing' : 'ok'}
        disabled={!needsKey && (isEmpty || isTooLong || isLoading)}
        onClick={onRun}
      >
        {renderRunContent()}
      </button>
    </section>
  );
}
