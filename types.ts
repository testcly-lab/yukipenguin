
export enum PetType {
  PENGUIN = 'PENGUIN',
  TURTLE = 'TURTLE',
  CAT = 'CAT'
}

export enum GameState {
  INTRO = 'INTRO',
  CREATION = 'CREATION',
  PLAYING = 'PLAYING',
  SLEEPING = 'SLEEPING' // Special full-screen sleep mode
}

export interface PetStats {
  energy: number;      // 0-100 (Restored by Sleep/Food, spent by Activity)
  health: number;      // 0-100 (Increased by Food)
  hygiene: number;     // 0-100 (Increased by Bath)
  mood: number;        // 0-100 (Increased by Going Out)
  intelligence: number; // 0-100 (Increased by Study)
}

export interface PetData {
  name: string;
  type: PetType;
  level: number;
  stats: PetStats;
  ageDays: number;
  lastActionLog: string;
  isSleeping: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  actionType: 'EAT' | 'BATH' | 'OUT' | 'STUDY' | 'SLEEP' | 'LEVEL_UP';
  description: string;
  value?: number; // e.g. calories, minutes
}
