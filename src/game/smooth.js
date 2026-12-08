// Smooth Operator: a progression played once through, any voicing, and the score is the number
// of semitones the voices travel from chord to chord (docs/spec-game.md, "Smooth Operator").
// Lower is better. The first chord is free; choosing it well is the game.
//
// Pure, no DOM. Movement is compareVoicings, the same measure the third star uses on the path, and
// the bar for the stars is that star's bar for the progression.

import { compareVoicings } from '../theory/voiceLeading.js';
import { progressionFor } from './training.js';
import { storageKey } from '../storage.js';

const KEY = storageKey('smooth');

/** The chords of a library progression in a key, each once where the chart repeats it. */
function chain(id, key) {
  const out = [];
  for (const bar of progressionFor(id, key).bars) {
    for (const chord of bar.chords) if (out[out.length - 1] !== chord.symbol) out.push(chord.symbol);
  }
  return out;
}

/**
 * The rounds, by id: what is played, and which progression's bar the stars use.
 * @type {Readonly<Record<string, { name: string, bar: string, chords: () => string[] }>>}
 */
export const SMOOTH_ROUNDS = Object.freeze({
  'ii-V-I-x3': { name: 'ii–V–I: C, Bb, Ab', bar: 'ii-V-I', chords: () => [...chain('ii-V-I', 'C'), ...chain('ii-V-I', 'Bb'), ...chain('ii-V-I', 'Ab')] },
  turn: { name: 'Turnaround: F ×2', bar: 'turnaround', chords: () => { const once = chain('turnaround', 'F'); return [...once, ...once, 'Fmaj7']; } },
  minor: { name: 'ii–V–i: D, C', bar: 'ii-V-i', chords: () => [...chain('ii-V-i', 'D'), ...chain('ii-V-i', 'C')] },
});

/**
 * The chords of a round, in order. An unknown id plays the first round.
 * @param {string} id
 * @returns {string[]}
 */
export function smoothChords(id) {
  return (SMOOTH_ROUNDS[id] ?? Object.values(SMOOTH_ROUNDS)[0]).chords();
}

/**
 * One step between two voicings: the semitones moved, the notes kept, and how many voices were paired.
 * @param {number[]} previous
 * @param {number[]} next
 * @returns {{ movement: number, commonTones: number, pairs: number, moves: Array<{ from: number, to: number, semitones: number }> }}
 */
export function smoothStep(previous, next) {
  const comparison = compareVoicings(previous, next);
  return {
    movement: comparison.movement,
    commonTones: comparison.commonTones,
    pairs: comparison.pairs.length,
    moves: comparison.pairs,
  };
}

/**
 * Stars for a finished round: three at or under the bar per voice, two up to 1.6 times it, else one.
 * @param {{ total: number, pairs: number, threshold: number }} round
 * @returns {1 | 2 | 3}
 */
export function smoothStars({ total, pairs, threshold }) {
  const average = pairs ? total / pairs : 0;
  if (average <= threshold) return 3;
  if (average <= threshold * 1.6) return 2;
  return 1;
}

/**
 * The smallest total of each round, from this browser.
 * @param {Pick<Storage, 'getItem'>} [storage]
 * @returns {Record<string, number>}
 */
export function loadSmoothRecords(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? '{}');
    if (!saved || typeof saved !== 'object') return {};
    return Object.fromEntries(Object.entries(saved).filter(([, total]) => Number.isFinite(total)));
  } catch {
    return {};
  }
}

/**
 * Keeps a total as the round's record if it is smaller than the one kept.
 * @param {string} id
 * @param {number} total
 * @param {Pick<Storage, 'getItem' | 'setItem'>} [storage]
 * @returns {boolean}  whether it was kept
 */
export function saveSmoothRecord(id, total, storage = globalThis.localStorage) {
  const records = loadSmoothRecords(storage);
  if (id in records && records[id] <= total) return false;
  records[id] = total;
  try {
    storage.setItem(KEY, JSON.stringify(records));
  } catch {
    return false;
  }
  return true;
}
