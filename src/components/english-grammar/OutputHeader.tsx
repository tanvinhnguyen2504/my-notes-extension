import { View } from './types';

type OutputHeaderProps = {
  activeView: View;
  isTranslate: boolean;
  stats: { added: number; removed: number } | null;
  historyCount: number;
  onViewChange(view: View): void;
};

export function OutputHeader({ activeView, isTranslate, stats, historyCount, onViewChange }: OutputHeaderProps) {
  return (
    <div className="gai-output-head">
      <div className="gai-seg" role="group" aria-label="Result view">
        <button
          className="gai-seg-btn"
          type="button"
          aria-pressed={activeView === 'changes'}
          disabled={isTranslate}
          title={isTranslate ? 'Not available for translations' : undefined}
          onClick={() => {
            onViewChange('changes');
          }}
        >
          Changes
        </button>
        <button
          className="gai-seg-btn"
          type="button"
          aria-pressed={activeView === 'clean'}
          onClick={() => {
            onViewChange('clean');
          }}
        >
          Clean
        </button>
        <button
          id="btn-grammar-history"
          className="gai-seg-btn"
          type="button"
          aria-pressed={activeView === 'history'}
          onClick={() => {
            onViewChange('history');
          }}
        >
          History
          <span className="gai-history-count">{historyCount}</span>
        </button>
      </div>
      {stats ? (
        <span className="gai-stats">
          <span className="gai-stat-add">+{stats.added}</span> <span className="gai-stat-del">−{stats.removed}</span>
        </span>
      ) : null}
    </div>
  );
}
