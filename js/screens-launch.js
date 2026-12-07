/* Launch screens: splash and a three-page intro, wind-down (bedtime), accountability buddies,
   Plus purchase and management, privacy and data, and help. Screen ids are fixed so the launch docs can cite them.
   (The age range step, ON-03 and ON-04, lives with onboarding in screens-start.js.) */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);
  const lead = (name, color) => `<span style="display:grid;place-items:center;color:${color || 'var(--primary)'}">${ic(name)}</span>`;
  const LEADBG = 'var(--primary-soft)';
  const glassBtn = (inner, attrs) => `<button class="iconbtn glass" ${attrs}>${inner}</button>`;
  const brainTile = (min, size) => `<span aria-hidden="true" class="btile" style="width:${size}px;height:${Math.round(size * .88)}px;border-radius:${Math.round(size * .26)}px">${A.mind({ minutes: min, size: Math.round(size * 1.12), still: true })}</span>`;
  const t12 = BG.t12;
  const minor = BG.isMinor = (s) => s.ageRange === '13-17' || s.ageRange === 'u13';
  const phoneWord = () => (BG.isAndroid && BG.isAndroid() ? 'phone' : 'iPhone');
  const GLOWDOT = '<span class="dot" style="background:var(--amber);box-shadow:0 0 8px var(--amber)"></span>';
  /* wind-down moments always sit under a night sky, whatever the clock says */
  const night = (inner) => `<div class="scene">${A.sceneAt('deep', 'night')}</div><div class="on-scene ld-over">${inner}</div>`;
  const sky = (inner, h, nightOnly) => `<div class="on-scene ld-sky" style="height:${h}px"><div class="scene">${nightOnly ? A.sceneAt('deep', 'night') : A.scene('deep')}</div><div class="ld-sky-in">${inner}</div></div>`;
  const note = (title, body, when, attrs) => `<button class="nfc ld-note" ${attrs || ''}><span class="nfi">${A.mind({ minutes: 50, size: 30, still: true })}</span><span class="grow" style="text-align:left;min-width:0"><span class="row between"><b>Brainglow</b><span>${when}</span></span><span class="nft" style="display:block">${title}</span><span class="nfb" style="display:block">${body}</span></span></button>`;
  const lockTop = (time) => `<div class="lockscreen" style="position:relative;flex:none;height:auto"><div class="lsdate">Monday 30 November</div><div class="lstime">${time}</div></div>`;
  const lockCtrls = `<div class="ls-ctrls" aria-hidden="true"><span>${ic('sun', 'sm')}</span><span>${ic('eye', 'sm')}</span></div>`;
  const FACE = { you: '#2B8A66', maya: '#D9577E', arjun: '#3E6FD1', sam: '#B7791F' };
  const face = (id, name, size) => `<span class="face" style="background:${FACE[id] || '#607068'};width:${size || 28}px;height:${size || 28}px;font-size:${Math.round((size || 28) * .43)}px" aria-hidden="true">${name[0]}</span>`;
  const buddy = (s, id) => s.buddies.find(b => b.id === id) || s.buddies[0] || { id: 'maya', name: 'Maya', earned: 24, streak: 12, week: [] };

  /* =====================================================================
     SPLASH AND INTRO
     ===================================================================== */
  S({ id: 'SP-01', name: 'Splash', group: 'Splash and intro', wf: 'new', light: true,
    spec: { purpose: 'Open Brainglow with the brand in one calm beat: the brain switches on from the centre, then hands over to the intro. Same colours as the launch screen, so there is no white flash.',
      layout: 'Full-bleed night navy (#0E1726, the app icon and launch screen colour) with a soft radial glow. The brain (220 pt) sits just above centre, the Brainglow wordmark (Bricolage 700, 38 pt) 14 pt below it and "Earn your screen time" under that. Nothing else: no buttons, no spinner, no progress.',
      components: ['Brainglow mind', 'Wordmark', 'Tagline'],
      states: ['Switching on: the first 15 bulbs light from the centre outwards in about 1.2 s', 'Lit: 15 of 45 bulbs; the intro fades in about 1 s later', 'Returning person (already set up): goes straight to Home instead of the intro', 'Reduced motion: brain already lit, no sequence; continues after 1.5 s'],
      interactions: ['iOS first shows a static launch screen (LaunchScreen storyboard: the same navy and the dark brain, no text), so the hand-off to this animated screen is seamless.', 'Bulbs switch on 80 ms apart and the halo grows as they light. A tap anywhere skips to the intro.', 'Under 2.5 s in total. It never waits on the network or shows a loading state.'],
      a11y: 'The screen is one element announced as "Brainglow". VoiceOver users skip the animation; focus lands on the first intro headline. Nothing flashes more than 3 times a second.',
      responsive: 'The brain shrinks on short screens (to 66%); the wordmark keeps its size. Always navy in light and dark appearance.' },
    render: () => `<div class="splash" data-act="splashGo" role="button" aria-label="Brainglow. Tap to continue"><div class="splash-glow" aria-hidden="true"></div><div data-splash>${A.mind({ minutes: 30, size: BG.fit(220), still: true })}</div><div class="splash-word">Brainglow</div><div class="splash-tag">Earn your screen time</div></div>`,
    mount: (el) => {
      const box = el.querySelector('[data-splash]'), size = BG.fit(220);
      const next = () => { const c = BG.current(); if (c && c.id === 'SP-01') BG.go('IT-01', 'fade'); };
      if (BG.state.reduceMotion) { setTimeout(next, 1500); return; }
      let m = 0; box.innerHTML = A.mind({ minutes: 0, size, still: true });
      const t = setInterval(() => {
        if (!document.body.contains(box)) return clearInterval(t);
        m += 2; box.innerHTML = A.mind({ minutes: m, size, still: m < 30 });
        if (m >= 30) { clearInterval(t); setTimeout(next, 1000); }
      }, 80);
    } });
  BG.actions.splashGo = () => BG.go('IT-01', 'fade');

  const artSwap = () => `<div class="it-swap">
      <div class="it-card it-feed"><div class="row g2">${A.app('Instagram', { sm: true })}<span class="it-lines"><i style="width:58px"></i><i style="width:38px"></i></span></div>
        <span class="it-post"></span><span class="it-post" style="height:40px"></span><span class="it-more">${ic('down', 'sm')}</span></div>
      <span class="it-arrow">${ic('refresh')}</span>
      <div class="it-card it-life">${[['focus', 'Read'], ['move', 'Walk'], ['home', 'Cook'], ['people', 'Call']].map(([c, l]) => `<span class="it-act">${A.cat(c, 44)}<small>${l}</small></span>`).join('')}</div>
    </div>`;
  /* the rule is shown, not labelled: two quiet counters run in step with the bulbs (offline minutes, then the glow they light) */
  const tally = (m) => `<div class="it-tally" aria-hidden="true"><div><b data-off>${m * 2}</b><span>min offline</span></div><i></i><div class="glow"><b data-glow>${m}</b><span>min of glow</span></div></div>`;
  const artEarn = (m) => `<div class="stack g4" style="align-items:center"><div data-introbrain>${ui.mind(m, 210, { charging: true })}</div>${tally(m)}</div>`;
  const artSpend = () => `<div class="it-spend">${A.mind({ minutes: 40, size: BG.short() ? 120 : 150, still: true })}
      <div class="it-apps"><span class="it-app on">${A.app('Instagram')}<b>10:00</b><small>On a break</small></span><span class="it-app">${A.app('YouTube', { locked: true })}<b>&nbsp;</b><small>Waiting</small></span><span class="it-app">${A.app('Reddit', { locked: true })}<b>&nbsp;</b><small>Waiting</small></span></div></div>`;
  const INTRO = [
    { id: 'IT-01', name: 'Intro: swap scrolling', head: 'Swap scrolling for real life', body: 'Read, walk, cook or call a friend. Brainglow makes that time count.', art: () => artSwap(),
      alt: 'A phone feed on the left swaps for reading, walking, cooking and calling on the right.' },
    { id: 'IT-02', name: 'Intro: offline time lights up', head: 'Offline time lights your brain', body: 'Every 2 minutes offline lights 1 minute of glow, one bulb at a time.', art: () => artEarn(16),
      alt: 'The brain with bulbs switching on one by one. 2 minutes offline equals 1 minute of glow.' },
    { id: 'IT-03', name: 'Intro: your apps wait', head: 'Your apps wait for your glow', body: 'Pick the apps that pull you in. Spend glow on them when you want a break.', art: () => artSpend(),
      alt: 'A brain holding 40 minutes of glow. Instagram is open on a 10-minute break; YouTube and Reddit wait.' },
  ];
  const introRender = (i) => () => {
    const it = INTRO[i], last = i === INTRO.length - 1;
    return `<div class="row between" style="position:absolute;top:54px;left:20px;right:12px;z-index:5"><span class="t-micro" style="color:rgba(255,255,255,.72)">${i + 1} of 3</span><button class="txtbtn" data-act="introSkip">Skip</button></div>
      <div class="scroll over on-scene stack with-cta" style="padding-top:${BG.short() ? 88 : 108}px">
        <div class="it-art" role="img" aria-label="${it.alt}">${it.art()}</div>
        <div class="stack g3 center" style="margin-top:${BG.short() ? 8 : 20}px">
          <div class="t-hero" role="heading" aria-level="1">${it.head}</div>
          <div class="t-body-l" style="color:rgba(255,255,255,.86)">${it.body}</div>
        </div>
      </div>
      <div class="cta clear on-scene"><div class="it-dots" role="tablist" aria-label="Intro pages">${INTRO.map((p, j) => `<button role="tab" aria-selected="${j === i}" aria-label="Page ${j + 1} of 3" class="${j === i ? 'on' : ''}" data-act="introTo" data-i="${j}"></button>`).join('')}</div>
        ${ui.btn('Continue', { kind: 'light', act: 'introNext', data: { 'data-i': String(i) } })}</div>`;
  };
  const introMount = (i) => (el) => {
    if (i === 1 && !BG.state.reduceMotion) {
      const box = el.querySelector('[data-introbrain]'); let m = 0;
      const off = el.querySelector('[data-off]'), glow = el.querySelector('[data-glow]');
      const t = setInterval(() => {
        if (!document.body.contains(box)) return clearInterval(t);
        m = m >= 30 ? 0 : m + 2; box.innerHTML = ui.mind(m, 210, { charging: true, float: false });
        if (off) off.textContent = m * 2; if (glow) glow.textContent = m;
      }, 450);
    }
    /* swipe left for the next page, right for the previous one */
    let x0 = null, swiped = false;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    el.addEventListener('pointerup', (e) => {
      if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      if (dx < -50) { swiped = true; BG.actions.introNext(null, { i: String(i) }); } else if (dx > 50 && i > 0) { swiped = true; BG.actions.introTo(null, { i: String(i - 1) }); }
    });
    el.addEventListener('click', (e) => { if (swiped) { swiped = false; e.stopPropagation(); } }, true);
  };
  const introSpec = (i) => ({
    purpose: ['Say what Brainglow is in under 20 seconds, before any question: swap scrolling for real life.', 'Teach the one rule that matters: 2 minutes offline lights 1 minute of glow.', 'Show the pay-off: your chosen apps wait until you spend glow on a break. (Privacy is explained on ON-05, so this page stays to one idea.)'][i],
    layout: 'Full-bleed Home sky for the time of day (the same world as Welcome, which follows). "n of 3" and Skip across the top. A 300 pt visual, then a headline of 6 words or fewer (34 pt) and one line of body (17 pt), centred at 20 pt gutters. Page dots and one light Continue button pinned 34 pt above the home indicator. No decorative chips or badges: the visual shows the idea and the words say it.' + (i === 1 ? ' Under the brain, a quiet two-number tally (minutes offline, then minutes of glow) counts up in step with the bulbs, in plain display type with no boxes.' : '') + (i === 2 ? ' Just the brain and three app icons: one on a 10-minute break, two waiting. No labels, badges or connector lines.' : '') + ' The sky has no sun or moon on onboarding pages (the calm scene).',
    components: ['Scene (Home sky, time of day)', i === 0 ? 'Glass cards (feed and real-life activities)' : 'Brainglow mind', i === 1 ? 'Tally (minutes offline → minutes of glow)' : 'App icons (locked, on a break)', 'Page dots', 'Light button', 'Text button (Skip)'],
    states: ['Default', i === 1 ? 'Animating: bulbs switch on 2 at a time and the next one pulses, looping every 7 s' : 'Static', 'Reduced motion: the visual is still; the words carry the meaning', 'Short screen: the visual shrinks first; headline and button stay in view'],
    interactions: ['Swipe left or tap Continue for the next page (push, 300 ms); swipe right or tap an earlier dot to go back. Skip goes to Welcome.', 'The pattern follows the best mobile onboarding (Opal, one sec, Headspace, Duolingo, Calm): one idea per page, a big visual, few words, one button, always skippable.', i === 2 ? 'Continue goes to Welcome (Get started or Log in). Nothing is asked before Welcome.' : 'Under 7 s of reading per page.'],
    a11y: 'The visual is one image with a full text description. The headline is the first focus and a level-1 heading. Dots are a tab list ("Page 2 of 3"). Swipe is never the only way: Continue and the dots do the same.',
    responsive: 'At 375 × 667 the visual drops to about 230 pt. At the largest text sizes the visual hides and the words wrap; the button stays pinned.',
  });
  INTRO.forEach((it, i) => S({ id: it.id, name: it.name, group: 'Splash and intro', wf: 'new', scene: 'calm', ambient: 10, light: true, spec: introSpec(i), render: introRender(i), mount: introMount(i) }));
  BG.actions.introNext = (el, d) => { const i = Number(d.i); BG.haptic('selection'); if (i < INTRO.length - 1) BG.go(INTRO[i + 1].id, 'push'); else BG.go('ON-02', 'fade'); };
  BG.actions.introTo = (el, d) => {
    const j = Number(d.i), c = BG.current(), cur = INTRO.findIndex(p => c && p.id === c.id);
    if (j === cur) return; BG.go(INTRO[j].id, j > cur ? 'push' : 'fade');
  };
  BG.actions.introSkip = () => BG.go('ON-02', 'fade');
  /* ---------- ON-16 Plus, if you like: one honest, skippable offer at the very end of onboarding ---------- */
  BG.actions.obPlus = () => { BG.state.tourPending = true; BG.state.sel.plan = 'year'; BG.openSheet('plusStore'); };
  BG.actions.obFree = () => { BG.state.tourPending = true; BG.go('HM-01', 'fade'); };
  S({ id: 'ON-16', name: 'Plus, if you like', group: 'Onboarding', wf: 'new', scene: 'calm', ambient: 12, light: true,
    spec: { purpose: 'Mention Brainglow Plus once, honestly, at the end of set-up, with "Continue free" as an equal choice. The free app is complete; Plus is extra detail and looks. Meets App Store rule 3.1.2 on this screen, not just in Settings (C42).',
      layout: `Home sky for the time of day. Brain (96 pt), the title "Plus, if you like" and "Brainglow is free. Plus adds deeper insights." A glass card lists what Plus adds and what is always free. Pinned: the price that will be charged as the largest price text (22 pt, "${BG.PLUS.yearly} a year"), the trial and per-month figure under it in small type, two full-width buttons of the same size ("Start free trial" and "Continue free"), a row of Restore purchases, Terms of Use and Privacy Policy (44 pt tap targets), and the renewal terms at 13 pt.`,
      components: ['Scene (Home sky)', 'Brainglow mind', 'Glass card', 'Check list', 'Light button', 'Glass button', 'Text buttons (Restore, Terms, Privacy)', 'Bottom sheet (App Store, legal)'],
      states: [`Default: yearly trial, "${BG.PLUS.yearly} a year" large, "after a ${BG.PLUS.trialDays}-day free trial" small`, `Trial already used on this Apple Account: "${BG.PLUS.yearly} a year" and "Subscribe for ${BG.PLUS.yearly} a year"`, 'Skipped: under 13, already subscribed (Plus or a trial on this Apple Account), or purchases not allowed on this iPhone (AppStore.canMakePayments is false, for example Screen Time content limits). Onboarding goes straight to Home', 'Restore finds Plus: toast "Plus restored" and go Home', 'Purchase confirmed: Free trial started (ST-18) with "Go to Home"'],
      interactions: ['"Start free trial" opens the Apple purchase sheet (ST-16) for the yearly plan. "Continue free" goes to Home. Both are the same size and both are one tap.', 'No countdown, no fake discount, no "are you sure?" and no exit offer. It is never shown again during onboarding; Plus stays in Settings and Insights.'],
      a11y: `The price block is read before the buttons: "${BG.PLUS.yearly} a year, after a ${BG.PLUS.trialDays}-day free trial". The two buttons say exactly what they do.`,
      responsive: 'The brain hides first on short screens; the card scrolls under the pinned block with room to spare (380 pt).' },
    render: (s) => { const P = BG.PLUS, tr = BG.plus.hasTrial(true);
      const LK = 'text-decoration:underline;font-weight:600;color:#fff;min-height:44px;padding:0 5px;font-size:13px;white-space:nowrap';
      return `<div class="scroll over on-scene stack g3" style="padding-top:${BG.short() ? 70 : 88}px;padding-bottom:380px">
        ${BG.short() ? '' : ui.mind(Math.max(s.balance, 12), 96)}
        <div class="stack g2 center" style="align-items:center"><div class="t-title">Plus, if you like</div><div class="t-body" style="color:rgba(255,255,255,.86)">Brainglow is free. Plus adds deeper insights.</div></div>
        <div class="glasscard stack g3">
          <span class="t-micro">Plus adds</span>
          ${(BG.REEL ? ['Offline trends and monthly reports', 'A reel of every perfect week', 'Calm timer scenes and widget styles'] : ['Offline trends and monthly reports', 'Calm timer scenes', 'More widget styles']).map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
          <div style="height:1px;background:rgba(255,255,255,.22)"></div>
          <span class="t-cap"><b style="color:#fff">Always free:</b> every activity, lighting bulbs, unlocking apps, wind-down, streaks, brain styles and Override.</span>
        </div>
      </div>
      <div class="cta clear on16-cta">
        <div class="stack center" style="align-items:center;gap:2px;color:#fff;margin-top:6px">
          <b style="font-size:22px;line-height:28px;font-weight:700">${P.yearly} a year</b>
          <span style="font-size:13px;line-height:18px;color:rgba(255,255,255,.82)">${tr ? `after a ${P.trialDays}-day free trial · ` : ''}≈ ${P.yearlyPerMonth} a month. Monthly is ${P.monthly}${tr ? ', with no trial' : ''}.</span>
        </div>
        ${ui.btn(tr ? 'Start free trial' : `Subscribe for ${P.yearly} a year`, { kind: 'light', act: 'obPlus' })}
        ${ui.btn('Continue free', { kind: 'glass', act: 'obFree' })}
        <div class="row" style="justify-content:center;gap:0;margin:-6px 0"><button style="${LK}" data-act="obRestore">Restore purchases</button><button style="${LK}" data-sheet="legalDoc" data-p="terms">Terms of Use</button><button style="${LK}" data-sheet="legalDoc" data-p="privacy">Privacy Policy</button></div>
        <div class="center" style="font-size:13px;line-height:18px;color:rgba(255,255,255,.82)">${tr ? 'Charged to your Apple Account when the trial ends. ' : ''}Renews automatically unless cancelled at least 24 hours before the period ends. Cancel in Settings › Apple Account › Subscriptions.</div>
      </div>`; } });
  BG.actions.obRestore = () => { BG.toast('Checking with the App Store…'); setTimeout(() => BG.toast('No Plus purchase found for this Apple Account'), 1400); };

  /* splash and intro lead the jump list and the gallery */
  const FIRST = ['SP-01', 'IT-01', 'IT-02', 'IT-03'];
  BG.order = FIRST.concat(BG.order.filter(id => !FIRST.includes(id)));

  /* =====================================================================
     WIND-DOWN (BEDTIME)
     ===================================================================== */
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const minus15 = (hm) => { const [h, m] = hm.split(':').map(Number); const t = (h * 60 + m - 15 + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const daysLabel = (d) => { const n = d.filter(Boolean).length; return n === 7 ? 'Every night' : n === 5 && d.slice(0, 5).every(Boolean) ? 'Weeknights' : n === 0 ? 'No nights chosen' : `${n} nights a week`; };
  BG.wdActive = (s) => !!(s.wd && s.wd.on && (s.wd.active || BG.todOf(s.tod) === 'night'));
  /* after bedtime (C32): for everyone, whether or not apps rest, Brainglow asks nothing until the wake time. The prototype
     treats the night time of day (or wind-down being on now) as after bedtime; the app uses the person's own times. */
  BG.quiet = (s) => !!(s.wd && (s.wd.active || BG.todOf(s.tod) === 'night'));
  /* Home: the wind-down pill replaces the status pill while wind-down is on */
  ui.wdPill = (s) => `<button class="pill pill-glass wd-pill" data-go="WD-01" aria-label="Wind-down on until ${t12(s.wd.end)}. Open wind-down">${ic('moon', 'sm')}Wind-down until ${t12(s.wd.end)}</button>`;
  /* Home: two small cards under Today (wind-down, buddies); buddies hidden under 18 */
  ui.homeExtras = (s) => {
    const w = s.wd, kid = minor(s);
    const wd = `<button class="glasscard hx" data-go="WD-01"><span class="hx-ic">${ic('moon', 'sm')}</span><b>${w.on ? 'Wind-down' : 'Wind down at night'}</b><span class="t-cap">${w.on ? `${t12(w.start)} to ${t12(w.end)}` : 'Let your apps rest at bedtime'}</span></button>`;
    const sum = s.buddies.reduce((n, b) => n + b.earned, 0);
    const bd = kid ? '' : `<button class="glasscard hx" data-go="${s.buddies.length ? 'BD-04' : 'BD-01'}"><span class="faces">${s.buddies.length ? s.buddies.slice(0, 3).map(b => face(b.id, b.name, 26)).join('') : `<span class="hx-ic">${ic('users', 'sm')}</span>`}</span><b>Buddies</b><span class="t-cap">${s.buddies.length ? `${s.buddies.map(b => b.name).slice(0, 2).join(' and ')} earned ${sum} min offline today` : 'Better with a friend'}</span></button>`;
    return `<div class="hx-row ${kid ? 'one' : ''}">${wd}${bd}</div>`;
  };

  BG.sheet('wdTime', (s, p) => {
    const k = (p && p.p) || s.sel.wdTime || 'start';
    const opts = k === 'start' ? ['21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '0:00'] : ['5:30', '6:00', '6:30', '7:00', '7:30', '8:00', '8:30'];
    return `<div class="stack g4"><div class="t-head">${k === 'start' ? 'Wind-down starts' : 'Wake-up time'}</div>
      <div class="t-cap">${k === 'start' ? 'Your chosen apps rest from this time.' : 'Apps open again at this time. Alarms always ring.'}</div>
      <div class="chips">${opts.map(v => `<button class="chip ${s.wd[k] === v ? 'on' : ''}" data-act="wdSetTime" data-k="${k}" data-v="${v}">${t12(v)}</button>`).join('')}</div>
      <div class="t-cap">iPhone shows its own time wheel here, in 5-minute steps.</div>
      ${ui.btn('Done', { kind: 'secondary', closeSheet: true })}</div>`;
  });
  BG.actions.wdSetTime = (el, d) => { BG.state.wd[d.k] = d.v; BG.state.sel.wdTime = d.k; BG.refreshSheet(); setTimeout(BG.refresh, 0); };
  BG.actions.wdDay = (el, d) => { const w = BG.state.wd; w.days[Number(d.i)] = w.days[Number(d.i)] ? 0 : 1; BG.refresh(); };
  BG.actions.wdSave = () => {
    const w = BG.state.wd; w.on = true; BG.toast(`Wind-down on: ${t12(w.start)} to ${t12(w.end)}`);
    /* back to where it was opened from; opened directly (jump list), stay and show the saved state */
    BG.back(); const c = BG.current(); if (c && c.id === 'WD-01') BG.refresh();
  };
  BG.actions.wdOff = () => { BG.state.wd.on = false; BG.refresh(); BG.toast('Wind-down off. Turn it on any time.'); };
  const radioRow = (on, title, sub, set) => `<button class="lrow" role="radio" aria-checked="${on}" data-set="${set}"><span class="tx"><b>${title}</b><small>${sub}</small></span><span class="rdot ${on ? 'on' : ''}" aria-hidden="true"></span></button>`;
  const modeCard = (s, v, title, sub) => { const on = s.wd.mode === v; return `<button class="plan ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-set="wd.mode:${v}"><span class="radio"></span><span class="grow stack"><b style="font-weight:600;font-size:16px">${title}</b><small class="t-cap">${sub}</small></span></button>`; };
  S({ id: 'WD-01', name: 'Wind-down', group: 'Wind-down', wf: 'new',
    spec: { purpose: 'Let people choose a bedtime window when their chosen apps rest, and how firm it is, so the evening winds down without willpower. Optional; off until set up.',
      layout: 'Daylight, pushed from Settings or the Home wind-down card. Top bar with back and "Wind-down". A 170 pt night-sky panel shows the window ("10:30 pm to 6:30 am", "Every night") beside a dim brain. Then Schedule (two time tiles and 7 day circles), Which apps (2 radio rows), If you open one (Gentle and Firm cards), Extras (2 toggle rows), a reassurance banner, and the primary button pinned.',
      components: ['Top bar', 'Night sky panel', 'Brainglow mind (sm)', 'Time tiles', 'Day circles (multi-select)', 'Radio rows', 'Choice cards (Gentle, Firm)', 'Toggle rows', 'Banner (info)', 'Bottom sheet (time)', 'Primary button', 'Text button', 'Toast'],
      states: ['First set-up: "Turn on wind-down"', 'On: "Save" plus "Turn off wind-down"', 'Gentle (default): the shield offers "Open for 5 minutes" after a 10-second pause', 'Firm: no glow unlocks during wind-down; Override still works, free', 'Sleep Focus on: times follow the iPhone Sleep schedule and the tiles say so', 'No days chosen: button disabled with a hint', 'Under 18: same screen; nothing is shared'],
      interactions: ['Time tiles open a sheet (the system time wheel on iPhone). Day circles toggle with a 200 ms fill.', 'Gentle and Firm are a radio group; the description under each says exactly what happens.', 'Turn on applies a DeviceActivity schedule for the window and shields the chosen apps with the night shield (WD-03). Save returns to where you came from with a toast.', 'Heads-up sends one quiet notification 15 minutes before the start (WD-02). Repeated taps on the night shield’s buttons send at most one kind nudge a night (WD-04).'],
      a11y: 'Times are buttons that read "Starts at 10:30 pm". Day circles read the full day and state ("Saturday, on"). Choice cards are radios with the full description. The banner is a note.',
      responsive: 'Day circles shrink to 34 pt on 320 pt screens. At large text the time tiles stack and the cards grow; the button stays pinned and nothing hides behind it (170 pt clear).' },
    render: (s) => {
      const w = s.wd, none = !w.days.some(Boolean);
      return `${ui.topbar({ left: 'back', title: 'Wind-down' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g4">
        ${sky(`<div class="row g4" style="width:100%;padding:0 18px">${A.mind({ minutes: Math.min(s.balance, 30), size: 110, still: true })}<div class="stack g1" style="text-align:left"><span class="t-micro">${w.on ? 'On' : 'Not set up'}</span><b class="wd-win">${t12(w.start)}<br>to ${t12(w.end)}</b><span class="t-cap">${w.focus ? 'Follows your Sleep Focus' : daysLabel(w.days)}</span></div></div>`, 170, true)}
        <div class="t-body" style="color:var(--text-2)">After your bedtime, Brainglow won't ask you to do anything until you wake. Turn on wind-down to let your chosen apps rest then too.</div>
        <div class="section-label">Schedule</div>
        <div class="card stack g4">
          <div class="wd-time"><button data-sheet="wdTime" data-p="start" aria-label="Bedtime ${t12(w.start)}" ${w.focus ? 'disabled' : ''}><small>Bedtime</small><b>${t12(w.start)}</b></button><button data-sheet="wdTime" data-p="end" aria-label="Wakes at ${t12(w.end)}" ${w.focus ? 'disabled' : ''}><small>Wakes</small><b>${t12(w.end)}</b></button></div>
          <div class="daychips" role="group" aria-label="Nights">${DAYS.map((d, i) => `<button class="${w.days[i] ? 'on' : ''}" aria-pressed="${!!w.days[i]}" aria-label="${DAYN[i]}, ${w.days[i] ? 'on' : 'off'}" data-act="wdDay" data-i="${i}">${d}</button>`).join('')}</div>
        </div>
        <div class="section-label">Which apps rest</div>
        <div class="list" role="radiogroup" aria-label="Which apps rest">
          ${radioRow(w.apps === 'paused', 'Your paused apps', `${s.restricted.length} apps, the same ones that wait for glow`, 'wd.apps:paused')}
          ${radioRow(w.apps === 'all', 'All distracting apps', 'Social, video, games and browsers you pick', 'wd.apps:all')}
        </div>
        <div class="section-label">If you open one</div>
        <div class="stack g3" role="radiogroup" aria-label="If you open one">
          ${modeCard(s, 'gentle', 'Gentle', 'After a 10-second pause you can open it for 5 minutes. Free, and as often as you need.')}
          ${modeCard(s, 'firm', 'Firm', 'No glow unlocks until morning. Override still works, free, if something is urgent.')}
        </div>
        <div class="section-label">Extras</div>
        <div class="list">
          ${ui.row({ lead: lead('bell'), leadBg: LEADBG, title: 'Heads-up 15 min before', sub: w.focus ? 'A quiet notification before Sleep Focus starts' : `A quiet notification at ${t12(minus15(w.start))}`, trail: ui.toggle(w.heads, { set: `wd.heads:${!w.heads}`, label: 'Heads-up 15 minutes before' }) })}
          ${ui.row({ lead: lead('moon'), leadBg: LEADBG, title: 'Start with my Sleep Focus', sub: 'Use the times from your iPhone’s Sleep schedule', trail: ui.toggle(w.focus, { set: `wd.focus:${!w.focus}`, label: 'Start with my Sleep Focus' }) })}
        </div>
        ${ui.banner('info', 'Calls, messages, alarms and your always-open apps keep working. Emergency SOS is never paused.', 'shield')}
      </div></div>
      <div class="cta">${ui.btn(w.on ? 'Save' : 'Turn on wind-down', { act: 'wdSave', disabled: none })}${none ? '<div class="hint">Choose at least one night</div>' : w.on ? '<button class="btn btn-ghost" style="align-self:center;margin-top:-6px" data-act="wdOff">Turn off wind-down</button>' : ''}</div>`;
    } });

  S({ id: 'WD-02', name: 'Wind-down heads-up', group: 'Wind-down', wf: 'new', light: true,
    spec: { purpose: 'A quiet heads-up 15 minutes before wind-down starts, so it never feels like an ambush.',
      layout: 'iPhone Lock Screen at night: date and time (10:15) at the top, one Brainglow notification above the flashlight and camera buttons.',
      components: ['Lock screen', 'Notification (time sensitive off)', 'Brainglow mind (icon)'],
      states: ['Default: "Wind-down starts in 15 min"', 'Sleep Focus on: sent as Sleep Focus begins, if notifications from Brainglow are allowed in it', 'Heads-up turned off: not sent', 'Notifications off: nothing; wind-down still starts on time'],
      interactions: ['Scheduled locally on the phone (no server). Tapping opens Home with the wind-down card.', 'It is a passive notification: no sound by default and never repeated.'],
      a11y: 'Short title and body that read well aloud. No emoji in place of words.',
      responsive: 'System controlled.' },
    render: () => night(`${lockTop('10:15')}<div class="ld-notes">${note('Wind-down starts in 15 min', 'Your paused apps rest from 10:30 pm to 6:30 am. Sleep well.', 'now', 'data-go="HM-01" data-mode="tab"')}</div>${lockCtrls}`) });

  /* the night shield: iOS shields allow an icon, title, subtitle, background colour and two buttons, nothing else */
  /* drawn at render time, so it follows the current look (Future head or Classic brain); a constant here would freeze the look the page loaded with */
  const moonIcon = () => `<span class="wd-icon" aria-hidden="true">${A.mind({ minutes: 6, size: 86, still: true })}<i>${ic('moon', 'sm')}</i></span>`;
  const shield = (firm) => (s) => `<div class="shield wd-shield"><div style="margin-top:200px">${moonIcon()}</div>
      <div style="font-size:24px;font-weight:700;margin-top:24px;line-height:29px">It’s wind-down time</div>
      <div style="font-size:16px;opacity:.78;margin-top:8px;line-height:22px">Instagram rests until ${t12(s.wd.end)}. ${firm ? 'Glow unlocks are off until morning.' : 'Sleep is the best reset.'}</div>
      <div style="position:absolute;left:24px;right:24px;bottom:48px;display:flex;flex-direction:column;gap:12px">
        <button class="btn" style="background:#fff;color:#0E1726;font-family:var(--sys)" data-go="HM-01" data-mode="tab"${firm ? ' data-haptic="warning"' : ''}>Close</button>
        ${firm ? '<button class="btn" style="color:#fff;font-family:var(--sys)" data-act="wdShieldOverride" data-haptic="warning">Urgent? Use Override</button>' : '<button class="btn" style="color:#fff;font-family:var(--sys)" data-act="wdShieldOpen">Open for 5 minutes</button>'}</div></div>`;
  const SHIELD_SPEC = { purpose: 'What people see if they open a resting app during wind-down: a calm reminder, a clear way out, and (in Gentle mode) a small, honest way in.',
    layout: 'Full-screen system shield in night navy (#101A33): the moon brain icon, title (24 pt), subtitle (16 pt) and two buttons in the system font, 48 pt above the bottom. No images, timers or custom layout, because iOS shields only allow an icon, a title, a subtitle, a background colour and two buttons.',
    components: ['Shield (system, ShieldConfiguration)', 'App icon (Brainglow moon brain)'],
    states: ['Gentle: secondary button "Open for 5 minutes"', 'Firm: secondary button "Urgent? Use Override" (WD-03 firm)', 'Second or third tap on a shield button (Open for 5 minutes or Close) within 30 minutes: one kind nudge notification is sent (WD-04), at most once a night. iOS doesn’t tell apps when a shielded app is opened, so the shield action extension counts button taps, not attempts', 'Wake time reached: the shield lifts by itself'],
    interactions: ['Close returns to the Home Screen (shield action .close).', 'A shield button cannot open an app. "Open for 5 minutes" posts a notification; tapping it opens Brainglow’s 10-second pause (WD-03 pause), which then lifts the shield on that one app for 5 minutes.', 'Firm: "Urgent? Use Override" posts a notification that opens the free Override sheet. Override never uses glow.'],
    a11y: 'System-rendered with Dynamic Type. Copy under 90 characters; no colour-only meaning.',
    responsive: 'System controlled.' };
  S({ id: 'WD-03', name: 'Night shield', group: 'Wind-down', wf: 'new', light: true, render: shield(false), spec: SHIELD_SPEC });
  S({ id: 'WD-03-firm', name: 'Night shield, Firm mode', group: 'Wind-down', wf: 'new', variantOf: 'WD-03', light: true, demo: { wd: { mode: 'firm' } }, render: shield(true), spec: Object.assign({}, SHIELD_SPEC, { purpose: 'Firm mode: glow unlocks are off until morning, but Override is always there for something urgent.' }) });
  BG.actions.wdShieldOpen = () => { BG.toast('Notification: Tap for a 10-second pause'); setTimeout(() => BG.go('WD-03-pause', 'fade'), 900); };
  BG.actions.wdShieldOverride = () => { BG.toast('Notification: Tap to open Override'); setTimeout(() => { BG.go('HM-01', 'tab'); setTimeout(() => BG.openSheet('override'), 320); }, 900); };

  S({ id: 'WD-03-pause', name: 'Wind-down, 10-second pause', group: 'Wind-down', wf: 'new', light: true,
    spec: { purpose: 'Gentle mode’s small speed bump: one slow breath before opening a resting app for 5 minutes. Enough to break autopilot, never a punishment.',
      layout: 'Night sky. A soft amber breathing circle (180 pt) with the seconds left in the middle, the line "Breathe in… and out", then two buttons pinned: "Open Instagram for 5 minutes" (enabled at 0) and "Not now". No activity is suggested after bedtime (C32).',
      components: ['Night scene', 'Breathing circle', 'Countdown', 'Light button', 'Glass button', 'Toast'],
      states: ['Counting: 10 to 1, button disabled with "Ready in n s"', 'Ready: button enabled', 'Opened: toast "Instagram is open until 10:52 pm"; the shield returns after 5 minutes', 'Reduced motion: the circle is still; the number counts down'],
      interactions: ['The circle grows for 4 s and shrinks for 6 s. Leaving the screen cancels the pause.', 'Brainglow cannot open other apps, so after the pause it lifts that app’s shield for 5 minutes and says so; the person goes back to the app themselves.', '"Not now" closes and goes back to Home.'],
      a11y: 'The countdown is announced every few seconds, not every second. The disabled button explains why. Breathing guidance is text, not only motion.',
      responsive: 'The circle shrinks to 150 pt on short screens; buttons stay pinned.' },
    render: () => night(`${ui.topbar({ left: 'close', glass: true, clear: true })}
      <div class="scroll stack g5" style="padding-top:150px;align-items:center;text-align:center">
        <div class="breath ${BG.state.reduceMotion ? 'still' : ''}"><b data-pause>10</b></div>
        <div class="stack g2"><div class="t-title">Breathe in… and out</div><div class="t-body" style="color:rgba(255,255,255,.84)">Then, if you still want it, Instagram is yours for 5 minutes.</div></div>
      </div>
      <div class="cta clear">${ui.btn('Ready in 10 s', { kind: 'light', act: 'wdOpen5', disabled: true, id: 'pauseGo' })}${ui.btn('Not now', { kind: 'glass', go: 'HM-01', mode: 'tab' })}</div>`),
    mount: (el) => {
      let n = 10; const b = el.querySelector('#pauseGo'), num = el.querySelector('[data-pause]');
      const t = setInterval(() => {
        if (!document.body.contains(el)) return clearInterval(t);
        n -= 1; num.textContent = Math.max(0, n);
        if (n > 0) b.querySelector('span').textContent = `Ready in ${n} s`;
        else { clearInterval(t); b.disabled = false; b.querySelector('span').textContent = 'Open Instagram for 5 minutes'; }
      }, 1000);
    } });
  BG.actions.wdOpen5 = () => { BG.go('HM-01', 'tab'); BG.toast('Instagram is open until 10:52 pm'); };

  S({ id: 'WD-04', name: 'Wind-down nudge', group: 'Wind-down', wf: 'new', light: true,
    spec: { purpose: 'If someone keeps tapping through the night shield, send one calm note, without counting out loud, scolding or suggesting a task (after bedtime Brainglow asks nothing, C32).',
      layout: 'Home Screen at night with a notification banner dropped in from the top. The app grid shows resting apps with the night lock.',
      components: ['Home Screen (system)', 'Notification banner', 'App icons (resting)'],
      states: ['Sent after the 2nd or 3rd tap on a night-shield button (Open for 5 minutes or Close) within 30 minutes during wind-down', 'At most once a night; never after the wake time', 'Notifications off: not sent; the shield still works'],
      interactions: ['Tapping the banner opens Brainglow at Home. Swiping it away does nothing else.', 'iOS doesn’t tell apps when someone opens a shielded app, so the trigger is the shield button tap, counted on the phone by the shield action extension. Nothing about it is sent anywhere or shown to buddies.'],
      a11y: 'Plain words, no numbers about attempts ("Still up?" rather than "3rd try").',
      responsive: 'System controlled.' },
    render: () => night(`<div class="ld-home" aria-hidden="true">${['Messages', 'Phone', 'Maps', 'Bank', 'Instagram', 'YouTube', 'Reddit', 'X'].map(n => `<span class="hs-app">${A.app(n, { locked: ['Instagram', 'YouTube', 'Reddit', 'X'].includes(n) })}<i>${n}</i></span>`).join('')}</div>
      <div class="ld-banner">${note('Still up?', `Your apps rest until ${t12(BG.state.wd.end)}. Sleep well.`, 'now', 'data-go="HM-01" data-mode="tab"')}</div>`) });

  /* =====================================================================
     ACCOUNTABILITY BUDDIES (18+ in v1)
     ===================================================================== */
  /* Apple's licence (DPLA 3.3.3(P)) keeps Screen Time data with the person and their device, so buddies only ever see activity-based data */
  const SEES = [['star', 'Your streak'], ['sparkle', 'Glow you earned offline today'], ['users', 'Activities you do together']];
  const NEVER = [['eyeoff', 'Which apps you use or pause'], ['eyeoff', 'How long you scroll or unlock'], ['eyeoff', 'Anything from Screen Time, including wind-down'], ['eyeoff', 'Your notes and proof photos']];
  const twoBrains = (a, b, la, lb, size) => `<div class="bd-two"><div class="stack g1" style="align-items:center">${A.mind({ minutes: a, size, still: true })}<b>${la}</b></div><span class="bd-heart">${ic('heart', 'sm')}</span><div class="stack g1" style="align-items:center">${A.mind({ minutes: b, size, still: true })}<b>${lb}</b></div></div>`;
  S({ id: 'BD-01', name: 'Buddies', group: 'Buddies', wf: 'new', demo: { ageRange: '18+' },
    spec: { purpose: 'Introduce accountability buddies and be exact about what is and isn’t shared, before anyone invites a friend. Buddies only see activity-based data (name, brain, streak, offline glow earned today, activities done together, preset cheers); nothing derived from Screen Time is ever shared (Apple DPLA 3.3.3(P)).',
      layout: 'Daylight. Top bar with back and "Buddies". A 190 pt sky panel with two brains and a heart, title and one line, then "What buddies see" (3 rows) and "What they never see" (4 rows, including "Anything from Screen Time"), a caption, and "Invite a buddy" pinned.',
      components: ['Top bar', 'Sky panel (time of day)', 'Brainglow mind ×2', 'Section label', 'List row', 'Banner (info)', 'Primary button', 'Bottom sheet (invite)'],
      states: ['No buddies yet (default)', 'Under 18: banner "Buddies are for 18+ for now", button disabled (BD-01 under 18)', 'Not signed in to iCloud: Invite disabled with "Buddies connect through iCloud. Sign in to iCloud in iPhone Settings."', 'Offline: Invite disabled with "Needs a connection"'],
      interactions: ['Invite opens the invite sheet (BD-02).', 'Rows explain; they do not navigate. Sharing can be changed later in Sharing controls (BD-07).'],
      a11y: 'Never-shared rows use a crossed-out eye plus words. The disabled button has its reason in text beneath it.',
      responsive: 'The sky panel hides at the largest text sizes; rows grow.' },
    render: (s) => { const kid = minor(s);
      return `${ui.topbar({ left: 'back', title: 'Buddies' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g4">
        ${sky(twoBrains(Math.min(s.todayEarned, 40), 44, 'You', 'A friend', 112), 190)}
        <div class="stack g2"><div class="t-title">Better with a buddy</div><div class="t-body" style="color:var(--text-2)">Invite up to 5 friends. Cheer each other on and swap scrolling for real life together.</div></div>
        ${kid ? ui.banner('info', '<b>Buddies are for 18+ for now.</b> Everything else in Brainglow works the same.', 'info') : ''}
        <div class="section-label">What buddies see</div>
        <div class="list plain">${SEES.map(([i, t]) => ui.row({ lead: lead(i), leadBg: LEADBG, title: t })).join('')}</div>
        <div class="section-label">What they never see</div>
        <div class="list plain">${NEVER.map(([i, t]) => ui.row({ lead: lead(i, 'var(--text-2)'), title: t })).join('')}</div>
        <div class="t-cap" style="padding:0 4px">You choose what to share, and can pause sharing or remove a buddy any time. Buddies connect through iCloud, with no sign-up.</div>
      </div></div>
      <div class="cta">${ui.btn('Invite a buddy', { sheet: 'bdInvite', icon: 'send', disabled: kid })}${kid ? '<div class="hint">Buddies are for 18+ for now</div>' : ''}</div>`; } });
  S({ id: 'BD-01-teen', name: 'Buddies, under 18', group: 'Buddies', wf: 'new', variantOf: 'BD-01', demo: { ageRange: '13-17' }, render: (s) => BG.screens['BD-01'].render(s),
    spec: { purpose: 'Under 18, buddies are off in v1: say so plainly and keep the rest of the app unchanged.', layout: 'As BD-01 with an info banner under the title and the button disabled.', components: ['Banner (info)', 'Primary button (disabled)', 'Hint'], states: ['13–17 and under 13 alike'], interactions: ['No invite. Nothing about the person leaves the phone.'], a11y: 'The reason is text, next to the disabled button.', responsive: 'As BD-01.' } });

  BG.sheet('bdInvite', (s) => `<div class="stack g4">
      <div class="row g3">${brainTile(s.balance, 52)}<div class="stack g1"><div class="t-head">Invite a buddy</div><span class="t-cap">${s.buddies.length} of 5 buddies</span></div></div>
      <div class="card flat row g3">${lead('link')}<div class="grow stack"><b style="font-weight:600">Your invite link</b><span class="t-cap">For one friend · expires in 7 days</span></div><button class="txtbtn" data-act="bdShare" data-via="copy">Copy</button></div>
      <div class="share-row">${[['Messages', 'Messages'], ['WhatsApp', 'WhatsApp']].map(([a, l]) => `<button data-act="bdShare" data-via="${l}"><span class="share-ic">${A.app(a)}</span>${l}</button>`).join('')}<button data-act="bdShare" data-via="copy"><span class="share-ic">${ic('link')}</span>Copy link</button><button data-act="bdShare" data-via="More"><span class="share-ic">${ic('export')}</span>More</button></div>
      <div class="t-cap">Your buddy will see your streak and the glow you earn offline. Never your apps or anything from Screen Time. Change it any time in Sharing controls.</div>
      <button class="btn btn-secondary sm" style="align-self:flex-start" data-close-sheet data-go="BD-03" data-mode="modal"><span>Prototype only: see your friend’s view</span></button>
    </div>`);
  BG.actions.bdShare = (el, d) => { BG.closeSheet(); BG.toast(d.via === 'copy' ? 'Invite link copied' : `Invite ready in ${d.via}`); };
  S({ id: 'BD-02', name: 'Invite a buddy', group: 'Buddies', wf: 'new', kind: 'sheet', under: 'BD-01', sheet: 'bdInvite', render: (s) => BG.sheets.bdInvite(s),
    spec: { purpose: 'Send a private, single-use invite link through the apps people already use.',
      layout: 'Bottom sheet: brain tile and "Invite a buddy" with the count (n of 5), a link card with Copy, a row of share targets (Messages, WhatsApp, Copy link, More), what the buddy will see, and a preview link.',
      components: ['Bottom sheet', 'Brainglow mind (tile)', 'Link card', 'Share targets (system share sheet on iPhone)', 'Toast'],
      states: ['Default', '5 of 5: "You have 5 buddies. Remove one to invite someone new."', 'Not signed in to iCloud: no sheet; BD-01 explains instead', 'Link expired or used: the friend sees "This invite has expired. Ask for a new one."'],
      interactions: ['Share targets open the system share sheet with a short message and the link (a universal link). Copy shows a toast.', 'Each link is an iCloud share for one person and expires after 7 days. There is no Brainglow server: the share lives in the inviter’s own iCloud.'],
      a11y: 'Share targets are buttons with names. The sheet is a modal dialog.',
      responsive: 'Share targets wrap to 2 × 2 at large text.' } });

  S({ id: 'BD-03', name: 'Buddy invite', group: 'Buddies', wf: 'new', scene: 'deep', ambient: 10, light: true, demo: { ageRange: '18+' },
    spec: { purpose: 'What a friend sees after tapping an invite link: who invited them, what will be shared, and an easy yes or no.',
      layout: 'Full-screen modal over the Home sky. Close top left. The inviter’s brain (170 pt) with their initial, the line "Maya invited you to be buddies", one sentence, a glass card listing what each of you will share and what is never shared, then "Accept invite" and "Not now" pinned.',
      components: ['Scene (Home sky)', 'Brainglow mind', 'Avatar (initial)', 'Glass card', 'Check list', 'Light button', 'Text button'],
      states: ['Has Brainglow: Accept connects at once through iCloud', 'Not signed in to iCloud: Accept is disabled with "Sign in to iCloud in iPhone Settings to connect"', 'No Brainglow yet: the link opens the App Store page, then this screen after set-up', 'Under 18: "Buddies are for 18+ for now", no Accept', 'Expired: "This invite has expired. Ask Maya for a new one."'],
      interactions: ['Accept shows a toast "You and Maya are buddies" and opens the buddies list. Not now closes; the invite stays valid until it expires.', 'Each person’s sharing defaults to streak, offline glow earned today and activities done together; both can change it later. Nothing from Screen Time is ever shared.'],
      a11y: 'Headline is the first focus. The brain is decorative; the inviter’s name is text.',
      responsive: 'The brain shrinks first; the card scrolls under the pinned buttons.' },
    render: (s) => { const kid = minor(s);
      return `${ui.topbar({ left: 'close', glass: true, clear: true })}
      <div class="scroll over on-scene with-cta stack g4" style="padding-top:${BG.short() ? 84 : 100}px">
        <div class="bd-inviter">${ui.mind(34, 170)}<span class="bd-badge">${face('maya', 'Maya', 40)}</span></div>
        <div class="stack g2 center"><div class="t-title">Maya invited you to be buddies</div><div class="t-body" style="color:rgba(255,255,255,.86)">Cheer each other on and swap scrolling for real life together.</div></div>
        <div class="glasscard stack g3">
          <span class="t-micro">You’ll both share</span>
          ${SEES.map(([, t]) => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
          <div style="height:1px;background:rgba(255,255,255,.22)"></div>
          <div class="row g2" style="align-items:flex-start">${ic('eyeoff', 'sm')}<span class="t-cap">Never shared: your apps, scrolling or unlock time, anything from Screen Time, notes or photos.</span></div>
        </div>
      </div>
      <div class="cta clear">${kid ? '<div class="hint" style="color:#fff">Buddies are for 18+ for now</div>' : ui.btn('Accept invite', { kind: 'light', act: 'bdAccept' })}<button class="btn btn-ghost" style="align-self:center;color:#fff" data-back>Not now</button></div>`; } });
  BG.actions.bdAccept = () => { const s = BG.state; if (!s.buddies.find(b => b.id === 'maya')) s.buddies.unshift(buddy(BG.base(), 'maya')); BG.go('BD-04', 'fade'); BG.toast('You and Maya are buddies'); };

  BG.sheet('bdCheer', (s, p) => { const b = buddy(s, (p && p.p) || s.sel.buddy);
    return `<div class="stack g4"><div class="row g3">${face(b.id, b.name, 40)}<div class="stack g1"><div class="t-head">Cheer ${b.name} on</div><span class="t-cap">Short, kind messages only</span></div></div>
      <div class="chips">${['Proud of you', 'Nice streak!', 'Go you', 'Sleep well', 'Let’s do one together'].map(m => `<button class="chip" data-act="bdCheerSend" data-m="${m}" data-id="${b.id}">${m}</button>`).join('')}</div>
      <div class="t-cap">Cheers arrive as a quiet notification. ${b.name} can turn them off.</div></div>`; });
  BG.actions.bdCheerSend = (el, d) => { BG.haptic('success'); BG.closeSheet(); BG.toast(`Cheer sent to ${buddy(BG.state, d.id).name}`); };
  BG.actions.bdNudge = (el, d) => { const s = BG.state; s.nudged = s.nudged || {}; s.nudged[d.id] = true; BG.refresh(); BG.toast(`Nudge sent: “Fancy an offline hour?”`); };
  BG.actions.bdPick = (el, d) => { BG.state.sel.buddy = d.id; };
  const bdActs = (s, b) => { const nudged = s.nudged && s.nudged[b.id];
    return `<div class="bd-acts">${ui.btn('Cheer', { kind: 'secondary', sm: true, icon: 'heart', sheet: 'bdCheer', data: { 'data-p': b.id } })}${ui.btn(nudged ? 'Nudged today' : 'Nudge', { kind: 'secondary', sm: true, icon: 'bell', act: 'bdNudge', disabled: !!nudged, data: { 'data-id': b.id } })}</div>`; };
  S({ id: 'BD-04', name: 'Your buddies', group: 'Buddies', wf: 'new', demo: { ageRange: '18+' },
    spec: { purpose: 'See how buddies are doing at a glance and send a kind cheer or a gentle nudge.',
      layout: 'Daylight. Top bar with back, "Buddies" and Invite. One card per buddy: brain tile (56 pt) lit by the glow they earned offline today, name, streak, "Earned 24 min offline today", and Cheer and Nudge buttons; the card opens their detail. Then a dashed invite card (n of 5), a Sharing controls row and a caption.',
      components: ['Top bar', 'Buddy card', 'Brainglow mind (tile)', 'Tag', 'Secondary buttons (small)', 'Bottom sheet (cheer presets)', 'List row', 'Toast'],
      states: ['2 buddies (default)', 'Buddy paused sharing: "Taking a break" instead of numbers', 'Buddy hides a field: that line is left out, never "hidden"', 'Nudged today: button reads "Nudged today", disabled until tomorrow', 'No buddies: shows BD-01', 'Offline: cached numbers with "Updated 9:12"'],
      interactions: ['Cheer opens preset kind messages (no free text in v1, so there is nothing to moderate). Nudge sends "Fancy an offline hour?", once a day per buddy.', 'Numbers update when the app opens and every 15 minutes while it is open; no live tracking.', 'Tapping a card opens the buddy detail (BD-05).'],
      a11y: 'Each card reads as one summary ("Maya, 12-day streak, earned 24 minutes offline today") with its buttons after. Brain tiles are decorative.',
      responsive: 'Buttons stack under the text at large sizes; cards grow.' },
    render: (s) => `${ui.topbar({ left: 'back', title: 'Buddies', right: s.buddies.length < 5 ? '<button class="txtbtn" data-sheet="bdInvite">Invite</button>' : '' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        ${s.buddies.map(b => `<div class="card stack g3 bd-card"><button class="row g3" style="text-align:left" data-act="bdPick" data-id="${b.id}" data-go="BD-05" aria-label="${b.name}, ${b.streak}-day streak, earned ${b.earned} minutes offline today. Open">${brainTile(b.earned, 56)}<span class="grow stack g1"><b style="font-weight:600;font-size:16px">${b.name}</b><span class="t-cap">${b.streak}-day streak</span><span class="t-cap">Earned ${b.earned} min offline today</span></span>${ic('chev', 'sm')}</button>${bdActs(s, b)}</div>`).join('')}
        ${s.buddies.length < 5 ? `<button class="card bd-add row g3" data-sheet="bdInvite">${lead('plus')}<span class="grow stack" style="text-align:left"><b style="font-weight:600">Invite a buddy</b><span class="t-cap">${s.buddies.length} of 5</span></span></button>` : ''}
        <div class="list">${ui.row({ lead: lead('eye'), leadBg: LEADBG, title: 'Sharing controls', sub: s.share.paused ? 'Sharing paused' : 'Streak and offline glow today', go: 'BD-07' })}</div>
        <div class="t-cap" style="padding:0 4px">Cheers are short, kind presets. Nudges are limited to one a day per buddy. Buddies never see your apps or anything from Screen Time.</div>
      </div></div>` });

  S({ id: 'BD-05', name: 'Buddy detail', group: 'Buddies', wf: 'new',
    spec: { purpose: 'Side by side with one buddy: both brains, both weeks, and an easy way to do something offline together.',
      layout: 'Daylight. Top bar with back and the buddy’s name. A sky panel with both brains (110 pt) lit by the glow each earned offline today, then both streak week strips labelled. A "Do one together" card with three activity chips and "Suggest to Maya", Cheer and Nudge buttons, and a Sharing row.',
      components: ['Top bar', 'Sky panel', 'Brainglow mind ×2', 'Week strip ×2', 'Card', 'Chips', 'Primary button', 'Secondary buttons', 'List row', 'Toast'],
      states: ['Default', 'Buddy paused sharing: their side shows "Taking a break"', 'Suggestion sent: button reads "Suggested a walk" until tomorrow', 'Both did it: both week strips light today and each gets a quiet "Done together" line'],
      interactions: ['Chips pick the shared activity (Walk, Reading, Cooking). Suggest sends a notification to the buddy; if both finish that activity today, each sees "Done together". It never changes glow or limits.', 'Cheer and Nudge work as on the list.'],
      a11y: 'Each brain is paired with text ("You, 30 minutes earned today. Maya, 24 minutes"). Week strips list days in words.',
      responsive: 'The panel grows taller at large text; chips wrap.' },
    render: (s) => { const b = buddy(s, s.sel.buddy), pick = s.sel.together || 'walk', t = BG.task(pick);
      return `${ui.topbar({ left: 'back', title: b.name })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="on-scene ld-sky bd-panel"><div class="scene">${A.scene('deep')}</div><div class="ld-sky-in stack g3" style="justify-content:flex-start;padding:16px">
          ${twoBrains(s.todayEarned, b.earned, `You · ${s.todayEarned} min today`, `${b.name} · ${b.earned} min today`, 110)}
          <div class="stack g1" style="width:100%"><span class="t-micro">You</span>${ui.weekStrip(s)}</div>
          <div class="stack g1" style="width:100%"><span class="t-micro">${b.name}</span>${ui.weekStrip({ streak: { week: b.week } })}</div>
        </div></div>
        <div class="card stack g3"><div class="row g3">${lead('users')}<div class="grow stack"><b style="font-weight:600">Do one together</b><span class="t-cap">Same activity, wherever you both are</span></div></div>
          <div class="chips">${[['walk', 'Walk'], ['reading', 'Reading'], ['cook', 'Cooking']].map(([id, l]) => `<button class="chip ${pick === id ? 'on' : ''}" data-set="sel.together:${id}">${l}</button>`).join('')}</div>
          <div class="t-cap">${t.dur} min · you each earn ${Math.floor(t.dur / 2)} min of glow</div>
          ${ui.btn(s.suggested ? `Suggested to ${b.name}` : `Suggest to ${b.name}`, { act: 'bdTogether', disabled: !!s.suggested })}</div>
        ${bdActs(s, b)}
        <div class="list">${ui.row({ lead: lead('eye'), leadBg: LEADBG, title: `Sharing with ${b.name}`, go: 'BD-07' })}</div>
      </div></div>`; } });
  BG.actions.bdTogether = () => { const s = BG.state; s.suggested = true; BG.refresh(); BG.toast(`Suggested to ${buddy(s, s.sel.buddy).name}`); };

  S({ id: 'BD-06', name: 'Cheer received', group: 'Buddies', wf: 'new', scene: 'deep', light: true,
    spec: { purpose: 'A buddy’s cheer arrives as a warm, quiet moment, never a demand.',
      layout: 'Lock Screen for the time of day with one Brainglow notification ("Maya cheered you on"). In the app the same cheer shows as a toast.',
      components: ['Lock screen', 'Notification', 'Toast (in app)'],
      states: ['Cheer: "Maya cheered you on: Proud of you"', 'Suggestion: "Maya suggested a walk together today"', 'Nudge: "Maya: Fancy an offline hour?"', 'Cheers turned off: nothing is sent', 'During Sleep Focus: iPhone holds it until morning (the server never learns your wind-down times)'],
      interactions: ['Tapping opens the buddy detail (BD-05) with a toast. Cheers never carry a count or a streak warning.', 'Delivered by push through Apple’s notification service; the message is one of the presets, so no free text is ever shown.'],
      a11y: 'Short text, read as one sentence.',
      responsive: 'System controlled.' },
    render: () => `<div class="lockscreen" style="flex:none"><div class="lsdate">Monday 30 November</div><div class="lstime">${BG.clockOf(BG.state.tod)}</div></div>
      <div class="ld-notes" style="z-index:3">${note('Maya cheered you on', '“Proud of you.” Tap to cheer back.', 'now', 'data-act="bdCheerOpen"')}</div>${lockCtrls}` });
  BG.actions.bdCheerOpen = () => { BG.state.sel.buddy = 'maya'; BG.go('BD-05', 'fade'); BG.toast('Maya cheered you on: Proud of you'); };

  BG.actions.bdRemove = (el, d) => { const b = buddy(BG.state, d.id); BG.dialog({ title: `Remove ${b.name}?`, text: `You’ll stop seeing each other’s streak and glow. ${b.name} isn’t told why.`, actions: [{ label: 'Keep', kind: 'primary', closeSheet: true }, { label: 'Remove', kind: 'danger', act: 'bdRemoveYes', data: { 'data-id': d.id } }] }); };
  BG.actions.bdRemoveYes = (el, d) => { const s = BG.state; s.buddies = s.buddies.filter(b => b.id !== d.id); BG.closeSheet(); BG.refresh(); BG.toast('Buddy removed'); };
  BG.actions.bdReport = (el, d) => { const b = buddy(BG.state, d.id); BG.dialog({ title: `Block and report ${b.name}?`, text: 'They won’t see you or send you cheers. We review every report within 24 hours.', actions: [{ label: 'Cancel', kind: 'primary', closeSheet: true }, { label: 'Block and report', kind: 'danger', act: 'bdReportYes', data: { 'data-id': d.id } }] }); };
  BG.actions.bdReportYes = (el, d) => { const s = BG.state; s.buddies = s.buddies.filter(b => b.id !== d.id); BG.closeSheet(); BG.refresh(); BG.toast('Blocked and reported. Thank you.'); };
  S({ id: 'BD-07', name: 'Sharing controls', group: 'Buddies', wf: 'new',
    spec: { purpose: 'Full control over what buddies see, with pause, remove, and block and report always one tap away. Only activity-based data can be shared; nothing derived from Screen Time (Apple DPLA 3.3.3(P)).',
      layout: 'Daylight. Top bar with back and "Sharing controls". What your buddies see (3 toggle rows: streak, offline glow today, activities done together), Pause sharing (toggle row), Never shared (4 rows, including anything from Screen Time), Your buddies (a row per buddy with Remove and Block), and a caption.',
      components: ['Top bar', 'Section label', 'Toggle row', 'List row', 'Text button', 'Confirm dialog', 'Toast'],
      states: ['All on (default)', 'One off: buddies no longer see that line', 'Paused: buddies see "Taking a break"; cheers still arrive unless turned off', 'No buddies: the Your buddies section says "No buddies yet" with Invite'],
      interactions: ['Toggles apply at once and sync to buddies within a minute.', 'Remove asks once and never tells the buddy why. Block and report removes them, stops invites from them, and sends the report for review within 24 hours (App Store rule 1.2 for user interaction).'],
      a11y: 'Toggles are switches with full labels. Remove and Block are separate buttons with the buddy’s name in their labels.',
      responsive: 'Buddy rows stack their buttons at large text.' },
    render: (s) => { const sh = s.share;
      return `${ui.topbar({ left: 'back', title: 'Sharing controls' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="section-label">What your buddies see</div>
        <div class="list">
          ${ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Your streak', trail: ui.toggle(sh.streak, { set: `share.streak:${!sh.streak}`, label: 'Share your streak' }) })}
          ${ui.row({ lead: lead('sparkle'), leadBg: LEADBG, title: 'Glow earned offline today', sub: 'From your activities only', trail: ui.toggle(sh.glow, { set: `share.glow:${!sh.glow}`, label: 'Share glow earned offline today' }) })}
          ${ui.row({ lead: lead('users'), leadBg: LEADBG, title: 'Activities you do together', trail: ui.toggle(sh.together, { set: `share.together:${!sh.together}`, label: 'Share activities you do together' }) })}
        </div>
        <div class="list">${ui.row({ lead: lead('pause'), leadBg: LEADBG, title: 'Pause sharing', sub: 'Buddies see “Taking a break”', trail: ui.toggle(sh.paused, { set: `share.paused:${!sh.paused}`, label: 'Pause sharing' }) })}</div>
        <div class="section-label">Never shared</div>
        <div class="list plain">${NEVER.map(([i, t]) => ui.row({ lead: lead(i, 'var(--text-2)'), title: t })).join('')}</div>
        <div class="section-label">Your buddies</div>
        <div class="list">${s.buddies.length ? s.buddies.map(b => `<div class="lrow">${face(b.id, b.name, 36)}<span class="tx"><b>${b.name}</b><small>Buddies since November</small></span><span class="trail" style="gap:2px"><button class="txtbtn" style="padding:0 8px" data-act="bdRemove" data-id="${b.id}" aria-label="Remove ${b.name}">Remove</button><button class="txtbtn" style="padding:0 8px;color:var(--error)" data-act="bdReport" data-id="${b.id}" aria-label="Block and report ${b.name}">Block</button></span></div>`).join('') : ui.row({ lead: lead('plus'), leadBg: LEADBG, title: 'No buddies yet', sub: 'Invite a friend', go: 'BD-01' })}</div>
        <div class="t-cap" style="padding:0 4px">Your sharing choices are saved in your iCloud. Delete them any time in Privacy and data.</div>
      </div></div>`; } });

  /* =====================================================================
     PLUS: PURCHASE SHEET AND MANAGEMENT
     ===================================================================== */
  S({ id: 'ST-16', name: 'App Store purchase sheet', group: 'Settings', wf: 'new', kind: 'sheet', under: 'ST-15', sheet: 'plusStore', render: (s) => BG.sheets.plusStore(s),
    spec: { purpose: 'The Apple purchase confirmation for Brainglow Plus. It is drawn by iOS (StoreKit), shown here so the flow can be tested end to end.',
      layout: 'System sheet: app icon, "Brainglow Plus" and the plan, the free trial line, the price after the trial, the first charge date, the Apple Account, the renewal terms, and Confirm with Face ID (or double-click the side button).',
      components: ['System purchase sheet (StoreKit 2)', 'Key-value list', 'Confirm button'],
      states: [`Trial: "${BG.plus.days()} free, then ${BG.PLUS.yearly} per year"`, 'No trial (trial already used or trialDays 0): price and "Subscribe"', 'Ask to Buy (family): "Waiting for approval"; Plus turns on when approved', 'Cancelled: back to the paywall with nothing changed', 'Failed: "The purchase didn’t go through. You weren’t charged."'],
      interactions: ['Brainglow calls Product.purchase(); Apple handles payment, receipts and tax. Plus turns on only after a verified transaction, then Free trial started (ST-18) appears.', 'Payments for Plus always go through Apple In-App Purchase on iPhone (App Store rule 3.1.1); there is no other payment option inside the app.'],
      a11y: 'System sheet; fully accessible by Apple.',
      responsive: 'System controlled.' } });

  BG.actions.plusRefund = () => BG.toast('Apple handles refunds. Opening the request…');
  S({ id: 'ST-17', name: 'Manage Plus', group: 'Settings', wf: 'new', demo: { plan: 'trial' },
    spec: { purpose: 'One place to see the Plus plan, its dates and price, and to manage, restore or get help with it. Cancelling always happens in the App Store.',
      layout: 'Daylight. Top bar with back and "Brainglow Plus". A plan card (brain tile, plan, trial end or renewal date, status tag), a key-value card (plan, price, next charge, billed by), "Manage in App Store", a list (Restore purchases, Change plan, Request a refund, Terms of Use, Privacy Policy) and an info banner.',
      components: ['Top bar', 'Card', 'Brainglow mind (tile)', 'Tag', 'Key-value list', 'Secondary button', 'List row', 'Banner (info)', 'Bottom sheet (legal)', 'Toast'],
      states: [`Trial: "Free trial until ${BG.plus.end()}"`, `Plus yearly: "Renews ${BG.plus.renew(true)}"`, 'Cancelled but still active: "Plus ends on 3 Dec. You won’t be charged again."', 'Billing problem (grace period): "Apple couldn’t take payment. Update it in the App Store to keep Plus."', 'Free: this screen isn’t shown; the row opens the paywall'],
      interactions: ['Manage in App Store opens Apple’s subscription sheet in the app (showManageSubscriptions). Request a refund opens Apple’s refund sheet (beginRefundRequest).', 'Restore purchases syncs with the App Store and shows the result as a toast.', 'Status comes from StoreKit’s current entitlements on the phone and App Store Server Notifications on the server, so it is right on every device.'],
      a11y: 'Dates and price are text. Buttons say exactly where they go ("Opens App Store subscriptions").',
      responsive: 'The key-value card stacks at large text.' },
    render: (s) => { const yr = s.sel.plan !== 'month', trial = s.plan === 'trial';
      return `${ui.topbar({ left: 'back', title: 'Brainglow Plus' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="card row g4">${brainTile(s.balance, 64)}<div class="grow stack g1"><b style="font-weight:600;font-size:16px">Brainglow Plus · ${yr ? 'Yearly' : 'Monthly'}</b><span class="t-cap">${trial ? `Free trial until ${BG.plus.end()}` : `Renews ${BG.plus.renew(yr)}`}</span></div><span class="tag" style="background:var(--primary-soft);color:var(--primary)">${trial ? 'Trial' : 'Active'}</span></div>
        <div class="card"><div class="kv"><span>Plan</span><b>${yr ? 'Yearly' : 'Monthly'}</b><span>Price</span><b>${BG.plus.price(yr)} a ${BG.plus.per(yr)}</b><span>${trial ? 'First charge' : 'Next charge'}</span><b>${trial ? BG.plus.end() : BG.plus.renew(yr)}</b><span>Billed by</span><b>App Store</b></div></div>
        ${ui.btn('Manage in App Store', { kind: 'secondary', act: 'plusManage', icon: 'ext' })}
        <div class="list">
          ${ui.row({ lead: lead('refresh'), leadBg: LEADBG, title: 'Restore purchases', act: 'plusRestore' })}
          ${ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Change plan', sub: 'Yearly or monthly, in the App Store', act: 'plusManage' })}
          ${ui.row({ lead: lead('help'), leadBg: LEADBG, title: 'Request a refund', sub: 'Handled by Apple', act: 'plusRefund' })}
          ${ui.row({ lead: lead('doc'), leadBg: LEADBG, title: 'Terms of Use', sheet: 'legalDoc', data: { 'data-p': 'terms' } })}
          ${ui.row({ lead: lead('shield'), leadBg: LEADBG, title: 'Privacy Policy', sheet: 'legalDoc', data: { 'data-p': 'privacy' } })}
        </div>
        ${ui.banner('info', 'Deleting Brainglow or your data doesn’t cancel Plus. Cancel in Settings › Apple Account › Subscriptions, or with Manage above.')}
      </div></div>`; } });

  /* legal pages: short summaries in the app, full text on the website */
  BG.sheet('legalDoc', (s, p) => {
    const terms = (p && p.p) === 'terms';
    const items = terms
      ? ['Brainglow is a self-help tool, not medical or mental-health treatment.', 'The core app is free. Brainglow Plus is an optional auto-renewing subscription billed by Apple.', 'Apple’s standard licence agreement (EULA) applies, together with these terms.', 'Be kind to buddies. We can remove accounts that abuse cheers, nudges or invites.', 'Glow has no cash value and can’t be bought, sold or transferred.']
      : ['No ads, no tracking across apps, and we never sell your data.', 'Activities, glow and history stay on your iPhone, with an optional encrypted iCloud backup only you can restore.', 'Apple keeps your app choices and usage private, even from us.', 'With an account, we keep only what buddies need: your name, your sharing choices and today’s numbers you chose to share.', 'Download or delete everything any time in Privacy and data.'];
    return `<div class="stack g4"><div class="row g3">${lead(terms ? 'doc' : 'shield')}<div class="stack g1"><div class="t-head">${terms ? 'Terms of Use' : 'Privacy Policy'}</div><span class="t-cap">The short version · updated 30 Nov 2026</span></div></div>
      <div class="stack g3">${items.map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}</div>
      ${ui.btn(`Read the full ${terms ? 'terms' : 'policy'}`, { kind: 'secondary', icon: 'ext', act: 'legalOpen' })}
      <div class="t-cap center">Opens on the Brainglow website, in Safari.</div></div>`;
  });
  BG.actions.legalOpen = () => { BG.closeSheet(); BG.toast('Opens the full page in Safari'); };

  /* =====================================================================
     PRIVACY AND DATA
     ===================================================================== */
  const pvFlip = (key, msg) => (el) => { const p = BG.state.priv; p[key] = !p[key]; BG.refresh(); if (msg) BG.toast(msg(p[key])); };
  BG.actions.pvLock = (el) => { const p = BG.state.priv; p.appLock = !p.appLock; BG.refresh(); BG.toast(p.appLock ? 'App lock on. Face ID when Brainglow opens.' : 'App lock off'); };
  BG.actions.pvCrash = pvFlip('crash', (on) => (on ? 'Crash reports on' : 'Crash reports off'));
  BG.actions.pvCloud = pvFlip('icloud', (on) => (on ? 'iCloud backup on' : 'iCloud backup off. Your data stays on this iPhone only.'));
  BG.actions.pvAnalytics = () => { const s = BG.state; if (minor(s)) return; s.ob.analytics = !s.ob.analytics; BG.refresh(); BG.toast(s.ob.analytics ? 'Thanks. Anonymous stats on.' : 'Anonymous stats off'); };
  S({ id: 'PV-01', name: 'Privacy and data', group: 'Privacy and help', wf: 'new', demo: { ageRange: '18+' },
    spec: { purpose: 'Show plainly where each kind of data lives, give every privacy choice a switch, and make downloading or deleting everything easy to find (App Store rule 5.1.1).',
      layout: 'Daylight. Top bar with back and "Privacy and data". A promise card, then On this iPhone (3 rows), In your iCloud (backup toggle), Shared with buddies (1 row), Security and diagnostics (3 toggles), Your data (Download, Delete), and a Privacy Policy row.',
      components: ['Top bar', 'Card', 'Section label', 'List row', 'Toggle row', 'Bottom sheet (download, legal)', 'Toast'],
      states: ['Adult (default): analytics off, crash reports on, iCloud backup on, app lock off', 'Under 18: analytics off and locked, with "Off for under-18s"; Buddies row says "For 18+ for now"', 'iCloud off or signed out of iCloud: "Backup is off. Your data stays on this iPhone only."'],
      interactions: ['Toggles apply at once with a toast. App lock asks for Face ID when Brainglow opens (PV-02).', 'Download opens the share sheet with a file made on the phone (PV-03). Delete opens the confirmation (PV-04).'],
      a11y: 'Every toggle has a full label and a subtitle saying what it does. Section labels are headings.',
      responsive: 'Rows grow with text; nothing is truncated.' },
    render: (s) => { const p = s.priv, kid = minor(s), n = s.buddies.length;
      return `${ui.topbar({ left: 'back', title: 'Privacy and data' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="card row g3" style="align-items:flex-start">${lead('shield')}<div class="grow stack g1"><b style="font-weight:600">Private by design</b><span class="t-cap">No ads and we never sell your data. Apple keeps your app choices private, even from us.</span></div></div>
        <div class="section-label">On this iPhone</div>
        <div class="list plain">
          ${ui.row({ lead: lead('sparkle'), title: 'Activities, glow and history', sub: 'Stored on this iPhone' })}
          ${ui.row({ lead: lead('lock'), title: 'Which apps you pause', sub: 'Apple keeps these private, even from us' })}
          ${ui.row({ lead: lead('eye'), title: 'Proof photos', sub: 'Never leave this iPhone. Deleted after 24 hours' })}
        </div>
        <div class="section-label">In your iCloud</div>
        <div class="list">${ui.row({ lead: lead('cloud'), leadBg: LEADBG, title: 'iCloud backup', sub: p.icloud ? 'End-to-end encrypted. Only you can restore it' : 'Off. Your data stays on this iPhone only', trail: ui.toggle(p.icloud, { act: 'pvCloud', label: 'iCloud backup' }) })}</div>
        <div class="section-label">Shared with buddies</div>
        <div class="list">${kid ? ui.row({ lead: lead('users'), leadBg: LEADBG, title: 'Buddies', sub: 'For 18+ for now. Nothing is shared' }) : ui.row({ lead: lead('users'), leadBg: LEADBG, title: n ? `${n} buddies` : 'No buddies', sub: s.share.paused ? 'Sharing paused' : 'Streak and offline glow today. Never Screen Time data', go: 'BD-07' })}</div>
        <div class="section-label">Security and diagnostics</div>
        <div class="list">
          ${ui.row({ lead: lead('faceid'), leadBg: LEADBG, title: 'App lock with Face ID', sub: 'Asks for Face ID when Brainglow opens', trail: ui.toggle(p.appLock, { act: 'pvLock', label: 'App lock with Face ID' }) })}
          ${ui.row({ lead: lead('chart'), leadBg: LEADBG, title: 'Share anonymous usage stats', sub: kid ? 'Off for under-18s' : 'Off unless you turn it on. Never your activities', trail: ui.toggle(!kid && s.ob.analytics, { act: 'pvAnalytics', label: 'Share anonymous usage stats', data: kid ? { disabled: true, style: 'opacity:.4' } : {} }) })}
          ${ui.row({ lead: lead('warn'), leadBg: LEADBG, title: 'Crash reports', sub: 'Anonymous. Helps us fix bugs', trail: ui.toggle(p.crash && !kid, { act: 'pvCrash', label: 'Crash reports', data: kid ? { disabled: true, style: 'opacity:.4' } : {} }) })}
        </div>
        <div class="section-label">Your data</div>
        <div class="list">
          ${ui.row({ lead: lead('download'), leadBg: LEADBG, title: 'Download my data', sub: 'A file made on this iPhone', sheet: 'pvExport' })}
          <button class="lrow danger-row" data-go="PV-04" data-mode="modal"><span class="lead" style="background:var(--error-bg);color:var(--error)">${ic('trash')}</span><span class="tx"><b>Delete all my data</b><small>Can’t be undone</small></span><span class="trail">${ic('chev', 'sm')}</span></button>
        </div>
        <div class="list">${ui.row({ lead: lead('doc'), leadBg: LEADBG, title: 'Read the Privacy Policy', sheet: 'legalDoc', data: { 'data-p': 'privacy' } })}</div>
      </div></div>`; } });

  S({ id: 'PV-02', name: 'App lock', group: 'Privacy and help', wf: 'new', scene: 'deep', light: true,
    spec: { purpose: 'With app lock on, nobody can open Brainglow (or end an unlock early, or change settings) without the owner’s Face ID.',
      layout: 'The Home sky for the time of day, dimmed. A brain tile (96 pt), "Brainglow is locked", a Face ID glyph, then "Unlock with Face ID" and "Use passcode" pinned.',
      components: ['Scene (dimmed)', 'Brainglow mind (tile)', 'Face ID glyph', 'Light button', 'Text button'],
      states: ['Waiting: Face ID starts by itself on open', 'Failed: "Try again" with the passcode option', 'No Face ID set up: iPhone passcode', 'Locked out: iPhone handles it'],
      interactions: ['Uses LocalAuthentication on the phone; nothing is sent anywhere. Locks again after 1 minute in the background.', 'Widgets and Live Activities never show activity names while app lock is on.'],
      a11y: 'The button names the method ("Unlock with Face ID"). The glyph is decorative.',
      responsive: 'Centred; scales with text.' },
    render: () => `<div class="pv-dim" aria-hidden="true"></div>
      <div class="scroll over on-scene stack g5" style="padding-top:${BG.short() ? 150 : 210}px;align-items:center;text-align:center">
        ${brainTile(30, 96)}
        <div class="stack g2"><div class="t-title">Brainglow is locked</div><div class="t-body" style="color:rgba(255,255,255,.84)">Unlock to see your glow and settings.</div></div>
        <span class="pv-face">${ic('faceid', 'lg')}</span>
      </div>
      <div class="cta clear">${ui.btn('Unlock with Face ID', { kind: 'light', act: 'pvUnlock', icon: 'faceid' })}<button class="btn btn-ghost" style="align-self:center;color:#fff" data-act="pvUnlock">Use passcode</button></div>` });
  BG.actions.pvUnlock = () => { BG.go('HM-01', 'fade'); BG.toast('Unlocked'); };

  BG.sheet('pvExport', (s) => `<div class="stack g4">
      <div class="row g3"><span class="pv-file">${ic('doc')}</span><div class="grow stack"><b style="font-weight:600">Brainglow data · 30 Nov 2026</b><span class="t-cap">ZIP · JSON and CSV · 48 KB</span></div></div>
      <div class="stack g2">${['Activities, glow and history', 'Goals, settings and streak', 'Your custom activities and buddy sharing choices'].map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
        <div class="row g2 t-cap" style="align-items:flex-start">${ic('info', 'sm')}<span>Not included: your app choices (Apple keeps them private) and proof photos (they never leave this iPhone).</span></div></div>
      <div class="share-row">${[['doc', 'Save to Files'], ['send', 'AirDrop'], ['mail', 'Mail'], ['export', 'More']].map(([i, l]) => `<button data-act="pvShare" data-via="${l}"><span class="share-ic">${ic(i)}</span>${l}</button>`).join('')}</div>
      <div class="t-cap center">Made on this iPhone. Nothing is uploaded to make it.</div></div>`);
  BG.actions.pvShare = (el, d) => { BG.closeSheet(); BG.toast(d.via === 'Save to Files' ? 'Saved to Files' : `Shared with ${d.via}`); };
  S({ id: 'PV-03', name: 'Download my data', group: 'Privacy and help', wf: 'new', kind: 'sheet', under: 'PV-01', sheet: 'pvExport', render: (s) => BG.sheets.pvExport(s),
    spec: { purpose: 'Give people a copy of their data in an open format, free and instantly (data portability under GDPR and India’s DPDP Act).',
      layout: 'Bottom sheet: file card (name, format, size), what is included, what is not and why, share targets (Save to Files, AirDrop, Mail, More), and a note.',
      components: ['Bottom sheet', 'File card', 'Check list', 'Share targets (system share sheet)', 'Toast'],
      states: ['Default', 'Offline: works the same, because everything is on this iPhone'],
      interactions: ['The file is built on the phone in about a second; the system share sheet does the rest.'],
      a11y: 'Share targets are buttons with names; the sheet is a modal dialog.',
      responsive: 'Targets wrap to 2 × 2 at large text.' } });

  /* hold to confirm: 2 seconds, with a fill that drains back if released early */
  S({ id: 'PV-04', name: 'Delete all data', group: 'Privacy and help', wf: 'new',
    spec: { purpose: 'Delete everything from inside the app, on this iPhone and in iCloud, clearly and safely (App Store rule 5.1.1(v) asks this only of apps with accounts; Brainglow offers it anyway), and say plainly that a subscription has to be cancelled separately.',
      layout: 'Full-screen modal, daylight. Close top left. A red-tinted trash tile, the title, "This can’t be undone.", a card listing exactly what is deleted, a warning card about Plus with "Manage subscription", then "Hold to delete" (danger) and "Keep my data" pinned.',
      components: ['Top bar (close)', 'Icon tile', 'Card', 'Check list', 'Banner (warn)', 'Hold-to-confirm button', 'Text button'],
      states: ['Default: "Delete all your data?"', 'Holding: the button fills over 2 s; releasing early drains it', 'Deleting…: spinner; offline: the phone data is deleted now, the iCloud backup as soon as there is a connection', 'Done: PV-05'],
      interactions: ['Hold for 2 s to confirm. With VoiceOver, a double-tap opens a standard confirm dialog instead.', 'Deletes local data and the Brainglow data in iCloud (the private database zones and the buddy share), so buddies lose access at once. There is no Brainglow server, so nothing else is kept.', 'Screen Time access and blocking are removed. Plus is not cancelled by this; Manage subscription opens the App Store sheet.'],
      a11y: 'The button says "Hold to delete" and its hint explains the hold. The warning is a status message, not colour alone.',
      responsive: 'The list scrolls under the pinned buttons (170 pt clear).' },
    render: (s) => `${ui.topbar({ left: 'close' })}
      <div class="scroll with-cta" style="padding-top:104px"><div class="stack g4">
        <span class="pv-trash">${ic('trash', 'lg')}</span>
        <div class="stack g2"><div class="t-title">Delete all your data?</div><div class="t-body" style="color:var(--text-2)">This can’t be undone.</div></div>
        <div class="card stack g3"><span class="t-micro">What’s deleted</span>
          ${['Activities, glow, history and streak', 'Goals, settings and custom activities', 'Your iCloud backup', 'Buddy connections and any invites you sent'].map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
          <div class="t-cap">Blocking stops and your apps open.</div></div>
        ${ui.banner('warn', '<b>Plus isn’t cancelled by this.</b> Cancel it in Settings › Apple Account › Subscriptions. <button class="link" data-act="plusManage">Manage subscription</button>')}
      </div></div>
      <div class="cta"><button class="btn btn-danger hold" data-hold aria-label="Hold to delete" aria-describedby="holdHint"><i class="hold-fill"></i><span>Hold to delete</span></button><div class="hint" id="holdHint" style="margin-top:0">Press and hold for 2 seconds</div><button class="btn btn-ghost" style="align-self:center" data-back>Keep my data</button></div>`,
    mount: (el) => {
      const b = el.querySelector('[data-hold]'); if (!b) return; const fill = b.querySelector('.hold-fill'); let anim = null, done = false;
      const start = (e) => { e.preventDefault(); if (done) return; anim = fill.animate([{ width: getComputedStyle(fill).width }, { width: '100%' }], { duration: BG.state.reduceMotion ? 900 : 2000, fill: 'forwards' }); anim.onfinish = () => { done = true; BG.haptic('rigid'); BG.actions.pvDelete(); }; };
      const stop = () => { if (done || !anim) return; anim.cancel(); fill.animate([{ width: '40%' }, { width: '0%' }], { duration: 240 }); anim = null; };
      b.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, stop));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') BG.dialog({ title: 'Delete everything?', text: 'This can’t be undone.', actions: [{ label: 'Keep my data', kind: 'primary', closeSheet: true }, { label: 'Delete', kind: 'danger', act: 'pvDelete' }] }); });
    } });
  BG.actions.pvDelete = () => { const keep = { tod: BG.state.tod, theme: BG.state.theme, platform: BG.state.platform, reduceMotion: BG.state.reduceMotion }; BG.closeSheet(true); BG.state = Object.assign(BG.base(), keep, { balance: 0, todayEarned: 0, todaySpent: 0, ledger: [], firstRun: true, buddies: [] }); BG.go('PV-05', 'fade'); };

  S({ id: 'PV-05', name: 'Data deleted', group: 'Privacy and help', wf: 'new', scene: 'deep', ambient: 6, light: true, demo: { balance: 0 },
    spec: { purpose: 'Confirm the deletion calmly and leave a clear way to start again.',
      layout: 'Home sky for the time of day. A dark brain (200 pt), "Your data is deleted", one line, a glass card with what to do about Screen Time and Plus, and "Start fresh" pinned.',
      components: ['Scene', 'Brainglow mind (dark)', 'Glass card', 'Light button'],
      states: ['Done', 'Offline: "Your iCloud backup will be deleted as soon as you’re online."'],
      interactions: ['Start fresh goes to the splash and intro. There is no "Are you sure you want to leave?" step.'],
      a11y: 'Headline is the first focus.',
      responsive: 'The brain shrinks on short screens.' },
    render: () => `<div class="scroll over on-scene stack g5 with-cta" style="padding-top:${BG.short() ? 100 : 140}px;align-items:center;text-align:center">
        ${ui.mind(0, 200, { float: false })}
        <div class="stack g2"><div class="t-title">Your data is deleted</div><div class="t-body" style="color:rgba(255,255,255,.86)">Everything is gone from this iPhone and your iCloud.</div></div>
        <div class="glasscard stack g2" style="text-align:left"><div class="check-li">${ic('check', 'sm')}<span>Your apps are open again.</span></div><div class="check-li">${ic('info', 'sm')}<span>Plus, if you had it, is managed in Settings › Apple Account › Subscriptions.</span></div></div>
      </div>
      <div class="cta clear">${ui.btn('Start fresh', { kind: 'light', go: 'SP-01', mode: 'fade' })}</div>` });

  /* =====================================================================
     HELP AND SUPPORT
     ===================================================================== */
  const FAQ = [
    ['Why can’t Brainglow open the app for me?', 'iPhone lets Screen Time apps pause other apps, not open them. When a break starts, go back to the app from your Home Screen.'],
    ['Does Brainglow see what I do in my apps?', 'No. Apple keeps your app choices and usage private, even from us. Brainglow only knows the minutes you spend on a break.'],
    ['What happens to unused glow?', 'It fades after 24 hours, oldest first, so it never piles up into a huge binge.'],
    ['How do I cancel Plus?', 'In Settings › Apple Account › Subscriptions, or from Manage Plus. Deleting the app doesn’t cancel it.'],
    ['Can I use Brainglow if I’m under 18?', 'Yes. Under 13, a parent approves it in Family Sharing. Under 18, buddies and usage stats stay off.'],
  ];
  BG.sheet('hpReport', (s) => `<div class="stack g4"><div class="t-head">Report a problem</div>
      <div class="chips">${['Blocking', 'Glow or timer', 'Wind-down', 'Buddies', 'Plus', 'Something else'].map((c, i) => `<button class="chip ${(s.sel.report || 'Blocking') === c ? 'on' : ''}" data-act="hpCat" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="field"><label for="hpText">What happened?</label><div class="box"><input id="hpText" placeholder="A few words help a lot" aria-label="What happened?"></div></div>
      <div class="row g3"><span class="grow t-cap">Include app version, iOS version and settings. Never your activities or apps.</span>${ui.toggle(!!s.sel.diag, { set: `sel.diag:${!s.sel.diag}`, label: 'Include diagnostics' })}</div>
      ${ui.btn('Send report', { act: 'hpSend', icon: 'send' })}</div>`);
  BG.sheet('hpDiag', (s) => `<div class="stack g4"><div class="t-head">Diagnostics</div>
      <div class="t-cap">What Brainglow can check on this iPhone. Nothing here leaves your phone unless you copy it.</div>
      <div class="list plain">${[['Screen Time access', s.blocking === 'off' ? 'Not allowed' : 'Allowed'], ['Apps paused', `${s.restricted.length}`], ['Wind-down schedule', s.wd && s.wd.on ? 'On' : 'Off'], ['Last shield check', 'Just now, working'], ['Version', 'Brainglow 1.0 (1)']].map(([t, v]) => ui.row({ title: t, val: v })).join('')}</div>
      ${ui.btn('Copy for support', { kind: 'secondary', act: 'hpDiagCopy', icon: 'export' })}</div>`);
  BG.actions.hpDiagCopy = () => { BG.closeSheet(); BG.toast('Copied. Paste it into your email to support.'); };
  BG.actions.hpCat = (el, d) => { BG.state.sel.report = d.c; BG.refreshSheet(); };
  BG.actions.hpSend = () => { BG.closeSheet(); BG.toast('Thanks. Report sent.'); };
  BG.actions.hpMail = () => BG.toast('Opens an email to Brainglow support');
  BG.sheet('hpAck', () => `<div class="stack g4"><div class="t-head">Acknowledgements</div>
      <div class="list plain">${[['Bricolage Grotesque', 'SIL Open Font License 1.1'], ['Instrument Sans', 'SIL Open Font License 1.1'], ['IBM Plex Mono', 'SIL Open Font License 1.1']].map(([t, l]) => ui.row({ title: t, sub: l })).join('')}</div>
      <div class="t-cap">Brainglow is built with Apple’s Screen Time, StoreKit and CloudKit frameworks.</div>${ui.btn('Done', { kind: 'secondary', closeSheet: true })}</div>`);
  S({ id: 'HP-01', name: 'Help and support', group: 'Privacy and help', wf: 'new',
    spec: { purpose: 'Answer the common questions in the app and give a real way to reach a person, report a problem and read the legal pages (App Store rule 1.5 needs a working support contact).',
      layout: 'Daylight. Top bar with back and "Help and support". Common questions (5 expandable rows), a "Take the Home tour again" row (C33), Get in touch (Contact support, Report a problem, Diagnostics: a visible row, never a hidden screen, App Review 2.5.19, C42), Legal (Terms of Use, Privacy Policy, Acknowledgements) and the version line.',
      components: ['Top bar', 'Disclosure rows (FAQ)', 'Section label', 'List row', 'Bottom sheet (report, legal, acknowledgements)', 'Chips', 'Text field', 'Toggle', 'Toast'],
      states: ['Default', 'A question open', 'Report sent: toast', 'Offline: the report is saved and sent later'],
      interactions: ['Questions expand in place (200 ms). Contact support opens Mail with the app version filled in. Report a problem collects a category, a few words and, only if the person turns it on (off by default), diagnostics. Diagnostics shows Screen Time access, paused apps, schedules and the last shield check, with Copy for support.', 'The same support address and the Privacy Policy link appear on the App Store page and the website.'],
      a11y: 'Questions are disclosure buttons with expanded state. Rows say where they go.',
      responsive: 'Answers wrap; rows grow with text.' },
    render: () => `${ui.topbar({ left: 'back', title: 'Help and support' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="section-label">Common questions</div>
        <div class="faq">${FAQ.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary><span>${q}</span>${ic('down', 'sm')}</summary><p>${a}</p></details>`).join('')}</div>
        <div class="list">${ui.row({ lead: lead('home'), leadBg: LEADBG, title: 'Take the Home tour again', sub: 'A quick walk through the main parts', act: 'tourAgain' })}</div>
        <div class="section-label">Get in touch</div>
        <div class="list">
          ${ui.row({ lead: lead('mail'), leadBg: LEADBG, title: 'Contact support', sub: 'We reply within 2 working days', act: 'hpMail' })}
          ${ui.row({ lead: lead('flag'), leadBg: LEADBG, title: 'Report a problem', sub: 'A few words, and diagnostics only if you add them', sheet: 'hpReport' })}
          ${ui.row({ lead: lead('info'), leadBg: LEADBG, title: 'Diagnostics', sub: 'Check that blocking and schedules are working', sheet: 'hpDiag' })}
        </div>
        <div class="section-label">Legal</div>
        <div class="list">
          ${ui.row({ lead: lead('doc'), leadBg: LEADBG, title: 'Terms of Use', sheet: 'legalDoc', data: { 'data-p': 'terms' } })}
          ${ui.row({ lead: lead('shield'), leadBg: LEADBG, title: 'Privacy Policy', sheet: 'legalDoc', data: { 'data-p': 'privacy' } })}
          ${ui.row({ lead: lead('heart'), leadBg: LEADBG, title: 'Acknowledgements', sheet: 'hpAck' })}
        </div>
        <div class="t-cap center" style="padding:6px 0 4px">Brainglow 1.0 (1)</div>
      </div></div>` });
})();
