<script lang="ts">
  import { onDestroy } from 'svelte';
  import Keyboard from '../lib/Keyboard.svelte';
  import type { Instrument } from '../lib/instrument.svelte';
  import { verdictSound } from '../lib/verdictSound.svelte';
  import { EAR_MODES, earLevels, earQuestion, spellVoicing, storageKey } from '../bridge/game';
  import { judgeAsk, roleClasses, parseChord } from '../bridge/theory';
  import { t } from '../lib/locale.svelte';

  // Ghicește (docs/spec-game.md): the app plays a chord, a voicing or four chords, and the player
  // names it. No keyboard needed, so it is the one game that works on a phone in a bus. The
  // answer is shown on the keys afterwards, in the analyzer's colours.
  let { instrument, onexit, onround }: {
    instrument: Instrument;
    onexit: () => void;
    /** Each answer, so the minutes count for today. */
    onround?: (seconds: number) => void;
  } = $props();

  type Mode = 'chord' | 'voicing' | 'progression';
  const MODES = Object.keys(EAR_MODES) as Mode[];
  const KEY = storageKey('ear');

  type Saved = { mode: Mode; level: string; best: number; right: number };
  function load(): Saved {
    const fallback: Saved = { mode: 'chord', level: 'triads', best: 0, right: 0 };
    try { return { ...fallback, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return fallback; }
  }
  const saved = load();
  const firstMode: Mode = MODES.includes(saved.mode) ? saved.mode : 'chord';
  const firstLevel = earLevels(firstMode).includes(saved.level) ? saved.level : earLevels(firstMode)[0];
  let mode = $state<Mode>(firstMode);
  let level = $state<string>(firstLevel);
  let best = $state(saved.best);
  let total = $state(saved.right);
  let run = $state(0);
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ mode, level, best, right: total })); } catch { /* this visit only */ }
  }

  type Question = ReturnType<typeof earQuestion>;
  let question = $state<Question>(earQuestion(firstMode, firstLevel));
  let picked = $state<string | null>(null);
  let ringing = $state(false);
  let step = $state(-1);
  let toast = $state<string | null>(null);
  let asked = performance.now();
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, then: () => void) => timers.push(setTimeout(then, ms));
  function stopTimers() { timers.splice(0).forEach(clearTimeout); }
  onDestroy(() => { stopTimers(); instrument.hush(); });

  const GAP = 1100;
  function listen(broken = false) {
    stopTimers();
    ringing = true;
    const chords = question.notes;
    const hold = chords.length > 1 ? GAP - 60 : 1600;
    chords.forEach((notes, at) => {
      later(at * GAP, () => {
        step = chords.length > 1 ? at : -1;
        instrument.audition(notes, hold, broken ? 170 : 0);
      });
    });
    later((chords.length - 1) * GAP + hold + (broken ? 170 * 5 : 0), () => { ringing = false; step = -1; });
  }

  function ask(play = true) {
    question = earQuestion(mode, level);
    picked = null;
    asked = performance.now();
    if (play) listen();
  }
  function setMode(next: Mode) {
    mode = next;
    level = earLevels(next)[0];
    save();
    ask();
  }
  function setLevel(next: string) {
    level = next;
    save();
    ask();
  }

  function answer(option: string) {
    if (picked !== null) return;
    picked = option;
    const ok = option === question.answer;
    onround?.((performance.now() - asked) / 1000);
    if (ok) {
      run += 1;
      total += 1;
      verdictSound.right(parseChord(question.chords.at(-1)!).rootPc);
      if (run > best) {
        if (run >= 5) { toast = t('ear.record', { count: run }); later(1800, () => (toast = null)); }
        best = run;
      }
    } else {
      run = 0;
      verdictSound.wrong();
    }
    save();
  }

  /** The last chord, coloured by what each note is in it. */
  const shown = $derived.by((): Record<number, string> => {
    if (picked === null) return {};
    const notes = question.notes.at(-1)!;
    try { return roleClasses(judgeAsk(notes, question.chords.at(-1)!)) as Record<number, string>; } catch { return {}; }
  });
  // Every question sits between C2 and C6 (test/ear.test.js builds them there), so one range does.
  const range = { from: 36, to: 84 };

  const QUALITY: Record<string, string> = { m7b5: 'ø7', dim7: '°7', '7#11': '7♯11', 'maj7#11': 'maj7♯11' };
  function optionName(option: string): string {
    if (mode === 'chord') {
      if (option === '') return t('ear.major');
      if (option === 'm') return t('ear.minor');
      return QUALITY[option] ?? option;
    }
    if (mode === 'voicing') return t(`ear.shape.${option}`);
    return option;
  }
  const prompt = $derived(mode === 'chord' ? t('ear.askChord') : mode === 'voicing'
    ? t('ear.askVoicing', { chord: question.chords[0] }) : t('ear.askProgression'));

  function onKeyDown(event: KeyboardEvent) {
    if (event.repeat || (event.target as HTMLElement)?.closest?.('input, select, textarea')) return;
    if (event.code === 'Space') { event.preventDefault(); listen(); return; }
    if (event.code === 'Enter' && picked !== null) { event.preventDefault(); ask(); return; }
    if (event.code === 'Escape') { onexit(); return; }
    const digit = /^Digit([1-9])$/.exec(event.code);
    if (digit && picked === null) {
      const option = question.options[Number(digit[1]) - 1];
      if (option !== undefined) answer(option);
    }
  }

  // The first question plays as soon as the screen opens: the click that opened it is the
  // gesture the browser needs before it makes a sound.
  listen();
</script>

<svelte:window onkeydown={onKeyDown} />

<section class="ear">
  <div class="bar">
    <button type="button" class="back" onclick={onexit} aria-label={t('common.backPlain')}>←</button>
    <h1>{t('ear.title')}</h1>
    <div class="seg" role="group" aria-label={t('ear.modeLabel')}>
      {#each MODES as id (id)}
        <button type="button" class:on={mode === id} aria-pressed={mode === id} onclick={() => setMode(id)}>{t(`ear.mode.${id}`)}</button>
      {/each}
    </div>
    <div class="seg" role="group" aria-label={t('ear.levelLabel')}>
      {#each earLevels(mode) as id (id)}
        <button type="button" class:on={level === id} aria-pressed={level === id} onclick={() => setLevel(id)}>{t(`ear.level.${id}`)}</button>
      {/each}
    </div>
  </div>

  <div class="card">
    <div class="listen">
      <button type="button" class="pill" class:ring={ringing} onclick={() => listen()}>
        <span class="eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
        {t('ear.listen')}
      </button>
      <div class="words">
        <p class="prompt">{prompt}</p>
        {#if question.notes.length > 1}
          <div class="dots" aria-hidden="true">{#each question.notes as _, at (at)}<i class:on={step === at}></i>{/each}</div>
        {/if}
        <p class="line"><b>{run}</b> {t('ear.inRow')} · {t('ear.best')} <b>{best}</b></p>
      </div>
      <button type="button" class="link" onclick={() => listen(true)}>{t('ear.broken')}</button>
    </div>

    {#key question}
      <div class="options">
        {#each question.options as option, at (option)}
          <button type="button" style="animation-delay: {at * 40}ms"
                  class:right={picked !== null && option === question.answer}
                  class:wrong={picked === option && option !== question.answer}
                  disabled={picked !== null && option !== question.answer && option !== picked}
                  onclick={() => answer(option)}>
            {optionName(option)}<kbd>{at + 1}</kbd>
          </button>
        {/each}
      </div>
    {/key}

    {#if picked !== null}
      <div class="reveal">
        <p>
          {#if picked === question.answer}<b class="yes">{t('ear.yes')}</b>{:else}<b class="no">{t('ear.no')}</b>{/if}
          {t('ear.itWas')} <b>{question.chords.join(' → ')}</b>{#if mode === 'voicing'}, {optionName(question.answer)}{/if}{#if mode === 'progression'} ({question.answer}){/if}
        </p>
        <p class="small">{question.notes.map((notes, at) => spellVoicing(notes, question.chords[at])).join('  |  ')}</p>
        <button type="button" class="go" onclick={() => ask()}>{t('ear.next')} <kbd>Enter</kbd></button>
      </div>
    {/if}
    {#if toast}<span class="toast">{toast}</span>{/if}
  </div>

  {#if picked !== null}
    <div class="keys"><Keyboard classes={shown} from={range.from} to={range.to} burst={picked === question.answer ? total : 0} /></div>
  {/if}
  <p class="small hint">{t('ear.hint')}</p>
</section>

<style>
  .ear { max-width: 1000px; margin: 0 auto; padding: 18px 24px 32px; display: flex; flex-direction: column; gap: 14px; }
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
  .card { position: relative; display: flex; flex-direction: column; gap: 16px; padding: 20px; border: 1px solid var(--border); border-radius: 18px; background: var(--surface); }
  .listen { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; }
  .words { flex: 1; min-width: 180px; }
  .prompt { margin: 0; font-size: 24px; font-weight: 700; }
  .line { margin: 6px 0 0; font-size: 14px; color: var(--ink-muted); }
  .line b { color: var(--ink); font-variant-numeric: tabular-nums; }
  .pill { display: inline-flex; align-items: center; gap: 12px; padding: 12px 22px 12px 18px; min-height: 52px; border: 0; border-radius: 40px; background: var(--ink); color: #0a0b0c; font-weight: 700; flex: none; }
  .pill:hover:not(:disabled) { border: 0; filter: brightness(0.95); }
  .eq { display: flex; gap: 3px; align-items: flex-end; height: 18px; }
  .eq span { width: 4px; height: 6px; border-radius: 2px; background: #0a0b0c; }
  .pill.ring .eq span { animation: eq 0.5s ease-in-out infinite alternate; }
  .pill.ring .eq span:nth-child(2) { animation-delay: 0.15s; }
  .pill.ring .eq span:nth-child(3) { animation-delay: 0.3s; }
  .pill.ring .eq span:nth-child(4) { animation-delay: 0.08s; }
  @keyframes eq { to { height: 18px; } }
  .dots { display: flex; gap: 6px; margin-top: 8px; }
  .dots i { width: 10px; height: 10px; border-radius: 50%; background: #1d2125; transition: background 0.2s, transform 0.2s; }
  .dots i.on { background: var(--ink); transform: scale(1.3); }
  .link { background: none; border-color: transparent; color: var(--ink-muted); }
  .link:hover:not(:disabled) { color: var(--ink); }
  .options { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }
  .options button { min-height: 56px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; animation: card-in 0.35s backwards; }
  .options button.right { background: var(--chord-tone); border-color: var(--chord-tone); color: #04140d; opacity: 1; animation: ok-pop 0.45s; }
  .options button.wrong { border-color: var(--avoid); color: var(--avoid); opacity: 1; animation: shake 0.3s; }
  kbd { font: 11px Sora, sans-serif; border: 1px solid var(--border); border-radius: 5px; padding: 1px 5px; opacity: 0.6; }
  .go kbd, .right kbd { border-color: #0a0b0c55; }
  .reveal { animation: view-in 0.3s; }
  .reveal p { margin: 0 0 6px; font-size: 15px; }
  .yes { color: var(--chord-tone); }
  .no { color: var(--avoid); }
  .small { font-size: 13px; color: var(--ink-muted); }
  .go { margin-top: 8px; background: var(--ink); color: #0a0b0c; border-color: var(--ink); font-weight: 700; padding: 10px 20px; }
  .keys { animation: view-in 0.3s; }
  .hint { margin: 0; }
  .toast { position: absolute; top: 14px; right: 18px; padding: 6px 12px; border-radius: 20px; background: var(--chord-tone); color: #04140d; font-weight: 700; font-size: 14px; animation: view-in 0.3s; }
  @keyframes card-in { from { opacity: 0; transform: translateY(8px); } }
  @keyframes ok-pop { 40% { transform: scale(1.06); } }
  @keyframes shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @keyframes view-in { from { opacity: 0; transform: translateY(6px); } }
  @media (max-width: 759px) {
    .ear { padding: 14px 14px 28px; }
    .prompt { font-size: 20px; }
    kbd { display: none; }
    .hint { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .options button, .reveal, .keys, .toast, .pill.ring .eq span { animation: none; }
  }
</style>
