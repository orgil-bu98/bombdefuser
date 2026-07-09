export enum ModuleType {
  WIRES = 'WIRES',
  KEYPAD = 'KEYPAD',
  SIMON = 'SIMON',
  CIPHER = 'CIPHER'
}

export interface BombConfig {
  serialNumber: string;
  batteries: number;
  hasFRK: boolean;
  hasCAR: boolean;
  hasSND: boolean;
}

export interface WireState {
  id: number;
  color: 'red' | 'blue' | 'yellow' | 'black' | 'white';
  isCut: boolean;
}

export interface KeypadButtonState {
  id: number;
  symbol: string;
  isPressed: boolean;
}

export interface SimonColorState {
  color: 'red' | 'blue' | 'yellow' | 'green';
  active: boolean;
}

export interface BombModule {
  id: string;
  type: ModuleType;
  name: string;
  isSolved: boolean;
}

export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  WON = 'WON',
  EXPLODED = 'EXPLODED'
}

export type GameDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
