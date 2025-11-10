# 2048: Infinite Run - Reddit Devvit Game

A roguelike-inspired version of 2048 with perks, curses, and meta-progression designed specifically for Reddit Devvit.

## Features

### Core Gameplay
- **Classic 2048 Mechanics**: Merge tiles to reach higher values
- **Drag-to-Swipe Controls**: Mouse-based movement optimized for web
- **Retro CRT Aesthetic**: Monochromatic terminal-style visuals with scanline effects
- **Multiple Grid Sizes**: 4x4 and 5x5 grids (+ custom sizes)

### Roguelike Elements

#### Perks (Special Abilities)
- **Passive Perks**: Always-on bonuses (Doubler, Abundance, Anchor)
- **Active Perks**: Player-triggered abilities with limited charges (Swap Master, Purge, Undo)
- **Trigger Perks**: Activate automatically on conditions (Chain Reaction)
- **Cursed Perks**: High-risk, high-reward options (Greed)

#### Curses (Negative Effects)
- **Inversion**: Reverse controls for 3 moves
- **Frozen Cell**: Lock a random tile for 5 moves
- **Tax**: Remove your highest tile
- **Duplicate**: Spawn unwanted tiles

#### Game Classes
- **Novice (4x4)**: Free starting class with Doubler perk
- **Explorer (4x4)**: 500 points - Chain Reaction + Swap Master
- **Hardcore (5x5)**: 1500 points - Undo + Compression
- **Greedy (4x4)**: 2000 points - Double score but spawn 1-tiles

### Meta-Progression

#### Currency: Grid Points
- Earned at end of run: `score / 10 + (highestTile / 256)`
- Used to unlock new perks and classes
- Persistent across runs

#### Unlocks
- **Perk Unlocks**: Costs vary (200-700 points)
- **Class Unlocks**: 500-2000 points each
- **Tier-Based Progression**: New perks unlock when reaching specific tile values (256, 512, 1024, etc.)

## Architecture

### File Structure

```
.
├── devvit.json          # Devvit app configuration
├── index.html           # Main UI (HTML/CSS/Vanilla JS)
├── game.ts              # Core game logic (pure TypeScript)
├── server.ts            # Devvit server endpoints
├── package.json         # Dependencies
└── README.md            # This file
```

### Game Logic Isolation

All game mechanics are implemented in `game.ts` as pure TypeScript, completely isolated from UI concerns:
- Grid system and tile mechanics
- Collision and merge detection
- Score calculation
- Game state management
- Perk/curse application

UI layer in `index.html` consumes this logic without modifying it.

### Devvit Compliance

✅ **30-second max timeout**: No long-running operations
✅ **4MB payload limit**: Game state serialization stays compact
✅ **No streaming/WebSockets**: All endpoints are stateless request/response
✅ **No external requests from client**: Backend handles all external calls
✅ **CSP compliance**: All resources are inline or from approved sources
✅ **Redis integration**: Player profiles and leaderboards via Redis

## Server Endpoints

### Player Management
- `GET /api/player/:userId` - Get player profile
- `POST /api/player/:userId/run` - Submit completed run
- `GET /api/player/:userId/runs` - Get run history

### Leaderboards
- `GET /api/leaderboard/global` - Top 100 global
- `GET /api/leaderboard/weekly` - Weekly rankings

### Unlocks
- `POST /api/perks/unlock` - Unlock a perk
- `POST /api/classes/unlock` - Unlock a class

## Visual Design

### Color Scheme
- **Background**: Dark green-black (#1f2f1f)
- **Text/Tiles**: Bright green (#a9f34d)
- **Secondary**: Muted green (#4a5a4a)

### Effects
- **Scanlines**: Horizontal lines mimicking CRT monitors
- **Bloom/Glow**: Tiles have green glow effect
- **Pulse**: 1024+ tiles pulse to indicate critical state
- **Animations**: 200ms merge/spawn animations

### Font
- Monospace (Courier New)
- Letter-spacing for retro feel
- Text-shadow for glow effect

## Input Handling

### Mouse Controls
1. **Drag-to-Move**: Click + drag in any direction to move tiles
   - Minimum 50px drag distance
   - Direction auto-detected (up/down/left/right)

2. **Perk Activation**: Right-click on perk icons (not yet implemented)

3. **Buttons**: New Game, Surrender

### Mobile (Optional Enhancement)
- Touch swipes automatically converted to drag events

## Performance Considerations

### Constraints
- Max grid update per move: ~25 tiles (4x4 or 5x5)
- Score updates: Incremental to avoid large re-renders
- State serialization: ~5KB per game state

### Optimization
- Minimal DOM updates (only changed tiles)
- CSS transforms for animations (GPU accelerated)
- Debounced re-renders on mouse moves
- Efficient tile positioning (inline styles)

## Development

### Setup
```bash
npm install
npm run dev  # Start Devvit local server
```

### Building
```bash
npm run build  # Compile TypeScript
```

### Testing
```bash
npm test
```

## Game Balance

### Score Progression
- 2→4: 4 points
- 4→8: 8 points
- 8→16: 16 points
- ...
- 1024→2048: 2048 points

### Perk Costs (Grid Points)
- Cheap (200-300): Basic passive perks
- Medium (400-600): Active perks with charges
- Expensive (700+): Powerful game-changers

### Difficulty Scaling
- Base game: 4x4 easy, 5x5 hard
- Curses can appear randomly after score thresholds
- High tile unlocks new content, not new difficulty

## Future Enhancements

- [ ] Co-op multiplayer games
- [ ] Daily challenges
- [ ] Perk synergy bonuses
- [ ] Animated tile effects
- [ ] Sound/haptic feedback
- [ ] Replay system
- [ ] Community challenges
- [ ] Trading/marketplace for perks

## Reddit Integration

This game is built as a Devvit web app and integrates with Reddit via:
- User authentication (automatic)
- Subreddit context awareness
- Shareable score posts
- Community leaderboards
- In-game Reddit mentions/shoutouts

## License

MIT
