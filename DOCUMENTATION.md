# 2048 Terminal Edition - Documentation

## Table of Contents
1. [Introduction](#introduction)
2. [Game Overview](#game-overview)
3. [Visual Style](#visual-style)
4. [Gameplay](#gameplay)
5. [Controls](#controls)
6. [Features](#features)
7. [Technical Implementation](#technical-implementation)
8. [File Structure](#file-structure)

## Introduction

The 2048 Terminal Edition is a classic implementation of the popular 2048 puzzle game with a unique terminal/console aesthetic. The game recreates the nostalgic feeling of playing in a text-based terminal environment while maintaining the core mechanics of the original 2048 game.

## Game Overview

The game is played on a 4x4 grid where players move numbered tiles to combine them and create a tile with the number 2048. Tiles slide in the direction of the player's input until they hit another tile or the edge of the grid. When two tiles with the same number collide, they merge into a single tile with the combined value.

## Visual Style

The game implements a strict terminal/console aesthetic with the following design principles:

- **Color Scheme**: 
  - Background: Strict black (#000000)
  - Text/Elements: Bright salad/green (#A9F34D)
  - Optional: Very dark gray (#333333) for inactive elements

- **Typography**: Monospace font ("Courier New") to imitate terminal output

- **Visual Effects**:
  - Subtle scanline effect for CRT terminal feel
  - Text-based borders using ASCII characters
  - Fast "terminal-like" animations
  - Glitch effect for high-value tiles (1024+)

- **UI Elements**:
  - All buttons and panels have bracket-style labels: [BUTTON TEXT]
  - Terminal-style indicators and messages
  - Data-block appearance for tiles without 3D effects

## Gameplay

### Core Mechanics
1. The game starts with two tiles (value 2 or 4) on a 4x4 grid
2. Players can move tiles in four directions: up, down, left, right
3. Tiles slide until they hit another tile or the grid edge
4. When two tiles with the same number collide, they merge into one tile with their sum
5. After each move, a new tile (2 or 4) appears in a random empty position
6. The game ends when the grid is full and no more moves are possible
7. The player wins when a tile with the value 2048 is created

### Scoring
- Points are earned by merging tiles (value of the merged tile)
- Highest tile value achieved during the game is tracked
- Best score is preserved between game sessions

### Win Condition
The game is won when the player creates a tile with the value 2048.

### Lose Condition
The game is lost when the grid is full and there are no more valid moves available.

## Controls

### Keyboard Controls
- **Arrow Keys**: Move tiles in the corresponding direction
- **Use arrow keys to slide tiles up, down, left, or right**

### Mouse Controls
- **Drag**: Move tiles by dragging them in the desired direction
- **Use mouse drag to move tiles**

### Game Menu Controls
- **[START GAME]**: Begin a new game
- **[NEW GAME]**: Start a new game during gameplay
- **[MAIN MENU]**: Return to the main menu
- **[UNDO]**: Undo the last move (when available)

## Features

### Core Features
1. **Classic 2048 Gameplay**: Pure implementation of the original 2048 mechanics without additional complexities
2. **Terminal Aesthetic**: Authentic terminal/console look and feel
3. **Score Tracking**: Real-time score and highest tile display
4. **Best Score Memory**: Preserves the player's best score
5. **Undo Functionality**: Ability to undo the last move
6. **Win/Loss Detection**: Automatic detection of win and loss conditions

### Visual Features
1. **Monospace Typography**: Authentic terminal appearance
2. **ASCII-Style Borders**: Character-based frame elements
3. **Glitch Effects**: Special visual effects for high-value tiles
4. **Scanline Overlay**: CRT terminal visual effect
5. **Data-Block Tiles**: Tiles appear as terminal data rather than physical objects
6. **Fast Animations**: Quick "terminal-like" tile movements

### UI Features
1. **Bracket-Style Labels**: All UI elements use [LABEL] format
2. **Game Information Panel**: Shows game instructions and information
3. **Game Over Overlay**: Terminal-styled game completion screen
4. **Responsive Design**: Adapts to different screen sizes

## Technical Implementation

### Architecture
The game is implemented as a single HTML file with embedded CSS and JavaScript. It follows a component-based architecture with separate functions for game logic and UI rendering.

### Game State
The game state is managed in a single `gameState` object that contains:
- `grid`: Current game board with tiles
- `playerProfile`: Player-specific data (best score)
- `history`: History of previous game states for undo functionality

### Game Loop
1. Player inputs move direction (keyboard or mouse)
2. Game validates and processes the move
3. New tile is generated at random position
4. Win/lose conditions are checked
5. UI is updated to reflect new state

### Key Functions
- `createNewGrid()`: Initializes a new game grid
- `move()`: Processes a player move in the specified direction
- `renderGrid()`: Updates the visual representation of the game board
- `renderUI()`: Updates score and other UI elements
- `hasMoveAvailable()`: Checks if any valid moves remain
- `startNewGame()`: Begins a new game session

### Algorithms
The core game logic implements the sliding and merging mechanics:
1. **Line Processing**: Tiles are processed row by row or column by column
2. **Compression**: Tiles slide to the edge in the move direction
3. **Merging**: Adjacent tiles with the same value are combined
4. **Positioning**: Merged tiles are repositioned correctly

### Performance Considerations
- Efficient tile rendering using dynamic CSS transforms
- Optimized move processing with minimal DOM operations
- Memory management through limited history storage

## File Structure

The project consists of a single HTML file that contains all necessary components:

- `index.html`: Main game file containing HTML structure, CSS styles, and JavaScript logic
- `DOCUMENTATION.md`: Documentation file (this file)
- `game.ts`: Game engine implementation (if available in the project)
- `server.ts`: Server-side implementation (if available)
- `package.json`: Node.js package configuration (if applicable)
- `tsconfig.json`: TypeScript configuration (if applicable)

### HTML Structure
1. **HTML Head**: Contains metadata and CSS styles
2. **HTML Body**: Contains the game UI structure
3. **JavaScript Module**: Implements game logic and UI management

### CSS Classes
- `.grid`: Main game grid container
- `.tile`: Individual game tile elements
- `.panel`: UI panel containers
- `.btn`: Button elements
- `.header`: Game header information
- `.overlay`: Game completion overlay

### JavaScript Components
- **Game State Management**: Variables and functions for state tracking
- **Game Engine**: Core logic for tile movement and merging
- **UI Rendering**: Functions to update visual elements
- **Input Handling**: Event listeners for keyboard and mouse input
- **Game Initialization**: Setup and initialization code