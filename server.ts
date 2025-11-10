/**
 * 2048: Infinite Run - Reddit Devvit Server Endpoints
 * Handles player persistence, rankings, and game data
 */

import { Router } from "express";
import { RedisClient } from "@devvit/server-ai";

const router = Router();

// ============================================================================
// TYPES
// ============================================================================

interface PlayerProfile {
  userId: string;
  username: string;
  gridPoints: number;
  unlockedPerks: string[];
  unlockedClasses: string[];
  totalRuns: number;
  bestScore: number;
  createdAt: number;
  lastPlayedAt: number;
}

interface GameRun {
  runId: string;
  userId: string;
  className: string;
  finalScore: number;
  highestTile: number;
  gridPoints: number;
  movesCount: number;
  completedAt: number;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getPlayerKey(userId: string): string {
  return `player:${userId}`;
}

function getRunsKey(userId: string): string {
  return `runs:${userId}`;
}

function getLeaderboardKey(): string {
  return "leaderboard:global";
}

// ============================================================================
// PLAYER ENDPOINTS
// ============================================================================

/**
 * GET /api/player/:userId
 * Retrieve player profile
 */
router.get("/api/player/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const redis = req.app.get("redis") as RedisClient;

    const playerData = await redis.get(getPlayerKey(userId));

    if (!playerData) {
      // Create new player profile
      const newProfile: PlayerProfile = {
        userId,
        username: `Player_${userId.slice(0, 6)}`,
        gridPoints: 0,
        unlockedPerks: ["twos_are_fours", "swap_tiles"],
        unlockedClasses: ["starter"],
        totalRuns: 0,
        bestScore: 0,
        createdAt: Date.now(),
        lastPlayedAt: Date.now(),
      };

      await redis.set(getPlayerKey(userId), JSON.stringify(newProfile), {
        ex: 365 * 24 * 60 * 60, // 1 year TTL
      });

      return res.json(newProfile);
    }

    const profile: PlayerProfile = JSON.parse(playerData);
    profile.lastPlayedAt = Date.now();

    await redis.set(getPlayerKey(userId), JSON.stringify(profile), {
      ex: 365 * 24 * 60 * 60,
    });

    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve player profile" });
  }
});

/**
 * POST /api/player/:userId/run
 * Submit completed game run
 * Constraints: Max 4MB payload, 30s timeout, 10MB response
 */
router.post("/api/player/:userId/run", async (req, res) => {
  try {
    const { userId } = req.params;
    const { className, finalScore, highestTile, movesCount } = req.body;

    // Validate input size (max payload ~4MB)
    if (JSON.stringify(req.body).length > 4 * 1024 * 1024) {
      return res.status(413).json({ error: "Payload too large" });
    }

    const redis = req.app.get("redis") as RedisClient;

    // Get player profile
    const playerData = await redis.get(getPlayerKey(userId));
    const profile: PlayerProfile = playerData
      ? JSON.parse(playerData)
      : createNewProfile(userId);

    // Calculate grid points based on score and highest tile
    const gridPoints = Math.floor(finalScore / 10) + highestTile / 256;

    // Update profile
    profile.gridPoints += gridPoints;
    profile.totalRuns++;
    profile.bestScore = Math.max(profile.bestScore, finalScore);
    profile.lastPlayedAt = Date.now();

    // Check for perk unlocks (tier-based system)
    unlockPerksIfEligible(profile, finalScore, highestTile);

    // Save updated profile
    await redis.set(getPlayerKey(userId), JSON.stringify(profile), {
      ex: 365 * 24 * 60 * 60,
    });

    // Record run for history
    const runRecord: GameRun = {
      runId: `run_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId,
      className,
      finalScore,
      highestTile,
      gridPoints: Math.floor(gridPoints),
      movesCount,
      completedAt: Date.now(),
    };

    // Add to player's run history (keep last 100 runs)
    const runsKey = getRunsKey(userId);
    const runsData = await redis.get(runsKey);
    const runs: GameRun[] = runsData ? JSON.parse(runsData) : [];
    runs.push(runRecord);
    if (runs.length > 100) runs.shift();

    await redis.set(runsKey, JSON.stringify(runs), {
      ex: 365 * 24 * 60 * 60,
    });

    // Update global leaderboard (top 100)
    await updateLeaderboard(redis, userId, profile.bestScore);

    res.json({
      success: true,
      gridPointsEarned: Math.floor(gridPoints),
      totalGridPoints: profile.gridPoints,
      newUnlockedPerks: getNewlyUnlockedPerks(profile),
      newUnlockedClasses: getNewlyUnlockedClasses(profile),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to submit game run" });
  }
});

/**
 * GET /api/player/:userId/runs
 * Retrieve player's recent runs (paginated)
 */
router.get("/api/player/:userId/runs", async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const redis = req.app.get("redis") as RedisClient;
    const runsData = await redis.get(getRunsKey(userId));
    const runs: GameRun[] = runsData ? JSON.parse(runsData) : [];

    // Reverse to show most recent first
    const paginated = runs.reverse().slice(offset, offset + limit);

    res.json({
      runs: paginated,
      total: runs.length,
      offset,
      limit,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve runs" });
  }
});

// ============================================================================
// LEADERBOARD ENDPOINTS
// ============================================================================

/**
 * GET /api/leaderboard/global
 * Retrieve global leaderboard (top 100 players)
 */
router.get("/api/leaderboard/global", async (req, res) => {
  try {
    const redis = req.app.get("redis") as RedisClient;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    const leaderboardData = await redis.get(getLeaderboardKey());
    const leaderboard: Array<{
      userId: string;
      username: string;
      bestScore: number;
      totalRuns: number;
    }> = leaderboardData ? JSON.parse(leaderboardData) : [];

    res.json({
      leaderboard: leaderboard.slice(0, limit),
      total: leaderboard.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve leaderboard" });
  }
});

/**
 * GET /api/leaderboard/weekly
 * Retrieve weekly leaderboard
 */
router.get("/api/leaderboard/weekly", async (req, res) => {
  try {
    const redis = req.app.get("redis") as RedisClient;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    // Weekly leaderboard is reset every Sunday UTC
    const weekKey = `leaderboard:weekly:${Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000))}`;
    const weeklyData = await redis.get(weekKey);
    const leaderboard: Array<{
      userId: string;
      username: string;
      weekScore: number;
    }> = weeklyData ? JSON.parse(weeklyData) : [];

    res.json({
      leaderboard: leaderboard.slice(0, limit),
      total: leaderboard.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve weekly leaderboard" });
  }
});

// ============================================================================
// PERK UNLOCK ENDPOINTS
// ============================================================================

/**
 * POST /api/perks/unlock
 * Unlock a perk using grid points
 */
router.post("/api/perks/unlock", async (req, res) => {
  try {
    const { userId, perkId } = req.body;

    if (!userId || !perkId) {
      return res.status(400).json({ error: "Missing userId or perkId" });
    }

    const redis = req.app.get("redis") as RedisClient;
    const playerData = await redis.get(getPlayerKey(userId));

    if (!playerData) {
      return res.status(404).json({ error: "Player not found" });
    }

    const profile: PlayerProfile = JSON.parse(playerData);

    // Check if perk is already unlocked
    if (profile.unlockedPerks.includes(perkId)) {
      return res.status(400).json({ error: "Perk already unlocked" });
    }

    // Get perk cost (placeholder - would come from perk definitions)
    const perkCost = getPerkCost(perkId);

    if (profile.gridPoints < perkCost) {
      return res.status(400).json({
        error: "Insufficient grid points",
        required: perkCost,
        current: profile.gridPoints,
      });
    }

    profile.gridPoints -= perkCost;
    profile.unlockedPerks.push(perkId);

    await redis.set(getPlayerKey(userId), JSON.stringify(profile), {
      ex: 365 * 24 * 60 * 60,
    });

    res.json({
      success: true,
      perkId,
      remainingGridPoints: profile.gridPoints,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to unlock perk" });
  }
});

/**
 * POST /api/classes/unlock
 * Unlock a game class using grid points
 */
router.post("/api/classes/unlock", async (req, res) => {
  try {
    const { userId, classId } = req.body;

    if (!userId || !classId) {
      return res.status(400).json({ error: "Missing userId or classId" });
    }

    const redis = req.app.get("redis") as RedisClient;
    const playerData = await redis.get(getPlayerKey(userId));

    if (!playerData) {
      return res.status(404).json({ error: "Player not found" });
    }

    const profile: PlayerProfile = JSON.parse(playerData);

    // Check if class is already unlocked
    if (profile.unlockedClasses.includes(classId)) {
      return res.status(400).json({ error: "Class already unlocked" });
    }

    // Get class cost
    const classCost = getClassCost(classId);

    if (profile.gridPoints < classCost) {
      return res.status(400).json({
        error: "Insufficient grid points",
        required: classCost,
        current: profile.gridPoints,
      });
    }

    profile.gridPoints -= classCost;
    profile.unlockedClasses.push(classId);

    await redis.set(getPlayerKey(userId), JSON.stringify(profile), {
      ex: 365 * 24 * 60 * 60,
    });

    res.json({
      success: true,
      classId,
      remainingGridPoints: profile.gridPoints,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to unlock class" });
  }
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function createNewProfile(userId: string): PlayerProfile {
  return {
    userId,
    username: `Player_${userId.slice(0, 6)}`,
    gridPoints: 0,
    unlockedPerks: ["twos_are_fours", "swap_tiles"],
    unlockedClasses: ["starter"],
    totalRuns: 0,
    bestScore: 0,
    createdAt: Date.now(),
    lastPlayedAt: Date.now(),
  };
}

function unlockPerksIfEligible(
  profile: PlayerProfile,
  finalScore: number,
  highestTile: number
): void {
  // Tier-based perk unlocks based on highest tile
  const perkUnlocks: Record<number, string> = {
    256: "chain_reaction",
    512: "clear_low",
    1024: "second_chance",
    2048: "compression",
    4096: "extra_spawn",
  };

  for (const [tile, perkId] of Object.entries(perkUnlocks)) {
    if (
      highestTile >= parseInt(tile) &&
      !profile.unlockedPerks.includes(perkId)
    ) {
      profile.unlockedPerks.push(perkId);
    }
  }
}

function getNewlyUnlockedPerks(profile: PlayerProfile): string[] {
  // This would track what was unlocked in this run
  // Implementation would require comparing before/after state
  return [];
}

function getNewlyUnlockedClasses(profile: PlayerProfile): string[] {
  return [];
}

function getPerkCost(perkId: string): number {
  const costs: Record<string, number> = {
    chain_reaction: 300,
    clear_low: 400,
    second_chance: 500,
    compression: 600,
    extra_spawn: 700,
    fixed_tiles: 200,
    tile_magnet: 350,
  };
  return costs[perkId] || 500;
}

function getClassCost(classId: string): number {
  const costs: Record<string, number> = {
    starter: 0,
    advanced: 500,
    hardcore: 1500,
    greed_run: 2000,
  };
  return costs[classId] || 1000;
}

async function updateLeaderboard(
  redis: RedisClient,
  userId: string,
  score: number
): Promise<void> {
  const key = getLeaderboardKey();
  const data = await redis.get(key);
  const leaderboard: Array<{
    userId: string;
    username: string;
    bestScore: number;
    totalRuns: number;
  }> = data ? JSON.parse(data) : [];

  // Update or add entry
  const idx = leaderboard.findIndex((e) => e.userId === userId);
  if (idx >= 0) {
    leaderboard[idx].bestScore = Math.max(leaderboard[idx].bestScore, score);
  } else {
    leaderboard.push({
      userId,
      username: `Player_${userId.slice(0, 6)}`,
      bestScore: score,
      totalRuns: 1,
    });
  }

  // Sort and keep top 100
  leaderboard.sort((a, b) => b.bestScore - a.bestScore);
  const top100 = leaderboard.slice(0, 100);

  await redis.set(key, JSON.stringify(top100), {
    ex: 365 * 24 * 60 * 60,
  });
}

export default router;
