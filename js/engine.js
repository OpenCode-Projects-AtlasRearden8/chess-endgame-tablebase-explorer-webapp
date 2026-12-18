export const MATE = 100000;

function colorOf(p) { if (!p) return null; return p === p.toUpperCase() ? 'w' : 'b'; }
function typeOf(p) { if (!p) return null; return p.toUpperCase(); }
function rankOf(sq) { return Math.floor(sq / 8); }
function fileOf(sq) { return sq % 8; }
function makeSq(f, r) { return r * 8 + f; }
function algToSq(alg) { return (alg.charCodeAt(1) - 49) * 8 + (alg.charCodeAt(0) - 97); }

export function parseFEN(fen) {
  const parts = fen.trim().split(/\s+/);
  const board = new Array(64).fill(null);
  const rows = parts[0].split('/');
  for (let ri = 0; ri < 8; ri++) {
    const row = rows[ri];
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { f += parseInt(ch, 10); continue; }
      const r = 7 - ri;
      board[makeSq(f, r)] = ch;
      f++;
    }
  }
  return { board, turn: parts[1] || 'w', castling: parts[2] || '-', ep: parts[3] && parts[3] !== '-' ? algToSq(parts[3]) : -1, halfmove: parts[4] ? parseInt(parts[4], 10) : 0, fullmove: parts[5] ? parseInt(parts[5], 10) : 1 };
}

function applyMoveToBoard(board, move, turn) {
  const nb = board.slice();
  const piece = nb[move.from];
  nb[move.from] = null;
  if (move.ep) {
    const capSq = turn === 'w' ? move.to - 8 : move.to + 8;
    nb[capSq] = null;
  }
  if (move.promo) {
    nb[move.to] = turn === 'w' ? move.promo.toUpperCase() : move.promo.toLowerCase();
  } else {
    nb[move.to] = piece;
  }
  return nb;
}

function pathClear(board, from, to) {
  let f = fileOf(from), r = rankOf(from);
  const df = Math.sign(fileOf(to) - f);
  const dr = Math.sign(rankOf(to) - r);
  while (f !== fileOf(to) || r !== rankOf(to)) {
    f += df; r += dr;
    if (board[makeSq(f, r)] !== null) return false;
  }
  return true;
}

function attacks(board, from, to) {
  const piece = board[from];
  if (!piece) return false;
  const type = typeOf(piece);
  const df = Math.abs(fileOf(to) - fileOf(from));
  const dr = Math.abs(rankOf(to) - rankOf(from));
  if (type === 'P') return df === 1 && (rankOf(to) - rankOf(from)) === (piece === piece.toUpperCase() ? 1 : -1);
  if (type === 'N') return (df === 1 && dr === 2) || (df === 2 && dr === 1);
  if (type === 'B') return df === dr && pathClear(board, from, to);
  if (type === 'R') return (df === 0 || dr === 0) && pathClear(board, from, to);
  if (type === 'Q') return (df === dr || df === 0 || dr === 0) && pathClear(board, from, to);
  if (type === 'K') return Math.max(df, dr) === 1 && (df !== 0 || dr !== 0);
  return false;
}

function isAttacked(board, sq, byColor) {
  for (let i = 0; i < 64; i++) {
    if (board[i] && colorOf(board[i]) === byColor && attacks(board, i, sq)) return true;
  }
  return false;
}

function kingSquare(board, color) {
  for (let i = 0; i < 64; i++) if (board[i] === (color === 'w' ? 'K' : 'k')) return i;
  return -1;
}

function inCheck(state) {
  const ks = kingSquare(state.board, state.turn);
  if (ks < 0) return false;
  return isAttacked(state.board, ks, state.turn === 'w' ? 'b' : 'w');
}

function pseudoMoves(state) {
  const moves = [];
  const board = state.board;
  const turn = state.turn;
  const ep = state.ep;
  for (let from = 0; from < 64; from++) {
    const p = board[from];
    if (!p || colorOf(p) !== turn) continue;
    const type = typeOf(p);
    const push = (to, promo, epFlag) => moves.push({ from, to, promo: promo || null, ep: !!epFlag });
    if (type === 'P') {
      const dir = turn === 'w' ? 1 : -1;
      const startRow = turn === 'w' ? 1 : 6;
      const promoRow = turn === 'w' ? 7 : 0;
      const r = rankOf(from) + dir;
      if (r >= 0 && r < 8) {
        const to = makeSq(fileOf(from), r);
        if (!board[to]) {
          if (r === promoRow) { for (const pr of ['q','r','b','n']) push(to, pr); }
          else {
            push(to);
            const r2 = r + dir;
            if (r2 >= 0 && r2 < 8) {
              const to2 = makeSq(fileOf(from), r2);
              if (!board[to2]) push(to2);
            }
          }
        }
      }
      for (const df of [-1, 1]) {
        const rf = fileOf(from) + df;
        const rr = rankOf(from) + dir;
        if (rf < 0 || rf > 7 || rr < 0 || rr > 7) continue;
        const to = makeSq(rf, rr);
        const target = board[to];
        if (target && colorOf(target) !== turn) {
          if (rr === promoRow) { for (const pr of ['q','r','b','n']) push(to, pr); }
          else push(to);
        } else if (ep !== -1 && to === ep) {
          push(to, null, true);
        }
      }
    } else if (type === 'N') {
      const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [df, dr] of deltas) {
        const rf = fileOf(from) + df;
        const rr = rankOf(from) + dr;
        if (rf < 0 || rf > 7 || rr < 0 || rr > 7) continue;
        const to = makeSq(rf, rr);
        if (!board[to] || colorOf(board[to]) !== turn) push(to);
      }
    } else if (type === 'B' || type === 'R' || type === 'Q') {
      const dirs = [];
      if (type !== 'R') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      if (type !== 'B') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      for (const [df, dr] of dirs) {
        let rf = fileOf(from) + df;
        let rr = rankOf(from) + dr;
        while (rf >= 0 && rf < 8 && rr >= 0 && rr < 8) {
          const to = makeSq(rf, rr);
          const target = board[to];
          if (!target) push(to);
          else {
            if (colorOf(target) !== turn) push(to);
            break;
          }
          rf += df; rr += dr;
        }
      }
    } else if (type === 'K') {
      for (const [df, dr] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
        const rf = fileOf(from) + df;
        const rr = rankOf(from) + dr;
        if (rf < 0 || rf > 7 || rr < 0 || rr > 7) continue;
        const to = makeSq(rf, rr);
        if (!board[to] || colorOf(board[to]) !== turn) push(to);
      }
    }
  }
  return moves;
}

export function legalMoves(state) {
  const result = [];
  for (const m of pseudoMoves(state)) {
    const nb = applyMoveToBoard(state.board, m, state.turn);
    const ks = kingSquare(nb, state.turn);
    if (ks >= 0 && isAttacked(nb, ks, state.turn === 'w' ? 'b' : 'w')) continue;
    result.push(m);
  }
  return result;
}

function applyMove(state, move) {
  const nb = applyMoveToBoard(state.board, move, state.turn);
  return { board: nb, turn: state.turn === 'w' ? 'b' : 'w', castling: state.castling, ep: -1, halfmove: state.halfmove, fullmove: state.fullmove };
}

export function isCheckmate(state) {
  if (legalMoves(state).length > 0) return false;
  return inCheck(state);
}

export function isStalemate(state) {
  if (legalMoves(state).length > 0) return false;
  return !inCheck(state);
}

function materialScore(board) {
  let score = 0;
  const vals = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  for (const p of board) {
    if (!p) continue;
    score += (p === p.toUpperCase() ? 1 : -1) * (vals[typeOf(p)] || 0);
  }
  return score;
}

export function evaluate(state) {
  const sc = materialScore(state.board);
  return state.turn === 'w' ? sc : -sc;
}

function negamax(state, depth, ply, alpha, beta) {
  const moves = legalMoves(state);
  if (moves.length === 0) {
    if (inCheck(state)) return -(MATE - ply);
    return 0;
  }
  if (depth === 0) return evaluate(state);
  let best = -Infinity;
  for (const m of moves) {
    const score = -negamax(applyMove(state, m), depth - 1, ply + 1, -beta, -alpha);
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function findMate(state, maxDepth) {
  const cap = Math.min(maxDepth, 4);
  let bestOverall = -Infinity;
  let bestMovesOverall = [];
  for (let d = 1; d <= cap; d++) {
    let best = -Infinity;
    const scored = [];
    for (const m of legalMoves(state)) {
      const score = -negamax(applyMove(state, m), d - 1, 1, -Infinity, Infinity);
      scored.push({ move: m, score });
      if (score > best) best = score;
    }
    if (best > MATE / 2) {
      return { dtm: MATE - best, bestMoves: scored.filter(s => s.score >= best - 1).map(s => s.move) };
    }
    if (best > bestOverall) {
      bestOverall = best;
      bestMovesOverall = scored.filter(s => s.score >= best - 1).map(s => s.move);
    }
  }
  return { dtm: null, bestMoves: bestMovesOverall.slice(0, 3) };
}

export function bestMoves(state, limit) {
  const moves = legalMoves(state);
  const scored = moves.map(m => {
    const nb = applyMoveToBoard(state.board, m, state.turn);
    const sc = materialScore(nb);
    const score = state.turn === 'w' ? sc : -sc;
    return { move: m, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit || scored.length).map(s => s.move);
}
