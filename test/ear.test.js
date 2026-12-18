// Ghicește: the app plays, the player names what it played. Every question is checked here
// against the analyzer, so the answer the screen calls right is the one the engine agrees with.

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChord } from '../src/theory/chords.js';
import { analyzeVoicing } from '../src/theory/analyzer.js';
import { isRight, isClean } from '../src/theory/stars.js';
import { EAR_MODES, earQuestion, earLevels, spellVoicing } from '../src/game/ear.js';

/** A seeded generator, so a failure names a question that can be asked again. */
function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const ROUNDS = 300;

test('every mode has its levels, and an unknown level falls back to the first', () => {
  assert.deepEqual(Object.keys(EAR_MODES), ['chord', 'voicing', 'progression']);
  assert.deepEqual(earLevels('chord'), ['triads', 'sevenths', 'extensions']);
  assert.deepEqual(earLevels('voicing'), ['three', 'four']);
  assert.deepEqual(earLevels('progression'), ['pop', 'jazz']);
  assert.equal(earQuestion('chord', 'nope', seeded(1)).level, 'triads');
});

for (const mode of Object.keys(EAR_MODES)) {
  for (const level of earLevels(mode)) {
    test(`${mode} / ${level}: the answer is offered, and every chord played is right for its symbol`, () => {
      const random = seeded(mode.length * 31 + level.length);
      for (let round = 0; round < ROUNDS; round++) {
        const question = earQuestion(mode, level, random);
        assert.ok(question.options.includes(question.answer), `${question.answer} in ${question.options}`);
        assert.equal(new Set(question.options).size, question.options.length, 'no option twice');
        assert.equal(question.chords.length, question.notes.length);
        question.chords.forEach((symbol, index) => {
          const analysis = analyzeVoicing(question.notes[index], parseChord(symbol));
          assert.ok(isRight(analysis), `${symbol} ${question.notes[index]}`);
        });
      }
    });
  }
}

test('chord questions play one chord, and its quality is the answer', () => {
  const random = seeded(7);
  for (let round = 0; round < ROUNDS; round++) {
    const question = earQuestion('chord', 'extensions', random);
    assert.equal(question.chords.length, 1);
    const [symbol] = question.chords;
    assert.equal(symbol.slice(parseChord(symbol).root.length), question.answer);
  }
});

test('the extensions are clean voicings, the colour on top of the root', () => {
  const random = seeded(11);
  for (let round = 0; round < ROUNDS; round++) {
    const question = earQuestion('chord', 'extensions', random);
    const analysis = analyzeVoicing(question.notes[0], parseChord(question.chords[0]));
    assert.ok(isClean(analysis), `${question.chords[0]} ${question.notes[0]}`);
    assert.equal(question.notes[0][0] % 12, parseChord(question.chords[0]).rootPc, 'the root is in the bass');
  }
});

test('a voicing question is answered by the shape the analyzer reads in it', () => {
  const NAME = { close: 'close', 'drop-2': 'drop2', shell: 'shell', 'rootless-A': 'rootless' };
  const random = seeded(3);
  const seen = new Set();
  for (let round = 0; round < ROUNDS; round++) {
    const question = earQuestion('voicing', 'four', random);
    const analysis = analyzeVoicing(question.notes[0], parseChord(question.chords[0]));
    assert.equal(NAME[analysis.voicing.type], question.answer, `${question.chords[0]} ${question.notes[0]}`);
    seen.add(question.answer);
  }
  assert.deepEqual([...seen].sort(), ['close', 'drop2', 'rootless', 'shell']);
});

test('a progression is four chords with the root in the bass, in a key that reads without double accidentals', () => {
  const random = seeded(5);
  for (let round = 0; round < ROUNDS; round++) {
    const question = earQuestion('progression', 'jazz', random);
    assert.equal(question.chords.length, 4);
    question.chords.forEach((symbol, index) => {
      assert.equal(question.notes[index][0] % 12, parseChord(symbol).rootPc, symbol);
      assert.ok(!/^(Cb|Fb|B#|E#)|##|bb/.test(symbol), symbol);
    });
  }
});

test('the notes are written as the chord spells them, an octave number after each', () => {
  assert.equal(spellVoicing([62, 66, 72, 76, 80], 'D7#11'), 'D4 F#4 C5 E5 G#5');
  assert.equal(spellVoicing([48, 52, 55, 59], 'Cmaj7'), 'C3 E3 G3 B3');
});
