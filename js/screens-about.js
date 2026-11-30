/* "About you" onboarding questions (C20), after studying Opal's onboarding: a few honest inputs that Brainglow really uses,
   asked before the permission step so the set-up feels personal. Every answer stays on the phone; every question can be skipped.
   Flow: ON-05 Your data → ON-17 Name → ON-06 Goals → ON-18 Your days → ON-19 Screen time → ON-20 When → ON-21 Time back → ON-22 Your promise → ON-07. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const STEPS = 12;
  const check = `<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--primary);color:#fff">${A.icon('check', 'sm')}</span>`;
  const ring = '<span style="width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--line-strong)"></span>';
  const ob = () => BG.state.ob;
  const head = (n, title, cap) => `${ui.topbar({ left: 'back', progress: [n, STEPS] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px"><div class="stack g2"><div class="t-title">${title}</div>${cap ? `<div class="t-cap">${cap}</div>` : ''}</div>`;
  /* one-tap single choice: picks and moves on; multi choice: toggles a check */
  const single = (key, opts, next) => `<div class="list" role="radiogroup">${opts.map(([v, l, sub]) => ui.row({ title: l, sub, act: 'obPick', data: { 'data-k': key, 'data-v': String(v), 'data-next': next, role: 'radio', 'aria-checked': String(ob()[key] === v) }, trail: ob()[key] === v ? check : undefined })).join('')}</div>`;
  const multi = (key, opts) => `<div class="list">${opts.map(([v, l, sub]) => { const on = (ob()[key] || []).includes(v); return ui.row({ title: l, sub, act: 'obMulti', data: { 'data-k': key, 'data-v': v, role: 'checkbox', 'aria-checked': String(on) }, trail: on ? check : ring }); }).join('')}</div>`;

  const base0 = BG.base;
  BG.base = () => { const b = base0(); Object.assign(b.ob, { name: 'Sam', days: null, screenTime: null, when: [], back: 60 }); return b; };
  Object.assign(BG.state.ob, Object.assign({ name: 'Sam', days: null, screenTime: null, when: [], back: 60 }, BG.state.ob));

  BG.actions.obName = (el, v) => { ob().name = v.trim().slice(0, 30); };
  BG.actions.obPick = (el, d) => {
    const raw = d.v, v = /^\d+$/.test(raw) ? Number(raw) : raw; ob()[d.k] = v; BG.haptic('selection');
    if (d.next) setTimeout(() => BG.go(d.next), BG.state.reduceMotion ? 0 : 160); else BG.refresh();
  };
  BG.actions.obMulti = (el, d) => { const a = ob()[d.k] || (ob()[d.k] = []); const i = a.indexOf(d.v); i >= 0 ? a.splice(i, 1) : a.push(d.v); BG.haptic('selection'); BG.refresh(); };

  /* the answers that shape the set-up */
  const ST = { u1: ['Under 1 hour', .75], h13: ['1 to 3 hours', 2], h35: ['3 to 5 hours', 4], h57: ['5 to 7 hours', 6], h7: ['7 hours or more', 7.5], idk: ["I'm not sure", null] };
  BG.about = {
    hoursGuess: (s) => (ST[s.ob.screenTime] || [])[1] || null,
    stLabel: (s) => (ST[s.ob.screenTime] || [''])[0],
    daysBack: (s) => Math.round((s.ob.back || 60) * 365 / 60 / 24),
    nightly: (s) => (s.ob.when || []).includes('late') || (s.ob.goals || []).includes('sleep'),
    hi: (s) => (s.ob.name ? `, ${ui.esc(s.ob.name)}` : ''),
  };

  /* ---------- ON-17 Name ---------- */
  S({ id: 'ON-17', name: 'What should we call you?', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A first name makes Brainglow feel like yours: it is used in a few kind lines (your promise, the permission step, your weekly Glow Story) and as your default buddy name. Optional; it never leaves the phone.',
      layout: 'Progress 3 of 12. Title and one line, one text field, Continue and Skip pinned.',
      components: ['Top bar with progress', 'Text field', 'Primary button', 'Text button'],
      states: ['Empty: Continue still works (skips the name)', 'Typed: used from the next screen on', 'Up to 30 characters'],
      interactions: ['The keyboard opens with the field focused. Return or Continue moves on. Skip moves on without a name.'],
      a11y: 'The field is labelled "First name, optional". Skip is a real button.', responsive: 'Pinned buttons stay above the keyboard.' },
    render: (s) => `${head(3, 'What should we call you?', 'Just a first name. It stays on this iPhone.')}
        <div class="field"><label for="obNameIn">First name <span style="font-weight:400;color:var(--text-3)">(optional)</span></label><div class="box"><input id="obNameIn" data-input="obName" value="${ui.esc(s.ob.name || '')}" placeholder="Your name" autocomplete="given-name" maxlength="30" aria-label="First name, optional"></div></div>
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-06' })}<button class="btn btn-ghost" style="align-self:center" data-act="obSkipName">Skip</button></div>` });
  BG.actions.obSkipName = () => { ob().name = ''; BG.go('ON-06'); };

  /* ---------- ON-18 Your days ---------- */
  S({ id: 'ON-18', name: 'What fills your days?', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Order the starter activities and pick sensible defaults (for example study sessions for students, short resets for parents). Optional, with "Rather not say".',
      layout: 'Progress 5 of 12. Title and one line, six one-tap rows. Choosing one moves on.',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Nothing chosen', 'Chosen: a check, then the next screen', '"Rather not say" is a full answer, not a skip'],
      interactions: ['One tap chooses and moves on after 160 ms (selection haptic).'],
      a11y: 'A radio group: "What fills your days?". Each row is a radio button.', responsive: 'Rows grow with text size.' },
    render: () => `${head(5, 'What fills most of your days?', 'So we suggest activities that fit your life.')}
        ${single('days', [['study', 'Studying'], ['work', 'Work'], ['care', 'Looking after family'], ['create', 'Making things'], ['free', 'My time is my own', 'Retired, between jobs or taking a break'], ['none', 'Rather not say']], 'ON-19')}
      </div><div class="cta"></div>` });

  /* ---------- ON-19 Screen time, best guess ---------- */
  S({ id: 'ON-19', name: 'Your screen time, best guess', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A self-reported starting point. iPhone keeps real Screen Time figures inside its own sealed views, so this guess is what Brainglow can compare against later (in the weekly Glow Story) and it makes the permission step personal.',
      layout: 'Progress 6 of 12. Title and "Best guess is fine", six one-tap rows including "I\'m not sure".',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Chosen: moves on', '"I\'m not sure": no comparison is ever shown'],
      interactions: ['One tap chooses and moves on.', 'Never judged: no red, no "that\'s a lot".'],
      a11y: 'A radio group with full labels ("3 to 5 hours").', responsive: 'Rows grow with text size.' },
    render: () => `${head(6, 'How long are you on your phone each day?', 'Best guess is fine. Nobody is judging.')}
        ${single('screenTime', Object.entries(ST).map(([k, [l]]) => [k, l]), 'ON-20')}
      </div><div class="cta"></div>` });

  /* ---------- ON-20 When does scrolling pull you in ---------- */
  S({ id: 'ON-20', name: 'When scrolling pulls you in', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Learn the hard moments so Brainglow can help at the right time: late at night turns wind-down on (10:30 pm to 6:30 am, changeable); the rest time reminders and the shield\'s ideas.',
      layout: 'Progress 7 of 12. Title and one line, four rows with checks (pick any), Continue pinned.',
      components: ['Top bar with progress', 'List rows (multi-select)', 'Primary button'],
      states: ['None chosen: Continue says "Not sure, skip"', 'Late at night chosen: the promise screen shows "Wind-down from 10:30 pm"'],
      interactions: ['Tap rows to toggle. Continue moves on.'],
      a11y: 'Each row is a checkbox with its state read out.', responsive: 'Rows grow with text size.' },
    render: (s) => `${head(7, 'When does scrolling pull you in most?', 'Pick any. We\'ll help at those moments.')}
        ${multi('when', [['morning', 'First thing in the morning'], ['day', 'During work or study'], ['evening', 'In the evening'], ['late', 'Late at night, in bed']])}
      </div>
      <div class="cta">${ui.btn((s.ob.when || []).length ? 'Continue' : 'Not sure, skip', { go: 'ON-21' })}</div>` });

  /* ---------- ON-21 Time back each day ---------- */
  S({ id: 'ON-21', name: 'Time you want back', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A gentle daily goal in the person\'s own words. It becomes the "days back this year" promise and a quiet daily target. Never a limit, never a streak breaker.',
      layout: 'Progress 8 of 12. Title and one line, four one-tap rows (30 min, 1 hour, 2 hours, 3 hours), each with what it adds up to in a year.',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Default: 1 hour pre-selected', 'Chosen: moves on to your promise'],
      interactions: ['One tap chooses and moves on.'],
      a11y: 'Rows read as "1 hour a day, about 15 days a year".', responsive: 'Rows grow with text size.' },
    render: () => `${head(8, 'How much time do you want back each day?', 'A goal, not a rule. You can change it any time.')}
        ${single('back', [[30, '30 minutes', 'About 8 days a year'], [60, '1 hour', 'About 15 days a year'], [120, '2 hours', 'About a month a year'], [180, '3 hours', 'About 46 days a year']], 'ON-22')}
      </div><div class="cta"></div>` });

  /* ---------- ON-22 Your promise ---------- */
  BG.actions.obPromise = () => {
    const s = BG.state;
    if (BG.about.nightly(s)) { s.wd = Object.assign({}, s.wd, { on: true }); }
    BG.haptic('success'); BG.go('ON-07');
  };
  S({ id: 'ON-22', name: 'Your promise', group: 'Onboarding', wf: 'new', scene: 'calm', light: true,
    spec: { purpose: 'Turn the answers into a clear, kind promise before asking for permission: the days you will win back this year, and what Brainglow has set up for you. Framed as gain, never loss.',
      layout: 'Calm sky (no sun or moon). The brain (150 pt), "That\'s 15 days back this year, Sam" with the number as the hero, then three plain lines of what is set up (activities for your goals; wind-down from 10:30 pm when late nights or sleep were chosen; a daily goal of 1 hour offline). One button pinned.',
      components: ['Scene (calm)', 'Brainglow mind', 'Hero number', 'Plain check lines (no card)', 'Light button'],
      states: ['With a name: the headline ends with it', 'Late night or Sleep chosen: the wind-down line appears and wind-down is switched on (10:30 pm to 6:30 am)', 'Screen time guessed: a line "About 1 in 4 of your phone hours, back" (from the guess); "I\'m not sure": the line is left out'],
      interactions: ['"Set it up" (success haptic) goes to the starter activities, then the brain, then permission.'],
      a11y: 'Headline is a level-1 heading; the three lines are a list.', responsive: 'The brain hides first on short screens.' },
    render: (s) => {
      const d = BG.about.daysBack(s), h = BG.about.hoursGuess(s), share = h ? Math.max(1, Math.round(h / ((s.ob.back || 60) / 60))) : 0;
      const lines = [
        `Activities picked for your goals${s.ob.days && s.ob.days !== 'none' ? ' and your days' : ''}`,
        BG.about.nightly(s) ? 'Wind-down from 10:30 pm, so nights stay yours' : null,
        `A daily goal of ${s.ob.back >= 60 ? (s.ob.back / 60) + (s.ob.back === 60 ? ' hour' : ' hours') : s.ob.back + ' minutes'} offline. A goal, never a rule`,
      ].filter(Boolean);
      return `<div class="scroll over on-scene stack g4 with-cta" style="padding-top:${BG.short() ? 84 : 104}px">
        ${BG.short() ? '' : ui.mind(Math.min(90, Math.round(d * 2)), 150)}
        <div class="stack g2 center">
          <span class="t-micro" style="color:rgba(255,255,255,.72)">Your promise</span>
          <div class="t-hero" role="heading" aria-level="1">That's ${d} days back this year${BG.about.hi(s)}</div>
          ${share > 1 ? `<div class="t-body" style="color:rgba(255,255,255,.86)">About 1 in ${share} of your phone hours, given back to real life.</div>` : ''}
        </div>
        <div class="stack g2" style="margin-top:4px">${lines.map(l => `<div class="check-li">${A.icon('check', 'sm')}<span>${l}</span></div>`).join('')}</div>
      </div>
      <div class="cta clear on-scene">${ui.btn('Set it up', { kind: 'light', act: 'obPromise' })}</div>`;
    } });
})();
