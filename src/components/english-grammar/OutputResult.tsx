import { Change } from 'diff';
import { GrammarChange } from '@/src/features/grammar/main';
import { RunState, View } from './types';

type DiffTextProps = {
  diff: Change[];
};

function DiffText({ diff }: DiffTextProps) {
  return (
    <>
      {diff.map((part, index) => {
        if (part.added) {
          return (
            <ins key={index} className="gai-ins">
              {part.value}
            </ins>
          );
        }
        if (part.removed) {
          return (
            <del key={index} className="gai-del">
              {part.value}
            </del>
          );
        }
        return <span key={index}>{part.value}</span>;
      })}
    </>
  );
}

type ChangeListProps = {
  changes: GrammarChange[];
};

function ChangeList({ changes }: ChangeListProps) {
  return (
    <ul className="gai-changes">
      {changes.map((change, index) => {
        return (
          <li key={index} className="gai-change" style={{ animationDelay: `${200 + index * 60}ms` }}>
            <div className="gai-change-line">
              {change.from ? <del className="gai-del">{change.from}</del> : null}
              <span className="gai-arrow" aria-hidden="true">
                →
              </span>
              {change.to ? <ins className="gai-ins">{change.to}</ins> : null}
            </div>
            <p className="gai-why">{change.why}</p>
          </li>
        );
      })}
    </ul>
  );
}

type OutputResultProps = {
  run: Extract<RunState, { status: 'done' }>;
  activeView: View;
  isTranslate: boolean;
  diff: Change[];
};

export function OutputResult({ run, activeView, isTranslate, diff }: OutputResultProps) {
  const { result, changes, note } = run.response;

  return (
    <div className="gai-result">
      <p className="gai-text">{activeView === 'changes' ? <DiffText diff={diff} /> : result}</p>

      {changes.length > 0 ? <ChangeList changes={changes} /> : null}

      {changes.length === 0 && !isTranslate ? <p className="gai-ok">✓ Looks good — nothing to fix.</p> : null}

      {note ? <p className="gai-note">💡 {note}</p> : null}
    </div>
  );
}
