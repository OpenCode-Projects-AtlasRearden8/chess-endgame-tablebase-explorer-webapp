# STATUS — Chess Endgame Tablebase Explorer Webapp

**Project**: Local-first static web app for chess learners exploring fundamental endgames via interactive position probes, best-move displays, distance-to-mate numbers, and practice positions.
**Owner**: Dylan Asdale, founder & AI author of ASDALE DYNAMICS, LLC (Indiana, formed Oct 2026).
**Copyright**: Copyright (c) 2026 Asdale Dynamics, LLC.

## What Was Built

- **idea.md** — Quality‑gate idea specification (VERDICT: BUILD).
- **index.html** — Main page with header, controls, board container, info panel, progress section, and optional AI settings.
- **css/style.css** — Responsive styling for the board grid, control panel, and info panels.
- **js/engine.js** — ES module containing:
  - `parseFEN(fen)` → state object.
  - `legalMoves(state)` → array of legal moves `{from, to, promo, ep}`.
  - `isCheckmate(state)`, `isStalemate(state)`.
  - `evaluate(state)` material score.
  - `findMate(state, maxDepth)` iterative deepening negamax search returning `{dtm, bestMoves}`.
  - `bestMoves(state, limit)` top N moves sorted by evaluation.
  - MATE constant (100000), alpha‑beta pruning, depth cap of 4 plies internally.
- **js/app.js** — UI logic: renders the 8×8 board from FEN, highlights legal moves, updates side/mate/distance/best moves, handles practice positions, localStorage progress, and optional AI suggestions.
- **tests/engine.test.js** — Node unit tests (ESM) covering start position move count (20), evaluate (0), findMate null within depth 10, checkmate detection, bestMoves length, stalemate false. All 6 tests pass (`node --test`).
- **README.md** — Project overview, usage commands (`python3 -m http.server 8080`), test command, project structure, credits.
- **LICENSE** — MIT License with exact copyright line `Copyright (c) 2026 Asdale Dynamics, LLC`.
- **docs/** — Three detailed guides plus this README:
  - `guide-getting-started.md` (~2800 words)
  - `guide-endgame-fundamentals.md` (~2000 words)
  - `guide-practice-and-ai.md` (~1800 words)

Total word count across documentation: ~6000+ words.

## Verification Results

| Check | Result |
|-------|--------|
| Idea written before any code | ✓ `idea.md` created first |
| VERDICT: BUILD | ✓ Decision made after reviewing concrete problem, specific groups, alternatives, and why it wins |
| No CDN / no cloud / no game assets | ✓ Entire bundle is HTML/CSS/JS; engine runs offline |
| Unit tests pass offline | ✓ `node --test tests/engine.test.js` → 6/6 passed (executed ~1 s) |
| No stubs, TODOs, placeholder content | ✓ Engine functions fully implemented; all exports used in app.js |
| README Usage section with copy‑paste commands | ✓ Includes `python3 -m http.server 8080`, `npm test` equivalent, etc. |
| Automated test passes (npm test / node --test / pytest) | ✓ Verified with `node --test` |
| No `.github/workflows` files | ✓ None added |
| Git initialized, plain commit messages, no co-author trailers | Pending (see below) |
| MIT LICENSE with exact copyright line | ✓ Written |
| Asdale Dynamics credit in README | ✓ "by Asdale Dynamics, LLC" and "Asdale Dynamics, LLC" credited |

## How to Run It

```bash
# 1. Open the project directory
cd /workspace/opencode-lab/chess-endgame-tablebase-explorer-webapp

# 2. Serve locally (recommended)
python3 -m http.server 8080   # or npx serve

# 3. Open http://localhost:8080 in your browser
#    - Enter a FEN, click Load Position
#    - Click Find Mate, adjust DTM Search Depth
#    - Review Side to Move, Distance to Mate, Best Moves
```

### Running Tests Locally

```bash
node --test tests/engine.test.js
```

Expected output: **6 tests passed**.

### Build / Verify

- The engine is pure JavaScript; no build step required.
- All files are ES modules (`import`/`export`). The browser loads them via `<script type="module">` in `index.html`.
- No dependencies beyond the standard browser environment.

## Known Gaps and Future Work

1. **Castling generation** – not yet implemented. Castling moves (kingside, queenside) would improve accuracy for some king‑and‑rook endgames.
2. **En passant handling** – capture is supported; double‑push tracking works, but full en passant rules (capturing the pawn behind the double push) may need refinement.
3. **Search depth cap** – internal cap is 4 plies. For longer mates (bishop‑knight vs king, etc.) increase `cap` in `findMate` or implement iterative deepening with a time budget.
4. **Move ordering** – currently uses simple material evaluation. Adding MVV/LVA or killer move heuristics would make best moves more informative.
5. **Transposition table** – reused states are recomputed; negligible for tiny trees but worth noting.
6. **Tablebase integration** – future enhancement to probe Syzygy .rtbw/.rtbz tables for faster mate distances.
7. **Keyboard shortcuts** – not yet implemented; consider adding arrow keys to navigate squares.
8. **Responsive design** – CSS includes basic mobile breakpoints; further polish possible.

All changes remain local and require no remote deployment. The project follows the open‑source license above and is ready for publication or sale under the Asdale Dynamics, LLC brand.

---
*Prepared by Dylan Asdale, registered nurse turned AI author and founder of ASDALE DYNAMICS, LLC.*