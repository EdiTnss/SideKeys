// Smooth Operator: a progression played once through, scored by the semitones the voices travel.
// Lower is better, so a record here is the smallest total, not the largest.

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChord } from '../src/theory/chords.js';
import { movementThreshold } from '../src/theory/stars.js';
import {
  SMOOTH_ROUNDS, smoothChords, smoothStep, smoothStars, loadSmoothRecords, saveSmoothRecord,
} from '../src/game/smooth.js';

function memory() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) };
}

test('every round is a chain of chords the parser reads, with no chord twice in a row', () => {
  for (const id of Object.keys(SMOOTH_ROUNDS)) {
    const chords = smoothChords(id);
    assert.ok(chords.length >= 6, `${id}: ${chords}`);
    chords.forEach(symbol => assert.doesNotThrow(() => parseChord(symbol), symbol));
    chords.slice(1).forEach((symbol, at) => assert.notEqual(symbol, chords[at], `${id} repeats ${symbol}`));
  }
});

test('ii–V–I goes down in whole steps: C, then Bb, then Ab', () => {
  assert.deepEqual(smoothChords('ii-V-I-x3'), ['Dm7', 'G7', 'Cmaj7', 'Cm7', 'F7', 'Bbmaj7', 'Bbm7', 'Eb7', 'Abmaj7']);
});

test('an unknown round falls back to the first one', () => {
  assert.deepEqual(smoothChords('nope'), smoothChords(Object.keys(SMOOTH_ROUNDS)[0]));
});

test('a step counts the semitones the voices moved and the notes they kept', () => {
  const step = smoothStep([50, 53, 57, 60], [50, 53, 55, 59]);   // Dm7 → G7, the 3rd falling to the 7th
  assert.equal(step.movement, 3);
  assert.equal(step.commonTones, 2);
  assert.equal(step.pairs, 4);
});

test('the stars come from the average move per voice against the progression bar', () => {
  const bar = movementThreshold('ii-V-I');
  assert.equal(smoothStars({ total: 0, pairs: 0, threshold: bar }), 3, 'nothing moved is perfect');
  assert.equal(smoothStars({ total: bar * 8, pairs: 8, threshold: bar }), 3);
  assert.equal(smoothStars({ total: bar * 8 * 1.5, pairs: 8, threshold: bar }), 2);
  assert.equal(smoothStars({ total: bar * 8 * 2, pairs: 8, threshold: bar }), 1);
});

test('a record is the smallest total, and a worse round does not replace it', () => {
  const storage = memory();
  assert.deepEqual(loadSmoothRecords(storage), {});
  assert.equal(saveSmoothRecord('turn', 30, storage), true);
  assert.equal(saveSmoothRecord('turn', 34, storage), false);
  assert.equal(saveSmoothRecord('turn', 22, storage), true);
  assert.equal(loadSmoothRecords(storage).turn, 22);
});

test('records that are not numbers are ignored, and broken storage reads as none', () => {
  const storage = memory();
  storage.setItem('sidekeys.smooth', JSON.stringify({ turn: 'x', minor: 12 }));
  assert.deepEqual(loadSmoothRecords(storage), { minor: 12 });
  storage.setItem('sidekeys.smooth', '{');
  assert.deepEqual(loadSmoothRecords(storage), {});
});
