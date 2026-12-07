/* Brainglow prototype engine.
   Screens register with BG.screen({...}); sheets with BG.sheet(name, fn); actions in BG.actions.
   Markup hooks (event delegation on the phone):
     data-go="AC-03" [data-mode="push|modal|tab|replace|fade"]   navigate
     data-back                                                    go back (closes a modal too)
     data-sheet="name" [data-p="x"]                               open a bottom sheet
     data-close-sheet                                             close the sheet
     data-act="name" [data-*]                                     call BG.actions[name](el, dataset)
     data-set="key:value"                                         set a state key (numbers/bools parsed) and refresh
   Demo clock: while a task or unlock runs, 1 real second = 1 minute. */
(function () {
  const A = window.ART;
  const BG = window.BG = { screens: {}, order: [], sheets: {}, actions: {}, comps: [], listeners: [] };

  /* ---------------- catalogue ---------------- */
  BG.GOALS = [
    { id: 'focus', name: 'Focus and study better', cat: 'focus' }, { id: 'calm', name: 'Feel calmer', cat: 'calm' },
    { id: 'move', name: 'Move more', cat: 'move' }, { id: 'sleep', name: 'Sleep better', cat: 'rest' },
    { id: 'people', name: 'Be present with people', cat: 'people' }, { id: 'home', name: 'Get on top of home and life', cat: 'home' },
    { id: 'make', name: 'Make or learn something', cat: 'create' },
  ];
  BG.CATS = [
    { id: 'focus', name: 'Focus & learning', goals: ['focus', 'make'] }, { id: 'calm', name: 'Mind & calm', goals: ['calm', 'focus', 'sleep'] },
    { id: 'move', name: 'Movement', goals: ['move'] }, { id: 'rest', name: 'Rest & wind-down', goals: ['sleep'] },
    { id: 'home', name: 'Home & life admin', goals: ['home'] }, { id: 'people', name: 'People & connection', goals: ['people'] },
    { id: 'create', name: 'Creative & hobbies', goals: ['calm', 'make'] },
  ];
  BG.TASKS = [
    { id: 'reading', name: 'Reading', cat: 'focus', dur: 20, scene: 'room', pose: 'read' },
    { id: 'study', name: 'Study session', cat: 'focus', dur: 30, scene: 'room', pose: 'think' },
    { id: 'deep', name: 'Deep work', cat: 'focus', dur: 45, scene: 'room', pose: 'think' },
    { id: 'meditate', name: 'Meditation', cat: 'calm', dur: 10, scene: 'lake', pose: 'calm' },
    { id: 'breathe', name: 'Breathing', cat: 'calm', dur: 5, scene: 'lake', pose: 'calm' },
    { id: 'journal', name: 'Journaling', cat: 'calm', dur: 15, scene: 'room', pose: 'read' },
    { id: 'walk', name: 'Walk', cat: 'move', dur: 30, scene: 'path', pose: 'wave' },
    { id: 'stretch', name: 'Seated stretching', cat: 'move', dur: 10, scene: 'golden', pose: 'calm' },
    { id: 'yoga', name: 'Yoga', cat: 'move', dur: 20, scene: 'golden', pose: 'calm' },
    { id: 'winddown', name: 'Screen-free wind-down', cat: 'rest', dur: 20, scene: 'night', pose: 'sleep' },
    { id: 'chores', name: 'Chores', cat: 'home', dur: 20, scene: 'dusk', pose: 'wave' },
    { id: 'cook', name: 'Cooking', cat: 'home', dur: 30, scene: 'dusk', pose: 'idle' },
    { id: 'callfam', name: 'Call family', cat: 'people', dur: 15, scene: 'dusk', pose: 'wave' },
    { id: 'friends', name: 'Time with friends', cat: 'people', dur: 30, scene: 'golden', pose: 'cheer' },
    { id: 'draw', name: 'Drawing', cat: 'create', dur: 25, scene: 'dusk', pose: 'think' },
    { id: 'music', name: 'Music practice', cat: 'create', dur: 20, scene: 'dusk', pose: 'idle' },
  ];
  BG.APPS_RESTRICTED = ['Instagram', 'YouTube', 'Reddit', 'X', 'Snapchat', 'Games'];

  /* Brainglow Plus: every price and the trial length live here, so a pricing change is one edit.
     trialPlan 'yearly' means only the yearly plan has the free trial (monthly is charged straight away); 'both' gives it to both.
     trialDays 0 means no free trial (the paywall then says "Subscribe"). Dates count from the demo day, 30 Nov 2026. */
  BG.PLUS = { trialDays: 7, trialPlan: 'yearly' };
  /* Prices per App Store storefront (docs/launch/02 §3.1). The real app shows StoreKit's Product.displayPrice, so the price
     always matches the person's storefront and Apple's purchase sheet; here state.store picks the storefront (Simulate › Store).
     US prices are set by hand, not converted from rupees: $5.99 a month sits with Jomo and Forest, $34.99 a year between Jomo
     ($29.99) and ClearSpace ($44.99), far under Opal ($99.99). */
  BG.STORES = {
    IN: { name: 'India', monthly: '₹199', yearly: '₹1,499', yearlyPerMonth: '₹125' },
    US: { name: 'United States', monthly: '$5.99', yearly: '$34.99', yearlyPerMonth: '$2.92' },
  };
  ['monthly', 'yearly', 'yearlyPerMonth'].forEach(k => Object.defineProperty(BG.PLUS, k, {
    enumerable: true, get: () => (BG.STORES[BG.state && BG.state.store] || BG.STORES.IN)[k],
  }));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const amount = (p) => Number(String(p).replace(/[^0-9.]/g, '')) || 0;
  const dayAt = (n, year) => { const d = new Date(2026, 10, 30 + n); return `${d.getDate()} ${MON[d.getMonth()]}${year === false ? '' : ' ' + d.getFullYear()}`; };
  BG.plus = {
    /* is there a free trial at all (no argument), or on this plan (true = yearly, false = monthly)? */
    hasTrial: (yr) => BG.PLUS.trialDays > 0 && (yr === undefined || yr || BG.PLUS.trialPlan !== 'yearly'),
    today: (year) => dayAt(0, year),
    days: () => `${BG.PLUS.trialDays} day${BG.PLUS.trialDays === 1 ? '' : 's'}`,
    save: () => Math.max(0, Math.round((1 - amount(BG.PLUS.yearly) / (amount(BG.PLUS.monthly) * 12)) * 100)),
    price: (yr) => (yr ? BG.PLUS.yearly : BG.PLUS.monthly),
    per: (yr) => (yr ? 'year' : 'month'),
    end: (year) => dayAt(BG.PLUS.trialDays, year),
    /* the reminder: 2 days before a trial of a week or more, 1 day before a shorter one */
    before: () => (BG.PLUS.trialDays >= 7 ? 2 : 1),
    remind: (year) => dayAt(Math.max(0, BG.PLUS.trialDays - (BG.PLUS.trialDays >= 7 ? 2 : 1)), year),
    /* the next charge after the first one: a trial delays the first charge */
    renew: (yr) => dayAt((BG.plus.hasTrial(yr) ? BG.PLUS.trialDays : 0) + (yr ? 365 : 30)),
  };

  /* ---------------- state ---------------- */
  BG.base = () => ({
    goals: ['focus', 'calm'], blocking: 'on', plan: 'free', store: 'IN',
    balance: 25, todayEarned: 30, todaySpent: 5, earnCap: 60, spendCap: 60, jarCap: 90, expiring: { n: 6, label: '1 h 40 m' },
    restricted: BG.APPS_RESTRICTED.slice(), essentials: ['Phone', 'Messages', 'Maps', 'Bank', 'WhatsApp'],
    custom: [{ id: 'c1', name: 'Guitar practice', cat: 'create', dur: 30, custom: true, scene: 'dusk', pose: 'idle' }],
    ledger: [
      { t: 'Today, 4:10 pm', what: 'Reading', d: +10, kind: 'earn' }, { t: 'Today, 1:05 pm', what: 'Instagram · 5 min', d: -5, kind: 'spend' },
      { t: 'Today, 9:20 am', what: 'Walk', d: +15, kind: 'earn', proof: { steps: 3120, photo: false, note: '' } }, { t: 'Today, 7:40 am', what: 'Meditation', d: +5, kind: 'earn' },
      { t: 'Yesterday, 9:00 pm', what: 'Switched off at dawn', d: -6, kind: 'expire' }, { t: 'Yesterday, 6:30 pm', what: 'Study session', d: +15, kind: 'earn' },
    ],
    task: null, unlock: null, override: null, morningNote: false, usageAvailable: true, firstRun: false,
    reduceMotion: false, theme: 'light', hideNames: false, tod: 'auto',
    sel: { task: 'reading', dial: 20, app: 'Instagram', win: 10, cat: 'focus', walletTab: 'all', insightsView: 'week', plan: 'year' },
    ob: { goals: ['focus', 'calm'], apps: ['Instagram', 'YouTube', 'Reddit', 'X'], consent: false, analytics: false },
    draft: { name: '', named: false, cat: 'create', dur: 30, err: '' },
    lastCredit: null,
    cc: { app: 50, off: 60 },
    streak: { days: 9, last: 0, best: 14, restLeft: 1, show: true, week: ['done', 'done', 'rest', 'done', 'done', 'done', 'today'] },
    notif: { done: true, fade: true, unlock: true, status: 'unknown' },
    health: 'unknown',
    /* age range from Apple's Declared Age Range (or chosen): '18+', '13-17' or 'u13'. Under 18: no analytics, no buddies */
    ageRange: '18+', ageChosen: null, ageShared: false, ageManual: false, parentOk: false,
    /* wind-down (bedtime): times, days (Mon..Sun), which apps, Gentle or Firm, heads-up, Sleep Focus */
    wd: { on: false, active: false, start: '22:30', end: '6:30', days: [1, 1, 1, 1, 1, 1, 1], apps: 'paused', mode: 'gentle', heads: true, focus: false },
    /* accountability buddies (18+): what each shares is chosen by them; earned = glow earned offline today */
    buddies: [
      { id: 'maya', name: 'Maya', earned: 24, streak: 12, week: ['done', 'done', 'done', 'rest', 'done', 'done', 'today'] },
      { id: 'arjun', name: 'Arjun', earned: 10, streak: 4, week: ['missed', 'rest', 'done', 'done', 'done', 'done', 'future'] },
    ],
    /* buddies only ever see activity-based data, never anything derived from Screen Time (Apple DPLA 3.3.3(P)) */
    share: { streak: true, glow: true, together: true, paused: false },
    priv: { appLock: false, crash: false, icloud: true }, /* crash reports opt-in with usage stats on ON-05 (C42) */
  });
  BG.state = BG.base();
  BG.allTasks = () => BG.TASKS.concat(BG.state.custom);
  BG.task = (id) => BG.allTasks().find(t => t.id === id) || BG.TASKS[0];
  BG.catName = (id) => (BG.CATS.find(c => c.id === id) || { name: 'Mine' }).name;
  BG.earnFor = (min, s) => {
    s = s || BG.state;
    const raw = Math.floor(min / 2);
    const dayLeft = Math.max(0, s.earnCap - s.todayEarned), jarLeft = Math.max(0, s.jarCap - s.balance);
    const got = Math.min(raw, dayLeft, jarLeft);
    return { raw, got, dayLeft, jarLeft, reason: got < raw ? (dayLeft <= jarLeft ? 'day' : 'jar') : null };
  };
  BG.orderedCats = (s) => {
    s = s || BG.state;
    const score = (c) => c.goals.filter(g => s.goals.includes(g)).length;
    return BG.CATS.slice().sort((a, b) => score(b) - score(a));
  };
  BG.set = (patch, opts) => { deepAssign(BG.state, patch); if (!opts || opts.refresh !== false) BG.refresh(); };
  function deepAssign(t, p) { for (const k in p) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) && t[k] && typeof t[k] === 'object') deepAssign(t[k], p[k]); else t[k] = p[k]; } }

  /* ---------------- tiny UI kit ---------------- */
  const ui = BG.ui = {};
  ui.icon = A.icon;
  ui.esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  ui.attrs = (o) => Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => v === true ? k : `${k}="${ui.esc(v)}"`).join(' ');
  ui.btn = (label, o = {}) => {
    const a = { 'data-go': o.go, 'data-mode': o.mode, 'data-act': o.act, 'data-sheet': o.sheet, 'data-set': o.set, 'data-back': o.back, 'data-close-sheet': o.closeSheet, 'data-haptic': o.haptic, disabled: o.disabled, 'aria-label': o.aria, id: o.id };
    Object.assign(a, o.data || {});
    return `<button class="btn btn-${o.kind || 'primary'} ${o.sm ? 'sm' : ''} ${o.cls || ''}" ${ui.attrs(a)}>${o.icon ? A.icon(o.icon) : ''}<span>${label}</span></button>`;
  };
  ui.topbar = (o = {}) => {
    const left = o.left === 'back' ? `<button class="iconbtn ${o.glass ? 'glass' : ''}" data-back aria-label="Back">${A.icon('back')}</button>`
      : o.left === 'close' ? `<button class="iconbtn ${o.glass ? 'glass' : ''}" data-back aria-label="Close">${A.icon('close')}</button>` : (o.left || '<span style="width:44px"></span>');
    const mid = o.progress ? `<div class="progressbar" role="progressbar" aria-valuenow="${o.progress[0]}" aria-valuemax="${o.progress[1]}"><i style="width:${100 * o.progress[0] / o.progress[1]}%"></i></div>` : '';
    return `<header class="topbar ${o.clear ? 'clear' : ''}">${left}${mid}${o.title ? `<div class="tb-title">${o.title}</div>` : ''}${o.right || (mid ? '' : '<span style="width:44px"></span>')}</header>`;
  };
  ui.statusPill = (s, glass) => {
    const m = { on: ['Blocking on', 'on', ''], off: ['Blocking off', 'off', 'off'], paused: ['Paused', 'off', 'off'], override: ['Override on', 'info', 'warn'], check: ['Check blocking', 'warn', 'warn'] };
    const st = s.unlock ? [`${s.unlock.app} open`, 'info', 'warn'] : (m[s.blocking] || m.on);
    return glass ? `<button class="pill pill-glass ${st[2]}" data-go="ST-08" aria-label="${st[0]}"><span class="dot"></span>${st[0]}</button>`
      : `<button class="pill pill-${st[1]}" data-go="ST-08"><span class="dot"></span>${st[0]}</button>`;
  };
  ui.tabbar = (active, onScene) => {
    const t = [['HM-01', 'home', 'Home'], ['AC-01', 'sparkle', 'Activities'], ['WL-01', 'jar', 'Wallet'], ['IN-01', 'chart', 'Insights']];
    return `<nav class="tabbar ${onScene ? 'on-scene' : ''}" aria-label="Main">${t.map(([id, ic, l], i) => `<button class="tab ${i === active ? 'on' : ''}" data-go="${id}" data-mode="tab" ${i === active ? 'aria-current="page"' : ''}>${A.icon(ic)}<span>${l}</span></button>`).join('')}</nav>`;
  };
  ui.row = (o) => {
    const tag = o.go || o.act || o.sheet || o.set ? 'button' : 'div';
    const a = ui.attrs({ 'data-go': o.go, 'data-act': o.act, 'data-sheet': o.sheet, 'data-set': o.set, 'data-mode': o.mode, ...(o.data || {}) });
    return `<${tag} class="lrow" ${a}>${o.lead ? `<span class="lead" ${o.leadBg ? `style="background:${o.leadBg}"` : ''}>${o.lead}</span>` : ''}<span class="tx"><b>${o.title}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</span><span class="trail">${o.val !== undefined ? `<span class="val ${o.valCls || ''}">${o.val}</span>` : ''}${o.trail !== undefined ? o.trail : (tag === 'button' ? A.icon('chev', 'sm') : '')}</span></${tag}>`;
  };
  /* the one selection mark for choice rows and tiles (C43): a ring when not chosen, the accent with a dark tick when chosen.
     Decorative: the row or tile carries role and aria-checked / aria-pressed. */
  ui.choice = (on) => `<span class="ck${on ? ' on' : ''}" aria-hidden="true">${A.icon('check', 'sm')}</span>`;
  ui.toggle = (on, o = {}) =>`<button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" ${ui.attrs({ 'data-act': o.act, 'data-set': o.set, 'aria-label': o.label, ...(o.data || {}) })}></button>`;
  ui.banner = (kind, html, ic) => `<div class="banner banner-${kind}" role="${kind === 'error' ? 'alert' : 'status'}">${A.icon(ic || ({ info: 'info', warn: 'warn', error: 'warn', ok: 'check', glass: 'info' }[kind]))}<div>${html}</div></div>`;
  ui.seg = (items, active, key) => `<div class="seg" role="tablist">${items.map(([v, l]) => `<button role="tab" aria-selected="${v === active}" class="${v === active ? 'on' : ''}" data-set="${key}:${v}">${l}</button>`).join('')}</div>`;
  /* the app's visible height in points (820 in the desktop frame; shorter on a real phone with browser bars).
     On short screens, hero brains (180 pt and up) shrink so the words and buttons below stay in view. */
  BG.appH = 820;
  BG.fit = (size) => (size >= 180 && BG.appH < 790 ? Math.round(size * Math.max(0.66, (BG.appH - 120) / 670)) : size);
  BG.short = () => BG.appH < 760;
  ui.mind = (minutes, size, o = {}) => `<div class="mindwrap ${o.float !== false && !BG.state.reduceMotion ? 'float' : ''}" data-mind>${A.mind(Object.assign({ minutes, size: BG.fit(size), still: BG.state.reduceMotion }, o))}</div>`;
  /* a slim glow bar that fills to 90 min (45 bulbs of 2 min each) */
  ui.bulbsLine = (minutes) => `<span class="bulbs-line" aria-hidden="true"><i style="width:${(Math.max(0, Math.min(90, minutes)) / 90 * 100).toFixed(1)}%"></i></span>`;
  ui.bulbsLit = (minutes) => Math.max(0, Math.floor(Math.min(90, minutes) / 2));
  ui.balance = (min, sub) => `<div class="balance"><div class="num" data-bind="balance">${min}<small>min</small></div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
  ui.taskRow = (t, s) => {
    const e = BG.earnFor(t.dur, s);
    return ui.row({ lead: A.cat(t.cat, 36), leadBg: 'transparent', title: t.name + (t.custom ? ' <span class="tag" style="margin-left:4px">Mine</span>' : ''), sub: `${t.dur} min · earns ${e.got} min${e.got < e.raw ? ' today' : ''}`, go: 'AC-03', data: { 'data-act': 'pickTask', 'data-id': t.id } });
  };
  ui.earnLine = (dur, s) => {
    const e = BG.earnFor(dur, s);
    /* a readout, not a button (C22): a small label, the glow as a big lit numeral with light rising beneath it, and a
       quiet note only when a limit changes the number */
    const note = e.got === 0 ? (e.reason === 'jar' ? 'Your brain is fully lit (90 min)' : 'Still counts as offline time')
      : e.got < e.raw ? `${e.raw} without today's limit` : '';
    return `<div class="earn${e.got === 0 ? ' earn-none' : ''}" data-bind="earn" aria-live="polite"><span class="earn-k">${e.got < e.raw ? 'Earns today' : 'Earns'}</span><span class="earn-v"><b>${e.got}</b>min of glow</span>${note ? `<span class="earn-n">${note}</span>` : ''}</div>`;
  };
  ui.minibar = (s) => {
    if (s.task) { const t = BG.task(s.task.id); return `<button class="minibar" data-go="AC-09" data-mode="modal">${ringMini(s.task.elapsed / (s.task.planned * 60))}<span class="grow stack" style="text-align:left"><b>${s.hideNames ? 'Your activity' : t.name} · <span data-bind="taskTime">${fmt(s.task.elapsed)}</span></b><small>+<span data-bind="taskEarned">${Math.floor(s.task.elapsed / 120)}</span> min of glow charging</small></span>${A.icon('chev')}</button>`; }
    if (s.unlock) return `<button class="minibar" data-go="UN-06" data-mode="modal">${A.app(s.unlock.app, { sm: true })}<span class="grow stack" style="text-align:left"><b>${s.unlock.app} open</b><small><span data-bind="unlockLeft">${fmt(s.unlock.remaining)}</span> left</small></span>${A.icon('chev')}</button>`;
    return '';
  };
  function ringMini(p) { const c = 2 * Math.PI * 13; return `<svg class="ringmini" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="3"/><circle cx="16" cy="16" r="13" fill="none" stroke="#F0A92B" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(1, p))).toFixed(1)}" transform="rotate(-90 16 16)" data-bind="taskRing"/></svg>`; }
  const fmt = BG.fmt = (sec) => { const m = Math.floor(sec / 60), ss = Math.floor(sec % 60); return `${m}:${String(ss).padStart(2, '0')}`; };
  /* '22:30' → '10:30 pm', '6:30' → '6:30 am' */
  BG.t12 = (hm) => { const [h, m] = String(hm).split(':').map(Number); return `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  BG.fmtMin = (sec) =>`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  ui.ring = (p, inner, size) => { size = size || 248; const r = size / 2 - 12, c = 2 * Math.PI * r; return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE29A"/><stop offset="1" stop-color="#F0A92B"/></linearGradient></defs><circle class="rbg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="12"/><circle class="rfg" data-bind="ring" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="12" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(1, p))).toFixed(1)}"/></svg><div class="rc">${inner}</div></div>`; };

  /* shared actions used across modules */
  BG.actions.pickTask = (el, d) => { BG.state.sel.task = d.id; BG.state.sel.dial = BG.task(d.id).dur; };
  BG.actions.replayDemo = () => {};

  /* ---------------- registry ---------------- */
  BG.screen = (def) => { BG.screens[def.id] = def; BG.order.push(def.id); };
  BG.sheet = (name, fn) => { BG.sheets[name] = fn; };
  BG.comp = (def) => BG.comps.push(def);

  /* ---------------- router ---------------- */
  let root, stage, stack = [];
  BG.mount = (el) => {
    root = el;
    root.innerHTML = `<div class="stage"></div><div class="sb"><span>9:41</span><span class="island"></span><span class="sys">▮▮▮ <i></i></span></div><div class="homebar"></div>`;
    stage = root.querySelector('.stage');
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
  };
  BG.current = () => stack[stack.length - 1];
  BG.go = (id, mode, params) => {
    const def = BG.screens[id]; if (!def) { console.warn('no screen', id); return; }
    mode = mode || 'push';
    BG.closeOverlays(true);
    const prev = stage.querySelector('.screen:last-child');
    if (mode === 'tab' || mode === 'replace' || mode === 'fade') stack = mode === 'replace' ? stack.slice(0, -1) : [];
    stack.push({ id, mode, params });
    const el = build(def, params);
    stage.appendChild(el);
    const motion = !BG.state.reduceMotion;
    const inCls = { push: 'enter-push', modal: 'enter-modal', tab: 'enter-fade', fade: 'enter-fade', replace: 'enter-fade' }[mode];
    if (motion && prev && inCls) el.classList.add(inCls);
    if (prev) {
      if (motion && mode === 'push') prev.classList.add('leave-push');
      setTimeout(() => { if (prev.parentNode) prev.remove(); }, motion ? 320 : 0);
    }
    afterRender(def, el, params);
    BG.emit('nav', id);
  };
  BG.back = () => {
    if (stack.length < 2) return;
    const top = stack.pop(); const target = stack[stack.length - 1];
    const def = BG.screens[target.id];
    BG.closeOverlays(true);
    const prev = stage.querySelector('.screen:last-child');
    const el = build(def, target.params);
    stage.insertBefore(el, prev);
    const motion = !BG.state.reduceMotion;
    if (motion) { el.classList.add('enter-back'); prev.classList.add(top.mode === 'modal' ? 'leave-modal' : 'leave-back'); }
    setTimeout(() => prev.remove(), motion ? 300 : 0);
    afterRender(def, el, target.params);
    BG.emit('nav', target.id);
  };
  BG.refresh = () => {
    const cur = BG.current(); if (!cur) return;
    const def = BG.screens[cur.id]; const old = stage.querySelector('.screen:last-child'); if (!old) return;
    const sc = old.querySelector('.scroll'); const top = sc ? sc.scrollTop : 0;
    const el = build(def, cur.params); stage.replaceChild(el, old);
    const sc2 = el.querySelector('.scroll'); if (sc2) sc2.scrollTop = top;
    afterRender(def, el, cur.params);
    BG.emit('refresh', cur.id);
  };
  function build(def, params) {
    const el = document.createElement('section');
    el.className = 'screen' + (def.scene ? ' scene-bg on-scene' : '');
    el.setAttribute('aria-label', def.name);
    el.innerHTML = renderScreen(def, BG.state, params);
    return el;
  }
  function renderScreen(def, s, params) {
    /* the brain lights the world (C19): a warm light from the brain washes over the scene in proportion to glow, and a dim
       veil lifts as it fills. Not on the calm (onboarding) scene. def.worldGlow(s) can override the minutes; def.worldAt the light's centre. */
    const sk = def.scene ? (typeof def.scene === 'function' ? def.scene(s, params) : def.scene) : null;
    const wl = sk && sk !== 'calm' && def.worldLight !== false;
    const g = wl ? Math.max(0, Math.min(1, (def.worldGlow ? def.worldGlow(s, params || {}) : (s.balance || 0)) / 90)) : 0, at = def.worldAt || [50, 30];
    const light = wl ? `<div class="worldlight" style="--g:${g.toFixed(3)};--wx:${at[0]}%;--wy:${at[1]}%" aria-hidden="true"></div>` : '';
    const scene = def.scene ? `<div class="scene">${A.scene(sk)}${light}</div>${def.ambient ? A.ambient(def.ambient, 3) : ''}${def.fade ? '<div class="scene-fade"></div>' : ''}` : '';
    return scene + def.render(s, params || {});
  }
  BG.renderStatic = (id, patch) => {
    const def = BG.screens[id]; const saved = BG.state;
    const st = BG.base(); deepAssign(st, def.demo || {}); deepAssign(st, patch || {}); st.reduceMotion = true;
    const todPick = (patch && patch.tod) || saved.tod, tod = BG.todOf(todPick), keepTod = A.tod(); A.setTod(tod);
    BG.state = st;
    let html;
    try {
      if (def.kind === 'sheet') {
        const under = BG.screens[def.under];
        html = `<section class="screen ${under.scene ? 'scene-bg on-scene' : ''}">${renderScreen(under, st, {})}</section><div class="scrim" style="animation:none"></div><div class="sheet ${def.sheetCls || ''}" style="animation:none"><div class="grab"></div>${def.render(st, {})}</div>`;
      } else html = `<section class="screen ${def.scene ? 'scene-bg on-scene' : ''}">${renderScreen(def, st, {})}</section>`;
    } finally { BG.state = saved; A.setTod(keepTod); }
    const light = def.light || (def.kind === 'sheet' && BG.screens[def.under].light);
    return `<div class="app static" data-theme="${(patch && patch.theme) || 'light'}" data-tod="${tod}" data-skin="${A.skin ? A.skin() : 'classic'}"><div class="stage">${html}</div><div class="sb ${light ? 'light' : ''}"><span>${BG.clockOf(todPick)}</span><span class="island"></span><span class="sys">▮▮▮ <i></i></span></div><div class="homebar ${light ? 'light' : ''}"></div></div>`;
  };
  function afterRender(def, el, params) {
    root.querySelector('.sb').classList.toggle('light', !!def.light);
    root.querySelector('.homebar').classList.toggle('light', !!def.light);
    if (def.mount) def.mount(el, BG.state, params || {});
    tickBind();
  }

  /* ---------------- overlays ---------------- */
  BG.openSheet = (name, params) => {
    const fn = BG.sheets[name]; if (!fn) return;
    BG.closeOverlays(true);
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.overlay = '1';
    const sh = document.createElement('div'); sh.className = 'sheet' + (params && params.cls ? ' ' + params.cls : ''); sh.dataset.overlay = '1'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = `<div class="grab"></div>` + fn(BG.state, params || {});
    sh.dataset.name = name;
    scrim.addEventListener('click', () => { if (!sh.dataset.lock) BG.closeSheet(); });
    root.appendChild(scrim); root.appendChild(sh);
    const f = sh.querySelector('button, input'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 50);
    BG.emit('sheet', name);
  };
  BG.refreshSheet = () => { const sh = root.querySelector('.sheet[data-overlay]'); if (!sh) return; sh.innerHTML = `<div class="grab"></div>` + BG.sheets[sh.dataset.name](BG.state, {}); sh.style.animation = 'none'; };
  BG.closeSheet = (instant) => {
    root.querySelectorAll('[data-overlay]').forEach(n => { if (instant || BG.state.reduceMotion) n.remove(); else { n.classList.add('out'); setTimeout(() => n.remove(), 240); } });
  };
  BG.closeOverlays = (instant) => BG.closeSheet(instant);
  BG.dialog = (o) => {
    BG.closeOverlays(true);
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.overlay = '1';
    const d = document.createElement('div'); d.className = 'dialog'; d.dataset.overlay = '1'; d.setAttribute('role', 'alertdialog');
    d.innerHTML = `<div class="t-head">${o.title}</div><p>${o.text}</p><div class="stack g2">${o.actions.map(a => ui.btn(a.label, Object.assign({ kind: a.kind || 'secondary' }, a))).join('')}</div>`;
    root.appendChild(scrim); root.appendChild(d);
    scrim.addEventListener('click', () => BG.closeSheet());
  };
  BG.sysAlert = (o) => {
    BG.closeOverlays(true);
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.overlay = '1';
    const d = document.createElement('div'); d.className = 'sysalert'; d.dataset.overlay = '1'; d.setAttribute('role', 'alertdialog');
    d.innerHTML = `<div class="sa-b"><b>${o.title}</b><p>${o.text}</p></div><div class="sa-a">${o.buttons.map(b => `<button data-act="${b[1]}">${b[0]}</button>`).join('')}</div>`;
    root.appendChild(scrim); root.appendChild(d);
  };
  let toastT;
  BG.toast = (text, undo) => {
    root.querySelectorAll('.toast').forEach(n => n.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${text}</span>${undo ? `<button class="undo" data-act="${undo}">Undo</button>` : ''}`;
    root.appendChild(t); clearTimeout(toastT);
    toastT = setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 240); }, 3200);
  };

  /* ---------------- haptics ----------------
     BG.haptic(kind) mirrors iOS feedback types: selection, light, medium, heavy, soft, rigid, success, warning, error.
     Android browsers: navigator.vibrate patterns. iPhone Safari (no Vibration API): iOS 18+ plays the system "switch"
     tick when a hidden <input type="checkbox" switch> is toggled from a user tap, so every kind maps to one tick
     (success and warning try a second tick). No-op when the device can't, when Haptics is off in ST-07
     (state.haptics === false), or outside a user gesture. Never throws. The native app uses real generators (docs/launch/07_Haptics.md). */
  const VIBE = { selection: 8, light: 10, soft: 12, medium: 18, rigid: 16, heavy: 28, success: [12, 60, 18], warning: [20, 80, 20], error: [30, 60, 30, 60, 30] };
  const DOUBLE_TICK = { success: 1, warning: 1, error: 1 };
  const lastHaptic = {};
  let tick = null;
  const iosLike = () => typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const switchTick = () => {
    if (!tick) {
      tick = document.createElement('label'); tick.setAttribute('aria-hidden', 'true'); tick.dataset.haptic = 'tick';
      tick.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const inp = document.createElement('input'); inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.tabIndex = -1;
      tick.appendChild(inp); document.body.appendChild(tick);
    }
    const prev = document.activeElement; tick.click();
    if (document.activeElement && document.activeElement !== prev && tick.contains(document.activeElement) && prev && prev.focus) prev.focus({ preventScroll: true });
  };
  BG.haptic = (kind, o = {}) => {
    try {
      if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return false;
      if (BG.state.haptics === false) return false;
      const k = VIBE[kind] !== undefined ? kind : 'light', now = Date.now();
      if (o.throttle && lastHaptic[k] && now - lastHaptic[k] < o.throttle) return false;
      const ua = navigator.userActivation;
      if (typeof navigator.vibrate === 'function') {
        if (ua && !ua.hasBeenActive) return false;
        lastHaptic[k] = now; return navigator.vibrate(VIBE[k]) !== false;
      }
      if (iosLike()) {
        if (ua && !ua.isActive) return false;
        lastHaptic[k] = now; switchTick();
        if (DOUBLE_TICK[k]) setTimeout(() => { try { if (!ua || ua.isActive) switchTick(); } catch (e) { /* ignore */ } }, 90);
        return true;
      }
    } catch (e) { /* haptics are a nicety; never break a tap */ }
    return false;
  };
  /* the controls whose choice should tick: switches, tabs, radio chips and segmented buttons */
  const SELECTION_SEL = '.toggle,[role="switch"],[role="tab"],[role="radio"],[role="checkbox"],[aria-pressed],.seg button,.chip,.win';

  /* ---------------- events ---------------- */
  function onClick(e) {
    const el = e.target.closest('[data-go],[data-back],[data-sheet],[data-close-sheet],[data-act],[data-set]');
    if (!el || !root.contains(el) || el.disabled) return;
    /* haptics fire first, inside the tap, so iPhone Safari allows them: data-haptic="kind", or a tick for selection controls */
    const hk = el.dataset.haptic || (el.matches(SELECTION_SEL) ? 'selection' : '');
    if (hk && hk !== 'none') BG.haptic(hk);
    if (el.dataset.set !== undefined) {
      const [k, v] = el.dataset.set.split(':'); const val = v === 'true' ? true : v === 'false' ? false : (v !== '' && !isNaN(v) ? Number(v) : v);
      const path = k.split('.'); let o = BG.state; for (let i = 0; i < path.length - 1; i++) o = o[path[i]]; o[path[path.length - 1]] = val;
      if (root.querySelector('.sheet[data-overlay]')) BG.refreshSheet(); else BG.refresh();
    }
    if (el.dataset.act !== undefined && BG.actions[el.dataset.act]) BG.actions[el.dataset.act](el, el.dataset);
    if (el.dataset.closeSheet !== undefined) BG.closeSheet();
    if (el.dataset.sheet !== undefined) BG.openSheet(el.dataset.sheet, { p: el.dataset.p });
    if (el.dataset.back !== undefined) BG.back();
    if (el.dataset.go) BG.go(el.dataset.go, el.dataset.mode);
  }
  function onInput(e) { const el = e.target; if (el.dataset.input && BG.actions[el.dataset.input]) BG.actions[el.dataset.input](el, el.value); }

  /* ---------------- events bus ---------------- */
  BG.on = (fn) => BG.listeners.push(fn);
  BG.emit = (type, data) => BG.listeners.forEach(fn => fn(type, data));

  /* ---------------- animation helpers ---------------- */
  BG.rect = (el) => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(); const sc = R.width / root.offsetWidth || 1; return { x: (r.left - R.left + r.width / 2) / sc, y: (r.top - R.top + r.height / 2) / sc }; };
  BG.fly = (from, to, n, opts) => new Promise(res => {
    if (BG.state.reduceMotion || !from || !to) return res();
    const a = from.x !== undefined ? from : BG.rect(from), b = to.x !== undefined ? to : BG.rect(to);
    let done = 0; n = Math.min(n, 14);
    for (let i = 0; i < n; i++) {
      const f = document.createElement('i'); f.className = 'flyer'; root.appendChild(f);
      const jx = (Math.random() - .5) * 70, jy = -40 - Math.random() * 70;
      const anim = f.animate([
        { transform: `translate(${a.x + (Math.random() - .5) * 24}px, ${a.y}px) scale(.6)`, opacity: 0 },
        { transform: `translate(${(a.x + b.x) / 2 + jx}px, ${Math.min(a.y, b.y) + jy}px) scale(1.1)`, opacity: 1, offset: .5 },
        { transform: `translate(${b.x}px, ${b.y}px) scale(.5)`, opacity: .2 },
      ], { duration: (opts && opts.dur) || 900, delay: i * 90, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
      anim.onfinish = () => { f.remove(); if (++done === n) res(); };
    }
  });
  BG.countTo = (el, from, to, dur) => {
    if (!el) return; if (BG.state.reduceMotion) { el.firstChild.nodeValue = to; return; }
    const t0 = performance.now(); dur = dur || 900;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); const v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.firstChild.nodeValue = v; if (p < 1) requestAnimationFrame(step); else { el.classList.remove('count-pop'); void el.offsetWidth; el.classList.add('count-pop'); } };
    requestAnimationFrame(step);
  };

  /* ---------------- demo clock (1 s = 1 min) ---------------- */
  setInterval(() => {
    const s = BG.state; let changed = false;
    if (s.task && !s.task.paused) {
      s.task.elapsed = Math.min(s.task.elapsed + 60, 60 * 60);
      changed = true;
      const earnedNow = Math.floor(s.task.elapsed / 120);
      if (earnedNow > (s.task.earnedShown || 0)) { s.task.earnedShown = earnedNow; BG.emit('firefly', earnedNow); }
      if (s.task.elapsed >= s.task.planned * 60 && !s.task.done) { s.task.done = true; s.task.paused = true; BG.haptic('success'); BG.emit('taskDone'); }
    }
    if (s.unlock) {
      s.unlock.remaining = Math.max(0, s.unlock.remaining - 60); changed = true;
      if (s.unlock.remaining === 0) { const app = s.unlock.app; s.unlock = null; s.lastBreak = app; BG.emit('unlockEnd', app); }
    }
    if (changed) tickBind();
  }, 1000);
  function tickBind() {
    if (!root) return; const s = BG.state;
    root.querySelectorAll('[data-bind]').forEach(n => {
      const k = n.dataset.bind;
      if (k === 'taskTime' && s.task) n.textContent = fmt(s.task.elapsed);
      if (k === 'taskLeft' && s.task) n.textContent = fmt(Math.max(0, s.task.planned * 60 - s.task.elapsed));
      if (k === 'taskEarned' && s.task) n.textContent = Math.min(Math.floor(s.task.elapsed / 120), BG.earnFor(60, s).got + 0 || Math.floor(s.task.elapsed / 120));
      if (k === 'unlockLeft' && s.unlock) n.textContent = fmt(s.unlock.remaining);
      if (k === 'ring' && s.task) { const c = parseFloat(n.getAttribute('stroke-dasharray')); n.setAttribute('stroke-dashoffset', (c * (1 - Math.min(1, s.task.elapsed / (s.task.planned * 60)))).toFixed(1)); }
      if (k === 'ringU' && s.unlock) { const c = parseFloat(n.getAttribute('stroke-dasharray')); n.setAttribute('stroke-dashoffset', (c * (1 - s.unlock.remaining / (s.unlock.window * 60))).toFixed(1)); }
      if (k === 'hg' && s.task && ui.hgSet) ui.hgSet(n, Math.min(1, s.task.elapsed / (s.task.planned * 60)));
      if (k === 'hgU' && s.unlock && ui.hgSet) ui.hgSet(n, 1 - s.unlock.remaining / (s.unlock.window * 60));
      if (k === 'taskRing' && s.task) { const c = parseFloat(n.getAttribute('stroke-dasharray')); n.setAttribute('stroke-dashoffset', (c * (1 - Math.min(1, s.task.elapsed / (s.task.planned * 60)))).toFixed(1)); }
    });
  }
  BG.tickBind = tickBind;

  /* theme & motion */
  /* time of day: 'auto' follows the phone's clock; the demo can pin morning, day, evening or night */
  const CLOCK = { morning: '8:10', day: '1:30', evening: '6:40', night: '9:41' };
  BG.todOf = (v) => (v && v !== 'auto' && A.TODS.includes(v)) ? v : A.todAt();
  BG.clockOf = (v) => { if (v && v !== 'auto') return CLOCK[BG.todOf(v)]; const d = new Date(); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
  BG.applyPrefs = () => {
    if (!root) return;
    root.dataset.theme = BG.state.theme; root.classList.toggle('reduce-motion', !!BG.state.reduceMotion);
    root.dataset.tod = A.setTod(BG.todOf(BG.state.tod));
    root.dataset.platform = BG.state.platform || 'ios';
    const clock = root.querySelector('.sb span'); if (clock) clock.textContent = BG.clockOf(BG.state.tod);
  };
})();
