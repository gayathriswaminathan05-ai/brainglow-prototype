/* Weekly Glow Story and the fresh shield (C19).
   B3: a Sunday recap told as full-screen story pages (GS-00 notification, GS-01 to GS-06), compared only with
   the person's own last week. B4: the restriction shield's subtitle rotates through small, kind things to read.
   No chips or badges: big quiet numerals, plain type, night skies without a sun or moon. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);

  /* ---------- state ---------- */
  const base0 = BG.base;
  BG.base = () => Object.assign(base0(), { story: { ready: true, seen: false, quiet: false }, shieldIdx: 0 });
  if (!BG.state.story) BG.state.story = { ready: true, seen: false, quiet: false };
  if (BG.state.shieldIdx == null) BG.state.shieldIdx = 0;

  /* ---------- the week (demo data; on a phone this is read from the local ledger, never from a server) ---------- */
  const DAYS = [['Mon', 'M', 70], ['Tue', 'T', 95], ['Wed', 'W', 60], ['Thu', 'T', 130], ['Fri', 'F', 85], ['Sat', 'S', 40], ['Sun', 'S', 100]];
  const QUIET = [40, 55, 20, 65, 30, 15, 45];
  const LONG = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const week = (s) => {
    const quiet = s.story && s.story.quiet;
    const days = DAYS.map(([d, l, m], i) => ({ d, l, m: quiet ? QUIET[i] : m }));
    const total = days.reduce((n, x) => n + x.m, 0), last = 540;
    const best = days.reduce((a, b) => (b.m > a.m ? b : a));
    return { range: '23–29 Nov', days, total, last, best, today: days.length - 1,
      fav: quiet ? { cat: 'move', name: 'Walking', min: 95, sessions: 4 } : { cat: 'focus', name: 'Reading', min: 200, sessions: 6 },
      pink: quiet ? { n: 1, when: 'on Thursday' } : { n: 3, when: 'on Monday, Thursday and Sunday' } };
  };
  const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ` ${m} m` : ''}` : `${m} m`; };
  const bigHM = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h}<small>h</small>${m ? `${m}<small>m</small>` : ''}` : `${m}<small>min</small>`; };
  const compare = (w) => {
    const d = w.total - w.last;
    if (d > 0) { const h = Math.floor(d / 60), m = d % 60; return `${h ? `${h} h ${m ? `${m} min ` : ''}` : `${m} min `}more than last week.`; }
    if (d === 0) return 'The same as last week. Steady counts.';
    return 'A quieter week. Rest counts too.';
  };
  const kid = (s) => (BG.isMinor ? BG.isMinor(s) : s.ageRange !== '18+');
  const pals = (s) => (s.buddies && s.buddies.length ? s.buddies.slice(0, 2) : [{ id: 'maya', name: 'Maya', earned: 24 }, { id: 'arjun', name: 'Arjun', earned: 10 }]);
  const perfect = (s) => !!(BG.REEL && BG.reelPerfect && BG.reelPerfect(s) && BG.screens['GR-00']); /* the reel is version 1.1 */
  const pages = (s) => ['GS-01', 'GS-02', 'GS-03', 'GS-04'].concat(kid(s) ? [] : ['GS-05'], perfect(s) ? ['GR-00'] : [], ['GS-06']); /* GR-00: the weekly reel, perfect weeks only (C47) */

  /* ---------- the story frame: progress bars, header, tap zones ---------- */
  const frame = (id, s, bg, body, opts) => {
    const list = pages(s), i = Math.max(0, list.indexOf(id)), still = s.reduceMotion;
    const bars = list.map((p, j) => `<i class="${j < i ? 'done' : j === i ? 'now' : ''}"><b></b></i>`).join('');
    return `<div class="gs ${still ? 'still' : ''} ${(opts && opts.cls) || ''}" data-gs="${id}">
      <div class="gs-bg" aria-hidden="true">${bg}</div>
      <div class="gs-top"><div class="gs-bars" role="progressbar" aria-label="Glow Story, page ${i + 1} of ${list.length}" aria-valuemin="1" aria-valuemax="${list.length}" aria-valuenow="${i + 1}">${bars}</div>
        <div class="gs-head"><span>Your Glow Story · ${week(s).range}</span><button class="iconbtn glass gs-x" data-act="gsClose" aria-label="Close Glow Story">${ic('close')}</button></div></div>
      <div class="gs-tap" aria-hidden="false"><button data-act="gsPrev" aria-label="Previous page"></button><button data-act="gsNext" aria-label="Next page"></button></div>
      <div class="gs-body">${body}</div>
      ${(opts && opts.foot) || ''}
    </div>`;
  };
  const night = () => `<div class="scene">${A.sceneAt('calm', 'night')}</div>`;

  /* shared spec pieces */
  const specBase = (purpose, layout, components, states) => ({
    purpose, layout: layout + ' Story frame: segmented progress bars across the top (one per page), "Your Glow Story · 23–29 Nov" and a glass close button. The left 30% of the screen goes back, the right 70% goes forward.',
    components: ['Story frame (progress bars, close)'].concat(components),
    states: states.concat(['Auto-advance: the current bar fills over 5 s, then the next page opens', 'Held: pressing and holding pauses the bar', 'Reduced motion: no auto-advance and no growing animations; tap to move on']),
    interactions: ['Tap right for the next page, left for the previous one. Swipe down or tap close to leave; the story stays on Home until next Saturday.', 'Each page change plays a selection haptic.', 'Comparisons are only ever with the person’s own last week, never with other people.'],
    a11y: 'Each page is one heading plus a sentence that reads naturally, for example "9 hours 40 minutes offline this week". The bars are a progress bar ("page 1 of 6"). Auto-advance stops while VoiceOver is on; the previous and next zones are labelled buttons.',
    responsive: 'Numerals scale down on small phones (to 72 pt). At the largest text sizes the art shrinks first and the words wrap; nothing is pinned except the share actions on the last page.',
  });

  /* ---------- GS-00 notification ---------- */
  S({ id: 'GS-00', name: 'Glow Story ready (notification)', group: 'Glow Story', wf: 'new', light: true,
    spec: { purpose: 'Tell people their week is ready to look back on, once, on Sunday evening.',
      layout: 'iPhone Lock Screen on Sunday at 6:00 pm (calm sky, no sun or moon): date and time at the top, one Brainglow notification above the flashlight and camera buttons.',
      components: ['Lock screen', 'Notification', 'Brainglow mind (icon)'],
      states: ['Default: "Your Glow Story is ready"', 'A perfect week, version 1.1 only (every day on the streak): title "A perfect week", body "7 days lit. Your Glow Story and reel are ready." (C47)', 'A quieter week: same title, body "Take a look back at your week."', 'Notifications off: not sent; the Home card still appears', 'Under 13: not sent; the story is only on Home'],
      interactions: ['Scheduled locally for Sunday 6:00 pm (no server). Tapping opens the story at the first page. Never repeated, no sound.'],
      a11y: 'Short title and body that read well aloud.', responsive: 'System controlled.' },
    render: (s) => { const w = week(s); return `<div class="scene">${A.sceneAt('calm', 'evening')}</div><div class="on-scene ld-over"><div class="lockscreen" style="position:relative;flex:none;height:auto"><div class="lsdate">Sunday 29 November</div><div class="lstime">6:00</div></div>
      <div class="ld-notes"><button class="nfc ld-note" data-go="GS-01" data-mode="modal"><span class="nfi">${A.mind({ minutes: 50, size: 30, still: true })}</span><span class="grow" style="text-align:left;min-width:0"><span class="row between"><b>Brainglow</b><span>now</span></span><span class="nft" style="display:block">${perfect(s) ? 'A perfect week' : 'Your Glow Story is ready'}</span><span class="nfb" style="display:block">${perfect(s) ? '7 days lit. Your Glow Story and reel are ready.' : w.total >= w.last ? `${hm(w.total)} offline this week. Take a look back.` : 'Take a look back at your week.'}</span></span></button></div>
      <div class="ls-ctrls" aria-hidden="true"><span>${ic('sun', 'sm')}</span><span>${ic('eye', 'sm')}</span></div></div>`; } });

  /* ---------- GS-01 your week in glow ---------- */
  S({ id: 'GS-01', name: 'Glow Story: your week', group: 'Glow Story', wf: 'new', light: true,
    spec: specBase('Open the recap with the one number that matters: time spent offline this week.',
      'Calm night sky (stars, no moon). The brain (220 pt) above the headline "Your week in glow", the week total as a huge numeral (96 pt, h and m set smaller), and one line comparing with last week.',
      ['Brainglow mind', 'Numeral'],
      ['More than last week: "40 m more than last week."', 'Same: "The same as last week. Steady counts."', 'Less: "A quieter week. Rest counts too."']),
    render: (s) => { const w = week(s); return frame('GS-01', s, night(), `
      <div class="gs-art">${A.mind({ minutes: Math.min(90, Math.round(w.total / 8)), size: 220, still: true })}</div>
      <div class="gs-kicker">Your week in glow</div>
      <div class="gs-num" aria-label="${hm(w.total)} offline">${bigHM(w.total)}</div>
      <div class="gs-line">offline, doing real things.</div>
      <div class="gs-sub">${compare(w)}</div>`); },
    mount: (el) => storyMount(el, 'GS-01') });

  /* ---------- GS-02 best day ---------- */
  S({ id: 'GS-02', name: 'Glow Story: best day', group: 'Glow Story', wf: 'new', light: true,
    spec: specBase('Show the shape of the week and celebrate the best day.',
      'Deep indigo night with a low warm glow. "Your brightest day" and the day in large type, its total beneath, then a 7-day chart drawn in light: a soft column per day, the best day glowing amber with its time above it, today outlined.',
      ['Chart (columns of light)', 'Numeral'],
      ['Default: Thursday, 2 h 10 m', 'Best day is today: the outlined column also glows', 'A day with nothing: a short dim stub, never an empty gap']),
    render: (s) => { const w = week(s), max = Math.max.apply(null, w.days.map(d => d.m));
      return frame('GS-02', s, '', `
      <div class="gs-kicker">Your brightest day</div>
      <div class="gs-title">${LONG[w.best.d]}</div>
      <div class="gs-sub" style="margin-top:-4px">${hm(w.best.m)} offline</div>
      <div class="gs-chart" role="img" aria-label="Offline time each day: ${w.days.map(d => `${LONG[d.d]} ${hm(d.m)}`).join(', ')}">
        ${w.days.map((d, i) => `<div class="gs-col ${d === w.best ? 'best' : ''} ${i === w.today ? 'today' : ''}"><span class="gs-val">${d === w.best ? hm(d.m) : ''}</span><i style="height:${Math.max(6, Math.round(150 * d.m / max))}px;animation-delay:${i * 70}ms"></i><span class="gs-day">${d.l}</span></div>`).join('')}
      </div>
      <div class="gs-sub">Today is outlined. Every column is time you gave to real life.</div>`, { cls: 'gs-indigo' }); },
    mount: (el) => storyMount(el, 'GS-02') });

  /* ---------- GS-03 favourite activity ---------- */
  S({ id: 'GS-03', name: 'Glow Story: favourite activity', group: 'Glow Story', wf: 'new', light: true,
    spec: specBase('Reflect back what the person most enjoyed doing offline.',
      'Warm night with an amber glow from below. The activity’s category art very large (156 pt) with a soft halo, "Your favourite" above the activity name in large type, the time spent as a numeral and the number of sessions.',
      ['Category art', 'Numeral'],
      ['Default: Reading, 3 h 20 m across 6 sessions', 'A custom activity: its own name with its category art', 'A tie: the one done most recently']),
    render: (s) => { const w = week(s), f = w.fav; return frame('GS-03', s, '', `
      <div class="gs-cat">${A.cat(f.cat, 156)}</div>
      <div class="gs-kicker">Your favourite</div>
      <div class="gs-title">${f.name}</div>
      <div class="gs-num gs-num-sm" aria-label="${hm(f.min)}">${bigHM(f.min)}</div>
      <div class="gs-sub">across ${f.sessions} sessions this week.</div>`, { cls: 'gs-warm' }); },
    mount: (el) => storyMount(el, 'GS-03') });

  /* ---------- GS-04 pink brain ---------- */
  S({ id: 'GS-04', name: 'Glow Story: pink brain', group: 'Glow Story', wf: 'new', light: true,
    spec: specBase('Celebrate the best moments: every time all 45 bulbs were lit and the brain turned pink.',
      'Night with a soft pink bloom behind a fully lit, pink brain (230 pt). The count as a huge numeral, "times your brain turned pink", and the days.',
      ['Brainglow mind (pink)', 'Numeral'],
      ['Default: 3 times (Monday, Thursday and Sunday)', 'Once: "time your brain turned pink"', 'Never this week: the page shows the brightest the brain got ("38 of 45 bulbs on Thursday") with "Every bulb counts."']),
    render: (s) => { const w = week(s), p = w.pink; return frame('GS-04', s, '', `
      <div class="gs-art">${A.mind({ minutes: 90, size: 230, still: true })}</div>
      <div class="gs-num" aria-label="${p.n} ${p.n === 1 ? 'time' : 'times'}">${p.n}</div>
      <div class="gs-line">${p.n === 1 ? 'time' : 'times'} your brain turned pink</div>
      <div class="gs-sub">All 45 bulbs lit, ${p.when}.</div>`, { cls: 'gs-pink' }); },
    mount: (el) => storyMount(el, 'GS-04') });

  /* ---------- GS-05 buddies (18+) ---------- */
  S({ id: 'GS-05', name: 'Glow Story: buddies', group: 'Glow Story', wf: 'new', light: true,
    spec: specBase('Show the warmth from buddies this week. Cheers only, never their numbers compared with yours.',
      'Teal night. Two buddy brains side by side (96 pt) with their initials, the cheer count as a huge numeral, "cheers from Maya and Arjun" and how many the person sent back.',
      ['Brainglow mind (buddy)', 'Face (initial)', 'Numeral'],
      ['Default: 7 cheers from Maya and Arjun, 5 sent', 'One buddy: one brain', 'No buddies: the page is skipped', 'Under 18: the page is skipped (buddies are 18+)']),
    render: (s) => { const b = pals(s); return frame('GS-05', s, '', `
      <div class="gs-pals">${b.map(p => `<div class="gs-pal">${A.mind({ minutes: p.earned || 20, size: 96, still: true })}<span>${p.name}</span></div>`).join('')}</div>
      <div class="gs-num" aria-label="7 cheers">7</div>
      <div class="gs-line">cheers from ${b.map(p => p.name).join(' and ')}</div>
      <div class="gs-sub">You sent 5 back. Good friends.</div>`, { cls: 'gs-teal' }); },
    mount: (el) => storyMount(el, 'GS-05') });

  /* ---------- GS-06 share card ---------- */
  const card = (s) => { const w = week(s); return `<div class="gs-card" role="img" aria-label="Share card: ${hm(w.total)} offline this week, best day ${LONG[w.best.d]}">
      <div class="gs-card-bg">${A.sceneAt('calm', 'night')}</div>
      <div class="gs-card-in">
        <div class="gs-card-brain">${A.mind({ minutes: Math.min(90, Math.round(w.total / 8)), size: 150, still: true })}</div>
        <div class="gs-card-num">${bigHM(w.total)}</div>
        <div class="gs-card-l">offline this week</div>
        <div class="gs-card-s">Brightest day: ${LONG[w.best.d]}</div>
        <div class="gs-card-mark">${A.mind({ minutes: 90, size: 16, still: true })}<span>Brainglow</span></div>
      </div></div>`; };
  S({ id: 'GS-06', name: 'Glow Story: share', group: 'Glow Story', wf: 'new', light: true,
    spec: Object.assign(specBase('End on something worth keeping or sharing: a beautiful card of the week.',
      'Calm night. "Your week, to keep" above a 9:16 card preview (brain, week total, brightest day, a small Brainglow wordmark). Share (light button) and Done pinned below.',
      ['Share card (9:16)', 'Light button', 'Text button', 'Share sheet'],
      ['Default', 'Shared: success haptic and a toast naming where it went', 'Under 13: Share hidden; Done only']), {
      interactions: ['Share opens the system share sheet with the card as an image (Instagram Stories, Messages, WhatsApp, Save image). The card never includes app names or anything from Screen Time.', 'Done (or swipe down) closes the story and marks it seen; Home then offers "Watch again".', 'The bar on this page does not auto-advance past the end.'] }),
    render: (s) => frame('GS-06', s, night(), `
      <div class="gs-kicker">Your week, to keep</div>
      ${card(s)}`, { cls: 'gs-last', foot: `<div class="gs-foot">${s.ageRange === 'u13' ? '' : ui.btn('Share', { kind: 'light', sheet: 'gsShare', icon: 'export' })}${ui.btn('Done', { kind: 'ghost', act: 'gsDone', cls: 'gs-done' })}</div>` }),
    mount: (el) => storyMount(el, 'GS-06') });

  BG.sheet('gsShare', (s) => `<div class="stack g4">
      <div class="row g3"><div class="gs-thumb">${card(s)}</div><div class="stack g1"><div class="t-head">Share your week</div><span class="t-cap">An image of the card. No app names or Screen Time data, ever.</span></div></div>
      <div class="share-row">${[['Instagram', 'Stories'], ['Messages', 'Messages'], ['WhatsApp', 'WhatsApp']].map(([a, l]) => `<button data-act="gsShared" data-via="${l}"><span class="share-ic">${A.app(a)}</span>${l}</button>`).join('')}<button data-act="gsShared" data-via="save"><span class="share-ic">${ic('download')}</span>Save image</button></div>
    </div>`);
  S({ id: 'GS-07', name: 'Share your week', group: 'Glow Story', wf: 'new', kind: 'sheet', under: 'GS-06', sheet: 'gsShare', render: (s) => BG.sheets.gsShare(s),
    spec: { purpose: 'Share the week card where friends will see it.', layout: 'Bottom sheet: the card as a thumbnail, "Share your week" and a line on what is (and isn’t) in it, then share targets: Stories, Messages, WhatsApp, Save image.',
      components: ['Bottom sheet', 'Share card (thumbnail)', 'Share targets (system share sheet on iPhone)', 'Toast'],
      states: ['Default'], interactions: ['A target hands the image to that app through the system share sheet. Save image saves to Photos (asks permission the first time). Success haptic and a toast.'],
      a11y: 'Targets are labelled buttons. The thumbnail has the same text description as the card.', responsive: 'Targets wrap to two rows at large text sizes.' } });

  /* ---------- behaviour ---------- */
  const at = () => { const c = BG.current(); return c ? c.id : ''; };
  BG.actions.gsNext = () => {
    const s = BG.state, list = pages(s), i = list.indexOf(at());
    if (i < 0) return;
    if (i >= list.length - 1) return; /* the share page stays until Done */
    BG.haptic('selection'); BG.go(list[i + 1], 'fade');
  };
  BG.actions.gsPrev = () => {
    const s = BG.state, list = pages(s), i = list.indexOf(at());
    if (i <= 0) { const el = document.querySelector('.gs.live .gs-bars i.now b'); if (el) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } return; }
    BG.haptic('selection'); BG.go(list[i - 1], 'fade');
  };
  const close = (seen) => { if (seen) BG.state.story.seen = true; BG.go('HM-01', 'tab'); };
  BG.actions.gsClose = () => close(at() === 'GS-06');
  BG.actions.gsDone = () => close(true);
  BG.gs = { frame: (...a) => frame(...a), mount: (...a) => storyMount(...a) };
  BG.actions.gsShared = (el, d) => { BG.closeSheet(); BG.haptic('success'); BG.toast(d.via === 'save' ? 'Saved to Photos' : `Your week is ready in ${d.via}`); };

  /* auto-advance, hold to pause, swipe down to close */
  function storyMount(el, id) {
    const gs = el.querySelector('.gs'); if (!gs) return;
    gs.classList.add('live');
    const bar = gs.querySelector('.gs-bars i.now b');
    if (bar && !BG.state.reduceMotion && id !== 'GS-06' && id !== 'GR-00') { /* the share page and the reel offer wait for a tap */
      bar.addEventListener('animationend', () => { if (at() === id && document.body.contains(gs)) BG.actions.gsNext(); });
    }
    let t0 = 0, y0 = null, held = false;
    const tap = gs.querySelector('.gs-tap');
    tap.addEventListener('pointerdown', (e) => { t0 = Date.now(); y0 = e.clientY; held = false; setTimeout(() => { if (t0 && Date.now() - t0 >= 280) { held = true; gs.classList.add('paused'); } }, 300); });
    const up = (e) => {
      gs.classList.remove('paused');
      if (y0 !== null && e.clientY - y0 > 80) { held = true; close(id === 'GS-06'); }
      t0 = 0; y0 = null;
    };
    tap.addEventListener('pointerup', up); tap.addEventListener('pointercancel', up); tap.addEventListener('pointerleave', () => gs.classList.remove('paused'));
    tap.addEventListener('click', (e) => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
  }

  /* ---------- Home card: the story is ready ---------- */
  const prevExtras = ui.homeExtras;
  ui.homeExtras = (s) => {
    const st = s.story || {};
    const w = week(s);
    const reelNext = st.seen && perfect(s); /* a perfect week: once the story is seen, the card opens the reel (C47) */
    const cardHtml = !st.ready ? '' : `<button class="glasscard gs-home" data-go="${reelNext ? 'GR-01' : 'GS-01'}" data-mode="${reelNext ? 'push' : 'modal'}" aria-label="${reelNext ? 'Watch your week as a reel' : st.seen ? 'Watch your Glow Story again' : 'Your Glow Story is ready'}">
        <span class="gs-home-art" aria-hidden="true">${A.mind({ minutes: Math.min(90, Math.round(w.total / 8)), size: 58, still: true })}</span>
        <span class="grow stack g1" style="text-align:left"><b>${reelNext ? 'Your week, as a reel' : st.seen ? 'Your Glow Story' : 'Your Glow Story is ready'}</b><span class="t-cap">${st.seen ? `Watch again · ${w.range}` : perfect(s) ? 'A perfect week. Your reel is ready.' : `${hm(w.total)} offline this week. Take a look back.`}</span></span>
        <span aria-hidden="true" style="opacity:.7">${ic('chev')}</span></button>`;
    return cardHtml + (prevExtras ? prevExtras(s) : '');
  };

  /* =====================================================================
     B4. A FRESH SHIELD EVERY TIME (SY-01)
     ===================================================================== */
  const POOLS = {
    idea: ['Stretch for two songs.', 'Make a cup of tea and drink it slowly.', 'Step outside and find three clouds.', 'Read one page of a real book.', 'Water a plant. Then yourself.', 'Text a friend to call later tonight.', 'Tidy one small thing nearby.'],
    fact: ['Octopuses have three hearts.', 'A day on Venus is longer than its year.', 'Sea otters hold hands while they sleep.', 'Bananas are berries. Strawberries aren’t.', 'Honey found in ancient tombs was still edible.'],
    poem: ['“What is this life if, full of care, / We have no time to stand and stare.” W. H. Davies', '“Hope is the thing with feathers / That perches in the soul.” Emily Dickinson', '“The world is too much with us; late and soon.” William Wordsworth'],
  };
  const ORDER = ['idea', 'fact', 'poem', 'cheer'];
  /* rotation: one pool after another (idea, fact, poem, buddy cheer), and within a pool the next unseen line. A cheer is only used
     when a buddy shared something in the last 3 hours and the person is 18+ with buddies on; otherwise that turn is skipped. */
  BG.shieldLine = (s, k) => {
    const n = k == null ? (s.shieldIdx || 0) : k;
    const b = (s.buddies || [])[0];
    const cheerOk = !kid(s) && b && b.earned > 0;
    const pools = ORDER.filter(p => p !== 'cheer' || cheerOk);
    const pool = pools[n % pools.length], turn = Math.floor(n / pools.length);
    if (pool === 'cheer') return { pool, text: `${b.name} earned ${b.earned} min offline today.` };
    const list = POOLS[pool]; return { pool, text: list[turn % list.length] };
  };
  BG.actions.shieldNext = () => BG.refresh(); /* the shield moves to the next line every time it is drawn */

  S({ id: 'SY-01-fresh', name: 'Restriction shield, a buddy’s cheer', group: 'System surfaces', wf: 'new', variantOf: 'SY-01', light: true, demo: { shieldIdx: 3 },
    spec: { purpose: 'The same shield as SY-01 on a turn when a buddy’s cheer is fresh: the subtitle carries their news instead of an idea, fact or poem.',
      layout: 'As SY-01: full-screen Dusk, the app icon with a lock, the title, then the subtitle in two short lines: the glow balance and the buddy’s line. Two buttons.',
      components: ['Shield (system)', 'App icon (locked)'],
      states: ['Buddy cheer: "Maya earned 24 min offline today." (good news, never a nudge)', 'Under 18, buddies off or nothing fresh: this turn is skipped and the next pool is used'],
      interactions: ['Same buttons as SY-01. The line is plain text (shields cannot show images or buttons inside the subtitle).'],
      a11y: 'System-rendered; the whole subtitle stays under 110 characters.', responsive: 'System controlled.' },
    render: (s) => BG.screens['SY-01'].render(s) });
})();
