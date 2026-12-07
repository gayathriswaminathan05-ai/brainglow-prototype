/* Onboarding, Home, override, system surfaces */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const glassBtn = (inner, attrs) => `<button class="iconbtn glass" ${attrs}>${inner}</button>`;

  /* ---------- ON-02 Welcome ---------- */
  S({ id: 'ON-02', name: 'Welcome', group: 'Onboarding', wf: 'ON-02', scene: 'calm', ambient: 14, light: true,
    spec: { purpose: 'Explain Brainglow in one screen and start, with no sign-up or payment. Brainglow uses the iCloud account already on the iPhone, so there is no account to create and no Log in (decision P1, 7 Dec 2026).',
      layout: 'Full-bleed Home sky for the time of day (morning, day, evening or night) over low hills. Brain floats in the upper half (280 pt). Headline and one line of copy at 20 pt gutters; two actions pinned 34 pt above the home indicator.',
      components: ['Brainglow mind (lg, 15 of 45 bulbs lit)', 'Primary light button', 'Hint'],
      states: ['Default', 'A Brainglow backup is found in iCloud (new or reset iPhone): Welcome back (ON-02-back) shows instead', 'Reduced motion: brain still, bulbs lit without the switch-on sequence'],
      interactions: ['On load, the first 15 bulbs switch on from the centre outwards (40 ms apart) with a soft halo bloom.', 'Get started pushes the age step. There is no Log in: someone coming back on a new iPhone gets Welcome back (ON-02-back) by itself.'],
      a11y: 'Brain announced as "Brain with 15 of 45 bulbs lit, 30 minutes of glow". Headline is the first focus. Contrast of copy on sky ≥ 7:1.',
      responsive: 'On 375 × 667 the brain drops to 220 pt so both buttons stay above the fold; at the largest text size the brain shrinks first.' },
    render: () => `
      <div class="scroll over on-scene stack with-cta" style="padding-top:${BG.short() ? 84 : 110}px">
        ${ui.mind(30, 300)}
        <div class="stack g3 center" style="margin-top:22px">
          <div class="t-hero">Light up your brain</div>
          <div class="t-body-l" style="color:rgba(255,255,255,.86)">Do something offline and your bulbs light up. Each lit minute is a minute in the apps you choose.</div>
        </div>
      </div>
      <div class="cta clear on-scene">${ui.btn('Get started', { kind: 'light', go: 'ON-03' })}<div class="hint" style="color:rgba(255,255,255,.7);margin-top:0">Free. No sign-up needed.</div></div>` });

  /* ---------- ON-02, welcome back: a Brainglow backup was found in this person's iCloud (P1: iCloud, no sign-in) ---------- */
  const BACK_GLOW = 50;
  S({ id: 'ON-02-back', name: 'Welcome back', group: 'Onboarding', wf: 'ON-02', variantOf: 'ON-02', scene: 'calm', ambient: 14, light: true,
    spec: { purpose: 'On a new or reset iPhone, bring back someone’s glow from their iCloud with no sign-in. Brainglow uses the iCloud account already on the phone.',
      layout: 'As Welcome: the sky, the brain lit to the saved glow, "Welcome back" and one line on what comes back, then Restore my glow and Start fresh pinned above the home indicator.',
      components: ['Brainglow mind (lg, saved glow)', 'Primary light button', 'Text button on scene', 'Confirm dialog', 'Toast'],
      states: ['Backup found (this screen)', 'No backup, iCloud off or offline: the normal Welcome (ON-02)', 'Still checking iCloud: the normal Welcome; this screen takes over if a backup turns up within 3 s'],
      interactions: ['On first launch the app asks CloudKit for the iCloud account status, then looks for a Brainglow profile in the private database. Nothing goes anywhere else.', 'Restore my glow brings back activities, glow history, streak, goals and settings. iPhone keeps Screen Time access and app choices on each device, so it then asks for Screen Time access and the apps to pause again, and lands on Home with a toast "Your glow is back".', 'Start fresh asks first: "Start fresh? This replaces the glow saved in your iCloud." Start fresh (red) runs the normal setup; Cancel stays here.'],
      a11y: 'Headline is the first focus. The brain is announced with its lit bulbs. The confirm dialog is an alertdialog with focus on Cancel.',
      responsive: 'As Welcome.' },
    render: () => `
      <div class="scroll over on-scene stack with-cta" style="padding-top:${BG.short() ? 84 : 110}px">
        ${ui.mind(BACK_GLOW, 300)}
        <div class="stack g3 center" style="margin-top:22px">
          <div class="t-hero">Welcome back</div>
          <div class="t-body-l" style="color:rgba(255,255,255,.86)">Your glow is saved in your iCloud. Your streak, activities and history come back on this iPhone.</div>
        </div>
      </div>
      <div class="cta clear on-scene">${ui.btn('Restore my glow', { kind: 'light', act: 'restoreGo' })}<button class="txtbtn" style="align-self:center;min-height:40px" data-act="restoreFreshAsk">Start fresh</button></div>` });
  BG.actions.restoreGo = () => { const s = BG.state; s.restored = true; s.firstRun = false; BG.go('ON-09'); };
  BG.actions.restoreDone = () => { const s = BG.state; s.restored = false; s.firstRun = false; s.tourPending = false; BG.go('HM-01', 'fade'); BG.toast('Your glow is back'); };
  BG.actions.restoreFreshAsk = () => BG.dialog({ title: 'Start fresh?', text: 'This replaces the glow saved in your iCloud.',
    actions: [{ label: 'Start fresh', kind: 'danger', act: 'restoreFresh' }, { label: 'Cancel', kind: 'primary', closeSheet: true }] });
  BG.actions.restoreFresh = () => { BG.closeSheet(true); BG.state.restored = false; BG.go('ON-03'); };

  /* ---------- ON-03 Your age range (Brainglow is for everyone; the range only sets defaults) ---------- */
  const AGE = [['u13', 'Under 13'], ['13-17', '13 to 17'], ['18+', '18 or older']];
  BG.actions.ageAsk = () => {
    if (BG.isAndroid && BG.isAndroid()) { BG.state.ageManual = true; BG.refresh(); return; }
    BG.openSheet('ageSys', { cls: 'sys' });
  };
  BG.sheet('ageSys', () => `<div class="stack g3 center" style="align-items:center">
      <span class="sys-ic" aria-hidden="true">${A.mind({ minutes: 50, size: 58, still: true })}</span>
      <b style="font-size:19px">Share Your Age Range?</b>
      <p style="margin:0;font-size:14px;line-height:19px;opacity:.8">“Brainglow” would like to know if you’re under 13, 13 to 17, or 18 or older. Your birthday isn’t shared.</p>
      <div class="sys-kv"><span>Your Apple Account</span><b>18 or older</b></div>
      <button class="sys-btn" data-act="ageShare">Share Age Range</button>
      <button class="sys-btn plain" data-act="ageDont">Don’t Share</button>
      <span style="font-size:12px;opacity:.6">You can change this in Settings › Apple Account.</span></div>`);
  BG.actions.ageShare = () => { const s = BG.state; BG.closeSheet(true); s.ageShared = true; s.ageRange = '18+'; BG.toast('Age range shared: 18 or older'); BG.go('ON-05'); };
  BG.actions.ageDont = () => { BG.closeSheet(true); BG.state.ageManual = true; BG.refresh(); };
  /* a tap chooses (check), Continue moves on (C31); nothing is pre-selected, so the person always picks their own range */
  BG.actions.agePick = (el, d) => { const s = BG.state; s.ageChosen = d.r; s.ageRange = d.r; if (d.r !== '18+') s.ob.analytics = false; BG.haptic('selection'); BG.refresh(); };
  BG.actions.ageNext = () => { const s = BG.state; if (!s.ageChosen) return; BG.go(s.ageChosen === 'u13' ? 'ON-04' : 'ON-05'); };
  S({ id: 'ON-03', name: 'Which age group?', group: 'Onboarding', wf: 'ON-03',
    spec: { purpose: 'Brainglow is for everyone. Ask one light question, an age range, so the right defaults apply: under 13 sets up with a parent; under 18 keeps buddies and usage stats off. No birthday, no form.',
      layout: 'Progress 1 of 13. Title "Which age group are you in?" and one line, three 60 pt choice rows with radio rings, and Continue pinned (disabled until a range is chosen). No illustration, no extra explanation rows.',
      components: ['Top bar with progress', 'List row (choice) ×3'],
      states: ['Default: three choices', 'Native, iOS 26+: if the Apple Account already shares an age range through Declared Age Range, this screen is skipped and the shared range is used. If iOS asks, Apple shows its own sheet; this screen is only the fallback', 'After a choice: Under 13 → Set up with a parent (ON-04); otherwise → Your data, plainly (ON-05)'],
      interactions: ['Tapping a row chooses it (check, selection haptic). Continue moves on: Under 13 → Set up with a parent, otherwise Your data. Nothing is pre-selected (C31).', 'Brainglow keeps only the range on the phone; it never sees a birth date.'],
      a11y: 'The three rows are a radio group labelled "Which age group are you in?". Progress exposes "step 1 of 8".',
      responsive: 'Rows grow with Dynamic Type; the list scrolls above the pinned Continue on short screens.' },
    render: (s) => `${ui.topbar({ left: 'back', progress: [1, 13] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px">
        <div class="stack g2"><div class="t-title">Which age group are you in?</div><div class="t-cap">It sets safe defaults for you. No birthday needed.</div></div>
        <div class="list" role="radiogroup" aria-label="Which age group are you in?">${AGE.map(([r, l]) => ui.row({ title: l, act: 'agePick', data: { 'data-r': r, role: 'radio', 'aria-checked': String(s.ageChosen === r) }, trail: ui.choice(s.ageChosen === r) })).join('')}</div>
      </div>
      <div class="cta">${ui.btn('Continue', { act: 'ageNext', disabled: !s.ageChosen })}</div>` });

  /* ---------- ON-04 Set up with a parent (under 13) ---------- */
  BG.actions.parentAsk = () => BG.sysAlert({ title: 'Parent or Guardian Approval', text: 'A parent or guardian in your Family Sharing group needs to enter their Apple Account password to let “Brainglow” use Screen Time.', buttons: [['Not Now', 'closeAlert'], ['Continue', 'parentYes']],
    android: { icon: 'users', title: 'Ask a parent?', text: 'A parent approves Brainglow in Google Family Link. Nothing leaves this phone.', buttons: [['Ask parent', 'parentYes'], ['Not now', 'closeAlert']] } });
  BG.actions.parentYes = () => { const s = BG.state; BG.closeSheet(true); s.parentOk = true; s.blocking = 'on'; s.ob.analytics = false; BG.toast('Approved by your parent'); BG.go('ON-05'); };
  S({ id: 'ON-04', name: 'Set up with a parent', group: 'Onboarding', wf: 'ON-04', scene: 'calm', ambient: 8, light: true, demo: { ageRange: 'u13' },
    spec: { purpose: 'Under 13, set Brainglow up with a parent or guardian, the way iPhone requires for Screen Time apps on a child’s device, and keep everything on the phone.',
      layout: 'Calm sky (no sun or moon). Back (glass) top left. Brain (190 pt), title and one line, then "Ask a parent to approve" and "I picked the wrong range" pinned. No extra cards.',
      components: ['Scene', 'Brainglow mind', 'Light button', 'Text button', 'System alert (Family Sharing approval)'],
      states: ['Default', 'Waiting for the parent: the system asks for the parent’s Apple Account password on this iPhone', 'Approved: toast and continue to Your data, plainly, where the parent agrees to the terms', 'Not in Family Sharing: "Ask a parent to set up Family Sharing first" with a help link', 'Android: Google Family Link approval'],
      interactions: ['The button asks iPhone for Screen Time access with child authorisation (FamilyControls .child); iOS shows the parent approval.', 'For under-13s Brainglow has no account, buddies, analytics or crash reports, and sends nothing to our servers (COPPA).', 'iPhone’s child authorisation stops the child deleting Brainglow without the parent; the screen says so, so parents know before they approve (C42).', '"I picked the wrong range" goes back to the age step.'],
      a11y: 'Headline is the first focus. Promises are a list.',
      responsive: 'The brain shrinks first on small phones; buttons stay pinned.' },
    render: () => `${ui.topbar({ left: 'back', clear: true, glass: true })}
      <div class="scroll over on-scene stack g4 with-cta" style="padding-top:${BG.short() ? 84 : 100}px">
        ${ui.mind(20, 190)}
        <div class="stack g2 center"><div class="t-title">Let’s set this up with a parent</div><div class="t-body" style="color:rgba(255,255,255,.86)">${BG.isAndroid() ? 'A parent approves it once in Google Family Link. Nothing you do leaves this phone.' : 'A parent or guardian in your Family Sharing group approves it once. Nothing you do leaves this iPhone.'}</div>${BG.isAndroid() ? '' : '<div class="t-cap" style="color:rgba(255,255,255,.78)">Once a parent approves, only they can delete Brainglow from this iPhone.</div>'}</div>
      </div>
      <div class="cta clear">${ui.btn('Ask a parent to approve', { kind: 'light', act: 'parentAsk', icon: 'users' })}<button class="btn btn-ghost" style="align-self:center;color:#fff" data-back>I picked the wrong range</button></div>` });

  /* ---------- ON-05 Consent ---------- */
  S({ id: 'ON-05', name: 'Your data, plainly', group: 'Onboarding', wf: 'ON-05',
    spec: { purpose: 'Get consent to the terms and privacy policy, with optional usage stats and crash reports kept separate and off by default (C42).',
      layout: 'Progress 2 of 8. Title, a card of four plain promises, two toggle rows, pinned primary button with a hint while disabled.',
      components: ['Top bar with progress', 'List row', 'Toggle row', 'Primary button', 'Hint text'],
      states: ['Button disabled until the terms toggle is on', 'Enabled'],
      interactions: ['Toggle knob springs (260 ms). Button fades from 42% to full opacity when enabled.'],
      a11y: 'Toggles are switches with labels; the disabled button explains why in the hint.', responsive: 'Card scrolls under the pinned button.' },
    render: (s) => { const kid = s.ageRange === '13-17' || s.ageRange === 'u13';
      return `${ui.topbar({ left: 'back', progress: [2, 13] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px">
        <div class="t-title">Your data, plainly</div>
        <div class="list plain">${[['phone', 'Your app choices stay on this phone'], ['shield', 'No ads. We never sell your data'], ['export', 'Export or delete everything any time'], ['eye', 'We never see your messages or browsing']].map(([i, t]) => ui.row({ lead: A.icon(i), title: t })).join('')}</div>
        <div class="card stack g3">
          <div class="row g3"><span class="grow t-body">${s.ageRange === 'u13' ? 'My parent or guardian agrees to the' : 'I agree to the'} <button style="text-decoration:underline;font:inherit;color:inherit" data-sheet="legalDoc" data-p="terms">terms</button> and <button style="text-decoration:underline;font:inherit;color:inherit" data-sheet="legalDoc" data-p="privacy">privacy policy</button></span>${ui.toggle(s.ob.consent, { set: `ob.consent:${!s.ob.consent}`, label: 'Agree to terms' })}</div>
          <div class="divider"></div>
          ${kid ? '<div class="row g3"><span class="grow t-body">Usage stats stay off<br><span class="t-cap">Under 18, Brainglow sends no usage stats or crash reports.</span></span></div>'
            : `<div class="row g3"><span class="grow t-body">Share anonymous usage stats and crash reports<br><span class="t-cap">Optional. Helps us fix bugs. Never your activities or apps.</span></span>${ui.toggle(s.ob.analytics, { act: 'obShare', label: 'Share anonymous usage stats and crash reports' })}</div>`}
        </div>
      </div>
      <div class="cta">${ui.btn('Agree and continue', { go: 'ON-17', disabled: !s.ob.consent })}${s.ob.consent ? '' : '<div class="hint">Turn on the first switch to continue</div>'}</div>`; } });

  BG.actions.obShare = () => { const s = BG.state, v = !s.ob.analytics; s.ob.analytics = v; s.priv.crash = v; BG.refresh(); };

  /* ---------- ON-06 Goals ---------- */
  BG.actions.obGoal = (el, d) => { const g = BG.state.ob.goals; const i = g.indexOf(d.id); i >= 0 ? g.splice(i, 1) : g.push(d.id); BG.state.goals = g.slice(); BG.refresh(); };
  S({ id: 'ON-06', name: 'Goals', group: 'Onboarding', wf: 'ON-06',
    spec: { purpose: 'Capture what the person wants more of. Goals order the catalogue and pick starter activities.',
      layout: 'Progress 4 of 13. Title and note, seven tiles in a 2-column grid (10 pt gaps), pinned Continue.',
      components: ['Tiles (multi-select)', 'Category badge', 'Primary button'], states: ['None selected: Continue disabled', 'One or more selected'],
      interactions: ['Tile press scales to 97%; selection adds a 2.5 pt Spruce ring and a check that pops in.'],
      a11y: 'Tiles are toggle buttons with aria-pressed; selection never relies on colour alone (check mark + ring).', responsive: 'One column at accessibility text sizes.' },
    render: (s) => `${ui.topbar({ left: 'back', progress: [4, 13] })}
      <div class="scroll with-cta stack g4" style="padding-top:110px">
        <div class="stack g2"><div class="t-title">What do you want more of?</div><div class="t-cap">Pick any. You can change these later.</div></div>
        <div class="tiles">${BG.GOALS.map(g => { const on = s.ob.goals.includes(g.id); return `<button class="tile ${on ? 'on' : ''}" aria-pressed="${on}" data-act="obGoal" data-id="${g.id}"><span class="ti">${A.cat(g.cat, 40)}</span><b>${g.name}</b><span class="ck">${A.icon('check', 'sm')}</span></button>`; }).join('')}</div>
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-18', disabled: !s.ob.goals.length })}</div>` });

  /* ---------- ON-07 Starter activities ---------- */
  S({ id: 'ON-07', name: 'Picked for your goals', group: 'Onboarding', wf: 'ON-07',
    spec: { purpose: 'Show how goals shape the catalogue and let people keep, drop or add starter activities.',
      layout: 'Progress 4 of 8. Title and one line, then "Create my own" (small secondary button with +) and "See all categories" side by side so both are in the first screenful, then one card per suggested category with activity rows (badge, name, duration, earn) and a toggle each.',
      components: ['Section label', 'List row with toggle', 'Category badge', 'Text button', 'Primary button'], states: ['All on (default)', 'All off: hint, Continue still works'],
      interactions: ['Toggles spring; earn values use tabular numerals so they align.'], a11y: 'Each toggle label includes the activity and what it earns.', responsive: 'Rows wrap long names to two lines.' },
    render: (s) => {
      const cats = BG.orderedCats(s).slice(0, 2);
      return `${ui.topbar({ left: 'back', progress: [10, 13] })}
      <div class="scroll with-cta stack g4" style="padding-top:110px">
        <div class="stack g2"><div class="t-title">A few to start with</div><div class="t-cap">Keep the ones you like. Every 2 minutes offline lights 1 minute of glow.</div></div>
        <div class="row g2 wrap">${ui.btn('Create my own', { kind: 'secondary', sm: true, icon: 'plus', act: 'acNewDraft', go: 'AC-04', mode: 'modal' })}<button class="btn btn-ghost sm" data-go="AC-01">See all categories</button></div>
        ${cats.map(c => `<div class="section-label">${c.name}</div><div class="list">${BG.TASKS.filter(t => t.cat === c.id).slice(0, 2).map(t => ui.row({ lead: A.cat(t.cat, 36), leadBg: 'transparent', title: t.name, sub: `${t.dur} min · earns ${Math.floor(t.dur / 2)} min`, trail: ui.toggle(true, { label: t.name }) })).join('')}</div>`).join('')}
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-08' })}</div>`;
    } });

  /* ---------- ON-08 How glow works (C27: was "Meet your brain") ---------- */
  S({ id: 'ON-08', name: 'How glow works', group: 'Onboarding', wf: 'ON-08', scene: 'calm', ambient: 10, light: true,
    spec: { purpose: 'Teach the bulb model before permissions: offline time lights bulbs, apps use the light, light fades after 24 hours.',
      layout: 'Calm sky. Brain (240 pt) with a live demo, the plain title "How glow works", three short numbered rules in a glass card (15 pt type, 22 pt lines, 18 pt between rules so they read easily, one line each), Got it pinned. No character introduction (C27).',
      components: ['Brainglow mind (charging)', 'Glass card', 'Vertical steps', 'Light button'], states: ['Demo playing', 'Reduced motion: still frames with the same numbers'],
      interactions: ['The next bulb pulses while "charging", then switches on with a 600 ms spring pop. Tap the brain to replay.'],
      a11y: 'Rules are an ordered list because they are a sequence. The demo has a text equivalent.', responsive: 'Brain shrinks to 200 pt on small phones.' },
    render: () => `${ui.topbar({ left: 'back', clear: true, glass: true, right: '<button class="txtbtn" data-go="ON-09">Skip</button>' })}
      <div class="scroll over on-scene stack g5 with-cta" style="padding-top:${BG.short() ? 84 : 96}px">
        <div data-act="replayDemo" id="demoMind">${ui.mind(12, BG.short() ? 200 : 250, { charging: true })}</div>
        <div class="t-title center">How glow works</div>
        <ol class="glasscard stack" style="margin:0;padding:22px 14px 22px 34px;gap:18px;font-size:15px;line-height:22px">
          <li><b>2 minutes offline</b> = 1 minute of glow.</li>
          <li><b>Spend glow</b> on the apps you choose.</li>
          <li><b>Unused glow fades</b> after 24 hours.</li>
        </ol>
      </div>
      <div class="cta clear">${ui.btn('Got it', { kind: 'light', go: 'ON-09' })}</div>`,
    mount: (el) => { if (BG.state.reduceMotion) return; let m = 12; const box = el.querySelector('#demoMind'); const t = setInterval(() => { if (!document.body.contains(box)) return clearInterval(t); m = m >= 30 ? 12 : m + 2; box.innerHTML = ui.mind(m, BG.short() ? 200 : 250, { charging: true, float: false }); }, 700); } });

  /* ---------- ON-09 Permission ---------- */
  BG.actions.askPermission = () => BG.state.parentOk ? (BG.state.blocking = 'on', BG.toast('Already approved by your parent'), BG.go('ON-11')) : BG.sysAlert({ title: '“Brainglow” Would Like to Access Screen Time', text: 'Providing “Brainglow” access to Screen Time may allow it to see your activity data, restrict content, and limit the usage of apps and websites.', buttons: [['Continue', 'permAllow'], ['Don’t Allow', 'permDeny']] });
  BG.actions.permAllow = () => { BG.closeSheet(true); BG.state.blocking = 'on'; BG.go('ON-11'); };
  BG.actions.permDeny = () => { BG.closeSheet(true); BG.state.blocking = 'off'; BG.go('ON-10'); };
  S({ id: 'ON-09', name: 'Allow Screen Time access', group: 'Onboarding', wf: 'ON-09',
    spec: { purpose: 'Explain why Brainglow needs Screen Time access before the system prompt (FR-02, U1).',
      layout: 'Progress 11 of 13. Title, one line, three reason rows, one pinned Continue. No "Not now" and no picture of Apple’s alert: App Review (5.1.1(iv)) rejects pre-prompts that can be skipped or that point at the system button (C42).',
      components: ['List row', 'Primary button', 'System alert (native)'],
      states: ['Default', 'Waiting for system result (button spinner)', 'Granted → app picker', 'Denied (Don’t Allow on Apple’s alert) → limited mode'],
      interactions: ['Continue always shows the native iOS alert; in the prototype it is simulated. Saying no happens only on Apple’s alert, which leads to Limited mode. Android shows two steps (usage access, then accessibility).'],
      a11y: 'Reasons read as a list.', responsive: 'Rows grow with text; the button stays pinned.' },
    render: (s) => `${ui.topbar({ left: 'back', progress: [11, 13] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px">
        <div class="t-title">Let Brainglow pause your apps</div><div class="t-cap">To pause the apps you choose, ${BG.isAndroid() ? 'Android' : 'iPhone'} needs your permission.</div>${BG.isAndroid() ? '<div class="t-cap">Android asks for two permissions in Settings: usage access and display over other apps.</div>' : ''}
        <div class="list plain">${ui.row({ lead: A.icon('lock'), title: 'How we use it', sub: 'Pause the apps you pick until you spend your glow' })}${ui.row({ lead: A.icon('eye'), title: 'What we never see', sub: 'Messages, browsing or which apps you open' })}${ui.row({ lead: A.icon('hand'), title: "You're in control", sub: 'Turn it off any time in Settings' })}</div>
        ${BG.isAndroid() ? `<div class="card flat stack g2" style="padding:14px 16px;background:var(--surface-2);font-family:var(--sys)" aria-hidden="true"><div style="font-size:12px;color:var(--text-3)">Settings › Usage access</div><div class="row between"><span class="row g2"><span style="width:28px;height:28px;border-radius:8px;background:#1B2340;display:grid;place-items:center;overflow:hidden">${A.mind({ minutes: 50, size: 28, still: true })}</span><b style="font-weight:600;font-size:15px">Brainglow</b></span><span style="width:40px;height:24px;border-radius:12px;background:var(--primary);position:relative;box-shadow:0 0 0 3px var(--amber)"><i style="position:absolute;right:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff"></i></span></div><div style="font-size:13px;color:var(--text-2)">Permit usage access</div></div>` : ''}
      </div>
      <div class="cta">${ui.btn('Continue', { act: 'askPermission' })}</div>` });

  /* ---------- ON-10 Limited mode ---------- */
  S({ id: 'ON-10', name: 'Limited mode', group: 'Onboarding', wf: 'ON-10',
    spec: { purpose: 'Make declining permission a clear path that still works (U1).', layout: 'Status pill, title, what-still-works list, two actions.',
      components: ['Status pill (off)', 'List row', 'Primary button', 'Secondary button'], states: ['Default', 'Returned from Settings still off'],
      interactions: ['Turn on blocking re-opens the explainer (or system Settings on iOS once denied).'], a11y: 'Status in words, never colour alone.', responsive: 'Buttons stack.' },
    render: () => `${ui.topbar({ left: 'back', progress: [11, 13] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px">
        <span class="pill pill-off" style="align-self:flex-start"><span class="dot"></span>Blocking off</span>
        <div class="t-title">You can still light up</div>
        <div class="list plain">${ui.row({ lead: A.icon('check'), title: 'Earn glow', sub: 'Works' })}${ui.row({ lead: A.icon('check'), title: 'Track offline time', sub: 'Works' })}${ui.row({ lead: A.icon('lock'), title: 'Pause apps', sub: 'Needs blocking turned on' })}</div>
      </div>
      <div class="cta">${ui.btn('Turn on blocking', { go: 'ON-09', mode: 'replace' })}${ui.btn('Continue without it', { kind: 'secondary', go: 'ON-12' })}</div>` });

  /* ---------- ON-11 Choose apps ---------- */
  BG.actions.pickApp = (el, d) => { const a = BG.state.ob.apps; const i = a.indexOf(d.app); i >= 0 ? a.splice(i, 1) : a.push(d.app); BG.refreshSheet(); };
  BG.actions.pickDone = () => { BG.state.restricted = BG.state.ob.apps.slice(); BG.closeSheet(); setTimeout(BG.refresh, 250); };
  BG.sheet('picker', (s) => `<div class="row between" style="margin-bottom:6px"><button class="txtbtn" data-close-sheet>Cancel</button><b>Choose apps</b><button class="txtbtn" data-act="pickDone">Done</button></div>
      <div class="t-cap" style="margin-bottom:10px">${BG.isAndroid() ? 'Choose the apps to pause.' : 'System picker (iOS shows its own).'} Apps you pick stay paused until you spend glow.</div>
      <div class="list">${['Instagram', 'YouTube', 'Reddit', 'X', 'Snapchat', 'Games'].map(a => { const on = s.ob.apps.includes(a); return `<button class="lrow" data-act="pickApp" data-app="${a}" role="checkbox" aria-checked="${on}"><span class="lead">${A.app(a, { sm: true })}</span><span class="tx"><b>${a}</b></span>${ui.choice(on)}</button>`; }).join('')}</div>`);
  S({ id: 'ON-11', name: 'Choose distracting apps', group: 'Onboarding', wf: 'ON-11',
    spec: { purpose: 'Pick the apps that wait for your glow.', layout: 'Progress 7 of 8. Title, picker button, a card summarising the chosen apps as icons with lock badges.',
      components: ['Secondary button', 'App icon (locked)', 'Bottom sheet (picker)', 'Primary button'], states: ['None chosen: Continue disabled, Skip available', 'Apps chosen'],
      interactions: ['Picker opens as a sheet (system picker on iOS). Lock badges pop onto icons when you return.'], a11y: 'Summary reads as "4 apps paused: Instagram, YouTube, Reddit, X".', responsive: 'Icons wrap; large text shows a list instead.' },
    render: (s) => `${ui.topbar({ left: 'back', progress: [12, 13] })}
      <div class="scroll with-cta stack g5" style="padding-top:110px">
        <div class="stack g2"><div class="t-title">Which apps should wait?</div><div class="t-cap">They stay paused until you spend your glow. Essentials always stay open.</div></div>
        ${ui.btn('Choose apps', { kind: 'secondary', sheet: 'picker', icon: 'plus' })}
        <div class="card stack g3"><div class="t-micro">${s.restricted.length} apps paused</div><div class="apps">${s.restricted.map(a => `<div class="ap">${A.app(a, { locked: true })}<span>${a}</span></div>`).join('')}</div></div>
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-12', disabled: !s.restricted.length })}<button class="btn btn-ghost" style="align-self:center" data-go="ON-10">Skip for now</button></div>` });

  /* ---------- ON-12 Essentials ---------- */
  S({ id: 'ON-12', name: 'These always stay open', group: 'Onboarding', wf: 'ON-12',
    spec: { purpose: 'Make sure calls, messages, emergency and maps stay open, plus any apps the person adds (banking, work, accessibility tools). Never promise more than this in store copy (rule 2.3.14, C42).',
      layout: 'Progress 8 of 8. Locked rows for system essentials, user additions, an info banner if an app was in both lists.',
      components: ['List row (locked)', 'App icon', 'Secondary button', 'Banner (info)', 'Primary button'], states: ['Default', 'Overlap banner'],
      interactions: ['Add apps opens the system picker. Essential always wins over restricted.'], a11y: 'Locked rows say "Always open".', responsive: 'Rows grow with text.' },
    render: (s) => `${ui.topbar({ left: 'back', progress: [13, 13] })}
      <div class="scroll with-cta stack g4" style="padding-top:110px">
        <div class="t-title">These always stay open</div>
        <div class="list">${s.essentials.map(a => ui.row({ lead: A.app(a, { sm: true }), leadBg: 'transparent', title: a, sub: 'Always open', trail: A.icon('lock', 'sm') })).join('')}</div>
        ${ui.btn('Add apps to keep open', { kind: 'secondary', icon: 'plus', sheet: 'picker' })}
        ${ui.banner('info', 'Emergency calls and SOS can never be paused.')}
      </div>
      <div class="cta">${ui.btn('Continue', { go: 'ON-13', mode: 'modal' })}</div>` });

  /* ---------- ON-13 Setting up ---------- */
  S({ id: 'ON-13', name: 'Setting up blocking', group: 'Onboarding', wf: 'ON-13',
    spec: { purpose: 'Apply restrictions and confirm they work before saying blocking is on, then give the one-time welcome glow (10 min, L11) so anyone, an App Reviewer included, can try an unlock straight away.', layout: 'Centred steps (28 pt markers), then the result in place: the brain with 5 bulbs lit and one line about the 10 free minutes.',
      components: ['Vertical steps', 'Status pill', 'Brainglow mind (empty)', 'Primary button'], states: ['Applying', 'Ready', 'Ready after Welcome back: "Your glow is back", no welcome glow, Continue goes to Home', 'Could not confirm (degraded)'],
      interactions: ['Each step ticks as the device confirms (marker springs to filled). Never claims success without confirmation.'], a11y: 'Step changes are announced politely.', responsive: 'Single column.' },
    render: (s, p) => p.ready ? `
      <div class="scroll stack g5 center" style="padding-top:150px;align-items:center">
        <span class="pill pill-on"><span class="dot"></span>Blocking on</span>
        ${ui.mind(s.restored ? s.balance : BG.WELCOME_GLOW, 220, { float: false })}
        <div class="t-title">${s.restricted.length} apps now wait for your glow</div>
        <div class="t-cap">${s.restored ? 'Your glow is back. Do something offline to light more.' : `Here are ${BG.WELCOME_GLOW} free minutes of glow to try an unlock. Do something offline to light more.`}</div>
      </div><div class="cta">${s.restored ? ui.btn('Continue', { act: 'restoreDone' }) : ui.btn('Continue', { go: 'ON-14', act: 'firstRun' })}</div>` : `
      <div class="scroll stack g6" style="padding-top:220px;align-items:center">
        <div class="steps" id="setupSteps">${['Saving your choices', 'Pausing your apps', 'Checking it works'].map((t, i) => `<div class="st ${i === 0 ? 'now' : ''}"><i>${A.icon('check', 'sm')}</i>${t}</div>`).join('')}</div>
        <div class="t-cap">This takes a few seconds.</div></div>`,
    mount: (el, s, p) => { if (p.ready) return; const st = el.querySelectorAll('.st'); let i = 0; const step = () => { if (!document.body.contains(el)) return; st[i].classList.remove('now'); st[i].classList.add('done'); i++; if (i < st.length) { st[i].classList.add('now'); setTimeout(step, 750); } else setTimeout(() => BG.go('ON-13', 'replace', { ready: true }), 450); }; setTimeout(step, 750); } });
  /* welcome glow (L11, C42): 10 free minutes once, at the end of set-up, so an unlock can be tried before any activity.
     It doesn't count toward the daily earning limit (todayEarned stays 0) and fades after 24 hours like any glow. */
  BG.WELCOME_GLOW = 10;
  BG.welcomeLedger = () => { const d = new Date(), h = d.getHours(); return [{ t: `Today, ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`, what: 'Welcome glow', d: BG.WELCOME_GLOW, kind: 'gift', local: true }]; };
  BG.actions.firstRun = () => { Object.assign(BG.state, { balance: BG.WELCOME_GLOW, todayEarned: 0, todaySpent: 0, firstRun: true, ledger: BG.welcomeLedger() }); };

  /* ---------- HM-01 Home ---------- */
  function homeBody(s) {
    const lit = ui.bulbsLit(s.balance);
    const empty = s.balance === 0;
    const firm = !!(BG.wdActive && BG.wdActive(s) && s.wd.mode === 'firm');
    const quiet = !!(BG.quiet && BG.quiet(s)); /* after bedtime: no activity prompts (C32) */
    const sugg = BG.orderedCats(s).slice(0, 3).map(c => BG.TASKS.find(t => t.cat === c.id));
    const note = s.morningNote ? `<div class="banner banner-glass">${A.icon('sun')}<div><b>3 bulbs switched off overnight.</b> You have ${s.balance} min left. Yesterday: 40 min offline. <button class="link" data-set="morningNote:false">Dismiss</button></div></div>` : '';
    const limited = s.blocking === 'off' ? `<div class="banner banner-glass">${A.icon('info')}<div><b>Blocking is off.</b> Your glow still counts. <button class="link" data-go="ON-09">Turn on</button></div></div>` : '';
    const ovr = s.blocking === 'override' ? `<div class="banner banner-glass">${A.icon('unlock')}<div><b>Override on</b> until 6:40 pm. Your glow is unchanged. <button class="link" data-act="endOverride">End override</button></div></div>` : '';
    const paused = s.blocking === 'paused' ? `<div class="banner banner-glass">${A.icon('pause')}<div><b>Blocking paused</b> until 9:00 am tomorrow. <button class="link" data-act="resumeBlocking">Resume now</button></div></div>` : '';
    const welcome = s.firstRun && s.ledger.length && s.ledger.every(l => l.kind === 'gift'); /* welcome glow only, nothing earned yet (L11, C42) */
    const sub = empty ? (quiet ? '' : 'Your brain is ready to light up') : welcome ? `Here are ${s.balance} free minutes to try an unlock` : `${ui.bulbsLine(s.balance)}<span>${lit >= 45 ? 'All 45 bulbs lit' : `${lit} of 45 bulbs`}</span>`; /* no invitation to act after bedtime (C36) */
    return `
      <div class="row between" style="position:absolute;top:54px;left:16px;right:12px;z-index:5"><div class="row g2">${BG.wdActive && BG.wdActive(s) ? ui.wdPill(s) : ui.statusPill(s, true) + (ui.streakChip ? ui.streakChip(s) : '')}</div>${glassBtn(A.icon('user'), 'data-go="ST-01" aria-label="Settings"')}</div>
      <div class="scroll over on-scene with-tabs stack g4" style="padding-top:104px">
        ${note}${limited}${ovr}${paused}
        <div data-mindslot style="margin-top:${note || limited || ovr || paused ? 0 : 10}px">${ui.mind(s.balance, 300, { charging: !!s.task, dimming: !!s.unlock })}</div>
        ${ui.balance(s.balance, sub)}
        ${!empty && !welcome && s.expiring.n ? `<div class="t-cap center">${s.expiring.n} min fade in ${s.expiring.label}</div>` : ''}
        ${quiet ? `<div class="bed-note" role="status">${A.icon('moon')}<b>It\u2019s past your bedtime</b><span>Nothing to do until ${BG.t12(s.wd.end)}. Sleep well.</span></div>` : ''}
        <div class="btn-row" style="margin-top:4px">
          ${s.unlock ? ui.btn(`${s.unlock.app} · <span data-bind="unlockLeft">${BG.fmt(s.unlock.remaining)}</span>`, { kind: 'glass', go: 'UN-06', mode: 'modal' })
            : ui.btn('Use time', { kind: 'glass', go: 'UN-01', disabled: empty || s.blocking === 'off' || firm, icon: 'unlock', data: { 'data-tour': 'spend' } })}
          ${quiet ? '' : ui.btn(empty ? 'Light the first bulb' : 'Start activity', { kind: 'light', go: 'AC-01', mode: 'tab', icon: 'sparkle', data: { 'data-tour': 'earn' } })}
        </div>
        ${s.blocking === 'off' && !empty ? '<div class="t-cap center">Apps aren’t paused right now, so there’s nothing to unlock.</div>' : ''}
        ${firm ? `<div class="t-cap center">Firm wind-down: glow unlocks wait until ${BG.t12(s.wd.end)}. Override still works.</div>` : ''}
        <div class="glasscard stack g3">
          <div class="row between"><span class="t-micro" style="color:rgba(255,255,255,.75)">Today</span><button class="txtbtn" style="min-height:24px;padding:0;font-size:13px" data-sheet="howGlow">How glow works</button></div>
          <div class="stack g1"><div class="row between t-body"><span>Earned</span><b class="t-num">${s.todayEarned} of ${s.earnCap} min</b></div><div class="meter amber" style="background:rgba(255,255,255,.14)"><i style="width:${100 * s.todayEarned / s.earnCap}%"></i></div></div>
          <div class="stack g1"><div class="row between t-body"><span>Spent on apps</span><b class="t-num">${s.todaySpent} of ${s.spendCap} min</b></div><div class="meter" style="background:rgba(255,255,255,.14)"><i style="width:${100 * s.todaySpent / s.spendCap}%;background:#fff"></i></div></div>
        </div>
        ${ui.homeExtras ? ui.homeExtras(s) : ''}
        ${quiet ? '' : `<div class="section-label">For your goals</div>`}
        ${quiet ? '' : `<div class="row g3" style="overflow-x:auto;margin:0 -20px;padding:0 20px 4px;scrollbar-width:none">${sugg.map(t => `<button class="glasscard stack g2" style="min-width:132px;text-align:left;padding:14px" data-act="pickTask" data-id="${t.id}" data-go="AC-03">${A.cat(t.cat, 40)}<b style="font-size:15px">${t.name}</b><span class="t-cap">${t.dur} min · +${Math.floor(t.dur / 2)} min</span></button>`).join('')}</div>`}
        <button class="txtbtn" style="align-self:center;font-size:14px;opacity:.9" data-sheet="override">Need an app right now? Override</button>
      </div>
      ${ui.minibar(s)}${ui.tabbar(0, true)}`;
  }
  S({ id: 'HM-01', name: 'Home', group: 'Home', wf: 'HM-01', tab: 0, scene: 'deep', ambient: 16, light: true,
    spec: { purpose: 'Answer at a glance: how much glow do I have, is blocking working, what is running, what can I do next.',
      layout: 'Clean sky gradient and low hills that follow the time of day (a small sun or moon, no clouds; faint stars only at night), brain floating at the top (300 pt), balance (56 pt numerals) with a glow bar, two actions in a row, a glass Today card, a horizontal row of goal cards, the override link, a floating tab bar.',
      components: ['Status pill (glass)', 'Streak chip (glass)', 'Brainglow mind (lg)', 'Balance', 'Bulb line', 'Glass button', 'Light button', 'Glass card', 'Meter', 'Category badge', 'Text button', 'Tab bar (on scene)', 'Mini bar'],
      states: ['Default (25 min, 12 of 45 bulbs, the 13th half lit)', 'Wind-down and Buddies cards under Today (Buddies hidden under 18)', 'Wind-down on at night: "Wind-down until 6:30 am" pill (HM-01 wind-down)', 'After bedtime (C32, C36): no Start activity button, no goal cards and no "ready to light up" line; under the balance a clear block with a moon, "It’s past your bedtime" (19 pt) and "Nothing to do until 6:30 am. Sleep well." Use time and Override stay', 'Fully lit (90 min): all 45 bulbs on and the brain turns pink', 'Streak shown: "9-day streak" chip beside the status pill (tap opens SK-01); hidden when turned off or before the first counted day', 'First run (dark brain)', 'Activity running (mini bar, next bulb charging)', 'Unlock running', 'Blocking off', 'Override on', 'Paused', 'Morning note'],
      interactions: ['Brain floats (6 s loop); lit bulbs breathe (3.2 s). Returning from a credit, bulbs switch on one by one with a pop and the number counts up.', 'Override and How glow works open bottom sheets.'],
      a11y: 'Balance is a live region. The brain has a text label with the bulb count and minutes. All banners are status messages with an action.', responsive: 'Small phones: brain 240 pt, cards scroll sideways. Large text: buttons stack, cards become a list.' },
    render: homeBody, mount: (el) => { homeMount(el); const s = BG.state; if (s.tourPending && !s.tourDone && !el.closest('.static')) setTimeout(() => { if (document.body.contains(el)) BG.tour(el); }, s.reduceMotion ? 0 : 450); } });
  /* ---------- Home tour (C33) ----------
     The first time someone lands on Home after set-up, a short walkthrough points at the main parts, one at a time:
     a spotlight on the part, a small card with one plain line, Next, and "Skip tour" on every step. It runs once;
     Settings › Help and support › "Take the Home tour again" replays it. */
  const TOUR = [
    ['[data-mindslot] .mind-svg', 'This is your brain', 'Time offline lights it up, one bulb at a time.'],
    ['.balance', 'Your glow', 'Each minute of glow is a minute in the apps you choose.'],
    ['[data-tour="earn"]', 'Earn glow', 'Start an activity. 2 minutes offline = 1 minute of glow.'],
    ['[data-tour="spend"]', 'Spend glow', 'Open a paused app for a set time.'],
    ['.tabbar', 'Find your way', 'Activities, your wallet and insights are down here.'],
  ];
  const tourCard = (i, n, t, p) => `<div class="tour-card" role="document"><span class="tour-n">${i + 1} of ${n}</span><b class="tour-t">${t}</b><p class="tour-p">${p}</p>
    <div class="tour-a"><button class="txtbtn tour-skip" type="button">Skip tour</button><button class="btn btn-light sm tour-next" type="button"><span>${i + 1 === n ? 'Done' : 'Next'}</span></button></div></div>`;
  BG.tour = (el) => {
    const s = BG.state, steps = TOUR.filter(([q]) => el.querySelector(q)); if (!steps.length) return;
    s.tourPending = false;
    const box = document.createElement('div'); box.className = 'tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Home tour');
    box.innerHTML = '<div class="tour-hole"></div><div class="tour-slot"></div>'; el.appendChild(box);
    const hole = box.querySelector('.tour-hole'), slot = box.querySelector('.tour-slot');
    let i = 0;
    const end = () => { s.tourDone = true; box.classList.add('out'); document.removeEventListener('keydown', key); window.removeEventListener('resize', place); setTimeout(() => box.remove(), s.reduceMotion ? 0 : 240); };
    const key = (e) => { if (e.key === 'Escape') end(); };
    /* measure the target in the screen's own (unscaled) units, then put the card below it in the top half, above it in the bottom half */
    const place = () => {
      const [q] = steps[i] || [], tg = q && el.querySelector(q), card = slot.firstElementChild; if (!tg || !card) return;
      const er = el.getBoundingClientRect(), k = er.width / (el.offsetWidth || er.width), r = tg.getBoundingClientRect();
      const pad = 8, x = (r.left - er.left) / k - pad, y = (r.top - er.top) / k - pad, w = r.width / k + pad * 2, h = r.height / k + pad * 2, H = el.offsetHeight || er.height / k;
      Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', borderRadius: q.startsWith('[data-mindslot]') ? '50%' : '22px' });
      const ch = card.offsetHeight;
      card.style.bottom = 'auto';
      card.style.top = (y + h / 2 < H * .55 ? Math.min(H - ch - 14, y + h + 14) : Math.max(56, y - ch - 14)) + 'px';
    };
    const show = () => {
      const [q, t, p] = steps[i]; if (!el.querySelector(q)) { end(); return; }
      slot.innerHTML = tourCard(i, steps.length, t, p);
      const card = slot.firstElementChild;
      card.querySelector('.tour-skip').onclick = (e) => { e.stopPropagation(); BG.haptic('selection'); end(); };
      card.querySelector('.tour-next').onclick = (e) => { e.stopPropagation(); BG.haptic('selection'); if (++i >= steps.length) end(); else show(); };
      place();
      card.querySelector('.tour-next').focus({ preventScroll: true });
    };
    window.addEventListener('resize', place);
    /* the buttons handle their own taps; anything else that reaches the overlay stops here, so nothing behind it is pressed */
    box.addEventListener('click', (e) => { e.stopPropagation(); });
    document.addEventListener('keydown', key);
    show();
  };
  BG.actions.tourAgain = () => { BG.state.tourDone = false; BG.state.tourPending = true; BG.go('HM-01', 'tab'); };
  function homeMount(el) {
    const c = BG.state.lastCredit; if (!c) return; BG.state.lastCredit = null;
    const num = el.querySelector('[data-bind="balance"]'); BG.countTo(num, c.from, c.to, 1100);
  }
  S({ id: 'HM-01-tour', name: 'Home tour', group: 'Home', wf: 'new', variantOf: 'HM-01', tab: 0, scene: 'deep', ambient: 16, light: true,
    spec: { purpose: 'A short, skippable walkthrough the first time someone lands on Home after set-up, so the main parts make sense without reading a manual.',
      layout: 'Home, dimmed, with a spotlight (soft ring) on one part at a time and a small card near it: "1 of 5", a title, one plain line, "Skip tour" (text) and Next (light, small). Steps: the brain, your glow, Start activity, Use time, the tab bar. The last step says Done.',
      components: ['Home (HM-01)', 'Spotlight', 'Tour card', 'Text button', 'Light button (small)'],
      states: ['Runs once, after the Plus screen at the end of set-up', 'Skip tour on any step ends it for good', 'After bedtime, the Start activity step is left out because the button is hidden', 'Replay: Settings › Help and support › Take the Home tour again'],
      interactions: ['The spotlight glides to the next part (380 ms ease-out); the card moves above or below it. Next and Skip give a selection haptic. Escape (keyboard) skips. Taps outside the card do nothing, so nothing is pressed by accident.', 'Reduced motion: the spotlight jumps instead of gliding.'],
      a11y: 'A modal dialog labelled "Home tour"; focus moves to Next on each step; "1 of 5" is read with the title. Skip tour is always reachable.',
      responsive: 'The card sits below the spotlight in the top half and above it in the bottom half, always inside the screen.' },
    render: (s) => homeBody(s) + `<div class="tour" aria-hidden="true"><div class="tour-hole" style="left:22px;top:104px;width:322px;height:278px;border-radius:50%"></div><div class="tour-slot">${tourCard(0, 5, TOUR[0][1], TOUR[0][2]).replace('class="tour-card"', 'class="tour-card" style="top:396px"')}</div></div>` });
  S({ id: 'HM-02', name: 'Home, first run', group: 'Home', wf: 'HM-02', tab: 0, scene: 'deep', ambient: 10, light: true, demo: { balance: 10, todayEarned: 0, todaySpent: 0, firstRun: true, ledger: [{ t: 'Today, 6:05 pm', what: 'Welcome glow', d: 10, kind: 'gift', local: true }] },
    spec: { purpose: 'Let a new person try an unlock straight away with the welcome glow, then get them to their first earned bulb (L11, C42).', layout: 'Same frame as Home with 5 bulbs lit, "10 min" and "Here are 10 free minutes to try an unlock". Use time and Start activity side by side, both enabled.',
      components: ['Brainglow mind', 'Light button', 'Glass button', 'Glass card', 'Tab bar'], states: ['Default: welcome glow only', 'After the welcome glow is used or fades with nothing earned: dark brain, "Your brain is ready to light up", Use time disabled, primary "Light the first bulb"', 'After the first activity: normal Home'],
      interactions: ['Use time opens the unlock flow (UN-01) with the 10 minutes. The welcome glow is given once per install, doesn’t count toward the daily earning limit and fades after 24 hours like any glow.'], a11y: 'The balance reads "10 minutes of glow, a welcome gift".', responsive: 'As Home.' },
    render: homeBody });
  S({ id: 'HM-01-wd', name: 'Home, wind-down on', group: 'Home', wf: 'new', variantOf: 'HM-01', tab: 0, scene: 'deep', ambient: 16, light: true, demo: { wd: { on: true, active: true } },
    spec: { purpose: 'At night with wind-down on, Home says so at the top and keeps everything else the same.',
      layout: 'As Home. The status pill becomes a glass "Wind-down until 6:30 am" pill with a moon (the streak chip steps aside to make room). The wind-down card under Today shows the times.',
      components: ['Wind-down pill (glass)', 'Brainglow mind', 'Glass card', 'Wind-down card', 'Buddies card', 'Tab bar'],
      states: ['Wind-down on, during the window', 'Outside the window: the normal status pill returns; the card shows the times', 'Under 18: no buddies card; the wind-down card fills the row'],
      interactions: ['The pill and the card open Wind-down (WD-01). Use time still works in Gentle mode; in Firm mode glow unlocks wait until morning and the button says so.'],
      a11y: 'The pill reads "Wind-down on until 6:30 am".', responsive: 'As Home; the two small cards stack at large text.' },
    render: homeBody });

  /* ---------- override & pause sheets ---------- */
  BG.sheet('override', (s) => `<div class="stack g4">
      <div class="stack g1"><div class="t-head">Need access right now?</div><div class="t-cap">Override is free and never uses your glow. Essential apps are always open.</div></div>
      <div class="list">${ui.row({ lead: A.icon('unlock'), title: 'Open one app now', sub: 'Pick the app' , act: 'overrideOne' })}${ui.row({ lead: A.icon('pause'), title: 'Pause all blocking', sub: 'For a set time', trail: '' })}</div>
      <div class="chips">${[15, 30, 60].map(m => `<button class="chip ${s.sel.ovr === m || (!s.sel.ovr && m === 30) ? 'on' : ''}" data-set="sel.ovr:${m}">${m} min</button>`).join('')}</div>
      ${ui.btn(`Pause for ${s.sel.ovr || 30} min`, { act: 'applyOverride' })}
    </div>`);
  BG.actions.applyOverride = () => { BG.state.blocking = 'override'; BG.closeSheet(); BG.toast('Override on. Your glow is unchanged.'); setTimeout(BG.refresh, 260); };
  BG.actions.overrideOne = () => { BG.haptic('medium'); BG.state.blocking = 'override'; BG.closeSheet(); BG.toast('Instagram is open. Override doesn’t use glow.'); setTimeout(BG.refresh, 260); };
  BG.actions.endOverride = () => { BG.state.blocking = 'on'; BG.refresh(); BG.toast('Blocking is back on'); };
  BG.actions.resumeBlocking = () => { BG.state.blocking = 'on'; BG.refresh(); BG.toast('Blocking is back on'); };
  S({ id: 'HM-06', name: 'Override', group: 'Home', wf: 'HM-06', kind: 'sheet', under: 'HM-01', render: (s) => BG.sheets.override(s),
    spec: { purpose: 'Give immediate, free access when something is urgent (FR-05, BR-07, U6).', layout: 'Bottom sheet: title and promise, two choice rows, duration chips, one primary button.',
      components: ['Bottom sheet', 'List row', 'Chips', 'Primary button', 'Toast'], states: ['Default (30 min)', 'Opening (button spinner)', 'Could not lift one app → pause all pre-selected'],
      interactions: ['Sheet springs up (380 ms). No task, no counter, one confirmation. A toast confirms and Home shows the override banner.'],
      a11y: 'Sheet is a modal dialog; focus moves to the first row; swipe down or tap outside to close.', responsive: 'Grows to full height at large text.' } });
  BG.sheet('pause', (s) => `<div class="stack g4"><div class="t-head">Pause blocking</div><div class="list">${['1 hour', 'Until tomorrow morning', '3 days', 'Choose a date'].map((t, i) => ui.row({ title: t, act: 'pauseApply', trail: i === 1 ? A.icon('check', 'sm') : '' })).join('')}</div><div class="t-cap">Your glow is kept. Unused glow still fades after 24 hours.</div>${ui.btn('Pause', { act: 'pauseApply' })}</div>`);
  BG.actions.pauseApply = () => { BG.state.blocking = 'paused'; BG.closeSheet(); setTimeout(() => BG.go('HM-01', 'tab'), 240); };
  S({ id: 'HM-08', name: 'Pause blocking', group: 'Home', wf: 'HM-08', kind: 'sheet', under: 'HM-01', render: (s) => BG.sheets.pause(s),
    spec: { purpose: 'Plan a break from blocking (holiday, sick day) without stopping it completely.', layout: 'Sheet with four duration rows, a note, one primary.', components: ['Bottom sheet', 'List row', 'Primary button'], states: ['Default', 'While paused: banner on Home'], interactions: ['Selecting a row checks it; Pause returns Home with a banner.'], a11y: 'Rows are radio-like buttons.', responsive: 'Scrolls at large text.' } });

  /* how glow works */
  BG.sheet('howGlow', () => `<div class="stack g4"><div class="t-head">How glow works</div>
    <div class="kv"><span>Earn</span><b>2 min offline = 1 min</b><span>Each bulb</span><b>2 min</b><span>Daily earn limit</span><b>60 min</b><span>Brain holds up to</span><b>90 min</b><span>All 45 bulbs lit</span><b>brain turns pink</b><span>Unused glow fades</span><b>after 24 h</b><span>Spending order</span><b>oldest first</b><span>Day resets</span><b>midnight, India time</b></div>
    <div class="t-cap">Timer plus your word: activities are self-reported, never photographed.</div>${ui.btn('Got it', { kind: 'secondary', closeSheet: true })}</div>`);

  /* ---------- System surfaces ---------- */
  S({ id: 'SY-01', name: 'Restriction shield (iOS)', group: 'System surfaces', wf: 'SY-01', light: true,
    spec: { purpose: 'What people see when they open a paused app, with something small and different to read each time (C19: a fresh shield). iOS shields allow only an icon, title, subtitle and two buttons.',
      layout: 'Full-screen Dusk. App icon with lock, title, then a two-line subtitle: the glow balance, then one rotating line. Primary and secondary buttons in system font. Nothing else.',
      components: ['Shield (system)', 'App icon (locked)'],
      states: ['Has glow', 'No glow ("No glow yet. Do something offline first.")', 'Rotating line, an offline idea: "Stretch for two songs."', 'Rotating line, a tiny fact: "Octopuses have three hearts."', 'Rotating line, a line of a public-domain poem: W. H. Davies, Emily Dickinson, William Wordsworth', 'Rotating line, a buddy’s cheer (18+, buddies on, shared in the last 3 hours): see SY-01 buddy cheer', 'Blocking checks failing (shown by the system as normal)'],
      interactions: ['"Close" returns to the home screen. "Use glow or earn" posts a notification that opens Brainglow (iOS shields cannot open apps).',
        'Rotation rule: the shield configuration extension picks the line each time the shield is drawn. Pools take turns (idea, fact, poem, buddy cheer), and within a pool the next unseen line is used, so nothing repeats within a day. The order is shuffled per day from the date. A buddy cheer is used only when one is fresh; otherwise that turn goes to the next pool. Lines are bundled with the app (no network) and stay under 70 characters.',
        'Prototype only: "Tap for another line" at the top shows the next one; the real shield has no such control.'],
      a11y: 'System-rendered; title plus subtitle kept under 110 characters. Poem lines name their poet.', responsive: 'System controlled.' },
    render: (s) => { const line = BG.shieldLine ? BG.shieldLine(s).text : 'Spend some, or do something offline first.'; s.shieldIdx = (s.shieldIdx || 0) + 1; /* each time the shield is drawn, the next line is ready */
      return `<div class="shield"><button class="sy-demo" data-act="shieldNext" aria-label="Prototype only: show another line">Prototype only · tap for another line</button><div style="margin-top:210px">${A.app('Instagram', { locked: true })}</div>
      <div style="font-size:24px;font-weight:700;margin-top:24px">Instagram is waiting for your glow</div>
      <div style="font-size:16px;opacity:.75;margin-top:8px;line-height:22px">${s.balance ? `You have ${s.balance} min lit.` : 'No glow yet.'}<br>${line}</div>
      <div style="position:absolute;left:24px;right:24px;bottom:48px;display:flex;flex-direction:column;gap:12px">
        <button class="btn" style="background:#fff;color:#000;font-family:var(--sys)" data-act="shieldNotify">Use glow or earn</button>
        <button class="btn" style="color:#fff;font-family:var(--sys)" data-go="HM-01" data-mode="tab">Close</button></div></div>`; }, });
  BG.actions.shieldNotify = () => BG.toast('Notification sent: Tap to open Brainglow');
  S({ id: 'SY-05', name: 'Live Activity: unlock running', group: 'System surfaces', wf: 'SY-05', light: true, scene: 'night', demo: { unlock: { app: 'Instagram', window: 10, remaining: 462 } },
    spec: { purpose: 'Show the unlock countdown on the lock screen and Dynamic Island without opening the app.', layout: 'Lock screen with a Live Activity card: app, time left, bulbs dimming, progress bar.',
      components: ['Live Activity', 'Bulb line', 'App icon'], states: ['Running', 'Last minute', 'Ended (Break over, 4 s then dismissed)'],
      interactions: ['Updates every minute from the device; the bar drains smoothly.'], a11y: 'System reads "Instagram open, 7 minutes left".', responsive: 'System controlled.' },
    render: (s) => { const u = s.unlock || { app: 'Instagram', window: 10, remaining: 462 }; return `<div class="lockscreen"><div class="lsdate">Sunday 29 November</div><div class="lstime">9:41</div></div>
      <div class="liveact"><div class="row g3">${A.app(u.app, { sm: true })}<div class="grow stack"><b style="font-size:16px">${u.app} is open</b><span style="opacity:.7;font-size:13px">Enjoy your break</span></div><b style="font-size:30px;font-variant-numeric:tabular-nums"><span data-bind="unlockLeft">${BG.fmt(u.remaining)}</span></b></div>
      <div class="lp"><i style="width:${100 * u.remaining / (u.window * 60)}%"></i></div><div class="row between" style="font-size:12px;opacity:.7"><span>Brainglow</span><span>${ui.bulbsLine(BG.state.balance)}</span></div></div>`; } });
})();
