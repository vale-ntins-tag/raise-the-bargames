# Raise the BarGames

A board-game practice lab with 16 interactive drills. Try a move, see the reply, then rewind to compare alternatives. The five games are Tic-Tac-Toe, Connect Four, Battleship, Reversi, and Nim, plus a separate Monopoly tactics lab.

[Play the live demo](https://vale-ntins-tag.github.io/raise-the-bargames/)

## Try a drill

Start with **Connect Four → Why the middle?** Play column 4, then trace a winning line. Rewind and choose column 1. The bottom-center square is part of seven possible four-in-a-row lines, versus three at the edge.

## What is inside

| Game | What you can practice |
| --- | --- |
| Tic-Tac-Toe | Spot forks and check whether a move forces a win, draw, or loss against perfect play. |
| Connect Four | Count lines, block immediate threats, and set up two wins the opponent can't both stop. |
| Battleship | Compare search patterns and use a placement heat map to hunt a hidden fleet. |
| Reversi | Keep corners safe and pay attention to how many moves each player has. |
| Nim | Use XOR to find a winning move and test it against an optimal opponent. |
| Monopoly tactics | Compare trades and cash buffers, and count the odds of one dice roll. No full game simulation. |

The game engines are in `engines.ts`, the move coach in `coach.ts`, and the lesson positions and tutorial content in `content.ts` and `tutorials.ts`. The board and replay UI is in `App.tsx`. This is a client-side React and TypeScript project. There is no backend.

## Play or build

- The standalone build is `index.html`. Open it in a browser to play offline, or serve the repository root from any static host.
- To build from source, run `npm ci` and `npm run build` (Node.js 22 or later).
- Run `node ratings.test.mjs` to check ratings against the game engines.
- For GitHub Pages, choose a branch and the repository root as the publishing source. Routes use URL fragments, so individual games can be linked without server-side rewriting.

There is no account, multiplayer, or cross-session progress. Hints explain the idea first and reveal the exact move or shot only on a second tap. The Connect Four coach separates immediate tactics from a four-move search estimate. Battleship uses individual ship placements; any percentage is conditional on a single-ship model, not a whole-fleet hit probability.
## Move ratings

Every played move, shot, and Monopoly choice gets a rating with a short reason below the board. The scale is **Best → Excellent → Good → Inaccuracy → Mistake → Blunder**. Tied best choices get the same rating. A move can rate Best when all legal choices lead to the same unavoidable outcome.

Ratings use what was known before choosing, not what the bot happened to do next or whether a Battleship shot hit. Tic-Tac-Toe and Nim use exact analysis. Connect Four labels proven tactics separately from its four-move estimates. Reversi uses the drill goal or the practice bot's position heuristic. Battleship compares compatible ship placements or a conditional tactic, without passing the hidden fleet to the grader. Monopoly grades the decision against the scenario's goal and states the trade-off. These are game-specific rules, not Chess.com's point-loss model or a player rating.
