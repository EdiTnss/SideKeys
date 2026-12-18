<script lang="ts">
  import Game from './screens/Game.svelte';
  import Home from './screens/Home.svelte';
  import Practice from './screens/Practice.svelte';
  import Rush from './screens/Rush.svelte';
  import Ear from './screens/Ear.svelte';
  import Smooth from './screens/Smooth.svelte';
  import Progress from './screens/Progress.svelte';
  import Settings from './screens/Settings.svelte';
  import Theory from './screens/Theory.svelte';
  import Training from './screens/Training.svelte';
  import Welcome from './screens/Welcome.svelte';
  import Nav, { type Tab } from './lib/Nav.svelte';
  import type { Attempt, Finished, LevelPlan, Unit } from './game/level.svelte';
  import type { PracticePlan } from './game/practice.svelte';
  import { createInstrument } from './lib/instrument.svelte';
  import { isClean } from './bridge/theory';
  import {
    loadProgress, saveProgress, recordRun, recordPractice, dayStamp,
    keptStreak, recordMastery, secondsOn, outcomesFor, dueReviews, nextLevel, levelAfter, levelById, reviewLevel, pathState,
    recordChallenge, challengeResult, challengeLevel, challengeNumber, challengeStates,
    shareText, loadTraining, trainingPlan, KEYS, SHAPES, shapeQualities, DEFAULT_TRAINING, loadRushRecords, loadSmoothRecords,
  } from './bridge/game';
  import { parseRoute, formatRoute, isFocus } from './bridge/game';
  import { storageKey } from '../../src/storage.js';

  /** Fifteen minutes is the daily goal until someone asks to change it. */
  const GOAL_MINUTES = 15;

  // One instrument for the whole visit, so the keyboard is connected once and stays connected
  // from one level to the next. The screens borrow it; none of them owns it.
  const instrument = createInstrument();

  // Progress lives in this browser and nowhere else for now: no account, nothing to sign up to.
  let progress = $state(loadProgress());
  // The three doors and the settings behind the gear (docs/spec-ui.md).
  let tab = $state<Tab>('play');
  // Inside Practice: the choices for one kind of practice, or the door itself.
  let choosing = $state<'drill' | 'progression' | null>(null);
  // Which theory page is open (null is the list of them), and the door to go back to from it.
  let lesson = $state<string | null>(null);
  let beforeTheory: Tab = 'learn';
  // A page reached from the list goes back to the list; one opened from the path or a level goes
  // back there, where the question was asked.
  let fromList = false;
  let playing = $state<{ unit: Unit; plan: LevelPlan | PracticePlan; coach?: boolean } | null>(null);
  // What the stretch of training just finished came to, said once on the way back to its screen.
  let lastTraining = $state<{ minutes: number; played: number; clean: number; movement: number | null } | null>(null);
  let trainingRuns = 0;
  // The quick games, opened from the row on Play. Like a level they have no navigation, only
  // their way back.
  let rushing = $state(false);
  let earing = $state(false);
  let smoothing = $state(false);
  let smoothBest = $state(bestSmooth());
  function bestSmooth(): number | null {
    const totals = Object.values(loadSmoothRecords());
    return totals.length ? Math.min(...totals) : null;
  }
  /** A pass of Smooth Operator, filed like a round of Rush. */
  function finishSmooth(run: { attempts: Attempt[]; seconds: number }) {
    finishRush(run);
    smoothBest = bestSmooth();
  }
  let earBest = $state(bestEar());
  function bestEar(): number {
    try { return Number(JSON.parse(localStorage.getItem(storageKey('ear')) ?? '{}').best) || 0; } catch { return 0; }
  }
  /** A question of Ghicește answered: its seconds count for today, like any practice. */
  function finishEar(seconds: number) {
    progress = recordPractice(progress, { today, seconds: Math.min(seconds, 60), missed: [], cleared: [] });
    saveProgress(progress);
  }
  let rushBest = $state<number | null>(bestRush());
  function bestRush() {
    const scores = Object.values(loadRushRecords()).map(record => record.score);
    return scores.length ? Math.max(...scores) : null;
  }

  /** A round of Chord Rush, filed as practice: its minutes and weak spots count, no star. */
  function finishRush({ attempts, seconds }: { attempts: Attempt[]; seconds: number }) {
    const { missed, cleared } = outcomesFor(attempts);
    progress = recordMastery(recordPractice(progress, { today, seconds, missed, cleared }), attempts);
    saveProgress(progress);
    rushBest = bestRush();
  }

  // The first visit is three presses to a first chord, once per browser (docs/spec-ui.md). Someone
  // with progress already never sees it. Storage can throw; then it is simply shown again.
  const WELCOMED = storageKey('welcomed');
  function readWelcomed() {
    try { return localStorage.getItem(WELCOMED) === '1'; } catch { return false; }
  }
  // svelte-ignore state_referenced_locally
  let welcomed = $state(readWelcomed() || Object.keys(progress.days ?? {}).length > 0);

  // A derived with nothing to depend on was read once: an app left open overnight kept
  // yesterday's challenge, streak and review, and filed today's minutes under yesterday (review
  // of 2026-10-30, #5). Read again at midnight, and whenever the app comes back to the front,
  // since a sleeping phone may have slept through the timer.
  let today = $state(dayStamp());
  $effect(() => {
    today;   // a new day sets the timer for the one after it
    const refresh = () => { today = dayStamp(); };
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(refresh, midnight.getTime() - now.getTime() + 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  });
  const due = $derived(dueReviews(progress, today));
  const next = $derived(nextLevel(progress.stars, progress.last));
  const played = $derived(Object.keys(progress.days ?? {}).length > 0);
  // The streak as told everywhere: a missed day bridged by a freeze when one is banked.
  const kept = $derived(keptStreak(progress, today));
  const days = $derived(kept.count);
  const minutes = $derived(Math.round(secondsOn(progress, today) / 60));

  // The level after the one being played, offered once this one has a star. Inside a unit that
  // is what opens the next level; across units nothing is locked, but a run that earned nothing
  // should lead with "Once more", not with the way past it. Off the path there is nothing after.
  const following = $derived.by(() => {
    if (!playing || !(progress.stars[playing.plan.id] > 0)) return null;
    const after = levelAfter(playing.plan.id) as { unit: Unit; level: LevelPlan } | null;
    return after && { unit: after.unit, plan: after.level };
  });

  // The day's challenge: its number always, its grid only once it has been played. The share
  // text is built from the stored pass, never from the run just finished, so a practice run
  // cannot change what gets pasted.
  const official = $derived(challengeResult(progress, today));
  const challenge = $derived({
    number: challengeNumber(today),
    states: official?.states ?? null,
    share: official ? shareText({ number: official.number, states: official.states }) : null,
  });

  /** A finished run, filed. For the daily challenge it also hands back the grid. */
  function finish({ stars, attempts, seconds }:
                  { stars: number; attempts: Attempt[]; seconds: number }): Finished {
    if (!playing) return { grid: null, share: null, official: true };
    const { missed, cleared } = outcomesFor(attempts);
    const isChallenge = playing.unit.id === 'challenge';
    // Only the pass played cold is the official one: a replay is practice, and must not change
    // the grid someone pastes (Edi, 2026-10-11).
    const first = isChallenge && !challengeResult(progress, today);
    // A challenge run still counts as playing: the minutes, the streak and the weak spots it
    // turned up are the same as any other run’s.
    // One key for the challenge rather than one per day: its stars come from `progress.challenge`,
    // so a key per date would grow for ever and be read by nothing. The plan keeps its dated id,
    // which is what remounts the screen for a new day.
    const levelId = isChallenge ? 'challenge' : playing.plan.id;
    let filed = recordMastery(recordRun(progress, { levelId, stars, today, seconds, missed, cleared }), attempts);
    const grid = isChallenge ? (challengeStates(attempts) as string[]) : null;
    if (first && grid) {
      filed = recordChallenge(filed, { date: today, number: challengeNumber(today), states: grid, stars });
    }
    progress = filed;
    saveProgress(progress);
    const stored = challengeResult(progress, today);
    return {
      grid,
      share: stored ? shareText({ number: stored.number, states: stored.states }) : null,
      official: first,
    };
  }

  function startChallenge() {
    const plan = challengeLevel(today) as LevelPlan;
    // Not on the path, so it carries its own one-level "unit", like the review.
    playing = { unit: { id: 'challenge', name: '', blurb: '', levels: [plan] }, plan };
  }

  function startReview() {
    const plan = reviewLevel(due.map(entry => entry.quality)) as LevelPlan;
    // The review is not on the path, so it carries its own one-level "unit".
    playing = { unit: { id: 'review', name: '', blurb: '', levels: [plan] }, plan };
  }

  /**
   * A stretch of training, filed. It is playing, so the minutes and the weak spots count; it is
   * not the path, so no star is filed and "continue" stays where it was (Edi, 2026-10-12).
   * It does not look at `playing`: leaving clears that first, and the screen only reports the
   * stretch as it is torn down.
   */
  function finishTraining({ attempts, seconds, movement }:
                          { attempts: Attempt[]; seconds: number; movement: number | null }) {
    const { missed, cleared } = outcomesFor(attempts);
    progress = recordMastery(recordPractice(progress, { today, seconds, missed, cleared }), attempts);
    saveProgress(progress);
    lastTraining = {
      minutes: Math.round(seconds / 60),
      played: attempts.length,
      clean: attempts.filter(attempt =>
        attempt.analysis && isClean(attempt.analysis, { texture: attempt.texture ?? null })).length,
      movement,
    };
  }

  function startTraining(plan: Omit<PracticePlan, 'id'>) {
    trainingRuns += 1;
    // A fresh id each time, so starting again remounts the screen instead of reusing the last run.
    playing = {
      unit: { id: 'training', name: '', blurb: '', levels: [] },
      plan: { ...plan, id: `training-${trainingRuns}` },
    };
  }

  /** "Pick up where you left off": the saved choices, straight into a stretch. */
  function resumeTraining() {
    const plan = trainingPlan(loadTraining()) as Omit<PracticePlan, 'id'> | null;
    if (plan) startTraining(plan);
  }

  /**
   * "Practise maj7" from a result: a drill on the weak quality, in all twelve keys, in the
   * level's shape when that shape has a voicing for it. The saved choices of Training are left
   * as they were (docs/spec-ui.md).
   */
  function practiseWeak(quality: string, texture: string | string[] | null, tempo: number) {
    const wanted = JSON.stringify(texture ?? null);
    const shape = SHAPES.find(entry => JSON.stringify(entry.texture) === wanted)?.id ?? 'any';
    const fits = (shapeQualities(shape) as string[]).includes(quality);
    const plan = trainingPlan({
      ...DEFAULT_TRAINING, mode: 'drill', qualities: [quality], keys: [...KEYS], shape: fits ? shape : 'any', tempo,
    }) as Omit<PracticePlan, 'id'> | null;
    tab = 'practice';
    choosing = null;
    if (plan) startTraining(plan);
  }

  /**
   * Opens a theory page, or the list of them. From inside a level this leaves the level: the
   * question "what is a drop 2?" is worth more than the run it interrupts, and a stretch of
   * training is filed by its screen as it goes.
   */
  function openTheory(unit: string | null) {
    if (tab !== 'learn') beforeTheory = tab;
    playing = null;
    lesson = unit;
    fromList = false;
    tab = 'learn';
  }

  /** "Play it" on a theory page, or a start picked on the first visit: that level, now. */
  function playLevel(id: string, coach = false) {
    const found = levelById(id) as { unit: Unit; level: LevelPlan } | null;
    if (found) playing = { unit: found.unit, plan: found.level, coach };
  }

  function welcome(level: string, coach: boolean) {
    try { localStorage.setItem(WELCOMED, '1'); } catch { /* shown again next time, no harm */ }
    welcomed = true;
    playLevel(level, coach);
  }

  function navigate(to: Tab) {
    playing = null;
    rushing = false;
    earing = false;
    smoothing = false;
    if (to === 'learn' && tab === 'learn') lesson = null;
    if (to === 'practice') choosing = null;
    tab = to;
  }

  // A new screen starts at its top: a result read at the bottom must not open the path halfway down.
  $effect(() => {
    tab; choosing; lesson; playing; rushing; earing; smoothing;
    window.scrollTo(0, 0);
  });

  /** Leaving a level or a stretch goes back to the door it was opened from. */
  function leaveGame() {
    playing = null;
  }

  // ---- Addresses (review of 2026-10-30, #29) ----
  // The screen is still decided by the state above; the address follows it, and Back and a
  // pasted link set the state from the address. Each entry this app writes carries its place in
  // `stack`, so a way out that leads where the player came from steps back in the history
  // instead of piling a new entry on top: Back after leaving a level then leaves the app, as it
  // should, rather than walking into the level again.

  /** Where the screen on show lives. */
  const route = $derived.by(() => {
    if (rushing) return { screen: 'rush', arg: null };
    if (smoothing) return { screen: 'smooth', arg: null };
    if (earing) return { screen: 'ear', arg: null };
    if (playing) {
      const kind = playing.unit.id;
      if (kind === 'challenge' || kind === 'review' || kind === 'training') return { screen: kind, arg: null };
      return { screen: 'level', arg: playing.plan.id };
    }
    if (tab === 'learn') return { screen: 'learn', arg: lesson };
    if (tab === 'practice') return { screen: 'practice', arg: choosing };
    return { screen: tab, arg: null };
  });

  /** The address in front of the player: the state follows it. */
  function applyRoute({ screen, arg }: { screen: string; arg: string | null }) {
    rushing = screen === 'rush';
    earing = screen === 'ear';
    smoothing = screen === 'smooth';
    if (screen === 'level') {
      if (playing?.plan.id === arg) return;
      const found = arg ? levelById(arg) as { unit: Unit; level: LevelPlan } | null : null;
      // A link opens a level only where the path would: one waiting for a star stays shut.
      const open = (pathState(progress.stars) as Array<{ levels: Array<{ level: { id: string }; unlocked: boolean }> }>)
        .some(entry => entry.levels.some(state => state.level.id === arg && state.unlocked));
      if (found && open) { playing = { unit: found.unit, plan: found.level }; return; }
      playing = null; tab = 'play'; return;
    }
    if (screen === 'challenge') { if (playing?.unit.id !== 'challenge') startChallenge(); return; }
    if (screen === 'review' && due.length > 0) { if (playing?.unit.id !== 'review') startReview(); return; }
    if (screen === 'training' && playing?.unit.id === 'training') return;
    playing = null;
    // A stretch of training cannot be rebuilt from an address, nor a review with nothing due:
    // their doors stand in for them.
    if (screen === 'training') { tab = 'practice'; choosing = null; return; }
    if (isFocus(screen)) { tab = 'play'; return; }
    tab = screen as Tab;
    if (screen === 'learn') { lesson = arg; fromList = arg !== null; beforeTheory = 'learn'; }
    if (screen === 'practice') choosing = arg as 'drill' | 'progression' | null;
  }

  const stack: string[] = [];
  function placeOf(state: unknown) {
    const at = (state as { sk?: unknown } | null)?.sk;
    return typeof at === 'number' ? at : null;
  }
  /** After the state was set from an address: if it settled elsewhere, say so in place. */
  function settle() {
    const hash = formatRoute(route);
    stack[place] = hash;
    if (location.hash !== hash || placeOf(history.state) !== place) history.replaceState({ sk: place }, '', hash);
  }

  // After a reload the history still knows where in it this page stands; what lay before is gone.
  let place = placeOf(history.state) ?? 0;
  // The address the page was opened at, before the first screen is drawn.
  if (location.hash) applyRoute(parseRoute(location.hash));
  settle();

  $effect(() => {
    const onpop = (event: PopStateEvent) => {
      const at = placeOf(event.state);
      // An address typed by hand comes with no place: it becomes a new top.
      place = at ?? stack.length;
      applyRoute(parseRoute(location.hash));
      settle();
    };
    window.addEventListener('popstate', onpop);
    return () => window.removeEventListener('popstate', onpop);
  });

  $effect(() => {
    const hash = formatRoute(route);
    if (hash === stack[place]) return;
    if (place > 0 && stack[place - 1] === hash) {
      // The way out leads where the player came from: step back, and popstate keeps the count.
      history.back();
      return;
    }
    if (isFocus(parseRoute(stack[place] ?? '').screen)) {
      // A screen without navigation is left behind rather than kept: the next level, or a
      // lesson opened from a level, takes its place, so Back never walks into a run again.
      stack[place] = hash;
      stack.length = place + 1;
      history.replaceState({ sk: place }, '', hash);
      return;
    }
    place += 1;
    stack[place] = hash;
    stack.length = place + 1;
    history.pushState({ sk: place }, '', hash);
  });
</script>

{#if !welcomed && !playing && !rushing && !earing && !smoothing && tab === 'play'}
  <Welcome instrument={instrument} onstart={welcome} />
{:else if rushing}
  <main class="focus">
    <Rush instrument={instrument} onround={finishRush} onexit={() => (rushing = false)} />
  </main>
{:else if smoothing}
  <main class="focus">
    <Smooth instrument={instrument} onround={finishSmooth} onexit={() => (smoothing = false)} />
  </main>
{:else if earing}
  <main class="focus">
    <Ear instrument={instrument} onround={finishEar} onexit={() => { earing = false; earBest = bestEar(); }} />
  </main>
{:else if playing}
  <!-- A level has no navigation: the way out, the chord, the keys (docs/spec-ui.md). -->
  <main class="focus">
    {#key playing.plan.id}
      <Game unit={playing.unit} plan={playing.plan} instrument={instrument} onfinish={finish}
            best={progress.stars[playing.plan.id] ?? 0}
            coach={playing.coach ?? false}
            onpractice={finishTraining}
            ontheory={openTheory}
            onweak={practiseWeak}
            onnext={following ? () => (playing = following) : null}
            onexit={leaveGame} />
    {/key}
  </main>
{:else}
  <Nav tab={tab} instrument={instrument} streak={days} onnav={navigate} />
  <main class="door">
    {#if tab === 'practice' && choosing}
      <Training mode={choosing} last={lastTraining} onstart={startTraining} onback={() => (choosing = null)} />
    {:else if tab === 'practice'}
      <Practice last={lastTraining} onresume={resumeTraining} onchoose={mode => { lastTraining = null; choosing = mode; }} />
    {:else if tab === 'learn'}
      <Theory unit={lesson} instrument={instrument} onopen={unit => { lesson = unit; fromList = true; }} onplay={id => playLevel(id)}
              onback={() => { if (lesson !== null && fromList) lesson = null; else if (beforeTheory === 'learn') lesson = null; else { lesson = null; tab = beforeTheory; } }} />
    {:else if tab === 'settings'}
      <Settings instrument={instrument} streak={days} minutes={minutes} goal={GOAL_MINUTES} onprogress={() => (tab = 'progress')} />
    {:else if tab === 'progress'}
      <Progress progress={progress} kept={kept} today={today} />
    {:else}
      <Home
        stars={progress.stars}
        minutes={minutes}
        goal={GOAL_MINUTES}
        played={played}
        next={next as { unit: Unit; level: LevelPlan; stars: number; played: boolean } | null}
        reviews={due}
        challenge={challenge}
        rushBest={rushBest}
        earBest={earBest}
        onrush={() => (rushing = true)}
        onear={() => (earing = true)}
        smoothBest={smoothBest}
        onsmooth={() => (smoothing = true)}
        onplay={(unit, plan) => (playing = { unit, plan })}
        onreview={startReview}
        onchallenge={startChallenge}
        ontheory={openTheory} />
    {/if}
  </main>
{/if}

<style>
  /* Room for the doors: along the bottom on a narrow screen, down the left from 760 px. */
  .door { padding-bottom: calc(76px + env(safe-area-inset-bottom)); }
  @media (min-width: 760px) {
    .door { padding-bottom: 0; margin-left: 248px; }
  }
</style>
