export enum AppTab {
  STUDY = 'study',
  NOTEBOOK = 'notebook',
  SEARCH = 'search',
}

export enum FrenchLevel {
  B1 = 'B1',
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
}

export enum ArgumentStance {
  POUR = 'pour',
  CONTRE = 'contre',
}

export interface WordEntry {
  id: string;
  original: string; // The selected text
  lemma: string; // The dictionary form
  pos: string; // Part of speech
  definitionCN: string;
  examples: { fr: string; cn: string }[];
  synonyms?: string[];
  antonyms?: string[];
  note?: string; // Cultural note or chatty explanation
  dateAdded: number;
  category?: string; // e.g., 'noun', 'verb' based on POS
}

export interface ArgumentPoint {
  pointFR: string;
  pointCN: string;
  elaborationFR: string;
  elaborationCN: string;
}

export interface ArgumentResponse {
  thesisFR: string;
  thesisCN: string;
  arguments: ArgumentPoint[];
}

export interface Topic {
  fr: string;
  cn: string;
}

export interface TopicCategory {
  id: string;
  name: string;
  icon: string;
  topics: Topic[];
}