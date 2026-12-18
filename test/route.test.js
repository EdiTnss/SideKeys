import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, formatRoute, isFocus } from '../src/game/route.js';

test('an empty or unknown address is the Play door', () => {
  for (const hash of ['', '#', '#/', '#/nowhere', '#/level', 'garbage']) {
    assert.deepEqual(parseRoute(hash), { screen: 'play', arg: null }, hash);
  }
});

test('the doors, the settings and the progress page each have an address', () => {
  for (const screen of ['play', 'practice', 'learn', 'settings', 'progress', 'rush', 'ear', 'smooth', 'challenge', 'review']) {
    assert.deepEqual(parseRoute(`#/${screen}`), { screen, arg: null });
    assert.equal(formatRoute({ screen, arg: null }), `#/${screen}`);
  }
});

test('a lesson, a level and a kind of practice carry their id', () => {
  assert.deepEqual(parseRoute('#/learn/drop-2'), { screen: 'learn', arg: 'drop-2' });
  assert.deepEqual(parseRoute('#/level/triads-minor'), { screen: 'level', arg: 'triads-minor' });
  assert.deepEqual(parseRoute('#/practice/drill'), { screen: 'practice', arg: 'drill' });
  assert.equal(formatRoute({ screen: 'learn', arg: 'drop-2' }), '#/learn/drop-2');
  assert.equal(formatRoute({ screen: 'level', arg: 'ii-V-I-boss' }), '#/level/ii-V-I-boss');
});

test('an id with odd characters goes out encoded and comes back the same', () => {
  const route = { screen: 'level', arg: 'a b/c' };
  assert.equal(parseRoute(formatRoute(route)).arg, 'a b/c');
});

test('a screen that takes no id ignores one, and practice only knows its two kinds', () => {
  assert.deepEqual(parseRoute('#/rush/123'), { screen: 'rush', arg: null });
  assert.deepEqual(parseRoute('#/practice/whatever'), { screen: 'practice', arg: null });
  assert.deepEqual(parseRoute('#/practice/progression'), { screen: 'practice', arg: 'progression' });
});

test('a broken escape does not throw', () => {
  assert.deepEqual(parseRoute('#/learn/%E0%A4%A'), { screen: 'learn', arg: null });
});

test('the screens without navigation are the focus ones', () => {
  for (const screen of ['level', 'challenge', 'review', 'training', 'rush', 'ear', 'smooth']) assert.equal(isFocus(screen), true, screen);
  for (const screen of ['play', 'practice', 'learn', 'settings', 'progress']) assert.equal(isFocus(screen), false, screen);
});
