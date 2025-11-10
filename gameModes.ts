/**
 * 2048: Game Modes Configuration
 * Описание различных режимов игры
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface GameMode {
  id: string;
  name: string;
  description: string;
  gridSize: number;
  targetTile: number;
  timeLimit?: number; // seconds, если undefined - без ограничения по времени
  moveLimit?: number; // если undefined - без ограничения по ходам
  specialRules?: string[]; // особые правила режима
  unlocked: boolean; // разблокирован ли режим для игрока
}

export interface ModeSettings {
  gridSize: number;
  targetTile: number;
  timeLimit?: number;
  moveLimit?: number;
  specialRules?: string[];
}

// ============================================================================
// GAME MODES CONFIGURATION
// ============================================================================

export const GAME_MODES: Record<string, GameMode> = {
  CLASSIC: {
    id: 'classic',
    name: 'Classic',
    description: 'Классический режим 2048: настраиваемый размер сетки, цель - создать плитку 2048',
    gridSize: 4, // по умолчанию
    targetTile: 2048,
    specialRules: [],
    unlocked: true,
    configurableOptions: ['gridSize']
  },

  ULTRA_CLASSIC: {
    id: 'ultra-classic',
    name: 'Ultra Classic',
    description: 'Классический режим с сеткой 5x5',
    gridSize: 5,
    targetTile: 2048,
    specialRules: [],
    unlocked: false
  },

  SPEED_RUN: {
    id: 'speed-run',
    name: 'Speed Run',
    description: 'Создайте 2048 как можно быстрее! Ограничение по времени: 3 минуты',
    gridSize: 4,
    targetTile: 2048,
    timeLimit: 180,
    specialRules: ['time-limit'],
    unlocked: false
  },

  MOVES_LIMIT: {
    id: 'moves-limit',
    name: 'Moves Challenge',
    description: 'Создайте 1024 за 30 ходов или меньше',
    gridSize: 4,
    targetTile: 1024,
    moveLimit: 30,
    specialRules: ['move-limit'],
    unlocked: false
  },

  REVERSI: {
    id: 'reversi',
    name: 'Reversi',
    description: 'Цель - получить минимально возможное значение на поле',
    gridSize: 4,
    targetTile: 2,
    specialRules: ['reverse-goal'],
    unlocked: false
  },

  FUSION: {
    id: 'fusion',
    name: 'Fusion',
    description: 'Мини-игры появляются каждый N ходов, усложняя игру',
    gridSize: 4,
    targetTile: 2048,
    specialRules: ['mini-games'],
    unlocked: false
  },

  ENDLESS: {
    id: 'endless',
    name: 'Endless',
    description: 'Игра без цели - просто продолжайте объединять плитки как можно дольше',
    gridSize: 4,
    targetTile: Infinity,
    specialRules: ['no-goal'],
    unlocked: false
  },

  TERROR: {
    id: 'terror',
    name: 'Terror Mode',
    description: 'Карта уменьшается с каждым ходом, пока не останется 2x2',
    gridSize: 8,
    targetTile: 2048,
    specialRules: ['shrinking-grid'],
    unlocked: false
  },

  TIME_ATTACK: {
    id: 'time-attack',
    name: 'Time Attack',
    description: 'Бесконечный режим: неограниченные плитки с бонусами времени за высокие значения',
    gridSize: 4,
    targetTile: Infinity, // Бесконечный режим
    specialRules: ['unlimited-tiles', 'time-bonuses', 'dynamic-difficulty'],
    unlocked: false, //временно отключен до реализации
    configurableOptions: ['gridSize']
  },

  CLASSIC_INFINITE: {
    id: 'classic-infinite',
    name: 'Classic Infinite',
    description: 'Классический режим 4x4 без цели - создавайте как можно более высокие плитки',
    gridSize: 4,
    targetTile: Infinity, // Бесконечный режим
    specialRules: ['no-win-condition'],
    unlocked: true
  }
};

// ============================================================================
// DEFAULT MODE
// ============================================================================

export const DEFAULT_MODE: GameMode = GAME_MODES.CLASSIC;

// ============================================================================
// MODE UTILITIES
// ============================================================================

export function getUnlockedModes(): GameMode[] {
  return Object.values(GAME_MODES).filter(mode => mode.unlocked);
}

export function getModeById(id: string): GameMode | undefined {
  return GAME_MODES[id.toUpperCase()];
}

export function isModeUnlocked(id: string): boolean {
  const mode = getModeById(id);
  return mode ? mode.unlocked : false;
}