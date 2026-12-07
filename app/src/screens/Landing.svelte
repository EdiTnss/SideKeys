<script lang="ts">
  import Keyboard from '../lib/Keyboard.svelte';
  import { parseChord, analyzeVoicing, isClean, roleClasses } from '../bridge/theory';
  import { locale, setLocale, sayMessage, sayVoicing, t } from '../lib/locale.svelte';

  // The landing page (docs/spec-ui.md): what SideKeys does and for whom, shown once, before the
  // three steps of the first visit. One button leads on; nothing else here needs a choice.
  let { onstart }: { onstart: () => void } = $props();

  // The demo is not a picture: each voicing goes through the analyzer, so the colours and the
  // words are exactly what the game would say. A ii–V–I in rootless voicings, then the same
  // Cmaj7 with an avoid note, so the page shows a mistake being caught, not only praise.
  const VOICINGS: { symbol: string; notes: number[] }[] = [
    { symbol: 'Dm7', notes: [53, 57, 60, 64] },
    { symbol: 'G7', notes: [53, 57, 59, 64] },
    { symbol: 'Cmaj7', notes: [52, 55, 59, 62] },
    { symbol: 'Cmaj7', notes: [48, 52, 53, 59] },
  ];
  const FRAMES = VOICINGS.map(({ symbol, notes }) => {
    const analysis = analyzeVoicing(notes, parseChord(symbol));
    const clean = isClean(analysis, { texture: null });
    // The first message that is a fault, for the frame that has one.
    const fault = analysis.messages.find((message: { level: string }) => message.level !== 'info');
    return { symbol, analysis, clean, fault, classes: roleClasses(analysis) as Record<number, string> };
  });

  let at = $state(0);
  const frame = $derived(FRAMES[at]);
  const following = $derived(FRAMES[(at + 1) % FRAMES.length].symbol);

  $effect(() => {
    const timer = setInterval(() => { at = (at + 1) % FRAMES.length; }, 2600);
    return () => clearInterval(timer);
  });

  const FEATURES = [
    { title: 'landing.f1', line: 'landing.f1Line', icon: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z' },
    { title: 'landing.f2', line: 'landing.f2Line', icon: 'M4 7h16M4 12h10M4 17h6' },
    { title: 'landing.f3', line: 'landing.f3Line', icon: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.8 6.7 19.4l1.2-6L3.4 9.3l6-.7z' },
    { title: 'landing.f4', line: 'landing.f4Line', icon: 'M3 17c3-6 6-6 9 0s6 6 9 0' },
    { title: 'landing.f5', line: 'landing.f5Line', icon: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4' },
    { title: 'landing.f6', line: 'landing.f6Line', icon: 'M5 4h10a4 4 0 014 4v12H9a4 4 0 01-4-4zM9 9h6M9 13h6' },
  ];
</script>

<div class="landing">
  <header class="bar">
    <span class="logo">
      <svg width="24" height="24" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="14" y="16" width="7" height="32" rx="2" fill="currentColor"></rect>
        <rect x="24" y="16" width="7" height="32" rx="2" fill="currentColor"></rect>
        <rect x="34" y="16" width="7" height="32" rx="2" fill="currentColor"></rect>
        <rect x="45" y="22" width="7" height="32" rx="2" fill="var(--accent)"></rect>
      </svg>
      <span>Side<span class="accent">Keys</span></span>
    </span>
    <span class="right">
      <span class="language">
        <button type="button" lang="en" aria-label="English" aria-pressed={locale() === 'en'} onclick={() => setLocale('en')}>EN</button>
        <button type="button" lang="ro" aria-label="Română" aria-pressed={locale() === 'ro'} onclick={() => setLocale('ro')}>RO</button>
      </span>
      <button type="button" class="small-start" onclick={onstart}>{t('landing.start')}</button>
    </span>
  </header>

  <section class="hero">
    <div class="pitch">
      <p class="eyebrow">{t('landing.eyebrow')}</p>
      <h1>{t('landing.title')}</h1>
      <p class="lead">{t('landing.lead')}</p>
      <div class="actions">
        <button type="button" class="start" onclick={onstart}>
          {t('landing.start')}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
        </button>
        <a class="how" href="#how">{t('landing.how')}</a>
      </div>
      <p class="note">{t('landing.startNote')}</p>
    </div>

    <figure class="demo" aria-label={t('landing.demoNote')}>
      <div class="demo-head">
        <div>
          <span class="label">{t('landing.asked')}</span>
          {#key at}<span class="chord">{frame.symbol}</span>{/key}
        </div>
        <div class="upcoming">
          <span class="label">{t('landing.next')}</span>
          <span class="chord small">{following}</span>
        </div>
      </div>
      <Keyboard classes={frame.classes} from={48} to={72} />
      {#key at}
        {#if frame.clean}
          <p class="verdict good">
            <span class="badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0a0b0c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg></span>
            Clean{' — '}{sayVoicing(frame.analysis.voicing)}
          </p>
        {:else}
          <p class="verdict warn">
            <span class="badge">!</span>
            {frame.fault ? sayMessage(frame.fault) : sayVoicing(frame.analysis.voicing)}
          </p>
        {/if}
      {/key}
      <figcaption>{t('landing.demoNote')}</figcaption>
    </figure>
  </section>

  <section class="block">
    <h2>{t('landing.whyTitle')}</h2>
    <p class="section-lead">{t('landing.whyLead')}</p>
    <div class="features">
      {#each FEATURES as feature (feature.title)}
        <article class="feature">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={feature.icon}></path></svg>
          <h3>{t(feature.title)}</h3>
          <p>{t(feature.line)}</p>
        </article>
      {/each}
    </div>
  </section>

  <section class="block who">
    <h2>{t('landing.whoTitle')}</h2>
    <ul class="chips">
      {#each ['landing.who1', 'landing.who2', 'landing.who3', 'landing.who4'] as who (who)}
        <li>{t(who)}</li>
      {/each}
    </ul>
    <p class="section-lead">{t('landing.whoLine')}</p>
  </section>

  <section class="block" id="how">
    <h2>{t('landing.stepsTitle')}</h2>
    <ol class="steps">
      {#each ['landing.step1', 'landing.step2', 'landing.step3'] as step, index (step)}
        <li><span class="num">{index + 1}</span><span>{t(step)}</span></li>
      {/each}
    </ol>
    <ul class="trust">
      {#each ['landing.trust1', 'landing.trust2', 'landing.trust3'] as line (line)}
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>
          {t(line)}
        </li>
      {/each}
    </ul>
  </section>

  <section class="final">
    <h2>{t('landing.finalTitle')}</h2>
    <button type="button" class="start" onclick={onstart}>
      {t('landing.start')}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
    </button>
    <p class="note">{t('landing.startNote')}</p>
  </section>
</div>

<style>
  .landing { max-width: 1080px; margin: 0 auto; padding: 14px 20px 56px; }
  .bar { display: flex; align-items: center; justify-content: space-between; min-height: 48px; margin-bottom: 36px; }
  .logo { display: flex; align-items: center; gap: 9px; font-weight: 600; font-size: 17px; letter-spacing: -0.03em; }
  .accent { color: var(--accent); }
  .right { display: inline-flex; align-items: center; gap: 10px; }
  .language { display: inline-flex; border: 1px solid #3d4247; border-radius: 10px; overflow: hidden; }
  .language button {
    padding: 6px 12px; border: none; background: none; color: var(--ink-muted);
    font: inherit; font-size: 13px; cursor: pointer;
  }
  .language button[aria-pressed='true'] { background: var(--ink); color: #0a0b0c; font-weight: 600; }
  button { font: inherit; cursor: pointer; }
  button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .small-start {
    padding: 7px 14px; border-radius: 10px; border: 1px solid var(--border);
    background: var(--surface); color: var(--ink); font-size: 14px; font-weight: 600;
  }
  .small-start:hover { border-color: var(--ink-muted); }

  .hero { display: grid; gap: 32px; align-items: center; }
  .eyebrow { margin: 0 0 12px; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent); }
  h1 { margin: 0 0 16px; font-size: clamp(32px, 6vw, 52px); line-height: 1.06; font-weight: 600; letter-spacing: -0.035em; }
  .lead { margin: 0 0 26px; font-size: 17px; line-height: 1.55; color: var(--ink-muted); max-width: 34em; }
  .actions { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
  .start {
    display: inline-flex; align-items: center; gap: 10px; padding: 15px 26px;
    border: none; border-radius: 14px; background: var(--ink); color: #0a0b0c;
    font-size: 17px; font-weight: 600; transition: transform 120ms ease-out;
  }
  .start:hover { transform: translateY(-1px); }
  .how { color: var(--ink); font-size: 15px; text-underline-offset: 4px; }
  .note { margin: 14px 0 0; font-size: 13px; color: var(--ink-muted); }

  .demo {
    margin: 0; border: 1px solid var(--border); border-radius: 20px; background: var(--surface);
    padding: 20px; box-shadow: 0 30px 80px -40px rgba(224, 72, 158, 0.35);
  }
  .demo-head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 14px; }
  .label { display: block; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-muted); margin-bottom: 4px; }
  .chord { display: inline-block; font-size: 46px; line-height: 1; font-weight: 600; letter-spacing: -0.04em; animation: rise 260ms ease-out; }
  .chord.small { font-size: 22px; color: var(--ink-muted); animation: none; }
  .upcoming { text-align: right; }
  .verdict { display: flex; align-items: center; gap: 9px; margin: 16px 0 0; min-height: 26px; font-size: 16px; font-weight: 600; animation: rise 260ms ease-out; }
  .verdict.good { color: var(--chord-tone); }
  .verdict.warn { color: var(--avoid); }
  .badge { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; flex: none; font-weight: 700; color: #0a0b0c; }
  .good .badge { background: var(--chord-tone); }
  .warn .badge { background: var(--avoid); }
  figcaption { margin-top: 14px; font-size: 13px; line-height: 1.45; color: var(--ink-muted); }
  @keyframes rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) {
    .chord, .verdict { animation: none; }
    .start { transition: none; }
  }

  .block { margin-top: 76px; }
  h2 { margin: 0 0 10px; font-size: clamp(24px, 3.6vw, 32px); line-height: 1.15; font-weight: 600; letter-spacing: -0.03em; }
  .section-lead { margin: 0 0 24px; font-size: 16px; line-height: 1.55; color: var(--ink-muted); max-width: 40em; }
  .features { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
  .feature { border: 1px solid var(--border); border-radius: 16px; background: var(--surface); padding: 20px; }
  .feature svg { color: var(--accent); }
  .feature h3 { margin: 12px 0 6px; font-size: 17px; font-weight: 600; }
  .feature p { margin: 0; font-size: 14.5px; line-height: 1.5; color: var(--ink-muted); }

  .chips { list-style: none; display: flex; flex-wrap: wrap; gap: 10px; padding: 0; margin: 18px 0 18px; }
  .chips li { padding: 9px 16px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); font-size: 15px; }

  .steps { list-style: none; padding: 0; margin: 20px 0 0; display: grid; gap: 12px; }
  .steps li { display: flex; align-items: center; gap: 14px; font-size: 16px; line-height: 1.45; }
  .num {
    width: 34px; height: 34px; flex: none; border-radius: 50%; display: grid; place-items: center;
    border: 1px solid var(--border); background: var(--surface); font-weight: 600;
  }
  .trust { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 10px; }
  .trust li { display: flex; align-items: flex-start; gap: 10px; font-size: 14.5px; line-height: 1.45; color: var(--ink-muted); }
  .trust svg { color: var(--chord-tone); flex: none; margin-top: 2px; }

  .final {
    margin-top: 80px; padding: 40px 24px; text-align: center;
    border: 1px solid var(--border); border-radius: 22px; background: var(--surface);
  }
  .final h2 { margin-bottom: 22px; }

  @media (min-width: 640px) {
    .features { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 900px) {
    .bar { margin-bottom: 56px; }
    .hero { grid-template-columns: 1.05fr 1fr; gap: 56px; }
    .features { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .steps { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .steps li { flex-direction: column; align-items: flex-start; }
  }
</style>
