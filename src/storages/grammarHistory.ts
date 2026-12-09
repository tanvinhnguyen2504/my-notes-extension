import { GRAMMAR_HISTORY_LIMIT, GRAMMAR_MODES, GrammarChange, GrammarHistoryItem, GrammarResponse, Mode } from '@/src/core/types/grammar';
import { isRecord, newId } from '@/src/core/utils';
import { getDataFromStorageByKey, setDataToStorageByKey } from './local';

export const GRAMMAR_HISTORY_KEY = 'grammar-history.v1';

function savedMode(value: unknown): Mode {
  const match = GRAMMAR_MODES.find((mode) => {
    return mode === value;
  });
  if (match) {
    return match;
  }
  return 'grammar';
}

function savedChanges(value: unknown): GrammarChange[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((change: unknown): change is GrammarChange => {
    return isRecord(change) && typeof change.from === 'string' && typeof change.to === 'string' && typeof change.why === 'string';
  });
}

function savedResponse(value: unknown): GrammarResponse {
  const response = isRecord(value) ? value : {};
  return {
    result: String(response.result ?? ''),
    changes: savedChanges(response.changes),
    note: String(response.note ?? ''),
  };
}

export function normalizeGrammarHistory(saved: unknown): GrammarHistoryItem[] {
  if (!Array.isArray(saved)) {
    return [];
  }
  const items = saved.map((raw: unknown): GrammarHistoryItem => {
    const item = isRecord(raw) ? raw : {};
    return {
      id: typeof item.id === 'string' && item.id ? item.id : newId(),
      input: String(item.input ?? ''),
      mode: savedMode(item.mode),
      response: savedResponse(item.response),
      createdAt: Number(item.createdAt) || 0,
    };
  });
  const valid = items.filter((item) => {
    return item.input.trim() !== '' && item.response.result !== '';
  });
  return valid.slice(0, GRAMMAR_HISTORY_LIMIT);
}

export function loadGrammarHistory(): Promise<GrammarHistoryItem[]> {
  return getDataFromStorageByKey(GRAMMAR_HISTORY_KEY, normalizeGrammarHistory);
}

export function saveGrammarHistory(items: GrammarHistoryItem[]): void {
  setDataToStorageByKey(GRAMMAR_HISTORY_KEY, items);
}
