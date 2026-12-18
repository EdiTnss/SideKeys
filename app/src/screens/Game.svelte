<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { fitWindow } from '../../../src/ui/keyboard.js';
  import Keyboard from '../lib/Keyboard.svelte';
  import Glossed from '../lib/Glossed.svelte';
  import Result from './Result.svelte';
  import type { Instrument } from '../lib/instrument.svelte';
  import { createLevel, type Attempt, type Finished, type LevelPlan, type Run } from '../game/level.svelte';
  import { createPractice, type PracticePlan } from '../game/practice.svelte';
  import { lessonFor, lessonForTexture, nextPraise, timedTempo, JAZZ_FROM } from '../bridge/game';
  import { verdictSound } from '../lib/verdictSound.svelte';
  import {
    analyzeVoicing, inversionOf, parseChord, chordToneNames, isRight, isClean, playedInstead,
    roleClasses, missingClasses, armedClasses, midiToName,
  } from '../bridge/theory';
  import { sayLevel, sayMessage, sayVoicing, sayInversion, sayUnit, sayDecimal, t } from '../lib/locale.svelte';

  let { unit, plan, instrument, best = 0, coach = false, onfinish, onpractice = () => {}, ontheory = () => {},
        onweak = () => {}, onnext = null, onexit }: {
    unit: { id: string; name: string };
    /** A level, or a stretch of training: the same screen plays both. */
    plan: LevelPlan | PracticePlan;
    /** The app's one instrument: it outlives this screen, so the keyboard stays connected. */
    instrument: Instrument;
    /** The stars this level already has: the timed run only leads once it is the way to the third. */
    best?: number;
    /** A first chord for someone just starting: the notes are written under it from the start. */
    coach?: boolean;
    onfinish: (run: { stars: number; attempts: Attempt[]; seconds: number }) => Finished;
    /** A stretch of training is over: what was played, and for how long. No stars come back. */
    onpractice?: (run: { attempts: Attempt[]; seconds: number; movement: number | null }) => void;
    /** Opens the page that explains a shape. It leaves this screen: the run in hand is given up. */
    ontheory?: (unit: string) => void;
    /** "Practise maj7" from the result: the weak quality, the level's shape, its tempo. */
    onweak?: (quality: string, texture: string | string[] | null, tempo: number) => void;
    /** Straight on to the level after this one, once this run has opened it. Null when it has not. */
    onnext?: (() => void) | null;
    onexit: () => void;
  } = $props();

  // A level is built once, from the plan this screen was mounted with. App.svelte wraps the
  // screen in {#key plan.id}, so picking another level remounts it rather than swapping the
  // plan underneath a run in progress — which is what the warning below would be about.
  // Training runs on this screen too. It is a `Run` like a level, so everything below talks to
  // `level` and only what training does differently asks for `practice`.
  // svelte-ignore state_referenced_locally
  const practice = 'endless' in plan ? createPractice(plan) : null;
  // svelte-ignore state_referenced_locally
  const level: Run = practice ?? createLevel(plan as LevelPlan);
  let recorded = $state(false);
  let grid = $state<string[] | null>(null);
  let share = $state<string | null>(null);
  let official = $state(true);
  // The record before this pass: `best` already holds this pass once it is filed.
  let before = $state(0);

  // One run is recorded once: the effect fires again on every change while the result is up.
  $effect(() => {
    if (level.finished && level.score && !recorded) {
      recorded = true;
      before = best;
      const filed = onfinish({ stars: level.score.stars, attempts: level.attempts, seconds: level.seconds });
      grid = filed.grid;
      share = filed.share;
      official = filed.official;
    }
  });

  let analysis = $state<ReturnType<typeof analyzeVoicing> | null>(null);
  let judged = $state<string | null>(null);
  // What a miss was instead, when it is another chord on the same root: "You played C6/9".
  let instead = $state<string | null>(null);
  let anticipated = $state(false);
  // False when the voicing was judged but not filed: on the clock, its bar already had an answer.
  let counted = $state(true);
  let judgedTexture = $state<string | string[] | null>(null);
  let classes = $state<Record<number, string>>({});
  // The chord the coloured keys answer, so they can go white once another one is asked.
  let paintedSlot = $state<number | null>(null);
  // Alternates with every verdict so the keys animate again when the same chord comes back:
  // a CSS animation does not restart for a class the element already carries.
  let strike = 'strike-a';
  // Every verdict remounts the line that says it, so its own animation plays again (the pop of
  // the praise word, the shake of a miss); `burst` makes the keys throw their sparks.
  let verdicts = $state(0);
  let burst = $state(0);

  // The verdict card (review 2026-10-30, #27, Edi chose (b)). On the clock it simply appears: a
  // chord flying across the screen on every bar would pull the eye off the next one.
  let askEl = $state<HTMLParagraphElement | null>(null);
  const still = () => level.timed || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** The judged chord flies out of the big letter into the card; a chord played right also slides
      the new one in from the right, so the eye sees one leave and the other arrive. */
  function arrive(node: HTMLElement, advanced: boolean) {
    if (!askEl || still()) return;
    const from = askEl.getBoundingClientRect();
    const to = node.getBoundingClientRect();
    node.animate([
      { transform: `translate(${from.left - to.left}px, ${from.bottom - to.bottom}px) scale(${from.height / to.height})` },
      { transform: 'none' },
    ], { duration: 380, easing: 'cubic-bezier(.3, .7, .2, 1)' });
    // The rest of the card waits for the one before to have left, or the two texts overlap.
    const card = node.parentElement;
    card?.animate([{ borderColor: 'transparent', backgroundColor: 'transparent' }, { borderColor: 'transparent', backgroundColor: 'transparent', offset: 0.6 }, {}],
      { duration: 380 });
    for (const part of card?.children ?? []) {
      if (part !== node) part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 400 });
    }
    if (advanced) {
      askEl.animate([{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 320, delay: 60, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
    }
  }

  /** The card before leaves to the left, over the new one's place, as the new one comes in. */
  function slipOut(node: HTMLElement) {
    if (still()) return { duration: 0 };
    const top = node.offsetTop;
    Object.assign(node.style, { position: 'absolute', top: `${top}px`, left: '0', margin: '0' });
    return { duration: 200, css: (t: number) => `transform: translateX(${(t - 1) * 70}px); opacity: ${t}` };
  }

  // The word beside a chord played right: an id, said in the language of the moment.
  let praise = $state<string | null>(null);
  // Clean chords in a row (2026-12-07, approved with Chord Rush): shown from three, nothing
  // more. It does not touch the stars, which stay Right · Clean · Smooth.
  let combo = $state(0);
  let lostCombo = $state(0);

  // The last chord's own verdict — the sparks, the word, the sound — used to be cut off by the
  // result, which came in the same frame (review of 2026-10-30, #4). So the result waits a
  // second after a verdict. Not on the clock, where the run ends a bar after the last chord, and
  // not after a skip, which leaves nothing on screen to read.
  const SETTLE_MS = 1000;
  let settled = $state(false);
  $effect(() => {
    if (!level.finished) { settled = false; return; }
    if (level.timed || !analysis) { settled = true; return; }
    const timer = setTimeout(() => { settled = true; }, SETTLE_MS);
    return () => clearTimeout(timer);
  });
  // The chord on screen while that second passes: a finished level asks for nothing.
  let lastAsk = $state<string | undefined>(undefined);
  $effect(() => { if (level.ask) lastAsk = level.ask.symbol; });

  // A press on Play that played nothing, said where the verdict goes: a button with no answer
  // reads as one that does not work. Gone with the next verdict or the next key armed.
  let nudge = $state<'empty' | 'one' | null>(null);
  function playArmed() {
    const armedNow = instrument.armed.length;
    nudge = instrument.play() ? null : armedNow === 1 ? 'one' : 'empty';
  }
  $effect(() => {
    instrument.armed;
    nudge = null;
  });

  // On the clock a bar can go by with nothing played, and the verdict used to stay "—" as if
  // nothing had happened. It is said, in grey and without a sound: no notes were wrong, there
  // were none (review of 2026-10-30, #16). `heard` is every bar answered since it came round.
  let unanswered = $state<string | null>(null);
  const heard = new Set<number>();
  let watching: { index: number; symbol: string } | null = null;
  $effect(() => {
    const { index, timed, at } = level;
    const symbol = level.ask?.symbol;
    if (!timed || !at || !symbol) { if (!timed) watching = null; return; }
    if (watching && watching.index !== index) {
      if (!heard.has(watching.index)) {
        unanswered = watching.symbol;
        // The verdict of an earlier bar would read as this one's: its notes and its misses go.
        analysis = null;
        judged = null;
        instead = null;
      }
      // The bar that ended is forgotten, so in a loop it comes round unheard. Not the one that
      // begins: an anticipated voicing may already have answered it.
      heard.delete(watching.index);
    }
    watching = { index, symbol };
  });
  // The beats of the bar, drawn under the chord on the clock: the bar is 4/4 on the path, and
  // whatever the progression says in Training.
  const beatsPerBar = $derived(('progression' in plan
    && (plan as { progression?: { timeSignature?: number[] } }).progression?.timeSignature?.[0]) || 4);

  // This screen is the one being played to for as long as it is mounted, and no longer.
  // svelte-ignore state_referenced_locally
  onDestroy(instrument.listen({ onVoicing: judge, onNext: skip }));

  // Training has no result screen to end on: leaving is how it ends. It is filed once,
  // whichever way out is taken — the buttons here, or the logo, which this screen only hears
  // of by being torn down.
  function filePractice() {
    if (!practice || recorded) return;
    recorded = true;
    practice.end();
    if (practice.attempts.length) {
      onpractice({ attempts: practice.attempts, seconds: practice.seconds, movement: practice.averageMovement });
    }
  }

  function leave() {
    filePractice();
    onexit();
  }

  onDestroy(() => {
    filePractice();
    level.dispose();
  });

  function judge(notes: number[], { startedAt }: { startedAt: number | null }) {
    // Which chord this answers is the level's decision, not the screen's: timed, a voicing that
    // started in the last half beat of a bar belongs to the next one.
    const answered = level.answer(notes, startedAt);
    if (!answered) return;        // played during the count-in, or after the last bar
    nudge = null;
    heard.add(answered.slot);
    unanswered = null;
    analysis = answered.analysis;
    judged = answered.symbol;
    instead = playedInstead(notes, answered.symbol);
    anticipated = answered.anticipated;
    counted = answered.counted;
    judgedTexture = answered.texture;
    strike = strike === 'strike-a' ? 'strike-b' : 'strike-a';
    // Only the notes that were played are struck. A missing one was never under a finger, so
    // it breathes instead — its own animation, in app.css.
    const played = Object.entries(roleClasses(answered.analysis) as Record<string, string>)
      .map(([midi, role]) => [midi, `${role} ${strike}`]);
    classes = { ...Object.fromEntries(played), ...missingClasses(answered.analysis) };
    heldOnly = false;
    paintedSlot = answered.slot;
    // Right or not, said with movement and a sound as well as the colours (Edi, 2026-10-30).
    // Nothing waits on it: the colours above are already set, the sound only starts. On the
    // clock the sound stays out: a knock or a thud every bar, over the metronome, gets in the way
    // of the time being kept (Edi, at the Genos, the same day). The movement stays.
    verdicts += 1;
    const sound = !level.timed;
    const before = combo;
    combo = isClean(answered.analysis, { texture: answered.texture }) ? combo + 1 : isRight(answered.analysis, { texture: answered.texture }) ? combo : 0;
    lostCombo = combo === 0 && before >= 3 ? before : 0;
    if (isRight(answered.analysis, { texture: answered.texture })) {
      praise = nextPraise(praise);
      burst += 1;
      if (sound) verdictSound.right(parseChord(answered.symbol).rootPc);
    } else if (sound) {
      verdictSound.wrong();
    }
  }

  function skip() {
    level.skip();
    clearVerdict();
  }

  // A level's clock slows for a keyboard played by finger or mouse (timedTempo); Training keeps
  // the tempo its player chose. Read when the clock starts, and kept for the pass.
  const clockTempo = $derived(practice ? level.plan.tempo : timedTempo(level.plan.tempo, instrument.input));
  let passTempo = $state(0);

  function startTimed() {
    clearVerdict();
    passTempo = clockTempo;
    level.start(passTempo);
  }

  function again() {
    level.restart();
    recorded = false;
    grid = null;
    share = null;
    clearVerdict();
  }

  /** "Try it" on the result: the same level again, on the clock, for the third star. */
  function againTimed() {
    again();
    startTimed();
  }

  // The notes of the chord asked for, "C = C · E · G", on request — or from the start for someone
  // just starting. Written, not coloured on the keys: a coloured key would say that one voicing is
  // the answer (docs/spec-ui.md). Once asked for, they stay for the whole level: someone who needs
  // them needs them on every chord (review of 2026-10-30, #19). A level remounts this screen, so
  // the next one starts hidden again.
  let reveal = $state(false);
  const notesOf = (symbol: string | undefined) =>
    symbol ? `${symbol} = ${chordToneNames(parseChord(symbol)).join(' · ')}` : '';

  function clearVerdict() {
    instrument.cancelCapture();
    unanswered = null;
    heard.clear();
    watching = null;
    analysis = null;
    judged = null;
    instead = null;
    anticipated = false;
    counted = true;
    judgedTexture = null;
    classes = {};
    heldOnly = false;
    paintedSlot = null;
  }

  // Once the chord asked for moves on, the keys of the last answer go back to white after 1.5
  // seconds: long enough to read them, gone before they are mistaken for the new chord (Edi,
  // 2026-10-28). Only the keys: the verdict above them stays until the next one.
  // The clock runs only while the keys show an answer to some other chord than the one asked: a
  // verdict on the new chord stops it, and so does an anticipated one once its bar arrives.
  const FADE_MS = 1500;
  $effect(() => {
    if (paintedSlot === null || paintedSlot === level.index) return;
    const timer = setTimeout(() => {
      if (instrument.held.length) return;
      classes = {};
      paintedSlot = null;
    }, FADE_MS);
    return () => clearTimeout(timer);
  });

  // On a phone the full C2–C6 keyboard leaves a key 11 px wide, so a narrow screen shows two
  // octaves at a time, moved with the arrows (Edi, 2026-10-28). The window follows the notes
  // the verdict colours when they fall outside it, so the answer is never off screen.
  const FULL = { from: 36, to: 84 };
  const SPAN = 24;
  let narrow = $state(false);
  let touch = $state(false);
  let low = $state(48);
  $effect(() => {
    const width = matchMedia('(max-width: 640px)');
    const finger = matchMedia('(pointer: coarse)');
    const read = () => { narrow = width.matches; touch = finger.matches; };
    read();
    width.addEventListener('change', read);
    finger.addEventListener('change', read);
    return () => { width.removeEventListener('change', read); finger.removeEventListener('change', read); };
  });
  const shown = $derived({ ...classes, ...armedClasses(instrument.armed) });
  $effect(() => {
    const notes = Object.keys(shown).map(Number);
    // Untracked: an arrow press moves the window on purpose, and must not be undone here.
    if (narrow) low = fitWindow(untrack(() => low), notes, { span: SPAN, ...{ min: FULL.from, max: FULL.to } });
  });
  const shift = (by: number) => { low = Math.min(FULL.to - SPAN, Math.max(FULL.from, low + by)); };

  // Held notes show grey while the chord is being built; the verdict paints over them when the
  // capture fires, and a release leaves the verdict standing. A release that no verdict follows
  // — one note alone is not a chord — used to leave its key grey until the next chord (review of
  // 2026-10-30, #38). Not reactive: the effect below must not run again for setting it.
  let heldOnly = false;
  const HELD_MS = 700;   // the capture's 300 ms after the release, and room to spare
  $effect(() => {
    const held = instrument.held;
    if (held.length) {
      classes = Object.fromEntries(held.map(midi => [midi, 'held']));
      heldOnly = true;
      return;
    }
    if (!heldOnly) return;
    const timer = setTimeout(() => {
      if (!heldOnly) return;
      classes = {};
      heldOnly = false;
    }, HELD_MS);
    return () => clearTimeout(timer);
  });

  // Chrome leaves the focus on the last button clicked, and a focused button took every key: after
  // any click the letters went dead, and Space pressed that button instead of skipping (review of
  // 2026-10-30, #2). So a click drops the focus it gave. A click has a detail of one or more;
  // Enter or Space on a button reached with Tab clicks it with a detail of 0, and keeps it.
  function dropClickFocus(event: MouseEvent) {
    if (event.detail > 0) (event.target as Element | null)?.closest('button')?.blur();
  }

  // Only a field that takes text keeps all its keys.
  const typing = (target: EventTarget | null) =>
    target instanceof HTMLElement
      && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

  function onKeyDown(event: KeyboardEvent) {
    if (typing(event.target)) return;
    // While the letters are a piano they are not shortcuts: a note beats a shortcut on one key.
    if (instrument.typeToPlay && instrument.keyDown(event.code)) {
      event.preventDefault();
      return;
    }
    // A button reached with Tab is pressed with Enter or Space, the way it is without a mouse.
    const onButton = event.target instanceof HTMLElement && event.target.tagName === 'BUTTON';
    if (onButton && (event.code === 'Enter' || event.code === 'Space')) return;
    if (event.code === 'Enter') playArmed();
    else if (event.code === 'Escape') instrument.clear();
    else if (event.code === 'KeyZ') instrument.octaveDown();
    else if (event.code === 'KeyX') instrument.octaveUp();
    else if (event.code === 'Space' && !level.timed) { event.preventDefault(); skip(); }
  }

  // The path reads "Triads · Major triads"; the challenge and the review have no unit above
  // them, so they read as themselves instead of saying their own name twice.
  const title = $derived(unit.name ? `${sayUnit(unit)} · ${sayLevel(level.plan)}` : sayLevel(level.plan));
  const warnings = $derived(analysis ? analysis.messages.filter((m: { level: string }) => m.level === 'warning') : []);
  // What was demanded of the chord that was judged, not of the one on screen: timed, an
  // anticipated voicing answers the next rung, which may ask for another shape.
  const asked = $derived({ texture: judgedTexture });
  const star = $derived(!analysis ? null : isClean(analysis, asked) ? 'Clean' : isRight(analysis, asked) ? 'Right' : null);
  // Right notes in the wrong shape is the one failure with no warning behind it, so the screen
  // has to say it itself: the analyzer was asked about the chord, not about the exercise.
  const shapeMiss = $derived(
    analysis && !star && !warnings.length
      ? sayVoicing(analysis.voicing) ?? t('voicing.other')
      : null);
  // A wrong or missing note ends on the answer, "Bb = Bb · D · F": the verdict says what is
  // wrong, and someone who does not know the chord yet still has nothing to play.
  const spelled = $derived(
    judged && !star && warnings.some((m: { code: string }) => m.code === 'missing' || m.code === 'wrong')
      ? `${judged} = ${chordToneNames(parseChord(judged)).join(' · ')}`
      : null);
  // The bars a change is rated against, in the rating's own words: smooth up to this
  // progression's third-star threshold, then compareVoicings' 1.5 and 3 (src/theory/stars.js
  // `rateStep`). "Close" only exists where the threshold is under 1.5, as on the ii–V–I.
  const scale = $derived.by(() => {
    if (!practice) return '';
    const bars = [`${t('rating.smooth')} ≤ ${sayDecimal(practice.smoothAt, 2)}`];
    if (practice.smoothAt < 1.5) bars.push(`${t('rating.close')} ≤ ${sayDecimal(1.5, 2)}`);
    bars.push(`${t('rating.ok')} ≤ 3`, `${t('rating.jumpy')} > 3`);
    return bars.join(' · ');
  });
  // The rest of the warnings, under the headline: when the headline is the first warning itself,
  // listing it again only says it twice ("Missing C (5)" over "Missing C (5)").
  const listed = $derived(star || shapeMiss ? warnings : warnings.slice(1));
  // A shape demanded, by the name a verdict gives it: "Drop 2", "Rootless A or Rootless B".
  const shapeOf = (texture: string | string[] | null | undefined) =>
    texture
      ? ([] as string[]).concat(texture)
          .map(type => sayVoicing({ type, detail: null, bass: null }) ?? type)
          .join(` ${t('common.or')} `)
      : '';
  // The theory page for a shape, when there is one. A level that demands "drop-2" of someone who
  // has never met the word is a wall; the page is one press away from the word itself.
  const pageFor = (texture: string | string[] | null | undefined) =>
    (lessonForTexture(texture) as { unit: string } | null)?.unit ?? null;
  const askPage = $derived(pageFor(level.ask?.texture));
  // With no shape demanded, the page about the chord itself: the unit's own on the path, and
  // for training, the challenge and the review, the page for the kind of chord on screen.
  const chordPage = $derived.by(() => {
    const own = (lessonFor(unit.id) as { unit: string } | null)?.unit;
    if (own) return own;
    const symbol = level.ask?.symbol;
    if (!symbol) return null;
    if (symbol.includes('/')) return 'inversions';
    return parseChord(symbol).chordTones.length === 3 ? 'triads' : 'sevenths';
  });
  const missPage = $derived(pageFor(judgedTexture));
  // The shape a level demands throughout, if any. Training carries its own and has no result.
  const planTexture = $derived('endless' in plan ? null : ((plan as LevelPlan).texture ?? null));
  // Where the result's "How is it built?" goes: the page for the level's shape, or for its unit.
  const resultPage = $derived(pageFor(planTexture) ?? (lessonFor(unit.id) as { unit: string } | null)?.unit ?? null);
  // The shape the next chord wants, said only when it is not the one already being asked for:
  // a level demands one shape throughout, and repeating it under every chord would be noise.
  // The daily challenge is a ramp, where each rung may want another.
  const nextShape = $derived(
    level.next && shapeOf(level.next.texture) !== shapeOf(level.ask?.texture) ? shapeOf(level.next.texture) : '');
  // What the voicing is called beside its star. A shape with a name of its own is named.
  // "Close" and "spread" are only what is left when it has none: on a triad played exactly as
  // asked they read as a remark, in every inversion alike (Edi, 2026-10-12). There the
  // inversion is the name worth saying — it is what the first two units teach.
  const shape = $derived.by(() => {
    if (!analysis || !judged) return null;
    const { type } = analysis.voicing;
    if (type && type !== 'close' && type !== 'spread') return sayVoicing(analysis.voicing);
    return parseChord(judged).chordTones.length === 3 ? sayInversion(inversionOf(analysis)) : null;
  });
</script>

<svelte:window onkeydown={onKeyDown} onkeyup={event => instrument.keyUp(event.code)} />

{#if level.finished && level.score && settled}
  {@const weak = level.weakness}
  <Result name={title} score={level.score} weakness={weak}
          timed={level.timed} threshold={level.threshold} tempo={clockTempo} grid={grid} share={share}
          official={official} before={before} onagain={level.timed ? againTimed : again}
          ontimed={!grid && !level.timed && !level.plan.free && level.score.stars === 2 ? againTimed : null}
          onpractise={weak ? () => onweak(weak.key, planTexture, level.plan.tempo) : null}
          onhow={resultPage ? () => ontheory(resultPage) : null}
          onnext={onnext} onexit={onexit} />
{:else}
  <section class="game" onclickcapture={dropClickFocus}>
    <!-- No navigation inside a level (docs/spec-ui.md): the way out, where you are, how far. -->
    <div class="progress">
      <button type="button" class="exit" onclick={leave} aria-label={t('game.close')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
      </button>
      <span class="level">
        <Glossed text={title} />
        {#if level.timed}<span class="timed">· {practice ? '' : t('game.timed')}{passTempo} bpm</span>{/if}
      </span>
      {#if practice}
        <!-- Nothing to count towards, so the tally stands where the progress bar would. -->
        <span class="spacer"></span>
        <span class="count">{t('game.tally', { played: practice.played, clean: practice.clean })}</span>
      {:else}
        <span class="track"><span class="fill" style="width: {(100 * level.answered) / level.total}%"></span></span>
        <span class="count">{level.index + 1} / {level.total}</span>
      {/if}
      {#if instrument.hardware.length}
        <span class="device"><span class="dot" aria-hidden="true"></span>{instrument.hardware.join(', ')}</span>
      {/if}
    </div>

    <!-- The chord to play and the one after it. The next one is always on screen — in free play,
         on the clock and through the count-in — because a chord first seen on beat one cannot be
         played on beat one (Edi, at the Genos, 2026-10-12). It never comes and goes, which is
         what the earlier idea, showing it only inside the anticipation window, was turned down
         for. The count-in used to stand where the first chord is, so even that one came late. -->
    <div class="asks">
      <p class="ask" bind:this={askEl}>{level.ask?.symbol ?? lastAsk}</p>
      {#if level.next}
        <p class="next">
          <span class="then">{t('game.then')}</span>{level.next.symbol}{#if nextShape}<span class="as"><Glossed text={t('game.as', { shape: nextShape })} /></span>{/if}
        </p>
      {/if}
    </div>
    {#if level.timed}
      <!-- Where the bar is, at a glance: the beat lit, beat one larger, the count-in dimmer. -->
      <p class="beats" class:counting={level.countIn !== null} aria-hidden="true">
        {#each Array.from({ length: beatsPerBar }, (_, at) => at + 1) as beat (beat)}
          <span class="tick" class:one={beat === 1} class:on={beat === (level.countIn ?? level.at?.beat)}></span>
        {/each}
      </p>
    {/if}
    <p class="hint">
      {#if level.countIn !== null || (level.timed && !level.at)}
        <!-- Timed with no position yet is the instant before the first click: already the count-in. -->
        <span class="beat">{level.countIn ?? ''}</span>{t('game.countIn')}
      {:else if level.timed && practice?.mode === 'drill'}
        <!-- A drawn chord has no bar number worth reading: only where the bar is. -->
        {t('game.beat', { beat: level.at?.beat ?? 1 })}
      {:else if level.timed && practice}
        {t('game.barBeat', { bar: level.at?.bar ?? 1, beat: level.at?.beat ?? 1 })}
      {:else if level.timed}
        {t('game.barBeatPlay', { bar: level.at?.bar ?? 1, beat: level.at?.beat ?? 1 })}
      {:else if level.ask?.texture}
        <Glossed text={t('game.playAs', { shape: shapeOf(level.ask.texture) })} />
        {#if askPage}<button type="button" class="what" onclick={() => ontheory(askPage)}>{t('game.whatIsThat')}</button>{/if}
      {:else}
        {t('game.playAny')}
        {#if chordPage}<button type="button" class="what" onclick={() => ontheory(chordPage)}>{t('game.howBuilt')}</button>{/if}
      {/if}
    </p>
    {#if plan.id.startsWith('challenge-') && level.ask && level.index >= JAZZ_FROM}
      <!-- The challenge climbs to jazz shapes for everyone; a beginner is told they may skip them. -->
      <p class="jazz">{t('game.jazzRungs')}</p>
    {/if}
    {#if level.ask && (coach || reveal) && !spelled}
      <p class="spelled notes">{notesOf(level.ask.symbol)}</p>
    {/if}

    <div class="verdict" aria-live="polite">
      {#key verdicts}
      {#if nudge}
        <p class="nudge">{t(nudge === 'one' ? 'game.oneNote' : touch ? 'game.armFirstTouch' : 'game.armFirst')}</p>
      {:else if unanswered}
        <p class="unanswered">{t('game.noAnswer', { symbol: unanswered })}</p>
      {:else if !analysis}
        <p class="waiting">—</p>
      {:else if star}
        <!-- The verdict is a card that names the chord it judged, so it is not read as one for the
             chord now on screen (review 2026-10-30, #27, Edi chose (b)): the chord flies out of the
             big letter into it, and the card before leaves to the left. -->
        <p class="star slip {star.toLowerCase()}" out:slipOut|global>
          <span class="judged" use:arrive={true}>{judged}<span class="sign">✓</span></span>
          <span class="said">{star}{#if shape}{' — '}<Glossed text={shape} />{/if}{#if anticipated}<small>{t('game.anticipated')}</small>{/if}</span>
          {#if praise}<span class="praise">{t(`praise.${praise}`)}</span>{/if}
          {#if combo >= 3}<span class="combo" class:hot={combo >= 6}>{t('game.combo', { count: combo })}</span>{/if}
        </p>
      {:else if shapeMiss}
        <p class="star slip none shake" out:slipOut|global>
          <span class="judged" use:arrive={false}>{judged}<span class="sign">✗</span></span>
          <span class="said"><Glossed text={t('game.wrongShape', { shape: shapeMiss })} /></span>
          {#if missPage}<button type="button" class="what" onclick={() => ontheory(missPage)}>{t('game.whatAsked')}</button>{/if}
        </p>
      {:else}
        <p class="star slip none shake" out:slipOut|global>
          <span class="judged" use:arrive={false}>{judged}<span class="sign">✗</span></span>
          <span class="said"><Glossed text={sayMessage(warnings[0])} />{#if anticipated}<small>{t('game.anticipated')}</small>{/if}</span>
        </p>
      {/if}
      {/key}

      {#if lostCombo && !nudge}<p class="spelled lost">{t('rush.comboLost', { count: lostCombo })}</p>{/if}
      {#if star && instead && !nudge}
        <!-- Right, with more on top: the star stands, and this says what was played (Edi, 2026-10-29). -->
        <p class="spelled">{t('game.youPlayed', { chord: instead })}</p>
      {/if}
      {#if spelled && !nudge}
        <p class="spelled">{#if instead}{t('game.youPlayed', { chord: instead })}{' · '}{/if}{spelled}</p>
      {/if}

      {#if analysis && !level.timed && !star}
        <p class="move">{t(practice ? 'game.tryAgainPractice' : 'game.tryAgain')}</p>
      {:else if analysis && !counted && level.timed}
        <!-- Said in so many words, because the verdict above is true and still changes nothing:
             the bar had its answer, and on the clock the first one stands. -->
        <p class="move">{t('game.notCounted')}</p>
      {/if}

      {#if practice?.movement && star}
        <!-- In a progression the step from the chord before is the thing being practised. The
             same number the third star is earned on, said after every change instead of once. -->
        <p class="move">
          {t('game.movement', {
            from: practice.movement.from,
            average: sayDecimal(practice.movement.average, 2),
            rating: t(`rating.${practice.movement.rating}`),
          })}
        </p>
        <!-- The yardstick under the number: 1.60 means nothing until it is set against the bars. -->
        <p class="scale">{scale}</p>
      {/if}

      {#if analysis && listed.length}
        <ul class="messages">
          <!-- Keyed by what the message says, not how: the text changes with the language. -->
          {#each listed as message (`${message.code}:${JSON.stringify(message.params)}`)}
            <li><Glossed text={sayMessage(message)} /></li>
          {/each}
        </ul>
      {/if}
    </div>

    {#if narrow}
      <!-- The arrows sit above the keys, not beside them: on 375 px every pixel of width is key. -->
      <div class="window">
        <button type="button" class="arrow" onclick={() => shift(-12)} disabled={low <= FULL.from} aria-label={t('game.octaveDown')}>‹</button>
        <span class="range">{midiToName(low)}–{midiToName(low + SPAN)}</span>
        <button type="button" class="arrow" onclick={() => shift(12)} disabled={low >= FULL.to - SPAN} aria-label={t('game.octaveUp')}>›</button>
      </div>
      <Keyboard classes={shown} onkey={instrument.toggle} from={low} to={low + SPAN} {burst} />
    {:else}
      <Keyboard classes={shown} onkey={instrument.toggle} from={FULL.from} to={FULL.to} {burst} />
    {/if}

    <div class="controls" class:touch>
      {#if instrument.hardware.length}
        <!-- With a keyboard plugged in, the keyboard is the control: no button to press (docs/spec-ui.md). -->
        <span class="on-keyboard"><span class="dot" aria-hidden="true"></span>{t('game.onKeyboard', { device: instrument.hardware.join(', ') })}</span>
      {:else}
        <button type="button" class="play" onclick={playArmed}>{t('game.playArmed')} <kbd>Enter</kbd></button>
        <button type="button" onclick={() => instrument.clear()}>{t('game.clear')} <kbd>Esc</kbd></button>
      {/if}
      {#if practice && level.timed}
        <!-- Stops the clock, not the practice: it goes on without it, from the chord it was on. -->
        <button type="button" onclick={() => level.stop()}>{t('game.stopMetronome')}</button>
      {:else if practice}
        <button type="button" onclick={startTimed}>{t('game.startMetronome', { tempo: level.plan.tempo })}</button>
      {:else if level.timed}
        <button type="button" class="stop" onclick={() => level.stop()}>{t('game.stopRun')}</button>
      {:else if !level.plan.free && best >= 2}
        <!-- Free play is where a level starts. The clock is offered here only once the level has
             two stars, when it is the only way to the third; before that, the result offers it. -->
        <button type="button" class="start" onclick={startTimed}>{t('game.startTimed')}</button>
      {/if}
      {#if practice}
        <button type="button" onclick={leave}>{t('game.done')}</button>
      {/if}
    </div>
    <div class="links" class:touch>
      {#if level.ask && !coach}
        <button type="button" class="link" aria-pressed={reveal} onclick={() => (reveal = !reveal)}>{t(reveal ? 'game.hideNotes' : 'game.showNotes')}</button>
      {/if}
      {#if !instrument.hardware.length && !touch}
        <span class="octave">{t('game.octave', { note: midiToName(instrument.octave) })} <kbd>Z</kbd><kbd>X</kbd></span>
      {/if}
      <span class="spacer"></span>
      {#if !level.timed}
        <button type="button" class="link" onclick={skip}>{t('game.skip')} <kbd>Space</kbd></button>
      {/if}
    </div>

    <!-- How to play the drawn keys, or what went wrong. Not the device that is connected, nor what
         the keys sound through: the header and Settings say that, and here it meant nothing to a
         player (review 2026-10-30, #28). -->
    {#if instrument.status.level !== 'ok'}
      <p class="status {instrument.status.level}">
        {t(touch && instrument.status.key === 'status.idle' ? 'status.idleTouch' : instrument.status.key, instrument.status.params)}
      </p>
    {/if}
  </section>
{/if}

<style>
  .game { max-width: 1100px; margin: 0 auto; padding: 24px 32px 48px; }
  .progress { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
  .count { font-family: ui-monospace, monospace; font-size: 13px; color: var(--ink-muted); }
  .track { flex-grow: 1; height: 4px; border-radius: 999px; background: var(--border); overflow: hidden; }
  .spacer { flex-grow: 1; }
  .move { margin: 0 0 8px; font-size: 14px; color: var(--ink-muted); }
  .fill { display: block; height: 4px; border-radius: 999px; background: var(--ink); }
  .level { font-size: 13px; color: var(--ink-muted); display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
  .exit {
    flex: none; width: 40px; height: 40px; margin-left: -10px; padding: 0; justify-content: center;
    border: none; background: none; color: var(--ink);
  }
  .exit:hover { background: var(--surface); }
  .device { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--ink); white-space: nowrap; }
  .dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--chord-tone); }
  .on-keyboard { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-size: 14px; color: var(--ink-muted); }
  .notes { margin: -16px 0 20px; }
  .links { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-top: 14px; }
  .links.touch kbd { display: none; }
  button.link {
    padding: 6px 0; border: none; background: none; color: var(--ink-muted); font-size: 14px;
  }
  button.link:hover, button.link[aria-pressed='true'] { color: var(--ink); }
  button.play { min-width: 140px; justify-content: center; background: var(--ink); color: #14171a; border-color: var(--ink); font-weight: 600; }
  @media (max-width: 640px) {
    .device { display: none; }
    .controls button.play { flex: 1; }
  }
  .timed { font-family: ui-monospace, monospace; }
  .asks { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 44px; margin: 18px 0 6px; }
  .ask { margin: 0; font-size: 96px; line-height: 1; font-weight: 600; letter-spacing: -0.05em; }
  /* Smaller and muted: read ahead of time, never mistaken for the chord being asked for. */
  .next { margin: 0; font-size: 40px; line-height: 1; font-weight: 600; letter-spacing: -0.04em; color: var(--ink-muted); }
  .then, .as { font-size: 13px; font-weight: 400; letter-spacing: 0; }
  .then { margin-right: 10px; }
  .as { margin-left: 10px; }
  .beat { margin-right: 10px; font-family: ui-monospace, monospace; font-size: 22px; font-weight: 600; color: var(--ink); }
  .hint { margin: 0 0 24px; color: var(--ink-muted); font-size: 15px; }
  .jazz { margin: -16px 0 24px; color: var(--ink-muted); font-size: 14px; }
  .verdict { min-height: 92px; position: relative; }
  .star { margin: 0 0 8px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
  /* The card: the verdict's colour runs down its left edge, the chord it judged leads it. */
  .slip {
    display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; max-width: 100%;
    padding: 10px 16px 10px 12px; border: 1px solid var(--border); border-left: 3px solid currentColor;
    border-radius: 10px; background: var(--surface); font-size: 20px;
  }
  .star.clean { color: var(--chord-tone); }
  .star.right { color: var(--ink); }
  .star.none { color: var(--avoid); }
  /* The word beside a star pops in; a miss shakes, with the wrong key under it (app.css). */
  .combo { display: inline-block; margin-left: 8px; padding: 2px 9px; border-radius: 12px; background: #2e9e5b33; color: var(--chord-tone); font-size: 13px; font-weight: 700; animation: praise-pop 300ms ease-out both; }
  .combo.hot { background: var(--chord-tone); color: #04140d; box-shadow: 0 0 18px #2e9e5b66; }
  .praise { display: inline-block; color: var(--ink); animation: praise-pop 300ms ease-out both; }
  @keyframes praise-pop { 0% { opacity: 0; transform: scale(1.35); } 60% { opacity: 1; } 100% { transform: none; } }
  .shake { animation: verdict-shake 280ms ease-out; }
  @keyframes verdict-shake {
    0%, 100% { transform: none; } 20% { transform: translateX(-4px); } 40% { transform: translateX(4px); }
    60% { transform: translateX(-2px); } 80% { transform: translateX(1px); }
  }
  @media (prefers-reduced-motion: reduce) { .praise, .shake, .combo { animation: none; } }
  .judged {
    display: inline-block; font-size: 36px; line-height: 1; letter-spacing: -0.04em; color: var(--ink);
    transform-origin: 0 100%;
  }
  .said small { font-size: 15px; font-weight: 400; color: var(--ink-muted); }
  .sign { margin-left: 8px; font-size: 28px; }
  .star .sign { color: var(--chord-tone); }
  .star.none .sign { color: var(--avoid); }
  .waiting { margin: 0; font-size: 24px; color: var(--ink-muted); }
  .unanswered { margin: 0; font-size: 22px; color: var(--ink-muted); }
  .beats { display: flex; align-items: center; gap: 10px; height: 14px; margin: 0 0 12px; }
  .tick { width: 9px; height: 9px; border-radius: 50%; background: var(--border); transition: background 60ms; }
  .tick.one { width: 13px; height: 13px; }
  .tick.on { background: var(--ink); }
  .counting .tick.on { background: var(--ink-muted); }
  .nudge { margin: 0; font-size: 18px; color: var(--ink); }
  .scale { margin: -4px 0 8px; font-family: ui-monospace, monospace; font-size: 12px; color: var(--ink-muted); }
  .spelled { margin: 0 0 8px; font-family: ui-monospace, monospace; font-size: 15px; color: var(--ink); }
  .messages { margin: 0; padding-left: 20px; color: var(--ink-muted); font-size: 14px; }
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; }
  /* A finger has no Enter key: the shortcuts are noise on a phone. */
  .controls.touch kbd { display: none; }
  .window { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 8px; }
  .range { font-family: ui-monospace, monospace; font-size: 13px; color: var(--ink-muted); min-width: 64px; text-align: center; }
  .arrow { width: 44px; height: 36px; padding: 0; border-radius: 10px; font-size: 22px; display: grid; place-items: center; line-height: 1; }
  .arrow:disabled { opacity: 0.3; }
  @media (max-width: 640px) {
    .game { padding: 16px 16px 40px; }
  }
  button {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 18px; border: 1px solid var(--border); border-radius: 10px;
    background: var(--surface); color: var(--ink); font: inherit; font-size: 14px; cursor: pointer;
  }
  button:hover { border-color: var(--ink-muted); }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  button.start { background: var(--ink); color: #14171a; border-color: var(--ink); font-weight: 600; }
  /* A link inside a sentence, to the page that explains the word before it. */
  button.what {
    display: inline; margin-left: 6px; padding: 0; border: none; background: none;
    font-size: 13px; font-weight: 400; letter-spacing: 0; color: var(--ink-muted); text-decoration: underline;
  }
  button.what:hover { color: var(--ink); }
  kbd {
    font-family: ui-monospace, monospace; font-size: 11px; color: var(--ink-muted);
    border: 1px solid var(--border); border-radius: 4px; padding: 1px 5px;
  }
  .octave { font-size: 13px; color: var(--ink-muted); display: inline-flex; align-items: center; gap: 5px; }
  .status { margin: 16px 0 0; font-size: 13px; color: var(--ink-muted); }
  .status.warn { color: var(--avoid); }
</style>
