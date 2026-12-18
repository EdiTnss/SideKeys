<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { fitWindow } from '../../../src/ui/keyboard.js';
  import Keyboard from '../lib/Keyboard.svelte';
  import type { Instrument } from '../lib/instrument.svelte';
  import type { Attempt } from '../game/level.svelte';
  import { verdictSound } from '../lib/verdictSound.svelte';
  import { SMOOTH_ROUNDS, smoothChords, smoothStep, smoothStars, loadSmoothRecords, saveSmoothRecord, storageKey } from '../bridge/game';
  import { judgeAsk, isRight, parseChord, roleClasses, missingClasses, armedClasses, midiToName, movementThreshold } from '../bridge/theory';
  import { sayDecimal, sayMessage, t } from '../lib/locale.svelte';

  // Smooth Operator (docs/spec-game.md): a progression once through, any voicing, and the score is
  // the semitones the voices travel. Lower is better; the first chord is free. The voices are
  // drawn as lines while you play, so the movement is seen and not only counted.
  let { instrument, onround, onexit }: {
    instrument: Instrument;
    onround: (run: { attempts: Attempt[]; seconds: number }) => void;
    onexit: () => void;
  } = $props();

  type Step = ReturnType<typeof smoothStep>;
  const ROUND_IDS = Object.keys(SMOOTH_ROUNDS);
  const ROUND_KEY = storageKey('smoothRound');
  const readRound = () => {
    try { const saved = localStorage.getItem(ROUND_KEY) ?? ''; return ROUND_IDS.includes(saved) ? saved : ROUND_IDS[0]; } catch { return ROUND_IDS[0]; }
  };
  let round = $state(readRound());
  let records = $state(loadSmoothRecords());
  const best = $derived(records[round] ?? null);
  const bar = $derived(movementThreshold(SMOOTH_ROUNDS[round].bar));

  let chords = $state<string[]>([]);
  let at = $state(0);
  let voicings = $state<number[][]>([]);
  let steps = $state<Step[]>([]);
  let total = $state(0);
  let done = $state(false);
  let ended = $state<{ stars: number; average: number; record: boolean; beat: number | null } | null>(null);
  let fresh = $state(false);
  const attempts: Attempt[] = [];
  let startedAt = performance.now();

  function begin() {
    if (attempts.length && !done) onround({ attempts: [...attempts], seconds: Math.round((performance.now() - startedAt) / 1000) });
    chords = smoothChords(round);
    at = 0; voicings = []; steps = []; total = 0; done = false; ended = null; fresh = false;
    attempts.length = 0;
    startedAt = performance.now();
    clearVerdict();
  }
  function choose(id: string) {
    round = id;
    try { localStorage.setItem(ROUND_KEY, id); } catch { /* this visit only */ }
    begin();
  }
  function undo() {
    if (!voicings.length || done) return;
    voicings = voicings.slice(0, -1);
    at -= 1;
    if (steps.length > Math.max(0, voicings.length - 1)) {
      total -= steps[steps.length - 1].movement;
      steps = steps.slice(0, -1);
    }
    clearVerdict();
  }

  function finish() {
    done = true;
    const pairs = steps.reduce((sum, step) => sum + step.pairs, 0);
    const beat = best;
    const record = saveSmoothRecord(round, total);
    records = loadSmoothRecords();
    ended = { stars: smoothStars({ total, pairs, threshold: bar }), average: pairs ? total / pairs : 0, record, beat };
    for (let star = 0; star < ended.stars; star++) setTimeout(() => verdictSound.star(star), 300 + star * 300);
    if (record) setTimeout(() => verdictSound.best(), 1200);
    onround({ attempts: [...attempts], seconds: Math.round((performance.now() - startedAt) / 1000) });
    attempts.length = 0;
  }

  // ---- The verdict ----
  let verdict = $state<{ symbol: string; ok: boolean; text: string; step: Step | null } | null>(null);
  let verdicts = $state(0);
  let burst = $state(0);
  let classes = $state<Record<number, string>>({});
  function clearVerdict() {
    instrument.cancelCapture();
    verdict = null;
    classes = {};
  }

  function judge(notes: number[]) {
    if (done || at >= chords.length) return;
    const symbol = chords[at];
    const analysis = judgeAsk(notes, symbol);
    const ok = isRight(analysis);
    attempts.push({ symbol, notes, analysis, texture: null });
    classes = { ...roleClasses(analysis), ...(ok ? {} : missingClasses(analysis)) };
    heldOnly = false;
    verdicts += 1;
    if (!ok) {
      verdictSound.wrong();
      const warnings = analysis.messages.filter((m: { level: string }) => m.level !== 'info').map(sayMessage);
      verdict = { symbol, ok, text: warnings.join(' · ') || t('smooth.notIt'), step: null };
      return;
    }
    let step: Step | null = null;
    if (voicings.length) {
      step = smoothStep(voicings[voicings.length - 1], notes);
      steps = [...steps, step];
      total += step.movement;
    }
    voicings = [...voicings, [...notes].sort((a, b) => a - b)];
    fresh = true;
    burst += 1;
    verdictSound.right(parseChord(symbol).rootPc);
    verdict = { symbol, ok, text: '', step };
    at += 1;
    if (at >= chords.length) finish();
  }

  // svelte-ignore state_referenced_locally
  onDestroy(instrument.listen({ onVoicing: judge, onNext: () => {} }));
  onDestroy(() => { if (attempts.length && !done) onround({ attempts: [...attempts], seconds: Math.round((performance.now() - startedAt) / 1000) }); });
  begin();

  // ---- The voices, drawn ----
  let trailWidth = $state(600);
  const H = 200;
  const trail = $derived.by(() => {
    const all = voicings.flat();
    const lo = all.length ? Math.min(...all) - 2 : 55;
    const hi = all.length ? Math.max(...all) + 2 : 75;
    const n = Math.max(chords.length, 2);
    const x = (i: number) => 18 + (i * (trailWidth - 36)) / (n - 1);
    const y = (m: number) => H - 24 - ((m - lo) / (hi - lo || 1)) * (H - 42);
    const lines = steps.flatMap((step, i) => step.moves.map(move => ({
      x1: x(i), y1: y(move.from), x2: x(i + 1), y2: y(move.to),
      tone: move.semitones === 0 ? 'kept' : Math.abs(move.semitones) > 2 ? 'far' : 'near',
      fresh: fresh && i === steps.length - 1,
    })));
    const dots = voicings.flatMap((notes, i) => notes.map(m => ({ cx: x(i), cy: y(m), fresh: fresh && i === voicings.length - 1 })));
    const labels = chords.map((symbol, i) => ({ x: x(i), symbol, played: i < at, show: trailWidth > 420 || i % 2 === 0 }));
    return { lines, dots, labels };
  });

  // ---- The keyboard, as on the game screen ----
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
    if (narrow) low = fitWindow(untrack(() => low), notes, { span: SPAN, min: FULL.from, max: FULL.to });
  });
  const shift = (by: number) => { low = Math.min(FULL.to - SPAN, Math.max(FULL.from, low + by)); };
  let heldOnly = false;
  $effect(() => {
    const held = instrument.held;
    if (held.length) {
      classes = Object.fromEntries(held.map(midi => [midi, 'held']));
      heldOnly = true;
      return;
    }
    if (!heldOnly) return;
    const timer = setTimeout(() => { if (heldOnly) { classes = {}; heldOnly = false; } }, 700);
    return () => clearTimeout(timer);
  });
  $effect(() => {
    verdicts;
    const timer = setTimeout(() => { if (!instrument.held.length) classes = {}; }, 1500);
    return () => clearTimeout(timer);
  });

  const typing = (target: EventTarget | null) =>
    target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
  function onKeyDown(event: KeyboardEvent) {
    if (typing(event.target)) return;
    if (instrument.typeToPlay && instrument.keyDown(event.code)) { event.preventDefault(); return; }
    const onButton = event.target instanceof HTMLElement && event.target.tagName === 'BUTTON';
    if (onButton && (event.code === 'Enter' || event.code === 'Space')) return;
    if (event.code === 'Enter') { if (done) begin(); else instrument.play(); }
    else if (event.code === 'Escape') instrument.clear();
    else if (event.code === 'KeyZ') instrument.octaveDown();
    else if (event.code === 'KeyX') instrument.octaveUp();
    else if (event.code === 'Backspace') { event.preventDefault(); undo(); }
  }
  function dropClickFocus(event: MouseEvent) {
    if (event.detail > 0) (event.target as Element | null)?.closest('button')?.blur();
  }
</script>

<svelte:window onkeydown={onKeyDown} onkeyup={event => instrument.keyUp(event.code)} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section class="smooth" onclick={dropClickFocus}>
  <div class="bar">
    <button type="button" class="back" onclick={onexit} aria-label={t('common.backPlain')}>←</button>
    <h1>Smooth Operator</h1>
    <div class="seg" role="group" aria-label={t('smooth.roundLabel')}>
      {#each ROUND_IDS as id (id)}
        <button type="button" class:on={round === id} aria-pressed={round === id} onclick={() => choose(id)}>{SMOOTH_ROUNDS[id].name}</button>
      {/each}
    </div>
    <span class="spacer"></span>
    <button type="button" class="link" onclick={undo} disabled={!voicings.length || done}>{t('smooth.undo')}</button>
    <button type="button" class="link" onclick={begin}>{t('smooth.restart')}</button>
  </div>

  <div class="stage">
    <div class="ask">
      {#if ended}
        <div class="over">
          <span class="small">{SMOOTH_ROUNDS[round].name}</span>
          <span class="big">{total} <span class="unit">{t('smooth.semitones')}</span></span>
          <span class="stars" aria-label={t('common.starsOf3', { count: ended.stars })}>
            {#each [0, 1, 2] as star (star)}<span class:lit={star < ended.stars} style="animation-delay: {300 + star * 300}ms">★</span>{/each}
          </span>
          <p class="muted">
            {t('smooth.perVoice', { average: sayDecimal(Math.round(ended.average * 100) / 100) })} ·
            {#if ended.record}<b class="new">{ended.beat === null ? t('smooth.firstRecord') : t('smooth.newRecord', { by: ended.beat - total })}</b>{:else}{t('smooth.recordStays', { best: ended.beat ?? total })}{/if}
          </p>
          <button type="button" class="go" onclick={begin}>{t('rush.again')} <kbd>Enter</kbd></button>
        </div>
      {:else}
        <div class="chips">
          {#each chords as symbol, i (i)}<span class:done={i < at} class:cur={i === at}>{symbol}</span>{/each}
        </div>
        <div class="row chord">
          {#key at}<span class="symbol">{chords[at]}</span>{/key}
          <span class="next">{chords[at + 1] ? t('rush.then', { chord: chords[at + 1] }) : t('smooth.last')}</span>
        </div>
        {#key verdicts}
          <div class="verdict" class:ok={verdict?.ok} class:bad={verdict && !verdict.ok}>
            {#if verdict?.ok && verdict.step}
              <b>{verdict.symbol} ✓</b>{t('smooth.step', { moved: verdict.step.movement, kept: verdict.step.commonTones })}
              {#if verdict.step.movement / Math.max(1, verdict.step.pairs) <= bar}<span class="tied"> · {t('smooth.tied')}</span>{/if}
            {:else if verdict?.ok}
              <b>{verdict.symbol} ✓</b>{t('smooth.countFrom')}
            {:else if verdict}
              <b>{verdict.symbol} ✗</b>{verdict.text} <span class="muted"> · {t('smooth.tryAgain')}</span>
            {:else}
              <span class="muted">{t('smooth.firstFree')}</span>
            {/if}
          </div>
        {/key}
        {#if verdict?.ok && verdict.step && verdict.step.movement <= 2}{#key verdicts}<span class="points">{verdict.step.movement === 0 ? '0!' : `+${verdict.step.movement}`}</span>{/key}{/if}
      {/if}
    </div>

    <div class="side">
      <div class="score">
        <div><span class="small">{t('smooth.semitones')}</span><span class="value">{total}</span></div>
        <div class="right"><span class="small">{t('smooth.best')}</span><span class="value small-value">{best ?? '–'}</span></div>
      </div>
      <p class="small par">{t('smooth.par', { bar: sayDecimal(bar) })}</p>
      <div class="trail" bind:clientWidth={trailWidth}>
        <svg width={trailWidth} height={H} role="img" aria-label={t('smooth.trail')}>
          <line x1="0" x2={trailWidth} y1={H - 18} y2={H - 18} stroke="#23272b"></line>
          {#each trail.labels as label, i (i)}
            {#if label.show}<text x={label.x} y={H - 4} fill={label.played ? '#8c949b' : '#3a4046'} font-size="10" text-anchor="middle">{label.symbol}</text>{/if}
          {/each}
          {#each trail.lines as line, i (i)}
            <line class="voice {line.tone}" class:draw={line.fresh} pathLength="1" x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}></line>
          {/each}
          {#each trail.dots as dot, i (i)}
            <circle class:pop={dot.fresh} cx={dot.cx} cy={dot.cy} r="4" fill="var(--ink)"></circle>
          {/each}
          {#if !voicings.length}<text x={trailWidth / 2} y={H / 2} fill="#8c949b" font-size="13" text-anchor="middle">{t('smooth.trailEmpty')}</text>{/if}
        </svg>
      </div>
    </div>
  </div>

  <div class="keys">
    {#if narrow}
      <div class="window">
        <button type="button" class="arrow" onclick={() => shift(-12)} disabled={low <= FULL.from} aria-label={t('game.octaveDown')}>‹</button>
        <span class="range">{midiToName(low)}–{midiToName(low + SPAN)}</span>
        <button type="button" class="arrow" onclick={() => shift(12)} disabled={low >= FULL.to - SPAN} aria-label={t('game.octaveUp')}>›</button>
      </div>
      <Keyboard classes={shown} onkey={instrument.toggle} from={low} to={low + SPAN} {burst} />
    {:else}
      <Keyboard classes={shown} onkey={instrument.toggle} from={FULL.from} to={FULL.to} {burst} />
    {/if}
    <div class="row controls">
      {#if instrument.hardware.length}
        <span class="muted small">{t('game.onKeyboard', { device: instrument.hardware.join(', ') })}</span>
      {:else}
        <button type="button" class="play" onclick={() => instrument.play()}>{t('game.playArmed')} <kbd>Enter</kbd></button>
        <button type="button" onclick={() => instrument.clear()}>{t('game.clear')} <kbd>Esc</kbd></button>
        {#if !touch}<span class="muted small">{t('game.octave', { note: midiToName(instrument.octave) })} <kbd>Z</kbd><kbd>X</kbd></span>{/if}
      {/if}
    </div>
  </div>
</section>

<style>
  .smooth { max-width: 1060px; margin: 0 auto; padding: 18px 24px 32px; display: flex; flex-direction: column; gap: 14px; }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  h1 { margin: 0 6px 0 0; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
  button { font: inherit; color: var(--ink); cursor: pointer; background: #15181b; border: 1px solid var(--border); border-radius: 12px; padding: 8px 14px; min-height: 40px; transition: transform 0.12s, border-color 0.15s; }
  button:hover:not(:disabled) { border-color: #3a4046; }
  button:active:not(:disabled) { transform: scale(0.96); }
  button:disabled { opacity: 0.4; cursor: default; }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .back { width: 44px; height: 44px; padding: 0; font-size: 20px; }
  .seg { display: flex; flex-wrap: wrap; gap: 6px; }
  .seg button { border-radius: 20px; font-size: 14px; min-height: 36px; padding: 6px 12px; }
  .seg button.on { border-color: var(--ink); background: #1d2125; }
  .spacer { flex: 1; }
  .link { background: none; border-color: transparent; color: var(--ink-muted); }
  .link:hover:not(:disabled) { color: var(--ink); }
  .go { background: var(--ink); color: #0a0b0c; border-color: var(--ink); font-weight: 700; padding: 10px 20px; }
  kbd { font: 11px Sora, sans-serif; border: 1px solid var(--border); border-radius: 5px; padding: 1px 5px; margin-left: 4px; opacity: 0.8; }
  .go kbd { border-color: #0a0b0c55; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .small { font-size: 13px; color: var(--ink-muted); }
  .muted { color: var(--ink-muted); margin: 0; }

  .stage { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 14px; }
  @media (max-width: 760px) { .stage { grid-template-columns: minmax(0, 1fr); } }
  .ask { position: relative; overflow: hidden; min-height: 250px; display: flex; flex-direction: column; gap: 10px; padding: 18px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips span { font-size: 13px; padding: 4px 9px; border-radius: 8px; background: #15181b; transition: all 0.25s; }
  .chips .cur { outline: 1px solid var(--ink); transform: scale(1.06); }
  .chips .done { color: var(--ink-muted); background: #2e9e5b22; }
  .chord { align-items: baseline; gap: 18px; margin-top: 4px; flex: 1; }
  .symbol { display: inline-block; font-size: clamp(56px, 10vw, 96px); font-weight: 800; line-height: 1; letter-spacing: -0.03em; animation: arrive 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
  .next { font-size: 20px; color: var(--ink-muted); }
  .verdict { padding: 10px 14px; border-left: 4px solid var(--border); border-radius: 10px; background: #15181b; min-height: 52px; font-size: 15px; animation: slide 0.25s ease-out; }
  .verdict b { font-size: 19px; margin-right: 6px; }
  .verdict.ok { border-color: var(--chord-tone); }
  .verdict.bad { border-color: #f97316; animation: shake 0.3s; }
  .tied { color: var(--chord-tone); font-weight: 600; }
  .points { position: absolute; right: 20px; top: 44px; font-size: 24px; font-weight: 800; color: var(--chord-tone); pointer-events: none; animation: rise 0.9s forwards; }
  .over { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 10px; flex: 1; animation: slide 0.35s; }
  .big { font-size: clamp(44px, 8vw, 70px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .unit { font-size: 22px; font-weight: 600; }
  .stars { font-size: 32px; letter-spacing: 6px; }
  .stars span { display: inline-block; color: #3a4046; animation: pop 0.45s backwards; }
  .stars span.lit { color: var(--ink); }
  .new { color: var(--chord-tone); }

  .side { display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .score { display: flex; justify-content: space-between; }
  .score > div { display: flex; flex-direction: column; }
  .score .right { align-items: flex-end; }
  .value { font-size: clamp(34px, 5vw, 50px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .small-value { font-size: 26px; }
  .par { margin: 0; }
  .trail { width: 100%; }
  .voice { stroke-width: 2.5; stroke-linecap: round; }
  .voice.kept { stroke: var(--chord-tone); }
  .voice.near { stroke: var(--ink); }
  .voice.far { stroke: #f97316; }
  .draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 0.5s ease-out forwards; }
  .pop { animation: dot-in 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.5) backwards; }

  .keys { padding: 12px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .controls { margin-top: 10px; }
  .play { font-weight: 600; }
  .window { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
  .arrow { width: 44px; padding: 0; }
  .range { font-size: 13px; color: var(--ink-muted); }

  @keyframes arrive { from { opacity: 0; transform: translateX(40px) scale(0.9); } }
  @keyframes slide { from { opacity: 0; transform: translateX(-12px); } }
  @keyframes shake { 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
  @keyframes rise { from { transform: translateY(8px) scale(0.8); } 30% { transform: translateY(-6px) scale(1.1); } to { transform: translateY(-54px); opacity: 0; } }
  @keyframes pop { from { transform: scale(0); opacity: 0; } 60% { transform: scale(1.3); } }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes dot-in { from { r: 0; } }
  @media (max-width: 759px) { .smooth { padding: 12px 14px 24px; } }
  @media (prefers-reduced-motion: reduce) {
    .symbol, .verdict, .points, .over, .stars span, .draw, .pop { animation: none; }
    .draw { stroke-dashoffset: 0; }
  }
</style>
