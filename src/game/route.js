/**
 * Screen addresses in the hash (review of 2026-10-30, #29): `#/play`, `#/learn/drop-2`,
 * `#/level/triads-minor`. Pure, so the shell only writes and reads them; what a route *opens* is
 * the shell's business. An address that names nothing known is the Play door, never an error:
 * links get pasted, shortened and mangled.
 */

/** Screens with their own address. The focus ones have no navigation (docs/spec-ui.md). */
const DOORS = ['play', 'practice', 'learn', 'settings', 'progress'];
const FOCUS = ['level', 'challenge', 'review', 'training', 'rush', 'ear', 'smooth'];
/** Screens whose address carries an id, and which ids they accept (null: any). */
const WITH_ARG = { learn: null, level: null, practice: ['drill', 'progression'] };

/**
 * @typedef {{ screen: string, arg: string | null }} Route
 */

/**
 * @param {string} hash  `location.hash`, with or without the leading `#`
 * @returns {Route}
 */
export function parseRoute(hash) {
  const parts = String(hash ?? '').replace(/^#?\/?/, '').split('/');
  const screen = parts[0];
  if (![...DOORS, ...FOCUS].includes(screen)) return { screen: 'play', arg: null };
  let arg = null;
  if (screen in WITH_ARG && parts.length > 1 && parts[1] !== '') {
    try { arg = decodeURIComponent(parts.slice(1).join('/')); } catch { arg = null; }
    const allowed = WITH_ARG[/** @type {keyof typeof WITH_ARG} */ (screen)];
    if (arg !== null && allowed && !allowed.includes(arg)) arg = null;
  }
  // A level needs its id; without one it names nothing.
  if (screen === 'level' && arg === null) return { screen: 'play', arg: null };
  return { screen, arg };
}

/**
 * @param {Route} route
 * @returns {string}
 */
export function formatRoute({ screen, arg }) {
  return arg == null || !(screen in WITH_ARG) ? `#/${screen}` : `#/${screen}/${encodeURIComponent(arg)}`;
}

/**
 * @param {string} screen
 * @returns {boolean}  true for a screen played without navigation
 */
export function isFocus(screen) {
  return FOCUS.includes(screen);
}
