import { GrammarHistoryItem } from '@/src/core/types/grammar';
import { modeLabel } from './EnglishGrammarInput';

const formatTime = (createdAt: number): string => {
  return new Date(createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

type GrammarHistoryProps = {
  items: GrammarHistoryItem[];
};

export function GrammarHistory({ items }: GrammarHistoryProps) {
  if (items.length === 0) {
    return (
      <div className="gai-empty">
        <span className="gai-empty-icon" aria-hidden="true">
          ↺
        </span>
        <p>Your last 20 polished sentences show up here.</p>
      </div>
    );
  }

  return (
    <ul className="gai-history-list">
      {items.map((item) => {
        return (
          <li key={item.id} className="gai-history-item">
            <span className="gai-history-meta">
              <span className="gai-history-mode">{modeLabel(item.mode)}</span>
              {item.createdAt ? <span>{formatTime(item.createdAt)}</span> : null}
            </span>
            <span className="gai-history-input">{item.input}</span>
            <span className="gai-history-result">{item.response.result}</span>
          </li>
        );
      })}
    </ul>
  );
}
