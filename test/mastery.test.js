// The Progress page: the twelve-key board, the streak with its freezes, and the backup of
// everything this browser keeps.

import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeVoicing } from '../src/theory/analyzer.js';
import { parseChord } from '../src/theory/chords.js';
import { emptyProgress, loadProgress, saveProgress, recordRun } from '../src/game/progress.js';
import {
  BOARD_KEYS, recordMastery, masteryLevel, masteryBoard, keptStreak,
  exportProgress, importProgress, resetProgress,
} from '../src/game/mastery.js';

function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: k => data.delete(k),
    dump: () => Object.fromEntries(data),
  };
}

const attempt = (symbol, notes) => ({ symbol, notes, analysis: analyzeVoicing(notes, parseChord(symbol)) });
const CLEAN_CMAJ7 = [48, 52, 55, 59];
const WRONG_CMAJ7 = [48, 51, 55, 58];

test('the board has the twelve keys round the circle of fourths', () => {
  assert.deepEqual(BOARD_KEYS, ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'B', 'E', 'A', 'D', 'G']);
});

test('every judged chord is counted under its key and quality; one with no try is not', () => {
  let progress = recordMastery(emptyProgress(), [
    attempt('Cmaj7', CLEAN_CMAJ7), attempt('Cmaj7', WRONG_CMAJ7), { symbol: 'Cmaj7', notes: [], analysis: null },
    attempt('C#m7', [49, 52, 56, 59]),
  ]);
  assert.deepEqual(progress.mastery['C|maj7'], { tries: 2, clean: 1 });
  assert.deepEqual(progress.mastery['Db|m7'], { tries: 1, clean: 1 }, 'C# and Db are one column');
  progress = recordMastery(progress, [attempt('Cmaj7', CLEAN_CMAJ7)]);
  assert.deepEqual(progress.mastery['C|maj7'], { tries: 3, clean: 2 });
});

test('a major triad is filed under its empty quality, as the review queue files it', () => {
  const progress = recordMastery(emptyProgress(), [attempt('F', [53, 57, 60])]);
  assert.deepEqual(progress.mastery['F|'], { tries: 1, clean: 1 });
});

test('a cell climbs from untried to mastered by its share of clean answers', () => {
  assert.equal(masteryLevel(undefined), 0);
  assert.equal(masteryLevel({ tries: 1, clean: 0 }), 1, 'tried');
  assert.equal(masteryLevel({ tries: 2, clean: 2 }), 1, 'too few to judge');
  assert.equal(masteryLevel({ tries: 4, clean: 2 }), 2, 'half clean');
  assert.equal(masteryLevel({ tries: 5, clean: 4 }), 3, 'mastered');
  assert.equal(masteryLevel({ tries: 10, clean: 7 }), 2);
});

test('the board is one row per quality asked, one cell per key', () => {
  const progress = recordMastery(emptyProgress(), [attempt('Cmaj7', CLEAN_CMAJ7)]);
  const board = masteryBoard(progress, ['maj7', 'm7']);
  assert.equal(board.length, 2);
  assert.equal(board[0].quality, 'maj7');
  assert.equal(board[0].cells.length, 12);
  assert.deepEqual(board[0].cells[0], { key: 'C', symbol: 'Cmaj7', level: 1, tries: 1, clean: 1 });
  assert.equal(board[1].cells[5].symbol, 'C#m7', 'a cell is named as a chart would write it');
});

test('the mastery survives a save and a load', () => {
  const store = storage();
  const progress = recordMastery(recordRun(emptyProgress(), { levelId: 'a', stars: 1, today: '2026-12-08' }), [attempt('Cmaj7', CLEAN_CMAJ7)]);
  saveProgress(progress, store);
  assert.deepEqual(loadProgress(store).mastery, progress.mastery);
});

test('a missed day is bridged by a freeze, earned every seven days, two at most', () => {
  const days = {};
  // Ten days played, one missed, three played: the seventh day earned the freeze that bridges.
  for (let d = 1; d <= 10; d++) days[`2026-11-${String(d).padStart(2, '0')}`] = 60;
  for (let d = 12; d <= 14; d++) days[`2026-11-${d}`] = 60;
  const kept = keptStreak({ ...emptyProgress(), days }, '2026-11-14');
  assert.equal(kept.count, 13);
  assert.deepEqual(kept.frozen, ['2026-11-11']);
  assert.equal(kept.freezes, 0);
});

test('without a freeze in the bank a missed day still ends the streak, and today is never missed', () => {
  const days = { '2026-11-01': 60, '2026-11-02': 60, '2026-11-04': 60 };
  assert.deepEqual(keptStreak({ ...emptyProgress(), days }, '2026-11-04'), { count: 1, frozen: [], freezes: 0 });
  assert.equal(keptStreak({ ...emptyProgress(), days }, '2026-11-05').count, 1, 'today is not over');
  assert.equal(keptStreak({ ...emptyProgress(), days }, '2026-11-06').count, 0);
  assert.equal(keptStreak(emptyProgress(), '2026-11-06').count, 0);
});

test('fourteen days in a row bank two freezes, and a twenty-first does not bank a third', () => {
  const days = {};
  for (let d = 1; d <= 21; d++) days[`2026-11-${String(d).padStart(2, '0')}`] = 60;
  assert.equal(keptStreak({ ...emptyProgress(), days }, '2026-11-21').freezes, 2);
});

test('the backup holds every SideKeys key and nothing else, and reads back into an empty browser', () => {
  const from = storage({ 'sidekeys.progress': '{"stars":{}}', 'sidekeys.rush': '{}', 'other.thing': 'x' });
  const text = exportProgress(from);
  const data = JSON.parse(text);
  assert.equal(data.app, 'sidekeys');
  assert.deepEqual(Object.keys(data.keys).sort(), ['sidekeys.progress', 'sidekeys.rush']);
  const to = storage({ 'sidekeys.stale': '1' });
  assert.deepEqual(importProgress(text, to), { ok: true, count: 2 });
  assert.deepEqual(to.dump(), { 'sidekeys.progress': '{"stars":{}}', 'sidekeys.rush': '{}' }, 'an import replaces, it does not merge');
});

test('a file that is not a SideKeys backup changes nothing', () => {
  const to = storage({ 'sidekeys.progress': 'keep' });
  for (const text of ['nope', '{}', '{"app":"other","keys":{}}', '{"app":"sidekeys","keys":{"evil.key":"1"}}', '{"app":"sidekeys","keys":{"sidekeys.a":5}}']) {
    assert.equal(importProgress(text, to).ok, false, text);
  }
  assert.deepEqual(to.dump(), { 'sidekeys.progress': 'keep' });
});

test('a reset removes every SideKeys key, the language and the welcome kept', () => {
  const store = storage({ 'sidekeys.progress': '1', 'sidekeys.rush': '1', 'sidekeys.locale': 'ro', 'sidekeys.welcomed': '1', 'other': 'x' });
  resetProgress(store);
  assert.deepEqual(store.dump(), { 'sidekeys.locale': 'ro', 'sidekeys.welcomed': '1', other: 'x' });
});
