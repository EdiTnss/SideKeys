// The Progress page (docs/spec-game.md, "Progres"): the twelve-key board, the streak kept through
// a missed day by a freeze, and a backup of everything this browser keeps.
//
// Pure, no DOM. Storage is passed in, so the backup can be tested against a fake one.

import { parseChord, chartSymbol } from '../theory/chords.js';
import { isClean } from '../theory/stars.js';
import { TWELVE } from './path.js';
import { dayStamp } from './progress.js';

/** The board's columns: the twelve keys round the circle of fourths, as the path asks them. */
export const BOARD_KEYS = TWELVE;

/** Each key by pitch class, so C# and Db land in one column. */
const KEY_OF_PC = Object.fromEntries(TWELVE.map(name => [parseChord(name).rootPc, name]));

/** The quality of a symbol without its root and its slash bass, as the review queue files it. */
function qualityOf(symbol, chord) {
  const body = symbol.slice(chord.root.length);
  return chord.bass ? body.slice(0, -(chord.bass.length + 1)) : body;
}

/**
 * Files every judged chord under its key and quality: one more try, and one more clean if it was.
 * An ask passed over with no try (no analysis) is not counted.
 * @param {any} progress
 * @param {Array<{ symbol: string, analysis: any }>} attempts
 * @returns {any} the progress with its mastery moved on
 */
export function recordMastery(progress, attempts) {
  const mastery = { ...(progress.mastery ?? {}) };
  for (const attempt of attempts) {
    if (!attempt.analysis) continue;
    const chord = parseChord(attempt.symbol);
    const cell = `${KEY_OF_PC[chord.rootPc]}|${qualityOf(attempt.symbol, chord)}`;
    const before = mastery[cell] ?? { tries: 0, clean: 0 };
    mastery[cell] = { tries: before.tries + 1, clean: before.clean + (isClean(attempt.analysis) ? 1 : 0) };
  }
  return { ...progress, mastery };
}

/**
 * How far a cell has come: 0 untried, 1 tried, 2 half clean over four tries or more,
 * 3 mastered (four in five clean, over five tries or more).
 * @param {{ tries: number, clean: number } | undefined} cell
 * @returns {0 | 1 | 2 | 3}
 */
export function masteryLevel(cell) {
  if (!cell || !cell.tries) return 0;
  const share = cell.clean / cell.tries;
  if (cell.tries >= 5 && share >= 0.8) return 3;
  if (cell.tries >= 4 && share >= 0.5) return 2;
  return 1;
}

/**
 * The board: one row per quality, one cell per key.
 * @param {any} progress
 * @param {string[]} qualities
 * @returns {Array<{ quality: string, cells: Array<{ key: string, symbol: string, level: number, tries: number, clean: number }> }>}
 */
export function masteryBoard(progress, qualities) {
  const mastery = progress.mastery ?? {};
  return qualities.map(quality => ({
    quality,
    cells: BOARD_KEYS.map(key => {
      const cell = mastery[`${key}|${quality}`];
      return { key, symbol: chartSymbol(key, quality), level: masteryLevel(cell), tries: cell?.tries ?? 0, clean: cell?.clean ?? 0 };
    }),
  }));
}

// ---- The streak, with freezes ----------------------------------------------------------------

/** Seven days in a row earn a freeze; two can be banked. */
const FREEZE_EVERY = 7;
const FREEZES_MAX = 2;

function addDays(date, by) {
  const [year, month, day] = date.split('-').map(Number);
  return dayStamp(new Date(year, month - 1, day + by));
}

/**
 * The streak as the Progress page tells it: a missed day is bridged by a freeze when one is in
 * the bank, and every seventh day of a streak banks one (two at most). Today is never missed,
 * because the day is not over. Worked out from the days alone, so nothing new is stored.
 * @param {any} progress
 * @param {string} today
 * @returns {{ count: number, frozen: string[], freezes: number }}
 */
export function keptStreak(progress, today) {
  const days = progress.days ?? {};
  const played = Object.keys(days).filter(date => days[date] && date <= today).sort();
  if (!played.length) return { count: 0, frozen: [], freezes: 0 };
  let count = 0;
  let freezes = 0;
  let frozen = [];
  for (let date = played[0]; date <= today; date = addDays(date, 1)) {
    if (days[date]) {
      count += 1;
      if (count % FREEZE_EVERY === 0) freezes = Math.min(FREEZES_MAX, freezes + 1);
    } else if (date === today) {
      break;
    } else if (freezes > 0) {
      freezes -= 1;
      frozen.push(date);
    } else {
      count = 0;
      frozen = [];
    }
  }
  return { count, frozen, freezes };
}

// ---- Backup ------------------------------------------------------------------------------------

const PREFIX = 'sidekeys.';
/** What a reset leaves: the language and the welcome are the browser's, not the progress. */
const KEPT_ON_RESET = new Set(['sidekeys.locale', 'sidekeys.welcomed']);

/**
 * @typedef {object} KeyedStorage
 * @property {number} length
 * @property {(index: number) => string | null} key
 * @property {(key: string) => string | null} getItem
 * @property {(key: string, value: string) => void} setItem
 * @property {(key: string) => void} removeItem
 */

/** @param {KeyedStorage} storage */
function ownKeys(storage) {
  const keys = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(PREFIX)) keys.push(key);
  }
  return keys;
}

/**
 * Everything SideKeys keeps in this browser, as one JSON text to save as a file.
 * @param {KeyedStorage} [storage]
 * @returns {string}
 */
export function exportProgress(storage = globalThis.localStorage) {
  const keys = Object.fromEntries(ownKeys(storage).map(key => [key, storage.getItem(key)]));
  return JSON.stringify({ app: 'sidekeys', version: 1, exported: new Date().toISOString(), keys }, null, 2);
}

/**
 * Reads a backup back in. It replaces what is there rather than merging, so the browser ends up
 * as the one the file came from. A file that is not a SideKeys backup changes nothing.
 * @param {string} text
 * @param {KeyedStorage} [storage]
 * @returns {{ ok: true, count: number } | { ok: false }}
 */
export function importProgress(text, storage = globalThis.localStorage) {
  let data;
  try { data = JSON.parse(text); } catch { return { ok: false }; }
  if (!data || data.app !== 'sidekeys' || !data.keys || typeof data.keys !== 'object') return { ok: false };
  const entries = Object.entries(data.keys);
  if (!entries.every(([key, value]) => key.startsWith(PREFIX) && typeof value === 'string')) return { ok: false };
  for (const key of ownKeys(storage)) storage.removeItem(key);
  for (const [key, value] of entries) storage.setItem(key, value);
  return { ok: true, count: entries.length };
}

/**
 * Clears the progress, the records and the choices; keeps the language and the welcome.
 * @param {KeyedStorage} [storage]
 */
export function resetProgress(storage = globalThis.localStorage) {
  for (const key of ownKeys(storage)) if (!KEPT_ON_RESET.has(key)) storage.removeItem(key);
}
