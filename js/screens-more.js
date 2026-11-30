/* Insights, Settings, Brainglow Plus, Account, Live Activity, Recovery, and Concept B (Empty mind) */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);
  const glassBtn = (inner, attrs) => `<button class="iconbtn glass" ${attrs}>${inner}</button>`;
  const hm = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? (m ? `${h} h ${m} m` : `${h} h`) : `${m} m`; };
  const lead = (name) => `<span style="display:grid;place-items:center;color:var(--primary)">${ic(name)}</span>`;
  const LEADBG = 'var(--primary-soft)';
  const PLUS_TAG = 'background:var(--primary-soft);color:var(--primary)';
  const glowDot = '<span aria-hidden="true" style="width:12px;height:12px;border-radius:50%;background:var(--amber);box-shadow:0 0 10px var(--amber-glow)"></span>';
  const mm = (typeof window !== 'undefined' && typeof window.matchMedia === 'function') ? (q) => window.matchMedia(q).matches : () => false;
  const sysReduce = () => mm('(prefers-reduced-motion: reduce)');
  const sysDark = () => mm('(prefers-color-scheme: dark)');

  /* rows that are not designed in hi-fi */
  BG.actions.designedInSpec = () => BG.toast('Designed in the wireframe spec');
  const wf = (id) => ({ act: 'designedInSpec', data: { 'data-wf': id } });

  /* a small brain on a night tile (decorative; the number is always shown beside it) */
  const brainTile = (min, size) => `<span aria-hidden="true" style="width:${size}px;height:${Math.round(size * .88)}px;border-radius:${Math.round(size * .26)}px;flex:none;display:grid;place-items:center;overflow:hidden;background:radial-gradient(120% 90% at 30% 20%,#2C3F5E,#0E1C2A)">${A.mind({ minutes: min, size: Math.round(size * 1.12), still: true })}</span>`;
  const glowKept = (title, sub, s) => `<div class="card row g4">${brainTile(s.balance, 72)}<div class="grow stack g1"><b style="font-weight:600">${title}</b><span class="t-cap">${sub}</span></div></div>`;
  /* a sky panel (time of day) used on daylight screens */
  const sky = (inner, h) => `<div class="on-scene" style="position:relative;height:${h}px;border-radius:var(--r-xl);overflow:hidden;color:#fff;background:#1B2F45"><div class="scene">${A.scene('deep')}</div><div style="position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">${inner}</div></div>`;
  /* toggles animate their knob before the screen re-renders */
  const flip = (el, then) => { if (el && el.classList) { el.classList.toggle('on'); el.setAttribute('aria-checked', el.classList.contains('on')); } setTimeout(then, BG.state.reduceMotion ? 0 : 220); };

  /* =====================================================================
     INSIGHTS
     ===================================================================== */
  const USUAL = 54; // restricted-app minutes a day, from the first 7 measured days
  const WEEK = [
    { d: 'Mon', date: 'Mon 23 Nov', off: 35, earn: 17, win: 1, winMin: 10, ovr: 0, ovrMin: 0, use: 48, tl: [['7:30 am', 'meditate', 10, 5], ['6:10 pm', 'walk', 25, 12], ['9:05 pm', '@YouTube', 10]] },
    { d: 'Tue', date: 'Tue 24 Nov', off: 45, earn: 22, win: 2, winMin: 20, ovr: 1, ovrMin: 15, use: 41, tl: [['8:00 am', 'study', 30, 15], ['1:20 pm', '@Instagram', 10], ['5:45 pm', '@override', 15], ['10:00 pm', 'journal', 15, 7], ['10:30 pm', '@Reddit', 10]] },
    { d: 'Wed', date: 'Wed 25 Nov', off: 20, earn: 10, win: 1, winMin: 10, ovr: 0, ovrMin: 0, use: 55, tl: [['9:15 pm', 'reading', 20, 10], ['9:50 pm', '@Instagram', 10]] },
    { d: 'Thu', date: 'Thu 26 Nov', none: true },
    { d: 'Fri', date: 'Fri 27 Nov', off: 30, earn: 15, win: 1, winMin: 10, ovr: 0, ovrMin: 0, use: 46, tl: [['7:10 pm', 'cook', 30, 15], ['8:30 pm', '@YouTube', 10]] },
    { d: 'Sat', date: 'Sat 28 Nov', off: 30, earn: 15, win: 1, winMin: 30, ovr: 1, ovrMin: 10, use: 38, tl: [['11:00 am', '@override', 10], ['4:00 pm', 'friends', 30, 15], ['8:15 pm', '@Instagram', 30]] },
  ];
  function weekData(s) {
    const led = s.ledger.filter(l => /^Today/.test(l.t)).slice().reverse();
    const tl = led.filter(l => l.kind === 'earn' || l.kind === 'spend').map(l => {
      const time = l.t.replace(/^Today,\s*/, '');
      if (l.kind === 'spend') { const app = l.what.split(' · ')[0]; const n = parseInt((l.what.split(' · ')[1] || ''), 10); return [time, '@' + app, isNaN(n) ? Math.abs(l.d) : n]; }
      const t = BG.allTasks().find(x => x.name === l.what);
      return [time, t ? t.id : '#' + l.what, l.d * 2, l.d];
    });
    const today = { d: 'Sun', date: 'Sun 29 Nov', today: true, off: s.todayEarned * 2, earn: s.todayEarned, win: led.filter(l => l.kind === 'spend').length, winMin: s.todaySpent, ovr: 0, ovrMin: 0, use: 37, tl };
    return WEEK.concat(today);
  }
  const curDay = (s) => (typeof s.sel.insDay === 'number' ? s.sel.insDay : 6);
  const bigHM = (min) => { const h = Math.floor(min / 60), m = min % 60; const u = (x) => `<small style="font-size:20px;font-weight:600;letter-spacing:0;margin:0 8px 0 3px;opacity:.65">${x}</small>`; return h ? `${h}${u('h')}${m ? `${m}${u('m')}` : ''}` : `${m}${u('m')}`; };
  const chipIcon = (name) => `<span aria-hidden="true" style="width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--surface);color:var(--primary);flex:none;box-shadow:var(--e1)">${ic(name, 'sm')}</span>`;

  function tlRow(e) {
    const [time, id, min, earn] = e;
    if (id === '@override') return ui.row({ lead: ic('hand'), title: 'Override', sub: `${time} · free, never uses glow`, val: `${min} min` });
    if (id[0] === '@') { const app = id.slice(1); return ui.row({ lead: A.app(app, { sm: true }), leadBg: 'transparent', title: app, sub: `${time} · unlock window`, val: `${min} min` }); }
    const t = id[0] === '#' ? { name: id.slice(1), cat: 'custom' } : BG.task(id);
    return ui.row({ lead: A.cat(t.cat, 36), leadBg: 'transparent', title: t.name, sub: `${time} · ${min} min offline`, val: `+${earn} min` });
  }

  function usageCard(s, x, week, avg, measured) {
    if (!s.usageAvailable) return `<div class="card stack g3">
        <div class="row between"><b style="font-weight:600">Restricted apps</b><span class="pill pill-off" style="height:28px"><span class="dot"></span>Not available</span></div>
        <div class="t-body">${BG.P ? BG.P.Access() : 'Screen Time access'} is off, so we can't see app use. This isn't zero; it just isn't measured.</div>
        <div class="row g2 t-cap" style="align-items:flex-start;color:var(--text-2)">${ic('check', 'sm')}<span>Your offline time and glow are tracked either way.</span></div>
        ${ui.btn(`Turn on ${BG.P ? BG.P.access() : 'Screen Time access'}`, { kind: 'secondary', go: 'ON-09' })}
        <button class="txtbtn" style="align-self:center" data-sheet="whyUsage">Why we ask</button>
      </div>`;
    if (!week && x.none) return `<div class="card stack g2"><div class="row between"><b style="font-weight:600">Restricted apps</b><span class="pill pill-off" style="height:28px"><span class="dot"></span>Not measured</span></div><div class="t-cap">No record for this day, so there's nothing to compare. It isn't counted as zero.</div></div>`;
    const val = week ? avg : x.use;
    const max = Math.max(val, USUAL) * 1.1;
    const bar = (label, v, bg) => `<div class="stack g1"><div class="row between t-cap"><span>${label}</span><b class="t-num" style="color:var(--text);font-weight:600">${v} m</b></div><div class="meter"><i style="width:${Math.round(100 * v / max)}%;background:${bg}"></i></div></div>`;
    return `<div class="card stack g3">
        <div class="row between"><b style="font-weight:600">Restricted apps</b><span class="tag">${BG.P ? BG.P.source() : 'From Screen Time'}</span></div>
        <div class="row g2" style="align-items:baseline"><span class="t-num" style="font-size:30px;line-height:34px;font-weight:700;letter-spacing:-.02em">${hm(val)}</span><span class="t-cap">${week ? 'a day on average' : (x.today ? 'so far today' : 'that day')}</span></div>
        ${bar(week ? 'This week, a day' : (x.today ? 'Today so far' : 'That day'), val, 'var(--primary)')}${bar('Your usual', USUAL, 'var(--line-strong)')}
        <div class="t-cap">${week ? `Your usual comes from your first 7 measured days. Based on ${measured} of 7 days; Thu wasn't measured.` : 'Your usual comes from your first 7 measured days.'}</div>
        <button class="txtbtn" style="align-self:flex-start;padding:0;min-height:32px" data-act="designedInSpec">Change restricted apps</button>
      </div>`;
  }

  function weekView(s, days) {
    const rec = days.filter(x => !x.none);
    const sum = (k) => rec.reduce((a, x) => a + x[k], 0);
    const total = sum('off');
    const measuredDays = rec.filter(x => typeof x.use === 'number');
    const avgExact = measuredDays.length ? measuredDays.reduce((a, x) => a + x.use, 0) / measuredDays.length : USUAL;
    const avg = Math.round(avgExact);
    const pct = Math.round(Math.abs(1 - avgExact / USUAL) * 100), less = avgExact <= USUAL;
    const cmp = s.usageAvailable
      ? `<div class="row g3" style="align-items:flex-start;padding-top:14px;border-top:1px solid var(--line)">${chipIcon('chart')}<div class="stack"><b style="font-weight:600">${pct}% ${less ? 'less' : 'more'} screen time than your usual</b><span class="t-cap">Based on ${measuredDays.length} of 7 days</span></div></div>`
      : `<div class="row g3" style="align-items:flex-start;padding-top:14px;border-top:1px solid var(--line)">${chipIcon('info')}<div class="stack"><b style="font-weight:600">No comparison this week</b><span class="t-cap">App use isn't measured right now</span></div></div>`;
    const max = Math.max(60, ...rec.map(x => x.off));
    const bars = days.map((x, i) => {
      if (x.none) return `<button class="b" data-act="insDay" data-d="${i}" aria-label="${x.date}: no record"><small>–</small><i class="na" data-h="92" style="height:92px"></i><small>${x.d}</small></button>`;
      const h = Math.max(4, Math.round(x.off / max * 92));
      return `<button class="b ${x.today ? 'today' : ''}" data-act="insDay" data-d="${i}" aria-label="${x.date}${x.today ? ', today' : ''}: ${x.off} minutes offline"><small>${x.off}</small><i data-h="${h}" style="height:${h}px;${x.today ? '' : 'background:color-mix(in srgb,var(--primary) 38%,var(--surface))'}"></i><small>${x.d}</small></button>`;
    }).join('');
    const trend = (blur) => { const v = [38, 44, 41, 52, 49, 58, 55, 63, 60, 71, 68, 77]; return `<div class="bars" style="height:${blur ? 72 : 96}px;gap:6px;padding-top:4px">${v.map((n, i) => `<div class="b ${i === 11 ? 'today' : ''}"><i style="height:${Math.round(n / 77 * (blur ? 60 : 76))}px;${i === 11 ? '' : 'background:color-mix(in srgb,var(--primary) 38%,var(--surface))'}"></i>${blur ? '' : `<small>${i === 0 ? 'Sep' : i === 4 ? 'Oct' : i === 8 ? 'Nov' : '&nbsp;'}</small>`}</div>`).join('')}</div>`; };
    const plus = s.plan === 'free'
      ? `<div class="card lock-row" style="min-height:176px">
          <div class="blur stack g3" aria-hidden="true"><div class="row between"><b>Monthly trends</b><span class="t-cap">Sep – Nov</span></div>${trend(true)}<div class="t-cap">Offline time, month by month</div></div>
          <div class="lock-cta" style="background:color-mix(in srgb,var(--surface) 52%,transparent)"><div class="stack g2 center" style="align-items:center;padding:0 20px">
            <span class="tag" style="${PLUS_TAG};gap:4px">${ic('lock', 'sm')}Plus</span>
            <b style="font-weight:600">Monthly trends and your full baseline comparison</b>
            ${ui.btn(BG.plus.hasTrial() ? `Try Plus free for ${BG.plus.days()}` : 'See Brainglow Plus', { kind: 'secondary', sm: true, go: 'ST-15', mode: 'modal' })}
          </div></div>
        </div>`
      : `<div class="section-label">Plus insights</div>
        <div class="card stack g3"><div class="row between"><b style="font-weight:600">Monthly trends</b><span class="tag" style="${PLUS_TAG}">Plus</span></div>${trend(false)}<div class="t-cap">Offline time keeps growing: 9 h 10 m in September, 12 h 30 m in October, 15 h 20 m so far in November.</div></div>
        <div class="list">${ui.row({ lead: lead('chart'), leadBg: LEADBG, title: 'Offline baseline', sub: 'Your offline time day by day, against your first week', ...wf('IN-01') })}${ui.row({ lead: lead('export'), leadBg: LEADBG, title: 'Insight reports', sub: 'A monthly PDF of your offline progress', ...wf('ST-15') })}</div>`;
    return `
      <div class="row between" style="margin:-4px -8px"><button class="iconbtn" data-act="designedInSpec" aria-label="Previous week">${ic('back')}</button><b class="t-body" style="font-weight:600">23–29 Nov</b><button class="iconbtn" disabled aria-label="Next week" style="opacity:.3">${ic('chev')}</button></div>
      <div class="card stack g3" style="background:linear-gradient(160deg,var(--primary-soft),var(--surface) 72%);padding:20px">
        <span class="t-micro">Offline this week</span>
        <div class="t-num" style="font-weight:700;font-size:44px;line-height:46px;letter-spacing:-.03em">${bigHM(total)}</div>
        ${cmp}
      </div>
      <div class="card stack g3">
        <div class="row between"><b style="font-weight:600">Offline minutes</b><span class="t-cap">Tap a day</span></div>
        <div class="bars" role="group" aria-label="Offline minutes per day">${bars}</div>
        <div class="row g2 t-cap" style="align-items:flex-start"><i aria-hidden="true" style="flex:none;width:12px;height:12px;margin-top:3px;border-radius:3px;background:repeating-linear-gradient(45deg,var(--surface-3) 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px var(--line)"></i><span>No record that day, so it shows as “–”, never as zero.</span></div>
      </div>
      <div class="section-label">Glow</div>
      <div class="list">
        ${ui.row({ lead: glowDot, title: 'Glow earned', sub: 'From offline time', val: `${sum('earn')} min` })}
        ${ui.row({ lead: ic('unlock'), title: 'Unlock windows', sub: `${sum('win')} windows`, val: `${sum('winMin')} min` })}
        ${ui.row({ lead: ic('hand'), title: 'Override', sub: `${sum('ovr')} times · never uses glow`, val: `${sum('ovrMin')} min` })}
        ${ui.row({ lead: ic('moon'), title: 'Faded unused', sub: 'After 24 hours unused', val: '11 min' })}
      </div>
      <div class="section-label">Observed app use</div>
      ${usageCard(s, null, true, avg, measuredDays.length)}
      ${plus}`;
  }

  function dayView(s, days) {
    const di = curDay(s), x = days[di];
    const picker = `<div class="row between" style="margin:-4px -8px"><button class="iconbtn" data-act="insStep" data-d="-1" aria-label="Previous day" ${di === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('back')}</button><b class="t-body" style="font-weight:600">${x.today ? `Today, ${x.date}` : x.date}</b><button class="iconbtn" data-act="insStep" data-d="1" aria-label="Next day" ${di === 6 ? 'disabled style="opacity:.3"' : ''}>${ic('chev')}</button></div>`;
    const foot = '<div class="t-cap center">Days run midnight to midnight, India time.</div>';
    if (x.none) return `${picker}
      <div class="card stack g3 center" style="align-items:center;padding:28px 20px">
        <span style="width:56px;height:56px;border-radius:18px;display:grid;place-items:center;background:var(--surface-2);color:var(--text-2)">${ic('phone', 'lg')}</span>
        <b class="t-head">No record for ${x.date}</b>
        <span class="t-cap">Your phone may have been off. Offline time and app use for this day show as a gap, never as zero.</span>
      </div>${foot}`;
    const quiet = !x.tl.length;
    return `${picker}
      <div class="list">
        ${ui.row({ lead: ic('sparkle'), title: 'Offline', val: hm(x.off) })}
        ${ui.row({ lead: glowDot, title: 'Glow earned', sub: x.today ? `${Math.max(0, s.earnCap - x.earn)} min left to earn today` : '', val: x.today ? `${x.earn} of ${s.earnCap} min` : `${x.earn} min` })}
        ${ui.row({ lead: ic('unlock'), title: 'Unlock windows', val: x.win ? `${x.win} · ${x.winMin} min` : 'None' })}
        ${ui.row({ lead: ic('hand'), title: 'Override', val: x.ovr ? `${x.ovr} · ${x.ovrMin} min` : 'None' })}
      </div>
      <div class="section-label">Observed app use</div>
      ${usageCard(s, x, false)}
      <div class="section-label">Timeline</div>
      ${quiet ? `<div class="card stack g3 center" style="align-items:center;padding:24px 20px">${A.cat('calm', 48)}<b style="font-weight:600">A quiet day so far</b><span class="t-cap">Nothing logged yet today.</span>${ui.btn('Find an activity', { kind: 'secondary', sm: true, go: 'AC-01', mode: 'tab' })}</div>` : `<div class="list">${x.tl.map(tlRow).join('')}</div>`}
      ${foot}`;
  }

  function insights(s) {
    const days = weekData(s);
    const view = s.sel.insightsView === 'day' ? 'day' : 'week';
    return `${ui.topbar({ title: 'Insights' })}
      <div class="scroll with-tabs" style="padding-top:110px"><div class="stack g4">
        ${ui.seg([['day', 'Day'], ['week', 'Week']], view, 'sel.insightsView')}
        ${view === 'day' ? dayView(s, days) : weekView(s, days)}
      </div></div>${ui.minibar(s)}${ui.tabbar(3)}`;
  }
  function insightsMount(el) {
    if (BG.state.reduceMotion) return;
    const bars = el.querySelectorAll('.bars .b i[data-h]');
    bars.forEach(i => { i.style.transition = 'none'; i.style.height = '4px'; });
    void el.offsetWidth;
    bars.forEach((i, k) => { i.style.transition = ''; i.style.transitionDelay = `${k * 40}ms`; i.style.height = i.dataset.h + 'px'; });
  }
  BG.actions.insDay = (el, d) => { BG.state.sel.insDay = Number(d.d); BG.state.sel.insightsView = 'day'; BG.refresh(); };
  BG.actions.insStep = (el, d) => { BG.state.sel.insDay = Math.max(0, Math.min(6, curDay(BG.state) + Number(d.d))); BG.refresh(); };
  BG.sheet('whyUsage', () => `<div class="stack g4"><div class="t-head">Why we ask for ${BG.P ? BG.P.access() : 'Screen Time'}</div>
      <div class="list plain">${ui.row({ lead: ic('lock'), title: 'Pause the apps you pick', sub: 'Until you spend your glow' })}${ui.row({ lead: ic('chart'), title: 'Show your app use, if you like', sub: 'Numbers stay on this phone and are never synced' })}${ui.row({ lead: ic('shield'), title: 'Never affects what you earn', sub: 'Glow comes only from offline time' })}</div>
      ${ui.btn('Got it', { kind: 'secondary', closeSheet: true })}</div>`);

  const insightsSpecBase = {
    components: ['Top bar', 'Segmented control (Day/Week)', 'Icon button (week or day picker)', 'Hero card', 'Bar chart with a not-recorded bar', 'List row', 'Tag', 'Status chip', 'Locked Plus row (blurred preview)', 'Secondary button (sm)', 'Bottom sheet (Why we ask)', 'Mini bar', 'Tab bar'],
    responsive: 'Chart stays full width; at accessibility text sizes it shrinks to 80 pt and the totals come first. Values drop under titles at large sizes, numbers stay tabular. On 375 pt phones day labels shorten to one letter.',
  };
  S({ id: 'IN-01', name: 'Insights', group: 'Insights', wf: 'IN-01', tab: 3,
    spec: Object.assign({}, insightsSpecBase, {
      purpose: 'Show the week truthfully: offline time, glow earned, unlock windows and observed app use, each on its own and never merged into a score, with change from the usual and how many days it is based on (FR-18, J5).',
      layout: 'Daylight. Top bar (title only), then at 20 pt gutters, 16 pt apart: Day/Week segmented (46 pt), week picker (44 pt), hero card (20 pt padding, 44 pt numerals, comparison under a hairline), chart card (140 pt chart, 7 bars with 10 pt gaps, legend), Glow list (60 pt rows), Observed app use card, Plus row (176 pt), then 104 pt clearance for the floating tab bar.',
      states: ['Week (default): 3 h 40 m offline, 18% less screen time than usual, based on 6 of 7 days', 'Day (IN-02 content): totals for one day, app use, timeline, "Days run midnight to midnight, India time"', 'Day not recorded: hatched bar labelled "–", never drawn as 0', 'Quiet day: one illustration, one line, Find an activity', 'Usage not available: see IN-04', 'Free plan: one blurred Plus row', 'Plus or trial: monthly trends, baseline comparison and export rows open'],
      interactions: ['Bars grow from the baseline on open (600 ms, ease-out, 40 ms stagger); reduced motion shows them at full height straight away.', 'Tapping a bar opens that day in Day view; ‹ › step a day at a time and future days are never offered. The segmented thumb slides in 200 ms.', 'Up and down use the same neutral chip and words ("less", "more"); no red, no green, no score.', 'The Plus row is the only offer on this screen. It opens Brainglow Plus as a modal (380 ms) and never pops up by itself.'],
      a11y: 'Chart is a group labelled "Offline minutes per day"; each bar is a button read as "Mon 23 Nov: 35 minutes offline" or "Thu 26 Nov: no record". The hatched pattern is backed by the "–" label, never colour alone. Blurred preview is hidden from screen readers; the lock row reads "Plus. Monthly trends and your full baseline comparison. Try Plus free for 7 days".',
    }),
    render: insights, mount: insightsMount });

  S({ id: 'IN-04', name: 'Usage data not available', group: 'Insights', wf: 'IN-04', tab: 3, demo: { usageAvailable: false },
    spec: Object.assign({}, insightsSpecBase, {
      purpose: "Say plainly when app use can't be measured, why, and how to turn it on. Never show it as zero (U14, FR-18).",
      layout: 'Same frame as Insights. The hero comparison becomes "No comparison this week"; the Observed app use card swaps its numbers for a Not available chip, two lines of reason, a full-width secondary button and a Why we ask text button. Offline, glow and unlock totals stay exactly as they were.',
      states: ['Screen Time access off or never given (limited mode)', 'Android usage access off: button reads Open settings', 'Report didn\'t load: Try again', 'Device not supported → RC-07', 'Checking access…: spinner on the button after returning from Settings', 'Still off after returning: "Still off. Your offline time and glow are tracked either way."'],
      interactions: ['Turn on Screen Time access opens the permission explainer (ON-09), or system Settings if it was refused before. On return the card re-checks and fills in with a 200 ms cross-fade.', 'Why we ask opens a short bottom sheet (380 ms spring).', 'Charts and the usual skip unmeasured days; nothing is drawn as a zero bar.'],
      a11y: 'The chip reads "Not available", never colour alone. The reason is plain text above the button so it is read first. Button label says exactly what happens.',
    }),
    render: (s) => insights(Object.assign({}, s, { usageAvailable: false })), mount: insightsMount });

  /* =====================================================================
     SETTINGS
     ===================================================================== */
  const blockChip = (s) => ({ on: ['pill-on', `Blocking on · ${s.restricted.length} apps`], paused: ['pill-off', 'Paused · until 9:00 am'], off: ['pill-off', 'Blocking stopped'], override: ['pill-warn', 'Override on'], check: ['pill-warn', 'Check blocking'] }[s.blocking] || ['pill-on', 'Blocking on']);
  const PREF_DEFAULT = { haptics: true, sound: false, followMotion: true };
  const pref = (s, k) => (s[k] === undefined ? PREF_DEFAULT[k] : !!s[k]);
  const yearly = (s) => s.sel.plan !== 'month';

  S({ id: 'ST-01', name: 'Settings', group: 'Settings', wf: 'ST-01',
    spec: { purpose: 'One place for blocking, goals, the brain and motion, notifications, Plus, privacy, account and help, with the blocking state always visible at the top (FR-06).',
      layout: 'Daylight, pushed from the Home avatar. Top bar with back and "Settings". Optional banner, then grouped lists at 20 pt gutters, 16 pt between groups: Blocking (status row with chip + 3 rows), Activities and goals, Brain and notifications, Brainglow Plus, Privacy and data, Account, Help and about, footer. Rows 60 pt with 36 pt tinted icon tiles.',
      components: ['Top bar', 'Banner (warn, info)', 'Section label', 'List row', 'Status chip', 'Tag', 'Bottom sheet (AU-01, ST-19)', 'Toast'],
      states: ['Blocking on · 6 apps (default)', 'Paused: info banner with Resume now', 'Blocking stopped: warn banner with Turn back on', 'Override on', 'Guest: "Create an account" opens AU-01', 'Under 18: no account prompt; Buddies say "For 18+ for now"', 'Signed in: Account shows the provider, plus "Delete account and data"', `Plus free: "${BG.plus.days()} free" · trial: "Trial until ${BG.plus.end(false)}" and the ST-19 banner (shown for the whole trial in the prototype so it can be tried)`, 'Wind-down on: its times; off: "Off"'],
      interactions: ['Rows press to the surface-2 tint (120 ms) and push their page (300 ms ease-out). Rows not designed in hi-fi show a toast.', 'The status row reads the live enforcement state each time Settings opens and goes to Pause or stop blocking.', 'Brainglow Plus opens the paywall as a modal when free, and Manage Plus (ST-17) during a trial or subscription.', 'Wind-down opens WD-01; Buddies opens the list (BD-04) or the intro (BD-01); Privacy and data opens PV-01; Help and support opens HP-01.'],
      a11y: 'Status chip is words, never colour alone ("Blocking on · 6 apps"). Every row is a button whose label includes its current value. Section labels are headings.',
      responsive: 'Rows grow with text; values drop under titles at accessibility sizes. Grouped list scrolls under the top bar; footer stays at the end of the scroll.' },
    render: (s) => {
      const [cls, txt] = blockChip(s);
      const trial = s.plan !== 'free';
      const banner = s.blocking === 'off' ? ui.banner('warn', '<b>Blocking is off.</b> Your glow still counts. <button class="link" data-go="ST-08">Turn back on</button>')
        : s.blocking === 'paused' ? ui.banner('info', '<b>Blocking paused</b> until 9:00 am tomorrow. <button class="link" data-act="resumeBlocking">Resume now</button>', 'pause') : '';
      const trialBanner = s.plan === 'trial' ? ui.banner('info', `Your Plus trial ends on ${BG.plus.end(false)}. ${BG.PLUS.yearly} a year then. <button class="link" data-sheet="trialEnds">Details</button>`, 'bell') : '';
      const kid = BG.isMinor && BG.isMinor(s), w = s.wd || {};
      return `${ui.topbar({ left: 'back', title: 'Settings' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        ${banner}${trialBanner}
        <div class="section-label">Blocking</div>
        <div class="list">
          ${ui.row({ lead: lead('shield'), leadBg: LEADBG, title: 'Status', go: 'ST-08', trail: `<span class="pill ${cls}" style="height:28px"><span class="dot"></span>${txt}</span>${ic('chev', 'sm')}` })}
          ${ui.row({ lead: lead('lock'), leadBg: LEADBG, title: 'Restricted apps', val: `${s.restricted.length} apps`, ...wf('ST-02') })}
          ${ui.row({ lead: lead('phone'), leadBg: LEADBG, title: 'Essential apps', val: `${s.essentials.length} open`, ...wf('ST-03') })}
          ${ui.row({ lead: lead('pause'), leadBg: LEADBG, title: 'Pause or stop blocking', go: 'ST-08' })}
        </div>
        <div class="section-label">Activities and goals</div>
        <div class="list">
          ${ui.row({ lead: lead('heart'), leadBg: LEADBG, title: 'Goals', val: `${s.goals.length} chosen`, ...wf('ST-04') })}
          ${ui.row({ lead: lead('clock'), leadBg: LEADBG, title: 'Earn rules', sub: '2 min offline lights 1 min of glow', ...wf('ST-06') })}
        </div>
        <div class="section-label">Sleep and friends</div>
        <div class="list">
          ${ui.row({ lead: lead('moon'), leadBg: LEADBG, title: 'Wind-down', sub: w.on ? `${BG.t12(w.start)} to ${BG.t12(w.end)} · ${w.mode === 'firm' ? 'Firm' : 'Gentle'}` : 'Let your apps rest at bedtime', val: w.on ? undefined : 'Off', go: 'WD-01' })}
          ${kid ? ui.row({ lead: lead('users'), leadBg: LEADBG, title: 'Buddies', sub: 'For 18+ for now', go: 'BD-01' }) : ui.row({ lead: lead('users'), leadBg: LEADBG, title: 'Buddies', sub: s.buddies && s.buddies.length ? `${s.buddies.length} of 5 · ${s.share && s.share.paused ? 'sharing paused' : 'cheer each other on'}` : 'Invite a friend', go: s.buddies && s.buddies.length ? 'BD-04' : 'BD-01' })}
        </div>
        <div class="section-label">Brain and notifications</div>
        <div class="list">
          ${ui.row({ lead: lead('sparkle'), leadBg: LEADBG, title: 'Your brain and motion', sub: `Animations ${s.reduceMotion ? 'off' : 'on'} · ${s.appearance === 'system' ? 'System' : s.theme === 'dark' ? 'Dark' : 'Light'} appearance`, go: 'ST-07' })}
          ${ui.row({ lead: lead('bell'), leadBg: LEADBG, title: 'Notifications', sub: `Quiet after ${BG.t12(s.wd.start)}`, ...wf('ST-05') })}
          ${ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Streak', sub: s.streak.show ? `${s.streak.days ? s.streak.days + '-day streak' : 'Resting'} · shown on Home` : 'Hidden from Home', go: 'SK-01' })}
          ${ui.row({ lead: lead('phone'), leadBg: LEADBG, title: 'Widgets', sub: 'Home Screen and Lock Screen', act: 'openWidgets' })}
        </div>
        <div class="section-label">Brainglow Plus</div>
        <div class="list">
          ${trial ? ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Manage Plus', sub: s.plan === 'trial' ? `Free trial · until ${BG.plus.end(false)}` : `${yearly(s) ? 'Yearly' : 'Monthly'} · renews ${BG.plus.renew(yearly(s))}`, val: `<span class="tag" style="${PLUS_TAG}">${s.plan === 'trial' ? 'Trial' : 'Plus'}</span>`, go: 'ST-17' })
            : ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Brainglow Plus', sub: 'Advanced insights and brain styles', val: BG.plus.hasTrial() ? `${BG.plus.days()} free` : undefined, go: 'ST-15', mode: 'modal' })}
        </div>
        <div class="section-label">Privacy and data</div>
        <div class="list">
          ${ui.row({ lead: lead('shield'), leadBg: LEADBG, title: 'Privacy and data', sub: `Usage stats ${s.ob.analytics && !kid ? 'on' : 'off'} · App lock ${s.priv && s.priv.appLock ? 'on' : 'off'}`, go: 'PV-01' })}
        </div>
        <div class="section-label">Account</div>
        <div class="list">
          ${s.account ? ui.row({ lead: lead('user'), leadBg: LEADBG, title: 'Account', sub: `Signed in with ${s.account}`, ...wf('ST-11') }) + `<button class="lrow" data-go="PV-04" data-mode="modal"><span class="lead" style="background:var(--error-bg);color:var(--error)">${ic('trash')}</span><span class="tx"><b style="color:var(--error)">Delete account and data</b></span><span class="trail">${ic('chev', 'sm')}</span></button>`
            : kid ? ui.row({ lead: lead('user'), leadBg: LEADBG, title: 'No account needed', sub: 'Your glow stays on this iPhone and in your iCloud backup' })
            : ui.row({ lead: lead('user'), leadBg: LEADBG, title: 'Create an account', sub: 'Keep your glow if you change phones', sheet: 'keepGlow' })}
        </div>
        <div class="section-label">Help and about</div>
        <div class="list">
          ${ui.row({ lead: lead('help'), leadBg: LEADBG, title: 'Help and support', sub: 'Questions, contact, report a problem', go: 'HP-01' })}
          ${ui.row({ lead: lead('doc'), leadBg: LEADBG, title: 'Terms and privacy', sheet: 'legalDoc', data: { 'data-p': 'privacy' } })}
        </div>
        ${s.account ? `<div class="list"><button class="lrow" data-act="stLogoutAsk"><span class="lead" style="background:var(--error-bg);color:var(--error)">${ic('logout')}</span><span class="tx"><b style="color:var(--error)">Log out</b><small>Signed in with ${s.account}</small></span></button></div>` : ''}
        <div class="t-cap center" style="padding:8px 0 4px">Brainglow 1.0 · Days run midnight to midnight, India time.</div>
      </div></div>`;
    } });
  /* ---------- Log out (C33): the last row of Settings when signed in ---------- */
  BG.actions.stLogoutAsk = () => BG.dialog({ title: 'Log out of Brainglow?', text: 'Your glow, activities and settings stay saved to your account. Sign in again on any phone to pick up where you left off.',
    actions: [{ label: 'Log out', kind: 'danger', act: 'stLogout' }, { label: 'Cancel', kind: 'primary', closeSheet: true }] });
  BG.actions.stLogout = () => { const s = BG.state; BG.closeSheet(true); s.account = null; s.tourPending = false; BG.go('ON-02', 'fade'); BG.toast('Logged out'); };
  S({ id: 'ST-01-signedin', name: 'Settings, signed in', group: 'Settings', wf: 'ST-01', variantOf: 'ST-01', demo: { account: 'Apple' },
    spec: { purpose: 'When signed in, Settings ends with a clear way to log out. Logging out never deletes anything: the glow, activities and settings stay with the account.',
      layout: 'Settings as usual. The Account section shows "Signed in with Apple" and Delete account and data. At the very end, above the version line, a single red row "Log out" with "Signed in with Apple" under it (C33).',
      components: ['List row (danger)', 'Confirm dialog', 'Toast'],
      states: ['Signed in: the Log out row shows', 'Guest: no Log out row; the Account section offers "Create an account" instead', 'Child account (under 13): no account, so no Log out row'],
      interactions: ['Log out asks first: "Log out of Brainglow?" with Log out (red) and Cancel. Log out returns to Welcome with a toast "Logged out"; signing in again restores everything.'],
      a11y: 'The row reads "Log out, signed in with Apple". The dialog is an alertdialog with focus on Cancel.',
      responsive: 'The row grows with text size; it stays the last thing on the page.' },
    render: (s) => BG.screens['ST-01'].render(s) });


  /* ---------- ST-07 Your brain and motion ---------- */
  BG.actions.stMotion = (el) => flip(el, () => { const s = BG.state; s.reduceMotion = !s.reduceMotion; BG.applyPrefs(); BG.refresh(); BG.toast(s.reduceMotion ? 'Animations off. Everything still works.' : 'Animations on'); });
  BG.actions.stToggle = (el, d) => flip(el, () => {
    const s = BG.state, k = d.k; s[k] = !pref(s, k);
    if (k === 'followMotion' && s[k] && sysReduce()) { s.reduceMotion = true; BG.applyPrefs(); }
    if (k === 'haptics' && s[k]) BG.haptic('selection'); /* a sample tick when switched on */
    BG.refresh();
    if (k === 'sound' && s[k]) BG.toast('A soft chime plays when a bulb lights');
  });
  BG.actions.stTheme = (el, d) => { const s = BG.state; s.appearance = d.v; s.theme = d.v === 'system' ? (sysDark() ? 'dark' : 'light') : d.v; BG.applyPrefs(); BG.refresh(); };
  S({ id: 'ST-07', name: 'Your brain and motion', group: 'Settings', wf: 'ST-07',
    spec: { purpose: 'Let each person set how the brain moves, taps and sounds, and how the app looks, so it suits them (C2, U20, NFR-03).',
      layout: 'Daylight. Top bar with back. A 212 pt sky preview panel (follows the time of day) (24 pt radius) with the brain at 150 pt and its number underneath; then Motion and feedback (4 toggle rows), Appearance (segmented in a card), Lock screen (1 toggle row), Brain style (1 row) and a caption. 20 pt gutters, 16 pt between groups.',
      components: ['Top bar', 'Sky preview panel', 'Brainglow mind (sm)', 'Section label', 'List row with toggle', 'Segmented control (Light, Dark, System)', 'Tag', 'Toast'],
      states: ['Default: animations on, follow phone on, haptics on, sounds off', 'Animations off: preview still, lit bulbs stop breathing, number unchanged', "Phone Reduce Motion on with Follow on: Animations shows off and disabled with the reason", 'Dark appearance: daylight surfaces switch to the dusk palette, scenes unchanged', 'System: follows the phone, caption says which it is right now', 'Hide names on: Live Activity shows "Your activity"', 'Free: Brain style row offers Plus; trial or Plus: more styles open'],
      interactions: ['Toggle knobs spring across (260 ms, cubic-bezier(.34,1.4,.64,1)) before the screen updates.', 'The preview reacts live: it floats on a 6 s loop and lit bulbs breathe on a 3.2 s loop while Animations is on; turning it off stops both at once.', 'Appearance applies instantly to the whole phone frame (200 ms colour fade). Haptics gives one light tap when switched on.'],
      a11y: 'Toggles are switches with full labels; a disabled toggle explains why in its subtitle. Appearance is a radio group. The preview is decorative; its number and bulb count are text.',
      responsive: 'At accessibility sizes on small phones the preview panel hides and the toggles stay; segmented labels drop their icons.' },
    render: (s) => {
      const locked = pref(s, 'followMotion') && sysReduce();
      const anim = !s.reduceMotion && !locked;
      const appearance = s.appearance || s.theme;
      const t = BG.task(s.sel.task);
      const trial = s.plan !== 'free';
      return `${ui.topbar({ left: 'back', title: 'Your brain and motion' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        ${sky(`<span class="t-micro" style="position:absolute;top:14px;left:16px">Preview</span>${ui.mind(s.balance, 168, { float: anim })}<span class="t-cap">${s.balance} min · ${ui.bulbsLit(s.balance)} of 45 bulbs lit</span>`, 212)}
        <div class="list">${ui.row({ lead: A.mind({ minutes: 60, size: 34, still: true, style: s.brainStyle || 'classic' }), leadBg: '#1B2140', title: 'Brain styles', sub: `${(A.STYLES[s.brainStyle] || A.STYLES.classic).name} · ${Object.values(s.styleEarned || {}).filter(Boolean).length} of ${Object.keys(A.STYLES).length} earned`, go: 'BS-01' })}</div>
        <div class="section-label">Motion and feedback</div>
        <div class="list plain">
          ${ui.row({ title: 'Animations', sub: locked ? "Off because your phone's Reduce Motion is on" : 'The brain floats and lit bulbs glow softly', trail: ui.toggle(anim, { act: 'stMotion', label: 'Animations', data: locked ? { disabled: true, style: 'opacity:.4' } : {} }) })}
          ${ui.row({ title: "Follow your phone's motion setting", sub: 'Uses Reduce Motion from your phone', trail: ui.toggle(pref(s, 'followMotion'), { act: 'stToggle', label: "Follow your phone's motion setting", data: { 'data-k': 'followMotion' } }) })}
          ${ui.row({ title: 'Haptics', sub: 'Gentle taps when bulbs light and breaks start', trail: ui.toggle(pref(s, 'haptics'), { act: 'stToggle', label: 'Haptics', data: { 'data-k': 'haptics' } }) })}
          ${ui.row({ title: 'Sounds', sub: 'A soft chime when a bulb lights. Off unless you turn it on', trail: ui.toggle(pref(s, 'sound'), { act: 'stToggle', label: 'Sounds', data: { 'data-k': 'sound' } }) })}
        </div>
        <div class="section-label">Appearance</div>
        <div class="card stack g3">
          <div class="seg" role="radiogroup" aria-label="Appearance">${[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'phone']].map(([v, l, i]) => `<button role="radio" aria-checked="${v === appearance}" class="${v === appearance ? 'on' : ''}" data-act="stTheme" data-v="${v}" style="display:inline-flex;align-items:center;justify-content:center;gap:6px">${ic(i, 'sm')}${l}</button>`).join('')}</div>
          <div class="t-cap">${appearance === 'system' ? `Following your phone, which is ${s.theme === 'dark' ? 'dark' : 'light'} right now.` : 'Changes lists and settings. Scenes follow the time of day either way.'}</div>
        </div>
        <div class="section-label">Lock screen</div>
        <div class="list plain">${ui.row({ title: 'Hide activity names on the lock screen', sub: `Live Activity shows “${s.hideNames ? 'Your activity' : t.name}”`, trail: ui.toggle(s.hideNames, { set: `hideNames:${!s.hideNames}`, label: 'Hide activity names on the lock screen' }) })}</div>
        <div class="section-label">Brain style</div>
        <div class="list">${ui.row(Object.assign({ lead: brainTile(s.balance, 36), leadBg: 'transparent', title: 'Classic glass', sub: trial ? 'More styles unlocked in your trial' : 'More styles with Brainglow Plus', val: trial ? undefined : `<span class="tag" style="${PLUS_TAG}">Plus</span>` }, trial ? wf('IN-05') : { go: 'ST-15', mode: 'modal' }))}</div>
        <div class="t-cap" style="padding:0 4px">Styles change the look only, never what you earn, and never depend on streaks.</div>
      </div></div>`;
    } });

  /* ---------- ST-08 Pause or stop blocking ---------- */
  BG.actions.stStop = () => BG.dialog({ title: 'Stop all restrictions?', text: 'Shields come off. Your glow is kept.', actions: [{ label: 'Keep blocking', kind: 'primary', closeSheet: true }, { label: 'Stop restrictions', kind: 'danger', act: 'stStopConfirm' }] });
  BG.actions.stStopConfirm = () => { BG.state.blocking = 'off'; BG.closeSheet(); BG.refresh(); BG.toast('Blocking stopped. Your glow is kept.'); };
  BG.actions.stTurnOn = (el) => {
    if (el && el.tagName === 'BUTTON') { el.disabled = true; el.innerHTML = '<span class="spin"></span><span>Turning on…</span>'; }
    setTimeout(() => { BG.state.blocking = 'on'; BG.refresh(); BG.toast('Blocking is on'); }, BG.state.reduceMotion ? 300 : 900);
  };
  S({ id: 'ST-08', name: 'Pause or stop blocking', group: 'Settings', wf: 'ST-08',
    spec: { purpose: 'Free, immediate ways to pause blocking for a while or stop it entirely, and to turn it back on (BR-07, J6).',
      layout: 'Daylight. Top bar with back. Status card (20 pt padding) with chip, one line and the state\'s main action; Pause card; then, 20 pt further down and never beside Pause, the Stop card with a danger button. Stopped state swaps Pause for the glow-kept card and a what-still-works list.',
      components: ['Top bar', 'Status chip', 'Card', 'Section label', 'Primary button', 'Danger button', 'Confirm dialog', 'Bottom sheet (Pause blocking)', 'Brainglow mind (tile)', 'List row', 'Toast'],
      states: ['Blocking on: Pause blocking is the primary action', 'Paused: "Paused until 9:00 am tomorrow" with Turn back on now', 'Override on: End override', 'Stop confirm dialog: "Shields come off. Your glow is kept."', 'Stopped: "All your apps are open" with Turn blocking back on', 'Turning on…: button spinner until the device confirms; over 10 s → Check blocking chip and RC-01'],
      interactions: ['No task, counter or wait before pausing or stopping. Pause opens the same sheet as Home (380 ms spring).', 'Stop opens a centred dialog (300 ms pop); Keep blocking is the highlighted, safe choice.', 'Turn back on shows a spinner for about a second while blocking is re-applied and checked, then the chip springs to Blocking on and a toast confirms.'],
      a11y: 'Chip state is in words. Dialog is an alertdialog with focus on Keep blocking. The danger button is separated by space and a heading, never placed next to Pause.',
      responsive: 'Buttons stay full width; at accessibility sizes cards grow and the Stop card stays at the end of the scroll.' },
    render: (s) => {
      const st = s.blocking;
      const S8 = { on: ['pill-on', 'Blocking on', `${s.restricted.length} apps wait for your glow. Essential apps are always open.`],
        paused: ['pill-off', 'Paused', 'Blocking is paused until 9:00 am tomorrow and comes back on its own.'],
        off: ['pill-off', 'Blocking stopped', 'All your apps are open until you turn blocking back on.'],
        override: ['pill-warn', 'Override on', 'Override is on until 6:40 pm. Your glow is unchanged.'],
        check: ['pill-warn', 'Check blocking', "We couldn't confirm blocking is working."] }[st] || ['pill-on', 'Blocking on', ''];
      const main = st === 'off' ? ui.btn('Turn blocking back on', { act: 'stTurnOn' }) : st === 'paused' ? ui.btn('Turn back on now', { act: 'stTurnOn' }) : st === 'override' ? ui.btn('End override', { kind: 'secondary', act: 'endOverride' }) : '';
      const pause = st === 'on' ? `<div class="section-label">Pause</div>
        <div class="card stack g3"><div class="t-body">Take a break from blocking, like on holiday or a sick day.</div><div class="row g2 t-cap" style="align-items:flex-start">${ic('check', 'sm')}<span>Free. Doesn't use glow. Comes back on its own.</span></div>${ui.btn('Pause blocking', { sheet: 'pause', icon: 'pause' })}</div>` : '';
      const stopped = st === 'off' ? `${glowKept(`${s.balance} min of glow, kept`, 'Unused glow still fades after 24 hours.', s)}
        <div class="section-label">While blocking is stopped</div>
        <div class="list plain">${ui.row({ lead: ic('check'), title: 'Earning glow', sub: 'Works as normal' })}${ui.row({ lead: ic('check'), title: 'Essential apps', sub: 'Always open' })}${ui.row({ lead: ic('unlock'), title: 'Restricted apps', sub: 'Open until you turn blocking back on' })}</div>` : '';
      const stop = st !== 'off' ? `<div class="section-label" style="margin-top:20px">Stop</div>
        <div class="card stack g3"><div class="t-body">Opens all your apps until you turn blocking back on. Your glow is kept.</div>${ui.btn('Stop all restrictions', { kind: 'danger', act: 'stStop' })}</div>` : '';
      return `${ui.topbar({ left: 'back', title: 'Pause or stop blocking' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g4">
        <div class="card stack g3" style="padding:20px"><span class="pill ${S8[0]}" style="align-self:flex-start"><span class="dot"></span>${S8[1]}</span><div class="t-body">${S8[2]}</div>${main}</div>
        ${pause}${stopped}${stop}
      </div></div>`;
    } });

  /* ---------- ST-15 Brainglow Plus ---------- */
  const faceId = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v3.5h-1M9.5 16a4 4 0 0 0 5 0"/></svg>';
  const planCard = (s, v, title, price, per, sub, save) => { const on = (s.sel.plan || 'year') === v; return `<button class="plan ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-set="sel.plan:${v}"><span class="radio"></span><span class="grow stack"><b style="font-weight:600;font-size:16px">${title}</b><small class="t-cap">${sub}</small></span><span class="stack" style="align-items:flex-end"><b class="t-num" style="font-size:19px;font-weight:700">${price}</b><small class="t-cap">${per}</small></span>${save ? `<span class="tag save" style="background:var(--primary);color:var(--on-primary)">${save}</span>` : ''}</button>`; };
  BG.actions.plusRestore = () => { BG.toast('Checking with the App Store…'); setTimeout(() => BG.toast('No Plus purchase found for this account'), 1400); };
  BG.actions.plusManage = () => BG.toast('Opens App Store subscriptions');
  BG.actions.plusConfirm = (el) => {
    el.disabled = true; el.innerHTML = `${faceId}<span>Confirming…</span>`;
    const fast = BG.state.reduceMotion;
    if (!fast && el.animate) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 600, iterations: 1, easing: 'ease-in-out' });
    setTimeout(() => { el.innerHTML = `${ic('check')}<span>Done</span>`; BG.haptic('success'); }, fast ? 200 : 700);
    setTimeout(() => {
      const s = BG.state, cur = BG.current(), fromOb = !!(cur && cur.id === 'ON-16');
      s.plan = BG.plus.hasTrial(yearly(s)) ? 'trial' : 'plus'; BG.closeSheet(true);
      BG.go('ST-18', fromOb ? 'fade' : 'replace', fromOb ? { from: 'onboarding' } : undefined);
    }, fast ? 400 : 1150);
  };
  BG.sheet('plusStore', (s) => {
    const yr = yearly(s), tr = BG.plus.hasTrial(yr), P = BG.PLUS;
    const kv = (k, v) => `<span>${k}</span><b style="font-family:var(--sys);font-size:14px">${v}</b>`;
    return `<div class="stack g4" style="font-family:var(--sys)">
      <div class="row between"><span class="stack"><span class="t-micro">Simulated store sheet</span><b style="font-size:17px">App Store</b></span><button class="iconbtn filled" data-close-sheet aria-label="Cancel" style="width:32px;height:32px">${ic('close', 'sm')}</button></div>
      <div class="row g3">${brainTile(s.balance, 60)}<div class="stack"><b style="font-size:16px">Brainglow Plus</b><span class="t-cap">${yr ? 'Yearly' : 'Monthly'} subscription</span><span class="t-cap">Brainglow</span></div></div>
      <div class="kv">${tr ? kv('Free trial', `${BG.plus.days()}, from today`) + kv('Then', `${P.yearly} per year`) + kv('First charge', BG.plus.end()) : kv('Price', `${BG.plus.price(yr)} per ${BG.plus.per(yr)}`) + kv('First charge', `Today, ${BG.plus.today(false)}`) + kv('Renews', BG.plus.renew(yr))}${kv('Account', 'Your Apple Account')}</div>
      <div class="t-cap">${tr ? `Cancel at least 24 hours before ${BG.plus.end(false)} in Settings and you won't be charged.` : `Renews every ${BG.plus.per(yr)} until you cancel, at least 24 hours before the renewal date.`}</div>
      <button class="btn" data-act="plusConfirm" style="background:#0A84FF;color:#fff;font-family:var(--sys)">${faceId}<span>Confirm with Face ID</span></button>
    </div>`;
  });
  S({ id: 'ST-15', name: 'Brainglow Plus', group: 'Settings', wf: 'ST-15', light: true,
    spec: { purpose: `Offer optional advanced insights and customisation (FR-25). The free trial (${BG.plus.days()}) is on the yearly plan only; monthly is charged straight away. Plus never sells minutes or unlocks, never raises limits and never gets around blocking; the whole core loop stays free. Meets App Store rule 3.1.2: plan names, lengths and prices, what happens when the trial ends, auto-renewal terms, Restore purchases, and Terms of Use and Privacy Policy links on the screen.`,
      layout: `Full-screen modal. The Home sky for the time of day fills the top half with a glass close button, the brain (140 pt), a "Brainglow Plus" glass chip, headline and one line. A daylight body with 28 pt top corners rises over the sky and scrolls: What Plus adds (5 rows), Always free card, Choose a plan (two plan cards, 12 pt apart: Yearly pre-selected with a "Best value" tag and "Free for ${BG.plus.days()}, then ${BG.PLUS.yearly} a year"; Monthly "${BG.PLUS.monthly} a month"), Restore purchases, and the renewal terms with Terms of Use and Privacy Policy links. The trial line and the primary button are pinned at the bottom (34 pt above the home indicator).`,
      components: ['Glass icon button (close)', 'Scene (Home sky, time of day) with ambient light', 'Brainglow mind', 'Glass chip', 'List row', 'Card (flat)', 'Plan card (single choice)', 'Tag', 'Primary button', 'Text button', 'Bottom sheet (store, legal)', 'Banner', 'Toast'],
      states: [`Default: Yearly ${BG.PLUS.yearly} selected, "Free for ${BG.plus.days()}" (≈ ${BG.PLUS.yearlyPerMonth} a month); button "Start ${BG.PLUS.trialDays}-day free trial"`, `Monthly ${BG.PLUS.monthly} selected: no trial; button "Subscribe for ${BG.PLUS.monthly} a month"; terms say it is charged today`, 'Store purchase sheet (ST-16, simulated, Confirm with Face ID)', 'Turning on Plus…: confirmed → ST-18', 'Pending purchase or Ask to Buy: "Plus turns on when the store confirms"', "Purchase failed: \"The purchase didn't go through. You weren't charged.\"", 'Not eligible for the trial (used before): Yearly shows its price with no trial line', 'Already in a trial: banner and Manage in App Store'],
      interactions: ['Opens as a modal (380 ms ease-out); the daylight body scrolls up over the sky, which fades under a dark strip at the top.', 'Plan cards: the radio fills (200 ms) and the 2.5 pt ring moves; the trial line, button and terms update in place.', 'The button opens the App Store sheet (380 ms spring). Confirm pulses for 600 ms, shows a check, then cross-fades to ST-18. No timers, countdowns, fake discounts or "last chance" copy, ever.', 'Terms of Use and Privacy Policy open short summaries with a link to the full pages.'],
      a11y: 'Plans are a radio group; each reads price, period and whether it has a trial. The trial line sits directly above the button so it is read before it. Close is the first focus target; the dark strip keeps the status bar legible.',
      responsive: 'Benefit and plan rows grow with text; at accessibility sizes the brain hides and the trial line wraps above the button, which stays pinned. On small phones the sky shortens to 300 pt.' },
    render: (s) => {
      const yr = yearly(s), trial = s.plan !== 'free', tr = BG.plus.hasTrial(yr), P = BG.PLUS;
      const p = `${BG.plus.price(yr)} a ${BG.plus.per(yr)}`;
      return `<div class="scene">${A.scene('deep')}</div>
      <div style="position:absolute;inset:0 0 auto;height:440px;overflow:hidden;z-index:1;pointer-events:none">${A.ambient(10, 7)}</div>
      <div aria-hidden="true" style="position:absolute;inset:0 0 auto;height:104px;z-index:3;pointer-events:none;background:linear-gradient(#0E1C2A 50%,rgba(14,28,42,0))"></div>
      ${ui.topbar({ left: 'close', glass: true, clear: true })}
      <div class="scroll over" style="padding-top:92px;padding-bottom:0">
        <div class="on-scene stack g3 center" style="align-items:center;color:#fff">
          ${ui.mind(s.balance, 140)}
          <span class="pill pill-glass">Brainglow Plus</span>
          <div class="t-title">See more of your offline life</div>
          <div class="t-body" style="color:rgba(255,255,255,.84)">Optional extras for people who like the detail. The whole core loop stays free.</div>
        </div>
        <div class="stack g4" style="margin:28px calc(-1 * var(--gutter)) 0;padding:24px var(--gutter) 200px;background:var(--bg);border-radius:var(--r-2xl) var(--r-2xl) 0 0;box-shadow:var(--e3)">
          ${trial ? ui.banner('ok', s.plan === 'trial' ? `<b>Your Plus trial is on.</b> It ends on ${BG.plus.end()}.` : '<b>Plus is on.</b> Thank you.', 'check') : ''}
          <div class="section-label">What Plus adds</div>
          <div class="list">
            ${ui.row({ lead: lead('chart'), leadBg: LEADBG, title: 'Offline baseline', sub: 'Your offline time day by day, against your first week' })}
            ${ui.row({ lead: lead('clock'), leadBg: LEADBG, title: 'Monthly trends', sub: 'How your offline time grows month to month' })}
            ${ui.row({ lead: lead('export'), leadBg: LEADBG, title: 'Insight reports', sub: 'A monthly PDF of your offline progress. Your raw data export stays free' })}
            ${ui.row({ lead: lead('sparkle'), leadBg: LEADBG, title: 'Brain styles', sub: 'New looks, same bulbs and rules' })}
            ${ui.row({ lead: lead('moon'), leadBg: LEADBG, title: 'Timer scenes', sub: 'More calm scenes behind your activity timer' })}
          </div>
          <div class="card flat stack g3">
            <div class="row between"><b style="font-weight:600">Always free</b><span class="tag">The whole core loop</span></div>
            ${['Every activity, including your own', 'Lighting bulbs and unlocking apps', 'Override and pausing blocking', 'Day and week insights'].map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
            <div class="t-cap">Plus never sells minutes or unlocks, never raises your limits and never gets around blocking.</div>
          </div>
          <div class="section-label">Choose a plan</div>
          <div class="stack g3" role="radiogroup" aria-label="Choose a plan" style="padding-top:6px">
            ${planCard(s, 'year', 'Yearly', P.yearly, 'a year', BG.plus.hasTrial(true) ? `Free for ${BG.plus.days()}, then ${P.yearly} a year · ≈ ${P.yearlyPerMonth} a month` : `≈ ${P.yearlyPerMonth} a month, billed yearly`, 'Best value')}
            ${planCard(s, 'month', 'Monthly', P.monthly, 'a month', BG.plus.hasTrial(false) ? `Free for ${BG.plus.days()}, then ${P.monthly} a month` : `${P.monthly} a month, billed monthly`, '')}
          </div>
          <button class="btn btn-ghost" style="align-self:center" data-act="plusRestore">Restore purchases</button>
          <div class="t-cap center" style="font-size:12px;line-height:17px">${tr ? 'Payment is charged to your Apple Account when the free trial ends.' : 'Payment is charged to your Apple Account when you confirm.'} Plus renews automatically unless you cancel at least 24 hours before the end of the current period. Manage or cancel in Settings › Apple Account › Subscriptions. Prices include taxes. <button class="link" style="text-decoration:underline;font-weight:600" data-sheet="legalDoc" data-p="terms">Terms of Use</button> · <button class="link" style="text-decoration:underline;font-weight:600" data-sheet="legalDoc" data-p="privacy">Privacy Policy</button></div>
        </div>
      </div>
      <div class="cta" style="padding-top:28px;background:linear-gradient(transparent,var(--bg) 24px)">
        <div class="t-cap center" style="margin-bottom:4px">${trial ? (s.plan === 'trial' ? `You're on a free trial until ${BG.plus.end()}.` : "You're on Brainglow Plus.") : tr ? `Free for ${BG.plus.days()}, then ${p}. Cancel any time in the App Store. We'll remind you ${BG.plus.before() === 1 ? 'the day' : `${BG.plus.before()} days`} before it ends.` : `${p}, charged today. Cancel any time in the App Store.`}</div>
        ${trial ? ui.btn('Manage in App Store', { kind: 'secondary', act: 'plusManage' }) : ui.btn(tr ? `Start ${P.trialDays}-day free trial` : `Subscribe for ${p}`, { sheet: 'plusStore' })}
      </div>`;
    } });

  /* ---------- ST-18 Free trial started ---------- */
  S({ id: 'ST-18', name: 'Free trial started', group: 'Settings', wf: 'ST-18', scene: 'deep', ambient: 22, light: true, demo: { plan: 'trial' },
    spec: { purpose: "Confirm the trial started, show what's unlocked and exactly when it ends, and make the reminder promise.",
      layout: `Home sky for the time of day. Glass close top right. Brain (140 pt) with a soft ring burst, a glass "Plus trial · ${BG.plus.days()}" chip, headline, one honest line, then one glass card: what's unlocked, a hairline, the end date, the price after and the reminder. Light primary and a text button pinned at the bottom over a sky-coloured fade.`,
      components: ['Scene (Home sky, time of day) with ambient light', 'Glass icon button', 'Brainglow mind', 'Glass chip', 'Glass card', 'Check list', 'Light button', 'Text button'],
      states: [`Yearly trial: "Then ${BG.PLUS.yearly} a year unless you cancel"`, `Monthly (no trial): "Plus is on", charged ${BG.PLUS.monthly} today, renews monthly`, 'From onboarding (ON-16): the primary button reads "Go to Home"', 'Notifications off: Turn on reminder asks once; if still off we email the reminder instead', 'Reduced motion: no ring burst, brain still'],
      interactions: ['Three white rings expand from the brain (1.6 s each, 240 ms apart, ease-out) and fade; the bulbs do not change, because Plus never adds glow.', 'See your insights opens Insights with the Plus rows open. Choose a brain style pushes Your brain and motion. Close returns to where Plus was opened (Home after onboarding).'],
      a11y: 'Headline is the first focus after close. Dates and price are plain text, not inside an image. Rings are decorative and skipped with reduced motion.',
      responsive: 'Rows and dates stack at large text; the brain drops to 140 pt on small phones and the cards scroll under the pinned button.' },
    render: (s, p) => {
      const yr = yearly(s), isTrial = s.plan !== 'plus', ob = p && p.from === 'onboarding';
      const close = ob ? 'data-go="HM-01" data-mode="fade" aria-label="Close"' : 'data-back aria-label="Close"';
      const before = BG.plus.before();
      return `${ui.topbar({ clear: true, right: glassBtn(ic('close'), close) })}
      <div class="scroll over on-scene with-cta" style="padding-top:84px;padding-bottom:170px"><div class="stack g4">
        <div data-burst style="position:relative;display:grid;place-items:center">${ui.mind(s.balance, 140)}</div>
        <div class="stack g2 center" style="align-items:center">
          <span class="pill pill-glass"><span class="dot"></span>${isTrial ? `Plus trial · ${BG.plus.days()}` : `Plus · ${yr ? 'Yearly' : 'Monthly'}`}</span>
          <div class="t-title">${isTrial ? 'Your free trial has started' : 'Plus is on'}</div>
          <div class="t-body" style="color:rgba(255,255,255,.84)">Your glow is unchanged. Plus adds detail and new looks, never minutes.</div>
        </div>
        <div class="glasscard stack g3">
          <span class="t-micro">Unlocked</span>
          ${['Offline baseline', 'Monthly trends and reports', 'Brain styles and timer scenes'].map(t => `<div class="check-li">${ic('check', 'sm')}<span>${t}</span></div>`).join('')}
          <div style="height:1px;background:rgba(255,255,255,.22);margin:2px 0"></div>
          ${isTrial ? `<div class="row between t-body"><span>Trial ends</span><b>${BG.plus.end()}</b></div>
          <div class="row between t-body"><span>Then</span><b>${BG.PLUS.yearly} a year</b></div>
          <div class="row g3" style="align-items:flex-start">${ic('bell', 'sm')}<span class="t-cap">We'll remind you on ${BG.plus.remind(false)}, ${before === 1 ? 'the day' : `${before} days`} before it ends. Cancel any time in the App Store.</span></div>`
          : `<div class="row between t-body"><span>Charged today</span><b>${BG.plus.price(yr)}</b></div>
          <div class="row between t-body"><span>Renews</span><b>${BG.plus.renew(yr)}</b></div>
          <div class="row g3" style="align-items:flex-start">${ic('info', 'sm')}<span class="t-cap">Cancel any time in Settings › Apple Account › Subscriptions.</span></div>`}
        </div>
      </div></div>
      <div class="cta clear" style="background:linear-gradient(rgba(44,63,94,0),#2C3F5E 34%)">${ob ? ui.btn('Go to Home', { kind: 'light', go: 'HM-01', mode: 'fade' }) : ui.btn('See your insights', { kind: 'light', go: 'IN-01', mode: 'tab' })}<button class="btn btn-ghost" style="align-self:center;color:#fff" data-go="ST-07">Choose a brain style</button></div>`;
    },
    mount: (el) => {
      if (BG.state.reduceMotion) return;
      const host = el.querySelector('[data-burst]'); if (!host || !host.animate) return;
      for (let i = 0; i < 3; i++) {
        const r = document.createElement('i');
        r.style.cssText = 'position:absolute;left:50%;top:50%;width:140px;height:140px;margin:-70px 0 0 -70px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);pointer-events:none';
        host.appendChild(r);
        r.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(.9)', opacity: .9, offset: .2 }, { transform: 'scale(2.3)', opacity: 0 }], { duration: 1600, delay: 250 + i * 240, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }).onfinish = () => r.remove();
      }
    } });

  /* ---------- ST-19 Trial ends soon ---------- */
  BG.actions.trialKeep = () => { BG.closeSheet(); BG.toast('Plus stays on. Nothing changes.'); };
  BG.sheet('trialEnds', (s) => {
    /* the trial is on the yearly plan unless trialPlan says both */
    const yr = BG.PLUS.trialPlan === 'yearly' || yearly(s), before = BG.plus.before();
    return `<div class="stack g4">
      <div class="row g3"><span style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--primary-soft);color:var(--primary);flex:none">${ic('bell')}</span><div class="t-head">Your free trial ends ${before === 1 ? 'tomorrow' : `in ${before} days`}</div></div>
      <div class="t-body">On ${BG.plus.end()} the App Store charges ${BG.plus.price(yr)} for a ${BG.plus.per(yr)} of Plus.</div>
      <div class="kv"><span>Trial ends</span><b>${BG.plus.end()}</b><span>Charge</span><b>${BG.plus.price(yr)}</b><span>Plan</span><b>${yr ? 'Yearly' : 'Monthly'}</b><span>Charged by</span><b>App Store</b></div>
      <div class="t-cap">If you cancel, Plus may end straight away. Your free features don't change.</div>
      <div class="stack g2">${ui.btn('Keep Plus', { kind: 'secondary', act: 'trialKeep' })}${ui.btn('Manage in App Store', { kind: 'secondary', act: 'plusManage', icon: 'ext' })}</div>
    </div>`;
  });
  S({ id: 'ST-19', name: 'Trial ends soon', group: 'Settings', wf: 'ST-19', kind: 'sheet', under: 'ST-01', sheet: 'trialEnds', demo: { plan: 'trial' }, render: (s) => BG.sheets.trialEnds(s),
    spec: { purpose: `Keep the reminder promise: ${BG.plus.before() === 1 ? 'the day' : `${BG.plus.before()} days`} before the trial ends, say the exact charge and date and make cancelling easy.`,
      layout: 'Bottom sheet over Settings (which shows the trial banner): icon tile and headline, one sentence with date and charge, a key-value list, the cancellation note, two full-width buttons of equal weight, 8 pt apart.',
      components: ['Bottom sheet', 'Banner (Settings, Home, Insights)', 'Key-value list', 'Secondary button ×2', 'Toast'],
      states: [`Yearly trial: ${BG.PLUS.yearly} for a year`, BG.PLUS.trialPlan === 'yearly' ? 'Monthly has no trial, so this sheet never shows for it' : `Monthly: ${BG.PLUS.monthly} for a month`, 'Store page fails to open: steps to cancel in the App Store', 'Status can\'t refresh: cached dates with "Last checked 09:12"', 'Already cancelled: not shown'],
      interactions: [`Opens automatically once on ${BG.plus.remind(false)} at the first app open, never during an activity, an unlock or an override; the banner Details link opens it any time (380 ms spring).`, 'Both buttons carry equal visual weight; no countdown or loss copy. Keep Plus closes with a toast; Manage opens the store\'s subscription page.'],
      a11y: 'Sheet is a modal dialog; focus starts on the headline. Price and date are text in the sentence and the list, not only in the list.',
      responsive: 'Grows to full height at large text; buttons always stack. The banner wraps to two lines.' } });

  /* =====================================================================
     ACCOUNT
     ===================================================================== */
  const authState = () => (BG.state.auth = BG.state.auth || { email: '', err: '', sent: false });
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const EMAIL_HELP = "We'll send a 6-digit code. No password needed.";
  /* the standard four-colour Google "G" used on Sign in with Google buttons */
  const gGlyph = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" style="flex:none"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  /* Apple first on iPhone (App Store rule when other social sign-ins are offered); Google first on Android */
  const providerBtns = () => {
    const apple = `<button class="btn" style="background:#000;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)" data-act="auProvider" data-p="apple">${appleGlyph}<span>Continue with Apple</span></button>`;
    const google = `<button class="btn btn-secondary" data-act="auProvider" data-p="google">${gGlyph}<span>Continue with Google</span></button>`;
    return `<div class="stack g2">${BG.isAndroid && BG.isAndroid() ? google + apple : apple + google}`;
  };
  const appleGlyph = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>';
  BG.actions.auProvider = (el, d) => {
    const name = d.p === 'google' ? 'Google' : 'Apple';
    el.parentNode.querySelectorAll('button').forEach(b => { b.disabled = true; });
    el.innerHTML = `<span class="spin"></span><span>Waiting for ${name}…</span>`;
    setTimeout(() => {
      BG.state.account = name; BG.closeSheet(true);
      if (fromWelcomeNow()) { welcomeBack(); return; }
      const cur = BG.current();
      if (cur && cur.id === 'AU-02') { BG.back(); if (BG.current() === cur) BG.refresh(); } else BG.refresh();
      BG.toast('Signed in. Your glow is backed up.');
    }, BG.state.reduceMotion ? 300 : 1000);
  };
  BG.actions.auEmail = (el, v) => {
    const a = authState(); a.email = v;
    if (a.err && EMAIL_RE.test(v.trim())) { a.err = ''; const f = el.closest('.field'); if (f) { f.classList.remove('bad'); el.removeAttribute('aria-invalid'); const h = f.querySelector('.help'); if (h) { h.textContent = EMAIL_HELP; h.removeAttribute('role'); } } }
  };
  BG.actions.auEmailGo = (el) => {
    const a = authState(); const v = a.email.trim();
    if (!EMAIL_RE.test(v)) { a.err = v ? "That doesn't look like an email address. Check for a typo." : 'Enter your email address to continue.'; BG.refresh(); return; }
    el.disabled = true; el.innerHTML = '<span class="spin"></span><span>Sending code…</span>';
    setTimeout(() => { a.sent = true; a.err = ''; BG.refresh(); }, BG.state.reduceMotion ? 300 : 800);
  };
  BG.actions.auReset = () => { authState().sent = false; BG.refresh(); };
  /* logging in from Welcome: a returning person lands on Home with their glow */
  const fromWelcomeNow = () => { const c = BG.current(); return !!(c && c.id === 'AU-02' && c.params && c.params.from === 'welcome'); };
  const welcomeBack = () => { const s = BG.state; s.firstRun = false; BG.go('HM-01', 'fade'); BG.toast(`Welcome back${s.account ? ', signed in with ' + s.account : ''}`); };
  BG.actions.auCodeOk = () => { const s = BG.state; s.account = 'email'; if (fromWelcomeNow()) { welcomeBack(); return; } const cur = BG.current(); if (cur && cur.id === 'AU-02') BG.back(); BG.toast('Signed in. Your glow is backed up.'); };

  BG.sheet('keepGlow', (s) => `<div class="stack g4">
      <div class="row g3">${brainTile(s.balance, 64)}<div class="stack g1"><div class="t-head">Keep your glow safe</div><span class="t-cap">${s.balance} min lit · ${ui.bulbsLit(s.balance)} of 45 bulbs</span></div></div>
      <div class="t-body">Create a free account to keep your glow, activities and history if you change or lose your phone.</div>
      ${providerBtns()}
      <button class="btn btn-secondary" data-close-sheet data-go="AU-02" data-mode="modal"><span>Continue with email</span></button></div>
      <div class="t-cap center">Optional. Brainglow works fully without one. App choices stay on this phone.</div>
      <button class="btn btn-ghost" style="align-self:center" data-close-sheet>Not now</button>
    </div>`);
  S({ id: 'AU-01', name: 'Keep your glow safe', group: 'Account', wf: 'AU-01', kind: 'sheet', under: 'HM-01', sheet: 'keepGlow', render: (s) => BG.sheets.keepGlow(s),
    spec: { purpose: 'Offer a free account when it is useful, after the first credit, with the reason. Optional and easy to dismiss (FR-01, U11).',
      layout: 'Bottom sheet over Home: brain tile (64 pt) beside the headline and current glow, one sentence of reason, three 54 pt provider buttons 8 pt apart, the small print, Not now. 20 pt gutters, 36 pt bottom padding.',
      components: ['Bottom sheet', 'Brainglow mind (tile)', 'Provider buttons (Apple, Google, email)', 'Text button', 'Banner (offline)', 'Toast'],
      states: ['Default', 'Waiting for Apple or Google: spinner on the tapped button, others disabled', "Offline: banner \"You're offline. You can create an account when you're back online.\" Buttons disabled, Not now still works", 'Signed in: toast "Signed in. Your glow is backed up."'],
      interactions: ['Shown once after the first credit and at most once more, 7 days later; never during a timer, unlock or override. Sheet springs up (380 ms).', 'Swipe down, tap outside or Not now dismisses; dismissing changes nothing and is not counted against anyone. Email opens Sign in as a modal.'],
      a11y: 'Sheet is a modal dialog with focus on the first provider. Brain tile is decorative; the glow is stated in text. Buttons say exactly which provider they use.',
      responsive: 'Grows to full height at large text; the brain tile hides first and buttons stay visible without scrolling.' } });

  S({ id: 'AU-02', name: 'Sign in', group: 'Account', wf: 'AU-02',
    spec: { purpose: 'One screen to sign in or create an account with Apple, Google or email, so nobody has to choose between log in and sign up first.',
      layout: 'Daylight full-screen modal. Close top left. Brain tile (72 pt), context line, headline and one line; Apple and Google buttons; an "or" divider; email field (52 pt) with help text; primary Continue with email; privacy note. 20 pt gutters, 20 pt between blocks.',
      components: ['Top bar (close)', 'Brainglow mind (tile)', 'Provider buttons', 'Divider', 'Text field with help and error', 'Primary button', 'Code boxes', 'Text button'],
      states: ['Default', 'Email invalid: red ring, error text "That doesn\'t look like an email address. Check for a typo."', 'Email empty: "Enter your email address to continue."', 'Sending code…: spinner on the button', 'Code sent: six code boxes, "Use a different email"', 'Waiting for Apple…: spinner, others disabled; after 10 s Cancel', 'Offline: banner "Signing in needs a connection. Everything else still works."'],
      interactions: ['Field ring turns Spruce on focus (200 ms). The error clears as soon as the address becomes valid, without waiting for another tap.', 'Return on the keyboard submits. Sign-in closes the modal (260 ms) and a toast confirms.', 'Signing in never touches the data on this phone until the next step confirms.'],
      a11y: 'Field has a visible label; help and error are linked with aria-describedby and the error is announced (role alert, aria-invalid). Focus returns to the field after an error.',
      responsive: 'Buttons stack full width; at large text the brain tile hides first. The primary button rides above the keyboard.' },
    render: (s, p) => {
      const a = s.auth || { email: '', err: '', sent: false };
      const body = a.sent ? `<div class="card stack g3">
          <div class="row g3">${chipIcon('check')}<b class="t-head">Check your email</b></div>
          <div class="t-body">Enter the 6-digit code we sent to <b>${ui.esc(a.email.trim())}</b>.</div>
          <button class="otp" data-act="auCodeOk" aria-label="Enter the 6-digit code" style="display:flex">${'<i></i>'.repeat(6)}</button>
          <div class="t-cap">Prototype: tap the boxes to use the code.</div>
          <div class="t-cap">Codes expire after 10 minutes.</div><button class="txtbtn" style="align-self:flex-start;min-height:32px;padding:0" data-act="auReset">Use a different email</button>
        </div>` : `${providerBtns()}</div>
        <div class="row g3 t-cap" aria-hidden="true"><span class="grow" style="height:1px;background:var(--line)"></span>or<span class="grow" style="height:1px;background:var(--line)"></span></div>
        <div class="field ${a.err ? 'bad' : ''}">
          <label for="auEmailInput">Email</label>
          <div class="box"><input id="auEmailInput" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" value="${ui.esc(a.email)}" data-input="auEmail" aria-describedby="auEmailHelp" ${a.err ? 'aria-invalid="true"' : ''}></div>
          <div class="help" id="auEmailHelp" ${a.err ? 'role="alert"' : ''}>${a.err || EMAIL_HELP}</div>
        </div>
        ${ui.btn('Continue with email', { act: 'auEmailGo', id: 'auEmailGo' })}`;
      const fromWelcome = !!(p && p.from === 'welcome');
      return `${ui.topbar({ left: 'close' })}
      <div class="scroll" style="padding-top:104px"><div class="stack g5">
        ${brainTile(fromWelcome ? 50 : s.balance, 72)}
        <div class="stack g2"><span class="t-micro">${fromWelcome ? 'Welcome back' : 'Keep your glow safe'}</span><div class="t-title">${fromWelcome ? 'Log in to Brainglow' : 'Sign in or create an account'}</div><div class="t-cap">${fromWelcome ? 'Use the option you signed up with. Your glow, activities and streak come with you.' : "Use the same option either way. New here? We'll create your account."}</div></div>
        ${body}
        <div class="row g2 t-cap" style="justify-content:center">${ic('shield', 'sm')}<span>No ads. We never sell your data.</span></div>
      </div></div>`;
    },
    mount: (el) => {
      const inp = el.querySelector('#auEmailInput'); if (!inp) return;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const b = el.querySelector('#auEmailGo'); if (b) BG.actions.auEmailGo(b); } });
      const a = BG.state.auth; if (a && a.err) { inp.focus({ preventScroll: true }); const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (e) { /* email inputs may not support selection */ } }
    } });

  /* =====================================================================
     SYSTEM SURFACES
     ===================================================================== */
  BG.actions.syLivePause = () => { const s = BG.state; if (s.task) s.task.paused = !s.task.paused; else s.syPaused = !s.syPaused; BG.refresh(); };
  S({ id: 'SY-04', name: 'Live Activity: activity running', group: 'System surfaces', wf: 'SY-04', light: true, scene: 'night', demo: { task: { id: 'reading', planned: 20, elapsed: 750, paused: false } },
    spec: { purpose: 'Show a running activity outside the app, with time elapsed and glow earned so far, so people can put the phone down and still see progress.',
      layout: 'Lock screen over the scene for the time of day. Compact Dynamic Island (174 × 34 pt): glow dot leading, elapsed minutes trailing. Live Activity card 12 pt from the edges, 120 pt above the bottom, 26 pt radius, 16 pt padding: activity row with Pause, 40 pt elapsed time with glow earned, progress bar, next-minute line and bulb line.',
      components: ['Lock screen', 'Dynamic Island (compact)', 'Live Activity', 'Icon button (Pause / Resume)', 'Bulb line', 'Progress bar'],
      states: ['Running: "Reading · 12:30 · +6 min of glow so far · Next minute in 1:30"', 'Hide names on: "Your activity"', 'Paused: play icon, "Paused", time stops', 'Goal reached: "20 min reached. Open Brainglow to finish."', 'Daily earn limit reached: "Today\'s limit reached. Still counts as offline time."', '60 min: "60 min reached. Open Brainglow to finish."'],
      interactions: ['Starts within a second of Start. Elapsed is a system timer, so it stays exact; glow updates every 2 minutes and the next bulb segment fills smoothly.', 'Pause and Resume act in place without opening the app (iOS 17 and later). Tapping the card or island opens the timer. Finishing always happens in the app, because "I did this" needs a confirm.'],
      a11y: 'System reads "Reading, 12 minutes 30 seconds, 6 minutes of glow so far". Pause has a label that changes to Resume. Glow is shown as text as well as the bulb line.',
      responsive: 'System controlled: lock card plus compact, minimal and expanded island layouts. Android uses an ongoing notification with a chronometer and Pause and Open actions.' },
    render: (s) => {
      const T = s.task || { id: 'reading', planned: 20, elapsed: 750, paused: !!s.syPaused };
      const live = !!s.task;
      const t = BG.task(T.id), name = s.hideNames ? 'Your activity' : t.name;
      const earned = Math.floor(T.elapsed / 120), next = 120 - (T.elapsed % 120);
      const done = T.elapsed >= T.planned * 60;
      const bind = (k) => (live ? `data-bind="${k}"` : '');
      return `<div class="lockscreen"><div class="lsdate">Sunday 29 November</div><div class="lstime">9:41</div></div>
      <div aria-hidden="true" style="position:absolute;left:50%;top:11px;width:174px;height:34px;margin-left:-87px;border-radius:20px;background:#000;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:0 7px 0 11px;color:var(--amber-200);font-family:var(--sys);font-size:12px;font-weight:600"><span style="width:9px;height:9px;border-radius:50%;background:var(--amber);box-shadow:0 0 8px var(--amber-glow)"></span><span style="font-variant-numeric:tabular-nums" data-sy-min>${Math.floor(T.elapsed / 60)}m</span></div>
      <div class="liveact" data-go="AC-09" data-mode="modal" role="group" aria-label="${ui.esc(name)}, ${Math.floor(T.elapsed / 60)} minutes, ${earned} minutes of glow so far">
        <div class="row g3">
          ${brainTile(s.balance, 40)}
          <div class="grow stack"><b style="font-size:16px">${ui.esc(name)}</b><span style="opacity:.7;font-size:13px">Self-reported · ${T.planned} min goal</span></div>
          <button class="iconbtn" style="background:rgba(255,255,255,.16);color:#fff" data-act="syLivePause" aria-label="${T.paused ? 'Resume' : 'Pause'}">${ic(T.paused ? 'play' : 'pause')}</button>
        </div>
        <div class="row between" style="align-items:flex-end;gap:12px">
          <b style="font-size:40px;line-height:42px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-1px" ${bind('taskTime')}>${BG.fmt(T.elapsed)}</b>
          <span style="color:var(--amber-200);font-weight:600;font-size:15px;text-align:right">+<span ${bind('taskEarned')}>${earned}</span> min of glow so far</span>
        </div>
        <div class="lp"><i style="width:${Math.min(100, Math.round(100 * T.elapsed / (T.planned * 60)))}%"></i></div>
        <div class="row between" style="font-size:12px;opacity:.8"><span data-sy-next>${done ? `${T.planned} min reached. Open Brainglow to finish.` : T.paused ? 'Paused' : `Next minute in ${BG.fmt(next)}`}</span>${ui.bulbsLine(s.balance + earned)}</div>
      </div>`;
    },
    mount: (el) => {
      const t = setInterval(() => {
        const T = BG.state.task, n = el.querySelector('[data-sy-next]'), m = el.querySelector('[data-sy-min]');
        if (!document.body.contains(el) || !n) return clearInterval(t);
        if (!T) return;
        if (m) m.textContent = `${Math.floor(T.elapsed / 60)}m`;
        n.textContent = T.elapsed >= T.planned * 60 ? `${T.planned} min reached. Open Brainglow to finish.` : T.paused ? 'Paused' : `Next minute in ${BG.fmt(120 - (T.elapsed % 120))}`;
      }, 1000);
    } });

  /* =====================================================================
     RECOVERY
     ===================================================================== */
  BG.actions.rcContinue = () => { BG.state.blocking = 'off'; BG.go('HM-01', 'tab'); };
  S({ id: 'RC-01', name: 'Blocking is off', group: 'Recovery', wf: 'RC-01', demo: { blocking: 'off' },
    spec: { purpose: 'Say truthfully that blocking stopped because Screen Time access was turned off, that essential apps are fine, and how to turn it back on (J4, U1).',
      layout: 'Daylight. Close top right. Status chip, headline, plain cause, glow-kept card (72 pt brain tile), "What still works" list, help link; primary and secondary buttons pinned at the bottom.',
      components: ['Top bar (close)', 'Status chip', 'Card with Brainglow mind (tile)', 'Section label', 'List row', 'Primary button', 'Secondary button', 'Text button'],
      states: ['Default (iOS: Screen Time access off)', 'Android: accessibility service off, button reads Open accessibility settings', 'Checking access…: spinner after returning from Settings', 'Still off: "Still off. You can keep going without it."', 'Device managed: explained, with limited mode and a link to RC-07'],
      interactions: ['Shown on the next open after access is revoked and from the Home banner. Turn back on opens the permission explainer, then re-checks on return; success goes Home with the toast "Blocking is on".', 'Continue without blocking goes Home in limited mode. A running unlock keeps counting and nothing extra is charged.'],
      a11y: 'Status is in words. The cause is a paragraph directly under the heading. List rows say what works and what needs access, with icons as decoration only.',
      responsive: 'Single column; the brain tile hides before any text at large sizes; buttons stack and stay pinned.' },
    render: (s) => `${ui.topbar({ right: `<button class="iconbtn" data-go="HM-01" data-mode="tab" aria-label="Close">${ic('close')}</button>` })}
      <div class="scroll with-cta" style="padding-top:110px;padding-bottom:180px"><div class="stack g4">
        <span class="pill pill-off" style="align-self:flex-start"><span class="dot"></span>Blocking off</span>
        <div class="t-title">Blocking is off</div>
        <div class="t-body" style="color:var(--text-2)">${BG.P ? BG.P.Access() : 'Screen Time access'} was turned off, so your chosen apps are open. Essential apps like Phone, Messages and Maps are unaffected.</div>
        ${glowKept(`${s.balance} min, safe in your brain`, 'Your glow is kept. Unused glow still fades after 24 hours.', s)}
        <div class="section-label">What still works</div>
        <div class="list plain">
          ${ui.row({ lead: ic('check'), title: 'Earning glow', sub: 'Works as normal' })}
          ${ui.row({ lead: ic('check'), title: 'Essential apps', sub: 'Always open' })}
          ${ui.row({ lead: ic('check'), title: 'Override and insights', sub: 'Work as normal' })}
          ${ui.row({ lead: ic('lock'), title: 'Pausing apps', sub: `Needs ${BG.P ? BG.P.access() : 'Screen Time access'}` })}
        </div>
        <button class="txtbtn" style="align-self:center" data-act="designedInSpec">Help for your phone</button>
      </div></div>
      <div class="cta">${ui.btn('Turn back on', { go: 'ON-09' })}${ui.btn('Continue without blocking', { kind: 'secondary', act: 'rcContinue' })}</div>` });

  /* =====================================================================
     CONCEPT B: EMPTY MIND
     A colourful glass mind that greys out as screen time grows and fills with colour after offline time.
     ===================================================================== */
  const veil = (filter, bg, op, attr) => `<div ${attr || ''} aria-hidden="true" style="position:absolute;inset:0;z-index:1;pointer-events:none;backdrop-filter:${filter};-webkit-backdrop-filter:${filter};background:${bg};opacity:${op}"></div>`;
  function cbView(s, o) {
    const na = !s.usageAvailable;
    const max = Math.max(o.today, o.usual, 240);
    const meter = (label, min, op) => `<div class="stack g1"><div class="row between t-body"><span>${label}</span><b class="t-num">${hm(min)}</b></div><div class="meter" style="background:rgba(255,255,255,.14)"><i style="width:${Math.round(100 * min / max)}%;background:rgba(255,255,255,${op})"></i></div></div>`;
    const stats = na
      ? `<div class="glasscard stack g2"><div class="row between"><span class="t-micro">Screen time today</span><span class="pill pill-glass off" style="height:26px"><span class="dot"></span>Not available</span></div><div class="t-body">App use isn't measured right now, so your mind keeps its colour. Missing data never greys it out.</div></div>`
      : `<div class="glasscard stack g3"><div class="row between"><span class="t-micro">Screen time today</span><span class="t-micro">From Screen Time</span></div>${meter('Today', o.today, .95)}${meter('Your usual', o.usual, .5)}</div>`;
    const still = BG.state.reduceMotion;
    return `${o.veil || ''}
      <div class="row between" style="position:absolute;top:54px;left:16px;right:12px;z-index:5"><span class="pill pill-glass">Concept B · Empty mind</span>${glassBtn(ic('help'), 'data-sheet="cbHow" aria-label="How colour works"')}</div>
      <div class="scroll over on-scene ${o.tabs ? 'with-tabs' : 'with-cta'}" style="padding-top:104px${o.tabs ? '' : ';padding-bottom:130px'}"><div class="stack g4">
        <div data-cb-mind class="mindwrap ${still ? '' : 'float'}">${A.brain({ level: o.level, size: o.size || 268, still })}</div>
        <div class="stack g2 center" ${o.live ? 'aria-live="polite"' : ''}><div class="t-title">${o.title}</div><div class="t-body-l" style="color:rgba(255,255,255,.86)">${o.sub}</div></div>
        ${o.extra || ''}
        ${o.hideStats ? '' : stats}
        ${o.action || ''}
      </div></div>
      ${o.cta || ''}${o.tabs ? ui.tabbar(0, true) : ''}`;
  }
  BG.sheet('cbHow', () => `<div class="stack g4"><div class="stack g1"><span class="t-micro">Concept B</span><div class="t-head">How colour works</div></div>
      <div class="kv"><span>Colour comes from</span><b>time offline</b><span>Colour fades with</span><b>long app use</b><span>Full colour again</span><b>about 20 min offline</b><span>App use not measured</span><b>colour stays</b></div>
      <div class="t-cap">Earning and unlocking work exactly as before; only the companion changes. Your mind is never sad or broken, and colour always comes back.</div>
      ${ui.btn('Got it', { kind: 'secondary', closeSheet: true })}</div>`);
  BG.actions.cbLater = () => BG.toast('No problem. Your mind will be here.');

  const CB_RISK = "Risks: decay framing conflicts with the PRD's no-guilt rule and looks like Brainrot's shrinking brain. Mitigations: never a sad face, always recoverable, and driven only by observed usage, which may be Not available (then the mind simply keeps its colour).";
  const cbSpec = (o) => ({
    purpose: o.purpose,
    layout: o.layout || 'Full-bleed scene with a "Concept B" glass chip and a help button 54 pt from the top. Glass mind (268 pt) floats in the upper third; headline (26 pt) and one line (17 pt) centred at 20 pt gutters; a glass card comparing today with the usual (two 8 pt meters); one light primary button; floating tab bar with Home active.',
    components: o.components || ['Scene', 'Desaturating veil', 'Glass mind (ART.brain)', 'Glass chip', 'Glass card', 'Meter', 'Light button', 'Text button', 'Bottom sheet (How colour works)', 'Tab bar (on scene)'],
    states: [o.state, 'Screen Time not available: the stats card shows "Not available" and the mind keeps its last colour; missing data never greys it out', 'Reduced motion: mind still, sparks fixed in place, same colour level', CB_RISK],
    interactions: o.interactions,
    a11y: o.a11y || 'Mind is labelled with its colour level in words ("Mind at 100 percent colour"); the headline and screen time are text, so nothing depends on seeing colour. Copy never blames: no "you wasted", no red.',
    responsive: 'Mind drops to 220 pt on 375 × 667 phones; at accessibility sizes it shrinks first and the stats card stacks its labels over the meters.',
  });

  S({ id: 'CB-01', name: 'Bright mind', group: 'Concept B: Empty mind', wf: 'new', scene: 'deep', ambient: 14, fade: true, light: true,
    spec: cbSpec({ purpose: 'Concept B, the founder\'s "empty mind" idea: show a mind full of colour on a day with little screen time, and make the link between offline time and colour obvious.',
      state: 'Full colour (level 1): 1 h 10 m today against a usual 3 h',
      interactions: ['Coloured sparks drift slowly inside the glass (4–8 s loops) and the whole mind floats on a 6 s loop.', 'Start an activity opens the catalogue; the help button opens How colour works (380 ms spring).'] }),
    render: (s) => cbView(s, { level: 1, today: 70, usual: 180, tabs: true, title: 'Your mind is full of colour today', sub: '1 h 10 m on screens so far, well under your usual 3 h.',
      action: `${ui.btn('Start an activity', { kind: 'light', go: 'AC-01', mode: 'tab', icon: 'sparkle' })}` }) });

  S({ id: 'CB-02', name: 'Fading', group: 'Concept B: Empty mind', wf: 'new', scene: 'deep', ambient: 8, fade: true, light: true,
    spec: cbSpec({ purpose: 'Concept B: as screen time nears the usual, the mind loses some colour and offers one gentle, specific way to bring it back.',
      state: 'Half colour (level .5): 2 h 20 m today, close to the usual 3 h; one suggestion from the person\'s top goal',
      layout: 'Same frame as the bright mind, with the mind at 236 pt so the suggestion stays above the tab bar: headline and one line, a glass suggestion card (category badge, activity and length, light Start button inside), then the screen-time card and Maybe later.',
      components: ['Scene', 'Desaturating veil (50%)', 'Glass mind (ART.brain)', 'Glass card (suggestion)', 'Category badge', 'Glass card (stats)', 'Light button', 'Text button', 'Tab bar (on scene)'],
      interactions: ['The veil desaturates the sky by half; sparks thin out but keep drifting.', 'The suggestion comes from the first goal (here Reading, 20 min). Start opens its detail; Maybe later shows a calm toast and nothing else.'] }),
    render: (s) => {
      const t = BG.TASKS.find(x => x.cat === BG.orderedCats(s)[0].id) || BG.TASKS[0];
      return cbView(s, { level: .5, today: 140, usual: 180, tabs: true, veil: veil('grayscale(.5)', 'rgba(120,128,134,.10)', 1),
        title: 'Your mind is losing some colour', sub: '2 h 20 m on screens today. A little time offline brings it back.',
        size: 236,
        extra: `<div class="glasscard stack g3"><div class="row g3">${A.cat(t.cat, 44)}<div class="grow stack"><b style="font-size:16px">${t.name} · ${t.dur} min</b><span class="t-cap">Brings back a splash of colour</span></div></div>${ui.btn(`Start ${t.name.toLowerCase()}`, { kind: 'light', go: 'AC-03', act: 'pickTask', data: { 'data-id': t.id } })}</div>`,
        action: '<button class="txtbtn" style="align-self:center" data-act="cbLater">Maybe later</button>' });
    } });

  S({ id: 'CB-03', name: 'Empty and grey', group: 'Concept B: Empty mind', wf: 'new', scene: 'night', ambient: 4, fade: true, light: true,
    spec: cbSpec({ purpose: 'Concept B: after a long scroll the mind is nearly empty and grey. Say so calmly, without shame, and offer one clear way back.',
      state: 'Nearly empty (level .08): 4 h 20 m today against a usual 3 h; scene fully desaturated under a soft fog',
      components: ['Scene (hills, time of day)', 'Desaturating veil with fog gradient', 'Glass mind (ART.brain)', 'Glass card (stats)', 'Light button', 'Reassurance line', 'Tab bar (on scene)'],
      interactions: ['The scene is fully greyed by the veil, with a light fog gradient that thickens towards the bottom; the few sparks left still drift, so the mind never looks dead.', 'Bring colour back opens the catalogue. No vibration, sound or badge accompanies this state.'] }),
    render: (s) => cbView(s, { level: .08, today: 260, usual: 180, tabs: true,
      veil: veil('grayscale(1) brightness(.92)', 'linear-gradient(180deg,rgba(150,158,162,.16),rgba(120,128,132,.32) 65%,rgba(90,96,100,.46))', 1),
      title: 'Your mind feels empty after a long scroll', sub: '20 minutes offline brings colour back.',
      action: `${ui.btn('Bring colour back', { kind: 'light', go: 'AC-01', mode: 'tab', icon: 'sparkle' })}<div class="t-cap center">Nothing is lost. Colour always comes back, and this is never a score.</div>` }) });

  S({ id: 'CB-04', name: 'Colour coming back', group: 'Concept B: Empty mind', wf: 'new', scene: 'deep', ambient: 18, light: true,
    spec: cbSpec({ purpose: 'Concept B: after an offline activity, show colour flowing back into the mind so the reward is felt, not counted.',
      layout: 'Full-bleed deep scene with a veil that lifts. Glass mind (268 pt) fills from 10% to 70% colour; "+30 min offline, colour returning" headline, a glass card naming the activity, the stats card, and a light Done button pinned at the bottom (no tab bar).',
      state: 'Filling: level animates from .1 to .7 while the grey veil lifts from 90% to 20%; reduced motion and the gallery show the end state',
      components: ['Scene', 'Lifting veil', 'Glass mind (ART.brain, animated level)', 'Glass card', 'Category badge', 'Light button'],
      interactions: ['On open, after 400 ms, the level eases from .1 to .7 over 2.4 s (cubic ease-out) and sparks appear one by one in six colours; at the same time the veil fades from 90% to 20% opacity (2.4 s, cubic-bezier(.2,.8,.2,1)).', 'The headline is a polite live region so "colour returning" is announced once. Done returns to the bright mind with a 200 ms fade.'],
      a11y: 'The animation has a text equivalent in the headline and activity card; reduced motion shows the final colour immediately. Mind label updates to its final level in words.' }),
    render: (s) => {
      const end = BG.state.reduceMotion;
      return cbView(s, { level: end ? .7 : .1, today: 260, usual: 180, live: true, hideStats: false,
        veil: veil('grayscale(1)', 'rgba(110,118,124,.12)', end ? .2 : .9, 'data-cb-veil'),
        title: '+30 min offline, colour returning', sub: 'Your mind is brighter than an hour ago. Keep going whenever you like.',
        extra: `<div class="glasscard row g3">${A.cat('focus', 44)}<div class="grow stack"><b style="font-size:16px">Reading · 30 min</b><span class="t-cap">Self-reported · just now</span></div>${ic('check')}</div>`,
        cta: `<div class="cta clear">${ui.btn('Done', { kind: 'light', go: 'CB-01', mode: 'fade' })}</div>` });
    },
    mount: (el) => {
      if (BG.state.reduceMotion) return;
      const box = el.querySelector('[data-cb-mind]'), v = el.querySelector('[data-cb-veil]');
      if (!box) return;
      const from = .1, to = .7, dur = 2400;
      setTimeout(() => {
        if (!document.body.contains(box)) return;
        if (v) { v.style.transition = 'opacity 2400ms cubic-bezier(.2,.8,.2,1)'; v.style.opacity = '.2'; }
        const t0 = performance.now(); let last = -1;
        const step = (t) => {
          if (!document.body.contains(box)) return;
          const p = Math.min(1, (t - t0) / dur), lv = p >= 1 ? to : from + (to - from) * (1 - Math.pow(1 - p, 3));
          const q = Math.round(lv * 54);
          if (q !== last || p >= 1) { last = q; box.innerHTML = A.brain({ level: lv, size: 268 }); }
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 400);
    } });

  /* =====================================================================
     CONCEPT C: GREYING BRAIN
     A whole pink brain in 6 parts. Every 10 min in the chosen apps greys one part; every 20 min offline brings one back.
     Starts each day all pink. Two primary screens only.
     ===================================================================== */
  const ccGrey = (c) => Math.max(0, Math.min(6, c.app / 10 - c.off / 20));
  const ccPink = (g) => 6 - Math.ceil(g - 0.001);
  const partsLine = (g) => `<span class="parts-line" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i style="--g:${Math.max(0, Math.min(1, g - i)).toFixed(2)}"></i>`).join('')}</span>`;
  const ccTitle = (g) => g <= 0 ? 'Your brain is all pink' : g <= 2 ? 'Your brain is mostly pink' : g <= 4 ? 'Your brain is greying in places' : 'Your brain is mostly grey today';
  function ccView(s, o) {
    const c = o.c || s.cc, g = o.grey != null ? o.grey : ccGrey(c), still = s.reduceMotion;
    const meter = (label, val, max, color) => `<div class="stack g1"><div class="row between t-body"><span>${label}</span><b class="t-num">${val} min</b></div><div class="meter" style="background:rgba(255,255,255,.14)"><i style="width:${Math.min(100, Math.round(100 * val / max))}%;background:${color}"></i></div></div>`;
    return `
      <div class="row between" style="position:absolute;top:54px;left:16px;right:12px;z-index:5"><span class="pill pill-glass">Concept C · Greying brain</span>${glassBtn(ic('help'), 'data-sheet="ccHow" aria-label="How greying works"')}</div>
      <div class="scroll over on-scene ${o.tabs ? 'with-tabs' : 'with-cta'}" style="padding-top:100px${o.tabs ? '' : ';padding-bottom:130px'}"><div class="stack g4">
        <div data-cc-mind class="mindwrap ${still ? '' : 'float'}">${A.pinkBrain({ grey: g, size: o.size || 280, still })}</div>
        <div class="row g2" style="justify-content:center" data-cc-parts>${partsLine(g)}<span class="t-cap">${ccPink(g)} of 6 parts pink</span></div>
        <div class="stack g2 center" ${o.live ? 'aria-live="polite"' : ''}><div class="t-title">${o.title || ccTitle(g)}</div><div class="t-body-l" style="color:rgba(255,255,255,.86)">${o.sub}</div></div>
        ${o.extra || ''}
        ${o.action || ''}
        <div class="glasscard stack g3"><div class="row between"><span class="t-micro">Today</span><span class="t-micro">All pink again at midnight</span></div>
          ${meter('In your chosen apps', o.after ? o.after.app : c.app, 60, 'rgba(206,210,214,.95)')}
          ${meter('Offline', o.after ? o.after.off : c.off, 120, 'linear-gradient(90deg,#FFC4D8,#F5A2BF)')}
          <span class="t-cap">10 min in apps greys a part. 20 min offline brings one back.</span></div>
      </div></div>
      ${o.cta || ''}${o.tabs ? ui.tabbar(0, true) : ''}`;
  }
  BG.sheet('ccHow', () => `<div class="stack g4"><div class="stack g1"><span class="t-micro">Concept C</span><div class="t-head">How greying works</div></div>
      <div class="kv"><span>Each day starts</span><b>all pink</b><span>10 min in your apps</span><b>greys a part</b><span>20 min offline</span><b>brings a part back</b><span>Order</span><b>lower parts first</b><span>At midnight</span><b>all pink again</b><span>Counts</span><b>time in the apps you chose</b></div>
      <div class="t-cap">Earning and unlocking work as before; only the companion changes. Grey is never broken or sad, and pink always comes back. It works without Screen Time data, because Brainglow knows how long each unlock lasted.</div>
      ${ui.btn('Got it', { kind: 'secondary', closeSheet: true })}</div>`);
  BG.actions.ccCommit = () => { const c = BG.state.cc; c.off = Math.min(240, c.off + 20); };

  const CC_RISK = "Risks: greying with screen time is a decay framing, which the PRD's no-guilt rule avoids, and it is close to Brainrot's brain that worsens with scrolling. Mitigations: it greys, never shrinks, frowns or rots; every part comes back with offline time; it resets to pink at midnight; it counts only time in the apps the person chose, so it needs no Screen Time data.";
  const ccSpec = (o) => ({
    purpose: o.purpose,
    layout: o.layout,
    components: o.components,
    states: [].concat(o.states, ['Reduced motion: brain still, parts change colour without the cross-fade, same counts in words', CC_RISK]),
    interactions: o.interactions,
    a11y: 'The brain is labelled in words ("Brain with 4 of 6 parts fully pink, 2 parts greyed"), the parts line has a text caption, and both minute counts are text, so nothing depends on seeing colour. Grey uses a neutral, never red; copy never blames.',
    responsive: 'Brain drops to 220 pt on 375 × 667 phones; at accessibility sizes it shrinks first and the Today card stacks labels over meters.',
  });

  S({ id: 'CC-01', name: 'Pink brain, greying', group: 'Concept C: Greying brain', wf: 'new', tab: 0, scene: 'deep', ambient: 12, fade: true, light: true,
    demo: { cc: { app: 50, off: 60 } },
    spec: ccSpec({ purpose: 'Concept C, Home: a whole pink brain that greys part by part as time in the chosen apps grows, with one clear way to bring parts back.',
      layout: 'Home sky for the time of day with a fade at the bottom. "Concept C" glass chip and a help button 54 pt from the top. Pink brain (280 pt) floats in the upper third, split into 6 parts by soft white seams. Under it a 6-segment parts line with "4 of 6 parts pink", a 26 pt headline and one 17 pt line, two actions side by side (Bring a part back, light; Use time, glass) above the fold, then a glass Today card with two meters (apps of 60 min, offline of 120 min). Floating tab bar, Home active.',
      components: ['Scene with fade', 'Pink brain (ART.pinkBrain, 6 parts)', 'Parts line', 'Glass chip', 'Glass icon button (help)', 'Light button', 'Glass button', 'Glass card', 'Meter', 'Bottom sheet (How greying works)', 'Tab bar (on scene)'],
      states: ['Default: 50 min in apps, 60 min offline, so 2 parts grey and 4 pink', 'All pink (no app time yet): "Your brain is all pink"', 'Part-way: the part that is changing is partly grey (for example 25 min in apps greys 2½ parts)', 'Mostly grey (5–6 parts): "Your brain is mostly grey today", same calm tone'],
      interactions: ['Parts grey in a fixed order (lower left, lower right, middle left, middle right, upper left, upper right); each part cross-fades over 800 ms as the minute ticks, never with a sound or vibration.', 'Bring a part back opens the activity catalogue; Use time opens the unlock flow as usual. The help button opens How greying works.'] }),
    render: (s) => { const g = ccGrey(s.cc); return ccView(s, { tabs: true, sub: g <= 0 ? 'No time in your chosen apps yet today.' : `${s.cc.app} min in your apps today greyed ${g % 1 ? g.toFixed(1) : g} ${g === 1 ? 'part' : 'parts'}. 20 min offline brings one back.`,
      action: `<div class="btn-row">${ui.btn('Bring a part back', { kind: 'light', go: 'AC-01', mode: 'tab', icon: 'sparkle' })}${ui.btn('Use time', { kind: 'glass', go: 'UN-01', icon: 'unlock' })}</div>` }); } });

  S({ id: 'CC-02', name: 'A part turns pink again', group: 'Concept C: Greying brain', wf: 'new', scene: 'deep', ambient: 18, light: true,
    demo: { cc: { app: 50, off: 60 } },
    spec: ccSpec({ purpose: 'Concept C: after an offline activity, show one grey part turning pink again so the recovery is felt, then return to Home.',
      layout: 'Home sky for the time of day, no tab bar. Same chip and help button. Pink brain (280 pt) with one part cross-fading from grey to pink, the parts line, "+1 part pink again" headline and one line, a glass card naming the activity (category badge, name and length, check), the Today card with updated minutes, and a light Done button pinned 34 pt above the home indicator.',
      components: ['Scene', 'Pink brain (animated part)', 'Parts line', 'Glass chip', 'Glass card (activity)', 'Category badge', 'Glass card (Today)', 'Meter', 'Light button'],
      states: ['Animating: grey goes from 2 to 1 part over 1.6 s', 'End state (gallery, reduced motion): 5 of 6 parts pink'],
      interactions: ['After 400 ms the most recently greyed part (here lower right) cross-fades from grey to pink over 1.6 s (cubic ease-out) and the parts line and caption update with it; a soft pink halo swells once.', 'The headline is a polite live region, announced once. Done saves the 20 offline minutes and returns to the concept Home with a 200 ms fade.'] }),
    render: (s) => {
      const from = ccGrey(s.cc), after = { app: s.cc.app, off: s.cc.off + 20 }, to = ccGrey(after), end = s.reduceMotion;
      return ccView(s, { grey: end ? to : from, after, live: true,
        title: '+1 part pink again', sub: `20 min of walking brought a part back. You also earned 10 min of glow.`,
        extra: `<div class="glasscard row g3">${A.cat('move', 44)}<div class="grow stack"><b style="font-size:16px">Walk · 20 min</b><span class="t-cap">Self-reported · just now</span></div>${ic('check')}</div>`,
        cta: `<div class="cta clear">${ui.btn('Done', { kind: 'light', go: 'CC-01', mode: 'fade', act: 'ccCommit' })}</div>` });
    },
    mount: (el, s) => {
      if (s.reduceMotion) return;
      const box = el.querySelector('[data-cc-mind]'), line = el.querySelector('[data-cc-parts]');
      const from = ccGrey(s.cc), to = ccGrey({ app: s.cc.app, off: s.cc.off + 20 }), dur = 1600;
      setTimeout(() => {
        if (!document.body.contains(box)) return;
        const t0 = performance.now();
        const step = (t) => {
          if (!document.body.contains(box)) return;
          const p = Math.min(1, (t - t0) / dur), g = from + (to - from) * (1 - Math.pow(1 - p, 3));
          box.innerHTML = A.pinkBrain({ grey: p >= 1 ? to : g, size: 280 });
          if (line) line.innerHTML = `${partsLine(p >= 1 ? to : g)}<span class="t-cap">${ccPink(p >= 1 ? to : g)} of 6 parts pink</span>`;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 400);
    } });
})();
