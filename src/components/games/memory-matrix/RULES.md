# Memory Matrix - Game Rules

## Overview
Memory Matrix is a memory/focus game played on a 3x3 grid. The goal is to track specific target cards as they move around the board.

## Logic & Mechanics

### Card Setup
-   **Grid**: 3x3 (9 cards total).
-   **Images**: Every card is assigned a unique image from a pool of 10 assets.
-   **Targets**: Specific cards (1-3 depending on level) are designated as "Targets". They are initially revealed with a **Purple Sparkle** overlay.
-   **Distractions**: Non-target cards are "Distractions". If revealed incorrectly, they show their image with a **Red X** overlay.

### Gameplay Loop
1.  **Memorize**: Targets are revealed. Player must memorize their images and positions.
2.  **Shuffle**: All cards flip face-down. Target cards move to new positions based on level rules.
3.  **Find**: Player must click the cards they believe are the targets.
    -   **Correct Click**: Card reveals its image + Purple Sparkle.
    -   **Wrong Click**: Card reveals its image + Red X. **Game Over (Reset to Level 1)**.

### Progression
-   **Rounds**: Player must win **5 rounds** to advance to the next level.
-   **Levels**:
    -   **Level 1**: 1 Target, 1 Move per target.
    -   **Level 2**: 1 Target, 2 Moves per target.
    -   **Level 3**: 2 Targets, 1 Move per target.
    -   **Level 4**: 2 Targets, 2 Moves per target.
    -   **Level 5**: 2 Targets, 3 Moves per target.
    -   **Level 6**: 3 Targets, 1 Move per target.
    -   **Level 7**: 3 Targets, 2 Moves per target.
    -   **Level 8**: 3 Targets, 3 Moves per target.

## Win/Loss Conditions
-   **Win Round**: Find all targets.
-   **Win Level**: Complete 5 rounds.
-   **Loss**: Click any non-target card. Resets to Level 1 immediately.
