<script lang="ts">
  import { masteryBoard, exportProgress, importProgress, resetProgress, dayStamp } from '../bridge/game';
  import { t } from '../lib/locale.svelte';

  // The Progress page (docs/spec-game.md, "Progres"), opened from the streak: the streak with its
  // freezes, the last two weeks, the twelve-key board and the backup.
  let { progress, kept, today }: {
    progress: { days?: Record<string, number>; mastery?: Record<string, { tries: number; clean: number }> };
    kept: { count: number; frozen: string[]; freezes: number };
    today: string;
  } = $props();

  const GROUPS = {
    triads: ['', 'm', 'sus4'],
    sevenths: ['maj7', 'm7', '7', 'm7b5'],
    more: ['dim7', 'm6', '6', '6/9', 'mMaj7', '7sus4'],
  } as const;
  type Group = keyof typeof GROUPS;
  let group = $state<Group>('sevenths');
  const board = $derived(masteryBoard(progress, [...GROUPS[group]]));
  let picked = $state<{ symbol: string; tries: number; clean: number } | null>(null);

  const QUALITY: Record<string, string> = { '': 'maj', m7b5: 'ø7', dim7: '°7' };
  const sayQuality = (quality: string) => QUALITY[quality] ?? quality;

  // The last fourteen days, oldest first: played, bridged by a freeze, missed, or today still open.
  const weeks = $derived.by(() => {
    const [year, month, day] = today.split('-').map(Number);
    return Array.from({ length: 14 }, (_, i) => {
      const date = dayStamp(new Date(year, month - 1, day - 13 + i));
      const state = progress.days?.[date] ? 'played' : kept.frozen.includes(date) ? 'frozen' : date === today ? 'open' : 'missed';
      return { date, state, label: date.slice(8) };
    });
  });

  function save() {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `sidekeys-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  let bad = $state(false);
  async function load(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    const result = importProgress(await file.text());
    bad = !result.ok;
    // Every screen read its state at start, so the cleanest way to show the file is to start again.
    if (result.ok) location.reload();
  }

  // A reset asks twice in the page itself: a browser dialog would stop the keyboard's events.
  let sure = $state(false);
  function reset() {
    if (!sure) { sure = true; setTimeout(() => (sure = false), 4000); return; }
    resetProgress();
    location.reload();
  }
</script>

<section class="progress">
  <header>
    <h1>{t('progress.title')}</h1>
    <p class="muted">{t('progress.sub')}</p>
  </header>

  <section class="card streak">
    <div class="count">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--avoid)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.2 3 2.5 3-1-3 0-5.5 0-8z"></path></svg>
      <span class="big">{kept.count}</span>
      <span class="muted">{t('progress.streak', { count: kept.count })}</span>
    </div>
    <p class="freeze">
      <span class="ice" aria-hidden="true">❄</span>{t('progress.freezes', { count: kept.freezes })}
      {#if kept.frozen.length}<span class="muted"> · {t('progress.saved', { count: kept.frozen.length })}</span>{/if}
    </p>
    <p class="muted small">{t('progress.freezeRule')}</p>
    <h2 class="kicker">{t('progress.weeks')}</h2>
    <div class="days">
      {#each weeks as entry, i (entry.date)}
        <span class="day {entry.state}" style="animation-delay: {i * 25}ms" title={entry.date}>
          {#if entry.state === 'frozen'}❄{/if}
        </span>
      {/each}
    </div>
  </section>

  <section class="card">
    <div class="title">
      <h2>{t('progress.board')}</h2>
      <div class="seg" role="group">
        {#each Object.keys(GROUPS) as id (id)}
          <button type="button" class:on={group === id} aria-pressed={group === id} onclick={() => { group = id as Group; picked = null; }}>{t(`progress.group.${id}`)}</button>
        {/each}
      </div>
    </div>
    <p class="muted small">{t('progress.boardLine')}</p>
    <div class="board" role="table">
      <span></span>
      {#each board[0].cells as cell (cell.key)}<span class="head">{cell.key}</span>{/each}
      {#each board as row (row.quality)}
        <span class="quality">{sayQuality(row.quality)}</span>
        {#each row.cells as cell, i (cell.key)}
          <button type="button" class="cell l{cell.level}" style="animation-delay: {i * 18}ms"
                  aria-label={cell.tries ? t('progress.cell', cell) : t('progress.cellNone', cell)}
                  onclick={() => (picked = cell)}></button>
        {/each}
      {/each}
    </div>
    <p class="detail small">
      {#if picked}{picked.tries ? t('progress.cell', picked) : t('progress.cellNone', picked)}{:else}&nbsp;{/if}
    </p>
    <div class="legend small">
      {#each [0, 1, 2, 3] as level (level)}<span><i class="cell l{level}"></i>{t(`progress.legend${level}`)}</span>{/each}
    </div>
  </section>

  <section class="card">
    <h2>{t('progress.backup')}</h2>
    <p class="muted small">{t('progress.backupLine')}</p>
    <div class="row">
      <button type="button" onclick={save}>{t('progress.export')}</button>
      <label class="file">
        {t('progress.import')}
        <input type="file" accept="application/json,.json" onchange={load} />
      </label>
      <button type="button" class="danger" class:sure onclick={reset}>{sure ? t('progress.resetSure') : t('progress.reset')}</button>
    </div>
    {#if bad}<p class="bad small" role="alert">{t('progress.importBad')}</p>{/if}
  </section>
</section>

<style>
  .progress { max-width: 1000px; margin: 0 auto; padding: 32px 40px 48px; display: flex; flex-direction: column; gap: 18px; }
  h1 { margin: 0 0 6px; font-size: 28px; font-weight: 600; letter-spacing: -0.03em; }
  h2 { margin: 0 0 6px; font-size: 18px; font-weight: 600; }
  .muted { margin: 0; color: var(--ink-muted); }
  .small { font-size: 13px; line-height: 1.45; }
  .kicker { margin: 16px 0 8px; font-size: 12px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-muted); }
  .card { border: 1px solid var(--border); border-radius: 18px; background: var(--surface); padding: 20px; animation: view-in 0.3s backwards; }
  .card:nth-child(3) { animation-delay: 60ms; }
  .card:nth-child(4) { animation-delay: 120ms; }
  .count { display: flex; align-items: center; gap: 10px; }
  .big { font-size: 48px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .freeze { margin: 12px 0 6px; font-size: 15px; font-weight: 600; }
  .ice { margin-right: 6px; color: #7cc7ff; }
  .days { display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); gap: 5px; max-width: 520px; }
  .day { aspect-ratio: 1; border-radius: 6px; background: #15181b; display: grid; place-items: center; font-size: 12px; color: #7cc7ff; animation: pop-in 0.3s backwards; }
  .day.played { background: var(--chord-tone); }
  .day.frozen { background: #1d3446; }
  .day.open { outline: 1px dashed var(--border); background: none; }
  .title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
  button, .file { font: inherit; color: var(--ink); cursor: pointer; background: #15181b; border: 1px solid var(--border); border-radius: 12px; padding: 8px 14px; min-height: 40px; display: inline-flex; align-items: center; font-size: 14px; }
  button:hover, .file:hover { border-color: #3a4046; }
  button:focus-visible, .file:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
  .file input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .seg { display: flex; flex-wrap: wrap; gap: 6px; }
  .seg button { border-radius: 20px; min-height: 34px; padding: 4px 12px; }
  .seg button.on { border-color: var(--ink); background: #1d2125; }
  .board { margin-top: 12px; display: grid; grid-template-columns: 48px repeat(12, minmax(0, 1fr)); gap: 4px; max-width: 600px; font-size: 12px; }
  .head { text-align: center; color: var(--ink-muted); align-self: end; }
  .quality { align-self: center; color: var(--ink-muted); }
  .cell { aspect-ratio: 1; min-height: 0; padding: 0; border: none; border-radius: 6px; background: #15181b; animation: pop-in 0.3s backwards; }
  .cell.l1 { background: #2e9e5b33; }
  .cell.l2 { background: #2e9e5b88; }
  .cell.l3 { background: var(--chord-tone); }
  button.cell:hover { outline: 1px solid var(--ink-muted); }
  .detail { margin: 10px 0 4px; min-height: 18px; }
  .legend { display: flex; flex-wrap: wrap; gap: 14px; color: var(--ink-muted); }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }
  .legend i { display: inline-block; width: 14px; height: 14px; animation: none; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
  .danger { color: var(--ink-muted); }
  .danger.sure { border-color: var(--avoid); color: var(--avoid); }
  .bad { margin: 10px 0 0; color: var(--avoid); }
  @keyframes view-in { from { opacity: 0; transform: translateY(8px); } }
  @keyframes pop-in { from { opacity: 0; transform: scale(0.6); } }
  @media (max-width: 759px) {
    .progress { padding: 16px 16px 28px; }
    .card { padding: 16px; }
    .board { grid-template-columns: 38px repeat(12, minmax(0, 1fr)); gap: 3px; font-size: 10px; }
  }
  @media (prefers-reduced-motion: reduce) { .card, .day, .cell { animation: none; } }
</style>
