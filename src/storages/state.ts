// Assembles the slices into one State, and writes back only what changed.

import { State } from '@/src/core/types';
import { loadEnglish, saveEnglish } from './english';
import { loadGrammarHistory, saveGrammarHistory } from './grammarHistory';
import { loadMemos, saveMemos } from './memo';
import { loadSettings, normalizeSettings, saveSettings } from './settings';
import { loadTasks, saveTasks } from './tasks';

// First-frame placeholder, before loadState() resolves.
export function emptyState(): State {
  return { tasks: [], settings: normalizeSettings(null), memos: [], english: [], grammarHistory: [] };
}

export async function loadState(): Promise<State> {
  // Independent keys, so these are genuinely parallel.
  const [tasks, settings, memos, english, grammarHistory] = await Promise.all([
    loadTasks(),
    loadSettings(),
    loadMemos(),
    loadEnglish(),
    loadGrammarHistory(),
  ]);
  return { tasks, settings, memos, english, grammarHistory };
}

// The reducer returns a NEW reference for a slice it changed and the SAME one
// otherwise, which makes this comparison exact rather than merely fast. This is
// the point of three keys: saving settings cannot clobber a task tick.
export function persistChanged(previous: State, next: State): void {
  if (next.tasks !== previous.tasks) {
    saveTasks(next.tasks);
  }
  if (next.settings !== previous.settings) {
    saveSettings(next.settings);
  }
  if (next.memos !== previous.memos) {
    saveMemos(next.memos);
  }
  if (next.english !== previous.english) {
    saveEnglish(next.english);
  }
  if (next.grammarHistory !== previous.grammarHistory) {
    saveGrammarHistory(next.grammarHistory);
  }
}
