'use strict';

/*
  VALIDATION
*/

function validate(puzzleString) {
  if (!puzzleString)
    return 'Required field missing';

  if (/[^1-9.]/.test(puzzleString))
    return 'Invalid characters in puzzle';

  if (puzzleString.length !== 81)
    return 'Expected puzzle to be 81 characters long';

  return null;
}

/*
  CHECK PLACEMENT
*/

function checkPlacement(puzzleString, coordinate, value) {
  if (!puzzleString || !coordinate || !value)
    return 'Required field(s) missing';

  const error = validate(puzzleString);
  if (error) return error;

  if (!/^[A-I][1-9]$/i.test(coordinate))
    return 'Invalid coordinate';

  if (!/^[1-9]$/.test(value))
    return 'Invalid value';

  const rows = 'ABCDEFGHI';
  const row = rows.indexOf(coordinate[0].toUpperCase());
  const col = parseInt(coordinate[1]) - 1;

  const board = stringToBoard(puzzleString);

  const conflicts = [];

  // ignore current cell
  board[row][col] = '.';

  // Row check
  if (board[row].includes(value))
    conflicts.push('row');

  // Column check
  for (let r = 0; r < 9; r++) {
    if (board[r][col] === value) {
      conflicts.push('column');
      break;
    }
  }

  // Region check
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;

  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      if (board[r][c] === value) {
        conflicts.push('region');
        r = startRow + 3;
        break;
      }
    }
  }

  if (conflicts.length)
    return { valid: false, conflict: conflicts };

  return { valid: true };
}

/*
  SOLVER
*/

function solvePuzzle(puzzleString) {
  const error = validate(puzzleString);
  if (error) return error;

  const board = stringToBoard(puzzleString);

  if (!solve(board))
    return 'Puzzle cannot be solved';

  return boardToString(board);
}

function solve(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === '.') {
        for (let num = 1; num <= 9; num++) {
          const value = num.toString();
          if (isValid(board, row, col, value)) {
            board[row][col] = value;
            if (solve(board)) return true;
            board[row][col] = '.';
          }
        }
        return false;
      }
    }
  }
  return true;
}

function isValid(board, row, col, value) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === value) return false;
    if (board[i][col] === value) return false;
  }

  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;

  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      if (board[r][c] === value) return false;
    }
  }

  return true;
}

/*
  HELPERS
*/

function stringToBoard(str) {
  const board = [];
  for (let i = 0; i < 9; i++) {
    board.push(str.slice(i * 9, i * 9 + 9).split(''));
  }
  return board;
}

function boardToString(board) {
  return board.map(row => row.join('')).join('');
}

module.exports = {
  validate,
  checkPlacement,
  solvePuzzle
};
