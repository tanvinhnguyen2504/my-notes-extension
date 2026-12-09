export const GRAMMAR_MODES = ['grammar', 'professional', 'concise', 'bullets', 'translate'] as const;

export type Mode = (typeof GRAMMAR_MODES)[number];

export interface GrammarChange {
  from: string;
  to: string;
  why: string;
}

export interface GrammarResponse {
  result: string;
  changes: GrammarChange[];
  note: string;
}

export const GRAMMAR_HISTORY_LIMIT = 20;

export interface GrammarHistoryItem {
  id: string;
  input: string;
  mode: Mode;
  response: GrammarResponse;
  createdAt: number;
}
