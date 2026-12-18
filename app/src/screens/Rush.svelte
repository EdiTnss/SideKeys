<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { fitWindow } from '../../../src/ui/keyboard.js';
  import Keyboard from '../lib/Keyboard.svelte';
  import type { Instrument } from '../lib/instrument.svelte';
  import type { Attempt } from '../game/level.svelte';
  import { verdictSound } from '../lib/verdictSound.svelte';
  import {
    RUSH_SECONDS, scoreAnswer, multiplier, nextThreshold, rushPool, drawRush, ghostAt, isRecord,
    loadRushRecords, saveRushRecord, storageKey,
  } from '../bridge/game';
  import { judgeAsk, isRight, isClean, parseChord, roleClasses, missingClasses, armedClasses, midiToName } from '../bridge/theory';
  import { sayMessage, t } from '../lib/locale.svelte';

  // Chord Rush (docs/spec-game.md): sixty seconds, a combo for clean chords in a row, and the
  // best round as a ghost to race. A round is practice: no stars, but its minutes and the weak
  // spots it turns up are filed like any other stretch of playing.
  let { instrument, onround, onexit }: {
    instrument: Instrument;
    /** A round over: what was played and for how long, filed as practice. */
    onround: (run: { attempts: Attempt[]; seconds: number }) => void;
    onexit: () => void;
  } = $props();

  const POOLS = ['triads', 'sevenths', 'all'] as const;
  type Pool = typeof POOLS[number];
  const POOL_KEY = storageKey('rushPool');
  const readPool = (): Pool => {
    try { const saved = localStorage.getItem(POOL_KEY); return (POOLS as readonly string[]).includes(saved ?? '') ? saved as Pool : 'sevenths'; } catch { return 'sevenths'; }
  };
  let pool = $state<Pool>(readPool());
  function choose(id: Pool) {
    if (phase === 'running') return;
    pool = id;
    try { localStorage.setItem(POOL_KEY, id); } catch { /* remembered for this visit only */ }
  }

  let records = $state(loadRushRecords());
  const best = $derived(records[pool] ?? null);

  let phase = $state<'ready' | 'running' | 'over'>('ready');
  let chords: string[] = [];
  let ask = $state<string>('');
  let next = $state<string>('');
  let score = $state(0);
  let shownScore = $state(0);
  let combo = $state(0);
  let maxCombo = $state(0);
  let clean = $state(0);
  let right = $state(0);
  let elapsed = $state(0);
  let passed = $state(false);
  let record = $state<{ beat: number | null } | null>(null);
  let line: Array<[number, number]> = [];
  const attempts: Attempt[] = [];
  let startedAt = 0;
  let frame = 0;

  const mult = $derived(multiplier(combo));
  const target = $derived(nextThreshold(combo));
  // The ring fills from the multiplier's own threshold to the next one.
  const ring = $derived.by(() => {
    const from = [0, 3, 6, 10][mult - 1];
    return target === null ? 1 : (combo - from) / (target - from);
  });
  const left = $derived(Math.max(0, RUSH_SECONDS - elapsed));
  const ghost = $derived(best ? ghostAt(best.line, elapsed) : null);
  const weakest = $derived.by(() => {
    const misses = new Map<string, number>();
    for (const attempt of attempts) {
      if (attempt.analysis && isClean(attempt.analysis)) continue;
      const quality = attempt.symbol.slice(parseChord(attempt.symbol).root.length) || 'major';
      misses.set(quality, (misses.get(quality) ?? 0) + 1);
    }
    return [...misses].sort((a, b) => b[1] - a[1])[0] ?? null;
  });

  function start() {
    chords = rushPool(pool);
    ask = drawRush(chords, null);
    next = drawRush(chords, ask);
    score = 0; combo = 0; maxCombo = 0; clean = 0; right = 0; elapsed = 0; passed = false; record = null;
    line = [[0, 0]];
    attempts.length = 0;
    clearVerdict();
    phase = 'running';
    startedAt = performance.now();
    tick();
  }

  let lastSecond = RUSH_SECONDS + 1;
  function tick() {
    if (phase !== 'running') return;
    elapsed = (performance.now() - startedAt) / 1000;
    const second = Math.ceil(RUSH_SECONDS - elapsed);
    if (second <= 5 && second < lastSecond && second > 0) verdictSound.star(0);
    lastSecond = second;
    if (best && !passed && elapsed > 3 && score > (ghost ?? 0)) { passed = true; toast = t('rush.passedGhost'); }
    if (elapsed >= RUSH_SECONDS) { finish(); return; }
    frame = requestAnimationFrame(tick);
  }

  function finish() {
    cancelAnimationFrame(frame);
    elapsed = RUSH_SECONDS;
    phase = 'over';
    const beaten = best?.score ?? null;
    if (isRecord(score, best)) {
      saveRushRecord(pool, { score, line });
      records = loadRushRecords();
      record = { beat: beaten };
      verdictSound.best();
    }
    if (attempts.length) onround({ attempts: [...attempts], seconds: RUSH_SECONDS });
  }

  function stop() {
    if (phase !== 'running') return;
    cancelAnimationFrame(frame);
    phase = 'ready';
    if (attempts.length) onround({ attempts: [...attempts], seconds: Math.round(elapsed) });
    attempts.length = 0;
    clearVerdict();
  }

  onDestroy(() => {
    if (phase === 'running') stop();
  });

  // The score counts up to its new value rather than jumping, a short ease-out.
  $effect(() => {
    const to = score;
    const from = untrack(() => shownScore);
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { shownScore = to; return; }
    const began = performance.now();
    let id = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - began) / 350);
      shownScore = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  });

  // ---- The verdict ----
  let verdict = $state<{ symbol: string; ok: boolean; star: string | null; text: string; points: number; lost: number } | null>(null);
  let verdicts = $state(0);
  let burst = $state(0);
  let flash = $state<{ id: number; text: string } | null>(null);
  let toast = $state<string | null>(null);
  $effect(() => {
    if (!toast) return;
    const timer = setTimeout(() => { toast = null; }, 2200);
    return () => clearTimeout(timer);
  });
  let classes = $state<Record<number, string>>({});

  function clearVerdict() {
    instrument.cancelCapture();
    verdict = null;
    classes = {};
  }

  function judge(notes: number[]) {
    if (phase !== 'running') return;
    const symbol = ask;
    const analysis = judgeAsk(notes, symbol);
    const isOk = isRight(analysis);
    const isTidy = isClean(analysis);
    const before = mult;
    const scored = scoreAnswer({ right: isOk, clean: isTidy, combo });
    const lost = scored.broke ? combo : 0;
    combo = scored.combo;
    maxCombo = Math.max(maxCombo, combo);
    attempts.push({ symbol, notes, analysis, texture: null });
    classes = { ...roleClasses(analysis), ...(isOk ? {} : missingClasses(analysis)) };
    heldOnly = false;
    const warnings = analysis.messages.filter((m: { level: string }) => m.level === 'warning').map(sayMessage);
    verdicts += 1;
    if (isOk) {
      score += scored.points;
      right += 1;
      if (isTidy) clean += 1;
      line.push([Math.round(elapsed * 10) / 10, score]);
      burst += 1;
      verdictSound.right(parseChord(symbol).rootPc);
      if (multiplier(combo) > before) flash = { id: verdicts, text: `×${multiplier(combo)}` };
      ask = next;
      next = drawRush(chords, ask);
    } else {
      verdictSound.wrong();
    }
    verdict = { symbol, ok: isOk, star: isTidy ? 'Clean' : isOk ? 'Right' : null, text: warnings.join(' · '), points: scored.points, lost };
  }

  function skip() {
    if (phase !== 'running') return;
    // A chord passed over without a try stays out of the weak spots (Edi, 2026-11-04).
    combo = 0;
    ask = next;
    next = drawRush(chords, ask);
    clearVerdict();
  }

  // svelte-ignore state_referenced_locally
  onDestroy(instrument.listen({ onVoicing: judge, onNext: skip }));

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
  // Held notes show grey while the chord is built; one that no verdict follows (a single note
  // is not a chord) goes back to white shortly after it is let go, as on the game screen.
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
  // A judged chord's keys go back to white after a second and a half, so they are not read as
  // an answer to the chord that replaced it.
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
    if (event.code === 'Enter') { if (phase === 'running') instrument.play(); else start(); }
    else if (event.code === 'Escape') instrument.clear();
    else if (event.code === 'KeyZ') instrument.octaveDown();
    else if (event.code === 'KeyX') instrument.octaveUp();
    else if (event.code === 'Space') { event.preventDefault(); skip(); }
  }
  function dropClickFocus(event: MouseEvent) {
    if (event.detail > 0) (event.target as Element | null)?.closest('button')?.blur();
  }

  const poolName = (id: Pool) => t(`rush.pool.${id}`);
  const sayQuality = (quality: string) => (quality === 'major' ? t('training.major') : quality);
</script>

<svelte:window onkeydown={onKeyDown} onkeyup={event => instrument.keyUp(event.code)} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section class="rush" onclick={dropClickFocus} style="--glow: {(mult - 1) / 3}">
  <div class="bar">
    <button type="button" class="back" onclick={onexit} aria-label={t('common.backPlain')}>←</button>
    <h1>Chord Rush</h1>
    <div class="seg" role="group" aria-label={t('rush.poolLabel')}>
      {#each POOLS as id (id)}
        <button type="button" class:on={pool === id} aria-pressed={pool === id} disabled={phase === 'running'} onclick={() => choose(id)}>{poolName(id)}</button>
      {/each}
    </div>
  </div>

  <div class="stage">
    <div class="ask">
      {#if phase === 'running'}
        <div class="clock" class:warn={left < 10}>
          <span style="width: {(left / RUSH_SECONDS) * 100}%"></span>
          {#if best && ghost !== null}<i class="ghost" style="left: {Math.min(100, (ghost / Math.max(best.score, 1)) * 100)}%" title="Ghost"></i>{/if}
        </div>
        <div class="row small"><span>{Math.ceil(left)} s</span><span class="spacer"></span><span>{best ? t('rush.ghostAt', { score: ghost ?? 0 }) : t('rush.firstGhost')}</span></div>
        <div class="row chord">
          {#key ask}<span class="symbol">{ask}</span>{/key}
          <span class="next">{t('rush.then', { chord: next })}</span>
        </div>
        {#key verdicts}
          <div class="verdict" class:ok={verdict?.ok} class:bad={verdict && !verdict.ok}>
            {#if verdict}
              <b>{verdict.symbol} {verdict.ok ? '✓' : '✗'}</b>
              {#if verdict.star}{verdict.star}{/if}{#if verdict.text}{verdict.star ? ' · ' : ''}{verdict.text}{/if}
              {#if verdict.ok}<span class="muted"> +{verdict.points}</span>{:else if verdict.lost >= 3}<span class="muted"> · {t('rush.comboLost', { count: verdict.lost })}</span>{/if}
            {:else}
              <span class="muted">{t('rush.anyVoicing')}</span>
            {/if}
          </div>
        {/key}
        {#if verdict?.ok}{#key verdicts}<span class="points">+{verdict.points}</span>{/key}{/if}
        {#if flash}{#key flash.id}<span class="flash" aria-hidden="true">{flash.text}</span>{/key}{/if}
      {:else if phase === 'over'}
        <div class="over">
          <span class="small">{poolName(pool)} · {RUSH_SECONDS} s</span>
          <span class="big">{shownScore}</span>
          {#if record}
            <p class="new">{record.beat === null ? t('rush.firstRecord') : t('rush.newRecord', { by: score - record.beat })}</p>
          {:else if best}
            <p class="muted">{t('rush.ghostAhead', { by: best.score - score })}</p>
          {/if}
          <p class="muted">{t('rush.summary', { right, clean, combo: maxCombo })}</p>
          {#if weakest}<p class="muted">{t('rush.toFix', { quality: sayQuality(weakest[0]), count: weakest[1] })}</p>{/if}
          <button type="button" class="go" onclick={start}>{t('rush.again')}</button>
        </div>
      {:else}
        <div class="over">
          <span class="big">{t('rush.ready')}</span>
          <p class="muted">{t('rush.rules')}</p>
          {#if best}<p class="muted">{t('rush.toBeat', { score: best.score })}</p>{/if}
          <button type="button" class="go" onclick={start}>{t('rush.start')} <kbd>Enter</kbd></button>
        </div>
      {/if}
    </div>

    <div class="side">
      <div class="combo" data-m={mult}>
        <svg class="ring" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="none" stroke="#23272b" stroke-width="6"></circle>
          <circle cx="32" cy="32" r="27" fill="none" stroke="var(--chord-tone)" stroke-width="6" stroke-linecap="round"
                  stroke-dasharray="{(ring * 170).toFixed(1)} 170" transform="rotate(-90 32 32)" class="arc"></circle>
        </svg>
        <div>
          {#key mult}<div class="mult">×{mult}</div>{/key}
          <div class="small">{target === null ? t('rush.comboMax', { count: combo }) : t('rush.comboNext', { count: combo, at: target, next: mult + 1 })}</div>
        </div>
        <div class="score"><span class="small">{t('rush.score')}</span><span class="value">{phase === 'over' ? score : shownScore}</span></div>
      </div>
      {#if phase === 'running'}
        <div class="row">
          <button type="button" class="link" onclick={skip}>{t('game.skip')} <kbd>Space</kbd></button>
          <button type="button" class="link" onclick={stop}>{t('rush.stop')}</button>
        </div>
      {/if}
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

  {#if toast}<div class="toast" role="status">{toast}</div>{/if}
</section>

<style>
  .rush { position: relative; max-width: 1060px; margin: 0 auto; padding: 18px 24px 32px; display: flex; flex-direction: column; gap: 14px; }
  /* The room grows greener as the combo climbs: furniture, never a key or a verdict colour. */
  .rush::before {
    content: ''; position: fixed; inset: -20%; z-index: -1; pointer-events: none;
    background: radial-gradient(40% 35% at 30% 80%, var(--chord-tone), transparent 70%);
    opacity: calc(var(--glow) * 0.2); transition: opacity 0.6s;
  }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  h1 { margin: 0 6px 0 0; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
  button { font: inherit; color: var(--ink); cursor: pointer; background: #15181b; border: 1px solid var(--border); border-radius: 12px; padding: 8px 14px; min-height: 40px; transition: transform 0.12s, border-color 0.15s; }
  button:hover:not(:disabled) { border-color: #3a4046; }
  button:active:not(:disabled) { transform: scale(0.96); }
  button:disabled { opacity: 0.5; cursor: default; }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .back { width: 44px; height: 44px; padding: 0; font-size: 20px; }
  .seg { display: flex; flex-wrap: wrap; gap: 6px; }
  .seg button { border-radius: 20px; font-size: 14px; min-height: 36px; padding: 6px 12px; }
  .seg button.on { border-color: var(--ink); background: #1d2125; }
  .go { background: var(--ink); color: #0a0b0c; border-color: var(--ink); font-weight: 700; padding: 10px 20px; }
  .link { background: none; border-color: transparent; color: var(--ink-muted); }
  .link:hover { color: var(--ink); }
  kbd { font: 11px Sora, sans-serif; border: 1px solid var(--border); border-radius: 5px; padding: 1px 5px; margin-left: 4px; opacity: 0.8; }
  .go kbd { border-color: #0a0b0c55; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .spacer { flex: 1; }
  .small { font-size: 13px; color: var(--ink-muted); }
  .muted { color: var(--ink-muted); margin: 0; }

  .stage { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 14px; }
  @media (max-width: 760px) { .stage { grid-template-columns: minmax(0, 1fr); } }
  .ask { position: relative; overflow: hidden; min-height: 250px; display: flex; flex-direction: column; gap: 10px; padding: 18px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .clock { position: relative; height: 6px; border-radius: 3px; background: #15181b; }
  .clock span { display: block; height: 100%; border-radius: 3px; background: var(--ink); transition: background 0.3s; }
  .clock.warn span { background: var(--avoid); animation: pulse 1s infinite; }
  .ghost { position: absolute; top: -3px; width: 3px; height: 12px; border-radius: 2px; background: var(--ink-muted); transition: left 0.25s; }
  .chord { align-items: baseline; gap: 18px; margin-top: 4px; flex: 1; }
  .symbol { display: inline-block; font-size: clamp(60px, 11vw, 104px); font-weight: 800; line-height: 1; letter-spacing: -0.03em; animation: arrive 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
  .next { font-size: 22px; color: var(--ink-muted); }
  .verdict { padding: 10px 14px; border-left: 4px solid var(--border); border-radius: 10px; background: #15181b; min-height: 52px; font-size: 15px; animation: slide 0.25s ease-out; }
  .verdict b { font-size: 19px; margin-right: 6px; }
  .verdict.ok { border-color: var(--chord-tone); }
  .verdict.bad { border-color: #f97316; animation: shake 0.3s; }
  .points { position: absolute; right: 20px; top: 44px; font-size: 22px; font-weight: 800; color: var(--chord-tone); pointer-events: none; animation: rise 0.9s forwards; }
  .flash { position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(70px, 14vw, 130px); font-weight: 800; color: var(--chord-tone); text-shadow: 0 0 40px var(--chord-tone); pointer-events: none; animation: flash 0.7s forwards; }
  .over { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 10px; flex: 1; animation: slide 0.35s; }
  .big { font-size: clamp(44px, 8vw, 70px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .new { margin: 0; color: var(--chord-tone); font-weight: 700; }

  .side { display: grid; gap: 10px; align-content: start; }
  .combo { display: flex; align-items: center; gap: 16px; padding: 16px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); transition: box-shadow 0.4s, border-color 0.4s; }
  .combo[data-m='2'] { border-color: #2e9e5b66; box-shadow: 0 0 22px #2e9e5b22; }
  .combo[data-m='3'] { border-color: #2e9e5baa; box-shadow: 0 0 34px #2e9e5b44; }
  .combo[data-m='4'] { border-color: var(--chord-tone); box-shadow: 0 0 50px #2e9e5b77; }
  .ring { width: 76px; height: 76px; flex: none; }
  .arc { transition: stroke-dasharray 0.3s; }
  .mult { font-size: 34px; font-weight: 800; font-variant-numeric: tabular-nums; animation: pop 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.4); }
  .score { margin-left: auto; display: flex; flex-direction: column; align-items: flex-end; }
  .score .value { font-size: clamp(34px, 5vw, 50px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }

  .keys { padding: 12px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .controls { margin-top: 10px; }
  .play { font-weight: 600; }
  .window { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
  .arrow { width: 44px; padding: 0; }
  .range { font-size: 13px; color: var(--ink-muted); }
  .toast { position: fixed; left: 50%; top: 24px; transform: translateX(-50%); z-index: 9; padding: 10px 18px; border-radius: 30px; background: var(--ink); color: #0a0b0c; font-weight: 700; pointer-events: none; animation: toast 2.2s forwards; }

  @keyframes arrive { from { opacity: 0; transform: translateX(40px) scale(0.9); } }
  @keyframes slide { from { opacity: 0; transform: translateX(-12px); } }
  @keyframes shake { 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
  @keyframes rise { from { transform: translateY(8px) scale(0.8); } 30% { transform: translateY(-6px) scale(1.1); } to { transform: translateY(-54px); opacity: 0; } }
  @keyframes flash { from { transform: scale(0.5); opacity: 0; } 30% { transform: scale(1.05); opacity: 1; } to { transform: scale(1.4); opacity: 0; } }
  @keyframes pop { 40% { transform: scale(1.3); } }
  @keyframes pulse { 50% { opacity: 0.5; } }
  @keyframes toast { 0% { opacity: 0; transform: translate(-50%, -14px); } 12%, 80% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; } }
  @media (max-width: 759px) { .rush { padding: 12px 14px 24px; } }
  @media (prefers-reduced-motion: reduce) {
    .symbol, .verdict, .points, .flash, .mult, .over, .clock.warn span { animation: none; }
    .flash { display: none; }
  }
</style>
