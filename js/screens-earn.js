/* Brainglow · Activities, Wallet and Unlock.
   AC: browse, set up, time and confirm offline activities, then celebrate the glow.
   WL: the brain, today's limits and the ledger.   UN: spend glow on one app for a fixed window.
   Actions are prefixed ac / wl / un so they never clash with other modules. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;

  /* ================= helpers ================= */
  const MINUS = '−';
  const alive = (el) => !!el && document.body.contains(el);
  const liveEl = (sel) => Array.from(document.querySelectorAll(sel)).find(n => !n.closest('.static'));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const acts = (n) => `${n} ${n === 1 ? 'activity' : 'activities'}`;
  const signed = (d) => (d > 0 ? '+' : d < 0 ? MINUS : '') + Math.abs(d);
  const nowLabel = () => { const d = new Date(); const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
  const timeOf = (t) => t.split(', ')[1] || t;
  const backOr = (id, mode) => { const before = BG.current(); BG.back(); if (BG.current() === before) BG.go(id, mode); };
  const tasksIn = (cat, s) => BG.TASKS.filter(t => t.cat === cat).concat(s.custom.filter(t => t.cat === cat));
  const goalScore = (c, s) => c.goals.filter(g => s.goals.includes(g)).length;
  const sessionMin = (k) => Math.floor(Math.min(k.elapsed, k.planned * 60) / 60);
  const CAT_SCENE = { focus: 'room', calm: 'lake', move: 'path', rest: 'night', home: 'dusk', people: 'golden', create: 'dusk' };
  const CAT_DESC = {
    focus: 'Reading, study and deep work, away from the feed.', calm: 'Slow down with breathing, meditation and writing.',
    move: 'Get your body moving, indoors or out.', rest: 'Wind down without a screen before bed.',
    home: 'Chores and cooking that clear your head and your space.', people: 'Time with people who matter, in person or on a call.',
    create: 'Make, draw or play something with your hands.',
  };
  /* which slice of each 366 × 820 scene shows in the 236 pt header band */
  const BAND_TOP = { room: 140, lake: 250, hills: 380, dusk: 380, night: 380, golden: 380, path: 300, deep: 20 };
  const PHRASE = { reading: 'reading', study: 'studying', deep: 'deep work', meditate: 'meditation', breathe: 'breathing', journal: 'journalling', walk: 'walking', stretch: 'stretching', yoga: 'yoga', winddown: 'winding down', chores: 'chores', cook: 'cooking', callfam: 'calling family', friends: 'time with friends', draw: 'drawing', music: 'music practice' };
  const phrase = (t) => PHRASE[t.id] || (/^[A-Z][a-z]/.test(t.name) ? t.name[0].toLowerCase() + t.name.slice(1) : t.name);
  const statement = (t, min) => t.custom ? `I did ${ui.esc(t.name)} for ${min} min` : `I did ${min} min of ${phrase(t)}`;
  /* the kit's earn line, with brain wording for the 90-minute limit */
  const earnLine = (dur, s) => {
    const e = BG.earnFor(dur, s);
    /* the kit's earn box is a fixed 44 pt; let longer, capped copy wrap to two lines */
    let h = ui.earnLine(dur, s).replace('Your brain is fully lit (90 min)', 'Your brain is full. Use some glow to make room');
    if (e.reason === 'jar' && e.got > 0) h = h.replace("without today's limit", `without the ${s.jarCap} min limit`);
    return h;
  };
  const kv = (rows) => `<div class="kv">${rows.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>`;
  /* re-tints kit text tokens so key/value rows and steps read on frosted glass */
  const GLASS_VARS = '--text:#fff;--text-2:rgba(255,255,255,.78);--text-3:rgba(255,255,255,.6);--line:rgba(255,255,255,.2);--line-strong:rgba(255,255,255,.45);--primary:#fff;--on-primary:#1E5A47';
  const DEEP = 'linear-gradient(160deg,#0E1C2A 0%,#1B2F45 55%,#2C3F5E 100%)';
  const glowDot = '<span aria-hidden="true" style="width:10px;height:10px;border-radius:50%;background:var(--amber);box-shadow:0 0 8px var(--amber-glow);flex:none"></span>';
  const dial = (v, act) => `<div class="dial" role="group" aria-label="Duration">
      <button class="step" data-act="${act}" data-d="-5" ${v <= 5 ? 'disabled' : ''} aria-label="5 minutes less">${A.icon('minus')}</button>
      <div class="val" role="status" aria-live="polite"><b>${v}</b><small>minutes</small></div>
      <button class="step" data-act="${act}" data-d="5" ${v >= 60 ? 'disabled' : ''} aria-label="5 minutes more">${A.icon('plus')}</button>
    </div><div class="ticks" aria-hidden="true" style="background-position:${-v * 2.2}px 0"></div>`;
  const glowStrip = (minutes, note) => `<div class="on-scene row g3" style="position:relative;overflow:hidden;border-radius:var(--r-xl);padding:10px 16px 10px 6px;color:#fff;background:${DEEP};box-shadow:var(--e2)">
      <div style="width:100px;flex:none">${ui.mind(minutes, 100, { float: false })}</div>
      <div class="stack g1 grow"><span class="t-micro">Glow in your brain</span><b class="t-num" style="font-size:30px;line-height:34px;font-weight:700;letter-spacing:-.02em">${minutes}<small style="font-size:15px;font-weight:600;margin-left:4px;opacity:.85">min</small></b>${ui.bulbsLine(minutes)}${note ? `<span class="t-cap" style="margin-top:2px">${note}</span>` : ''}</div>
    </div>`;
  /* a frosted disc behind the ring keeps the numerals legible over busy scenes (hills, a window) */
  const ringDisc = (ring, size) => `<div style="position:relative;display:grid;place-items:center"><div aria-hidden="true" style="position:absolute;width:${size - 36}px;height:${size - 36}px;border-radius:50%;background:rgba(12,20,36,.34);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)"></div>${ring}</div>`;
  const glassNote = (text) => `<span class="pill pill-glass" style="font-weight:500;gap:6px;padding:0 12px">${A.icon('hand', 'sm')}${text}</span>`;
  /* 36 pt app icon with a lock badge scaled to the small icon (the kit's badge is sized for 52 pt) */
  const appLockedSm = (a) => A.app(a, { sm: true, locked: true }).replace('class="lk"', 'class="lk" style="width:17px;height:17px;right:-4px;bottom:-4px"');
  const glassClose = (extra) => `<button class="iconbtn glass" data-go="HM-01" data-mode="tab" ${extra || ''} aria-label="Close">${A.icon('close')}</button>`;
  /* static dialog for the gallery previews of AC-11 and UN-07 (live dialogs use BG.dialog) */
  const dialogHTML = (o) => `<div class="scrim" style="animation:none"></div><div class="dialog" role="alertdialog" style="animation:none;color:var(--text)"><div class="t-head">${o.title}</div><p>${o.text}</p><div class="stack g2">${o.actions.map(a => ui.btn(a.label, Object.assign({ kind: a.kind || 'secondary' }, a))).join('')}</div></div>`;
  const DIALOG_UNDER = { 'AC-11': 'AC-09', 'UN-07': 'UN-06' };

  /* module state for one-shot flows */
  let flashEarn = false, focusName = false, crediting = false, celebrated = null, pendingUnlock = null, glowShown = 0;
  const flashMount = (el) => { if (!flashEarn) return; flashEarn = false; const e = el.querySelector('.earn'); if (e && !BG.state.reduceMotion) e.classList.add('flash'); };

  /* ================= AC-01 Activities ================= */
  BG.actions.acPickCat = (el, d) => { BG.state.sel.cat = d.id; };
  BG.actions.acNewDraft = () => { const s = BG.state; const g = BG.GOALS.find(x => x.id === s.goals[0]); s.draft = { name: '', named: false, cat: g ? g.cat : 'create', dur: 30, err: '' }; };
  BG.actions.acNewInCat = () => { BG.state.draft = { name: '', named: false, cat: BG.state.sel.cat, dur: 30, err: '' }; };
  const goalCard = (c, s) => {
    const list = tasksIn(c.id, s);
    const why = c.goals.filter(g => s.goals.includes(g)).map(g => (BG.GOALS.find(x => x.id === g) || {}).name).filter(Boolean);
    return `<button class="card row g3" style="width:100%;text-align:left;padding:14px 14px 14px 12px" data-act="acPickCat" data-id="${c.id}" data-go="AC-02">
        ${A.cat(c.id, 52)}
        <span class="stack g1 grow">
          <b style="font-size:16px;line-height:21px;font-weight:600">${c.name}</b>
          <span class="t-cap" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${acts(list.length)} · ${list.slice(0, 3).map(t => ui.esc(t.name)).join(', ')}</span>
          <span class="row g1 wrap" style="margin-top:4px">${why.map(w => `<span class="tag">${w}</span>`).join('')}</span>
        </span>
        <span style="color:var(--text-3);display:grid">${A.icon('chev', 'sm')}</span>
      </button>`;
  };
  const catTile = (c, s) => `<button class="tile" data-act="acPickCat" data-id="${c.id}" data-go="AC-02"><span class="ti">${A.cat(c.id, 40)}</span><span class="stack g1"><b>${c.name}</b><span class="t-cap">${acts(tasksIn(c.id, s).length)}</span></span></button>`;
  const mineRow = (t, s) => ui.taskRow(t, s).replace(/ <span class="tag"[^>]*>Mine<\/span>/, '');
  const createCard = `<button class="row g3" data-act="acNewDraft" data-go="AC-04" data-mode="modal" style="width:100%;text-align:left;padding:12px 16px;border-radius:var(--r-xl);border:1.5px dashed var(--line-strong);background:transparent">
      <span style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--primary-soft);color:var(--primary);flex:none">${A.icon('plus')}</span>
      <span class="stack grow"><b style="font-size:16px;line-height:21px;font-weight:600">Create your own activity</b><span class="t-cap">Anything offline counts: 2 min lights 1 min of glow</span></span>
    </button>`;
  S({ id: 'AC-01', name: 'Activities', group: 'Activities', wf: 'AC-01', tab: 1,
    spec: { purpose: 'Browse every activity that earns glow, with the categories for the person’s goals first and their own activities close by (U13).',
      layout: 'Daylight. Top bar with a 44 pt + button. 34 pt large title, a today card (earned of 60 with an 8 pt amber meter), then a dashed "Create your own activity" card so creating is visible in the first screenful. "For your goals" heading with the "Ordered by your goals" label, goal categories as full-width cards (52 pt badge, 12 pt gaps). Other categories as a 2-column tile grid (104 pt tiles, 10 pt gaps). "Mine" with custom rows and a dashed Create activity card. 20 pt gutters, 16 pt section spacing, floating tab bar.',
      components: ['Top bar', 'Card', 'Category badge', 'Tag', 'Tiles', 'Section label', 'Task row', 'Meter (amber)', 'Banner (info)', 'Mini bar', 'Tab bar'],
      states: ['Default: goals Focus and Calm put Mind & calm, Focus & learning and Creative & hobbies first', 'Daily limit reached: info banner; rows read "earns 0 today"', 'No custom activities: one line and the Create card', 'Activity or unlock running: mini bar above the tab bar', 'No goals: every category as a tile, with Edit goals'],
      interactions: ['Cards and tiles press to 97% (120 ms, ease-out) and push the category (300 ms, ease-out).', '+ and Create activity open the editor as a modal (380 ms, ease-out).', 'Edit goals reorders categories; nothing is ever hidden or removed.'],
      a11y: 'Cards are buttons whose text reads "Mind & calm, 3 activities, Feel calmer". The order label is read before the cards. The meter has its numbers in text. The tab bar marks Activities with aria-current.',
      responsive: 'Small phones keep 2 tile columns and truncate card previews to one line. At accessibility text sizes tiles become full-width rows and goal tags wrap under the name.' },
    render: (s) => {
      const cats = BG.orderedCats(s);
      const mine = cats.filter(c => goalScore(c, s) > 0), rest = cats.filter(c => goalScore(c, s) === 0);
      const left = Math.max(0, s.earnCap - s.todayEarned);
      const extra = s.task || s.unlock ? 'padding-bottom:168px' : '';
      /* opened from onboarding ("See all categories"): a back arrow returns to setup, and the tab bar stays hidden */
      const cur = BG.current && BG.current(), pushed = !!(cur && cur.id === 'AC-01' && cur.mode === 'push');
      return `${ui.topbar({ left: pushed ? 'back' : undefined, right: `<button class="iconbtn filled" data-act="acNewDraft" data-go="AC-04" data-mode="modal" aria-label="Create activity">${A.icon('plus')}</button>` })}
      <div class="scroll with-tabs" style="padding-top:104px;${extra}"><div class="stack g4">
        <div class="t-hero">Activities</div>
        <div class="card stack g2" style="padding:14px 16px">
          <div class="row between t-body"><span class="row g2">${glowDot}<span>Earned today</span></span><b class="t-num">${s.todayEarned} of ${s.earnCap} min</b></div>
          <div class="meter amber" role="img" aria-label="${s.todayEarned} of ${s.earnCap} minutes earned today"><i style="width:${100 * Math.min(1, s.todayEarned / s.earnCap)}%"></i></div>
          <span class="t-cap">${left ? `${left} min left to earn today · resets at midnight` : 'Today’s glow is all earned · more from midnight'}</span>
        </div>
        ${createCard}
        ${left ? '' : ui.banner('info', '<b>You’ve earned today’s 60 min.</b> Activities still count as offline time. Glow lights up again from midnight.')}
        ${mine.length ? `<div class="stack g1" style="margin-top:6px">
          <div class="row between"><div class="t-head">For your goals</div><button class="txtbtn" style="min-height:32px;padding:0 4px;font-size:14px" data-go="ST-04">Edit goals</button></div>
          <div class="section-label" style="margin:0">Ordered by your goals</div></div>
        <div class="stack g3">${mine.map(c => goalCard(c, s)).join('')}</div>` : `<div class="row between" style="margin-top:6px"><span class="t-cap">Pick goals to put the right categories first.</span><button class="txtbtn" style="min-height:32px;padding:0 4px;font-size:14px" data-go="ST-04">Edit goals</button></div>`}
        <div class="t-head" style="margin-top:8px">${mine.length ? 'All categories' : 'Categories'}</div>
        <div class="tiles">${rest.map(c => catTile(c, s)).join('')}</div>
        <div class="row between" style="margin-top:8px"><div class="t-head">Mine</div><span class="t-cap">${s.custom.length} of 20</span></div>
        ${s.custom.length ? `<div class="list">${s.custom.map(t => mineRow(t, s)).join('')}</div>` : '<div class="t-cap" style="margin:-6px 4px 0">No activities of your own yet. Use Create activity at the top; anything you do offline can count.</div>'}
      </div></div>
      ${pushed ? '' : ui.minibar(s) + ui.tabbar(1)}`;
    } });

  /* ================= AC-02 Category ================= */
  S({ id: 'AC-02', name: 'Category', group: 'Activities', wf: 'AC-02', tab: 1,
    spec: { purpose: 'Show every activity in one category, curated and the person’s own, with what each earns today.',
      layout: 'Top bar: back, 16 pt centred category name, + to create in this category. A header card (64 pt badge, one-line description). "Activities" label with today’s remaining earn on the right, then task rows (60 pt, 36 pt badges). "Mine" rows if any, then a secondary Create button. 20 pt gutters, 16 pt between groups, tab bar.',
      components: ['Top bar', 'Card', 'Category badge', 'Section label', 'Task row', 'Tag (Mine)', 'Banner (info)', 'Secondary button', 'Mini bar', 'Tab bar'],
      states: ['Default', 'Near the daily limit: rows read "earns 5 min today"', 'Daily limit reached: banner, rows read "earns 0 min today"', 'Custom activities in this category: a Mine group'],
      interactions: ['Row press tints the surface (200 ms) and pushes Task detail with that activity and its default duration.', '+ and Create open the editor with this category already chosen.'],
      a11y: 'Rows read name, duration and what it earns today. Mine is a text tag, not colour. Back is first in focus order.',
      responsive: 'Long custom names wrap to two lines; rows grow with text size. The header card stacks the badge above the text at the largest sizes.' },
    render: (s) => {
      const c = BG.CATS.find(x => x.id === s.sel.cat) || BG.CATS[0];
      const cur = BG.TASKS.filter(t => t.cat === c.id), mine = s.custom.filter(t => t.cat === c.id);
      const left = Math.max(0, s.earnCap - s.todayEarned);
      const extra = s.task || s.unlock ? 'padding-bottom:168px' : '';
      return `${ui.topbar({ left: 'back', title: c.name, right: `<button class="iconbtn" data-act="acNewInCat" data-go="AC-04" data-mode="modal" aria-label="Create an activity in ${c.name}">${A.icon('plus')}</button>` })}
      <div class="scroll with-tabs" style="padding-top:110px;${extra}"><div class="stack g4">
        <div class="card row g4" style="padding:16px">${A.cat(c.id, 64)}<div class="stack g1 grow"><b style="font-size:17px;line-height:22px;font-weight:600">${c.name}</b><span class="t-cap">${CAT_DESC[c.id]}</span></div></div>
        ${left ? '' : ui.banner('info', '<b>Today’s 60 min are earned.</b> You can still start anything here. It counts as offline time.')}
        <div class="row between" style="margin:6px 4px 0"><span class="section-label" style="margin:0">Activities</span><span class="t-cap">${left} min left to earn today</span></div>
        <div class="list">${cur.map(t => ui.taskRow(t, s)).join('')}</div>
        ${mine.length ? `<div class="section-label">Mine</div><div class="list">${mine.map(t => ui.taskRow(t, s)).join('')}</div>` : ''}
        ${ui.btn(`Create in ${c.name}`, { kind: 'secondary', icon: 'plus', act: 'acNewInCat', go: 'AC-04', mode: 'modal' })}
      </div></div>
      ${ui.minibar(s)}${ui.tabbar(1)}`;
    } });

  /* ================= AC-03 Task detail ================= */
  BG.actions.acDial = (el, d) => { const s = BG.state; s.sel.dial = clamp((s.sel.dial || BG.task(s.sel.task).dur) + Number(d.d), 5, 60); flashEarn = true; BG.refresh(); };
  BG.actions.acStart = () => {
    const s = BG.state, t = BG.task(s.sel.task);
    if (s.task && s.task.id !== t.id) {
      const r = BG.task(s.task.id);
      BG.dialog({ title: `${ui.esc(r.name)} is still running`, text: `One activity at a time. ${ui.esc(r.name)} is at ${BG.fmt(s.task.elapsed)} of ${BG.fmt(s.task.planned * 60)}.`,
        actions: [{ label: `Go to ${ui.esc(r.name)}`, kind: 'primary', go: 'AC-09', mode: 'modal' }, { label: 'Keep it running', closeSheet: true }] });
      return;
    }
    if (!s.task) { s.task = { id: t.id, planned: clamp(s.sel.dial || t.dur, 5, 60), elapsed: 0, paused: false, done: false, earnedShown: 0 }; BG.haptic('soft'); }
    BG.go('AC-09', 'modal');
  };
  function taskDetail(s) {
    const t = BG.task(s.sel.task), dur = clamp(s.sel.dial || t.dur, 5, 60), e = BG.earnFor(dur, s);
    const running = s.task && s.task.id === t.id;
    const other = s.task && !running ? BG.task(s.task.id) : null;
    const banner = e.dayLeft === 0 ? ui.banner('info', `<b>Today’s ${s.earnCap} min of glow are earned.</b> You can still start. It counts as offline time, and glow lights up again from midnight.`)
      : e.reason === 'day' ? ui.banner('info', `<b>${e.dayLeft} min left to earn today.</b> The rest of this session still counts as offline time.`)
      : e.reason === 'jar' ? ui.banner('info', `<b>Your brain is ${e.jarLeft ? 'nearly ' : ''}full.</b> ${e.jarLeft ? `${e.jarLeft} more min will fit.` : 'Nothing more fits yet.'} <button class="link" data-go="UN-01">Use time first</button>`)
      : other ? ui.banner('info', `<b>${ui.esc(other.name)} is running.</b> One activity at a time.`) : '';
    return `${ui.topbar({ left: 'back', clear: true, glass: true })}
      <div class="scroll with-cta" style="padding-top:0">
        <div style="position:relative;height:236px;margin:0 -20px;overflow:hidden" aria-hidden="true">
          <div class="scene" style="inset:auto;top:-${BAND_TOP[t.scene] || 300}px;left:0;right:0;height:820px">${A.scene(t.scene)}</div>
        </div>
        <div class="stack g5" style="position:relative;margin:-28px -20px 0;padding:0 20px;background:var(--bg);border-radius:28px 28px 0 0">
          <div style="position:absolute;top:-34px;left:20px;border-radius:20px;line-height:0;box-shadow:0 0 0 4px var(--bg),var(--e2)">${A.cat(t.cat, 64)}</div>
          <div class="stack g2" style="padding-top:44px">
            <div class="row g2 wrap"><span class="tag">Self-reported</span><span class="tag">${BG.catName(t.cat)}</span>${t.custom ? '<span class="tag">Mine</span>' : ''}</div>
            <div class="t-title">${ui.esc(t.name)}</div>
            <div class="t-cap">Suggested ${t.dur} min. Every 2 minutes offline lights 1 minute of glow.</div>
          </div>
          ${banner}
          <div class="card stack g3">
            <div class="row between"><span class="t-micro">How long</span><span class="t-cap">5 to 60 min</span></div>
            ${dial(dur, 'acDial')}
            ${earnLine(dur, s)}
          </div>
          <div class="card">${kv([['Left to earn today', `${e.dayLeft} of ${s.earnCap} min`], ['Brain holds', `${s.balance} of ${s.jarCap} min`], ['Glow fades', '24 h after earning']])}</div>
          <div class="t-cap center">Timer plus your word. No photos, ever.</div>
        </div>
      </div>
      <div class="cta">${running ? ui.btn('Back to the timer', { go: 'AC-09', mode: 'modal', icon: 'clock' }) : ui.btn(`Start · ${dur} min`, { act: 'acStart', icon: 'play' })}</div>`;
  }
  const taskSpec = { purpose: 'Set the duration and see exactly what it will earn today before starting, so limits never surprise anyone at the reward moment (U2).',
    layout: 'A 236 pt illustration band from the activity’s scene runs full-bleed under a clear top bar with a glass back button. A daylight sheet overlaps it by 28 pt (28 pt radius) with the 64 pt category badge on its edge. Tags, 26 pt title and a caption, then the dial card (56 pt steppers, 48 pt numerals, tick ruler, 44 pt earn preview), a key/value card and a footnote. Start pinned 34 pt above the home indicator. 20 pt gutters, 20 pt between blocks.',
    components: ['Top bar (clear, glass back)', 'Scene band', 'Category badge', 'Tag (Self-reported)', 'Duration dial', 'Earn preview', 'Key/value list', 'Banner (info)', 'Primary button'],
    states: ['Default: 20 min earns 10', 'Near the limit (55 of 60 earned): earns 5 today, banner explains', 'Daily limit reached: earns 0 today, Start still allowed', 'Brain nearly full: only what fits, with Use time first', 'Another activity running: Start opens a one-at-a-time dialog', 'This activity running: Back to the timer'],
    interactions: ['− and + step 5 min between 5 and 60; the numeral changes instantly, the tick ruler slides 11 pt per step and the earn preview flashes amber (500 ms, ease-out).', 'Steppers disable at 5 and 60.', 'Start sets the timer and opens it as a full-screen modal (380 ms, ease-out).'],
    a11y: 'The dial is a group; − and + say "5 minutes less/more" and the value is a polite live region. The earn preview is announced when it changes. The band is decorative.',
    responsive: 'Small phones shrink the band to 160 pt; − and + stay 56 pt. At large text the key/value rows stack key above value.' };
  S({ id: 'AC-03', name: 'Task detail', group: 'Activities', wf: 'AC-03', light: true, spec: taskSpec, render: taskDetail, mount: flashMount });
  S({ id: 'AC-03-near', name: 'Task detail, near the limit', group: 'Activities', wf: 'AC-03', variantOf: 'AC-03', light: true, demo: { todayEarned: 55 }, spec: taskSpec, render: taskDetail, mount: flashMount });
  S({ id: 'AC-03-limit', name: 'Task detail, daily limit reached', group: 'Activities', wf: 'AC-03', variantOf: 'AC-03', light: true, demo: { todayEarned: 60 }, spec: taskSpec, render: taskDetail, mount: flashMount });

  /* ================= AC-04 Create activity =================
     The name starts as the chosen category's name and follows the category until the person types their own.
     A custom name is optional; an empty name falls back to the category name. */
  const autoName = (s, cat) => {
    const base = BG.catName(cat); let name = base, n = 2;
    while (s.custom.some(t => t.name === name)) name = `${base} ${n++}`;
    return name;
  };
  const draftValue = (s) => s.draft.named ? s.draft.name : autoName(s, s.draft.cat);
  const draftHelp = (s) => s.draft.named ? 'Only you see this name. It stays on your phone.' : `We’ll call it “${autoName(s, s.draft.cat)}”. Type your own name if you like.`;
  BG.actions.acDraftName = (el, v) => {
    const d = BG.state.draft; d.name = v; d.named = v.trim().length > 0;
    const f = el.closest('.field'); const c = f.querySelector('[data-count]');
    c.textContent = `${v.length}/40`; c.style.color = v.length > 40 ? 'var(--error)' : '';
    if (d.err === 'long' && v.length <= 40) { d.err = ''; f.classList.remove('bad'); el.setAttribute('aria-invalid', 'false'); }
    if (!d.err) f.querySelector('[data-help]').textContent = d.named ? 'Only you see this name. It stays on your phone.' : `Leave it empty to use “${autoName(BG.state, d.cat)}”.`;
  };
  BG.actions.acDraftDial = (el, dd) => { const d = BG.state.draft; d.dur = clamp(d.dur + Number(dd.d), 5, 60); flashEarn = true; BG.refresh(); };
  BG.actions.acSave = () => {
    const s = BG.state, d = s.draft, typed = d.named ? d.name.replace(/[<>]/g, '').trim() : '';
    const name = typed || autoName(s, d.cat);
    const err = name.length > 40 ? 'long' : s.custom.length >= 20 ? 'limit' : '';
    if (err) { d.err = err; focusName = err !== 'limit'; BG.refresh(); return; }
    const id = 'c' + Date.now().toString(36);
    s.custom.push({ id, name, cat: d.cat, dur: d.dur, custom: true, scene: CAT_SCENE[d.cat] || 'dusk', pose: 'idle' });
    s.sel.task = id; s.sel.dial = d.dur;
    s.draft = { name: '', named: false, cat: d.cat, dur: 30, err: '' };
    BG.go('AC-03', 'replace');
    BG.toast(`Saved in ${BG.catName(d.cat)}`);
  };
  BG.actions.acClose = () => {
    if (BG.state.draft.named && BG.state.draft.name.trim()) BG.dialog({ title: 'Discard this activity?', text: 'What you’ve typed won’t be saved.', actions: [{ label: 'Keep editing', kind: 'primary', closeSheet: true }, { label: 'Discard', kind: 'danger', act: 'acDiscard' }] });
    else backOr('AC-01', 'tab');
  };
  BG.actions.acDiscard = () => { const s = BG.state; s.draft = { name: '', named: false, cat: s.draft.cat, dur: 30, err: '' }; BG.closeSheet(true); backOr('AC-01', 'tab'); };
  function createRender(s) {
    const d = s.draft, val = draftValue(s), len = val.length, bad = d.err === 'long';
    const help = d.err === 'long' ? `Keep it to 40 characters. This one has ${len}.` : draftHelp(s);
    return `${ui.topbar({ left: `<button class="iconbtn" data-act="acClose" aria-label="Close">${A.icon('close')}</button>`, title: 'New activity' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g5">
        ${d.err === 'limit' ? ui.banner('error', `<b>You have ${s.custom.length} activities, the most you can keep.</b> Archive one to add another. Its history and glow stay.`) : ''}
        <div class="field ${bad ? 'bad' : ''}">
          <div class="row between"><label>Name <span class="opt">(optional)</span></label><span class="count" data-count ${len > 40 ? 'style="color:var(--error)"' : ''}>${len}/40</span></div>
          <div class="box"><input data-input="acDraftName" data-auto="${d.named ? '' : '1'}" value="${ui.esc(val)}" placeholder="${ui.esc(autoName(s, d.cat))}" autocomplete="off" aria-label="Name, optional" aria-describedby="draftHelp" aria-invalid="${bad}"></div>
          <span class="help" id="draftHelp" data-help ${bad ? 'role="alert"' : ''}>${help}</span>
        </div>
        <div class="field"><label>Category</label>
          <div class="chips" role="radiogroup" aria-label="Category">${BG.CATS.map(c => `<button class="chip ${c.id === d.cat ? 'on' : ''}" role="radio" aria-checked="${c.id === d.cat}" data-set="draft.cat:${c.id}" style="padding:0 14px 0 6px">${A.cat(c.id, 28)}${c.name}</button>`).join('')}</div>
        </div>
        <div class="card stack g3">
          <div class="row between"><span class="t-micro">Duration</span><span class="t-cap">5 to 60 min</span></div>
          ${dial(d.dur, 'acDraftDial')}
          ${earnLine(d.dur, s)}
        </div>
        <div class="t-cap">Same rule as every activity: 2 min offline lights 1 min of glow. Self-reported, no photos.</div>
      </div></div>
      <div class="cta">${ui.btn('Save activity', { act: 'acSave' })}</div>`;
  }
  const createMount = (el) => {
    flashMount(el);
    const i = el.querySelector('input[data-input="acDraftName"]');
    /* tapping a pre-filled name selects it, so typing replaces it in one go */
    if (i) i.addEventListener('focus', () => { if (i.dataset.auto) { i.select(); delete i.dataset.auto; } });
    if (focusName) { focusName = false; if (i) i.focus({ preventScroll: true }); }
  };
  const createSpec = { purpose: 'Add your own offline activity on one screen. Pick a category and the name fills itself in; a custom name is optional. It earns under the same rule as curated ones, with no way to raise the reward (U12, BR-12).',
    layout: 'Modal, daylight. Top bar: × and the 16 pt title "New activity". The Name field first, marked "(optional)" (52 pt box, mono counter, 12.5 pt help line), then the category options below it as suggestions (40 pt, 28 pt badges, 8 pt gaps, wrapping; C24 moved the name to the top), a duration card (dial plus 44 pt earn preview), a rule footnote. Save pinned. 20 pt gutters, 20 pt between fields.',
    components: ['Top bar', 'Chips (single choice)', 'Category badge', 'Text field with counter (optional)', 'Duration dial', 'Earn preview', 'Banner (error)', 'Primary button', 'Confirm dialog', 'Toast'],
    states: ['Default: category from the top goal, name pre-filled with the category name ("Creative & hobbies"), 30 min', 'Category changed before typing: the name follows the new category', 'Custom name typed: the name stays when the category changes', 'Name cleared: the help line says the category name will be used', 'Duplicate default: a number is added ("Creative & hobbies 2")', 'Errors on Save: over 40 characters, 20 activities already', 'Saved: Task detail for the new activity with a toast'],
    interactions: ['Choosing a category fills Spruce (200 ms) and, until the person types, swaps the pre-filled name. Tapping the pre-filled name selects it, so typing replaces it at once.', 'Save works with no typing at all. Errors appear on Save, not while typing; the field ring turns red, the help line explains, focus moves to the name.', 'Save replaces the editor with the new activity’s Task detail and toasts "Saved in Creative & hobbies" (340 ms spring). × asks "Discard this activity?" only if a custom name was typed.'],
    a11y: 'The field is labelled "Name, optional" and linked to its help line, which says which name will be used. Chips are a radio group with aria-checked. There is no reward or ratio field to explain.',
    responsive: 'Save rides above the keyboard while the form scrolls under it. Chips wrap to more rows at large text; the dial keeps 56 pt steppers.' };
  S({ id: 'AC-04', name: 'Create activity', group: 'Activities', wf: 'AC-04', spec: createSpec, render: createRender, mount: createMount });
  S({ id: 'AC-04-errors', name: 'Create activity, name too long', group: 'Activities', wf: 'AC-04', variantOf: 'AC-04', demo: { draft: { name: 'Practising scales and the new song on guitar', named: true, cat: 'create', dur: 30, err: 'long' } }, spec: createSpec, render: createRender, mount: createMount });

  /* ================= AC-09 Activity timer ================= */
  const TIMER_IDS = ['AC-09', 'AC-10', 'AC-09-done', 'AC-11'];
  const timerScene = (s) => BG.task(s.task ? s.task.id : s.sel.task).scene;
  BG.actions.acPause = () => { const k = BG.state.task; if (!k || k.done) return; k.paused = !k.paused; BG.haptic('soft'); BG.refresh(); };
  BG.actions.acFinish = () => { const k = BG.state.task; if (k) k.paused = true; };
  const cancelDialog = (s) => {
    const k = s.task, got = k ? BG.earnFor(sessionMin(k), s).got : 0;
    return { title: 'Cancel this session?', text: `This session earns 0 min.${k && k.elapsed >= 300 && got ? ` To keep your ${got} min of glow, finish instead.` : ''}`,
      actions: [{ label: 'Keep going', kind: 'primary', act: 'acDlgKeep' }, { label: 'Cancel session', kind: 'danger', act: 'acCancel' }] };
  };
  BG.actions.acCancelAsk = () => BG.dialog(cancelDialog(BG.state));
  BG.actions.acCancel = () => { BG.state.task = null; BG.closeSheet(true); backOr('AC-03', 'fade'); BG.toast('Session cancelled'); };
  BG.actions.acDlgKeep = () => { BG.closeSheet(true); const c = BG.current(); if (c && DIALOG_UNDER[c.id]) BG.go(DIALOG_UNDER[c.id], 'replace'); };
  function timerRender(s) {
    const k = s.task || { id: s.sel.task, planned: s.sel.dial, elapsed: 0, paused: false };
    const t = BG.task(k.id), total = k.planned * 60, sec = Math.min(k.elapsed, total);
    const e = BG.earnFor(Math.floor(sec / 60), s);
    const done = !!k.done, paused = !!k.paused && !done, canFinish = sec >= 300;
    const none = e.got === 0 && (e.dayLeft === 0 || e.jarLeft === 0), capped = e.got < e.raw;
    const sub = none ? (e.jarLeft === 0 ? 'Your brain is full. This still counts as offline time.' : 'Today’s glow is all earned. This still counts as offline time.')
      : capped ? (e.reason === 'jar' ? 'Your brain is full now. The rest still counts as offline time.' : 'Today’s limit reached. The rest still counts as offline time.')
      : done ? 'Ready to add when you confirm' : paused ? 'Paused time doesn’t count' : '1 min of glow for every 2 min offline';
    const head = none ? '<b style="font-size:17px;line-height:22px">Offline time, counted</b>'
      : `<b style="font-size:17px;line-height:22px">+<span data-bind="taskEarned" data-glow-num style="display:inline-block">${e.got}</span> min of glow so far</b>`;
    const inner = `<b data-bind="taskTime">${BG.fmt(sec)}</b><span class="t-cap" style="margin-top:2px">${done ? 'Time’s up' : paused ? 'Paused' : `of ${BG.fmt(total)}`}</span>`;
    const finish = (kind) => ui.btn(canFinish ? 'Finish' : 'Finish at 5:00', { kind, act: 'acFinish', go: 'AC-14', disabled: !canFinish, data: { 'data-finish': true } });
    const actions = done
      ? `<button class="btn btn-light" data-act="acFinish" data-go="AC-14" style="box-shadow:0 0 0 6px rgba(255,255,255,.18),0 14px 30px -12px rgba(0,0,0,.55)">${A.icon('check')}<span>Finish</span></button>`
      : `<div class="btn-row">${paused ? ui.btn('Resume', { kind: 'light', act: 'acPause', icon: 'play' }) + finish('glass') : ui.btn('Pause', { kind: 'glass', act: 'acPause', icon: 'pause' }) + finish('light')}</div>`;
    return `${ui.topbar({ left: `<button class="iconbtn glass" data-go="HM-01" data-mode="tab" aria-label="Minimise. The timer keeps running">${A.icon('down')}</button>`, clear: true, title: ui.esc(t.name) })}
      <div class="scroll over on-scene with-cta" data-timer style="padding-top:${BG.short() ? 92 : 112}px"><div class="stack g5" style="align-items:center">
        ${s.skin === 'future' && ui.hourglass ? ui.hourglass(sec / total, inner, { bind: 'hg', live: !paused && !done, paused, smile: true }) : ringDisc(ui.ring(sec / total, inner, BG.fit(244)), BG.fit(244))}
        <div class="glasscard row g3" style="align-self:stretch;padding:12px 16px 12px 8px">
          <div data-mind-slot style="width:112px;flex:none">${ui.mind(s.balance + e.got, 112, { charging: !paused && !done && !none && !capped, float: false })}</div>
          <div class="stack g1 grow" aria-live="polite">${head}<span class="t-cap" data-glow-sub>${sub}</span></div>
        </div>
        ${glassNote('Self-reported · keeps running if you leave')}
      </div></div>
      <div class="cta clear">${actions}<button class="txtbtn" style="align-self:center" data-act="acCancelAsk">Cancel session</button></div>`;
  }
  function timerMount(el, s) {
    const k = s.task; if (!k) return;
    glowShown = BG.earnFor(sessionMin(k), s).got;
    const fin = el.querySelector('[data-finish]'); if (!fin || !fin.disabled) return;
    const iv = setInterval(() => {
      if (!alive(el)) return clearInterval(iv);
      const t = BG.state.task;
      if (t && t.elapsed >= 300) { fin.disabled = false; fin.lastElementChild.textContent = 'Finish'; clearInterval(iv); }
    }, 250);
  }
  /* a new glow minute: fly a light from the ring into the brain, then pop the charging bulb */
  function onGlowMinute() {
    const s = BG.state, k = s.task; if (!k) return;
    const el = liveEl('[data-timer]'); if (!el) return;
    const e = BG.earnFor(sessionMin(k), s);
    const slot = el.querySelector('[data-mind-slot]'), ring = el.querySelector('.ring, .hg svg'), sub = el.querySelector('[data-glow-sub]');
    if (e.got > glowShown) {
      glowShown = e.got;
      const total = s.balance + e.got;
      const light = () => {
        if (!alive(slot)) return;
        slot.innerHTML = ui.mind(total, 112, { charging: !k.paused && e.got === e.raw, float: false });
        const b = slot.querySelectorAll('.bulb')[clamp(Math.floor((total - 1) / 10), 0, 8)];
        if (b && !s.reduceMotion) b.classList.add('bulb-pop');
        const n = el.querySelector('[data-glow-num]'); if (n) { n.classList.remove('count-pop'); void n.offsetWidth; n.classList.add('count-pop'); }
      };
      if (s.reduceMotion) light(); else BG.fly(ring, slot, 1, { dur: 760 }).then(light);
    } else if (e.got < e.raw && sub) {
      sub.textContent = e.reason === 'jar' ? 'Your brain is full now. The rest still counts as offline time.' : 'Today’s limit reached. The rest still counts as offline time.';
    }
  }
  const GLOW_MINUTE = 'firefly'; /* event name emitted by the core demo clock for each new glow minute */
  BG.on((type) => {
    const cur = BG.current(); if (!cur) return;
    if (type === GLOW_MINUTE && TIMER_IDS.includes(cur.id)) onGlowMinute();
    if (type === 'taskDone' && TIMER_IDS.includes(cur.id)) BG.refresh();
    if (type === 'unlockEnd') {
      if (cur.id === 'UN-06' || cur.id === 'UN-07') BG.go('UN-08', 'replace');
      else if (['AC-01', 'AC-02', 'WL-01', 'UN-01'].includes(cur.id)) BG.refresh();
    }
  });
  const timerSpec = { purpose: 'Time the offline activity and make the 2:1 rule visible as it happens.',
    layout: 'Full-screen modal over the activity’s scene with a bottom fade. Clear top bar: glass ⌄ (minimise) and the activity name. 244 pt ring (12 pt stroke, 52 pt numerals) centred 112 pt from the top; a glass card with a 112 pt brain and the glow count; a self-reported note. Pause and Finish side by side (54 pt, 10 pt gap), Cancel session as a text button, 34 pt above the home indicator.',
    components: ['Top bar (clear, glass)', 'Timer ring', 'Brainglow mind (sm, charging)', 'Glass card', 'Glass button', 'Light button', 'Text button', 'Confirm dialog (AC-11)'],
    states: ['Running: next bulb charging, Finish reads "Finish at 5:00" until 5 minutes', 'Paused (AC-10): ring still, Resume is primary, "Paused time doesn’t count"', 'Time’s up: ring full, Finish alone and highlighted', 'Limit reached mid-task: the brain rests and the caption says why', 'Nothing left to earn today: "Offline time, counted"'],
    interactions: ['The ring advances with a 900 ms linear transition each tick (demo: 1 s = 1 min).', 'Every 2 timer minutes a 12 pt light flies from the ring into the brain (760 ms, cubic-bezier(.3,.7,.3,1)); the charging bulb then pops (600 ms spring) and the count pops (420 ms). Only glow that will be credited is shown.', 'At the planned time a haptic plays and the screen switches to Time’s up with Finish highlighted.', 'Finish pushes Did you do it?; Cancel opens "This session earns 0 min"; ⌄ minimises to Home with the mini bar.'],
    a11y: 'Progress is announced every 5 minutes, not every tick. The glow caption is a polite live region. Disabled Finish says when it unlocks. Reduced motion: no flying light, the brain and number update in place.',
    responsive: 'Small phones: ring 200 pt and the brain card under it. Large text: Pause and Finish stack; the ring shrinks before text is cut.' };
  const timerDemo = { task: { id: 'reading', planned: 20, elapsed: 720, paused: false, done: false, earnedShown: 6 } };
  S({ id: 'AC-09', name: 'Activity timer', group: 'Activities', wf: 'AC-09', scene: timerScene, ambient: 6, fade: true, light: true, demo: timerDemo, spec: timerSpec, render: timerRender, mount: timerMount });
  S({ id: 'AC-10', name: 'Activity timer, paused', group: 'Activities', wf: 'AC-10', variantOf: 'AC-09', scene: timerScene, ambient: 6, fade: true, light: true,
    demo: { task: { id: 'reading', planned: 20, elapsed: 720, paused: true, done: false, earnedShown: 6 } }, spec: timerSpec, render: timerRender, mount: timerMount });
  S({ id: 'AC-09-done', name: 'Activity timer, time’s up', group: 'Activities', wf: 'AC-09', variantOf: 'AC-09', scene: timerScene, ambient: 6, fade: true, light: true,
    demo: { task: { id: 'reading', planned: 20, elapsed: 1200, paused: true, done: true, earnedShown: 10 } }, spec: timerSpec, render: timerRender, mount: timerMount });
  S({ id: 'AC-11', name: 'Cancel session', group: 'Activities', wf: 'AC-11', variantOf: 'AC-09', scene: timerScene, ambient: 6, fade: true, light: true, demo: timerDemo,
    spec: { purpose: 'Make sure cancelling is intended, because a cancelled session earns nothing.',
      layout: 'Centred dialog (28 pt side margins, 24 pt radius) over the timer and a 42% scrim: 20 pt title, one line, two 48 pt stacked buttons.',
      components: ['Confirm dialog', 'Primary button', 'Danger button', 'Toast'],
      states: ['Under 5 minutes: "This session earns 0 min."', 'From 5 minutes: adds "To keep your 6 min of glow, finish instead."'],
      interactions: ['Dialog pops in (300 ms spring). Keep going closes it; the timer never stopped. Cancel session returns to where the timer started with a "Session cancelled" toast; nothing flies away and the balance is unchanged.'],
      a11y: 'alertdialog; focus starts on Keep going, the safe choice. Escape or tapping the scrim keeps going.',
      responsive: 'Buttons stay stacked; the text wraps at large sizes.' },
    render: (s) => timerRender(s) + dialogHTML(cancelDialog(s)) });

  /* ================= AC-14 Did you do it? ================= */
  BG.actions.acKeepGoing = () => {
    const k = BG.state.task; if (k && !k.done) k.paused = false;
    const before = BG.current(); BG.back(); if (BG.current() === before) BG.go('AC-09', 'modal');
  };
  BG.actions.acDidIt = (el) => {
    const s = BG.state;
    if (crediting || el.disabled) return;
    if (!s.task) { BG.go(s.lastCredit ? 'AC-15' : 'HM-01', 'fade'); return; }
    crediting = true; el.disabled = true; el.innerHTML = '<span class="spin"></span><span>Saving…</span>';
    const k = s.task, t = BG.task(k.id), sec = Math.min(k.elapsed, k.planned * 60), min = Math.floor(sec / 60);
    const e = BG.earnFor(min, s), from = s.balance, at = nowLabel();
    s.balance += e.got; s.todayEarned += e.got;
    const proof = k.proof && proofCount(k.proof) ? { steps: k.proof.steps || 0, photo: !!k.proof.photo, note: (k.proof.note || '').trim() } : null;
    if (e.got > 0) s.ledger.unshift({ t: `Today, ${at}`, what: t.name, d: e.got, kind: 'earn', sec: e.got < e.raw ? e.got * 60 : Math.floor(sec / 2), session: min, local: true, proof });
    s.lastCredit = { from, to: s.balance, got: e.got, raw: e.raw, min, id: t.id, reason: e.reason, todayBefore: s.todayEarned - e.got, at, proof };
    s.task = null;
    /* inside the tap: success for glow added, a gentle warning when a daily limit trimmed it (AC-16) */
    BG.haptic(e.got < e.raw ? 'warning' : 'success');
    setTimeout(() => { crediting = false; BG.go(e.got < e.raw ? 'AC-16' : 'AC-15', 'fade'); }, s.reduceMotion ? 0 : 480);
  };
  /* ---------- optional proof: steps (movement), a photo kept on this phone, or a one-line note. Never adds glow. ---------- */
  const NOTE_PROMPT = { focus: 'What did you read or work on?', calm: 'How do you feel now?', move: 'Where did you go?', rest: 'What helped you wind down?', home: 'What did you get done?', people: 'Who were you with?', create: 'What did you make or practise?', custom: 'What did you do?' };
  const CAM_HINT = { focus: 'Your book, page or notes', calm: 'Your mat or a quiet corner', move: 'Your path, your shoes or the view', rest: 'Your book or a calm room', home: 'The clean kitchen or the meal', people: 'Your table or your walk together', create: 'What you made or your instrument' };
  const stepsFor = (min) => Math.round(min * 104 / 10) * 10;
  const proofOf = (k) => (k.proof = k.proof || {});
  const proofCount = (p) => (p && p.steps ? 1 : 0) + (p && p.photo ? 1 : 0) + (p && p.note && p.note.trim() ? 1 : 0);
  const proofLabel = (p) => [p.steps ? `${p.steps.toLocaleString('en-IN')} steps` : '', p.photo ? 'photo' : '', p.note && p.note.trim() ? 'note' : ''].filter(Boolean).join(' · ');
  BG.proofLabel = proofLabel;
  const proofNoteText = (p) => proofCount(p) ? `Self-reported, with ${proofLabel(p)}` : 'Self-reported. Your word is the record.';
  BG.actions.proofSteps = () => {
    const s = BG.state; if (!s.task) return;
    if (s.health !== 'allowed') { BG.sysAlert({ title: '“Brainglow” Would Like to Read Your Steps', text: 'Brainglow reads step counts only during movement activities, to save them as proof. Nothing else from Health is read, and steps never change your glow.', buttons: [['Don’t Allow', 'proofHealthNo'], ['Allow', 'proofHealthYes']], android: { icon: 'heart', title: 'Allow Brainglow to read steps from Health Connect?', text: 'Only steps from this session, saved as proof. Brainglow can’t read other health data, and steps never change your glow.', buttons: [['Allow', 'proofHealthYes'], ['Don’t allow', 'proofHealthNo']] } }); return; }
    proofOf(s.task).steps = stepsFor(sessionMin(s.task)); BG.refresh();
  };
  BG.actions.proofHealthYes = () => { BG.closeSheet(true); BG.state.health = 'allowed'; BG.actions.proofSteps(); BG.toast(`Steps added from ${BG.P.health()}`); };
  BG.actions.proofHealthNo = () => { BG.closeSheet(true); BG.state.health = 'denied'; BG.refresh(); BG.toast('No problem. Your word is enough.'); };
  BG.actions.proofStepsOff = () => { if (BG.state.task) { delete proofOf(BG.state.task).steps; BG.refresh(); } };
  BG.actions.proofShoot = () => { if (!BG.state.task) return BG.closeSheet(); proofOf(BG.state.task).photo = true; BG.closeSheet(); setTimeout(BG.refresh, BG.state.reduceMotion ? 0 : 260); BG.toast('Photo added. It stays on this phone.'); };
  /* weekly reel (C47): keep activity photos until Sunday's reel instead of 24 hours. Off by default; remembered. */
  BG.actions.proofKeep = (el) => { const on = !BG.state.reelKeep; BG.state.reelKeep = on; el.classList.toggle('on', on); el.setAttribute('aria-checked', on); const sub = document.querySelector('.app [data-keep-sub]'); if (sub) sub.textContent = on ? 'Kept on this phone until Sunday' : 'Deleted after 24 hours'; };
  BG.actions.proofPhotoOff = () => { if (BG.state.task) { proofOf(BG.state.task).photo = false; BG.refresh(); } };
  BG.actions.proofNoteOpen = () => { if (!BG.state.task) return; proofOf(BG.state.task).noteOpen = true; BG.refresh(); setTimeout(() => { const i = document.querySelector('.app .pf-input'); if (i) i.focus({ preventScroll: true }); }, 60); };
  BG.actions.proofNote = (el, v) => {
    if (!BG.state.task) return; const p = proofOf(BG.state.task); p.note = v.slice(0, 80);
    const n = document.querySelector('.app [data-proof-note]'); if (n) n.lastChild.nodeValue = proofNoteText(p);
  };
  BG.sheet('proofCamera', (s) => {
    const t = BG.task(s.task ? s.task.id : s.sel.task);
    return `<div class="stack g4">
      <div class="stack g1"><div class="t-head">Add a photo</div><div class="t-cap">It stays on this phone. Brainglow never uploads it, and it never changes your glow.</div></div>
      <div class="cam" aria-hidden="true"><div class="scene">${A.scene(t.scene)}</div><i class="cc tl"></i><i class="cc tr"></i><i class="cc bl"></i><i class="cc br"></i><span class="cam-hint">${CAM_HINT[t.cat] || 'What you did'}</span></div>
      <div class="row" style="justify-content:center"><button class="shutter" data-act="proofShoot" aria-label="Take photo"></button></div>
      ${BG.REEL ? `<div class="row between g3"><div class="stack" style="min-width:0"><b style="font-weight:600">Keep for my weekly reel</b><span class="t-cap" data-keep-sub>${s.reelKeep ? 'Kept on this phone until Sunday' : 'Deleted after 24 hours'}</span></div>${ui.toggle(!!s.reelKeep, { act: 'proofKeep', label: 'Keep for my weekly reel' })}</div>` : ''}
      ${ui.btn('Cancel', { kind: 'ghost', closeSheet: true })}
    </div>`;
  });
  function proofCard(s, k, t) {
    const p = k.proof || {}, move = t.cat === 'move', min = sessionMin(k);
    const btn = (label, act, on, extra) => `<button class="pf-btn ${on ? 'on' : ''}" data-act="${act}" ${extra || ''}>${on ? A.icon('check', 'sm') : ''}${label}</button>`;
    const row = (icon, title, sub, action) => `<div class="pf-row"><span class="pf-ic">${A.icon(icon)}</span><div class="grow stack" style="min-width:0"><b>${title}</b><span class="t-cap">${sub}</span></div>${action}</div>`;
    const steps = !move ? '' : s.health === 'denied'
      ? row('heart', `Steps from ${BG.P.health()}`, `Health access is off. You can turn it on in ${BG.isAndroid() ? 'Health Connect' : 'the Health app'}.`, '')
      : p.steps ? row('heart', `${p.steps.toLocaleString('en-IN')} steps`, `From ${BG.P.health()}, during this session`, btn('Added', 'proofStepsOff', true, 'aria-pressed="true" aria-label="Remove steps"'))
      : row('heart', `Steps from ${BG.P.health()}`, `Only steps from this ${min}-minute session`, btn('Add', 'proofSteps'));
    const photo = p.photo
      ? row('eye', 'Photo added', BG.REEL && s.reelKeep ? 'On this phone until Sunday, for your reel' : 'On this phone for 24 h', `<span class="pf-thumb" aria-hidden="true">${A.cat(t.cat, 38)}</span>${btn('Remove', 'proofPhotoOff')}`)
      : row('eye', 'Add a photo', 'Stays on this phone · deleted in 24 h', `<button class="pf-btn" data-sheet="proofCamera">Add</button>`);
    const noteOpen = p.noteOpen || (p.note && p.note.length);
    const note = noteOpen
      ? `<div class="pf-row" style="align-items:stretch;flex-direction:column;gap:8px"><div class="row g3"><span class="pf-ic">${A.icon('pencil')}</span><b class="grow">One line about it</b><span class="t-cap">Only you see it</span></div><input class="pf-input" data-input="proofNote" value="${ui.esc(p.note || '')}" placeholder="${NOTE_PROMPT[t.cat] || NOTE_PROMPT.custom}" maxlength="80" autocomplete="off" aria-label="Note, optional"></div>`
      : row('pencil', 'Add a note', NOTE_PROMPT[t.cat] || NOTE_PROMPT.custom, btn('Add', 'proofNoteOpen'));
    return `<div class="glasscard stack g2 pf" style="align-self:stretch">
      <div class="row between"><span class="t-micro">Add proof · optional</span><span class="t-micro" style="opacity:.75">Never adds glow</span></div>
      ${steps}${photo}${note}</div>`;
  }
  function didRender(s) {
    const k = s.task || { id: s.sel.task, planned: s.sel.dial, elapsed: s.sel.dial * 60, paused: true };
    const t = BG.task(k.id), min = sessionMin(k), e = BG.earnFor(min, s);
    const rows = [['Adds', e.got ? `${e.got} min of glow` : '0 min of glow today'], ['Today after this', `${s.todayEarned + e.got} of ${s.earnCap} min`], ['Brain after this', `${s.balance + e.got} of ${s.jarCap} min`]];
    const capNote = e.got < e.raw ? `<div class="t-cap">${e.reason === 'jar' ? `Your brain has room for ${e.got} more min.` : `${e.dayLeft} min were left to earn today.`} All ${min} minutes still count as offline time.</div>` : '';
    return `<div class="scroll over on-scene with-cta" style="padding-top:88px;padding-bottom:170px"><div class="stack g4" style="align-items:center">
        ${ui.mind(s.balance, 150, { charging: e.got > 0 })}
        <div class="stack g2 center"><span class="t-micro">Did you do it?</span><div class="t-title">“${statement(t, min)}”</div></div>
        <div class="glasscard stack g3" style="align-self:stretch;${GLASS_VARS}">${kv(rows)}${capNote}</div>
        ${proofCard(s, k, t)}
        <span class="pill pill-glass" data-proof-note style="font-weight:500;gap:6px;padding:0 12px">${A.icon('hand', 'sm')}${proofNoteText(k.proof || {})}</span>
      </div></div>
      <div class="cta clear">${ui.btn('I did this', { kind: 'light', act: 'acDidIt', icon: 'check' })}<button class="txtbtn" style="align-self:center" data-act="acKeepGoing">${k.done ? 'Back to the timer' : 'Not yet, keep going'}</button></div>`;
  }
  const PROOF_STATES = ['Proof, none added (default): rows offer Add; the pill reads "Self-reported. Your word is the record."', 'Movement activity: a Steps row reads this session’s steps from Apple Health after a one-time permission; "Added" removes them', 'Health access denied: the Steps row explains how to turn it on, with no button', 'Photo added: a thumbnail, "On this phone for 24 h" (version 1.1: or "On this phone until Sunday, for your reel" when kept for the weekly reel, C47) and Remove', 'Note open: a one-line field (80 characters) with a category prompt, e.g. "What did you read or work on?"', 'With proof: the pill reads "Self-reported, with 2,080 steps · photo"'];
  S({ id: 'AC-14', name: 'Did you do it?', group: 'Activities', wf: 'AC-14', scene: timerScene, ambient: 4, fade: true, light: true,
    demo: { task: { id: 'reading', planned: 20, elapsed: 1200, paused: true, done: false, earnedShown: 10 } },
    spec: { purpose: 'Record the person’s own confirmation and credit it exactly once (U9).',
      layout: 'Same scene as the timer, no back. A 150 pt brain with its next bulb charging, an 11 pt mono eyebrow, the statement as a 26 pt quote, a glass card of three key/value rows, then an optional proof card (Steps for movement, Photo, Note; each a 52 pt row with a 34 pt Add pill), and a self-reported pill that names any proof. "I did this" pinned with "Not yet, keep going" beneath. 20 pt gutters, 16 pt between blocks.',
      components: ['Brainglow mind (md, charging)', 'Glass card', 'Key/value list', 'Proof card (steps, photo, note)', 'Glass pill button', 'Text field (glass)', 'Bottom sheet (camera)', 'System alert (Health)', 'Light button', 'Text button'],
      states: ['Default: adds 10 min', ...PROOF_STATES, 'Reduced by a limit: the card says what fits and that every minute still counts offline', 'Saving: button disabled with a spinner and "Saving…"', 'After Time’s up: the text button reads "Back to the timer"'],
      interactions: ['The first tap disables the button and swaps in a spinner (no second credit is possible, one event ID per session). After the local write (≈ 480 ms) the celebration fades in.', 'Not yet, keep going resumes the timer and slides back (300 ms).', 'Proof is optional and never changes glow or the button. Add (Steps) asks for Health access once; Add (Photo) opens the camera sheet; Add (Note) opens a one-line field and focuses it. Whatever is added is saved with the ledger entry and shown in Wallet.'],
      a11y: 'The quote is the heading. The button announces "Saving" while busy. Proof rows are buttons with full labels ("Remove steps"); the pill says in words what proof is attached. Nothing depends on colour.',
      responsive: 'The brain drops to 150 pt on small phones; the quote wraps to three lines at large text.' },
    render: didRender });
  S({ id: 'AC-14-walk', name: 'Did you do it?, with steps', group: 'Activities', wf: 'AC-14', variantOf: 'AC-14', scene: timerScene, ambient: 4, fade: true, light: true,
    demo: { health: 'allowed', task: { id: 'walk', planned: 20, elapsed: 1200, paused: true, done: true, earnedShown: 10, proof: { steps: 2080, photo: true } } },
    spec: Object.assign({}, BG.screens['AC-14'].spec, { purpose: 'A movement activity with proof attached: steps from Apple Health and a photo kept on this phone.' }),
    render: didRender });
  S({ id: 'AC-14-photo', name: 'Add a photo (camera)', group: 'Activities', wf: 'AC-14', kind: 'sheet', under: 'AC-14', sheet: 'proofCamera', demo: { task: { id: 'reading', planned: 20, elapsed: 1200, paused: true, done: false, earnedShown: 10 } },
    render: (s) => BG.sheets.proofCamera(s, {}),
    spec: { purpose: 'Take a photo as optional proof. It stays on this phone, is deleted after 24 hours (from version 1.1, the person can keep it until Sunday for the weekly reel) and never changes glow.',
      layout: 'Bottom sheet over the confirm screen: title and one line, a 4:3 viewfinder (the activity scene stands in for the camera feed) with corner guides and a hint, a 72 pt shutter, a "Keep for my weekly reel" switch row with its retention line (version 1.1 only), Cancel.',
      components: ['Bottom sheet', 'Viewfinder', 'Shutter button', 'Switch', 'Text button'],
      states: ['Viewfinder', 'Keep for my weekly reel (version 1.1 only), off (default): the photo is deleted after 24 hours', 'Keep for my weekly reel, on: kept on this phone until Sunday’s reel is made, then deleted; the choice is remembered for next time (C47)', 'Camera access denied: the sheet explains how to allow it in Settings and offers a note instead', 'Captured: the sheet closes and the proof card shows a thumbnail'],
      interactions: ['The shutter flashes white (120 ms), the sheet closes (240 ms) and a toast says "Photo added. It stays on this phone."', 'No gallery picker: photos must be taken now, which keeps proof about this session.'],
      a11y: 'Shutter is a labelled button ("Take photo"). The hint text describes what to photograph.',
      responsive: 'The viewfinder keeps 4:3 and shrinks on small phones; the shutter stays 72 pt.' } });

  /* ================= AC-15 Glow added / AC-16 Less glow than planned ================= */
  BG.actions.acClearCredit = () => { BG.state.lastCredit = null; };
  const creditOf = (s) => s.lastCredit || { from: Math.max(0, s.balance - 10), to: s.balance, got: 10, raw: 10, min: 20, id: 'reading', reason: null, todayBefore: Math.max(0, s.todayEarned - 10), at: '4:10 pm' };
  function creditRender(s) {
    const c = creditOf(s), t = BG.task(c.id), reduced = c.got < c.raw, size = BG.short() ? (reduced ? 190 : 220) : (reduced ? 210 : 290);
    const why = !reduced ? '' : c.reason === 'jar' ? `Your brain holds ${s.jarCap} min. ${c.got} fitted. Use some glow to make room next time.`
      : c.got === 0 ? `Today’s ${s.earnCap} min were already earned. Your ${c.min} minutes still count as offline time.`
      : `You’d earned ${c.todayBefore} of today’s ${s.earnCap} min, so ${c.got} were added. Your full ${c.min} minutes still count as offline time.`;
    const actions = c.got > 0
      ? ui.btn('Use it now', { kind: 'light', go: 'UN-01', act: 'acClearCredit', icon: 'unlock' }) + ui.btn(reduced ? 'Done' : 'Save for later', { kind: 'glass', go: 'HM-01', mode: 'tab' })
      : ui.btn('Done', { kind: 'light', go: 'HM-01', mode: 'tab' });
    return `<div class="row between" style="position:absolute;top:54px;left:16px;right:12px;z-index:5"><span class="pill pill-glass"><span class="dot"></span>Saved on this phone</span>${glassClose()}</div>
      <div class="scroll over on-scene with-cta" style="padding-top:${BG.short() ? 96 : reduced ? 104 : 124}px"><div class="stack g4" style="align-items:center">
        <div data-celebrate data-size="${size}">${ui.mind(c.to, size)}</div>
        <div class="stack g1 center">
          <div class="t-hero">+<span data-credit-num style="display:inline-block">${c.got}</span> min of glow</div>
          <div class="t-body" style="color:rgba(255,255,255,.72)"><span data-to-num>${c.to}</span> min in your brain${c.to >= 90 ? ', fully lit' : ''}</div>
        </div>
        ${reduced ? `<div class="glasscard row g3" style="align-self:stretch;align-items:flex-start">${A.icon('info')}<div class="stack g2"><span style="font-size:15px;line-height:21px">${why}</span><button class="txtbtn" style="min-height:28px;padding:0;align-self:flex-start;font-size:14px;text-decoration:underline;text-underline-offset:2px" data-sheet="howGlow">How glow works</button></div></div>` : ''}
        ${c.got > 0 ? `<div class="glasscard row g3" style="align-self:stretch">${A.icon('clock')}<div class="stack"><b style="font-weight:600">Fades after 24 hours</b><span class="t-cap">At ${c.at} tomorrow, if you haven’t used it</span></div></div>` : ''}
      </div></div>
      <div class="cta clear">${actions}</div>`;
  }
  /* bulbs switch on one minute at a time from the old balance to the new one */
  function celebrateMount(el, s) {
    const c = s.lastCredit; if (!c || c === celebrated || s.reduceMotion || c.got <= 0) return;
    celebrated = c;
    const slot = el.querySelector('[data-celebrate]'), size = Number(slot.dataset.size);
    const num = el.querySelector('[data-credit-num]'), bal = el.querySelector('[data-to-num]');
    slot.innerHTML = ui.mind(c.from, size, { float: false }); num.firstChild.nodeValue = 0; bal.firstChild.nodeValue = c.from;
    const dt = clamp(1400 / c.got, 40, 140);
    let taps = 0; /* one light tap per bulb, throttled to 120 ms and at most 12 per animation */
    setTimeout(() => {
      if (!alive(el)) return;
      BG.countTo(num, 0, c.got, c.got * dt); BG.countTo(bal, c.from, c.to, c.got * dt);
      BG.fly(num, slot, Math.min(c.got, 8), { dur: 900 });
      let m = c.from;
      const iv = setInterval(() => {
        if (!alive(el)) return clearInterval(iv);
        m += 1; slot.innerHTML = ui.mind(m, size, { float: false, bloom: m >= 90 && c.from < 90 });
        if (m % 2 === 0) { const b = slot.querySelectorAll('.bulb')[clamp(m / 2 - 1, 0, 44)]; if (b) b.classList.add('bulb-pop'); if (taps < 12 && BG.haptic('light', { throttle: 120 })) taps += 1; }
        if (m >= 90 && c.from < 90 && m === Math.max(90, c.from + 1)) BG.haptic('success'); /* the brain turns pink: one success, once */
        if (m >= c.to) { clearInterval(iv); setTimeout(() => { if (alive(el)) slot.innerHTML = ui.mind(c.to, size); }, c.to >= 90 && c.from < 90 ? 1300 : 900); }
      }, dt);
    }, 380);
  }
  S({ id: 'AC-15', name: 'Glow added', group: 'Activities', wf: 'AC-15', scene: 'deep', ambient: 14, light: true,
    demo: { balance: 35, todayEarned: 40, task: null, lastCredit: { from: 25, to: 35, got: 10, raw: 10, min: 20, id: 'reading', reason: null, todayBefore: 30, at: '4:10 pm' } },
    spec: { purpose: 'Celebrate calmly, show the new balance and when this glow fades, and offer the next step.',
      layout: 'Home sky for the time of day. "Saved on this phone" glass pill and a glass × at the top. A 270 pt brain, then "+10 min of glow" at 34 pt with one quiet line under it ("35 min in your brain"), and a glass card with the fade time. Nothing else: no source line, no bar, no streak or proof chips (C22, kept short on purpose). "Use it now" (light) and "Save for later" (glass) pinned. 20 pt gutters, 16 pt between blocks.',
      components: ['Brainglow mind (lg)', 'Glass card', 'Status pill (glass)', 'Light button', 'Glass button'],
      states: ['Default: +10, 17 of 45 bulbs', 'Each bulb pops as it fills', 'Last bulb lit (reaches 90): the brain blooms pink (1100 ms) and the line reads "90 min in your brain, fully lit"', 'Reduced motion: final brain and numbers, no sequence', 'Credit reduced by a limit → AC-16'],
      interactions: ['After the fade-in (380 ms) lights rise from the headline into the brain (900 ms) while the brain re-renders one minute at a time from the old balance to the new (≤ 1.4 s in all); each bulb that fills pops (600 ms spring) and the numbers count up with an ease-out cubic.', 'Save for later lands on Home, where the balance counts up again from the same numbers. No streaks, no comparisons.'],
      a11y: 'Announces "10 minutes of glow added. 35 minutes in your brain, fades at 4:10 pm tomorrow." The brain label carries the bulb count.',
      responsive: 'The brain drops to 220 pt on small phones; buttons stack at large text.' },
    render: creditRender, mount: celebrateMount });
  S({ id: 'AC-15-full', name: 'Glow added, brain fully lit', group: 'Activities', wf: 'AC-15', variantOf: 'AC-15', scene: 'deep', ambient: 18, light: true,
    demo: { balance: 90, todayEarned: 50, task: null, lastCredit: { from: 80, to: 90, got: 10, raw: 10, min: 20, id: 'walk', reason: null, todayBefore: 40, at: '4:10 pm' } },
    spec: Object.assign({}, BG.screens['AC-15'].spec, {
      purpose: 'Mark the moment all 45 bulbs are lit: the brain turns from dark to pink, calmly and once.',
      states: ['80 → 90 min: the last 5 bulbs light one by one, then the brain blooms pink', 'Reduced motion: the pink brain appears with the final numbers, no bloom', 'Later, below 90 (after an unlock or a fade): the brain is dark again with fewer than 45 bulbs lit'],
      interactions: ['Bulbs fill minute by minute as usual. When the last bulb lights, the brain cross-fades from navy to pink (1100 ms ease-out) with a soft 6% spring swell and one pink ring that expands and fades (1200 ms). It plays once; returning to the screen shows the pink brain still.', 'No confetti, sound or badge. Use it now and Save for later behave as on AC-15.'],
      a11y: 'Announces "10 minutes of glow added. Your brain is fully lit: all 45 bulbs, 90 minutes." The brain label says "fully lit and pink"; pink is never the only signal.' }),
    render: creditRender, mount: celebrateMount });
  S({ id: 'AC-16', name: 'Less glow than planned', group: 'Activities', wf: 'AC-16', scene: 'deep', ambient: 10, light: true,
    demo: { balance: 30, todayEarned: 60, task: null, lastCredit: { from: 25, to: 30, got: 5, raw: 10, min: 20, id: 'reading', reason: 'day', todayBefore: 55, at: '4:10 pm' } },
    spec: { purpose: 'Explain factually why the credit was lower than planned, or zero, so the limits feel fair (U2).',
      layout: 'As Glow added with a 210 pt brain: the amount added at 34 pt, "You planned 10" beneath, a glass card with one plain reason and How glow works, the fade card, then Use it now and Done.',
      components: ['Brainglow mind (md)', 'Bulb line', 'Glass card', 'Text button', 'Light button', 'Glass button', 'Bottom sheet (How glow works)'],
      states: ['Daily limit: "You’d earned 55 of today’s 60 min, so 5 were added."', 'Brain full: "Your brain holds 90 min. 2 fitted."', 'Earned 0: Done only, no fade card'],
      interactions: ['Only the glow actually added lights up, using the same minute-by-minute sequence. Glow over a limit isn’t saved for later. The brain rests; it never looks sad.'],
      a11y: 'The reason is plain text read straight after the amount. How glow works opens a modal sheet.',
      responsive: 'As Glow added; the reason card wraps to five lines at large text.' },
    render: creditRender, mount: celebrateMount });

  /* ================= WL-01 Wallet ================= */
  BG.actions.wlPick = (el, d) => { BG.state.sel.entry = Number(d.i); };
  const EMPTY = {
    all: ['sparkle', 'No glow yet', 'Do something offline and your first bulb lights up.', true],
    earn: ['sparkle', 'Nothing earned yet', 'Every 2 minutes offline lights 1 minute of glow.', true],
    spend: ['unlock', 'Nothing spent yet', 'Glow you use on apps shows up here.', false],
    expire: ['moon', 'Nothing has faded', 'Unused glow fades 24 hours after you earn it, oldest first.', false],
  };
  const emptyState = (tab) => { const [ic, title, text, cta] = EMPTY[tab] || EMPTY.all; return `<div class="card flat stack g2 center" style="align-items:center;padding:28px 20px"><span style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--surface-2);color:var(--text-2)">${A.icon(ic)}</span><b style="font-size:16px;font-weight:600">${title}</b><span class="t-cap">${text}</span>${cta ? `<div style="margin-top:6px">${ui.btn('Find an activity', { kind: 'secondary', sm: true, go: 'AC-01', mode: 'tab', icon: 'sparkle' })}</div>` : ''}</div>`; };
  const ledgerLead = (l) => {
    if (l.kind === 'spend') return { lead: A.app(l.what.split(' · ')[0], { sm: true }), leadBg: 'transparent' };
    if (l.kind === 'expire') return { lead: A.icon('moon') };
    const t = BG.allTasks().find(x => x.name === l.what);
    return t ? { lead: A.cat(t.cat, 36), leadBg: 'transparent' } : { lead: A.icon('sparkle'), leadBg: 'var(--amber-100)' };
  };
  const ledgerRow = (l, i) => ui.row(Object.assign(ledgerLead(l), { title: ui.esc(l.what), sub: timeOf(l.t) + (l.proof ? ' · with proof' : '') + (l.local ? ' · saved on this phone' : ''), val: signed(l.d), valCls: l.d > 0 ? 'plus' : 'minus', sheet: 'wlEntry', data: { 'data-act': 'wlPick', 'data-i': i } }));
  function walletRender(s) {
    const tab = s.sel.walletTab || 'all';
    const rows = s.ledger.map((l, i) => [l, i]).filter(([l]) => tab === 'all' || l.kind === tab);
    const days = []; rows.forEach(([l, i]) => { const day = l.t.split(',')[0]; let g = days.find(x => x.day === day); if (!g) days.push(g = { day, items: [] }); g.items.push([l, i]); });
    const lit = ui.bulbsLit(s.balance), empty = s.balance === 0;
    const sub = empty ? 'Your brain is ready to light up' : `${ui.bulbsLine(s.balance)}<span>${lit} of 45 bulbs</span>`;
    const use = s.unlock ? ui.btn(`${s.unlock.app} open · <span data-bind="unlockLeft">${BG.fmt(s.unlock.remaining)}</span>`, { go: 'UN-06', mode: 'modal', icon: 'clock' })
      : empty ? ui.btn('Find an activity', { go: 'AC-01', mode: 'tab', icon: 'sparkle' })
      : ui.btn('Use time', { go: 'UN-01', icon: 'unlock', disabled: s.balance < 5 || s.blocking === 'off' });
    const hint = s.unlock || empty ? '' : s.blocking === 'off' ? '<div class="hint" style="margin-top:-8px">Blocking is off, so nothing needs unlocking</div>' : s.balance < 5 ? '<div class="hint" style="margin-top:-8px">Unlocks start at 5 min</div>' : '';
    const extra = s.task || s.unlock ? 'padding-bottom:168px' : '';
    return `${ui.topbar({ right: `<button class="iconbtn filled" data-sheet="howGlow" aria-label="How glow works">${A.icon('help')}</button>` })}
      <div class="scroll with-tabs" style="padding-top:104px;${extra}"><div class="stack g4">
        <div class="t-hero">Wallet</div>
        <div class="on-scene" style="position:relative;overflow:hidden;border-radius:var(--r-2xl);color:#fff;background:#0E1C2A;box-shadow:var(--e2)">
          <div class="scene" style="inset:auto;top:0;left:0;right:0;height:820px">${A.scene('deep')}</div>
          ${A.ambient(6, 4)}
          <div class="over stack g2" style="padding:12px 16px 20px;align-items:center">
            ${ui.mind(s.balance, 200)}
            ${ui.balance(s.balance, sub)}
            ${!empty && s.expiring.n ? `<button class="t-cap" style="min-height:32px;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(255,255,255,.4)" data-set="sel.walletTab:earn">${s.expiring.n} min fade in ${s.expiring.label}</button>` : ''}
          </div>
        </div>
        <div class="card stack g3">
          <div class="row between"><span class="t-micro">Today</span><span class="t-cap">Resets at midnight</span></div>
          <div class="stack g1"><div class="row between t-body"><span class="row g2">${glowDot}<span>Earned</span></span><b class="t-num">${s.todayEarned} of ${s.earnCap} min</b></div><div class="meter amber"><i style="width:${100 * Math.min(1, s.todayEarned / s.earnCap)}%"></i></div></div>
          <div class="stack g1"><div class="row between t-body"><span>Spent on apps</span><b class="t-num">${s.todaySpent} of ${s.spendCap} min</b></div><div class="meter"><i style="width:${100 * Math.min(1, s.todaySpent / s.spendCap)}%"></i></div></div>
        </div>
        ${use}${hint}
        <div style="margin-top:8px">${ui.seg([['all', 'All'], ['earn', 'Earned'], ['spend', 'Spent'], ['expire', 'Faded']], tab, 'sel.walletTab')}</div>
        ${days.length ? days.map(g => `<div class="section-label">${g.day}</div><div class="list">${g.items.map(([l, i]) => ledgerRow(l, i)).join('')}</div>`).join('') : emptyState(tab)}
        <button class="txtbtn" style="align-self:center" data-sheet="howGlow">How glow works</button>
      </div></div>
      ${ui.minibar(s)}${ui.tabbar(2)}`;
  }
  const walletSpec = { purpose: 'Show the brain, the exact balance, what fades next, today’s limits and every entry in one place (U18).',
    layout: 'Daylight with a dark hero. Top bar with a 44 pt ? button. 34 pt large title. A 28 pt-radius hero card cropped from the Home sky for the time of day holding a 200 pt brain, 56 pt balance, the bulb line and the fade line. A today card with earned (amber) and spent (Spruce) 8 pt meters. Use time (54 pt primary). A 4-way segmented control, then ledger rows grouped by day (60 pt rows, signed mono values on the right). How glow works at the end. 20 pt gutters, 16 pt between blocks, tab bar.',
    components: ['Top bar', 'Hero card (deep scene)', 'Brainglow mind (md)', 'Balance', 'Bulb line', 'Card', 'Meter', 'Primary button', 'Segmented control', 'Section label', 'List row (ledger)', 'Empty state', 'Bottom sheet (WL-03)', 'Mini bar', 'Tab bar'],
    states: ['Default: 25 min, 12 of 45 bulbs, 6 min fade in 1 h 40 m', 'Empty brain: "Your brain is ready to light up", Find an activity replaces Use time', 'Under 5 min: Use time disabled with "Unlocks start at 5 min"', 'Unlock running: the button shows the countdown and opens it', 'Each filter has its own empty state'],
    interactions: ['Segments switch the list in place (200 ms colour fade). The fade line jumps to Earned.', 'Rows tint on press and open Entry detail as a sheet (380 ms spring).', 'Lit bulbs breathe (3.2 s); the brain floats (6 s).'],
    a11y: 'The balance is a live region; the brain reads "Brain with 12 of 45 bulbs lit, 25 minutes of glow". Values are signed in text (+10, −5), not by colour. Segments are tabs with aria-selected.',
    responsive: 'Small phones: brain 160 pt. Large text: meter labels stack above their numbers and the segmented control scrolls sideways.' };
  S({ id: 'WL-01', name: 'Wallet', group: 'Wallet', wf: 'WL-01', tab: 2, spec: walletSpec, render: walletRender });
  S({ id: 'WL-01-empty', name: 'Wallet, empty brain', group: 'Wallet', wf: 'WL-01', variantOf: 'WL-01', tab: 2, demo: { balance: 0, todayEarned: 0, todaySpent: 0, firstRun: true, ledger: [], sel: { walletTab: 'all' } }, spec: walletSpec, render: walletRender });

  /* ================= WL-03 Entry detail ================= */
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const fmtSec = (sec) => `${Math.floor(sec / 60)} min ${String(Math.round(sec % 60)).padStart(2, '0')} s`;
  const fadeAt = (t) => /^Today/.test(t) ? `Tomorrow, ${timeOf(t)}` : /^Yesterday/.test(t) ? `Today, ${timeOf(t)}` : '24 h after earning';
  BG.sheet('wlEntry', (s) => {
    const l = s.ledger[s.sel.entry || 0] || s.ledger[0] || { t: 'Today, 4:10 pm', what: 'Reading', d: 10, kind: 'earn' };
    const sec = l.sec !== undefined ? l.sec : Math.abs(l.d) * 60, id = 'ev_' + hash(l.t + l.what + l.d);
    const label = { earn: 'Earned', spend: 'Spent', expire: 'Faded', gift: 'Welcome glow' }[l.kind] || 'Entry';
    const rows = l.kind === 'earn' ? [['When', l.t], ['Exact amount', fmtSec(sec)], ['Session', `${l.session || Math.abs(l.d) * 2} min, self-reported`], ...(l.proof ? [['Proof', proofLabel(l.proof)]].concat(l.proof.note ? [['Note', `“${ui.esc(l.proof.note)}”`]] : []).concat(l.proof.photo ? [['Photo', `On this phone until ${fadeAt(l.t).toLowerCase()}`]] : []) : [['Proof', 'None (optional)']]), ['Fades', fadeAt(l.t)], ['Event', 'Earned · activity'], ['Rule', 'Earn rules v3 (2 min = 1)'], ['Event ID', id]]
      : l.kind === 'gift' ? [['When', l.t], ['Amount', `${l.d} min`], ['Why', 'A one-time welcome, so you can try an unlock'], ['Counts toward today’s limit', 'No'], ['Fades', fadeAt(l.t)], ['Event ID', id]]
      : l.kind === 'spend' ? [['When', l.t], ['Exact amount', fmtSec(sec)], ['Window', `${Math.abs(l.d)} min · ${ui.esc(l.what.split(' · ')[0])}`], ['Taken from', 'Oldest glow first'], ['Event', 'Spent · unlock'], ['Rule', 'Unlock rules v2'], ['Event ID', id]]
      : [['When', l.t], ['Exact amount', fmtSec(sec)], ['Why', '24 h after earning'], ['Event', 'Faded · expiry'], ['Rule', 'Glow rules v3 (24 h)'], ['Event ID', id]];
    const note = { earn: 'Your balance shows whole minutes. The exact seconds are kept, so two 5-minute sessions make 5 min.', spend: 'The whole window was taken when your phone confirmed the unlock. Ending early doesn’t refund glow.', expire: 'Unused glow fades 24 hours after it was earned. Spending always uses the oldest glow first.', gift: 'Given once, at the end of set-up. It doesn’t count toward your daily earning limit and fades after 24 hours like any glow.' }[l.kind] || '';
    return `<div class="stack g4">
      <div class="row between"><span class="t-micro">${label}</span><span class="pill pill-on">${A.icon('phone', 'sm')}Saved on this phone</span></div>
      <div class="stack g1"><div style="font-family:var(--mono);font-weight:500;font-size:40px;line-height:44px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:${l.d > 0 ? 'var(--ok)' : 'var(--text)'}">${signed(l.d)} min</div><div class="t-body">${ui.esc(l.what)}</div></div>
      <div class="card flat">${kv(rows)}</div>
      <div class="t-cap">${note}</div>
      ${ui.btn('Done', { kind: 'secondary', closeSheet: true })}
    </div>`;
  });
  S({ id: 'WL-03', name: 'Entry detail', group: 'Wallet', wf: 'WL-03', kind: 'sheet', under: 'WL-01', sheet: 'wlEntry', demo: { sel: { entry: 0 } }, render: (s) => BG.sheets.wlEntry(s, {}),
    spec: { purpose: 'Show the exact record behind one ledger row: seconds, the rule version and where it is saved.',
      layout: 'Bottom sheet (28 pt top radius, 20 pt gutters): 11 pt mono label and a "Saved on this phone" chip on one line, the signed amount at 40 pt mono, the activity or app, a flat card of key/value rows (13.5 pt mono values), one explainer line, Done.',
      components: ['Bottom sheet', 'Status pill', 'Key/value list', 'Card (flat)', 'Secondary button'],
      states: ['Earned: session, fade time, earn rule', 'Spent: window and "Oldest glow first"', 'Faded: why it faded', 'Exact seconds differ from the balance (12 min 30 s shows as 12)'],
      interactions: ['Springs up (380 ms); swipe down, tap outside or Done to close. Long-press the event ID to copy it for support.'],
      a11y: 'Modal dialog; focus moves to the first control. The amount is read with its sign in words.',
      responsive: 'At large text values wrap under their keys; the sheet scrolls up to 88% height.' } });

  /* ================= UN-01 Choose an app ================= */
  BG.actions.unPickApp = (el, d) => { const s = BG.state; s.sel.app = d.app; if (s.spendCap - s.todaySpent < 5) BG.haptic('warning'); /* UN-02-cap: today's unlock limit reached */ };
  function chooseRender(s) {
    const spendLeft = Math.max(0, s.spendCap - s.todaySpent);
    const busy = !!s.unlock, off = s.blocking === 'off', low = s.balance < 5, locked = busy || off || low;
    const banner = busy ? ui.banner('info', `<b>${s.unlock.app} is open now.</b> One unlock at a time. <button class="link" data-go="UN-06" data-mode="modal">Go to your break</button>`)
      : off ? ui.banner('info', '<b>Blocking is off,</b> so your apps aren’t paused right now. <button class="link" data-go="ON-09">Turn on</button>')
      : low ? ui.banner('info', `<b>Unlocks start at 5 min.</b> You have ${s.balance}. <button class="link" data-go="AC-01" data-mode="tab">Light more bulbs</button>`)
      : spendLeft < 5 ? ui.banner('info', `<b>Today’s ${s.spendCap} unlock min are used.</b> More from midnight. If something’s urgent, override is free.`) : '';
    const recent = (a) => { const l = s.ledger.find(x => x.kind === 'spend' && x.what.indexOf(a + ' ·') === 0); return l ? `Last unlocked ${l.t[0].toLowerCase()}${l.t.slice(1)}` : 'Paused until you spend glow'; };
    const rows = s.restricted.map(a => ui.row(Object.assign({ lead: appLockedSm(a), leadBg: 'transparent;overflow:visible', title: a, sub: recent(a) },
      locked ? { trail: '' } : { sheet: 'unWindow', data: { 'data-act': 'unPickApp', 'data-app': a } }))).join('');
    return `${ui.topbar({ left: 'back', title: 'Choose an app' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        ${glowStrip(s.balance, `${spendLeft} of ${s.spendCap} unlock min left today`)}
        ${banner}
        <div class="section-label">Paused apps</div>
        ${s.restricted.length ? `<div class="list" ${locked ? 'style="opacity:.55" aria-disabled="true"' : ''}>${rows}</div>` : '<div class="card flat center t-cap">No apps are waiting for glow yet.</div>'}
        <button class="txtbtn" style="align-self:center" data-go="ST-02">Edit apps that wait</button>
        <div class="t-cap center">Essentials like Phone and Messages are always open, so they aren’t listed.</div>
      </div></div>`;
  }
  S({ id: 'UN-01', name: 'Choose an app', group: 'Unlock', wf: 'UN-01',
    spec: { purpose: 'Pick which paused app to open with glow, with the balance in view.',
      layout: 'Top bar: back and the 16 pt title. A dark glow strip (24 pt radius) with a 100 pt brain, 30 pt balance, the bulb line and unlock minutes left today. "Paused apps" label and 60 pt rows with 36 pt locked app icons. Edit link and an essentials footnote. 20 pt gutters, 16 pt between blocks.',
      components: ['Top bar', 'Glow strip', 'Brainglow mind (sm)', 'Bulb line', 'Section label', 'List row (app icon, locked)', 'Banner (info)', 'Text button', 'Bottom sheet (UN-02)'],
      states: ['Default', 'An unlock is running: rows dimmed, banner links to the break', 'Blocking off: rows dimmed, Turn on', 'Under 5 min: rows dimmed, Light more bulbs', 'Today’s unlock limit used: banner; rows still open the sheet, which explains'],
      interactions: ['Row press tints (200 ms) and opens How long? as a sheet (380 ms spring). Only paused apps appear.'],
      a11y: 'Rows read "Instagram, last unlocked today 1:05 pm". Dimmed lists set aria-disabled and the banner says why.',
      responsive: 'Rows grow with text; the glow strip stacks the brain above the numbers at the largest sizes.' },
    render: chooseRender });

  /* ================= UN-02 How long? ================= */
  const WINDOWS = [5, 10, 15, 30];
  BG.actions.unPickWin = (el, d) => { if (d.w) BG.state.sel.win = Number(d.w); };
  BG.sheet('unWindow', (s) => {
    const app = s.sel.app, spendLeft = Math.max(0, s.spendCap - s.todaySpent);
    const ok = (w) => w <= s.balance && w <= spendLeft;
    const win = ok(s.sel.win) ? s.sel.win : WINDOWS.filter(ok).pop();
    const capHit = spendLeft < 5, low = s.balance < 5;
    const tiles = WINDOWS.map(w => {
      const can = ok(w), why = w > s.balance && s.balance < spendLeft ? `need ${w - s.balance} more` : w > spendLeft ? 'over limit' : 'min';
      return `<button class="win ${w === win ? 'on' : ''}" ${can ? `data-set="sel.win:${w}"` : 'disabled'} aria-pressed="${w === win}" aria-label="${w} minutes${can ? '' : ', ' + (why === 'over limit' ? 'over today’s unlock limit' : why)}"><b>${w}</b><small>${why}</small></button>`;
    }).join('');
    const next = WINDOWS.find(w => w > s.balance && w <= spendLeft);
    const short = next && s.balance < 10 && !capHit ? (() => {
      const need = next - s.balance;
      const pool = BG.orderedCats(s).filter(c => goalScore(c, s) > 0).reduce((a, c) => a.concat(BG.TASKS.filter(t => t.cat === c.id)), []).sort((a, b) => a.dur - b.dur);
      const t = pool.find(x => Math.floor(x.dur / 2) >= need) || BG.TASKS.find(x => x.id === 'breathe');
      return `<div class="list">${ui.row({ lead: A.cat(t.cat, 36), leadBg: 'transparent', title: `Light ${need} more with ${t.name}`, sub: `${t.dur} min · earns ${Math.floor(t.dur / 2)} min`, go: 'AC-03', data: { 'data-act': 'pickTask', 'data-id': t.id } })}</div>`;
    })() : '';
    const banner = capHit ? ui.banner('info', `<b>Today’s ${s.spendCap} unlock min are used.</b> More from midnight. Urgent? <button class="link" data-sheet="override">Override</button> is free and never uses glow.`)
      : low ? ui.banner('info', `<b>Unlocks start at 5 min.</b> You have ${s.balance}. A short activity lights more.`)
      : s.blocking === 'off' ? ui.banner('info', '<b>Blocking is off,</b> so there’s nothing to unlock right now.') : '';
    return `<div class="stack g4">
      <div class="row g3">${appLockedSm(app)}<div class="grow stack"><b>${app}</b><span class="t-cap">Paused · waiting for glow</span></div><button class="txtbtn" data-close-sheet>Change app</button></div>
      <div class="t-head">How long?</div>
      <div class="wins" role="radiogroup" aria-label="Unlock window">${tiles}</div>
      ${banner}
      <div class="card flat">${kv([['Glow', win ? `${s.balance} min → ${s.balance - win} min after` : `${s.balance} min`], ['Unlock left today', `${spendLeft} of ${s.spendCap} min`]])}</div>
      ${short}
      <div class="t-cap">Oldest glow is used first. Nothing is taken until you confirm.</div>
      ${low && !capHit ? ui.btn('Find an activity', { kind: 'secondary', go: 'AC-01', mode: 'tab', icon: 'sparkle' }) : ui.btn(win ? `Continue with ${win} min` : 'Continue', { go: 'UN-03', act: 'unPickWin', data: { 'data-w': win }, disabled: !win || s.blocking === 'off' })}
    </div>`;
  });
  const windowSpec = { purpose: 'Choose a 5, 10, 15 or 30 minute window, seeing what fits the brain and today’s unlock limit (U8).',
    layout: 'Bottom sheet over Choose an app: app row with Change app, 20 pt title, four 78 pt window tiles (24 pt numerals, 8 pt gaps), a flat card with "Glow 25 min → 15 min after" and unlock minutes left, a footnote, Continue. 20 pt gutters, 16 pt between blocks.',
    components: ['Bottom sheet', 'List row (app icon)', 'Window tiles', 'Key/value list', 'Banner', 'Task row (suggestion)', 'Primary button', 'Text button'],
    states: ['Default: the last window (10 to start) is preselected when it fits, otherwise the largest that does; never one that doesn’t fit', 'Low balance (8 min): 5 fits; 10, 15, 30 say "need 2/7/22 more", plus a short activity that covers the gap', 'Today’s unlock limit used: every tile says "over limit", Continue disabled, Override offered', 'Under 5 min: all tiles disabled, Find an activity', 'Blocking off: Continue disabled'],
    interactions: ['Tiles fill Spruce on selection (200 ms); the after-balance updates in place. Disabled tiles stay readable and say why in words. Nothing is reserved yet.', 'Continue pushes the confirmation; Change app closes the sheet (240 ms).'],
    a11y: 'Tiles are a radio group; disabled tiles carry their reason in the label ("30 minutes, need 5 more" or "over today’s limit").',
    responsive: 'Tiles wrap to two rows at large text, then a vertical list at accessibility sizes.' };
  S({ id: 'UN-02', name: 'How long?', group: 'Unlock', wf: 'UN-02', kind: 'sheet', under: 'UN-01', sheet: 'unWindow', spec: windowSpec, render: (s) => BG.sheets.unWindow(s) });
  S({ id: 'UN-02-low', name: 'How long?, low balance', group: 'Unlock', wf: 'UN-02', variantOf: 'UN-02', kind: 'sheet', under: 'UN-01', sheet: 'unWindow', demo: { balance: 8 }, spec: windowSpec, render: (s) => BG.sheets.unWindow(s) });
  S({ id: 'UN-02-cap', name: 'How long?, unlock limit reached', group: 'Unlock', wf: 'UN-02', variantOf: 'UN-02', kind: 'sheet', under: 'UN-01', sheet: 'unWindow', demo: { todaySpent: 60 }, spec: windowSpec, render: (s) => BG.sheets.unWindow(s) });

  /* ================= UN-03 Confirm ================= */
  BG.actions.unStart = (el) => {
    const s = BG.state, w = s.sel.win, app = s.sel.app, spendLeft = s.spendCap - s.todaySpent;
    if (s.unlock) { BG.go('UN-06', 'modal'); return; }
    if (w > s.balance || w > spendLeft) { BG.toast('Your glow changed. Pick another time.'); BG.back(); return; }
    el.disabled = true; BG.haptic('medium');
    pendingUnlock = { app, win: w, from: s.balance, started: false, committed: false };
    BG.go('UN-04', 'modal');
  };
  S({ id: 'UN-03', name: 'Confirm unlock', group: 'Unlock', wf: 'UN-03',
    spec: { purpose: 'State plainly what the unlock costs and that the window runs on even if the app is closed (U3).',
      layout: 'Top bar: back and "Confirm". A 78 pt locked app icon, 26 pt title "Unlock Instagram for 10 min", one line about the timer, a card of three key/value rows, an info banner about ending early, and the primary button pinned. 20 pt gutters, 20 pt between blocks.',
      components: ['Top bar', 'App icon (locked)', 'Card', 'Key/value list', 'Banner (info)', 'Primary button'],
      states: ['Default', 'Glow changed since the sheet (faded or spent elsewhere): banner and Choose again'],
      interactions: ['The button repeats the window. On tap it disables, the balance and limit are checked again so glow can never go below zero, then Unlocking opens as a modal (380 ms).'],
      a11y: 'Title is the heading; the button label includes the window. The banner is a status message.',
      responsive: 'The title wraps to three lines at large text; the button stays pinned above the home indicator.' },
    render: (s) => {
      const app = s.sel.app, w = s.sel.win, spendLeft = Math.max(0, s.spendCap - s.todaySpent), fits = w <= s.balance && w <= spendLeft;
      return `${ui.topbar({ left: 'back', title: 'Confirm' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g5">
        <div class="stack g3 center" style="align-items:center;padding-top:8px">
          <div style="transform:scale(1.5);margin:14px 0 20px">${A.app(app, { locked: true })}</div>
          <div class="t-title">Unlock ${app} for ${w} min</div>
          <div class="t-body muted">The timer keeps running even if you leave the app.</div>
        </div>
        ${fits ? '' : ui.banner('warn', `<b>Your glow changed.</b> You now have ${s.balance} min. <button class="link" data-back>Choose again</button>`)}
        <div class="card">${kv([['Uses', `${w} min of glow`], ['Glow after', `${Math.max(0, s.balance - w)} min`], ['Unlock left today after', `${Math.max(0, spendLeft - w)} of ${s.spendCap} min`]])}</div>
        ${ui.banner('info', 'Ending early doesn’t refund glow.')}
      </div></div>
      <div class="cta">${ui.btn(`Unlock for ${w} min`, { act: 'unStart', icon: 'unlock', disabled: !fits })}</div>`;
    } });

  /* ================= UN-04 Unlocking ================= */
  function unlockingRender(s) {
    const p = pendingUnlock || { app: s.sel.app, win: s.sel.win, from: s.balance };
    const live = pendingUnlock && !pendingUnlock.started;
    return `<div class="scroll over on-scene with-cta" style="padding-top:104px"><div class="stack g5" style="align-items:center">
        <div class="t-micro">Unlocking ${p.app}</div>
        <div data-mind-slot>${ui.mind(p.from, 210, { float: false })}</div>
        <div data-target style="transform:scale(1.25);margin:4px 0">${A.app(p.app)}</div>
        <div class="glasscard" style="align-self:stretch;${GLASS_VARS}"><div class="steps">${['Glow set aside', 'Waiting for your phone to confirm', `${p.app} unlocked`].map((t, i) => `<div class="st ${live ? (i === 0 ? 'now' : '') : i === 0 ? 'done' : i === 1 ? 'now' : ''}"><i>${A.icon('check', 'sm')}</i>${t}</div>`).join('')}</div></div>
        <div class="t-cap center">Nothing is taken until your phone confirms.</div>
      </div></div>`;
  }
  function unlockingMount(el, s) {
    const p = pendingUnlock; if (!p || p.started) return; p.started = true;
    const steps = el.querySelectorAll('.st'), slot = el.querySelector('[data-mind-slot]'), target = el.querySelector('[data-target]');
    const rm = s.reduceMotion, T = rm ? [100, 300, 700] : [300, 600, 1450];
    const mark = (i) => steps.forEach((n, j) => { n.classList.toggle('done', j < i); n.classList.toggle('now', j === i); });
    setTimeout(() => { if (alive(el)) mark(1); }, T[0]);
    setTimeout(() => { /* the phone confirms: commit the debit once */
      if (pendingUnlock !== p) return;
      pendingUnlock = null;
      if (!alive(el)) return; /* nothing is charged if the screen went away first */
      const st = BG.state; p.committed = true;
      st.balance = Math.max(0, st.balance - p.win); st.todaySpent += p.win;
      st.ledger.unshift({ t: `Today, ${nowLabel()}`, what: `${p.app} · ${p.win} min`, d: -p.win, kind: 'spend', local: true });
      mark(2);
      if (rm) { slot.innerHTML = ui.mind(st.balance, 210, { float: false }); return; }
      BG.fly(slot, target, Math.min(p.win, 5), { dur: 560 });
      let m = p.from; const iv = setInterval(() => { if (!alive(el)) return clearInterval(iv); m -= 1; slot.innerHTML = ui.mind(m, 210, { float: false }); if (m <= st.balance) clearInterval(iv); }, Math.max(16, 520 / p.win));
    }, T[1]);
    setTimeout(() => {
      if (!p.committed) return;
      BG.state.unlock = { app: p.app, window: p.win, remaining: p.win * 60 };
      if (alive(el)) { mark(3); BG.go('UN-06', 'replace'); }
    }, T[2]);
  }
  S({ id: 'UN-04', name: 'Unlocking', group: 'Unlock', wf: 'UN-04', scene: 'deep', ambient: 8, light: true, render: unlockingRender, mount: unlockingMount,
    spec: { purpose: 'Reserve the glow and wait for the phone to confirm before anything is charged.',
      layout: 'Full-screen deep sky, no back or close. 11 pt mono eyebrow, a 210 pt brain, the 65 pt app icon beneath it, a glass card with three 28 pt step markers, and one reassurance line. Centred column, 20 pt gaps.',
      components: ['Brainglow mind (md)', 'App icon', 'Glass card', 'Steps', 'Flying light'],
      states: ['Setting aside', 'Waiting for the phone (shown in the gallery)', 'Confirmed → Unlock running', 'Taking longer (5 s): "Still waiting for your phone. Your glow is safe."', 'Not confirmed in 10 s → Unlock didn’t work, with the reservation refunded once'],
      interactions: ['Steps tick as each native call returns (300 ms spring on the marker). On confirmation the debit is written once, five lights fly from the brain to the app icon (560 ms, staggered 90 ms) while the brain dims minute by minute to the new balance; Unlock running replaces this screen at about 1.4 s.', 'A failed or unconfirmed unlock is refunded exactly once with the reservation ID, so retries and late callbacks can’t refund twice.'],
      a11y: 'Step changes are announced politely. Reduced motion: no flying lights; the brain and steps update in place.',
      responsive: 'The brain drops to 170 pt on small phones; steps stay readable at every size.' } });

  /* ================= UN-06 Unlock running ================= */
  const endDialog = (s) => {
    const u = s.unlock || { app: s.sel.app, remaining: 360 };
    return { title: 'End your break now?', text: `${u.app} pauses again. The ${Math.max(1, Math.round(u.remaining / 60))} min left won’t go back to your brain.`,
      actions: [{ label: 'Keep my break', kind: 'primary', act: 'acDlgKeep' }, { label: 'End now', act: 'unEnd' }] };
  };
  BG.actions.unOpenApp = () => BG.toast(`Opening ${(BG.state.unlock || { app: BG.state.sel.app }).app}…`);
  BG.actions.unEndAsk = () => BG.dialog(endDialog(BG.state));
  BG.actions.unEnd = () => { const s = BG.state; s.lastBreak = s.unlock ? s.unlock.app : s.sel.app; s.unlock = null; BG.closeSheet(true); BG.go('UN-08', 'replace'); };
  function runningRender(s) {
    const u = s.unlock || { app: s.lastBreak || s.sel.app, window: s.sel.win || 10, remaining: 0 };
    const total = u.window * 60;
    const inner = `<span style="display:grid;place-items:center;margin-bottom:10px">${A.app(u.app, { sm: true })}</span><b data-bind="unlockLeft">${BG.fmt(u.remaining)}</b><span class="t-cap" style="margin-top:2px">left of ${BG.fmt(total)}</span>`;
    return `${ui.topbar({ left: `<button class="iconbtn glass" data-go="HM-01" data-mode="tab" aria-label="Minimise. The break keeps running">${A.icon('down')}</button>`, clear: true, title: `${u.app} is open` })}
      <div class="scroll over on-scene with-cta" style="padding-top:112px"><div class="stack g5" style="align-items:center">
        ${s.skin === 'future' && ui.hourglass ? ui.hourglass(1 - u.remaining / total, `<b data-bind="unlockLeft">${BG.fmt(u.remaining)}</b><span class="t-cap" style="margin-top:2px">left of ${BG.fmt(total)}</span>`, { bind: 'hgU', live: u.remaining > 0 }) : ringDisc(ui.ring(u.remaining / total, inner, BG.fit(252)).replace('data-bind="ring"', 'data-bind="ringU"'), BG.fit(252))}
        <div class="stack g1 center"><div class="t-head">Enjoy your break</div><div class="t-cap">Keeps running if you leave ${u.app}.</div></div>
        <div class="glasscard row g3" style="align-self:stretch;padding:10px 16px 10px 6px">
          <div style="width:96px;flex:none;filter:saturate(.6) brightness(.8)">${ui.mind(s.balance, 96, { float: false })}</div>
          <div class="stack g1 grow"><b style="font-size:16px;line-height:21px;font-weight:600">${s.balance} min still in your brain</b><span class="t-cap">Resting while ${u.app} is open. Nothing more is taken.</span></div>
        </div>
      </div></div>
      <div class="cta clear">${ui.btn(`Open ${u.app}`, { kind: 'light', act: 'unOpenApp', icon: 'ext' })}<button class="txtbtn" style="align-self:center" data-act="unEndAsk">End early</button></div>`;
  }
  const runningSpec = { purpose: 'Show the break counting down, with the app one tap away and the balance unchanged in text.',
    layout: 'Scene for the time of day, clear top bar with a glass ⌄ and "Instagram is open". A 252 pt countdown ring (12 pt stroke) holding the 36 pt app icon, 52 pt numerals and "left of 10:00". "Enjoy your break" at 20 pt, then a glass card with a dimmed 96 pt brain and what is still saved. Open Instagram (light) and End early (text) pinned. 20 pt gutters.',
    components: ['Top bar (clear, glass)', 'Timer ring (countdown)', 'App icon', 'Brainglow mind (sm, dimmed)', 'Glass card', 'Light button', 'Text button', 'Confirm dialog (UN-07)', 'Toast'],
    states: ['Running', 'Last minute (a notification says "Instagram pauses in 1 min")', 'Ended on its own → Break over', 'Ended early → Break over'],
    interactions: ['The ring drains with a 900 ms linear step each tick (demo: 1 s = 1 min). The whole window was charged at confirmation, so the brain stays dimmed and still while the app is open: no more glow leaves it.', 'Open Instagram toasts "Opening Instagram…" (340 ms spring). End early asks first; the window ending closes any dialog and shows Break over.'],
    a11y: 'Time left is announced each minute. The dimmed brain has a text equivalent. ⌄ says the break keeps running.',
    responsive: 'Ring 210 pt on small phones; buttons stack at large text.' };
  S({ id: 'UN-06', name: 'Unlock running', group: 'Unlock', wf: 'UN-06', scene: 'night', ambient: 6, light: true,
    demo: { unlock: { app: 'Instagram', window: 10, remaining: 462 }, balance: 15, todaySpent: 15 }, spec: runningSpec, render: runningRender,
    mount: (el, s) => { if (!s.unlock) setTimeout(() => { if (alive(el)) BG.go('UN-08', 'replace'); }, 0); } });
  S({ id: 'UN-07', name: 'End break early', group: 'Unlock', wf: 'UN-07', variantOf: 'UN-06', scene: 'night', ambient: 6, light: true,
    demo: { unlock: { app: 'Instagram', window: 10, remaining: 362 }, balance: 15, todaySpent: 15 },
    spec: { purpose: 'Confirm ending the break, since unused minutes don’t come back.',
      layout: 'Centred dialog (28 pt margins, 24 pt radius) over Unlock running and a scrim: title, one line, Keep my break (primary) and End now (secondary), 48 pt each.',
      components: ['Confirm dialog', 'Primary button', 'Secondary button'],
      states: ['Default: "The 6 min left won’t go back to your brain."', 'The window ends while open: dialog closes, Break over shows'],
      interactions: ['Pops in (300 ms spring). Neutral copy, no praise or guilt. End now relocks and replaces the screen with Break over.'],
      a11y: 'alertdialog with focus on Keep my break.', responsive: 'Buttons stack; text wraps.' },
    render: (s) => runningRender(s) + dialogHTML(endDialog(s)) });

  /* ================= UN-08 Break over ================= */
  S({ id: 'UN-08', name: 'Break over', group: 'Unlock', wf: 'UN-08', scene: 'deep', ambient: 10, light: true,
    demo: { balance: 15, todaySpent: 15, unlock: null, lastBreak: 'Instagram' },
    spec: { purpose: 'Confirm the app is paused again, show what is left in the brain and offer a gentle next step (U3).',
      layout: 'Deep sky. "Blocking on" glass pill and glass × at the top. A 65 pt locked app icon, the 26 pt title, a 220 pt brain, 56 pt balance with the bulb line, one caption. Light more bulbs (light) and Home (glass) pinned. Centred column, 20 pt gaps.',
      components: ['Status pill (glass)', 'App icon (locked)', 'Brainglow mind (md)', 'Balance', 'Bulb line', 'Light button', 'Glass button'],
      states: ['Default: 15 min left', 'Brain empty: "Your brain is ready to light up"', 'Ended early: same neutral copy'],
      interactions: ['Fades in (200 ms); the lock badge pops onto the icon (300 ms spring). Copy never mentions how long the app was used.'],
      a11y: 'Title is read first, then the balance. Both actions are full-width buttons.',
      responsive: 'Brain 180 pt on small phones; buttons stack at large text.' },
    render: (s) => {
      const app = s.lastBreak || s.sel.app;
      return `<div class="row between" style="position:absolute;top:54px;left:16px;right:12px;z-index:5"><span class="pill pill-glass"><span class="dot"></span>Blocking on</span>${glassClose()}</div>
      <div class="scroll over on-scene with-cta" style="padding-top:116px"><div class="stack g4" style="align-items:center">
        <div style="transform:scale(1.25);margin:6px 0">${A.app(app, { locked: true })}</div>
        <div class="t-title center">${app} is paused again</div>
        ${ui.mind(s.balance, 220)}
        ${ui.balance(s.balance, s.balance ? `${ui.bulbsLine(s.balance)}<span>left in your brain</span>` : 'Your brain is ready to light up')}
      </div></div>
      <div class="cta clear">${ui.btn('Light more bulbs', { kind: 'light', go: 'AC-01', mode: 'tab', icon: 'sparkle' })}${ui.btn('Home', { kind: 'glass', go: 'HM-01', mode: 'tab' })}</div>`;
    } });
})();
