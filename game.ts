/**
 * 2048: Infinite Run - Core Game Logic
 * Pure TypeScript implementation, isolated from UI
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export enum PerkType {
  PASSIVE = "PASSIVE",
  ACTIVE = "ACTIVE",
  TRIGGER = "TRIGGER",
  CURSED = "CURSED",
}

export enum Direction {
  UP = "UP",
  DOWN = "DOWN",
  LEFT = "LEFT",
  RIGHT = "RIGHT",
}

export interface Tile {
  id: number;
  value: number;
  x: number;
  y: number;
  isNew: boolean;
  isMerged: boolean;
  isLocked?: boolean;
}

export interface Grid {
  size: number;
  tiles: Tile[];
  score: number;
  highestTile: number;
  isGameOver: boolean;
}

export interface RunState {
  activePerks: Perk[];
  movesCount: number;
  activeCurses: Curse[];
  gridSize: number;
  baseGridPoints: number;
}

export interface Perk {
  id: string;
  name: string;
  description: string;
  type: PerkType;
  charges?: number;
  maxCharges?: number;
  applyEffect: (grid: Grid, state?: RunState) => Grid;
}

export interface Curse {
  id: string;
  name: string;
  duration: number;
  effect: (grid: Grid, state?: RunState) => Grid;
}

export interface PlayerProfile {
  gridPoints: number;
  unlockedPerks: string[];
  unlockedClasses: string[];
  totalRuns: number;
  bestScore: number;
}

export interface GameClass {
  id: string;
  name: string;
  startPerks: string[];
  gridSize: number;
  cost: number;
  description: string;
}

// ============================================================================
// GAME ENGINE
// ============================================================================

class Game2048 {
  private tileIdCounter = 0;

  /**
   * Initialize a new grid with specified size
   */
  createNewGrid(size: number = 4): Grid {
    const grid: Grid = {
      size,
      tiles: [],
      score: 0,
      highestTile: 0,
      isGameOver: false,
    };

    // Spawn 2 initial tiles
    this.spawnNewTile(grid);
    this.spawnNewTile(grid);

    return grid;
  }

  /**
   * Spawn a new tile at a random empty position
   */
  spawnNewTile(grid: Grid, value?: number): Grid {
    const emptyPositions = this.getEmptyPositions(grid);

    if (emptyPositions.length === 0) {
      // Check if game is over
      if (!this.hasMoveAvailable(grid)) {
        grid.isGameOver = true;
      }
      return grid;
    }

    const randomPos = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    const tileValue = value ?? (Math.random() < 0.9 ? 2 : 4);

    const newTile: Tile = {
      id: this.tileIdCounter++,
      value: tileValue,
      x: randomPos.x,
      y: randomPos.y,
      isNew: true,
      isMerged: false,
    };

    grid.tiles.push(newTile);
    return grid;
  }

  /**
   * Get all empty positions on the grid
   */
  private getEmptyPositions(grid: Grid): Array<{ x: number; y: number }> {
    const occupied = new Set(grid.tiles.map((t) => `${t.x},${t.y}`));
    const empty: Array<{ x: number; y: number }> = [];

    for (let x = 0; x < grid.size; x++) {
      for (let y = 0; y < grid.size; y++) {
        if (!occupied.has(`${x},${y}`)) {
          empty.push({ x, y });
        }
      }
    }

    return empty;
  }

  /**
   * Execute a move in the specified direction
   */
  move(grid: Grid, direction: Direction): { grid: Grid; moved: boolean; merged: boolean } {
    const originalState = JSON.stringify(grid.tiles);
    let moved = false;
    let merged = false;

    const lines = this.getLines(grid, direction);

    for (const line of lines) {
      const result = this.slideLine(line, direction);
      moved = moved || result.moved;
      merged = merged || result.merged;
    }

    const newState = JSON.stringify(grid.tiles);
    const actuallyMoved = originalState !== newState;

    return { grid, moved: actuallyMoved, merged };
  }

  /**
   * Get lines of tiles based on direction
   */
  private getLines(
    grid: Grid,
    direction: Direction
  ): Tile[][] {
    const lines: Tile[][] = [];

    if (direction === Direction.UP || direction === Direction.DOWN) {
      for (let x = 0; x < grid.size; x++) {
        const column = grid.tiles.filter((t) => t.x === x).sort((a, b) => a.y - b.y);
        lines.push(direction === Direction.DOWN ? column.reverse() : column);
      }
    } else {
      for (let y = 0; y < grid.size; y++) {
        const row = grid.tiles.filter((t) => t.y === y).sort((a, b) => a.x - b.x);
        lines.push(direction === Direction.RIGHT ? row.reverse() : row);
      }
    }

    return lines;
  }

  /**
   * Slide and merge a line of tiles
   */
  private slideLine(
    line: Tile[],
    direction: Direction
  ): { moved: boolean; merged: boolean } {
    if (line.length === 0) return { moved: false, merged: false };

    let moved = false;
    let merged = false;

    // Remove locked tiles from processing
    const unlockedTiles = line.filter((t) => !t.isLocked);
    const lockedTiles = line.filter((t) => t.isLocked);

    // Compact unlockedTiles
    const compacted: Tile[] = [];
    for (const tile of unlockedTiles) {
      if (compacted.length === 0 || compacted[compacted.length - 1].value !== tile.value) {
        compacted.push({ ...tile });
      } else {
        // Merge
        const lastTile = compacted[compacted.length - 1];
        lastTile.value *= 2;
        lastTile.isMerged = true;
        merged = true;
        // Don't add the current tile, it's merged into the last one
      }
    }

    // Reposition tiles
    const isHorizontal = direction === Direction.LEFT || direction === Direction.RIGHT;
    const isReverse = direction === Direction.RIGHT || direction === Direction.DOWN;

    compacted.forEach((tile, index) => {
      if (isHorizontal) {
        const newX = isReverse ? line[0].y - index : index;
        if (tile.x !== newX) moved = true;
        tile.x = newX;
      } else {
        const newY = isReverse ? line[0].x - index : index;
        if (tile.y !== newY) moved = true;
        tile.y = newY;
      }
      tile.isNew = false;
    });

    return { moved, merged };
  }

  /**
   * Check if any moves are available
   */
  private hasMoveAvailable(grid: Grid): boolean {
    // Check if empty cell exists
    if (this.getEmptyPositions(grid).length > 0) return true;

    // Check if any adjacent tiles can merge
    for (const tile of grid.tiles) {
      const adjacent = grid.tiles.filter(
        (t) =>
          (Math.abs(t.x - tile.x) === 1 && t.y === tile.y) ||
          (Math.abs(t.y - tile.y) === 1 && t.x === tile.x)
      );

      if (adjacent.some((t) => t.value === tile.value)) return true;
    }

    return false;
  }

  /**
   * Calculate score from merged tiles
   */
  updateScore(grid: Grid, mergeValue: number): Grid {
    grid.score += mergeValue;
    grid.highestTile = Math.max(grid.highestTile, mergeValue);
    return grid;
  }
}

// ============================================================================
// PERK SYSTEM
// ============================================================================

export const PERKS_POOL: Record<string, Perk> = {
  TWOS_ARE_FOURS: {
    id: "twos_are_fours",
    name: "Doubler",
    description: "New tiles always spawn as 4 instead of 2",
    type: PerkType.PASSIVE,
    applyEffect: (grid: Grid) => {
      // Applied during spawn
      return grid;
    },
  },

  SWAP_TILES: {
    id: "swap_tiles",
    name: "Swap Master",
    description: "Swap any two tiles on the board",
    type: PerkType.ACTIVE,
    charges: 3,
    maxCharges: 3,
    applyEffect: (grid: Grid) => {
      // Applied manually via UI
      return grid;
    },
  },

  GREED: {
    id: "greed",
    name: "Greed (Cursed)",
    description: "Double score gain, but spawn unmergeable 1-tiles",
    type: PerkType.CURSED,
    applyEffect: (grid: Grid) => {
      grid.score *= 2;
      return grid;
    },
  },

  CHAIN_REACTION: {
    id: "chain_reaction",
    name: "Chain Reaction",
    description: "Successive merges in one move double the final value",
    type: PerkType.TRIGGER,
    applyEffect: (grid: Grid) => {
      // Applied during move processing
      return grid;
    },
  },

  TILE_MAGNET: {
    id: "tile_magnet",
    name: "Magnet",
    description: "Attract low-value tiles toward merged tiles",
    type: PerkType.PASSIVE,
    applyEffect: (grid: Grid) => {
      return grid;
    },
  },

  SECOND_CHANCE: {
    id: "second_chance",
    name: "Second Chance",
    description: "Undo last move once per run",
    type: PerkType.ACTIVE,
    charges: 1,
    maxCharges: 1,
    applyEffect: (grid: Grid) => {
      return grid;
    },
  },

  CLEAR_LOW: {
    id: "clear_low",
    name: "Purge",
    description: "Remove all tiles with value ≤ 4",
    type: PerkType.ACTIVE,
    charges: 2,
    maxCharges: 2,
    applyEffect: (grid: Grid) => {
      grid.tiles = grid.tiles.filter((t) => t.value > 4);
      return grid;
    },
  },

  COMPRESSION: {
    id: "compression",
    name: "Compression",
    description: "Reduce grid size by 1 (4x4 → 3x3, 5x5 → 4x4)",
    type: PerkType.ACTIVE,
    charges: 1,
    maxCharges: 1,
    applyEffect: (grid: Grid) => {
      if (grid.size > 2) {
        grid.size--;
        grid.tiles = grid.tiles.filter((t) => t.x < grid.size && t.y < grid.size);
      }
      return grid;
    },
  },

  EXTRA_SPAWN: {
    id: "extra_spawn",
    name: "Abundance",
    description: "Spawn 2 tiles instead of 1",
    type: PerkType.PASSIVE,
    applyEffect: (grid: Grid) => {
      // Applied during spawn
      return grid;
    },
  },

  FIXED_TILES: {
    id: "fixed_tiles",
    name: "Anchor",
    description: "Random tile becomes locked and cannot move",
    type: PerkType.PASSIVE,
    applyEffect: (grid: Grid) => {
      if (grid.tiles.length > 0) {
        const randomTile = grid.tiles[Math.floor(Math.random() * grid.tiles.length)];
        randomTile.isLocked = true;
      }
      return grid;
    },
  },
};

// ============================================================================
// CURSE SYSTEM
// ============================================================================

export const CURSES_POOL: Record<string, Curse> = {
  INVERSION: {
    id: "inversion",
    name: "Inversion",
    duration: 3,
    effect: (grid: Grid) => {
      // Direction mapping would be handled in UI
      return grid;
    },
  },

  FROZEN_CELL: {
    id: "frozen_cell",
    name: "Frozen Cell",
    duration: 5,
    effect: (grid: Grid) => {
      if (grid.tiles.length > 0) {
        const randomTile = grid.tiles[Math.floor(Math.random() * grid.tiles.length)];
        randomTile.isLocked = true;
      }
      return grid;
    },
  },

  TAX: {
    id: "tax",
    name: "Tax",
    duration: 1,
    effect: (grid: Grid) => {
      const largesTiles = grid.tiles.filter((t) => t.value >= 64).sort((a, b) => b.value - a.value);
      if (largesTiles.length > 0) {
        grid.tiles = grid.tiles.filter((t) => t.id !== largesTiles[0].id);
      }
      return grid;
    },
  },

  DUPLICATE: {
    id: "duplicate",
    name: "Duplicate",
    duration: 2,
    effect: (grid: Grid) => {
      if (grid.tiles.length > 0) {
        const randomTile = grid.tiles[Math.floor(Math.random() * grid.tiles.length)];
        const newTile: Tile = {
          id: Math.random() * 1000000,
          value: randomTile.value,
          x: (randomTile.x + 1) % grid.size,
          y: randomTile.y,
          isNew: true,
          isMerged: false,
        };
        grid.tiles.push(newTile);
      }
      return grid;
    },
  },
};

// ============================================================================
// GAME CLASSES
// ============================================================================

export const GAME_CLASSES: Record<string, GameClass> = {
  STARTER: {
    id: "starter",
    name: "Novice",
    startPerks: ["twos_are_fours"],
    gridSize: 4,
    cost: 0,
    description: "Classic 4x4 start with basic bonuses",
  },

  ADVANCED: {
    id: "advanced",
    name: "Explorer",
    startPerks: ["chain_reaction", "swap_tiles"],
    gridSize: 4,
    cost: 500,
    description: "Unlock more complex mechanics",
  },

  HARDCORE: {
    id: "hardcore",
    name: "Hardcore",
    startPerks: ["second_chance", "compression"],
    gridSize: 5,
    cost: 1500,
    description: "5x5 grid with defensive perks",
  },

  GREED_RUN: {
    id: "greed_run",
    name: "Greedy",
    startPerks: ["greed", "extra_spawn"],
    gridSize: 4,
    cost: 2000,
    description: "High risk, high reward",
  },
};

// ============================================================================
// EXPORTS
// ============================================================================

export function createGame(): Game2048 {
  return new Game2048();
}

export const GameEngine = {
  createNewGrid: (size?: number) => new Game2048().createNewGrid(size),
  move: (game: Game2048, grid: Grid, direction: Direction) =>
    game.move(grid, direction),
  spawnNewTile: (game: Game2048, grid: Grid, value?: number) =>
    game.spawnNewTile(grid, value),
};
