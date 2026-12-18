<script lang="ts">
  import type { LevelPlan, Unit } from '../game/level.svelte';
  import { SQUARES, thresholdFor } from '../bridge/game';
  import { copyText } from '../lib/clipboard';
  import Glossed from '../lib/Glossed.svelte';
  import Path from './Path.svelte';
  import { sayDecimal, sayLevel, sayUnit, t } from '../lib/locale.svelte';

  type Review = { quality: string; misses: number; hits: number };
  type Challenge = { number: number; states: string[] | null; share: string | null };

  // The Play door (docs/spec-ui.md): one obvious step, the day's two short things beside it, and
  // the whole path under them. Nothing here is shown before it means something.
  let { stars, minutes, goal, played, next, reviews, challenge, rushBest = null, earBest = 0, smoothBest = null, onplay, onreview, onchallenge, ontheory, onrush, onear, onsmooth }: {
    stars: Record<string, number>;
    minutes: number;
    goal: number;
    /** Whether anything has ever been played here: before that, minutes are not news. */
    played: boolean;
    next: { unit: Unit; level: LevelPlan; stars: number; played: boolean } | null;
    /** Due today. The tile is there only when this is not empty. */
    reviews: Review[];
    /** The day's challenge: its number, and the official grid once it has been played. */
    challenge: Challenge;
    onplay: (unit: Unit, level: LevelPlan) => void;
    onreview: () => void;
    onchallenge: () => void;
    ontheory: (unit: string) => void;
    /** The best Chord Rush score of any pool, or null before the first round. */
    rushBest?: number | null;
    /** The longest run of right answers in Ghicește. */
    earBest?: number;
    /** The smallest Smooth Operator total of any round, or null before the first. */
    smoothBest?: number | null;
    onrush: () => void;
    onear: () => void;
    onsmooth: () => void;
  } = $props();

  const pct = $derived(Math.min(100, Math.round((100 * minutes) / goal)));
  const clean = $derived(challenge.states?.filter(state => state === 'clean').length ?? 0);
  const at = $derived(next ? next.unit.levels.findIndex(level => level.id === next.level.id) + 1 : 0);
  // "Start here" until the level has been played at all: "continue" a thing never begun is a lie.
  const started = $derived(next ? next.played || played : false);

  let copied = $state(false);
  let showText = $state(false);

  async function copy() {
    if (!challenge.share) return;
    copied = await copyText(challenge.share);
    showText = !copied;
  }
</script>

{#snippet starRow(count: number)}
  <span class="stars" role="img" aria-label={t('common.starsOf3', { count })}>
    {#each [1, 2, 3] as position (position)}
      <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"
           fill={position <= count ? 'var(--ink)' : 'none'}
           stroke={position <= count ? 'none' : '#3a4046'} stroke-width="2">
        <path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.7l-5.9 3.1 1.2-6.6L2.5 9.6l6.6-.9z"></path>
      </svg>
    {/each}
  </span>
{/snippet}

<section class="home">
  <h1 class="hidden">{t('home.title')}</h1>

  {#if played}
    <div class="today">
      <span>{t('home.today', { minutes, goal })}</span>
      <span class="track"><span class="fill" style="width: {pct}%"></span></span>
    </div>
  {/if}

  <div class="columns">
    <div class="main">
      {#if next}
        <section class="hero">
          <p class="kicker">{started ? t('home.continue') : t('home.startHere')}</p>
          <h2><Glossed text={sayUnit(next.unit)} /></h2>
          <p class="line">
            <Glossed text={sayLevel(next.level)} /> · {t('home.levelOf', { at, total: next.unit.levels.length })}
          </p>
          {#if next.played}
            <p class="line">
              {@render starRow(next.stars)}
              {#if next.stars === 2}{t('home.thirdOnClock', { threshold: sayDecimal(thresholdFor(next.level)) })}{:else if next.stars === 0}{t('today.noStars')}{/if}
            </p>
          {/if}
          <button type="button" class="go" onclick={() => onplay(next.unit, next.level)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"></path></svg>
            {t('today.play')}
          </button>
        </section>
      {:else}
        <section class="hero">
          <h2>{t('today.allDone')}</h2>
          <p class="line">{t('today.allDoneLine')}</p>
        </section>
      {/if}

      <!-- The quick games, one compact row under the next step (Edi, 2026-12-08): seen without
           being looked for, and small enough that Play stays one obvious step. -->
      <section class="games" aria-labelledby="games-title">
        <h2 id="games-title" class="kicker">{t('home.games')}</h2>
        <div class="game-row">
          <button type="button" class="game" onclick={onrush}>
            <span class="gicon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"></path></svg></span>
            <span class="gwords"><b>Chord Rush</b><span>{rushBest ? t('home.beatGhost', { score: rushBest }) : t('home.rushLine')}</span></span>
          </button>
          <button type="button" class="game" onclick={onear}>
            <span class="gicon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8.5a6 6 0 1 1 12 0c0 3-2 4.2-3 5.4-1 1.1-1 2.6-2.4 3.9A3 3 0 0 1 7.5 16"></path><path d="M10 8.5a2 2 0 1 1 4 0"></path></svg></span>
            <span class="gwords"><b>{t('ear.title')}</b><span>{earBest ? t('home.best', { score: earBest }) : t('home.earLine')}</span></span>
          </button>
          <button type="button" class="game" onclick={onsmooth}>
            <span class="gicon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 16c3 0 3-6 6-6s3 4 6 4 3-6 6-6"></path><path d="M3 20h18"></path></svg></span>
            <span class="gwords"><b>Smooth Operator</b><span>{smoothBest !== null ? t('home.smoothBest', { score: smoothBest }) : t('home.smoothLine')}</span></span>
          </button>
        </div>
      </section>

      <div class="tiles" class:single={!reviews.length}>
        <section class="tile">
          <div class="title">
            <h2>{t('today.challenge')} <span class="number">#{challenge.number}</span></h2>
            {#if !challenge.states}<span class="badge">{t('home.new')}</span>{/if}
          </div>
          {#if challenge.states}
            <p class="squares" role="img" aria-label={t('today.cleanOf', { clean, total: challenge.states.length })}>
              {#each challenge.states as state, at (at)}<span class:unplayed={!(state in SQUARES) || state === 'unplayed'}>{SQUARES[state as keyof typeof SQUARES] ?? SQUARES.unplayed}</span>{/each}
            </p>
            <div class="row">
              <button type="button" onclick={copy}>{copied ? t('common.copied') : t('common.copyResult')}</button>
              <button type="button" onclick={onchallenge}>{t('today.playAgain')}</button>
            </div>
            {#if showText && challenge.share}
              <pre class="text">{challenge.share}</pre>
            {/if}
          {:else}
            <p class="small">{t('home.challengeLine')}</p>
            <button type="button" onclick={onchallenge}>{t('today.playChallenge')}</button>
          {/if}
        </section>

        {#if reviews.length}
          <section class="tile">
            <div class="title">
              <h2>{t('today.review')}</h2>
              <span class="due">{reviews.length}</span>
            </div>
            <!-- The queue counts kinds of chord, not chords: "2" sat beside a button saying 12. -->
            <p class="small">{t('home.reviewLine', { count: reviews.length, list: reviews.map(entry => entry.quality || t('training.major')).join(', ') })}</p>
            <button type="button" onclick={onreview}>{t('today.startReview')}</button>
          </section>
        {/if}
      </div>
    </div>

    <section class="side">
      <div class="title">
        <h2>{t('home.path')}</h2>
        <span class="small">{t('home.allOpen')}</span>
      </div>
      <Path stars={stars} current={next?.level.id ?? null} onplay={onplay} ontheory={ontheory} />
    </section>
  </div>
</section>

<style>
  .home { max-width: 1120px; margin: 0 auto; padding: 32px 40px 48px; }
  .hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .today { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; font-size: 13px; color: var(--ink-muted); }
  .track { flex: 1; max-width: 220px; height: 5px; border-radius: 999px; background: var(--border); overflow: hidden; }
  .fill { display: block; height: 100%; border-radius: 999px; background: var(--ink); }
  .columns { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 24px; align-items: start; }
  .main { display: flex; flex-direction: column; gap: 18px; min-width: 0; container-type: inline-size; }
  .hero {
    border: 1px solid var(--border); border-radius: 20px; padding: 26px 28px;
    background: linear-gradient(180deg, #16191c 0%, #101214 100%);
  }
  .kicker, .small, .line { color: var(--ink-muted); }
  .kicker { margin: 0 0 6px; font-size: 12px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; }
  .hero h2 { margin: 0 0 6px; font-size: 32px; font-weight: 600; letter-spacing: -0.03em; }
  .line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 0 6px; font-size: 14px; }
  .stars { display: inline-flex; gap: 2px; }
  .go {
    margin-top: 16px; min-height: 52px; padding: 0 30px; border-color: var(--ink);
    background: var(--ink); color: #14171a; font-size: 16px; font-weight: 600;
  }
  .games .kicker { margin: 0 0 8px; }
  .game-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .game { justify-content: flex-start; gap: 12px; min-height: 64px; padding: 10px 14px; border-radius: 14px; background: var(--surface); text-align: left; transition: transform 0.12s, border-color 0.15s; }
  .game:active { transform: scale(0.97); }
  .gicon { flex: none; width: 38px; height: 38px; border-radius: 10px; background: #1b1f22; display: grid; place-items: center; }
  .gwords { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .gwords b { font-size: 15px; font-weight: 600; }
  .gwords span { font-size: 12px; color: var(--ink-muted); }
  /* On a phone the three stay on one row: the icon goes above the name, so the row stays one row. */
  @container (max-width: 520px) {
    .game { flex-direction: column; align-items: flex-start; gap: 8px; padding: 10px; }
    .gwords b { font-size: 13px; line-height: 1.2; }
    .gwords span { font-size: 11px; }
  }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .tiles.single { grid-template-columns: minmax(0, 1fr); }
  .tile { border: 1px solid var(--border); border-radius: 16px; background: var(--surface); padding: 18px; container-type: inline-size; }
  .title { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 10px; }
  .tile h2, .side h2 { margin: 0 0 6px; font-size: 16px; font-weight: 600; }
  .side h2 { font-size: 18px; }
  .number { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 400; color: var(--ink-muted); }
  .badge {
    padding: 2px 8px; border-radius: 8px; background: var(--accent); color: #0a0b0c;
    font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
  }
  .due { font-size: 14px; font-weight: 600; color: var(--avoid); }
  .small { margin: 0 0 14px; font-size: 13px; line-height: 1.45; }
  /* The ten squares stay on one row: a square is about 1.37 em wide plus its 2 px of spacing, so
     the size follows the tile's width (review of 2026-10-30, #6). */
  .squares { margin: 4px 0 12px; font-size: min(22px, calc(7cqi - 2px)); line-height: 1.15; letter-spacing: 2px; white-space: nowrap; }
  /* A chord skipped is grey on screen, not white: a beginner skips the jazz shapes every day, and
     a row of white reads as a page left blank. The pasted grid keeps ⬜, since no emoji is grey. */
  .squares .unplayed { opacity: 0.35; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; }
  .text {
    margin: 12px 0 0; padding: 12px; border: 1px solid var(--border); border-radius: 10px;
    background: #16191c; white-space: pre-wrap; font-family: ui-monospace, monospace; font-size: 13px; user-select: all;
  }
  .side { border: 1px solid var(--border); border-radius: 20px; background: var(--surface); padding: 20px 12px 10px; min-width: 0; }
  .side .title { padding: 0 10px 6px; }
  button {
    display: inline-flex; align-items: center; justify-content: center; gap: 9px;
    min-height: 44px; padding: 0 18px; border: 1px solid var(--border); border-radius: 12px;
    background: #16191c; color: var(--ink); font: inherit; font-size: 14px; cursor: pointer;
  }
  button:hover { border-color: var(--ink-muted); }
  button.go:hover { border-color: var(--ink); filter: brightness(0.95); }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  /* Two columns only where the path gets room to read: at 1024 px, with the doors' column beside
     it, the Romanian names broke over three lines (review of 2026-10-30, #34). */
  @media (max-width: 1099px) {
    .columns { grid-template-columns: minmax(0, 1fr); }
  }
  /* The challenge and the review side by side only while each has room for its button. */
  @container (max-width: 579px) {
    .tiles { grid-template-columns: minmax(0, 1fr); }
  }
  @media (max-width: 759px) {
    .home { padding: 16px 16px 28px; }
    .hero { padding: 20px; }
    .hero h2 { font-size: 26px; }
    .go { width: 100%; }
    .tile { padding: 14px; }
    .side { border: none; background: none; padding: 6px 0 0; }
    .side .title { padding: 0 0 6px; }
  }
</style>
