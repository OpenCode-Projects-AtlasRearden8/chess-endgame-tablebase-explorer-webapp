# Getting Started with the Chess Endgame Explorer

This comprehensive guide walks you through every step of installing, running, and using the **Chess Endgame Explorer** — a local-first, offline-capable web application built by Asdale Dynamics, LLC (ASDALE DYNAMICS) for beginner chess learners who want to explore fundamental endgames without needing an internet connection, a cloud service, or any account registration. The app runs entirely offline — no CDN, no game assets, no API keys required unless you choose to enable optional AI suggestions via a local Ollama server or any OpenAI-compatible endpoint.

## Table of Contents

1. [Prerequisites and What You Need](#prerequisites-and-what-you-need)
2. [Running the App Locally](#running-the-app-locally)
3. [Understanding the Board and Interface](#understanding-the-board-and-interface)
4. [How to Use the FEN Position Probe](#how-to-use-the-fen-position-probe)
5. [First Position Probes and Example Sessions](#first-position-probes-and-example-sessions)
6. [Configuring Search Depth for Mate Finding](#configuring-search-depth-for-mate-finding)
7. [Interpreting Results: Side to Move, Distance to Mate, and Best Moves](#interpreting-results-side-to-move-distance-to-mate-and-best-moves)
8. [Troubleshooting Common Issues](#troubleshooting-common-issues)
9. [Next Steps: Practice and AI Features](#next-steps-practice-and-ai-features)

## Prerequisites and What You Need

Before you begin, ensure you have the following minimal requirements:

- **A modern web browser**: Google Chrome (version 90+), Mozilla Firefox (88+), Microsoft Edge (90+), or Apple Safari (15+). The app uses ES modules and requires a browser that supports native module loading.
- **Python 3** (optional but recommended): Used to run the built-in static HTTP server for module loading without CORS issues. Any Python 3.x version works. If you already have Node.js installed, you can also use `npx serve` or similar tools.
- **No internet connection required** for core functionality. The app is a completely self-contained static bundle of HTML, CSS, and JavaScript. All chess logic, move generation, and mate search run inside your browser's JavaScript engine.
- **No external accounts or API keys** needed. The optional AI suggestions feature only activates if you explicitly configure an endpoint URL and model; otherwise the app never makes any network request.
- **Disk space**: The entire project is under 200 KB. It will fit comfortably on any device.

If you are on a restricted network (air-gapped, corporate firewall, or traveling without Wi‑Fi), you can still run the app by copying the project folder to a USB drive, opening the folder on the target machine, and running the local server from there.

## Running the App Locally

Because modern browsers enforce CORS (Cross-Origin Resource Sharing) policies on ES modules loaded via `file://` protocol, you will see an error if you double‑click `index.html` directly. The simplest workaround is to serve the directory with a tiny local HTTP server. Python 3 ships with one built in:

```bash
# From the project directory (where index.html lives)
python3 -m http.server 8080
```

This starts a server on port 8080. Open your browser and navigate to **http://localhost:8080**. You should see the Chess Endgame Explorer header, a control panel with a FEN input box, a practice position dropdown, a board area, and an info panel below the board.

If Python is not available, you can use Node.js:

```bash
npx serve
# or
npx http-server
```

Both commands serve the current directory on a random port (usually 3000 or 8080). The exact URL will be printed in the terminal.

If you absolutely must open `index.html` directly (e.g., on a system where you cannot run any server), you can launch Chrome with the `--allow-file-access-from-files` flag:

```bash
chrome --allow-file-access-from-files /path/to/index.html
```

**Warning**: this flag disables important security protections. Use only for local development and never with untrusted HTML files.

## Understanding the Board and Interface

When the page loads, you will see:

- **Header**: "Chess Endgame Explorer" and the credit line "by Asdale Dynamics, LLC".
- **Control Panel** (top section):
  - **Position (FEN)** input field — pre‑filled with a sample K+Q vs K position.
  - **Load Position** button — parses the FEN and renders the board.
  - **Practice Position** dropdown — five curated endgame positions.
  - **Load Practice** button — loads the selected practice FEN.
  - **DTM Search Depth (plies)** — a numeric input (1–8) controlling how deep the mate search looks.
  - **Find Mate** button — runs the engine's mate search at the chosen depth.
- **Board Container**: the 8×8 grid on the left, each square showing a piece letter (uppercase = white, lowercase = black) or empty. Legal-move squares for the side to move are highlighted with a green border when a position is loaded.
- **Info Panel** (right of the board):
  - **Side to Move** — shows `WHITE` or `BLACK`.
  - **Distance to Mate** — either "Mate in N moves" or "unknown".
  - **Best Moves** — comma‑separated list of the top five moves in algebraic notation (e.g., `e2e4, g1f3`).
- **Practice Progress** section: a list of FENs you have toggled as "done" via the toggle button. Each line shows the position name and the FEN string.
- **AI Study Move Suggestions** (collapsed by default): settings for an optional OpenAI-compatible endpoint (default Ollama) and a "Suggest Study Move" button.

The board uses a simple coordinate system: the bottom‑left corner (a1) is index 0 in the internal 64‑element array; a8 is index 56. When you hover a square, the CSS highlights it; the piece letters are rendered directly from the parsed FEN.

## How to Use the FEN Position Probe

The core feature of the explorer is the **FEN position probe**. FEN (Forsyth–Edwards Notation) is the standard text representation of a chess position. It encodes piece placement, side to move, castling rights, en passant square, halfmove clock, and fullmove number. The explorer accepts a subset of FEN sufficient for endgame exploration.

### Step‑by‑Step Probe

1. **Type or paste a FEN string** into the "Position (FEN)" input box. Example:  
   `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` (the standard starting position).
2. **Click "Load Position"** (or press Enter while the input is focused). The engine parses the FEN, builds the internal board array, and re‑renders the board.
3. **Observe the info panel**: it immediately shows the side to move, a preliminary "Distance to Mate" (if the engine can quickly find a mate within the default depth), and the top five best moves based on material evaluation.
4. **Adjust depth and click "Find Mate"** if you want a deeper search. The engine will perform iterative deepening up to the configured plies and update the "Distance to Mate" line with a concrete number (e.g., "Mate in 3 moves") or "unknown" if no forced mate was found within that limit.

### FEN Syntax Tips

- Piece letters: `P N B R Q K` for white, `p n b r q k` for black.
- Slashes `/` separate ranks from 8 down to 1.
- Digits `1`–`8` indicate empty squares.
- After the board, a space, then `w` or `b` for side to move.
- Castling rights: `K` (white kingside), `Q` (white queenside), `k` (black kingside), `q` (black queenside), or `-` for none.
- En passant target square in algebraic notation (e.g., `e3`) or `-`.
- Halfmove clock and fullmove number are optional; the engine defaults to `0` and `1`.

You do **not** need to type a full FEN from scratch. The practice dropdown provides five ready‑made endgame positions. You can also copy FENs from any chess website (Lichess, Chess.com, chessgames.com) and paste them here for offline analysis.

## First Position Probes and Example Sessions

Try these four classic endgame positions to get a feel for how the engine responds. For each, copy the FEN, paste it into the input, and click **Load Position**.

### 1. King + Queen vs King (Mate in 1)

```
7k/5Q2/6K1/8/8/8/8/8 b - - 0 1
```

- Black to move.
- White queen on f7, white king on g6, black king on h8.
- The queen attacks h8 diagonally; the white king defends g8 and h7.
- Result: **Mate in 1 move** (distance = 1 ply). The best move list will show `h8h7` (queen to h7 delivering checkmate).

### 2. King + Rook vs King (Mate in 2–3)

```
8/8/8/8/8/8/8/KR6 w - - 0 1
```

- White to move, king on a1, rook on b1, black king on h8.
- The rook can drive the king toward the edge. With the white king far away, the engine may report **unknown** at depth 4 because the mate requires more plies than the search horizon. Increase depth to 6 or 8 to see a forced mate distance.

### 3. King + Bishop + Knight vs King (Mate in ~8)

```
8/8/8/8/8/8/8/KBN5 w - - 0 1
```

- This is the famous "bishop and knight" checkmate. It takes precise maneuvering; depth 6–8 usually finds a forced mate.

### 4. King + Pawn vs King (Winning Promotion)

```
8/8/8/8/8/8/8/KP6 w - - 0 1
```

- White king a1, white pawn a2, black king h8. The pawn will promote if supported. The engine may find a mate in several moves once the pawn queens.

After loading each, click **Find Mate** with depth 6. Observe how the distance changes as the engine looks deeper. The best moves list will show the top lines.

## Configuring Search Depth for Mate Finding

The **DTM Search Depth (plies)** input controls how many half‑moves the engine examines ahead. One ply = one move by one side. Typical values:

- **1–2 plies**: instantaneous, only finds immediate mates (mate in 1).
- **3–4 plies**: fast (under 200 ms), finds mates up to 2 full moves.
- **5–6 plies**: takes a few hundred milliseconds, sufficient for most textbook endgames (queen, rook, two bishops).
- **7–8 plies**: can take 1–2 seconds on mobile devices; may find longer mates like bishop‑knight.

The engine caps its internal search at **4 plies** regardless of the UI setting, to keep the UI responsive. If you need deeper analysis, you can edit `js/engine.js` and increase the `cap` variable in `findMate`. For most beginner study, depth 4 is enough to verify "mate in 2" claims.

## Interpreting Results: Side to Move, Distance to Mate, and Best Moves

After each load or depth change, the info panel updates automatically.

- **Side to Move**: `WHITE` means the white pieces are to play; `BLACK` means black to play.
- **Distance to Mate**:
  - `Mate in N moves`: the side to move can force checkmate in `N` full moves (i.e., `2*N` plies). Example: "Mate in 1 move" means the current player delivers mate on their next turn.
  - `unknown`: no forced mate found within the configured search depth. This does **not** mean the position is drawn; it only means the engine could not prove a forced mate within the horizon.
- **Best Moves**: a comma‑separated list of up to five moves in long algebraic notation (from‑square + to‑square + optional promotion letter). Moves are ordered by a simple material evaluation of the resulting position from the side to move's perspective. They are not guaranteed to be the absolute best lines, but they are strong candidates for study.

Use the best moves as a starting point for manual analysis. Play them out on a physical board or in a chess app to see how the opponent might reply.

## Troubleshooting Common Issues

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| Board shows no pieces after Load Position | FEN syntax error (missing slash, wrong digit) | Check the FEN against the syntax tips above; ensure ranks sum to 8. |
| "Distance to Mate: unknown" even for simple mates | Depth too low or engine cap reached | Increase DTM Search Depth to 6 or 8; wait a moment. |
| Page won't load when opened via `file://` | ES module CORS restriction | Run `python3 -m http.server` and open `http://localhost:8080`. |
| AI Suggest button shows "Error: Failed to fetch" | Endpoint not reachable (Ollama not running) | Start Ollama (`ollama serve`) or change endpoint URL. |
| LocalStorage progress not persisting | Browser in private/incognito mode | Use a normal window; localStorage is cleared in private mode. |
| Best moves list is empty | Position has no legal moves (checkmate or stalemate) | Check Side to Move and Distance to Mate. |

If the app behaves unexpectedly, open the browser's developer console (F12) and look for red error messages. The engine logs nothing by default, so any error will be a JavaScript exception.

## Next Steps: Practice and AI Features

Now that you can load positions and read the engine's output, move on to the other guides in this documentation set:

- **[Guide 2: Endgame Fundamentals](./guide-endgame-fundamentals.md)** — deep dive into distance‑to‑mate search, evaluation, and how the engine works internally.
- **[Guide 3: Practice Routines, Progress Tracking, and AI Study Moves](./guide-practice-and-ai.md)** — building a personal study schedule, using localStorage progress, and configuring the optional AI suggestion feature.
- **[README](../README.md)** — quick reference for running tests and project structure.
- **[IDEA.md](../idea.md)** — the original quality‑gate specification that defined this project.

All documentation files live in the `docs/` folder and are linked locally so you can read them offline.

Happy exploring! The Chess Endgame Explorer is designed to be a faithful, privacy‑respecting companion for your endgame studies — no network, no tracking, no limits.
## Detailed Troubleshooting: What to Do When Something Looks Wrong

Occasionally you may load a position and see results that seem surprising. Here is how to interpret and fix the most common situations, step by step.

### Problem: The board loads but no legal moves are highlighted

When you load a FEN, the engine generates all legal moves for the side to move and adds the `selected` class to every square involved in any legal move. If you see no highlights at all, the most likely reason is that the position has no legal moves at all — which means it is either checkmate or stalemate.

To confirm which one, look at **Distance to Mate**:
- If it says something like `Mate in 1 move`, then it is checkmate (the side to move is mated).
- If it says `unknown` or nothing and **Side to Move** is still shown, it could be stalemate (no moves, not in check).

You can also verify manually: look at the king of the side to move. Is it under attack by any opponent piece? If yes and there are no moves, it is checkmate. If no and there are no moves, it is stalemate.

### Problem: Distance to Mate says "unknown" even though I know the position is mate in one

Two things can cause this:

1. **Search depth too low.** The internal cap is 4 plies, but if you set the UI depth to 1, the engine only looks one half‑move ahead. Set it to at least 2 and click **Find Mate** again.
2. **The position is not actually mate in one.** Double‑check that the side to move really has no legal replies. A position like `7k/5Q2/8/8/8/8/8/K7 b - - 0 1` looks like mate but if the black king has an escape square, it is not forced mate.

### Problem: Best Moves lists only one move, and it looks bad

`bestMoves` sorts by material evaluation after the move. If one move captures the queen while others do nothing, the capture wins by a large margin. This is expected behavior — the engine is greedy on material. If you want to see alternative moves, look at **Find Mate**, which returns all root moves whose score is within one point of the best score.

### Problem: Loading a practice position does nothing

Make sure you clicked **Load Practice** after selecting from the dropdown. Selecting alone does not load the position; you must press the button.

### Problem: The page is blank or shows "Uncaught SyntaxError" in the console

This almost certainly means you opened `index.html` via `file://` and the browser blocked ES module imports. Start a local server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. If you must open via `file://`, launch Chrome with `--allow-file-access-from-files`.

### Problem: I closed the tab and my progress is gone

Progress lives in `localStorage` per origin. If you cleared site data, used a private window, or opened a different file path (e.g., double‑clicked vs. via localhost), the browser treats it as a different origin and will not share `localStorage`. Always open via the same local server URL to keep progress consistent.

## Quick Reference: Command Cheat Sheet

| Task | Command |
|------|---------|
| Start local server | `python3 -m http.server 8080` |
| Open app | `http://localhost:8080` |
| Run tests | `node --test tests/engine.test.js` |
| Inspect progress | `JSON.parse(localStorage.getItem('chess-endgame-progress') || '[]')` |
| Clear progress | `localStorage.removeItem('chess-endgame-progress')` |

Keep this guide handy while you work through the practice positions. Once you are comfortable loading positions and reading the engine output, proceed to **[Guide 2: Endgame Fundamentals](./guide-endgame-fundamentals.md)** for the engine internals, then **[Guide 3: Practice Routines, Progress Tracking, and AI Study Moves](./guide-practice-and-ai.md)** for building a study habit.
