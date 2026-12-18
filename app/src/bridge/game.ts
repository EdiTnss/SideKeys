// The fourth door: the path and what the player has earned on it.
//
// Both modules are plain JS in ../../../src/game, imported untouched, for the same reason as
// the rest: `node --test` reaches them there, and the day a leaderboard needs checking, the
// server can run the same arithmetic the browser ran.

export { PATH, TWELVE, asksFor, thresholdFor, timedTempo, pathState, levelById, levelAfter, reviewLevel } from '../../../src/game/path.js';
export {
  emptyProgress, recordRun, dayStamp, loadProgress, saveProgress,
  streak, secondsOn, outcomesFor, dueReviews, nextLevel,
  recordChallenge, challengeResult, recordPractice,
} from '../../../src/game/progress.js';

// Training: free practice off the path — a drill or a looped progression, with no stars.
export {
  QUALITY_GROUPS, KEYS, SHAPES, TEMPO_RANGE, DEFAULT_TRAINING,
  drillPool, shapeQualities, progressionFor, progressionShapes, trainingPlan, loadTraining, saveTraining,
} from '../../../src/game/training.js';
export { PROGRESSIONS } from '../../../src/theory/progressions.js';

// The daily challenge: the same ten chords for everyone, drawn from the date. Deterministic,
// so no server and no account — and testable in Node like everything else here.
export {
  EPOCH, RUNGS, SQUARES, SHARE_URL,
  challengeNumber, dailyChallenge, challengeLevel, challengeStates, shareText, JAZZ_FROM,
} from '../../../src/game/challenge.js';

// The theory pages: one lesson per unit, with examples the analyzer itself has graded.
export { LESSONS, lessonFor, lessonForTexture, lessonIn, exampleNotes } from '../../../src/game/lessons.js';

// The glossary: the jazz words, explained in Romanian, with examples the analyzer has graded.
export { GLOSSARY, GLOSSARY_GROUPS, glossaryTerm } from '../../../src/game/glossary.js';

// The word beside a chord played right, never the same one twice running.
export { nextPraise } from '../../../src/game/praise.js';

// Chord Rush: sixty seconds, a combo, and the best round as a ghost (docs/spec-game.md).
export {
  RUSH_SECONDS, RUSH_POOLS, CLEAN_POINTS, RIGHT_POINTS,
  multiplier, nextThreshold, scoreAnswer, rushPool, drawRush, ghostAt, isRecord, loadRushRecords, saveRushRecord,
} from '../../../src/game/rush.js';
// Ghicește: the app plays, the player names it (docs/spec-game.md).
export { EAR_MODES, earLevels, earQuestion, spellVoicing } from '../../../src/game/ear.js';
// Smooth Operator: a progression once through, scored by the semitones moved (docs/spec-game.md).
export { SMOOTH_ROUNDS, smoothChords, smoothStep, smoothStars, loadSmoothRecords, saveSmoothRecord } from '../../../src/game/smooth.js';
// The Progress page: the twelve-key board, the streak with freezes, the backup.
export { BOARD_KEYS, recordMastery, masteryBoard, keptStreak, exportProgress, importProgress, resetProgress } from '../../../src/game/mastery.js';
export { storageKey } from '../../../src/storage.js';

// Screen addresses in the hash, so Back stays inside the app and a lesson can be linked
// (review of 2026-10-30, #29).
export { parseRoute, formatRoute, isFocus } from '../../../src/game/route.js';
