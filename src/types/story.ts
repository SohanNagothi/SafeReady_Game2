export type DialogueType = 'narration' | 'speech' | 'thought' | 'prompt' | 'consequence' | 'system';

export interface DialogueLine {
  type: DialogueType;
  character?: string;
  text: string;
}

export type ChoiceType = 'bad' | 'medium' | 'good' | 'mb' | 'mc';

export interface Choice {
  title: string;
  description: string;
  type?: ChoiceType;
  destination: string;
  rp?: number;
}

export interface StoryNode {
  image?: string;
  title?: string;
  sceneTitle?: string;
  dialogue: DialogueLine[];
  choices?: Choice[];
  rp?: number;
  rollbackTo?: string;
  next?: string;
  nextScene?: string;
  triggerCondition?: string;
  episodeComplete?: boolean;
  unlocks?: string;
  hiddenVariables?: Record<string, unknown>;
}

export interface Scene {
  id: string;
  sceneTitle: string;
  type?: 'conclusion';
  conclusionType?: 'score_based' | 'fixed';
  nodes: Record<string, StoryNode>;
}

export interface EpisodeData {
  disaster: string;
  episodeNumber: number;
  title: string;
  structure: 'legacy' | 'standard';
  characters: string[];
  scenes: Scene[];
}

export interface DisasterInfo {
  id: string;
  name: string;
  icon: string;
  accent: string;
  locked: boolean;
  episodes: { number: number; title: string; file?: string }[];
}

export interface ProgressState {
  unlockedDisasters: string[];
  unlockedEpisodes: Record<string, number[]>; // disasterId -> episode numbers unlocked
  completedEpisodes: Record<string, number[]>;
  highestRP: Record<string, number>; // key: disasterId-episodeNumber
  totalRP: number;
  lastChoices: Record<string, { good: number; medium: number; bad: number }>;
}
