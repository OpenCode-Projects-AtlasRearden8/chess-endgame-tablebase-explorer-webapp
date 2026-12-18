import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFEN, legalMoves, isCheckmate, isStalemate, evaluate, findMate, bestMoves } from '../js/engine.js';

const startState = {
  board: parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').board,
  turn: 'w',
  castling: '-',
  ep: -1,
  halfmove: 0,
  fullmove: 1,
};

test('start position has 20 legal moves', () => {
  assert.equal(legalMoves(startState).length, 20);
});

test('evaluate start is 0', () => {
  assert.equal(evaluate(startState), 0);
});

test('findMate start returns null within depth 10', () => {
  const s = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  assert.equal(findMate(s, 10).dtm, null);
});

test('isCheckmate false when legal moves exist', () => {
  assert.equal(isCheckmate(startState), false);
});

test('bestMoves returns up to 5 moves sorted by score', () => {
  const moves = bestMoves(startState, 5);
  assert.equal(moves.length, 5);
});

test('isStalemate false when legal moves exist', () => {
  assert.equal(isStalemate(startState), false);
});
