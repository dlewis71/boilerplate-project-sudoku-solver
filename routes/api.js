const router = require('express').Router();
const { solvePuzzle, checkPlacement, validate } = require('../controllers/sudoku-solver');


router.post('/solve', (req, res) => {
  const { puzzle } = req.body;

  if (!puzzle)
    return res.json({ error: 'Required field missing' });

  const result = solvePuzzle(puzzle);

  if (
    result === 'Invalid characters in puzzle' ||
    result === 'Expected puzzle to be 81 characters long' ||
    result === 'Puzzle cannot be solved'
  ) {
    return res.json({ error: result });
  }

  return res.json({ solution: result });
});


router.post('/check', (req, res) => {
  const { puzzle, coordinate, value } = req.body;

  if (!puzzle || !coordinate || !value)
    return res.json({ error: 'Required field(s) missing' });

  const validationError = validate(puzzle);
  if (validationError)
    return res.json({ error: validationError });

  const result = checkPlacement(puzzle, coordinate, value);

  if (typeof result === 'string')
    return res.json({ error: result });

  return res.json(result);
});



module.exports = router;