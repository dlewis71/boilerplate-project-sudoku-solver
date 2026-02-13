const chai = require('chai');
const chaiHttp = require('chai-http');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', () => {

  suite('POST /api/solve', () => {
    const validPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
    const solutionString = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';

    test('Solve a puzzle with valid puzzle string', (done) => {
      chai.request(server)
        .post('/api/solve')
        .send({ puzzle: validPuzzle })
        .end((err, res) => {
          assert.equal(res.status, 200);
          assert.equal(res.body.solution, solutionString);
          done();
        });
    });

    test('Solve a puzzle with missing puzzle string', (done) => {
      chai.request(server)
        .post('/api/solve')
        .send({})
        .end((err, res) => {
          assert.equal(res.status, 200);
          assert.equal(res.body.error, 'Required field missing');
          done();
        });
    });

    test('Solve a puzzle with invalid characters', (done) => {
      chai.request(server)
        .post('/api/solve')
        .send({ puzzle: validPuzzle.replace('1', 'x') })
        .end((err, res) => {
          assert.equal(res.body.error, 'Invalid characters in puzzle');
          done();
        });
    });

    test('Solve a puzzle with incorrect length', (done) => {
      chai.request(server)
        .post('/api/solve')
        .send({ puzzle: '12345' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Expected puzzle to be 81 characters long');
          done();
        });
    });

    test('Solve a puzzle that cannot be solved', (done) => {
      const invalidPuzzle = validPuzzle.replace('.', '9').replace('.', '9'); // Force conflict
      // Actually replacing two dots with 9 might not guarantee unsolvable, but let's try a direct conflict
      // A1 is 1. Replace A2 (.) with 1.
      const unsolvable = '1' + '1' + validPuzzle.slice(2);
      chai.request(server)
        .post('/api/solve')
        .send({ puzzle: unsolvable })
        .end((err, res) => {
          assert.equal(res.body.error, 'Puzzle cannot be solved');
          done();
        });
    });
  });

  suite('POST /api/check', () => {
    const validPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';

    test('Check a puzzle placement with all fields', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'A2', value: '3' })
        .end((err, res) => {
          assert.property(res.body, 'valid');
          assert.isTrue(res.body.valid);
          done();
        });
    });

    test('Check a puzzle placement with single placement conflict', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'A2', value: '4' })
        .end((err, res) => {
          assert.isFalse(res.body.valid);
          assert.property(res.body, 'conflict');
          assert.lengthOf(res.body.conflict, 1);
          assert.include(res.body.conflict, 'row');
          done();
        });
    });

    test('Check a puzzle placement with multiple placement conflicts', (done) => {
      // A5, value 4. Row + Column (not Region).
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'A5', value: '4' })
        .end((err, res) => {
          assert.isFalse(res.body.valid);
          assert.property(res.body, 'conflict');
          assert.lengthOf(res.body.conflict, 2);
          assert.includeMembers(res.body.conflict, ['row', 'column']);
          done();
        });
    });

    test('Check a puzzle placement with all placement conflicts', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'A2', value: '2' })
        .end((err, res) => {
          assert.isFalse(res.body.valid);
          assert.property(res.body, 'conflict');
          assert.lengthOf(res.body.conflict, 3);
          assert.includeMembers(res.body.conflict, ['row', 'column', 'region']);
          done();
        });
    });

    test('Check a puzzle placement with missing required fields', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, value: '3' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Required field(s) missing');
          done();
        });
    });

    test('Check a puzzle placement with invalid characters', (done) => {
      const invalidPuzzle = validPuzzle.replace('1', 'x');
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: invalidPuzzle, coordinate: 'A1', value: '3' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Invalid characters in puzzle');
          done();
        });
    });

    test('Check a puzzle placement with incorrect length', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: '12345', coordinate: 'A1', value: '3' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Expected puzzle to be 81 characters long');
          done();
        });
    });

    test('Check a puzzle placement with invalid placement coordinate', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'Z9', value: '3' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Invalid coordinate');
          done();
        });
    });

    test('Check a puzzle placement with invalid placement value', (done) => {
      chai.request(server)
        .post('/api/check')
        .send({ puzzle: validPuzzle, coordinate: 'A1', value: '0' })
        .end((err, res) => {
          assert.equal(res.body.error, 'Invalid value');
          done();
        });
    });
  });

});
