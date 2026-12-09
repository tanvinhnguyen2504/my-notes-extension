import { useEffect, useReducer, useRef } from 'react';
import { Action, reducer } from '@/src/core/reducer';
import { State } from '@/src/core/types';
import { ENGLISH_KEY, normalizeEnglish } from '@/src/storages/english';
import { GRAMMAR_HISTORY_KEY, normalizeGrammarHistory } from '@/src/storages/grammarHistory';
import { MEMOS_KEY, normalizeMemos } from '@/src/storages/memo';
import { SETTINGS_KEY, normalizeSettings } from '@/src/storages/settings';
import { TASKS_KEY, normalizeTasks } from '@/src/storages/tasks';
import { emptyState, loadState, persistChanged } from '@/src/storages/state';

type SyncedState = {
  state: State;
  dispatch: (action: Action) => boolean;
};

// The storage wiring every React root needs: the reducer, the explicit save,
// and the re-sync from `chrome.storage.onChanged`. It lives here rather than in
// PopupPage because the popup and the side panel can be open at the same time,
// so a write in one must reach the other or the next save writes stale slices
// back.
export function useSyncedState(): SyncedState {
  const [state, rawDispatch] = useReducer(reducer, null, () => {
    return emptyState();
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  const dispatch = (action: Action): boolean => {
    const current = stateRef.current;
    const next = reducer(current, action);
    if (next === current) {
      return false;
    }
    stateRef.current = next;
    rawDispatch(action);
    if (action.type !== 'REPLACE_STATE') {
      persistChanged(current, next);
    }
    return true;
  };

  useEffect(() => {
    loadState().then((saved) => {
      dispatch({ type: 'REPLACE_STATE', state: saved });
    });
  }, []);

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.onChanged) {
      return;
    }
    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string): void => {
      if (area !== 'local') {
        return;
      }
      const current = stateRef.current;
      const tasksChange = changes[TASKS_KEY];
      const settingsChange = changes[SETTINGS_KEY];
      const memosChange = changes[MEMOS_KEY];
      const englishChange = changes[ENGLISH_KEY];
      const grammarHistoryChange = changes[GRAMMAR_HISTORY_KEY];
      if (!tasksChange && !settingsChange && !memosChange && !englishChange && !grammarHistoryChange) {
        return;
      }
      const incoming = {
        ...current,
        tasks: tasksChange ? normalizeTasks(tasksChange.newValue) : current.tasks,
        settings: settingsChange ? normalizeSettings(settingsChange.newValue) : current.settings,
        memos: memosChange ? normalizeMemos(memosChange.newValue) : current.memos,
        english: englishChange ? normalizeEnglish(englishChange.newValue) : current.english,
        grammarHistory: grammarHistoryChange ? normalizeGrammarHistory(grammarHistoryChange.newValue) : current.grammarHistory,
      };
      if (JSON.stringify(incoming) === JSON.stringify(current)) {
        return;
      }
      dispatch({ type: 'REPLACE_STATE', state: incoming });
    };
    chrome.storage.onChanged.addListener(onChanged);
    return () => {
      chrome.storage.onChanged.removeListener(onChanged);
    };
  }, []);

  return { state, dispatch };
}
