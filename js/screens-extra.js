/* Streaks (kind ones), notification permission and Home Screen widgets */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);
  const lead = (name) => `<span style="display:grid;place-items:center;color:var(--primary)">${ic(name)}</span>`;
  const LEADBG = 'var(--primary-soft)';
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  /* ---------- a single bulb icon for the week strip: lit (active day), dashed (rest day), clear (not yet) ---------- */
  const GLASS = 'M-2.3 2.2C-2.3 .4 -4.8 -1.2 -4.8 -4.6A4.8 4.8 0 1 1 4.8 -4.6C4.8 -1.2 2.3 .4 2.3 2.2Z';
  const miniBulb = (state, size) => {
    const lit = state === 'done' || state === 'today';
    return `<svg width="${size}" height="${Math.round(size * 1.36)}" viewBox="-7 -11.5 14 19" aria-hidden="true">
      ${lit ? '<circle cy="-4.6" r="7" fill="#FFC24D" opacity=".32"/>' : ''}
      <path d="${GLASS}" fill="${lit ? '#FFD66B' : 'rgba(255,255,255,.1)'}" stroke="${lit ? '#FFE9A8' : 'rgba(255,255,255,.6)'}" stroke-width=".7" ${state === 'rest' ? 'stroke-dasharray="1.3 1.1"' : ''}/>
      <path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="${lit ? '#FFFBEA' : 'rgba(255,255,255,.4)'}" stroke-width=".7" stroke-linecap="round"/>
      <rect x="-2.5" y="2.1" width="5" height="3.7" rx="1" fill="#B3B8CF"/><path d="M-2.5 3.3h5M-2.5 4.6h5" stroke="#6A7192" stroke-width=".6"/></svg>`;
  };
  const weekStrip = (s) => `<div class="weekstrip" role="list" aria-label="This week">${s.streak.week.map((st, i) => `<div class="wd ${st}" role="listitem" aria-label="${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]}: ${st === 'rest' ? 'rest day' : st === 'done' ? 'active' : st === 'today' ? 'today, active' : st === 'missed' ? 'not counted' : 'not yet'}"><span class="wl">${DAYS[i]}</span>${miniBulb(st, 26)}<span class="wn">${st === 'rest' ? 'Rest' : st === 'today' ? 'Today' : ''}</span></div>`).join('')}</div>`;

  BG.ui.weekStrip = weekStrip;
  /* the Home chip; hidden when the person turns streaks off or has no streak yet */
  BG.ui.streakChip = (s) => !s.streak || !s.streak.show || !s.streak.days || s.firstRun ? ''
    : `<button class="pill pill-glass streak-chip" data-go="SK-01" aria-label="${s.streak.days}-day streak. Open streak">${miniBulb('done', 13)}${s.streak.days}-day streak</button>`;
  /* a quiet line for the credit screen */
  BG.ui.streakLine = (s) => !s.streak || !s.streak.show || !s.streak.days ? ''
    : `<span class="pill pill-glass streak-chip" style="pointer-events:none">${miniBulb('done', 13)}Day ${s.streak.days} of your streak</span>`;

  /* ---------- SK-01 Your streak ---------- */
  function streakRender(s, p) {
    const k = s.streak, ended = !k.days;
    const active = k.week.filter(d => d === 'done' || d === 'today').length;
    const next = [3, 7, 14, 30, 60, 100].find(n => n > k.days) || 100;
    const hero = ended
      ? `<div class="t-micro" style="opacity:.8">Streak</div><div style="font:700 30px/34px var(--display);margin:6px 0 4px">Resting</div><div class="t-cap">Your last streak was ${k.last} days. Start again with any activity.</div>`
      : `<div style="font:700 64px/60px var(--display);letter-spacing:-.03em">${k.days}</div><div style="font-weight:600;font-size:16px;margin-top:2px">day streak</div>`;
    return `${ui.topbar({ left: 'back', title: 'Streak' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="on-scene sk-hero"><div class="scene">${A.scene('deep')}</div>
          <div class="sk-in"><div class="stack center" style="align-items:center">${hero}</div>${weekStrip(s)}</div></div>
        <div class="card sk-stats"><div><b>${k.best}</b><span>Best streak</span></div><div><b>${k.restLeft} of 2</b><span>Rest days left this week</span></div><div><b>${active}</b><span>Active days this week</span></div></div>
        ${ended ? '' : `<div class="card row g3">${ic('star')}<div class="grow stack g1"><b style="font-weight:600">Next: ${next} days</b><span class="t-cap">${next - k.days} to go. A quiet celebration, nothing to unlock or lose.</span></div></div>`}
        <div class="section-label">How streaks work</div>
        <div class="list plain">
          ${ui.row({ lead: lead('check'), leadBg: LEADBG, title: 'A day counts', sub: 'Finish an offline activity of 10 min or more' })}
          ${ui.row({ lead: lead('moon'), leadBg: LEADBG, title: 'Rest days are built in', sub: '2 a week cover missed days, used automatically' })}
          ${ui.row({ lead: lead('heart'), leadBg: LEADBG, title: 'Your best always stays', sub: 'If a streak ends, start again any time' })}
        </div>
        <div class="banner banner-info" role="note">${ic('shield')}<div>Streaks never change your glow, never lock anything and never ping you late at night.</div></div>
        <div class="list">${ui.row({ title: 'Show streak on Home', sub: 'You can hide it any time', trail: ui.toggle(k.show, { set: `streak.show:${!k.show}`, label: 'Show streak on Home' }) })}</div>
      </div></div>`;
  }
  const SK_SPEC = {
    purpose: 'Show the streak as encouragement, not pressure: what counts, how rest days protect it, and that nothing is ever lost or locked.',
    layout: 'Daylight, pushed from the Home streak chip or Settings. Top bar with back and "Streak". A 220 pt sky panel (24 pt radius) holds the number (64 pt) and "day streak", then a week strip of 7 small bulbs (lit = active, dashed = rest day, "Today" under today). A 3-column stats card (best, rest days left, active days), a next-milestone card, "How streaks work" (3 rows), a reassurance banner and a "Show streak on Home" toggle row. 20 pt gutters, 16 pt between blocks.',
    components: ['Top bar', 'Sky panel (time of day)', 'Week strip (bulbs)', 'Stats card', 'Card', 'Section label', 'List row', 'Banner (info)', 'Toggle row'],
    states: ['Default: 9-day streak, Wednesday covered by a rest day, 1 of 2 rest days left, best 14', 'Rest day used: that day shows a dashed bulb and "Rest"', 'Streak ended: "Resting", last streak kept, no red, no countdown (SK-01 resting)', 'Hidden: the Home chip disappears; this screen stays in Settings', 'First day: chip appears after the first 10-minute activity'],
    interactions: ['The week strip bulbs light one by one on open (60 ms apart, 400 ms ease-out); today pulses once.', 'The toggle hides or shows the Home chip immediately. Rows explain; they do not navigate.', 'No push notification is ever sent to protect a streak, and no streak repair is sold.'],
    a11y: 'Each day in the strip is a list item with its state in words ("Wednesday: rest day"). The number and "day streak" are one heading. Colour is never the only signal: rest days are dashed and labelled.',
    responsive: 'Stats wrap to two lines at large text; the week strip keeps 7 columns down to 320 pt with smaller bulbs.',
  };
  S({ id: 'SK-01', name: 'Your streak', group: 'Streaks', wf: 'new', render: streakRender, spec: SK_SPEC });
  S({ id: 'SK-01-ended', name: 'Streak resting', group: 'Streaks', wf: 'new', variantOf: 'SK-01', render: streakRender,
    demo: { streak: { days: 0, last: 9, best: 14, restLeft: 0, show: true, week: ['done', 'rest', 'rest', 'missed', 'missed', 'missed', 'future'] } },
    spec: Object.assign({}, SK_SPEC, { purpose: 'When rest days run out and a day is missed, say so kindly and make starting again feel easy.', states: ['Resting: last streak 9 days, best 14 kept, rest days used up', 'Starting again: the first 10-minute activity starts a new streak at 1'] }) });

  /* ---------- ON-14 Notifications (pre-permission) ---------- */
  const notifCard = (title, body, when) => `<div class="nfc"><span class="nfi">${A.mind({ minutes: 50, size: 30, still: true })}</span><div class="grow"><div class="row between"><b>Brainglow</b><span>${when}</span></div><div class="nft">${title}</div><div class="nfb">${body}</div></div></div>`;
  S({ id: 'ON-14', name: 'Allow notifications', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Ask for notification permission only after explaining the three useful alerts, and promise what Brainglow will never send. Optional; the app works fully without it.',
      layout: 'Daylight. No skip button (App Review 5.1.1(iv): a pre-prompt must always lead to Apple’s alert, where people can say no; C42). A 250 pt sky panel with three example notification banners stacked (activity done, glow fading, unlock ending). Title (26 pt), one line, a list of the three alert types each with a toggle (all on), a "Never" note, then "Continue" pinned with the quiet-hours caption.',
      components: ['Sky panel (time of day)', 'Notification preview', 'List row with toggle', 'Banner (info)', 'Primary button', 'System alert (iOS)'],
      states: ['Default: all three on', 'One or more off: the button still asks the system; only chosen types are sent', 'Allowed: toast "Notifications on" and continue to the widget step', 'Denied (Don’t Allow on Apple’s alert): continue; Settings › Notifications explains how to turn them on later'],
      interactions: ['Continue shows the iOS permission alert (the only time it can be shown). Allow or Don’t Allow both continue to ON-15 with a 300 ms push.', 'Toggles flip in 220 ms.'],
      a11y: 'Example banners are decorative and hidden from screen readers; the list rows carry the meaning. Toggles are switches with labels.',
      responsive: 'On small phones the preview shows two banners; at large text the toggles drop under their labels.' },
    render: (s) => {
      const n = s.notif;
      return `${ui.topbar({ left: '<span style="width:44px"></span>' })}
      <div class="scroll" style="padding-top:104px;padding-bottom:150px"><div class="stack g4">
        <div class="on-scene nf-hero"><div class="scene">${A.scene('deep')}</div><div class="nf-stack" aria-hidden="true">
          ${notifCard('Reading done', '10 min of glow added. 35 min in your brain.', 'now')}
          ${notifCard('Glow fading soon', '6 min fade in 1 hour, if you haven’t used them.', '6:40 pm')}
          ${notifCard('2 min left on Instagram', 'It pauses again at 7:12 pm.', '7:10 pm')}</div></div>
        <div class="stack g2"><div class="t-title">Want a quiet heads-up?</div><div class="t-body" style="color:var(--text-2)">Brainglow only tells you about your own timers and glow.</div></div>
        <div class="list">
          ${ui.row({ lead: lead('check'), leadBg: LEADBG, title: 'Activity finished', sub: 'When your timer reaches its time', trail: ui.toggle(n.done, { set: `notif.done:${!n.done}`, label: 'Activity finished' }) })}
          ${ui.row({ lead: lead('clock'), leadBg: LEADBG, title: 'Glow about to fade', sub: 'At most once a day', trail: ui.toggle(n.fade, { set: `notif.fade:${!n.fade}`, label: 'Glow about to fade' }) })}
          ${ui.row({ lead: lead('unlock'), leadBg: LEADBG, title: 'Unlock ending', sub: '2 minutes before an app pauses again', trail: ui.toggle(n.unlock, { set: `notif.unlock:${!n.unlock}`, label: 'Unlock ending' }) })}
        </div>
        <div class="banner banner-info" role="note">${ic('shield')}<div><b>Never:</b> guilt reminders, streak alarms or ads.</div></div>
      </div></div>
      <div class="cta">${ui.btn('Continue', { act: 'notifAsk' })}<div class="hint">Quiet after your bedtime (${BG.t12(s.wd.start)}). Change any time in Settings.</div></div>`;
    } });
  BG.actions.notifAsk = () => BG.sysAlert({ title: '“Brainglow” Would Like to Send You Notifications', text: 'Notifications may include alerts, sounds and icon badges. These can be configured in Settings.', buttons: [['Don’t Allow', 'notifDeny'], ['Allow', 'notifAllow']], android: { icon: 'bell', title: 'Allow Brainglow to send you notifications?', buttons: [['Allow', 'notifAllow'], ['Don’t allow', 'notifDeny']] } });
  BG.actions.notifAllow = () => { BG.closeSheet(true); BG.state.notif.status = 'allowed'; BG.toast('Notifications on'); BG.go('ON-15', 'push'); };
  BG.actions.notifDeny = () => { BG.closeSheet(true); BG.state.notif.status = 'denied'; BG.go('ON-15', 'push'); };
  BG.actions.notifSkip = () => { BG.go('ON-15', 'push'); };

  /* ---------- ON-15 Add a widget ---------- */
  const wSmall = (s) => `<div class="wg wg-s"><div class="wg-mind">${A.mind({ minutes: s.balance, size: 104, still: true })}</div><b>${s.balance}<small> min</small></b></div>`;
  const wMed = (s) => `<div class="wg wg-m"><div class="wg-mind">${A.mind({ minutes: s.balance, size: 118, still: true })}</div><div class="stack g1 grow" style="min-width:0"><span class="wg-k">${s.streak && s.streak.days ? `${s.streak.days}-day streak` : 'Brainglow'}</span><b>${s.balance}<small> min of glow</small></b><span class="wg-s2">${ui.bulbsLit(s.balance)} of 45 bulbs</span><span class="wg-btn">${ic('sparkle')}Start activity</span></div></div>`;
  const apps = (names) => names.map(n => `<span class="hs-app">${A.app(n, { sm: true })}<i>${n}</i></span>`).join('');
  const homePreview = (s) => `<div class="hs"><div class="scene">${A.scene('hills')}</div><div class="hs-in">${wMed(s)}<div class="hs-row">${wSmall(s)}<div class="hs-grid">${apps(['Messages', 'Maps', 'Phone', 'Bank'])}</div></div></div></div>`;
  const ring = (min) => { const r = 24, c = 2 * Math.PI * r, f = Math.min(1, min / 90); return `<svg width="62" height="62" viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="${r}" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.25)" stroke-width="5"/><circle cx="31" cy="31" r="${r}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 31 31)"/><text x="31" y="36" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="var(--sys)">${min}</text></svg>`; };
  const lockPreview = (s) => `<div class="hs"><div class="scene">${A.scene('deep')}</div><div class="hs-in ls-in"><div class="ls-date">Sunday 29 November</div><div class="ls-time">${BG.clockOf(s.tod)}</div>
      <div class="ls-wgs">${ring(s.balance)}<div class="ls-rect"><b>${s.balance} min of glow</b><span>${ui.bulbsLit(s.balance)} of 45 bulbs</span><span class="ls-bar"><i style="width:${Math.round(100 * Math.min(90, s.balance) / 90)}%"></i></span></div></div></div></div>`;
  const STEPS = {
    home: ['Touch and hold an empty spot on your Home Screen until the apps jiggle.', 'Tap Edit in the top corner, then Add Widget.', 'Search for Brainglow, pick a size and tap Add Widget.'],
    lock: ['Touch and hold your Lock Screen, then tap Customise.', 'Choose Lock Screen and tap the box under the time.', 'Pick Brainglow, then tap Done.'],
    android: ['Touch and hold an empty spot on your Home screen.', 'Tap Widgets, then find Brainglow.', 'Touch and hold a widget and drag it where you want it.'],
  };
  S({ id: 'ON-15', name: 'Add a widget', group: 'Onboarding', wf: 'new',
    spec: { purpose: 'Show the Brainglow widgets and how to add one, so glow and the brain are visible without opening the app. Optional.',
      layout: 'Daylight. Top bar with back (from Settings) or "Not now" (onboarding). A segmented control (Home Screen | Lock Screen) above a 300 pt preview on a sky wallpaper: medium widget (brain 128 pt, minutes, bulbs, streak, Start activity button) plus small widget and four app tiles; or the Lock Screen with a circular glow gauge and a rectangular glow widget under the time. Then three numbered steps, a note on platform limits, and the primary button pinned.',
      components: ['Top bar', 'Segmented control', 'Widget, small', 'Widget, medium (interactive button)', 'Lock Screen widgets (circular, rectangular)', 'Vertical steps', 'Banner (info)', 'Primary button', 'Text button'],
      states: ['Home Screen (default)', 'Lock Screen', 'From Settings: back arrow and "Done" returns to Settings', 'Android: the button reads "Add to Home screen" and opens the system pin-widget prompt'],
      interactions: ['The segmented control swaps the preview with a 200 ms cross-fade and swaps the steps.', 'iOS does not let apps place widgets, so the button closes this step and the steps stay in Settings › Widgets. On Android the button calls the pin-widget request and the system confirms.', 'Widgets update when glow changes, at most every 15 minutes in the background and immediately after the app is used; the medium widget’s Start activity button opens the catalogue.'],
      a11y: 'Previews are images with a text description ("Medium widget showing 25 minutes of glow, 12 of 45 bulbs"). Steps are an ordered list. Widgets themselves use system Dynamic Type and accessibility labels.',
      responsive: 'On small phones the small widget and app tiles drop; at large text the steps wrap and the preview shrinks first.' },
    render: (s, p) => {
      const and = BG.isAndroid && BG.isAndroid(), tab = and ? 'home' : (s.sel.widget || 'home'), fromSettings = p && p.from === 'settings';
      return `${ui.topbar(fromSettings ? { left: 'back', title: 'Widgets' } : { left: '<span style="width:44px"></span>', right: '<button class="txtbtn" data-act="widgetDone">Not now</button>' })}
      <div class="scroll" style="padding-top:${fromSettings ? 110 : 104}px;padding-bottom:150px"><div class="stack g4">
        ${fromSettings ? '' : '<div class="stack g2"><div class="t-title">Keep your brain in sight</div><div class="t-body" style="color:var(--text-2)">Add a widget to see your glow without opening the app.</div></div>'}
        ${and ? '' : `<div class="seg" role="radiogroup" aria-label="Where">${[['home', 'Home Screen'], ['lock', 'Lock Screen']].map(([v, l]) => `<button role="radio" aria-checked="${tab === v}" class="${tab === v ? 'on' : ''}" data-set="sel.widget:${v}">${l}</button>`).join('')}</div>`}
        <div role="img" aria-label="${tab === 'home' ? `Medium widget showing ${s.balance} minutes of glow and a small widget` : `Lock Screen with a glow gauge showing ${s.balance} minutes`}">${tab === 'home' ? homePreview(s) : lockPreview(s)}</div>
        <ol class="steps-n">${STEPS[and ? 'android' : tab].map(t => `<li>${t}</li>`).join('')}</ol>
        ${and ? ui.btn('Add to Home screen', { kind: 'secondary', icon: 'plus', act: 'widgetPin' }) : '<div class="banner banner-info" role="note">' + ic('info') + '<div>iPhone doesn’t let apps add widgets for you, so here’s how.</div></div>'}
      </div></div>
      <div class="cta">${fromSettings ? ui.btn('Done', { back: true }) : ui.btn('Continue', { act: 'widgetDone' })}</div>`;
    } });
  /* end of onboarding: one optional Plus offer (ON-16), skipped under 13, for people who already have Plus or a trial,
     and when this iPhone can't make purchases (AppStore.canMakePayments false; C42) */
  BG.actions.widgetDone = () => { const s = BG.state; return s.ageRange === 'u13' || s.plan !== 'free' || s.canPay === false ? BG.go('HM-01', 'fade') : BG.go('ON-16', 'push'); };
  BG.actions.widgetPin = () => BG.sysAlert({ title: 'Add widget', text: '', buttons: [['Add', 'widgetPinned']], android: { icon: 'phone', title: 'Add Brainglow widget to your Home screen?', text: 'Medium widget, 4 × 2. Shows your glow and a Start activity button.', buttons: [['Add', 'widgetPinned'], ['Cancel', 'closeAlert']] } });
  BG.actions.widgetPinned = () => { BG.closeSheet(true); BG.toast('Widget added to your Home screen'); };
  BG.actions.openWidgets = () => BG.go('ON-15', 'push', { from: 'settings' });
})();
