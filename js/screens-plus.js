/* Brainglow Plus extras (C45, 7 Dec 2026): the five things Plus adds, each a real screen.
     PL-01 Offline baseline · PL-02 Monthly trends · PL-03 Insight reports · PL-04 Timer scenes · PL-05 Widget styles
   Reached from the "What Plus adds" rows on Brainglow Plus (ST-15), the Plus part of Insights (IN-01) and, with Plus,
   the Brainglow Plus section of Settings (ST-01). Without Plus each one is a preview with example numbers and one button
   back to the plans.
   The rules (docs/launch/02_Pricing_and_Payments.md §3.4):
   - Plus is offline time, glow and looks only. Nothing here reads Screen Time: App Store rule 4.10 forbids selling it, and
     its numbers never leave Apple's report extension anyway.
   - Blocking, unlocks, wind-down, Override, streaks, basic buddies and the data export stay free.
   - Brain styles are earned, never sold. Nothing on these screens is shared with buddies.
   - If Plus ends, the timer goes back to Deep space and widgets to Glass. Nothing else changes. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, c) => A.icon(n, c);
  const isPlus = (s) => s.plan === 'trial' || s.plan === 'plus';
  const hm = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? (m ? `${h} h ${m} m` : `${h} h`) : `${m} m`; };
  const bigHM = (min) => { const h = Math.floor(min / 60), m = min % 60, u = (x) => `<small>${x}</small>`; return h ? `${h}${u('h')}${m ? `${m}${u('m')}` : ''}` : `${m}${u('m')}`; };
  const lead = (name) => `<span style="display:grid;place-items:center;color:var(--primary)">${ic(name)}</span>`;
  const LEADBG = 'var(--primary-soft)';
  let uid = 0; const U = () => 'pl' + (++uid);
  const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* opening an extra: from the plans (ST-15) the screen is a preview and its button goes back to the plans */
  BG.actions.plusOpen = (el, d) => BG.go(d.id, 'push', { from: d.from || '' });
  const fromOffer = (p) => !!(p && (p.from === 'plus' || p.from === 'onboarding'));
  const tryBtn = (p) => ui.btn(BG.plus.hasTrial() ? `Try Plus free for ${BG.plus.days()}` : 'See Brainglow Plus', fromOffer(p) ? { back: true } : { go: 'ST-15', mode: 'modal' });
  const example = (s) => (isPlus(s) ? '' : '<div class="t-cap pl-example">Example numbers. With Plus, this shows your own.</div>');
  const FREE_STATE = 'Free: the same screen with example numbers, a line saying so, and one button, "Try Plus free for 7 days", that goes back to the plans (or opens them)';
  const ENDED_STATE = 'Plus ended: the Plus rows lock again and this screen becomes the preview. Nothing is deleted';

  /* =====================================================================
     PL-01 OFFLINE BASELINE: offline time day by day, against your first week
     ===================================================================== */
  const BASE = 12; /* offline minutes a day in the first 7 recorded days (1–7 Sep) */
  /* 31 Oct to 28 Nov; null = no record that day (shown as a gap, never zero). The last week matches Insights. Today is added live. */
  const DAYS = [['31 Oct', 14], ['1 Nov', 22], ['2 Nov', 18], ['3 Nov', 25], ['4 Nov', 10], ['5 Nov', 28], ['6 Nov', 20], ['7 Nov', 32], ['8 Nov', 24], ['9 Nov', null],
    ['10 Nov', 26], ['11 Nov', 30], ['12 Nov', 18], ['13 Nov', 35], ['14 Nov', 28], ['15 Nov', 40], ['16 Nov', 22], ['17 Nov', 31], ['18 Nov', 36], ['19 Nov', 25],
    ['20 Nov', 42], ['21 Nov', 75], ['22 Nov', 38], ['23 Nov', 35], ['24 Nov', 45], ['25 Nov', 20], ['26 Nov', null], ['27 Nov', 30], ['28 Nov', 30]];
  const WKD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days30 = (s) => DAYS.concat([['29 Nov', s.todayEarned * 2]]);
  const weekday = (i, n) => WKD[((i - (n - 1)) % 7 + 7) % 7]; /* the last day is a Sunday */

  function lineChart(d) {
    const L = 8, R = 318, T = 16, B = 138, max = Math.max(80, ...d.map(x => x[1] || 0));
    const X = (i) => L + (R - L) * i / (d.length - 1), Y = (v) => B - (B - T) * v / max, f = (v) => v.toFixed(1);
    let line = '', area = '', seg = [], gaps = '';
    const flush = () => {
      if (!seg.length) return;
      line += seg.map((p, k) => `${k ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
      area += `M${f(seg[0][0])} ${B}${seg.map(p => `L${f(p[0])} ${f(p[1])}`).join('')}L${f(seg[seg.length - 1][0])} ${B}Z`;
      seg = [];
    };
    d.forEach((x, i) => { if (x[1] === null) { flush(); gaps += `<path d="M${f(X(i))} ${T}V${B}" class="pl-gap"/>`; } else seg.push([X(i), Y(x[1])]); });
    flush();
    const u = U(), last = d.length - 1, grid = [30, 60].filter(v => v < max).map(v => `<path d="M${L} ${f(Y(v))}H${R}" class="pl-grid"/><text x="${L}" y="${f(Y(v) - 5)}" class="pl-ax">${v} m</text>`).join('');
    return `<svg viewBox="0 0 326 166" width="100%" class="pl-line" role="img" aria-label="Offline minutes each day for the last 30 days, with your first week at ${BASE} minutes a day as a dashed line">
      <defs><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8FB2" stop-opacity=".42"/><stop offset="1" stop-color="#FF8FB2" stop-opacity="0"/></linearGradient>
        <filter id="${u}g" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      ${grid}${gaps}
      <path d="${area}" fill="url(#${u}a)" class="pl-area"/>
      <path d="${line}" class="pl-draw pl-glow" filter="url(#${u}g)" pathLength="1"/>
      <path d="${line}" class="pl-draw pl-stroke" pathLength="1"/>
      <path d="M${L} ${f(Y(BASE))}H${R}" class="pl-base"/>
      <circle cx="${f(X(last))}" cy="${f(Y(d[last][1]))}" r="9" class="pl-dot-halo"/><circle cx="${f(X(last))}" cy="${f(Y(d[last][1]))}" r="4.5" class="pl-dot"/>
      <text x="${L}" y="160" class="pl-ax">${d[0][0]}</text><text x="${f(X(15))}" y="160" text-anchor="middle" class="pl-ax">${d[15][0]}</text><text x="${R}" y="160" text-anchor="end" class="pl-ax">Today</text>
    </svg>`;
  }
  function baseline(s, p) {
    const d = days30(s), week = d.slice(-7), rec = week.filter(x => x[1] !== null);
    const avg = Math.round(rec.reduce((a, x) => a + x[1], 0) / rec.length), diff = avg - BASE;
    const all = d.filter(x => x[1] !== null), above = all.filter(x => x[1] > BASE).length;
    let bi = 0; d.forEach((x, i) => { if ((x[1] || 0) > (d[bi][1] || 0)) bi = i; });
    const bestDay = bi === d.length - 1 ? 'Today' : `${weekday(bi, d.length)} ${d[bi][0]}`;
    const missing = week.map((x, i) => (x[1] === null ? weekday(d.length - 7 + i, d.length) : null)).filter(Boolean);
    const line = diff > 0 ? `${diff} minutes more a day than your first week.` : diff < 0 ? `${-diff} minutes less a day than your first week.` : 'The same as your first week.';
    return `${ui.topbar({ left: 'back', title: 'Offline baseline' })}
      <div class="scroll${isPlus(s) ? '' : ' with-cta'}" style="padding-top:110px"><div class="stack g4">
        <div class="card stack g2 pl-hero">
          <span class="t-micro">Offline a day, this week</span>
          <div class="t-num pl-big">${bigHM(avg)}</div>
          <div class="t-body">${line}</div>
          <span class="t-cap">Based on ${rec.length} of 7 days${missing.length ? `. ${missing.join(' and ')} ${missing.length === 1 ? "wasn't" : "weren't"} recorded` : ''}.</span>
        </div>
        ${example(s)}
        <div class="card stack g3">
          <div class="row between"><b style="font-weight:600">Last 30 days</b><span class="t-cap">Offline minutes</span></div>
          ${lineChart(d)}
          <div class="stack g2 t-cap">
            <span class="row g2"><i class="pl-key pl-key-line" aria-hidden="true"></i>Each day</span>
            <span class="row g2"><i class="pl-key pl-key-base" aria-hidden="true"></i>Your first week, ${BASE} m a day</span>
            <span class="row g2"><i class="pl-key pl-key-gap" aria-hidden="true"></i>A gap means no record that day, never zero</span>
          </div>
        </div>
        <div class="list">
          ${ui.row({ lead: lead('check'), leadBg: LEADBG, title: 'Above your first week', val: `${above} of ${all.length} days` })}
          ${ui.row({ lead: lead('star'), leadBg: LEADBG, title: 'Best day', sub: bestDay, val: hm(d[bi][1]) })}
          ${ui.row({ lead: lead('clock'), leadBg: LEADBG, title: 'Your first week', sub: '1–7 Sep', val: `${BASE} m a day` })}
        </div>
        <div class="t-cap center">From your activity timers. Screen Time is never used here.</div>
      </div></div>
      ${isPlus(s) ? '' : `<div class="cta">${tryBtn(p)}</div>`}`;
  }
  S({ id: 'PL-01', name: 'Offline baseline', group: 'Brainglow Plus', wf: 'new', demo: { plan: 'plus' },
    spec: { purpose: 'Plus: show how much time someone spends offline now against their first week, day by day, so progress is visible. Offline time only, from Brainglow\'s own activity timers. Never Screen Time (App Store rule 4.10), never a score.',
      layout: 'Future, dark. Top bar with back and "Offline baseline". At 20 pt gutters, 16 pt apart: a hero card (label, 44 pt numerals for minutes a day this week, one line comparing it with the first week, how many days it\'s based on); a chart card with a 30-day line (310 × 122 pt plot), the first week as a dashed line, gaps for days with no record and a three-line key; a list of three rows (days above the first week, best day, the first week itself); one line saying where the numbers come from.',
      components: ['Top bar', 'Hero card', 'Line chart with a dashed baseline and gaps', 'List row', 'Primary button (free preview)'],
      states: ['Plus or trial: your own numbers ("37 m a day", "25 minutes more a day than your first week. Based on 6 of 7 days. Thu wasn\'t recorded.")', 'Fewer than 7 recorded days: "Your baseline is ready after 7 recorded days" with how many are left; no chart yet (IN-03)', 'Less than the first week: "8 minutes less a day than your first week." Same neutral colour; no red', 'Day not recorded: a gap in the line and a faint dotted mark, never a drop to zero', FREE_STATE, ENDED_STATE],
      interactions: ['On open the line draws itself from left to right (1.4 s, ease-out), the area under it fades in after 0.9 s, the dashed first-week line fades in, and today\'s point lights last. Reduced motion shows it all at once.', 'Opened from a "What Plus adds" row on ST-15 it is a preview: back and the button both return to the plans with the chosen plan kept.', 'With Plus it opens from the Offline baseline row in Insights.'],
      a11y: 'The chart is one image with a full description; the hero card and the three rows carry every number as text. The key uses a line, a dashed line and a dotted mark, never colour alone. Headline numbers are read as "37 minutes a day".',
      responsive: 'The chart keeps the full width and shrinks to 100 pt high at accessibility text sizes; values drop under titles in the rows. Small phones keep everything; the list scrolls.' },
    render: baseline });

  /* =====================================================================
     PL-02 MONTHLY TRENDS: how offline time grows month to month
     ===================================================================== */
  const MONTHS = [['Sep', 'September', 550], ['Oct', 'October', 750], ['Nov', 'November', 920]]; /* November so far */
  const BY_KIND = [['focus', 'Focus & learning', 400, 70], ['calm', 'Mind & calm', 250, 50], ['move', 'Movement', 150, 40], ['people', 'People & connection', 120, 10]];
  function trends(s, p) {
    const cur = MONTHS[MONTHS.length - 1], prev = MONTHS[MONTHS.length - 2], up = cur[2] - prev[2];
    const max = Math.max(...MONTHS.map(m => m[2]));
    const bars = MONTHS.map(([m, , v], i) => { const h = Math.round(v / max * 168), today = i === MONTHS.length - 1; return `<div class="b ${today ? 'today' : ''}"><small class="pl-bar-v">${hm(v)}</small><i class="pl-grow" style="height:${h}px;animation-delay:${i * 140}ms"></i><small>${m}</small></div>`; }).join('');
    return `${ui.topbar({ left: 'back', title: 'Monthly trends' })}
      <div class="scroll${isPlus(s) ? '' : ' with-cta'}" style="padding-top:110px"><div class="stack g4">
        <div class="card stack g2 pl-hero">
          <span class="t-micro">Offline in ${cur[1]}, so far</span>
          <div class="t-num pl-big">${bigHM(cur[2])}</div>
          <div class="t-body">${up >= 0 ? `${hm(up)} more than ${prev[1]}.` : `${hm(-up)} less than ${prev[1]}.`}</div>
        </div>
        ${example(s)}
        <div class="card stack g3">
          <div class="row between"><b style="font-weight:600">Offline time each month</b><span class="t-cap">Since you started</span></div>
          <div class="bars pl-months" role="img" aria-label="${MONTHS.map(m => `${m[1]}: ${hm(m[2])}`).join(', ')}">${bars}</div>
        </div>
        <div class="section-label">${cur[1]}, by kind of activity</div>
        <div class="list">${BY_KIND.map(([c, name, v, more]) => ui.row({ lead: A.cat(c, 36), leadBg: 'transparent', title: name, sub: `${hm(more)} more than ${prev[1]}`, val: hm(v) })).join('')}</div>
        <div class="t-cap center">Months run from the 1st to the last day. From your activity timers, never Screen Time.</div>
      </div></div>
      ${isPlus(s) ? '' : `<div class="cta">${tryBtn(p)}</div>`}`;
  }
  S({ id: 'PL-02', name: 'Monthly trends', group: 'Brainglow Plus', wf: 'new', demo: { plan: 'plus' },
    spec: { purpose: 'Plus: show how offline time grows month to month, and which kinds of activity grew. Offline time only, from Brainglow\'s activity timers.',
      layout: 'Future, dark. Top bar with back and "Monthly trends". A hero card (this month so far, 44 pt numerals, the change from last month in one line); a chart card with one tall bar per month since the person started (bars up to 168 pt, the hours above each, the month under it, this month lit); "November, by kind of activity" as a list of category rows with the time and the change; one line on how months are counted.',
      components: ['Top bar', 'Hero card', 'Bar chart (months)', 'Section label', 'List row with category icon', 'Primary button (free preview)'],
      states: ['Plus or trial: September 9 h 10 m, October 12 h 30 m, November 15 h 20 m so far', 'First month: one bar and "Your first full month ends on 30 Sep"', 'A month with less time: "1 h 10 m less than October." Same neutral colour', 'Insights (IN-01) with Plus shows the same bars as a small card that opens this screen', FREE_STATE, ENDED_STATE],
      interactions: ['On open the bars rise from the baseline one after another (700 ms spring, 140 ms apart). Reduced motion shows them at full height.', 'The Monthly trends card on Insights and the row on ST-15 open this screen (push, 300 ms).'],
      a11y: 'The chart is one image whose description lists every month and its time. Category rows read "Focus and learning, 6 hours 40 minutes, 1 hour 10 minutes more than October".',
      responsive: 'Bars keep equal widths; with more than 6 months the chart scrolls sideways and starts at the latest month. At large text the hours above the bars drop to one line under the month.' },
    render: trends });

  /* =====================================================================
     PL-03 INSIGHT REPORTS: a monthly PDF, made on the phone
     ===================================================================== */
  const REPORTS = {
    oct: { name: 'October 2026', total: 750, vs: '3 h 20 m more than September', top: ['Reading', 230], streak: 11, glow: 375, days: '29 of 31', pages: 3, bars: [['Sep', 550], ['Oct', 750]], ready: '1 Nov' },
    sep: { name: 'September 2026', total: 550, vs: 'Your first month with Brainglow', top: ['Walk', 160], streak: 6, glow: 275, days: '27 of 30', pages: 2, bars: [['Sep', 550]], ready: '1 Oct' },
  };
  const page = (r) => `<div class="pl-pages" role="img" aria-label="Page 1 of the ${r.name} report: ${hm(r.total)} offline, ${r.vs.toLowerCase()}. Most time: ${r.top[0]}. Longest streak ${r.streak} days. Glow earned ${hm(r.glow)}.">
      <i class="pl-sheet pl-sheet-2" aria-hidden="true"></i><i class="pl-sheet pl-sheet-1" aria-hidden="true"></i>
      <div class="pl-page" aria-hidden="true">
        <div class="pl-pg-head">${A.mind({ minutes: 60, size: 30, still: true })}<b>Brainglow</b><span>${r.name}</span></div>
        <span class="pl-pg-k">Offline this month</span>
        <b class="pl-pg-big">${hm(r.total)}</b>
        <span class="pl-pg-sub">${r.vs}</span>
        <div class="pl-pg-bars">${r.bars.map(([m, v]) => `<span><i style="height:${Math.round(v / 920 * 40)}px"></i><em>${m}</em></span>`).join('')}</div>
        <div class="pl-pg-kv"><span>Most time</span><b>${r.top[0]} · ${hm(r.top[1])}</b><span>Days offline</span><b>${r.days}</b><span>Longest streak</span><b>${r.streak} days</b><span>Glow earned</span><b>${hm(r.glow)}</b></div>
        <span class="pl-pg-foot">Page 1 of ${r.pages}</span>
      </div>
    </div>`;
  BG.actions.plShare = () => { const k = BG.state.sel.report || 'oct'; BG.toast(`Opens the share sheet with “Brainglow ${REPORTS[k].name}.pdf”`); };
  function reports(s, p) {
    const k = REPORTS[s.sel.report] ? s.sel.report : 'oct', r = REPORTS[k];
    const choice = (id) => { const x = REPORTS[id], on = id === k; return `<button class="lrow" role="radio" aria-checked="${on}" data-set="sel.report:${id}"><span class="lead" style="background:${LEADBG}">${lead('doc')}</span><span class="tx"><b>${x.name}</b><small>${x.pages} pages · ready ${x.ready}</small></span><span class="trail">${ui.choice(on)}</span></button>`; };
    return `${ui.topbar({ left: 'back', title: 'Insight reports' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g4">
        ${example(s)}
        ${page(r)}
        <div class="stack g1 center" style="align-items:center"><b class="t-head">${r.name}</b><span class="t-cap">${r.pages} pages · PDF</span></div>
        <div class="section-label">Your reports</div>
        <div class="list" role="radiogroup" aria-label="Your reports">${Object.keys(REPORTS).map(choice).join('')}${ui.row({ lead: lead('clock'), leadBg: LEADBG, title: 'November 2026', sub: 'Ready on 1 Dec' })}</div>
        <div class="t-cap">Made on your iPhone from your offline time and glow. A report never includes Screen Time data.</div>
        <button class="txtbtn" style="align-self:flex-start;padding:0;min-height:32px" data-go="PV-01">Need all your data? Download it free</button>
      </div></div>
      <div class="cta">${isPlus(s) ? ui.btn('Share PDF', { icon: 'export', act: 'plShare' }) : tryBtn(p)}</div>`;
  }
  S({ id: 'PL-03', name: 'Insight reports', group: 'Brainglow Plus', wf: 'new', demo: { plan: 'plus' },
    spec: { purpose: 'Plus: a monthly PDF of offline progress to keep or share (with a coach, a parent, a partner). Made on the phone from offline time and glow. It is not the data export: the full copy of your data stays free in Privacy and data (PV-03, GDPR and DPDP).',
      layout: 'Future, dark. Top bar with back and "Insight reports". A 236 × 334 pt page preview (dark, A4 proportions, 18 pt radius) with two sheets fanned behind it for the other pages; under it the month and "3 pages · PDF"; "Your reports" as a single-choice list (each month, pages, ready date) plus the next report with its ready date; one line on what a report contains; a text button to the free data download. Share PDF pinned at the bottom.',
      components: ['Top bar', 'PDF page preview with stacked sheets', 'Section label', 'List row (single choice)', 'List row', 'Text button', 'Primary button', 'Toast'],
      states: ['Plus or trial: latest report (October 2026) selected', 'Another month chosen: the preview swaps in place', 'First month not over yet: no reports, "Your first report is ready on 1 Oct", the next-report row only', 'Plus ended: reports already made stay on the phone and can still be shared; no new ones are made', FREE_STATE],
      interactions: ['On open the page rises 24 pt into place (500 ms spring) and the two sheets behind it fan out by 4° each. Choosing a month cross-fades the preview (200 ms). Reduced motion: no rise or fan.', 'Share PDF opens the iPhone share sheet with "Brainglow October 2026.pdf". Nothing is uploaded by Brainglow.', 'A report is made on the 1st of each month, on the phone (PDFKit). It holds offline time, days offline, top activities, the longest streak and glow earned. No Screen Time data, which can\'t leave Apple\'s report extension, and nothing about buddies.'],
      a11y: 'The preview is one image whose description reads the page\'s numbers. Months are a radio group. The share button says what it does.',
      responsive: 'The preview shrinks to 200 pt wide on small phones and hides at the largest text sizes, where the month list comes first.' },
    render: reports });

  /* =====================================================================
     PL-04 TIMER SCENES: calm scenes behind the activity timer (Future look)
     ===================================================================== */
  const scene0 = A.scene;
  const svg = (u, body) => `<svg viewBox="0 0 366 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-skin="future" class="ts-svg" id="${u}">${body}</svg>`;
  const stars = (r, n, h, cls) => { let o = ''; for (let i = 0; i < n; i++) { const tw = cls && r() < .3; o += `<circle cx="${(r() * 366).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() < .1 ? 1.3 : .5 + r() * .5).toFixed(2)}" fill="#fff" opacity="${(.2 + r() * .55).toFixed(2)}"${tw ? ` class="${cls}" style="animation-delay:-${(r() * 4).toFixed(2)}s"` : ''}/>`; } return o; };
  const floor = (u, glow) => `<rect x="0" y="640" width="366" height="180" fill="#02030A" opacity=".7"/><path d="M-20 640H386" stroke="${glow}" stroke-opacity=".45"/>`;
  const SCENES = [
    { id: 'deep', name: 'Deep space', free: true, draw: () => scene0('deep') },
    { id: 'aurora', name: 'Aurora', draw: () => {
      const u = U(), r = rnd(7);
      /* thin rays along a wavy top edge give the curtain its folds; the soft band under them gives the glow */
      const rays = (top, amp, h, seed) => { const q = rnd(seed); let o = ''; for (let x = -40; x < 420; x += 6) { const y = top + amp * Math.sin((x + seed * 9) / 64), hh = h * (.55 + q() * .6); o += `<rect x="${x}" y="${y.toFixed(1)}" width="2.4" height="${hh.toFixed(1)}" opacity="${(.25 + q() * .6).toFixed(2)}"/>`; } return o; };
      return svg(u, `<defs>
        <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#01030A"/><stop offset=".6" stop-color="#04101E"/><stop offset="1" stop-color="#06202A"/></linearGradient>
        <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CF7FF" stop-opacity="0"/><stop offset=".5" stop-color="#7CF7FF" stop-opacity=".5"/><stop offset="1" stop-color="#8EF0C4" stop-opacity="0"/></linearGradient>
        <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B48CFF" stop-opacity="0"/><stop offset=".55" stop-color="#B48CFF" stop-opacity=".5"/><stop offset="1" stop-color="#FF8AD8" stop-opacity="0"/></linearGradient>
        <linearGradient id="${u}ra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9FFF4" stop-opacity=".9"/><stop offset=".35" stop-color="#7CF7FF" stop-opacity=".55"/><stop offset="1" stop-color="#8EF0C4" stop-opacity="0"/></linearGradient>
        <linearGradient id="${u}rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1E4FF" stop-opacity=".8"/><stop offset=".4" stop-color="#B48CFF" stop-opacity=".5"/><stop offset="1" stop-color="#FF8AD8" stop-opacity="0"/></linearGradient>
        <filter id="${u}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="${u}r" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
        <rect width="366" height="820" fill="url(#${u}s)"/>${stars(r, 60, 560)}
        <g class="ts-sway" style="--d:17s;animation-delay:-6s"><path d="M-40 200C60 120 120 240 210 160S340 80 420 140L420 300C330 240 280 330 200 320S60 270 -40 330Z" fill="url(#${u}b)" filter="url(#${u}f)" opacity=".85"/><g fill="url(#${u}rb)" filter="url(#${u}r)">${rays(150, 26, 140, 3)}</g></g>
        <g class="ts-sway" style="--d:13s"><path d="M-60 330C20 220 90 360 170 260S300 160 430 240L430 440C300 350 250 470 170 450S40 400 -60 490Z" fill="url(#${u}a)" filter="url(#${u}f)"/><g fill="url(#${u}ra)" filter="url(#${u}r)">${rays(262, 34, 190, 5)}</g></g>
        <path d="M0 640L40 612 92 630 150 594 212 624 268 604 330 632 366 614V820H0Z" fill="#010208"/>
        <path d="M0 646H366" stroke="#7CF7FF" stroke-opacity=".25"/>`); } },
    { id: 'rain', name: 'Rain', draw: () => {
      const u = U(), r = rnd(11), drops = (n, lo, hi) => { let o = ''; for (let i = 0; i < n; i++) { const x = (-180 + r() * 720).toFixed(1), y = r() * 820, l = lo + r() * (hi - lo); o += `<path d="M${x} ${(y).toFixed(1)}v${l.toFixed(1)}M${x} ${(y - 820).toFixed(1)}v${l.toFixed(1)}"/>`; } return o; };
      const rip = [[70, 700], [190, 668], [300, 724], [128, 760], [250, 790], [40, 744], [330, 676], [160, 712], [280, 760]].map(([x, y], k) => `<ellipse class="ts-ripple" cx="${x}" cy="${y}" rx="24" ry="5.5" style="animation-delay:-${(k * .33).toFixed(2)}s"/>`).join('');
      return svg(u, `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040B"/><stop offset=".6" stop-color="#061022"/><stop offset="1" stop-color="#0A1A30"/></linearGradient>
        <radialGradient id="${u}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7CF7FF" stop-opacity=".4"/><stop offset="1" stop-color="#3A8BFF" stop-opacity="0"/></radialGradient></defs>
        <rect width="366" height="820" fill="url(#${u}s)"/><ellipse cx="183" cy="640" rx="340" ry="140" fill="url(#${u}g)"/>
        <g transform="rotate(10 183 410)"><g class="ts-rain" style="--d:2.6s" stroke="#9AB8FF" stroke-opacity=".32" stroke-width="1" stroke-linecap="round">${drops(110, 12, 24)}</g>
        <g class="ts-rain" style="--d:1.4s" stroke="#E2F2FF" stroke-opacity=".6" stroke-width="1.7" stroke-linecap="round">${drops(60, 28, 56)}</g></g>
        ${floor(u, '#7CF7FF')}<g fill="none" stroke="#A6ECFF" stroke-opacity=".7" stroke-width="1.3">${rip}</g>`); } },
    { id: 'tide', name: 'Tide', draw: () => {
      const u = U(), r = rnd(23), H = 500;
      /* rows of rolling water, closer rows lower, taller and brighter; each band covers the one behind it */
      const wave = (y, a, k) => { let d = `M-240 ${y}Q-210 ${(y - a).toFixed(1)} -180 ${y}`; for (let x = -120; x <= 600; x += 60) d += `T${x} ${y}`;
        return `<g class="ts-wave" style="--d:${(18 - k * 1.8).toFixed(1)}s"><path d="${d}L606 830L-240 830Z" fill="url(#${u}w)"/><path d="${d}" fill="none" stroke="#B8F2FF" stroke-opacity="${(.34 + k * .1).toFixed(2)}" stroke-width="${(1 + k * .45).toFixed(2)}"/></g>`; };
      return svg(u, `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03030C"/><stop offset=".55" stop-color="#0B0A26"/><stop offset="1" stop-color="#1E1548"/></linearGradient>
        <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2A6A"/><stop offset=".35" stop-color="#0C1236"/><stop offset="1" stop-color="#02030A"/></linearGradient>
        <radialGradient id="${u}m" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E8ECFF" stop-opacity=".55"/><stop offset="1" stop-color="#9AB8FF" stop-opacity="0"/></radialGradient></defs>
        <rect width="366" height="820" fill="url(#${u}s)"/>${stars(r, 50, H - 40)}
        <circle cx="250" cy="200" r="60" fill="url(#${u}m)"/><circle cx="250" cy="200" r="10" fill="#EEF0F8"/>
        <rect x="0" y="${H}" width="366" height="${820 - H}" fill="#070A22"/><path d="M-20 ${H}H386" stroke="#B9C8FF" stroke-opacity=".5"/>
        ${[0, 1, 2, 3, 4, 5].map(k => wave(H + 10 + k * k * 6 + k * 16, 2 + k * 2, k)).join('')}
        <g class="ts-glint">${[H + 10, H + 30, H + 58, H + 96, H + 146, H + 210, H + 290].map((y, k) => `<rect x="${(250 - 6 - k * 4).toFixed(0)}" y="${y}" width="${12 + k * 8}" height="${2 + k * .5}" rx="1.5" fill="#EEF0F8" opacity="${(.7 - k * .07).toFixed(2)}"/>`).join('')}</g>`); } },
    { id: 'nebula', name: 'Nebula', draw: () => {
      const u = U(), r = rnd(31);
      return svg(u, `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03020A"/><stop offset=".6" stop-color="#0A0618"/><stop offset="1" stop-color="#140822"/></linearGradient>
        <filter id="${u}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter></defs>
        <rect width="366" height="820" fill="url(#${u}s)"/>${stars(r, 80, 820, 'ts-twinkle')}
        <g filter="url(#${u}f)"><g class="ts-spin">
          <ellipse cx="130" cy="300" rx="140" ry="90" fill="#B48CFF" opacity=".42"/><ellipse cx="246" cy="370" rx="150" ry="80" fill="#FF8AD8" opacity=".32"/>
          <ellipse cx="186" cy="250" rx="90" ry="120" fill="#7CF7FF" opacity=".2"/><ellipse cx="200" cy="430" rx="120" ry="60" fill="#7A6BFF" opacity=".4"/>
        </g><circle class="ts-breathe" cx="183" cy="330" r="46" fill="#FFE3F0" opacity=".3"/></g>
        ${floor(u, '#B48CFF')}`); } },
  ];
  const sceneOf = (id) => SCENES.find(x => x.id === id) || SCENES[0];
  /* the timer screens (AC-09 and its states) draw the chosen scene in the Future look while Plus is on */
  A.scene = (k) => (typeof k === 'string' && k.indexOf('ts-') === 0 && A.skin() === 'future' ? sceneOf(k.slice(3)).draw() : scene0(k));
  BG.plusTimerScene = (s) => (isPlus(s) && s.timerScene && s.timerScene !== 'deep' && SCENES.some(x => x.id === s.timerScene) && A.skin() === 'future' ? 'ts-' + s.timerScene : null);
  ['AC-09', 'AC-10', 'AC-09-done', 'AC-11'].forEach(id => {
    const d = BG.screens[id]; if (!d) return;
    const base = d.scene;
    d.scene = (s, p) => BG.plusTimerScene(s) || (typeof base === 'function' ? base(s, p) : base);
  });

  BG.actions.plUseScene = () => { const s = BG.state; s.timerScene = s.sel.tscene; BG.haptic('success'); BG.refresh(); BG.toast(`Your timer now uses ${sceneOf(s.timerScene).name}`); };
  function timerScenes(s, p) {
    const used = s.timerScene || 'deep', pick = sceneOf(s.sel.tscene || used), plus = isPlus(s);
    const tile = (x) => { const on = x.id === pick.id, cap = plus ? (x.id === used ? 'In use' : '') : (x.free ? 'Free' : 'Plus');
      return `<button class="pl-tile" role="radio" aria-checked="${on}" data-set="sel.tscene:${x.id}" aria-label="${x.name}${cap ? ', ' + cap : ''}"><span class="pl-tile-art${on ? ' on' : ''}">${x.draw()}</span><b>${x.name}</b>${cap ? `<small>${cap}</small>` : ''}</button>`; };
    const btn = plus ? (pick.id === used ? ui.btn('Done', { back: true }) : ui.btn('Use this scene', { act: 'plUseScene' })) : tryBtn(p);
    return `${ui.topbar({ left: 'back', title: 'Timer scenes' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g4">
        <div class="pl-stage" role="img" aria-label="Preview: the activity timer on the ${pick.name} scene">${pick.draw()}<div class="pl-stage-hg">${ui.hourglass ? ui.hourglass(.42, '', { width: 116 }) : A.mind({ minutes: s.balance, size: 140, still: true })}</div></div>
        <div class="pl-tiles" role="radiogroup" aria-label="Timer scenes">${SCENES.map(tile).join('')}</div>
        <div class="t-cap center">Scenes change the look only. Your timer and glow work the same.</div>
      </div></div>
      <div class="cta">${btn}</div>`;
  }
  S({ id: 'PL-04', name: 'Timer scenes', group: 'Brainglow Plus', wf: 'new', demo: { plan: 'plus', sel: { tscene: 'aurora' } },
    spec: { purpose: 'Plus: calm, moving scenes behind the activity timer (AC-09), so long sessions feel like a place. Looks only: the timer, glow and limits never change.',
      layout: 'Future, dark. Top bar with back and "Timer scenes". A 420 pt preview (24 pt radius) of the chosen scene with the hourglass at 116 pt in the middle, as the timer shows it, with no words on it. Under it five tiles, three to a row, 10 pt apart (1 : 1.3, 16 pt radius), each with the scene moving and its name below; the chosen tile has a 2 pt pale cyan ring. One line saying scenes are looks only. The button is pinned at the bottom.',
      components: ['Top bar', 'Scene preview with hourglass', 'Scene tile (single choice)', 'Primary button', 'Toast'],
      states: ['Plus or trial: the scene in use reads "In use"; choosing another changes the button to "Use this scene"', 'Free: Deep space reads "Free", the others "Plus"; any tile can be previewed, and the button is "Try Plus free for 7 days"', 'Scenes: Deep space (the free Future sky, follows the time of day), Aurora (curtains of light that sway), Rain (two layers of slanted rain and ripples on the floor), Tide (a moonlit sea whose waves roll left), Nebula (clouds of light that turn slowly, stars that twinkle)', 'Plus ended: the timer goes back to Deep space; the choice is kept for if Plus returns', 'Classic look: the timer keeps each activity\'s own scene; this screen still previews the Future scenes'],
      interactions: ['Tapping a tile swaps the preview at once (200 ms cross-fade) and moves the ring. Use this scene saves it, gives a success tap and a toast "Your timer now uses Aurora"; the next timer opens on it.', 'Every scene moves slowly (8 to 90 s loops) and stays dark around the hourglass so the sand and numbers stay easy to read. Reduced motion stills every scene.', 'Reached from the Timer scenes row on ST-15 (preview) and, with Plus, from Settings › Brainglow Plus.'],
      a11y: 'Tiles are a radio group; each reads its name and "In use", "Free" or "Plus". The preview is one image described in words. No scene flashes or strobes; motion stays under 1 Hz.',
      responsive: 'Tiles drop to two to a row at large text. The preview shortens to 300 pt on small phones.' },
    render: timerScenes });

  /* =====================================================================
     PL-05 WIDGET STYLES: more looks for the Home Screen and Lock Screen widgets
     ===================================================================== */
  const STYLES = [{ id: 'glass', name: 'Glass', free: true }, { id: 'halo', name: 'Halo' }, { id: 'bulbs', name: 'Bulbs' }, { id: 'minimal', name: 'Minimal' }];
  const styleOf = (id) => STYLES.find(x => x.id === id) || STYLES[0];
  const ringSvg = (min, size, w, o = {}) => { const u = U(), r = size / 2 - w / 2 - 2, c = 2 * Math.PI * r, f = Math.min(1, min / 90);
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">${o.mono ? '' : `<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7CF7FF"/><stop offset=".5" stop-color="#B48CFF"/><stop offset="1" stop-color="#FF8AD8"/></linearGradient></defs>`}
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,${o.mono ? .25 : .1})" stroke-width="${w}"/>
      <circle class="pl-ring" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${o.mono ? '#fff' : `url(#${u})`}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="--c:${(c * f).toFixed(1)}"/>
      ${o.text !== false ? `<text x="${size / 2}" y="${size / 2 + size * .1}" text-anchor="middle" font-size="${Math.round(size * .3)}" font-weight="600" fill="#fff" font-family="var(--sys)">${min}</text>` : ''}</svg>`; };
  const dots = (min, cols, rows, gap, r, o = {}) => { const lit = ui.bulbsLit(min); let d = ''; for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * gap + gap / 2, y = Math.floor(i / cols) * gap + gap / 2, on = i < lit; d += `<circle cx="${x}" cy="${y}" r="${r}" class="pl-bdot${on ? ' on' : ''}${o.mono ? ' mono' : ''}" style="--i:${i}"/>`; } return `<svg width="${cols * gap}" height="${rows * gap}" aria-hidden="true">${d}</svg>`; };
  const circDots = (min, size) => { const lit = ui.bulbsLit(min), c = size / 2, R = size / 2 - 5; let d = ''; for (let i = 0; i < 45; i++) { const a = -Math.PI / 2 + i / 45 * Math.PI * 2; d += `<circle cx="${(c + R * Math.cos(a)).toFixed(1)}" cy="${(c + R * Math.sin(a)).toFixed(1)}" r="1.7" class="pl-bdot mono${i < lit ? ' on' : ''}" style="--i:${i}"/>`; } return `<svg width="${size}" height="${size}" aria-hidden="true">${d}<text x="${c}" y="${c + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="var(--sys)">${min}</text></svg>`; };
  const W = {
    small: (st, s) => { const m = s.balance;
      if (st === 'halo') return `<div class="wg wg-s pl-wg pl-wg-halo">${ringSvg(m, 104, 9)}<small class="pl-wg-u">min of glow</small></div>`;
      if (st === 'bulbs') return `<div class="wg wg-s pl-wg pl-wg-bulbs">${dots(m, 9, 5, 11, 3.4)}<b>${m}<small> min</small></b></div>`;
      if (st === 'minimal') return `<div class="wg wg-s pl-wg pl-wg-min"><b class="pl-wg-num">${m}</b><small>min of glow</small>${ui.bulbsLine(m)}</div>`;
      return `<div class="wg wg-s"><div class="wg-mind">${A.mind({ minutes: m, size: 104, still: true })}</div><b>${m}<small> min</small></b></div>`; },
    medium: (st, s) => { const m = s.balance, k = s.streak && s.streak.days ? `${s.streak.days}-day streak` : 'Brainglow';
      const txt = `<div class="stack g1 grow" style="min-width:0"><span class="wg-k">${k}</span><b>${m}<small> min of glow</small></b><span class="wg-s2">${ui.bulbsLit(m)} of 45 bulbs</span><span class="wg-btn">${ic('sparkle')}Start activity</span></div>`;
      if (st === 'halo') return `<div class="wg wg-m pl-wg pl-wg-halo"><div class="wg-mind">${ringSvg(m, 112, 10)}</div>${txt}</div>`;
      if (st === 'bulbs') return `<div class="wg wg-m pl-wg pl-wg-bulbs"><div class="wg-mind">${dots(m, 9, 5, 12, 3.8)}</div>${txt}</div>`;
      if (st === 'minimal') return `<div class="wg wg-m pl-wg pl-wg-min"><div class="wg-mind"><b class="pl-wg-num big">${m}</b></div><div class="stack g1 grow" style="min-width:0"><span class="wg-k">${k}</span><b style="font-size:17px">min of glow</b>${ui.bulbsLine(m)}<span class="wg-btn">${ic('sparkle')}Start activity</span></div></div>`;
      return `<div class="wg wg-m"><div class="wg-mind">${A.mind({ minutes: m, size: 118, still: true })}</div>${txt}</div>`; },
    circ: (st, s) => { const m = s.balance;
      if (st === 'bulbs') return `<span class="pl-lc">${circDots(m, 62)}</span>`;
      if (st === 'minimal') return `<span class="pl-lc pl-lc-min"><b>${m}</b><small>min</small></span>`;
      return `<span class="pl-lc">${ringSvg(m, 62, st === 'halo' ? 8 : 5, { mono: true })}</span>`; },
    rect: (st, s) => { const m = s.balance;
      if (st === 'bulbs') return `<div class="ls-rect"><b>${m} min of glow</b>${dots(m, 15, 3, 8, 2.3, { mono: true })}</div>`;
      if (st === 'minimal') return `<div class="ls-rect pl-lr-min"><b>${m}</b><span>min of glow</span></div>`;
      if (st === 'halo') return `<div class="ls-rect row g3" style="align-items:center">${ringSvg(m, 44, 6, { mono: true, text: false })}<span class="stack"><b>${m} min</b><span>${ui.bulbsLit(m)} of 45 bulbs</span></span></div>`;
      return `<div class="ls-rect"><b>${m} min of glow</b><span>${ui.bulbsLit(m)} of 45 bulbs</span><span class="ls-bar"><i style="width:${Math.round(100 * Math.min(90, m) / 90)}%"></i></span></div>`; },
  };
  const apps = (names) => names.map(n => `<span class="hs-app">${A.app(n, { sm: true })}<i>${n}</i></span>`).join('');
  const homeShot = (st, s) => `<div class="hs pl-hs"><div class="scene">${scene0('deep')}</div><div class="hs-in">${W.medium(st, s)}<div class="hs-row">${W.small(st, s)}<div class="hs-grid">${apps(['Messages', 'Maps', 'Phone', 'Bank'])}</div></div></div></div>`;
  const lockShot = (st, s) => `<div class="hs pl-hs"><div class="scene">${scene0('deep')}</div><div class="hs-in ls-in"><div class="ls-date">Sunday 29 November</div><div class="ls-time">${BG.clockOf(s.tod)}</div><div class="ls-wgs">${W.circ(st, s)}${W.rect(st, s)}</div></div></div>`;
  BG.actions.plUseStyle = () => { const s = BG.state; s.widgetStyle = s.sel.wstyle; BG.haptic('success'); BG.refresh(); BG.toast(`Your widgets now use ${styleOf(s.widgetStyle).name}`); };
  function widgetStyles(s, p) {
    const used = s.widgetStyle || 'glass', pick = styleOf(s.sel.wstyle || used), plus = isPlus(s), where = s.sel.wwhere === 'lock' ? 'lock' : 'home';
    const tile = (x) => { const on = x.id === pick.id, cap = plus ? (x.id === used ? 'In use' : '') : (x.free ? 'Free' : 'Plus');
      return `<button class="pl-tile pl-wtile" role="radio" aria-checked="${on}" data-set="sel.wstyle:${x.id}" aria-label="${x.name}${cap ? ', ' + cap : ''}"><span class="pl-tile-art pl-wtile-art${on ? ' on' : ''}"><span class="pl-wtile-in">${W.small(x.id, s)}</span></span><b>${x.name}</b>${cap ? `<small>${cap}</small>` : ''}</button>`; };
    const btn = plus ? (pick.id === used ? ui.btn('Done', { back: true }) : ui.btn('Use this style', { act: 'plUseStyle' })) : tryBtn(p);
    return `${ui.topbar({ left: 'back', title: 'Widget styles' })}
      <div class="scroll with-cta" style="padding-top:110px"><div class="stack g4">
        <div class="seg" role="radiogroup" aria-label="Where">${[['home', 'Home Screen'], ['lock', 'Lock Screen']].map(([v, l]) => `<button role="radio" aria-checked="${where === v}" class="${where === v ? 'on' : ''}" data-set="sel.wwhere:${v}">${l}</button>`).join('')}</div>
        <div class="pl-wprev" role="img" aria-label="${where === 'home' ? `Home Screen with the ${pick.name} widgets showing ${s.balance} minutes of glow` : `Lock Screen with the ${pick.name} widgets showing ${s.balance} minutes of glow`}">${where === 'home' ? homeShot(pick.id, s) : lockShot(pick.id, s)}</div>
        <div class="pl-tiles two" role="radiogroup" aria-label="Widget styles">${STYLES.map(tile).join('')}</div>
        <div class="t-cap">Widgets show your glow and streak, never your app use. To change one widget, touch and hold it, then tap Edit Widget.</div>
      </div></div>
      <div class="cta">${btn}</div>`;
  }
  S({ id: 'PL-05', name: 'Widget styles', group: 'Brainglow Plus', wf: 'new', demo: { plan: 'plus', sel: { wstyle: 'halo' } },
    spec: { purpose: 'Plus: more looks for the Home Screen and Lock Screen widgets (ON-15), so the glow fits how someone sets up their phone. Looks only: every style shows the same glow, bulbs and streak.',
      layout: 'Future, dark. Top bar with back and "Widget styles". A Home Screen | Lock Screen segmented control; a 300 pt preview on the Future wallpaper (medium and small widget with four apps, or the time with a circular and a rectangular Lock Screen widget). Under it four tiles, two to a row, each showing the small widget in that style with its name below; the chosen tile has a 2 pt pale cyan ring. One line on what widgets show and how to change a single one. The button is pinned at the bottom.',
      components: ['Top bar', 'Segmented control', 'Home Screen preview', 'Lock Screen preview', 'Widget, small and medium (4 styles)', 'Lock Screen widgets, circular and rectangular (4 styles)', 'Style tile (single choice)', 'Primary button', 'Toast'],
      states: ['Glass (free, the current widget): the brain in a dark glass tile', 'Halo: a glow ring that fills to 90 minutes, the minutes inside', 'Bulbs: the 45 bulbs as a grid of lights, lit ones glowing', 'Minimal: one large number and a slim glow bar, no art', 'Lock Screen: each style in white, as iOS tints Lock Screen widgets', 'Plus or trial: "In use" under the current style; choosing another shows "Use this style"', 'Free: Glass reads "Free", the others "Plus"; every style can be previewed; the button is "Try Plus free for 7 days"', 'Plus ended: widgets go back to Glass on their next refresh'],
      interactions: ['Tapping a tile swaps the preview (200 ms cross-fade); the Halo ring draws round (900 ms) and the Bulbs light one after another (25 ms apart). Reduced motion shows them filled.', 'Use this style sets the style for every Brainglow widget and reloads them (WidgetCenter.reloadAllTimelines); a toast confirms. A single widget can still be set its own way with Edit Widget (an App Intent configuration).', 'Reached from the Widget styles row on ST-15 (preview) and, with Plus, from Settings › Brainglow Plus.'],
      a11y: 'Tiles are a radio group reading the name and "In use", "Free" or "Plus". Previews are images described in words, including the minutes shown. Widgets themselves use Dynamic Type and read "25 minutes of glow, 12 of 45 bulbs".',
      responsive: 'The preview keeps 300 pt; tiles stay two to a row and grow taller at large text. On Android the Lock Screen tab is hidden.' },
    render: widgetStyles });
})();
