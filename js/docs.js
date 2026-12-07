/* Page shell: prototype controls, screen gallery, components, foundations, concept B. */
(function () {
  const A = ART, ui = BG.ui, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = ui.esc;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* a scene thumbnail cropped to the part people see behind content (y 70–730) */
  const thumb = (k, t) => A.sceneAt(k, t).replace('viewBox="0 0 366 820"', 'viewBox="0 70 366 660"');

  /* ---------------- component definitions ---------------- */
  const COMPONENTS = [
    { name: 'Brainglow mind', demo: () => `<div class="row g3" style="justify-content:space-around">${A.mind({ minutes: 0, size: 96, still: true })}${A.mind({ minutes: 25, size: 96, still: true })}${A.mind({ minutes: 90, size: 96, still: true })}</div>`, scene: true,
      d: { Anatomy: 'Dark navy brain body (#181C36 to #454D80 radial), lighter folds, rim light, 45 small bulbs on a hex grid filling the whole brain (1 bulb = 2 minutes of glow; each bulb is a pear-shaped glass with filament and a threaded base, about 11 × 19 units, upright for legibility), warm halo that grows with glow.', Variants: 'lg 300 pt (Home, celebrations), md 200 pt (Wallet hero, onboarding), sm 96–120 pt (timer, sheets).', States: 'Dark and resting (0), partly lit (one bulb per 2 minutes, lighting from the centre outwards; an odd minute half-lights the next bulb), fully lit and pink (90: the body turns from navy to pink #FFDCE7 → #F5A2BF → #D66A93, folds #C4507C, halo turns rose; dark again below 90), charging (next bulb pulses during an activity), dimming (during an unlock), fading (bulbs older than 22 h flicker slowly), still (reduced motion).', Tokens: 'Glow amber #F0A92B with highlights #FFE08A and #FFFDF0; halo opacity 0.15 + 0.85 × fill. Brain pink #F5A2BF only at 90.', Motion: 'Float 6 s ease-in-out loop; lit halo breathes 3.2 s; charging bulb pulses 1.2 s; a bulb switching on pops 600 ms spring (scale 1.5); the last bulb triggers a one-time pink bloom (1100 ms cross-fade, 6% swell, one ring). Never shakes, cracks or frowns.', Accessibility: 'Always paired with the balance in text. Labelled "Brain with 12 of 45 bulbs lit, 25 minutes of glow", or "Brain fully lit and pink, all 45 bulbs, 90 minutes". Meaning never depends on animation.', Usage: 'One per screen. Never on top of the override, essential access or a blocking-status message.' } },
    { name: 'Balance and bulb line', demo: () => `${ui.balance(25, `${ui.bulbsLine(25)}<span>12 of 45 bulbs</span>`)}`, scene: true,
      d: { Anatomy: '56 pt Bricolage numerals with tabular figures, 22 pt "min" suffix, a slim glow bar that fills to 90 and a caption.', States: 'Zero ("Your brain is ready to light up"), partial ("12 of 45 bulbs"), full ("All 45 bulbs lit"; earning elsewhere says "Your brain is fully lit").', Motion: 'Count-up 1100 ms ease-out cubic after a credit, then a 420 ms spring pop.', Accessibility: 'Live region (polite). Whole minutes, rounded down.' } },
    { name: 'Buttons', demo: () => `${ui.btn('Start activity', { icon: 'sparkle' })}${ui.btn('Secondary', { kind: 'secondary' })}<div class="row g2">${ui.btn('Disabled', { disabled: true })}<button class="btn btn-primary" style="flex:1"><span class="spin"></span></button></div><button class="btn btn-ghost">Text button</button>`,
      d: { Variants: 'Primary (Spruce), Secondary (outlined), Text, Light (white on scenes), Glass (frosted on scenes), Danger (outlined red).', Size: '54 pt high, pill radius, 16 pt semibold label; small 40 pt.', States: 'Default, pressed (scale 0.97, darker fill, 120 ms), disabled (42% opacity plus a hint below saying why), loading (spinner replaces the label at the same width).', Accessibility: '44 pt minimum target; focus ring 3 pt amber; one primary action per screen.' } },
    { name: 'Status pill', demo: () => `<div class="row g2 wrap"><span class="pill pill-on"><span class="dot"></span>Blocking on</span><span class="pill pill-off"><span class="dot"></span>Blocking off</span><span class="pill pill-warn"><span class="dot"></span>Check blocking</span><span class="pill pill-info"><span class="dot"></span>Override on</span></div>`,
      d: { Variants: 'Daylight and glass (on scenes).', States: 'On (solid dot), off (hollow dot), paused, override, check (warning), app open during an unlock.', Accessibility: 'Shape and words carry the state, never colour alone. Tap opens blocking settings.' } },
    { name: 'Top bar', demo: () => `<div style="position:relative;height:64px;margin:-50px -18px 0">${ui.topbar({ left: 'back', progress: [3, 8] })}</div><div style="position:relative;height:64px;margin:-50px -18px 0">${ui.topbar({ left: 'close', title: 'Create activity', right: '<button class="txtbtn">Save</button>' })}</div>`,
      d: { Anatomy: 'Back or close (44 pt), centred 16 pt title or a progress bar, one trailing action.', States: 'Solid (fades into content), clear, glass (on scenes).', Behaviour: 'Content scrolls under a gradient; progress animates width 420 ms.' } },
    { name: 'Tab bar and mini bar', demo: () => `<div style="position:relative;height:150px">${BG.ui.minibar({ task: { id: 'reading', planned: 20, elapsed: 720 }, hideNames: false })}${ui.tabbar(0)}</div>`,
      d: { Anatomy: 'Floating 68 pt bar, 26 pt radius, frosted surface; Home, Activities, Wallet, Insights. Mini bar 52 pt above it while an activity or unlock runs.', States: 'Daylight, on scene (dark frost); active tab gets a soft Spruce pill.', Motion: 'Mini bar rises with a 360 ms spring.', Accessibility: 'aria-current on the active tab; labels always visible.' } },
    { name: 'List row', demo: () => `<div class="list">${ui.row({ lead: A.cat('focus', 36), leadBg: 'transparent', title: 'Reading', sub: '20 min · earns 10 min', go: 'x' })}${ui.row({ lead: A.icon('bell'), title: 'Notifications', trail: ui.toggle(true) })}${ui.row({ title: 'Walk', sub: 'Today, 9:20 am', val: '+15', valCls: 'plus', trail: '' })}</div>`,
      d: { Anatomy: '36 pt lead (icon, badge or app tile), title 15 pt semibold, 13 pt meta, trailing chevron, value or toggle.', Size: '60 pt minimum height; dividers inset to the text.', States: 'Default, pressed (surface-2), disabled.' } },
    { name: 'Scene and time of day', demo: () => `<div class="todrow">${A.TODS.map(t => `<div class="todtile"><div class="scene">${thumb('deep', t)}</div><span>${t[0].toUpperCase() + t.slice(1)}</span></div>`).join('')}</div>`,
      d: { Rule: 'The activity picks the place (Home sky, hills, trail, reading nook, lake); the phone\'s clock picks the light. Morning 5:00–10:59, day 11:00–16:59, evening 17:00–19:59, night 20:00–4:59, local time.', Clean: 'The sky gradient shows the time of day. Only a small orange sun with eight short rays (12 pt; yellow-orange in the morning, orange by day, deep orange in the evening; low left, high right, low right) or a small crescent moon (10 pt, night, high right) sits beside the brain, never behind text. No clouds.', Morning: 'Deep blue to gold, misty hills.', Day: 'Rich blue to pale sky blue, bright green hills.', Evening: 'Indigo to coral, a warm glow on the horizon.', Night: 'Navy with a small crescent moon and faint stars, dark teal hills. Stars only at night.', Indoors: 'The reading nook\'s window shows the same sky; its lamp is on only in the evening and at night.', Contrast: 'Skies stay deep where text sits; in the morning and day, glass gets a navy tint (14, 38, 66 at 26%) so white text keeps 4.5:1.', Motion: 'Drifting star specks only at night. The sky changes on the next screen open, never mid-activity.' } },
    { name: 'Streak chip and week strip', demo: () => `<div class="stack g3" style="align-items:center">${ui.streakChip(BG.base())}<div style="width:100%;max-width:330px">${ui.weekStrip(BG.base())}</div></div>`, scene: true,
      d: { Rules: 'A day counts with one offline activity of 10 min or more. 2 rest days a week cover missed days automatically. If a streak ends, the best stays and a new one starts with the next activity.', Never: 'Changes glow, locks features or brain styles, sends streak-loss notifications, or sells streak repairs. People can hide it from Home.', Anatomy: 'Chip: glass pill with a lit mini bulb and "9-day streak". Week strip: 7 mini bulbs, lit for active days, dashed for rest days, "Today" under today.', Accessibility: 'Days are list items with their state in words; rest days are dashed and labelled, never colour alone.' } },
    { name: 'Widgets', demo: () => `<div class="stack g2" style="align-items:center">${'<div class="wg wg-s" style="margin:0 auto">' + A.mind({ minutes: 25, size: 104, still: true }) + '<b>25<small> min</small></b></div>'}</div>`, scene: true,
      d: { Sizes: 'Small (brain and minutes), medium (brain, minutes, bulbs, streak and an interactive Start activity button), Lock Screen circular gauge and rectangular glow bar.', Behaviour: 'Refresh after any glow change while the app is open, otherwise at most every 15 minutes. Tapping opens Home; Start activity opens the catalogue.', Platform: 'iOS cannot add widgets for the person, so ON-15 shows the steps; Android uses the system pin-widget prompt.', Accessibility: 'System Dynamic Type; labels read "25 minutes of glow, 12 of 45 bulbs".' } },
    { name: 'Glass card', demo: () => `<div class="glasscard stack g2"><span class="t-micro" style="color:rgba(255,255,255,.75)">Today</span><div class="row between"><span>Earned</span><b class="t-num">30 of 60 min</b></div><div class="meter amber" style="background:rgba(255,255,255,.14)"><i style="width:50%"></i></div></div>`, scene: true,
      d: { Anatomy: 'White 16% fill, 34% white hairline, 20 px blur, 24 pt radius, 16 pt padding.', Usage: 'Only on scenes. Content cards on daylight use the white card with elevation 1.', Accessibility: 'Text on glass stays white at 82%+ opacity for at least 4.5:1 against the darkest scene area.' } },
    { name: 'Tiles', demo: () => `<div class="tiles"><button class="tile on"><span class="ti">${A.cat('focus', 40)}</span><b>Focus and study better</b><span class="ck">${A.icon('check', 'sm')}</span></button><button class="tile"><span class="ti">${A.cat('move', 40)}</span><b>Move more</b><span class="ck"></span></button></div>`,
      d: { Anatomy: 'Badge, label, check in the corner; 104 pt minimum height; 20 pt radius.', States: 'Off, on (2.5 pt Spruce ring, tinted fill, filled check), pressed (0.97).', Accessibility: 'aria-pressed; selection shown by ring and check, not colour alone.' } },
    { name: 'Chips and segmented control', demo: () => `<div class="chips"><button class="chip">15 min</button><button class="chip on">30 min</button><button class="chip">60 min</button></div>${ui.seg([['day', 'Day'], ['week', 'Week']], 'week', 'x')}`,
      d: { Chips: '40 pt high, pill; single or multi select; selected chips fill with Spruce.', Segmented: '38 pt segments in a 14 pt radius track; selected segment lifts to the surface with elevation 1.', Accessibility: 'role tablist or radio group with selected state.' } },
    { name: 'Toggle', demo: () => `<div class="row g3">${ui.toggle(true)}${ui.toggle(false)}</div>`,
      d: { Size: '52 × 32 pt track, 26 pt knob.', Motion: 'Knob springs 260 ms (overshoot 1.4); track colour fades 200 ms.', Accessibility: 'role switch with aria-checked and a visible label.' } },
    { name: 'Text field', demo: () => `<div class="field"><label>Name</label><div class="box"><input value="Guitar practice" aria-label="Name"><span class="count">15/40</span></div></div><div class="field bad"><label>Name</label><div class="box"><input value="" placeholder="e.g. Guitar practice" aria-label="Name"></div><span class="help">Give your activity a name</span></div>`,
      d: { Anatomy: 'Label above, 52 pt box, 12 pt radius, helper or error below, optional counter.', States: 'Default, focus (2 pt Spruce border plus a 4 pt soft Spruce halo; never the amber keyboard ring), error (2 pt red border, bold message), disabled.', Accessibility: 'Errors are linked to the input and announced.' } },
    { name: 'Duration dial and earn preview', demo: () => `<div class="dial"><button class="step">${A.icon('minus')}</button><div class="val"><b>20</b><small>minutes</small></div><button class="step">${A.icon('plus')}</button></div><div class="ticks"></div>${ui.earnLine(20)}`,
      d: { Anatomy: '56 pt round steppers, 48 pt numerals, tick ruler, amber earn preview strip.', Behaviour: '5-minute steps between 5 and 60. The preview follows the rule: half the minutes, then today’s remaining limit, then room in the brain.', Motion: 'Preview flashes amber 500 ms when the value changes.', Accessibility: 'Steppers are buttons labelled "Decrease" and "Increase"; preview is a polite live region.' } },
    { name: 'Window tiles', demo: () => `<div class="wins"><button class="win"><b>5</b><small>min</small></button><button class="win on"><b>10</b><small>min</small></button><button class="win"><b>15</b><small>min</small></button><button class="win" disabled><b>30</b><small>need 5 more</small></button></div>`,
      d: { Usage: 'Unlock lengths 5, 10, 15 and 30 minutes for one app.', States: 'Available, selected, unaffordable (disabled, says how much is missing), over the daily spend limit.', Accessibility: 'Disabled tiles keep their reason readable.' } },
    { name: 'Timer ring', demo: () => `<div style="display:grid;place-items:center">${ui.ring(.42, '<b style="font-size:34px">12:30</b><small style="opacity:.8">+6 min of glow</small>', 170)}</div>`, scene: true,
      d: { Anatomy: '12 pt stroke on a faint track with an amber gradient; elapsed time in 52 pt numerals; earned glow below.', Motion: 'Stroke offset animates linearly each second.', Accessibility: 'Announces progress every 5 minutes; haptic at finish.' } },
    { name: 'Banner', demo: () => `${ui.banner('info', '<b>Blocking is off.</b> Your glow still counts. <span class="link">Turn on</span>')}${ui.banner('warn', 'Only 5 min left of today’s 60.')}${ui.banner('error', 'Couldn’t save your glow. <span class="link">Try again</span>')}`,
      d: { Variants: 'Info, warning, error, success, glass (on scenes).', Usage: 'One persistent banner per screen; error beats warning beats info.', Accessibility: 'Error uses role alert, others role status. Always says what to do.' } },
    { name: 'Bottom sheet', demo: () => `<div class="sheet"><div class="grab"></div><div class="t-head">Need access right now?</div><div class="t-cap" style="margin:4px 0 12px">Override is free and never uses your glow.</div>${ui.btn('Pause for 30 min')}</div>`,
      d: { Anatomy: 'Grabber, title, content, actions; 28 pt top radius; elevation 3.', Motion: 'Springs up 380 ms (overshoot 1.4); closes 240 ms ease-in; scrim fades 200 ms.', Behaviour: 'Swipe down, tap the scrim or × to close, unless the sheet confirms a loss.', Accessibility: 'Modal dialog; focus moves into the sheet and returns on close.' } },
    { name: 'Dialog and toast', demo: () => `<div class="dialog" style="position:relative;left:auto;right:auto;top:auto;transform:none"><div class="t-head">End your break early?</div><p>Ending early doesn’t refund glow.</p><div class="stack g2">${ui.btn('Keep going', { kind: 'secondary' })}${ui.btn('End now', { kind: 'danger' })}</div></div><div class="toast">Archived <button class="undo">Undo</button></div>`,
      d: { Dialog: 'Only for actions that lose something. Pops in 300 ms spring.', Toast: 'Short confirmations, 3.2 s, with Undo when reversible; rises 340 ms spring.', Accessibility: 'Dialog role alertdialog; toast role status.' } },
    { name: 'Plan card', demo: () => `<button class="plan on"><span class="radio"></span><span class="grow stack"><b>Yearly · ${BG.PLUS.yearly}</b><span class="t-cap">${BG.plus.hasTrial(true) ? `Free for ${BG.plus.days()}, then ${BG.PLUS.yearly} a year` : `About ${BG.PLUS.yearlyPerMonth} a month`}</span></span><span class="tag tag-plus save">Best value</span></button><button class="plan"><span class="radio"></span><span class="grow stack"><b>Monthly · ${BG.PLUS.monthly}</b><span class="t-cap">${BG.PLUS.monthly} a month, billed monthly</span></span></button>`,
      d: { Usage: 'Brainglow Plus only. Yearly pre-selected. Prices and the trial come from BG.PLUS in core.js (one place to change them).', States: 'Selected (2.5 pt ring, radio filled), unselected.', Rules: 'Plus never sells minutes, raises limits or bypasses blocking.' } },
    { name: 'Live Activity', demo: () => `<div class="liveact" style="position:relative;left:auto;right:auto;bottom:auto"><div class="row g3">${A.app('Instagram', { sm: true })}<div class="grow stack"><b style="font-size:16px">Instagram is open</b><span style="opacity:.7;font-size:13px">Enjoy your break</span></div><b style="font-size:28px">7:42</b></div><div class="lp"><i style="width:77%"></i></div></div>`,
      d: { Usage: 'Lock screen and Dynamic Island countdowns for activities and unlocks.', Privacy: 'With "Hide activity names" on, shows "Your activity".', Accessibility: 'System-rendered; short copy.' } },
    { name: 'Category badge and app tile', demo: () => `<div class="row g2 wrap">${['focus', 'calm', 'move', 'rest', 'home', 'people', 'create', 'custom'].map(c => A.cat(c, 44)).join('')}</div><div class="row g2 wrap">${['Instagram', 'YouTube', 'Reddit', 'X'].map(a => A.app(a, { locked: true })).join('')}</div>`,
      d: { Badges: 'Seven categories plus custom; soft gradient tile with one illustrated object; 36–44 pt.', 'App tiles': 'Generic coloured tiles with an initial; no third-party logos in the prototype (iOS shows real icons from the system picker).', States: 'App tile can carry a lock badge.' } },
  ];

  /* ---------------- foundations data ---------------- */
  const COLORS = [
    ['Daylight', '#EEF1EA', 'Light background'], ['Ink', '#15201B', 'Text and icons'], ['Spruce', '#1E5A47', 'Primary actions'], ['Amber', '#F0A92B', 'Glow only'], ['Dusk', '#121A17', 'Dark mode, shield, live session'],
    ['Spruce 700', '#174836', 'Pressed primary'], ['Spruce 100', '#DCEBE3', 'Soft fills, active tab'], ['Amber 100', '#FCEFD2', 'Earn preview'], ['Mind navy', '#2A3058', 'Brain body'], ['Brain pink', '#F5A2BF', 'Brain when all 45 bulbs are lit'], ['Day sky', '#2E73BA', 'Scenes, 11:00–17:00'], ['Night sky', '#1B2F45', 'Scenes, 20:00–5:00'],
    ['Success', '#1E7A50', 'Confirmed states'], ['Warning', '#8A5600', 'Limits, check blocking'], ['Error', '#B3261E', 'Failures'], ['Surface', '#FFFFFF', 'Cards, sheets'], ['Line', '#D6DDD5', 'Dividers, outlines'],
  ];
  const TYPE = [
    ['Hero · Bricolage 700', '34/38', 'Light up your brain', 't-hero'], ['Title · Bricolage 700', '26/31', 'What do you want more of?', 't-title'], ['Headline · Bricolage 600', '20/26', 'Need access right now?', 't-head'],
    ['Body large · Instrument 400', '17/25', 'Each lit minute is a minute in the apps you choose.', 't-body-l'], ['Body · Instrument 400', '15/22', 'Override is free and never uses your glow.', 't-body'],
    ['Caption · Instrument 400', '13/18', '6 min fade in 1 h 40 m', 't-cap'], ['Micro · Plex Mono 500', '11/14 · +8% tracking', 'TODAY', 't-micro'], ['Numerals · Bricolage tabular', '56/56', '25 min', 'balance'],
  ];
  const MOTION = [
    ['Press', '120 ms', 'ease-out (.2,.8,.2,1)', 'Buttons, rows, tiles scale to 0.97'], ['Fade', '200 ms', 'ease-out', 'Tabs, scrims, colour changes'], ['Push', '300 ms', 'ease-out', 'Drill-down screens; previous screen shifts 28% and dims'],
    ['Modal / sheet', '380 ms', 'spring (.34,1.4,.64,1)', 'Sheets, full-screen modals'], ['Dialog pop', '300 ms', 'spring', 'Confirmations'], ['Glow flight', '900 ms, 90 ms stagger', '(.3,.7,.3,1)', 'Glow travelling into the brain or to an app'],
    ['Count-up', '1100 ms', 'ease-out cubic', 'Balance after a credit'], ['Bulb on', '600 ms', 'spring, scale 1.5', 'A bulb switching on'], ['Pink bloom', '1100 ms', 'ease-out cross-fade, spring swell 1.06, ring 1200 ms', 'Brain turning pink when the last bulb lights (once)'], ['Float', '6 s loop', 'ease-in-out', 'Brain on scenes'], ['Breathe', '3.2 s loop', 'ease-in-out', 'Lit bulb halos'],
    ['Reduced motion', 'instant', 'none', 'All of the above become instant; the brain is still; meaning unchanged'],
  ];

  /* ---------------- views & hash routing ---------------- */
  const VIEWS = ['prototype', 'screens', 'components', 'foundations', 'empty-mind', 'grey-brain'];
  /* #phone (starts at the splash) and #phone-home (starts at Home) show only the app, filling a real phone's screen */
  const PHONE = ['phone', 'phone-home', 'future', 'classic'];
  /* the shared tester link (built by tools/build-share.sh) sets window.BG_TESTER: only the app, always from the splash */
  const TESTER = !!window.BG_TESTER;
  /* on a phone-sized screen (e.g. the Claude app), the Prototype tab itself opens full screen */
  const smallScreen = () => window.innerWidth < 600;
  const isPhone = () => TESTER ? smallScreen() : PHONE.includes(location.hash.slice(1)) || (smallScreen() && ['', 'prototype'].includes(location.hash.slice(1)));
  function showView() {
    document.documentElement.classList.toggle('phone-mode', isPhone());
    if (!isPhone()) closeMenu();
    fitDevice();
    const v = TESTER || isPhone() ? 'prototype' : VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'prototype';
    VIEWS.forEach(n => { const sec = $('#v-' + n); if (sec) sec.hidden = n !== v; });
    $$('.views a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
    if (v === 'screens' && !$('#gallery').dataset.done) renderGallery();
    if (v === 'components' && !$('#comps').dataset.done) renderComponents();
    if (v === 'foundations' && !$('#found').dataset.done) renderFoundations();
    if (v === 'empty-mind' && !$('#cbview').dataset.done) renderConceptB();
    if (v === 'grey-brain' && !$('#ccview').dataset.done) renderConceptC();
  }

  /* ---------------- prototype ---------------- */
  function groups() { const g = {}; BG.order.forEach(id => { const d = BG.screens[id]; (g[d.group] = g[d.group] || []).push(d); }); return g; }
  function jump(id) {
    const d = BG.screens[id];
    if (d.demo) BG.set(clone(d.demo), { refresh: false });
    BG.applyPrefs();
    if (d.kind === 'sheet') {
      BG.go(d.under, 'fade');
      const name = d.sheet || ('__' + id); if (!BG.sheets[name]) BG.sheets[name] = d.render;
      setTimeout(() => BG.openSheet(name, { cls: d.sheetCls }), 60);
      showSpec(id);
    } else BG.go(id, 'fade');
  }
  function renderFlows() {
    const g = groups();
    $('#flows').innerHTML = Object.entries(g).map(([name, list]) => `<div class="fg">${esc(name)}</div>` + list.map(d => `<button data-jump="${d.id}"><span>${d.id}</span>${esc(d.name)}</button>`).join('')).join('');
    $('#flows').addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) jump(b.dataset.jump); });
  }
  const SIMS = [
    ['Look', 'skin', [['future', 'Future'], ['classic', 'Classic']]],
    ['Platform', 'platform', [['ios', 'iPhone'], ['android', 'Android']]],
    ['Age range', 'ageRange', [['18+', '18+'], ['13-17', '13–17'], ['u13', 'Under 13']]],
    ['Time of day', 'tod', [['auto', 'Auto (clock)'], ['morning', 'Morning'], ['day', 'Day'], ['evening', 'Evening'], ['night', 'Night']]],
    ['Appearance', 'theme', [['light', 'Light'], ['dark', 'Dark']]],
    ['Motion', 'reduceMotion', [[false, 'Full'], [true, 'Reduced']]],
    ['Blocking', 'blocking', [['on', 'On'], ['off', 'Off'], ['override', 'Override'], ['paused', 'Paused'], ['check', 'Check']]],
    ['Glow', 'balance', [[0, '0'], [8, '8 min'], [25, '25 min'], [55, '55 min'], [90, '90 min']]],
    ['Brain style', 'brainStyle', [['classic', 'Classic'], ['aurora', 'Aurora'], ['ember', 'Ember'], ['constellation', 'Constellation'], ['diya', 'Diya'], ['holi', 'Holi']]],
    ['Earned today', 'todayEarned', [[30, '30 of 60'], [55, '55 of 60'], [60, '60 of 60']]],
    ['Plan', 'plan', [['free', 'Free'], ['trial', 'Trial'], ['plus', 'Plus']]],
    ['Store', 'store', [['IN', 'India ₹'], ['US', 'US $']]],
    ['Usage data', 'usageAvailable', [[true, 'Available'], [false, 'Not available']]],
    ['Morning note', 'morningNote', [[false, 'Off'], [true, 'On']]],
    ['Lock screen names', 'hideNames', [[false, 'Shown'], [true, 'Hidden']]],
  ];
  function renderSim() {
    const s = BG.state;
    $('#sim').innerHTML = SIMS.map(([label, key, opts]) => `<div class="sim"><span>${label}</span><div class="opts" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button class="${s[key] === v ? 'on' : ''}" data-k="${key}" data-v="${String(v)}" aria-pressed="${s[key] === v}">${l}</button>`).join('')}</div></div>`).join('')
      + `<div class="sim"><span>Shortcuts</span><div class="opts"><button data-q="shield">Open a paused app</button><button data-q="lock">Lock screen</button><button data-q="splash">Start from splash</button><button data-q="onboard">Start onboarding</button><button data-q="wdshield">Wind-down shield</button><button data-q="reset">Reset demo</button></div></div>`;
  }
  function onSim(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) {
      const raw = b.dataset.v; const v = raw === 'true' ? true : raw === 'false' ? false : (!isNaN(raw) && raw !== '' ? Number(raw) : raw);
      BG.state[b.dataset.k] = v; if (b.dataset.k === 'balance' && v === 0) BG.state.firstRun = true;
      if (b.dataset.k === 'tod' || b.dataset.k === 'skin') ['#gallery', '#cbview', '#ccview'].forEach(q => { if ($(q)) $(q).dataset.done = ''; });
      BG.applyPrefs(); BG.refresh(); renderSim(); return;
    }
    const q = b.dataset.q;
    if (q === 'shield') BG.go('SY-01', 'fade');
    if (q === 'lock') BG.go(BG.state.task && BG.screens['SY-04'] ? 'SY-04' : 'SY-05', 'fade');
    if (q === 'splash') { const tod = BG.state.tod; BG.state = BG.base(); BG.state.tod = tod; BG.applyPrefs(); BG.go('SP-01', 'fade'); }
    if (q === 'wdshield') BG.go('WD-03', 'fade');
    if (q === 'onboard') { const tod = BG.state.tod; BG.state = BG.base(); BG.state.tod = tod; BG.applyPrefs(); BG.go('ON-02', 'fade'); }
    if (q === 'reset') { const tod = BG.state.tod; BG.state = BG.base(); BG.state.tod = tod; BG.applyPrefs(); BG.go('HM-01', 'fade'); renderSim(); }
  }
  function specHTML(d) {
    const s = d.spec || {}; const li = (v) => Array.isArray(v) ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(v || '');
    return `<div class="sh"><span class="sid">${d.id}</span><h3>${esc(d.name)}</h3><span class="eyebrow">${esc(d.group)}${d.wf && d.wf !== 'new' ? ' · wireframe ' + d.wf : ''}</span></div>
      <dl><dt>Purpose</dt><dd>${li(s.purpose)}</dd><dt>Layout</dt><dd>${li(s.layout)}</dd><dt>Components</dt><dd>${li(s.components)}</dd><dt>States</dt><dd>${li(s.states)}</dd><dt>Interactions</dt><dd>${li(s.interactions)}</dd><dt>Accessibility</dt><dd>${li(s.a11y)}</dd><dt>Responsive</dt><dd>${li(s.responsive)}</dd></dl>`;
  }
  function showSpec(id) {
    const d = BG.screens[id]; if (!d) return; $('#spec').innerHTML = specHTML(d);
    $$('#flows [data-jump]').forEach(b => b.classList.toggle('on', b.dataset.jump === id));
  }
  /* re-render when the visible height changes (browser bars, rotation), so hero sizes follow it */
  let fitTimer;
  function setAppH(h) { if (BG.appH === h) return; BG.appH = h; clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (BG.current && BG.current()) BG.refresh(); }, 120); }
  function fitDevice() {
    const h = window.innerHeight, w = window.innerWidth;
    if (document.documentElement.classList.contains('phone-mode')) {
      /* scale the 366 pt-wide app to the phone's width and let its height follow the visible screen */
      const ps = w / 366;
      document.documentElement.style.setProperty('--ps', ps.toFixed(4));
      const ph = Math.max(560, Math.round(h / ps));
      document.documentElement.style.setProperty('--ph', ph + 'px');
      setAppH(ph);
      return;
    }
    setAppH(820);
    let ds = Math.min(1, (h - 150) / 844);
    if (w < 860) ds = Math.min(1, (w - 32) / 390);
    document.documentElement.style.setProperty('--ds', Math.max(.6, ds).toFixed(3));
  }

  /* ---------------- full-screen menu (phones) ---------------- */
  const MENU_VIEWS = [['screens', 'All screens'], ['components', 'Components'], ['foundations', 'Foundations'], ['empty-mind', 'Concept: Empty mind'], ['grey-brain', 'Concept: Greying brain']];
  function renderMenu() {
    const s = BG.state, tods = [['auto', 'Auto'], ['morning', 'Morning'], ['day', 'Day'], ['evening', 'Evening'], ['night', 'Night']];
    $('#pmPanel').innerHTML = `
      <div class="pm-h">Prototype</div>
      <button class="item" data-pm="splash">Start from the splash</button>
      <button class="item" data-pm="welcome">Start from Welcome</button>
      <button class="item" data-pm="home">Go to Home</button>
      <div class="pm-h">Time of day</div>
      <div class="pm-seg" role="group" aria-label="Time of day">${tods.map(([v, l]) => `<button class="${s.tod === v ? 'on' : ''}" data-pmtod="${v}" aria-pressed="${s.tod === v}">${l}</button>`).join('')}</div>
      <div class="pm-h">Appearance</div>
      <div class="pm-seg" role="group" aria-label="Look">${[['future', 'Future'], ['classic', 'Classic']].map(([v, l]) => `<button class="${(s.skin || 'future') === v ? 'on' : ''}" data-pmskin="${v}" aria-pressed="${(s.skin || 'future') === v}">${l}</button>`).join('')}</div>
      <div class="pm-seg" role="group" aria-label="Appearance">${[['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="${s.theme === v ? 'on' : ''}" data-pmtheme="${v}" aria-pressed="${s.theme === v}">${l}</button>`).join('')}</div>
      <div class="pm-h">More</div>
      ${MENU_VIEWS.map(([h, l]) => `<a class="item" href="#${h}">${l}</a>`).join('')}`;
  }
  function closeMenu() { const p = $('#pmPanel'), b = $('#pmBtn'); if (p) p.hidden = true; if (b) b.setAttribute('aria-expanded', 'false'); }
  function onMenu(e) {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.id === 'pmBtn') { const p = $('#pmPanel'); const open = p.hidden; if (open) renderMenu(); p.hidden = !open; t.setAttribute('aria-expanded', String(open)); return; }
    if (t.dataset.pm === 'splash') { const tod = BG.state.tod, theme = BG.state.theme; BG.state = BG.base(); Object.assign(BG.state, { tod, theme }); BG.applyPrefs(); BG.go('SP-01', 'fade'); closeMenu(); }
    if (t.dataset.pm === 'welcome') { const tod = BG.state.tod, theme = BG.state.theme; BG.state = BG.base(); Object.assign(BG.state, { tod, theme }); BG.applyPrefs(); BG.go('ON-02', 'fade'); closeMenu(); }
    if (t.dataset.pm === 'home') { BG.go('HM-01', 'fade'); closeMenu(); }
    if (t.dataset.pmtod) { BG.state.tod = t.dataset.pmtod; BG.applyPrefs(); BG.refresh(); renderMenu(); }
    if (t.dataset.pmtheme) { BG.state.theme = t.dataset.pmtheme; BG.applyPrefs(); BG.refresh(); renderMenu(); }
    if (t.dataset.pmskin) { BG.state.skin = t.dataset.pmskin; BG.applyPrefs(); BG.refresh(); renderMenu(); }
    if (t.tagName === 'A') closeMenu();
  }

  /* ---------------- gallery ---------------- */
  let galTheme = 'light';
  function renderGallery() {
    const g = groups(); const el = $('#gallery'); el.dataset.done = '1';
    el.innerHTML = Object.entries(g).map(([name, list]) => `<div class="gal-group"><h3>${esc(name)}</h3><span class="eyebrow">${list.length} screens</span></div><div class="gal">${list.map(d => `
      <div class="gcard"><div class="mini" data-open="${d.id}" title="Open in the prototype"><div class="device">${BG.renderStatic(d.id, { theme: galTheme })}</div></div>
      <div class="gt"><span>${d.id}</span><b>${esc(d.name)}</b></div>
      <details><summary>Spec</summary><p><b>Purpose.</b> ${esc(d.spec.purpose)}</p><p><b>Layout.</b> ${esc(d.spec.layout)}</p><p><b>Interactions.</b> ${esc([].concat(d.spec.interactions).join(' '))}</p></details></div>`).join('')}</div>`).join('');
  }

  /* ---------------- components ---------------- */
  function renderComponents() {
    const el = $('#comps'); el.dataset.done = '1';
    el.innerHTML = COMPONENTS.map(c => `<article class="comp"><div class="stack g2"><div class="kit ${c.scene ? 'scenebox on-scene' : ''}">${c.demo()}</div><div class="kit" data-theme="dark" style="${c.scene ? 'display:none' : ''}">${c.scene ? '' : c.demo()}</div></div>
      <div class="compdef"><h3>${esc(c.name)}</h3><dl>${Object.entries(c.d).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div></article>`).join('');
  }

  /* ---------------- foundations ---------------- */
  function renderFoundations() {
    const el = $('#found'); el.dataset.done = '1';
    const icons = ['home', 'sparkle', 'jar', 'chart', 'gear', 'back', 'close', 'plus', 'minus', 'check', 'chev', 'lock', 'unlock', 'play', 'pause', 'info', 'warn', 'bell', 'moon', 'sun', 'shield', 'user', 'clock', 'pencil', 'archive', 'refresh', 'eye', 'star', 'export', 'heart', 'hand', 'help', 'doc', 'phone', 'wifioff', 'users', 'trash', 'eyeoff', 'send', 'link', 'faceid', 'mail', 'flag', 'cloud', 'download'];
    el.innerHTML = `
      <section class="stack g3"><h3>Colour</h3><p class="lede">The approved core five, extended with tints and semantic roles. Amber appears only where glow does. Dark mode uses Dusk as the background with lifted surfaces.</p>
        <div class="swatches">${COLORS.map(([n, h, u]) => `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><code>${h}</code><span>${u}</span></div></div>`).join('')}</div></section>
      <section class="stack g3" style="margin-top:28px"><h3>Type</h3><p class="lede">Bricolage Grotesque for display and numbers, Instrument Sans for reading, IBM Plex Mono for labels and the ledger. Dynamic Type scales every style; numerals stay tabular.</p>
        <div class="kit typesample">${TYPE.map(([n, m, t, c]) => `<div><code>${n}<br>${m}</code>${c === 'balance' ? `<div class="balance" style="align-items:flex-start"><div class="num">25<small>min</small></div></div>` : `<span class="${c}">${t}</span>`}</div>`).join('')}</div></section>
      <div class="fgrid" style="margin-top:28px">
        <section class="stack g3"><h3>Spacing</h3><p class="lede">4 pt grid. Screen gutters 20 pt; card padding 16 pt; section gaps 16–24 pt.</p><div class="space">${[4, 8, 12, 16, 20, 24, 32, 40, 48].map(n => `<div><i style="height:${n}px"></i>${n}</div>`).join('')}</div></section>
        <section class="stack g3"><h3>Radius and elevation</h3><div class="tw"><table class="tbl"><tr><th>Token</th><th>Value</th><th>Use</th></tr>
          <tr><td>r-sm / md</td><td>8 / 12</td><td>Tags, fields</td></tr><tr><td>r-lg / xl</td><td>16 / 24</td><td>Banners, cards</td></tr><tr><td>r-2xl</td><td>28</td><td>Sheets</td></tr><tr><td>pill</td><td>999</td><td>Buttons, chips, pills</td></tr>
          <tr><td>e1</td><td>1–2 pt soft</td><td>Cards, lists</td></tr><tr><td>e2</td><td>28 pt diffuse</td><td>Tab bar, dialogs, toasts</td></tr><tr><td>e3</td><td>upward 44 pt</td><td>Sheets</td></tr></table></div></section>
      </div>
      <section class="stack g3" style="margin-top:28px"><h3>Motion</h3><div class="tw"><table class="tbl"><tr><th>Pattern</th><th>Duration</th><th>Easing</th><th>Where</th></tr>${MOTION.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></section>
      <section class="stack g3" style="margin-top:28px"><h3>Illustration</h3><p class="lede">Original vector art, drawn in code: soft gradients and rounded forms in worlds that follow the time of day. The brain is the only character. It glows, rests or dims, and turns pink when all 45 bulbs are lit; it never frowns, cracks or shrinks.</p>
        <div class="ills">${[0, 25, 60, 90].map(m => `<div class="ill">${A.mind({ minutes: m, size: 130, still: true })}<span>${m} min · ${Math.floor(m / 2)} bulbs${m >= 90 ? ' · pink' : ''}</span></div>`).join('')}</div>
        <p class="lede" style="margin-top:8px">Places across the day: each row is one place, each column one time of day.</p><div class="todgrid"><span></span>${A.TODS.map(t => `<b>${t}</b>`).join('')}${[['deep', 'Home sky'], ['hills', 'Hills'], ['path', 'Trail'], ['room', 'Reading nook'], ['lake', 'Lake']].map(([k, n]) => `<b>${n}</b>${A.TODS.map(t => `<div class="ill scene">${thumb(k, t)}</div>`).join('')}`).join('')}</div></section>
      <section class="stack g3" style="margin-top:28px"><h3>Icons</h3><p class="lede">24 pt grid, 1.9 pt rounded stroke, drawn for this product.</p><div class="icons">${icons.map(i => `<div>${A.icon(i)}${i}</div>`).join('')}</div></section>
      <div class="fgrid" style="margin-top:28px">
        <section class="stack g3"><h3>Accessibility</h3><ul class="rules"><li>WCAG 2.2 AA contrast; text on scenes sits on the darkest third or on glass.</li><li>44 pt minimum targets; visible 3 pt amber focus ring for keyboard focus on buttons and rows. Text fields show focus with a 2 pt Spruce border and a soft Spruce halo instead.</li><li>Every state in words: the brain, pills and banners never rely on colour or motion.</li><li>Dynamic Type to the largest size; rows grow, side-by-side buttons stack.</li><li>Reduced motion makes every animation instant and holds the brain still.</li><li>Timers announce progress every 5 minutes; haptic at finish.</li></ul></section>
        <section class="stack g3"><h3>Responsive</h3><ul class="rules"><li>Designed at 393 × 852 pt; tested at 375 × 667 (brain 220 pt, illustrations trimmed first) and 430 × 932.</li><li>Portrait only on phones; iPad runs the phone layout at launch.</li><li>Android 360–412 dp: edge-to-edge, system back equals the top-left back.</li><li>Pinned actions ride above the keyboard; content respects safe areas.</li></ul></section>
      </div>`;
  }

  /* ---------------- concept B ---------------- */
  function renderConceptB() {
    const el = $('#cbview'); el.dataset.done = '1';
    const cb = BG.order.filter(id => /^CB-/.test(id));
    el.innerHTML = `<div class="cb"><div class="stack g3"><div class="cbplay"><div class="eyebrow" style="color:rgba(255,255,255,.7)">Try it</div><div id="cbArt">${A.brain({ level: .8, size: 260 })}</div><div class="lvl" id="cbLvl">Mostly bright</div><label for="cbRange" style="font-size:13px;opacity:.8">Screen time today: <b id="cbHrs">1.5 h</b></label><input id="cbRange" type="range" min="0" max="6" step=".5" value="1.5"></div>
        <div class="callout"><b>Why it's a separate concept.</b> It shows decay as screen time grows. That is powerful, but it conflicts with the PRD's no-guilt rule and sits close to Brainrot's shrinking brain. Mitigations if chosen: no face or sad expression, always recoverable, based on observed usage, which can be "Not available".</div></div>
      <div class="stack g3"><p class="lede">"An empty mind is the devil's workshop." A colourful glass mind that greys out and empties as screen time grows, and fills with colour again after offline time.</p>
        <div class="gal">${cb.map(id => { const d = BG.screens[id]; return `<div class="gcard"><div class="mini" data-open="${id}"><div class="device">${BG.renderStatic(id)}</div></div><div class="gt"><span>${id}</span><b>${esc(d.name)}</b></div></div>`; }).join('') || '<p>Concept screens are being added.</p>'}</div>
        <div class="tw"><table class="tbl"><tr><th></th><th>Light-bulb brain (main)</th><th>Empty mind (concept B)</th></tr>
          <tr><td>Driven by</td><td>Earned glow in the wallet</td><td>Observed screen time</td></tr><tr><td>Default state</td><td>Dark, ready to light up</td><td>Colourful, fades with use</td></tr>
          <tr><td>Feeling</td><td>Reward and progress</td><td>Warning and recovery</td></tr><tr><td>PRD fit</td><td>Fits the no-guilt rules</td><td>Needs mitigations</td></tr><tr><td>Works without usage data</td><td>Yes</td><td>No</td></tr></table></div></div></div>`;
    const r = $('#cbRange');
    r.addEventListener('input', () => { const h = Number(r.value); const lv = Math.max(.05, Math.min(1, 1 - (h - 1) / 4.5)); $('#cbArt').innerHTML = A.brain({ level: lv, size: 260 }); $('#cbHrs').textContent = h + ' h'; $('#cbLvl').textContent = lv > .75 ? 'Full of colour' : lv > .45 ? 'Losing some colour' : lv > .2 ? 'Mostly grey' : 'Empty and grey'; });
  }

  /* ---------------- concept C ---------------- */
  function renderConceptC() {
    const el = $('#ccview'); el.dataset.done = '1';
    const cc = BG.order.filter(id => /^CC-/.test(id));
    const grey = (app, off) => Math.max(0, Math.min(6, app / 10 - off / 20));
    el.innerHTML = `<div class="cb"><div class="stack g3"><div class="cbplay"><div class="eyebrow" style="color:rgba(255,255,255,.7)">Try it</div><div id="ccArt">${A.pinkBrain({ grey: 2, size: 260 })}</div><div class="lvl" id="ccLvl">4 of 6 parts pink</div>
          <label for="ccApp" style="font-size:13px;opacity:.85">Time in your chosen apps today: <b id="ccAppV">50 min</b></label><input id="ccApp" type="range" min="0" max="60" step="5" value="50">
          <label for="ccOff" style="font-size:13px;opacity:.85">Time offline today: <b id="ccOffV">60 min</b></label><input id="ccOff" type="range" min="0" max="120" step="10" value="60"></div>
        <div class="callout"><b>How it works.</b> The brain starts each day all pink. Every 10 minutes in the apps you chose greys one part, lower parts first; every 20 minutes offline brings one back (the same 2:1 ratio as glow). It is all pink again at midnight. It counts unlock time, so it works without Screen Time data.</div>
        <div class="callout"><b>Why it's a separate concept.</b> Greying with screen time is a decay framing, which the PRD's no-guilt rule avoids, and it sits close to Brainrot's brain that worsens with scrolling. Mitigations if chosen: it greys but never shrinks, frowns or rots; every part comes back; it resets daily; counts are always in words.</div></div>
      <div class="stack g3"><p class="lede">A whole pink brain in six parts that greys out part by part as time in your chosen apps grows, and turns pink again after time offline. Two primary screens: Home, and a part turning pink again.</p>
        <div class="gal">${cc.map(id => { const d = BG.screens[id]; return `<div class="gcard"><div class="mini" data-open="${id}"><div class="device">${BG.renderStatic(id)}</div></div><div class="gt"><span>${id}</span><b>${esc(d.name)}</b></div></div>`; }).join('')}</div>
        <div class="ills">${[0, 1, 2, 3, 4, 5, 6].map(g => `<div class="ill">${A.pinkBrain({ grey: g, size: 120, still: true })}<span>${6 - g} of 6 pink · ${g * 10} min in apps</span></div>`).join('')}</div>
        <div class="tw"><table class="tbl"><tr><th></th><th>Light-bulb brain (main)</th><th>Empty mind (B)</th><th>Greying brain (C)</th></tr>
          <tr><td>Driven by</td><td>Earned glow in the wallet</td><td>Observed screen time</td><td>Time in chosen apps vs time offline, today</td></tr>
          <tr><td>Default state</td><td>Dark, ready to light up</td><td>Colourful, fades with use</td><td>All pink, greys with use</td></tr>
          <tr><td>Feeling</td><td>Reward and progress</td><td>Warning and recovery</td><td>Warning and recovery</td></tr>
          <tr><td>PRD fit</td><td>Fits the no-guilt rules</td><td>Needs mitigations</td><td>Needs mitigations</td></tr>
          <tr><td>Works without usage data</td><td>Yes</td><td>No</td><td>Yes (counts unlock time)</td></tr>
          <tr><td>Resets</td><td>Glow fades after 24 h</td><td>Rolling</td><td>All pink at midnight</td></tr></table></div></div></div>`;
    const app = $('#ccApp'), off = $('#ccOff');
    const upd = () => { const g = grey(Number(app.value), Number(off.value)); $('#ccArt').innerHTML = A.pinkBrain({ grey: g, size: 260 }); $('#ccAppV').textContent = app.value + ' min'; $('#ccOffV').textContent = off.value + ' min'; $('#ccLvl').textContent = g <= 0 ? 'All 6 parts pink' : `${6 - Math.ceil(g - 0.001)} of 6 parts pink`; };
    app.addEventListener('input', upd); off.addEventListener('input', upd);
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    BG.mount($('#app')); BG.applyPrefs();
    renderFlows(); renderSim();
    $('#sim').addEventListener('click', onSim);
    BG.on((type, id) => { if (type === 'nav') showSpec(id); if (type === 'nav' || type === 'refresh') renderSim(); });
    document.addEventListener('click', e => { const m = e.target.closest('[data-open]'); if (m) { location.hash = '#prototype'; setTimeout(() => jump(m.dataset.open), 50); } });
    $('#galTheme') && $('#galTheme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; galTheme = b.dataset.t; $$('#galTheme button').forEach(x => x.classList.toggle('on', x === b)); $('#gallery').dataset.done = ''; renderGallery(); });
    $('#pm') && $('#pm').addEventListener('click', onMenu);
    fitDevice(); window.addEventListener('resize', () => { document.documentElement.classList.toggle('phone-mode', isPhone()); fitDevice(); });
    window.addEventListener('hashchange', showView); showView();
    if (TESTER) startTester();
    BG.go(TESTER || location.hash === '#phone' || location.hash === '#future' || location.hash === '#classic' ? 'SP-01' : 'HM-01', 'fade');
  });

  /* ---------------- tester build ---------------- */
  function startTester() {
    document.documentElement.classList.add('tester');
    /* #android or #ios forces a platform (handy for checking); otherwise it follows the phone */
    const h = location.hash.slice(1); if (h === 'android' || h === 'ios') { BG.state.platform = h; BG.applyPrefs(); }
    BG.actions.designedInSpec = () => BG.toast('Coming soon in the beta');
    /* Android back button and iPhone edge swipe: one extra history entry absorbs "back" and steps back inside the app.
       It is added on the first tap (browsers skip entries added without one) and again after each back. */
    if (!(window.history && history.pushState)) return;
    let armed = false;
    const arm = () => { history.pushState({ bg: 'trap' }, ''); armed = true; };
    document.addEventListener('pointerdown', () => { if (!armed) arm(); }, { capture: true });
    window.addEventListener('popstate', () => {
      armed = false; arm();
      if (document.querySelector('#app [data-overlay]')) { BG.closeSheet(); return; }
      BG.back();
    });
  }
})();
