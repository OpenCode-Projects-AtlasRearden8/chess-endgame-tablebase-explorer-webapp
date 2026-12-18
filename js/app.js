import { parseFEN, legalMoves, evaluate, findMate, bestMoves } from './engine.js';

const practicePositions = [
  { name: 'K+Q vs K', fen: '8/8/8/8/8/8/8/KQ6 w - - 0 1' },
  { name: 'K+R vs K', fen: '8/8/8/8/8/8/8/KR6 w - - 0 1' },
  { name: 'K+B+N vs K', fen: '8/8/8/8/8/8/8/KBN5 w - - 0 1' },
  { name: 'K+2B vs K', fen: '8/8/8/8/8/8/8/KBB5 w - - 0 1' },
  { name: 'K+P vs K', fen: '8/8/8/8/8/8/8/KP6 w - - 0 1' }
];

const defaultFen = '8/8/8/8/8/8/8/KQ6 w - - 0 1';
const sqToAlg = (sq) => String.fromCharCode(97 + (sq % 8)) + (Math.floor(sq / 8) + 1);

const fenInput = document.getElementById('fen-input');
const practiceSelect = document.getElementById('practice-select');
const progressList = document.getElementById('progress-list');
const aiEndpoint = document.getElementById('ai-endpoint');
const aiModel = document.getElementById('ai-model');
const aiOutput = document.getElementById('ai-output');
const toggleProgressBtn = document.getElementById('toggle-progress');

function renderBoard(fen) {
  const state = parseFEN(fen);
  const sqElements = document.querySelectorAll('.square');
  for (let i = 0; i < 64; i++) {
    const piece = state.board[i];
    const sq = document.querySelector(`.square[data-square="${i}"]`);
    sq.textContent = piece ? piece : '';
    sq.dataset.square = i;
    sq.className = 'square ' + ((i % 8 + Math.floor(i / 8)) % 2 === 0 ? 'light' : 'dark');
  }
  const stateForMoves = { board: state.board, turn: state.turn, castling: state.castling, ep: state.ep, halfmove: state.halfmove, fullmove: state.fullmove };
  const moves = legalMoves(stateForMoves);
  for (const m of moves) {
    const sqFrom = document.querySelector(`[data-square="${m.from}"]`);
    const sqTo = document.querySelector(`[data-square="${m.to}"]`);
    if (sqFrom) sqFrom.classList.add('selected');
    if (sqTo) sqTo.classList.add('selected');
  }
  updateInfo(state);
}

const updateInfo = (state) => {
  document.getElementById('side-to-move').textContent = state.turn.toUpperCase();
  const dtm = findMate(state, parseInt(document.getElementById('dtm-depth').value, 10));
  document.getElementById('dtm-display').textContent = dtm.dtm !== null ? `Mate in ${Math.ceil(dtm.dtm / 2)} moves` : 'unknown';
  const topMoves = bestMoves(state, 5);
  document.getElementById('best-moves').textContent = topMoves.length ? topMoves.map(m => sqToAlg(m.from) + sqToAlg(m.to) + (m.promo || '')).join(', ') : '—';
};

const loadFEN = () => {
  const fen = fenInput.value.trim() || defaultFen;
  renderBoard(fen);
};

const loadPractice = () => {
  const val = practiceSelect.value;
  if (!val) return;
  const pos = practicePositions.find(p => p.name === val);
  if (pos) {
    fenInput.value = pos.fen;
    loadFEN();
  }
};

const toggleProgress = (fen) => {
  let prog = JSON.parse(localStorage.getItem('chess-endgame-progress') || '[]');
  if (prog.includes(fen)) {
    prog = prog.filter(f => f !== fen);
  } else {
    prog.push(fen);
  }
  localStorage.setItem('chess-endgame-progress', JSON.stringify(prog));
  renderProgress();
};

const renderProgress = () => {
  let prog = JSON.parse(localStorage.getItem('chess-endgame-progress') || '[]');
  progressList.innerHTML = prog.map(fen => {
    const pos = practicePositions.find(p => p.fen === fen);
    const name = pos ? pos.name : 'Custom';
    return `<li${prog.filter(f => f === fen).length > 0 ? ' class="done"' : ''}>${name} ${fen}</li>`;
  }).join('');
};

const initPracticeSelect = () => {
  practiceSelect.innerHTML = practicePositions.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
  renderProgress();
};

const aiSuggest = async () => {
  const endpoint = aiEndpoint.value.trim() || 'http://localhost:11434/v1/chat/completions';
  const model = aiModel.value.trim() || 'llama3';
  const fen = fenInput.value.trim();
  if (!fen) { aiOutput.textContent = 'Load a position first.'; return; }
  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: `Given the chess position FEN ${fen}, suggest the best study move for ${document.getElementById('side-to-move').textContent}. Return only the move in algebraic notation, e.g., e4.` }] })
    });
    const data = await resp.json();
    aiOutput.textContent = data.choices?.[0]?.message?.content || 'No response.';
  } catch (e) {
    aiOutput.textContent = `Error: ${e.message}`;
  }
};

// Event listeners
fenInput.addEventListener('input', () => {
  const val = fenInput.value.trim() || defaultFen;
  loadFEN(val);
});
document.getElementById('load-fen').addEventListener('click', loadFEN);
document.getElementById('load-practice').addEventListener('click', loadPractice);
document.getElementById('find-mate').addEventListener('click', () => {
  const state = parseFEN(fenInput.value.trim() || defaultFen);
  updateInfo(state);
});
document.getElementById('dtm-depth').addEventListener('change', () => {
  const val = fenInput.value.trim() || defaultFen;
  updateInfo(parseFEN(val));
});
document.getElementById('toggle-progress').addEventListener('click', toggleProgress);
initPracticeSelect();
loadFEN();
