// Chord Rush: sixty seconds, a combo for clean chords in a row, and the ghost of the best run.

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChord } from '../src/theory/chords.js';
import {
  RUSH_SECONDS, RUSH_POOLS, CLEAN_POINTS, RIGHT_POINTS,
  multiplier, nextThreshold, scoreAnswer, rushPool, drawRush, ghostAt, isRecord,
  loadRushRecords, saveRushRecord,
} from '../src/game/rush.js';

const fakeStorage = (seed = {}) => {
  const data = new Map(Object.entries(seed));
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
};

/** A generator that walks a fixed list, so a draw can be read off the test. */
const sequence = values => {
  let at = 0;
  return () => values[at++ % values.length];
};

// ---- The combo ------------------------------------------------------------------------------

test('a round lasts sixty seconds', () => {
  assert.equal(RUSH_SECONDS, 60);
});

test('the multiplier climbs at 3, 6 and 10 clean chords in a row, and stops at ×4', () => {
  const by = [0, 1, 2, 3, 5, 6, 9, 10, 25].map(multiplier);
  assert.deepEqual(by, [1, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test('the next threshold is the combo the multiplier climbs at, none once at ×4', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 9, 10, 40].map(nextThreshold), [3, 3, 6, 6, 10, 10, null, null]);
});

test('a clean chord grows the combo and pays the clean price at the new multiplier', () => {
  assert.deepEqual(scoreAnswer({ right: true, clean: true, combo: 0 }), { combo: 1, points: CLEAN_POINTS, broke: false });
  // The third clean in a row is the one that reaches ×2, and it is paid at ×2.
  assert.deepEqual(scoreAnswer({ right: true, clean: true, combo: 2 }), { combo: 3, points: CLEAN_POINTS * 2, broke: false });
});

test('a chord right but not clean holds the combo and pays half', () => {
  assert.equal(RIGHT_POINTS * 2, CLEAN_POINTS);
  assert.deepEqual(scoreAnswer({ right: true, clean: false, combo: 4 }), { combo: 4, points: RIGHT_POINTS * 2, broke: false });
});

test('a wrong chord pays nothing and breaks the combo', () => {
  assert.deepEqual(scoreAnswer({ right: false, clean: false, combo: 7 }), { combo: 0, points: 0, broke: true });
  assert.deepEqual(scoreAnswer({ right: false, clean: false, combo: 0 }), { combo: 0, points: 0, broke: false });
});

// ---- What is asked ----------------------------------------------------------------------------

test('each pool is in twelve keys, every chord judgeable, spelled as the rest of the game spells', () => {
  for (const id of Object.keys(RUSH_POOLS)) {
    const pool = rushPool(id);
    assert.equal(pool.length, RUSH_POOLS[id].length * 12, id);
    for (const symbol of pool) assert.doesNotThrow(() => parseChord(symbol), symbol);
    assert.ok(!pool.some(symbol => /^(Cb|Fb|B#|E#)/.test(symbol)), id);
  }
  assert.ok(rushPool('sevenths').includes('C#m7'), 'a minor third on Db is written from C#');
  assert.ok(!rushPool('sevenths').includes('Dbm7'));
});

test('an unknown pool falls back to the sevenths', () => {
  assert.deepEqual(rushPool('nope'), rushPool('sevenths'));
});

test('the same chord is never asked twice in a row', () => {
  const pool = ['C', 'F', 'G'];
  // The generator lands on C again first; the draw walks on instead of repeating it.
  assert.equal(drawRush(pool, 'C', sequence([0, 0, 0.5])), 'F');
  assert.equal(drawRush(pool, null, sequence([0])), 'C');
  assert.equal(drawRush(['C'], 'C', sequence([0])), 'C', 'a pool of one has nothing else to give');
});

// ---- The ghost and the record -------------------------------------------------------------------

test('the ghost stands at the score its run had reached by that second', () => {
  const line = [[0, 0], [2.5, 100], [4, 300], [9, 500]];
  assert.equal(ghostAt(line, 0), 0);
  assert.equal(ghostAt(line, 3), 100);
  assert.equal(ghostAt(line, 4), 300);
  assert.equal(ghostAt(line, 59), 500);
  assert.equal(ghostAt(null, 10), null, 'no best run, no ghost');
});

test('a record is a score above the best, and a first round with points', () => {
  assert.equal(isRecord(400, null), true);
  assert.equal(isRecord(0, null), false, 'a round with no points is not a record to race');
  assert.equal(isRecord(400, { score: 400 }), false);
  assert.equal(isRecord(450, { score: 400 }), true);
});

test('the best run of each pool is kept, and a worse one never replaces it', () => {
  const storage = fakeStorage();
  assert.deepEqual(loadRushRecords(storage), {});
  saveRushRecord('sevenths', { score: 900, line: [[0, 0], [1, 100]] }, storage);
  saveRushRecord('sevenths', { score: 500, line: [[0, 0]] }, storage);
  saveRushRecord('triads', { score: 300, line: [[0, 0]] }, storage);
  const records = loadRushRecords(storage);
  assert.equal(records.sevenths.score, 900);
  assert.equal(records.triads.score, 300);
});

test('records that cannot be read come back empty, never as an error', () => {
  assert.deepEqual(loadRushRecords(fakeStorage({ 'sidekeys.rush': '{broken' })), {});
  assert.deepEqual(loadRushRecords({ getItem() { throw new Error('denied'); } }), {});
  assert.deepEqual(loadRushRecords(fakeStorage({ 'sidekeys.rush': '{"sevenths":{"score":"x"}}' })), {});
});
