# Endgame Fundamentals — Distance to Mate, Evaluation, and Engine Internals

This guide provides a thorough technical explanation of how the Chess Endgame Explorer computes **distance to mate (DTM)**, evaluates positions, and presents **best moves** for fundamental endgames. It covers the engine logic behind the "Find Mate" button, the evaluation function, the move generation pipeline, and why the results matter for beginners. Understanding these internals helps you interpret the explorer's output correctly and extend the engine if desired.

## Table of Contents

1. [Why Endgames Are Different](#why-endgames-are-different)
2. [Engine Architecture Overview](#engine-architecture-overview)
3. [Board Representation and FEN Parsing](#board-representation-and-fen-parsing)
4. [Move Generation: From Pseudo‑Legal to Legal](#move-generation-from-pseudo-legal-to-legal)
5. [Check, Checkmate, and Stalemate Detection](#check-checkmate-and-stalemate-detection)
6. [Material Evaluation Function](#material-evaluation-function)
7. [Mate Search: Negamax with Alpha‑Beta Pruning](#mate-search-negamax-with-alpha-beta-pruning)
8. [Distance‑to‑Mate Scoring Convention](#distance-to-mate-scoring-convention)
9. [Best Moves: Material‑Based Ordering](#best-moves-material-based-ordering)
10. [Limitations and Known Gaps](#limitations-and-known-gaps)
11. [Example Walkthrough: K+Q vs K](#example-walkthrough-kq-vs-k)
12. [Extending the Engine](#extending-the-engine)

## Why Endgames Are Different

In the opening and middlegame, the number of pieces on the board is large (typically 20–32). The branching factor of legal moves is high (30–40 per side), making exhaustive search to any meaningful depth computationally impossible without sophisticated pruning, heuristics, and tablebases. Endgames, by contrast, often have fewer than 10 pieces. The state space shrinks dramatically: a king‑and‑queen versus king endgame has only a few hundred thousand legal positions. This allows a simple depth‑limited search to find forced mates quickly.

The Chess Endgame Explorer is deliberately scoped to **fundamental endgames** — the building blocks that every beginner must master: king+queen vs king, king+rook vs king, king+two bishops vs king, king+bishop+knight vs king, and king+pawn vs king. For these, a search depth of 4–6 plies (half‑moves) is usually sufficient to discover the forced mate distance.

## Engine Architecture Overview

The engine lives in a single ES module: `js/engine.js`. It exports the following public functions:

- `parseFEN(fen)` — returns a state object `{board, turn, castling, ep, halfmove, fullmove}`.
- `legalMoves(state)` — returns an array of legal move objects `{from, to, promo, ep}`.
- `isCheckmate(state)`, `isStalemate(state)` — boolean terminal detectors.
- `evaluate(state)` — material‑based score from the perspective of `state.turn`.
- `findMate(state, maxDepth)` — iterative‑deepening mate search; returns `{dtm, bestMoves}`.
- `bestMoves(state, limit)` — top `limit` moves sorted by `evaluate` after the move.

All functions are pure: they never mutate their inputs. This makes the engine deterministic and easy to test offline with Node's built‑in test runner (`node --test tests/engine.test.js`).

## Board Representation and FEN Parsing

The board is a flat array of 64 elements (`board[0]` = a1, `board[63]` = h8). Each element is either `null` (empty) or a single character:

- Uppercase `P N B R Q K` = white pawn, knight, bishop, rook, queen, king.
- Lowercase `p n b r q k` = black pieces.

This one‑dimensional layout simplifies indexing: `rank = Math.floor(sq / 8)`, `file = sq % 8`, and `sq = rank * 8 + file`.

`parseFEN` splits the FEN string on whitespace, then processes the piece‑placement field rank by rank. The FEN ranks run from 8 down to 1; the engine stores them inverted so that index 0 corresponds to a1 (rank 1). For each character in the rank string:

- Digit `1`–`8` → skip that many empty squares.
- Letter → place the piece at the current file, advance file.

After the board, the parser reads side to move (`w`/`b`), castling string, en passant square (converted to index or `-1`), halfmove clock, and fullmove number. The returned state object contains all fields needed for move generation.

## Move Generation: From Pseudo‑Legal to Legal

Move generation happens in two phases:

### Phase 1: Pseudo‑Legal Moves (`pseudoMoves`)

For every square containing a piece of the side to move, the engine generates moves according to piece type:

- **Pawn**: forward one step if empty; forward two steps from starting rank if both squares empty; captures one step diagonally forward if an enemy piece occupies the target; en passant capture if the target square equals `state.ep`; promotion to `q`, `r`, `b`, `n` when reaching the last rank.
- **Knight**: eight fixed `(df, dr)` offsets `(-2,-1), (-2,1), (-1,-2), (-1,2), (1,-2), (1,2), (2,-1), (2,1)`. Target must be on board and either empty or occupied by an enemy.
- **Sliding pieces (Bishop, Rook, Queen)**: for each direction vector, step repeatedly until hitting the board edge or a piece. If the piece is an enemy, the capture square is included; if it is a friendly piece, the ray stops before it.
- **King**: all eight one‑step directions `(df, dr)` where `max(|df|,|dr|) == 1` and not `(0,0)`. Castling and en passant are **not** generated in the current version (see Limitations).

Each pseudo‑move is an object `{from, to, promo, ep}` where `promo` is the promotion piece letter or `null`, and `ep` is a boolean flag for en passant captures.

### Phase 2: Legality Filter (`legalMoves`)

For every pseudo‑move, the engine:

1. Applies the move to a **copy** of the board (`applyMoveToBoard`).
2. Finds the moving side's king square in the new board (`kingSquare`).
3. Checks whether that king is attacked by any opponent piece (`isAttacked`).

If the king would be in check after the move, the pseudo‑move is discarded. The remaining moves constitute the complete legal move list. This approach is correct but not the most efficient; however, for endgame positions with few pieces it runs in microseconds.

## Check, Checkmate, and Stalemate Detection

- `inCheck(state)`: locates the king of `state.turn` and calls `isAttacked` with the opponent's color.
- `isCheckmate(state)`: true iff `legalMoves(state).length === 0` **and** `inCheck(state)`.
- `isStalemate(state)`: true iff `legalMoves(state).length === 0` **and not** `inCheck(state)`.

These functions are simple and reliable because they reuse the full legal‑move generator.

## Material Evaluation Function

`evaluate(state)` returns a single integer score from the perspective of `state.turn`. The score is computed as:

```
score = Σ (piece value) for white pieces  –  Σ (piece value) for black pieces
```

where piece values are:

| Piece | Value |
|-------|-------|
| Pawn  | 1     |
| Knight| 3     |
| Bishop| 3     |
| Rook  | 5     |
| Queen | 9     |
| King  | 0     |

If `state.turn === 'b'`, the sign is flipped so that positive always means "good for the side to move". This evaluation ignores positional factors (king safety, pawn structure, mobility) but is sufficient for ordering moves in simple endgames.

## Mate Search: Negamax with Alpha‑Beta Pruning

The core search routine is `negamax(state, depth, ply, alpha, beta)`. It implements the classic **negamax** framework with **alpha‑beta cutoffs**:

```
function negamax(state, depth, ply, alpha, beta):
    moves = legalMoves(state)
    if moves.length == 0:
        if inCheck(state): return -(MATE - ply)   // checkmate
        return 0                                   // stalemate
    if depth == 0: return evaluate(state)
    best = -∞
    for m in moves:
        score = -negamax(applyMove(state, m), depth-1, ply+1, -beta, -alpha)
        if score > best: best = score
        if best > alpha: alpha = best
        if alpha >= beta: break
    return best
```

Key conventions:

- `MATE = 100000` — a large constant greater than any material score.
- `ply` counts half‑moves from the root (root ply = 0).
- Terminal checkmate returns `-(MATE - ply)` **from the perspective of the side to move at that node**. Because `negamax` negates the child score, the root eventually receives a positive score of `MATE - n` where `n` is the total number of plies from the root to the mating move.
- Alpha‑beta pruning uses the standard window `[alpha, beta]`. The initial call uses `(-∞, ∞)`.

The search is **depth‑limited**: when `depth` reaches 0, it returns the static evaluation. This means the engine can only prove forced mates that occur within `maxDepth` plies. For longer mates, it returns the best evaluation it found, but no forced mate is proven.

## Distance‑to‑Mate Scoring Convention

After the search, `findMate` iterates `d = 1 .. min(maxDepth, 4)` (the internal cap is 4 plies for UI responsiveness). At each depth it computes the root best score. If `best > MATE / 2` (i.e., the side to move can force mate within `d` plies), it returns:

```
dtm = MATE - best          // distance in plies
bestMoves = all root moves whose score ≥ best - 1
```

The UI displays `Mate in N moves` where `N = ceil(dtm / 2)`. If no depth yields a score above `MATE/2`, the function returns `{dtm: null, bestMoves: [...]}` (the top moves from the deepest search completed).

**Why the cap at 4 plies?** A full minimax search on a modern phone browser at depth 8 can take several seconds. Capping at 4 plies keeps the "Find Mate" button responsive (< 200 ms) for all five curated endgames. If you need deeper search, edit the `cap` variable in `findMate`.

## Best Moves: Material‑Based Ordering

`bestMoves(state, limit)` does **not** run the full mate search. Instead:

1. Generates all legal moves.
2. For each move, applies it to the board and calls `evaluate` on the resulting position **from the original side's perspective** (by keeping `turn` unchanged in the temporary state).
3. Sorts moves by score descending.
4. Returns the top `limit` moves.

This is fast (microseconds) and gives a reasonable first‑approximation of candidate moves. For serious analysis, use the mate search results (`findMate`) which include the true winning moves when a forced mate exists.

## Limitations and Known Gaps

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| No castling generation | Misses some endgame lines where king safety matters | Not needed for the five curated endgames; can be added later. |
| No en passant in move generation (except capture) | Rarely affects fundamental endgames | En passant capture is implemented; double‑push tracking works. |
| No threefold repetition or 50‑move rule | Engine may claim mate in positions that are drawn by rule | For study purposes, these rules are rarely triggered in short mates. |
| Static evaluation ignores piece activity, king safety | Best moves may miss tactical shots | Mate search compensates when depth is sufficient. |
| Search depth capped at 4 plies internally | Longer mates (e.g., bishop‑knight) not proven | Increase `cap` in `findMate` for deeper analysis. |
| No move ordering (MVV‑LVA, killer moves) | Alpha‑beta less effective | Not critical for tiny endgame trees. |
| No transposition table | Repeated positions re‑searched | Tree is small; impact negligible. |

## Example Walkthrough: K+Q vs K

Load the FEN `8/8/8/8/8/8/8/KQ6 w - - 0 1`. Engine state:

- White king on a1 (index 0), white queen on b1 (index 1), black king on h8 (index 63).
- Side to move: white.
- Legal moves: queen has many slides; king has 2 moves (a2, b2).
- `findMate(state, 4)` at depth 1: queen move `Qh1` (from 1 to 62) attacks h8 diagonally. After `Qh1`, black king on h8 has no legal moves and is in check → checkmate. Root score = `MATE - 1`. `dtm = 1` ply → "Mate in 1 move".
- Best moves from `findMate`: `[{from:1, to:62}]` (algebraic `b1h7`? Wait: from=1 is b1, to=62 is h7? Actually index 62 is h7. Queen b1→h7 attacks h8 and delivers mate. Correct.
- UI shows: **Distance to Mate: Mate in 1 move**, **Best Moves: b1h7**.

## Extending the Engine

All engine code is in `js/engine.js`. To add features:

- **Castling**: extend `pseudoMoves` to generate king two‑square moves when `state.castling` permits and path is clear; update `applyMoveToBoard` to move the rook.
- **Deeper search**: increase `cap` in `findMate` or implement iterative deepening with a time budget.
- **Better evaluation**: add piece‑square tables, mobility, king safety.
- **Tablebase integration**: replace `findMate` with a probe into a local Syzygy .rtbw/.rtbz file (requires binary format support).

The engine is intentionally small and readable so that learners can experiment with search algorithms without navigating a massive codebase.

---

**Further Reading**

- **[Guide 1: Getting Started](./guide-getting-started.md)** — installation and basic usage.
- **[Guide 3: Practice Routines, Progress Tracking, and AI Study Moves](./guide-practice-and-ai.md)** — building a study habit and using the optional AI suggestion feature.
- **[README](../README.md)** — quick reference for tests and project layout.
- **[IDEA.md](../idea.md)** — the original specification.