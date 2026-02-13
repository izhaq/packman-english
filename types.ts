export enum GameStatus {
  START_SCREEN,
  PLAYING,
  LEVEL_COMPLETE,
  GAME_OVER,
  GAME_WON
}

export enum Difficulty {
  EASY = 2,
  MEDIUM = 3,
  HARD = 4
}

export type PlayerStyle = 'classic' | 'dragon';
export type GameThemeMode = 'light' | 'dark' | 'evil';

export interface Theme {
  background: string;
  wall: string;
  wallDark: string;
  text: string;
  isEvil?: boolean; // Flag for special rendering
}

export interface GameState {
  status: GameStatus;
  currentLevelIdx: number;
  score: number;
  lives: number;
  targetWord: string;
  collectedLetters: string[];
  hint: string;
  difficulty: Difficulty;
  levels: LevelConfig[]; 
  playerStyle: PlayerStyle;
  playerColor: string;
  gameTheme: GameThemeMode;
  lastReset?: number;
}

export interface LevelConfig {
  id: number;
  word: string;
  hint: string;
  emoji: string;
  map: string[]; // Grid representation
  enemySpeed: number;
  enemyCount: number;
  theme: Theme;
}

export interface Position {
  x: number;
  y: number;
}

export interface Entity {
  pos: Position;
  radius: number;
  update: (dt: number) => void;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export enum Direction {
  NONE,
  UP,
  DOWN,
  LEFT,
  RIGHT
}