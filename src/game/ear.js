// Ghicește (ear training): the app plays, the player names what it played. Three modes: the
// chord's quality, the shape of a voicing, and a four-chord progression. Playable without a
// keyboard, so it works on a phone.
//
// Pure, no DOM. Every voicing built here is checked by test/ear.test.js against the analyzer, so
// what the screen calls the answer is what the engine reads in the notes it plays.

import { parseChord, chartSymbol } from '../theory/chords.js';
import { analyzeVoicing } from '../theory/analyzer.js';
import { compareVoicings } from '../theory/voiceLeading.js';
import { spellPlain, midiToName } from '../theory/notes.js';

const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Progressions are asked in keys whose chords all read plainly (no Cb, no double flats). */
const PROGRESSION_KEYS = [0, 5, 10, 3, 7, 2, 9];

/** What each mode asks, level by level. The first level is the default. */
export const EAR_MODES = Object.freeze({
  chord: Object.freeze({
    triads: Object.freeze(['', 'm', 'sus4']),
    sevenths: Object.freeze(['maj7', 'm7', '7', 'm7b5', 'dim7']),
    extensions: Object.freeze(['maj7', 'm7', '6', '9', '13', '7#11', 'maj7#11']),
  }),
  voicing: Object.freeze({
    three: Object.freeze(['close', 'drop2', 'shell']),
    four: Object.freeze(['close', 'drop2', 'shell', 'rootless']),
  }),
  progression: Object.freeze({
    pop: Object.freeze({
      'I – IV – V – I': [[0, ''], [5, ''], [7, ''], [0, '']],
      'I – V – vi – IV': [[0, ''], [7, ''], [9, 'm'], [5, '']],
      'I – vi – IV – V': [[0, ''], [9, 'm'], [5, ''], [7, '']],
      'vi – IV – I – V': [[9, 'm'], [5, ''], [0, ''], [7, '']],
    }),
    jazz: Object.freeze({
      'ii – V – I': [[2, 'm7'], [7, '7'], [0, 'maj7'], [0, 'maj7']],
      'I – vi – ii – V': [[0, 'maj7'], [9, 'm7'], [2, 'm7'], [7, '7']],
      'iii – VI – ii – V': [[4, 'm7'], [9, '7'], [2, 'm7'], [7, '7']],
      'iiø – V – i': [[2, 'm7b5'], [7, '7'], [0, 'm6'], [0, 'm6']],
      'I7 – IV7 – I7 – V7': [[0, '7'], [5, '7'], [0, '7'], [7, '7']],
    }),
  }),
});

/** The colour above the root, for the extensions level: intervals over the octave above the bass. */
const EXTENSIONS = {
  maj7: [4, 7, 11], m7: [3, 7, 10], 6: [4, 7, 9], 9: [4, 7, 10, 14],
  13: [10, 14, 16, 21], '7#11': [4, 10, 14, 18], 'maj7#11': [4, 11, 14, 18],
};

/** The shapes the analyzer reads, by the name this mode answers with. */
const SHAPE_OF_TYPE = { close: 'close', 'drop-2': 'drop2', shell: 'shell', 'rootless-A': 'rootless' };

/**
 * The levels of a mode, in order.
 * @param {string} mode  'chord' | 'voicing' | 'progression'
 * @returns {string[]}
 */
export function earLevels(mode) {
  return Object.keys(EAR_MODES[mode] ?? EAR_MODES.chord);
}

/** The first MIDI note at or above `from` with pitch class `pc`. */
const up = (from, pc) => from + ((pc - (from % 12) + 12) % 12);

/** Notes stacked upward from a first note, each the next pitch class above the last. */
function stack(first, pcs) {
  const notes = [first];
  for (const pc of pcs) notes.push(up(notes[notes.length - 1] + 1, pc));
  return notes;
}

const pick = (list, random) => list[Math.floor(random() * list.length)];

/**
 * A voicing of a seventh chord in one of the four shapes.
 * @param {string} symbol
 * @param {'close' | 'drop2' | 'shell' | 'rootless'} shape
 * @returns {number[]}
 */
function shapeVoicing(symbol, shape) {
  const [root, third, fifth, seventh] = parseChord(symbol).chordTones;
  let base = 48 + root;
  if (base < 50) base += 12;
  const close = stack(base, [third, fifth, seventh]);
  if (shape === 'close') return close;
  if (shape === 'drop2') {
    const dropped = close.splice(close.length - 2, 1)[0] - 12;
    return [dropped, ...close].sort((a, b) => a - b);
  }
  if (shape === 'shell') {
    const low = base - 12 < 40 ? base : base - 12;
    const top = up(low + 1, seventh);
    return [low, top, up(top + 1, third)];
  }
  return stack(up(52, third), [fifth, seventh, (root + 2) % 12]);
}

/** A close triad in the middle of the keyboard. */
function closeTriad(symbol) {
  const chord = parseChord(symbol);
  let base = 48 + chord.rootPc;
  if (base < 52) base += 12;
  return stack(base, chord.chordTones.slice(1));
}

/** Root in the bass, the colour an octave above it. */
function extensionVoicing(rootPc, quality) {
  const bass = 36 + rootPc;
  return [bass, ...EXTENSIONS[quality].map(interval => bass + 12 + interval)];
}

/**
 * Four chords, the bass on the root and the right hand moving as little as it can.
 * @param {string[]} symbols
 * @returns {number[][]}
 */
function progressionVoicings(symbols) {
  let previous = null;
  return symbols.map(symbol => {
    const chord = parseChord(symbol);
    const tones = chord.chordTones;
    const candidates = [];
    for (let inversion = 0; inversion < tones.length; inversion++) {
      const order = [...tones.slice(inversion), ...tones.slice(0, inversion)];
      for (const base of [53, 55, 57, 59]) {
        const notes = stack(up(base, order[0]), order.slice(1));
        if (notes[notes.length - 1] <= 76) candidates.push(notes);
      }
    }
    const chosen = previous
      ? candidates.reduce((best, next) =>
          compareVoicings(previous, next).movement < compareVoicings(previous, best).movement ? next : best)
      : candidates.find(notes => notes[0] >= 55) ?? candidates[0];
    previous = chosen;
    return [36 + chord.rootPc, ...chosen];
  });
}

/**
 * @typedef {object} EarQuestion
 * @property {string} mode
 * @property {string} level
 * @property {string[]} chords   the symbols played, in order
 * @property {number[][]} notes  MIDI notes of each chord
 * @property {string} answer     one of options
 * @property {string[]} options  what the player chooses from: quality suffixes, shape names, or progression names
 */

/**
 * One question. An unknown mode reads as 'chord', an unknown level as the mode's first.
 * @param {string} mode
 * @param {string} level
 * @param {() => number} [random]
 * @returns {EarQuestion}
 */
export function earQuestion(mode, level, random = Math.random) {
  if (!EAR_MODES[mode]) mode = 'chord';
  if (!EAR_MODES[mode][level]) level = earLevels(mode)[0];
  const rootPc = Math.floor(random() * 12);

  if (mode === 'chord') {
    const options = [...EAR_MODES.chord[level]];
    const quality = pick(options, random);
    const symbol = chartSymbol(NAMES[rootPc], quality);
    const notes = level === 'triads' ? closeTriad(symbol)
      : level === 'extensions' ? extensionVoicing(rootPc, quality)
      : shapeVoicing(symbol, random() < 0.5 ? 'close' : 'drop2');
    return { mode, level, chords: [symbol], notes: [notes], answer: quality, options };
  }

  if (mode === 'voicing') {
    const options = [...EAR_MODES.voicing[level]];
    const symbol = chartSymbol(NAMES[rootPc], pick(['maj7', 'm7', '7'], random));
    const shape = pick(options, random);
    const notes = shapeVoicing(symbol, shape);
    const read = SHAPE_OF_TYPE[analyzeVoicing(notes, parseChord(symbol)).voicing.type] ?? shape;
    return { mode, level, chords: [symbol], notes: [notes], answer: read, options };
  }

  const list = EAR_MODES.progression[level];
  const options = Object.keys(list);
  const answer = pick(options, random);
  const key = pick(PROGRESSION_KEYS, random);
  const chords = list[answer].map(([offset, quality]) => chartSymbol(NAMES[(key + offset) % 12], quality));
  return { mode, level, chords, notes: progressionVoicings(chords), answer, options };
}

/**
 * The notes of a voicing as the chord spells them, with an octave number: ([62, 66], 'D7') → 'D4 F#4'.
 * A note outside the chord falls back to its flat name.
 * @param {number[]} notes
 * @param {string} symbol
 * @returns {string}
 */
export function spellVoicing(notes, symbol) {
  const names = {};
  const chord = parseChord(symbol);
  chord.degrees.forEach((degree, pc) => {
    if (degree) names[pc] = spellPlain(chord.root, degree);
  });
  return notes
    .map(midi => (names[midi % 12] ?? midiToName(midi).replace(/-?\d+$/, '')) + (Math.floor(midi / 12) - 1))
    .join(' ');
}
