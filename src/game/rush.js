// Chord Rush: sixty seconds, as many chords as the hands can find, a combo for clean ones in a row,
// and the ghost of the best round racing alongside (docs/spec-game.md, "Chord Rush").
//
// Pure, no DOM. The verdict on each chord is the analyzer's, through isRight and isClean, so a
// chord is right here exactly when it is right on the path. What this file adds is the price of
// an answer, which chord comes next, and the memory of the best round.

import { chartSymbol } from '../theory/chords.js';
import { TWELVE } from './path.js';
import { storageKey } from '../storage.js';

export const RUSH_SECONDS = 60;

/** A clean chord is worth twice a chord that is only right. */
export const CLEAN_POINTS = 100;
export const RIGHT_POINTS = 50;

/** The combo at which the multiplier climbs to ×2, ×3 and ×4. */
const THRESHOLDS = [3, 6, 10];

/** What a round can ask, by quality, in all twelve keys. */
export const RUSH_POOLS = Object.freeze({
  triads: Object.freeze(['', 'm']),
  sevenths: Object.freeze(['maj7', 'm7', '7', 'm7b5']),
  all: Object.freeze(['', 'm', 'maj7', 'm7', '7', 'm7b5', 'dim7', 'm6']),
});

/**
 * The multiplier a combo has reached: ×1, then ×2 at 3, ×3 at 6, ×4 from 10.
 * @param {number} combo  clean chords in a row
 * @returns {number}
 */
export function multiplier(combo) {
  return 1 + THRESHOLDS.filter(at => combo >= at).length;
}

/**
 * The combo at which the multiplier climbs next, or null once it is at ×4.
 * @param {number} combo
 * @returns {number | null}
 */
export function nextThreshold(combo) {
  return THRESHOLDS.find(at => combo < at) ?? null;
}

/**
 * What one answer is worth, and the combo it leaves.
 * - Clean: the combo grows by one, and the chord pays CLEAN_POINTS at the multiplier it reached.
 * - Right but not clean: the combo holds, and the chord pays RIGHT_POINTS at the multiplier it has.
 *   Holding rather than breaking is on purpose: a doubled third on a fast round is not a wrong chord.
 * - Wrong: nothing, and the combo goes back to zero. `broke` says a combo was lost (it was above zero).
 * @param {{ right: boolean, clean: boolean, combo: number }} answer
 * @returns {{ combo: number, points: number, broke: boolean }}
 */
export function scoreAnswer({ right, clean, combo }) {
  if (!right) return { combo: 0, points: 0, broke: combo > 0 };
  if (clean) return { combo: combo + 1, points: CLEAN_POINTS * multiplier(combo + 1), broke: false };
  return { combo, points: RIGHT_POINTS * multiplier(combo), broke: false };
}

/**
 * The chords of a pool in twelve keys, spelled as the rest of the game spells them (`chartSymbol`:
 * a minor third on Db or Gb is written from C# or F#). An unknown pool is the sevenths.
 * @param {string} id
 * @returns {string[]}
 */
export function rushPool(id) {
  const qualities = RUSH_POOLS[id] ?? RUSH_POOLS.sevenths;
  return TWELVE.flatMap(key => qualities.map(quality => chartSymbol(key, quality)));
}

/**
 * The next chord: any in the pool but the one just asked, so a chord never comes twice in a row.
 * @param {string[]} pool
 * @param {string | null} previous
 * @param {() => number} [random]
 * @returns {string}
 */
export function drawRush(pool, previous, random = Math.random) {
  if (pool.length < 2) return pool[0];
  let symbol = pool[Math.floor(random() * pool.length)];
  for (let tries = 0; symbol === previous && tries < 8; tries += 1) {
    symbol = pool[Math.floor(random() * pool.length)];
  }
  if (symbol === previous) symbol = pool[(pool.indexOf(previous) + 1) % pool.length];
  return symbol;
}

/**
 * Where the ghost stands: the score its round had reached by `seconds`. The line is the round's
 * score after every answer that paid, as [seconds, score] pairs in time order. Null with no ghost.
 * @param {Array<[number, number]> | null | undefined} line
 * @param {number} seconds
 * @returns {number | null}
 */
export function ghostAt(line, seconds) {
  if (!line) return null;
  let score = 0;
  for (const [at, reached] of line) {
    if (at > seconds) break;
    score = reached;
  }
  return score;
}

/**
 * A record beats the best round; the first round with any points is one.
 * @param {number} score
 * @param {{ score: number } | null | undefined} best
 * @returns {boolean}
 */
export function isRecord(score, best) {
  return score > 0 && (!best || score > best.score);
}

const KEY = storageKey('rush');

/**
 * The best round of each pool, which is also its ghost. Anything unreadable comes back empty.
 * @param {Pick<Storage, 'getItem'>} [storage]
 * @returns {Record<string, { score: number, line: Array<[number, number]>, at?: number }>}
 */
export function loadRushRecords(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? '{}');
    if (!saved || typeof saved !== 'object') return {};
    const records = {};
    for (const [id, best] of Object.entries(saved)) {
      if (best && Number.isFinite(best.score) && Array.isArray(best.line)) records[id] = best;
    }
    return records;
  } catch {
    return {};
  }
}

/**
 * Keeps a round as the pool's best if it is a record; a worse round changes nothing.
 * @param {string} id
 * @param {{ score: number, line: Array<[number, number]> }} round
 * @param {Pick<Storage, 'getItem' | 'setItem'>} [storage]
 * @returns {boolean}  whether it was kept
 */
export function saveRushRecord(id, round, storage = globalThis.localStorage) {
  const records = loadRushRecords(storage);
  if (!isRecord(round.score, records[id])) return false;
  records[id] = { score: round.score, line: round.line, at: Date.now() };
  try {
    storage.setItem(KEY, JSON.stringify(records));
  } catch {
    return false;
  }
  return true;
}
