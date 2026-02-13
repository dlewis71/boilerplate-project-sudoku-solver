const chai = require('chai');
const assert = chai.assert;

const {
  validate,
  checkPlacement,
  solvePuzzle
} = require('../controllers/sudoku-solver.js');

suite('Unit Tests', () => {
  const validPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
  const solution = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
  const invalidCharPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37x';
  const invalidLenPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37';

  suite('Logic Handler', () => {
    test('Logic handles a valid puzzle string of 81 characters', () => {
      assert.isNull(validate(validPuzzle));
    });

    test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
      assert.equal(validate(invalidCharPuzzle), 'Invalid characters in puzzle');
    });

    test('Logic handles a puzzle string that is not 81 characters in length', () => {
      assert.equal(validate(invalidLenPuzzle), 'Expected puzzle to be 81 characters long');
    });

    test('Logic handles a valid row placement', () => {
      const res = checkPlacement(validPuzzle, 'A2', '3');
      assert.isTrue(res.valid);
    });

    test('Logic handles an invalid row placement', () => {
      const res = checkPlacement(validPuzzle, 'A2', '1');
      assert.isFalse(res.valid);
      assert.include(res.conflict, 'row');
    });

    test('Logic handles a valid column placement', () => {
      const res = checkPlacement(validPuzzle, 'B1', '9'); // B1 is empty, col 1 has 9? No wait.
      // B1 is index 9.
      // '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'
      // A: 1 . 5 . . 2 . 8 4
      // B: . . 6 3 . 1 2 . 7
      // B1 is empty. Val 9.
      // Col 1: 1 . . . 8 . . . 2 -> No 9 in col 1.
      assert.isTrue(checkPlacement(validPuzzle, 'B1', '9').valid);
    });

    test('Logic handles an invalid column placement', () => {
      // Col 1 has 1 (A1).
      const res = checkPlacement(validPuzzle, 'B1', '1');
      assert.isFalse(res.valid);
      assert.include(res.conflict, 'column');
    });

    test('Logic handles a valid region (3x3 grid) placement', () => {
      assert.isTrue(checkPlacement(validPuzzle, 'B1', '9').valid);
    });

    test('Logic handles an invalid region (3x3 grid) placement', () => {
      // Region 1 (top-left) has 1, 5, 6, 3.
      // A1=1, A3=5.
      // B3=6, B6.. wait check indices.
      // A: 0-8
      // B: 9-17
      // B3 is index 11.
      // String[11] is '6'. ('..6')
      // So region has 6.
      const res = checkPlacement(validPuzzle, 'A2', '6');
      assert.isFalse(res.valid);
      assert.include(res.conflict, 'region');
    });

    test('Valid puzzle strings pass the solver', () => {
      assert.equal(solvePuzzle(validPuzzle), solution);
    });

    test('Invalid puzzle strings fail the solver', () => {
      // Create an unsolvable puzzle by forcing a conflict
      const unsolvable = validPuzzle.replace('.', '5'); // Simply making a dot a number might not make it unsolvable, but let's try a direct conflict
      // A1 is 1. Let's make A2 (which is '.') be 1.
      const invalid = '1' + '1' + validPuzzle.slice(2);
      assert.equal(solvePuzzle(invalid), 'Puzzle cannot be solved');
    });

    test('Solver returns the expected solution for an incomplete puzzle', () => {
      assert.equal(solvePuzzle(validPuzzle), solution);
    });
  });
});
