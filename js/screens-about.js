/* "About you" onboarding questions (C20), after studying Opal's onboarding: a few honest inputs that Brainglow really uses,
   asked before the permission step so the set-up feels personal. Every answer stays on the phone; every question can be skipped.
   Flow: ON-05 Your data → ON-17 Name → ON-06 Goals → ON-18 Your days → ON-19 Screen time → ON-20 When → ON-21 Time back → ON-23 Bedtime → ON-22 Your plan → ON-07. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const STEPS = 13;
  const check = `<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--primary);color:#fff">${A.icon('check', 'sm')}</span>`;
  const ring = '<span style="width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--line-strong)"></span>';
  const ob = () => BG.state.ob;
  const head = (n, title, cap) => `${ui.topbar({ left: 'back', progress: [n, STEPS] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px"><div class="stack g2"><div class="t-title">${title}</div>${cap ? `<div class="t-cap">${cap}</div>` : ''}</div>`;
  /* single choice: a tap selects (check), Continue moves on (C31: every question has a visible button); multi choice: toggles a check */
  const single = (key, opts) => `<div class="list" role="radiogroup">${opts.map(([v, l, sub]) => ui.row({ title: l, sub, act: 'obPick', data: { 'data-k': key, 'data-v': String(v), role: 'radio', 'aria-checked': String(ob()[key] === v) }, trail: ob()[key] === v ? check : ring })).join('')}</div>`;
  const next = (key, to) => `<div class="cta">${ui.btn('Continue', { go: to, disabled: ob()[key] == null })}</div>`;
  const multi = (key, opts) => `<div class="list">${opts.map(([v, l, sub]) => { const on = (ob()[key] || []).includes(v); return ui.row({ title: l, sub, act: 'obMulti', data: { 'data-k': key, 'data-v': v, role: 'checkbox', 'aria-checked': String(on) }, trail: on ? check : ring }); }).join('')}</div>`;

  const base0 = BG.base;
  BG.base = () => { const b = base0(); Object.assign(b.ob, { name: 'Sam', days: null, screenTime: null, when: [], back: 60 }); return b; };
  Object.assign(BG.state.ob, Object.assign({ name: 'Sam', days: null, screenTime: null, when: [], back: 60 }, BG.state.ob));

  BG.actions.obName = (el, v) => { ob().name = v.trim().slice(0, 30); };
  BG.actions.obPick = (el, d) => {
    const raw = d.v, v = /^\d+$/.test(raw) ? Number(raw) : raw; ob()[d.k] = v; BG.haptic('selection'); BG.refresh();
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
  S({ id: 'ON-17', name: 'Your first name', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A first name makes Brainglow feel like yours: it is used in a few kind lines (your promise, the permission step, your weekly Glow Story) and as your default buddy name. Optional; it never leaves the phone.',
      layout: 'Progress 3 of 13. Title and one line, one text field, Continue and Skip pinned.',
      components: ['Top bar with progress', 'Text field', 'Primary button', 'Text button'],
      states: ['Empty: Continue still works (skips the name)', 'Typed: used from the next screen on', 'Up to 30 characters'],
      interactions: ['The keyboard opens with the field focused. Return or Continue moves on. Skip moves on without a name.'],
      a11y: 'The field is labelled "First name, optional". Skip is a real button.', responsive: 'Pinned buttons stay above the keyboard.' },
    render: (s) => `${head(3, 'What\'s your first name?', 'Optional. It stays on this iPhone.')}
        <div class="field"><label for="obNameIn">First name <span style="font-weight:400;color:var(--text-3)">(optional)</span></label><div class="box"><input id="obNameIn" data-input="obName" value="${ui.esc(s.ob.name || '')}" placeholder="Your name" autocomplete="given-name" maxlength="30" aria-label="First name, optional"></div></div>
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-06' })}<button class="btn btn-ghost" style="align-self:center" data-act="obSkipName">Skip</button></div>` });
  BG.actions.obSkipName = () => { ob().name = ''; BG.go('ON-06'); };

  /* ---------- ON-18 Your days ---------- */
  S({ id: 'ON-18', name: 'What fills your days?', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Order the starter activities and pick sensible defaults (for example study sessions for students, short resets for parents). Optional, with "Rather not say".',
      layout: 'Progress 5 of 13. Title and one line, choice rows with radio rings, Continue pinned (disabled until one is chosen).',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Nothing chosen', 'Chosen: a check, then the next screen', '"Rather not say" is a full answer, not a skip'],
      interactions: ['A tap chooses (check, selection haptic); Continue moves on (C31).'],
      a11y: 'A radio group: "What fills your days?". Each row is a radio button.', responsive: 'Rows grow with text size.' },
    render: () => `${head(5, 'What do you spend most days on?', 'So we can suggest activities that fit.')}
        ${single('days', [['study', 'Studying'], ['work', 'Work'], ['care', 'Looking after family'], ['create', 'Making things'], ['free', 'My time is my own', 'Retired, between jobs or taking a break'], ['none', 'Rather not say']])}
      </div>${next('days', 'ON-19')}` });

  /* ---------- ON-19 Screen time, best guess ---------- */
  S({ id: 'ON-19', name: 'Your screen time, best guess', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A self-reported starting point. iPhone keeps real Screen Time figures inside its own sealed views, so this guess is what Brainglow can compare against later (in the weekly Glow Story) and it makes the permission step personal.',
      layout: 'Progress 6 of 13. Title and "Best guess is fine", six one-tap rows including "I\'m not sure".',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Nothing chosen: Continue disabled', 'Chosen: Continue moves on', '"I\'m not sure": no comparison is ever shown'],
      interactions: ['A tap chooses (check); Continue moves on (C31).', 'Never judged: no red, no "that\'s a lot".'],
      a11y: 'A radio group with full labels ("3 to 5 hours").', responsive: 'Rows grow with text size.' },
    render: () => `${head(6, 'About how many hours a day are you on your phone?', 'A rough guess is fine.')}
        ${single('screenTime', Object.entries(ST).map(([k, [l]]) => [k, l]))}
      </div>${next('screenTime', 'ON-20')}` });

  /* ---------- ON-20 When does scrolling pull you in ---------- */
  S({ id: 'ON-20', name: 'When scrolling pulls you in', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Learn the hard moments so Brainglow can help at the right time: late at night turns wind-down on (10:30 pm to 6:30 am, changeable); the rest time reminders and the shield\'s ideas.',
      layout: 'Progress 7 of 13. Title and one line, four rows with checks (pick any), Continue pinned.',
      components: ['Top bar with progress', 'List rows (multi-select)', 'Primary button'],
      states: ['None chosen: Continue says "Not sure, skip"', 'Late at night chosen: the promise screen shows "Wind-down from 10:30 pm"'],
      interactions: ['Tap rows to toggle. Continue moves on.'],
      a11y: 'Each row is a checkbox with its state read out.', responsive: 'Rows grow with text size.' },
    render: (s) => `${head(7, 'When do you scroll the most?', 'Pick any.')}
        ${multi('when', [['morning', 'First thing in the morning'], ['day', 'During work or study'], ['evening', 'In the evening'], ['late', 'Late at night, in bed']])}
      </div>
      <div class="cta">${ui.btn((s.ob.when || []).length ? 'Continue' : 'Not sure, skip', { go: 'ON-21' })}</div>` });

  /* ---------- ON-21 Time back each day ---------- */
  S({ id: 'ON-21', name: 'Screen-free time each day', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'A gentle daily goal in the person\'s own words. It becomes the plan on the next screen (how many bulbs a day it lights) and a quiet daily target. Never a limit, never a streak breaker.',
      layout: 'Progress 8 of 13. Title and one line, four rows (1 hour marked "Suggested." in plain bold text, and 3 hours saying glow stops at 2 hours a day), then one plain line on why an hour (C40) (30 min, 1 hour, 2 hours, 3 hours), each with what it adds up to in a year.',
      components: ['Top bar with progress', 'List rows (single choice)'],
      states: ['Default: 1 hour pre-selected, so Continue is ready', 'Another choice: the check moves; Continue goes to your plan'],
      interactions: ['A tap chooses (check); Continue moves on (C31).'],
      a11y: 'Rows read as "1 hour, suggested, a proper break, every day".', responsive: 'Rows grow with text size.' },
    render: () => `${head(8, 'How much screen-free time do you want each day?', 'Time on offline activities, away from any screen. Your daily goal; change it any time.')}
        ${single('back', [[30, '30 minutes', 'A walk, or a chapter of a book'], [60, '1 hour', '<strong style="color:var(--text);font-weight:600">Suggested.</strong> A proper break, every day'], [120, '2 hours', 'An evening back'], [180, '3 hours', 'Glow stops at 2 hours a day. The rest still counts as offline time.']])}
        <div class="t-cap">About an hour leaves room for the 20 to 45 minutes of movement the WHO suggests, plus something calm.</div>
      </div>${next('back', 'ON-23')}` });

  /* ---------- ON-23 Bedtime (C32) ----------
     One bedtime for everyone. After it, Brainglow asks nothing: no activity suggestions on Home, no task reminders,
     no "wind down with an activity" nudges, until the wake time. Wind-down (apps resting) uses the same time if it is on. */
  /* a scroll wheel like the iPhone's time picker: hour, minutes (5-minute steps) and am/pm, snapping to the middle row */
  const ROW = 44, HRS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], MINS = Array.from({ length: 12 }, (_, i) => i * 5), APS = ['am', 'pm'];
  const parseHM = (hm) => { const [h, m] = String(hm).split(':').map(Number); return { h12: h % 12, mi: Math.round((m || 0) / 5) % 12, ap: h >= 12 ? 1 : 0 }; };
  const toHM = (h12, mi, ap) => `${(HRS[h12] % 12) + (ap ? 12 : 0)}:${String(MINS[mi]).padStart(2, '0')}`;
  const col = (label, items, i, fmt) => `<div class="tpk-col" role="listbox" tabindex="0" aria-label="${label}" data-i="${i}" style="--i:${i}"><div class="tpk-list">${items.map((v, k) => `<div class="tpk-i${k === i ? ' on' : ''}" role="option" aria-selected="${k === i}">${fmt(v)}</div>`).join('')}</div></div>`;
  S({ id: 'ON-23', name: 'Bedtime', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Set one bedtime for everyone. After it, Brainglow stops asking anything of the person (no activity suggestions, no task reminders, no wind-down activity nudges) until their wake time. Wind-down uses the same time if they turn it on.',
      layout: 'Progress 9 of 13. Title "When do you usually go to bed?" and one line, then a time wheel like the iPhone\'s (hour, minutes in 5-minute steps, am/pm) in a rounded panel with the chosen row highlighted, a live line under it ("Nothing asked from 10:30 pm until 6:30 am"), and Continue pinned. Starts at 10:30 pm (C35: was a list of preset times).',
      components: ['Top bar with progress', 'Time wheel (3 columns)', 'Primary button'],
      states: ['Default: 10:30 pm', 'Any time in 5-minute steps', 'Changed later in Settings › Wind-down (Bedtime and Wakes)'],
      interactions: ['Each column scrolls and snaps to the middle row; a light selection haptic marks each change. Tapping a value scrolls it to the middle. Arrow keys move one row. The line under the wheel updates as it settles. Continue goes to your plan.'],
      a11y: 'Each column is a listbox (Hour, Minutes, AM or PM) with the chosen option marked; arrow keys change it. The line under the wheel is a polite live region.',
      responsive: 'The wheel keeps five visible rows; the page scrolls above the pinned Continue on short screens.' },
    render: (s) => { const t = parseHM(s.wd.start || '22:30'); return `${head(9, 'When do you usually go to bed?', 'After this time, Brainglow won\'t ask you to do anything.')}
        <div class="tpk" role="group" aria-label="Bedtime">${col('Hour', HRS, t.h12, String)}${col('Minutes', MINS, t.mi, (m) => String(m).padStart(2, '0'))}${col('AM or PM', APS, t.ap, (a) => a.toUpperCase())}</div>
        <div class="t-cap center" aria-live="polite" data-bedline>Nothing asked from <b>${BG.t12(s.wd.start || '22:30')}</b> until ${BG.t12(s.wd.end || '6:30')}.</div>
      </div><div class="cta">${ui.btn('Continue', { go: 'ON-22', act: 'obBedDone' })}</div>`; },
    mount: (el) => {
      const s = BG.state, cols = Array.from(el.querySelectorAll('.tpk-col')); if (!cols.length) return;
      cols.forEach(c => { c.scrollTop = Number(c.dataset.i) * ROW; });
      const idx = (c) => Math.max(0, Math.min(c.querySelectorAll('.tpk-i').length - 1, Math.round(c.scrollTop / ROW)));
      const line = el.querySelector('[data-bedline]');
      let last = cols.map(idx).join(), t;
      const settle = () => {
        const v = cols.map(idx);
        cols.forEach((c, k) => c.querySelectorAll('.tpk-i').forEach((it, n) => { it.classList.toggle('on', n === v[k]); it.setAttribute('aria-selected', String(n === v[k])); }));
        const hm = toHM(v[0], v[1], v[2]); s.wd = Object.assign({}, s.wd, { start: hm }); s.ob.bedSet = true;
        if (line) line.innerHTML = `Nothing asked from <b>${BG.t12(hm)}</b> until ${BG.t12(s.wd.end || '6:30')}.`;
      };
      cols.forEach(c => {
        c.addEventListener('scroll', () => {
          const now = cols.map(idx).join(); if (now !== last) { last = now; BG.haptic('selection', { throttle: 60 }); c.querySelectorAll('.tpk-i').forEach((it, n) => it.classList.toggle('on', n === idx(c))); }
          clearTimeout(t); t = setTimeout(settle, 110);
        }, { passive: true });
        c.addEventListener('click', (e) => { const it = e.target.closest('.tpk-i'); if (!it) return; const n = Array.from(c.querySelectorAll('.tpk-i')).indexOf(it); c.scrollTo({ top: n * ROW, behavior: s.reduceMotion ? 'auto' : 'smooth' }); });
        c.addEventListener('keydown', (e) => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); c.scrollTo({ top: (idx(c) + (e.key === 'ArrowDown' ? 1 : -1)) * ROW, behavior: s.reduceMotion ? 'auto' : 'smooth' }); });
      });
    } });
  BG.actions.obBedDone = () => { BG.state.ob.bedSet = true; BG.haptic('selection'); };

  /* ---------- ON-22 Your plan ---------- */
  BG.actions.obPromise = () => {
    const s = BG.state;
    if (BG.about.nightly(s)) { s.wd = Object.assign({}, s.wd, { on: true }); }
    BG.haptic('success'); BG.go('ON-07');
  };
  S({ id: 'ON-22', name: 'Your plan', group: 'Onboarding', wf: 'new', scene: 'calm', light: true,
    spec: { purpose: 'Turn the answers into a short plan in the brain\'s own terms before asking for permission: how many bulbs your daily offline goal lights, and what Brainglow has set up. No lifetime projections and no loss framing (C25: copy made our own, away from other apps\' "years of your life" promises).',
      layout: 'Calm sky (no sun or moon). Everything is centred vertically as one group (C30, so the screen never looks empty): the brain (230 pt) lit to the daily goal, a small "Your plan, Sam" label, the headline "1 hour offline a day", one short line ("That lights 15 bulbs."), then up to two centred check lines (activities for your goals; wind-down from 10:30 pm when late nights or sleep were chosen). One button pinned: Continue.',
      components: ['Scene (calm)', 'Brainglow mind', 'Headline', 'Plain check lines (no card)', 'Light button'],
      states: ['With a name: the label reads "Your plan, Sam"', 'Late night or Sleep chosen: the wind-down line appears and wind-down is switched on (10:30 pm to 6:30 am)', 'Goal of 2 hours or more: "That lights 30 bulbs, the most in a day." (the daily 60-minute limit)'],
      interactions: ['On open, the bulbs switch on one by one up to the goal (about 1.1 s) while the number counts up, with a light tap every few bulbs (at most 6). Reduced motion: shown lit straight away.', 'Continue (success haptic) goes to the starter activities, then the brain, then permission.'],
      a11y: 'Headline is a level-1 heading; the lines are a list.', responsive: 'The brain hides first on short screens.' },
    render: (s) => {
      const back = s.ob.back || 60, bulbs = Math.min(30, Math.round(back / 4));
      const goal = back >= 60 ? (back / 60) + (back === 60 ? ' hour' : ' hours') : back + ' minutes';
      const lines = [`Activities for your goals`, `Nothing asked after ${BG.t12(s.wd.start)}`, BG.about.nightly(s) ? `Apps rest from ${BG.t12(s.wd.start)}` : null].filter(Boolean);
      /* a centred moment: the brain lights up to the daily goal as the screen opens, the plan sits right under it */
      return `<div class="scroll over on-scene with-cta" style="display:flex;flex-direction:column;justify-content:center;padding-top:${BG.short() ? 64 : 80}px">
        <div class="stack g4" style="align-items:center">
          <div data-plan-mind data-target="${bulbs * 2}">${ui.mind(bulbs * 2, BG.short() ? 170 : 230, { float: false })}</div>
          <div class="stack g2 center">
            <span class="t-micro" style="color:rgba(255,255,255,.72)">Your plan${BG.about.hi(s)}</span>
            <div class="t-hero" role="heading" aria-level="1">${goal[0].toUpperCase() + goal.slice(1)} offline a day</div>
            <div class="t-body" style="color:rgba(255,255,255,.86)">That lights <span data-plan-n>${bulbs}</span> bulbs${bulbs >= 30 ? ', the most in a day' : ''}.</div>
          </div>
          <div class="stack g2" style="align-items:center;margin-top:6px">${lines.map(l => `<div class="check-li">${A.icon('check', 'sm')}<span>${l}</span></div>`).join('')}</div>
        </div>
      </div>
      <div class="cta clear on-scene">${ui.btn('Continue', { kind: 'light', act: 'obPromise' })}</div>`;
    },
    /* the bulbs switch on one by one up to the goal (about 1 s), with a light tap every few bulbs */
    mount: (el, s) => {
      const slot = el.querySelector('[data-plan-mind]'), num = el.querySelector('[data-plan-n]'); if (!slot || s.reduceMotion) return;
      const target = Number(slot.dataset.target), size = BG.short() ? 170 : 230; let m = 0, taps = 0;
      slot.innerHTML = ui.mind(0, size, { float: false }); if (num) num.textContent = '0';
      const iv = setInterval(() => {
        if (!document.body.contains(slot)) return clearInterval(iv);
        m = Math.min(target, m + 2); slot.innerHTML = ui.mind(m, size, { float: false }); if (num) num.textContent = String(m / 2);
        if (m % 8 === 0 && taps < 6) { BG.haptic('light', { throttle: 120 }); taps += 1; }
        if (m >= target) { clearInterval(iv); slot.innerHTML = ui.mind(target, size); }
      }, 1100 / Math.max(1, target / 2));
    } });
})();
