import { useMemo } from 'react';
import { diffWords } from 'diff';
import { GrammarHistoryItem } from '@/src/core/types/grammar';
import { Mode } from '@/src/features/grammar/main';
import { GrammarHistory } from './GrammarHistory';
import { OutputActions } from './OutputActions';
import { OutputHeader } from './OutputHeader';
import { OutputIdle } from './OutputIdle';
import { OutputLoading } from './OutputLoading';
import { OutputResult } from './OutputResult';
import { RunState, View } from './types';

export { LOADING_STEPS } from './OutputLoading';

const countWords = (value: string): number => {
  return value.split(/\s+/).filter((word) => {
    return word !== '';
  }).length;
};

type EnglishOutputProps = {
  run: RunState;
  mode: Mode;
  needsKey: boolean;
  providerName: string;
  view: View;
  loadingStep: number;
  copied: boolean;
  history: GrammarHistoryItem[];
  onViewChange(view: View): void;
  onCopy(): void;
  onRetry(): void;
  onUseAsInput(): void;
  onAddKey(): void;
};

export function EnglishOutput({
  run,
  mode,
  needsKey,
  providerName,
  view,
  loadingStep,
  copied,
  history,
  onViewChange,
  onCopy,
  onRetry,
  onUseAsInput,
  onAddKey,
}: EnglishOutputProps) {
  // A finished result keeps the mode it ran in; before that, follow the picker.
  const isTranslate = run.status === 'done' ? run.mode === 'translate' : mode === 'translate';
  let activeView: View = view;
  if (isTranslate && view === 'changes') {
    activeView = 'clean';
  }
  const isHistory = activeView === 'history';

  const diff = useMemo(() => {
    if (run.status !== 'done' || isTranslate) {
      return [];
    }
    return diffWords(run.input, run.response.result);
  }, [run, isTranslate]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    diff.forEach((part) => {
      if (part.added) {
        added += countWords(part.value);
      }
      if (part.removed) {
        removed += countWords(part.value);
      }
    });
    return { added, removed };
  }, [diff]);

  return (
    <section
      className="gai-card gai-output"
      data-loading={String(run.status === 'loading')}
      aria-busy={run.status === 'loading'}
      aria-live="polite"
    >
      <OutputHeader
        activeView={activeView}
        isTranslate={isTranslate}
        stats={run.status === 'done' && activeView === 'changes' ? stats : null}
        historyCount={history.length}
        onViewChange={onViewChange}
      />

      <div className="gai-body">
        {isHistory ? <GrammarHistory items={history} /> : null}

        {!isHistory && run.status === 'idle' ? <OutputIdle needsKey={needsKey} providerName={providerName} onAddKey={onAddKey} /> : null}

        {!isHistory && run.status === 'loading' ? <OutputLoading loadingStep={loadingStep} /> : null}

        {!isHistory && run.status === 'error' ? (
          <div className="gai-error" role="alert">
            <strong>Couldn't polish this text.</strong> {run.message}
          </div>
        ) : null}

        {!isHistory && run.status === 'done' ? (
          <OutputResult run={run} activeView={activeView} isTranslate={isTranslate} diff={diff} />
        ) : null}
      </div>

      {!isHistory && run.status === 'done' ? (
        <OutputActions copied={copied} onCopy={onCopy} onRetry={onRetry} onUseAsInput={onUseAsInput} />
      ) : null}
    </section>
  );
}
