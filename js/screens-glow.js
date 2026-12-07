/* Brainglow at night (C19, after the Opal study in docs/research/brainglow-vs-opal.md):
   A1 the brain is a glass hero object (art.js mind(): rim light, gloss, inner bounce light, slow breathing),
   A2 the brain lights the world (core.js renderScreen adds .worldlight; this file syncs it with credits and adds parallax),
   B1 brain styles you earn by living, plus seasonal ones (BS-01 collection, BS-02 new style). */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);

  /* ---------- state: the style you wear and the styles you have earned ---------- */
  const EARNED0 = { classic: true, ember: true, aurora: false, constellation: false, twin: false, diya: true, holi: false, lantern: false, lunar: false };
  const base0 = BG.base;
  BG.base = () => Object.assign(base0(), { brainStyle: 'classic', styleEarned: Object.assign({}, EARNED0), revealStyle: 'aurora' });
  if (!BG.state.brainStyle) Object.assign(BG.state, { brainStyle: 'classic', styleEarned: Object.assign({}, EARNED0), revealStyle: 'aurora' });
  const ap = BG.applyPrefs;
  BG.applyPrefs = () => { A.setStyle(BG.state.brainStyle || 'classic'); return ap(); };
  A.setStyle(BG.state.brainStyle || 'classic');

  /* how each style is earned (shown on locked tiles), and the seasonal windows */
  const EARN = [
    ['classic', 'From day one', null],
    ['ember', '10 hours offline', [10, 10, 'hours']],
    ['aurora', 'A 7-day streak', [5, 7, 'days']],
    ['twin', 'Invite a buddy', [0, 1, 'buddy']],
    ['constellation', '100 lit together', [64, 100, 'bulbs']],
  ];
  const SEASONS = [
    ['diya', 'Diwali', 'Glow 45 bulbs in Diwali week', 'Diwali 2026', 'Earned 3 Nov'],
    ['holi', 'Holi', 'Earn glow on Holi, 14 March', 'In March', 'Comes back in March'],
    ['lantern', 'Ramadan', 'Wind down 5 nights during Ramadan', 'In Ramadan', 'Comes back in February'],
    ['lunar', 'Lunar New Year', 'Three offline days to start the year', 'In February', 'Comes back in February'],
  ];
  const nameOf = (k) => (A.STYLES[k] || A.STYLES.classic).name;
  const earnedN = (s) => Object.values(s.styleEarned || {}).filter(Boolean).length;
  const tileArt = (k, size) => `<span class="bs-art" aria-hidden="true">${A.mind({ minutes: 62, size: size || 84, still: true, style: k })}</span>`;
  /* one even tile: art, name, one short line, and a thin progress line only while a style is being earned */
  const tile = (s, k, sub, prog) => {
    const got = !!(s.styleEarned || {})[k], on = s.brainStyle === k;
    return `<button class="bs-tile ${on ? 'on' : ''} ${got ? '' : 'locked'}" data-act="bsPick" data-k="${k}" aria-pressed="${on}" aria-label="${nameOf(k)}, ${got ? (on ? 'wearing now' : 'earned. Tap to wear') : 'not earned yet. ' + sub + (prog ? `, ${prog[0]} of ${prog[1]}` : '')}">
      ${tileArt(k)}${on ? `<span class="bs-check" aria-hidden="true">${ic('check')}</span>` : ''}<b>${nameOf(k)}</b><small>${got ? (on ? 'Wearing now' : sub) : sub}</small><span class="bs-prog" aria-hidden="true">${!got && prog && prog[0] > 0 ? `<i style="width:${Math.round(100 * prog[0] / prog[1])}%"></i>` : ''}</span></button>`;
  };

  BG.actions.bsPick = (el, d) => {
    const s = BG.state, k = d.k;
    if (!(s.styleEarned || {})[k]) {
      const e = EARN.find(x => x[0] === k), z = SEASONS.find(x => x[0] === k);
      BG.toast(e ? `Earn ${nameOf(k)}: ${e[1].charAt(0).toLowerCase() + e[1].slice(1)}` : `${nameOf(k)}: ${z[2].charAt(0).toLowerCase() + z[2].slice(1)}`);
      return;
    }
    s.brainStyle = k; A.setStyle(k); BG.haptic('selection'); BG.toast(`${nameOf(k)} on`); BG.refresh();
  };

  /* ---------- BS-01 Brain styles ---------- */
  S({ id: 'BS-01', name: 'Brain styles', group: 'Brain styles', wf: 'new',
    spec: { purpose: 'A collection that grows as you live: styles you earn by doing things offline, plus seasonal styles that come back each year. Same 45 bulbs and rules; only colour and light change. Something new to earn every few weeks keeps Brainglow from going stale.',
      layout: 'Top bar "Brain styles". A preview of the brain you are wearing (lit to your glow), its name and how you earned it. One even 3 × 3 "Collection" grid (5 styles earned by living, then 4 seasonal ones). Each tile has the art, the name, one short line and, while it is being earned, a thin progress line. Then one plain line about what styles change (C22: tidied, no boxed art, equal tiles).',
      components: ['Top bar', 'Night preview panel', 'Brainglow mind (style)', 'Style tile (earned, wearing, locked)', 'Section label', 'Toast'],
      states: ['Wearing a style: its tile has a Spruce ring and a check', 'Earned: tap to wear it straight away (the whole app, widgets and Live Activities follow)', 'Not earned: the brain is greyed and the tile says how to earn it, with progress where it helps ("A 7-day streak · 5 of 7")', 'Seasonal, out of season: "Comes back in March"', 'Just earned: arrives here from New brain style (BS-02)'],
      interactions: ['Tap an earned tile: wear it (selection haptic, toast "Aurora on").', 'Tap a locked tile: a toast says how to earn it. No paywall, no countdown.', 'Seasonal styles are earned during their window and kept for ever.'],
      a11y: 'Each tile is a button: "Aurora, not earned yet. A 7-day streak, 5 of 7". The preview brain has its full description. Colour is never the only signal: earned, wearing and locked are also written.',
      responsive: 'Three columns down to 360 pt, then two. Tiles grow with text size; the preview shrinks first on short screens.' },
    render: (s) => {
      const k = s.brainStyle || 'classic', e = EARN.find(x => x[0] === k), z = SEASONS.find(x => x[0] === k);
      const how = e ? e[1] : z ? `${z[1]} ${new Date().getFullYear()}` : '';
      return `${ui.topbar({ left: 'back', title: 'Brain styles' })}
      <div class="scroll" style="padding-top:110px"><div class="stack g5">
        <div class="on-scene bs-hero">
          <div class="stack g1 center" style="align-items:center">
            ${A.mind({ minutes: Math.max(s.balance, 40), size: BG.fit(190), style: k, still: s.reduceMotion })}
            <div class="t-title" style="color:#fff">${nameOf(k)}</div>
            <div class="t-cap" style="color:rgba(255,255,255,.78)">${how}</div>
          </div>
        </div>
        <div class="stack g3"><div class="section-label">Collection · ${earnedN(s)} of ${EARN.length + SEASONS.length}</div>
          <div class="bs-grid">${EARN.map(([key, label, p]) => tile(s, key, label, p)).join('')}${SEASONS.map(([key, fest, rule, short, when]) => tile(s, key, (s.styleEarned || {})[key] ? short : short)).join('')}</div></div>
        <p class="t-cap" style="margin:0">Styles are earned by living, never bought. They change colour and light only. Same 45 lights, same rules.</p>
        <button class="txtbtn" style="align-self:flex-start" data-act="bsDemo">Prototype only: show the moment Aurora is earned</button>
      </div></div>`;
    } });

  /* ---------- BS-02 New brain style (the reveal) ---------- */
  BG.actions.bsWear = () => { const s = BG.state, k = s.revealStyle || 'aurora'; s.styleEarned = Object.assign({}, s.styleEarned, { [k]: true }); s.brainStyle = k; A.setStyle(k); BG.haptic('selection'); BG.toast(`${nameOf(k)} on`); BG.go('HM-01', 'fade'); };
  BG.actions.bsDemo = () => { const s = BG.state; s.revealStyle = 'aurora'; s.styleEarned = Object.assign({}, s.styleEarned, { aurora: false }); BG.go('BS-02', 'fade'); };
  BG.actions.bsLater = () => { const s = BG.state, k = s.revealStyle || 'aurora'; s.styleEarned = Object.assign({}, s.styleEarned, { [k]: true }); BG.go('BS-01'); };
  S({ id: 'BS-02', name: 'New brain style', group: 'Brain styles', wf: 'new', scene: 'calmnight', light: true, worldGlow: () => 90, worldAt: [50, 34],
    demo: { revealStyle: 'aurora' },
    spec: { purpose: 'A small ceremony when you earn a style: the new brain lights from dark to full in its own colour, then shows its name and why you earned it. It rewards living, not scrolling.',
      layout: 'A starry night sky whatever the time (no sun or moon), warmed by the new brain\'s light. "New brain style" in small caps, the brain (240 pt) inside a soft glow in the style\'s colour, its name (34 pt), one line on how it was earned, then "Wear it" and "Not now" pinned.',
      components: ['Scene (calm)', 'Brainglow mind (style)', 'Glow ring', 'Light button', 'Text button'],
      states: ['Reveal: the brain lights from 0 to all 45 bulbs in about 1.4 s, then blooms in its colour (success haptic once)', 'Revealed: name and line fade in', 'Reduced motion: shown fully lit straight away, no sequence', 'Seasonal: the line names the festival ("Diwali 2026")'],
      interactions: ['Shown after the moment that earns it (for example the 7th day of a streak, after Glow added).', '"Wear it" puts it on everywhere and goes Home. "Not now" keeps it in Brain styles.', 'Never shown more than once per style, and never after a block or a missed day.'],
      a11y: 'Announced as "New brain style: Aurora. Earned for a 7-day streak." The animation is decorative; the words carry the meaning.',
      responsive: 'The brain shrinks first on short screens; buttons stay pinned.' },
    render: (s) => {
      const k = s.revealStyle || 'aurora', st = A.STYLES[k] || A.STYLES.classic, e = EARN.find(x => x[0] === k), z = SEASONS.find(x => x[0] === k);
      const why = e ? `For ${e[1].charAt(0).toLowerCase() + e[1].slice(1)}.` : z ? `For ${z[1]} ${new Date().getFullYear()}.` : '';
      return `<div class="scroll over on-scene stack with-cta" style="padding-top:${BG.short() ? 92 : 120}px">
        <div class="bs-reveal">
          <span class="t-micro" style="color:rgba(255,255,255,.72)">New brain style</span>
          <div style="position:relative;display:grid;place-items:center;--bs-glow:${st.aura[0]}66"><span class="bs-glowring" aria-hidden="true"></span><div data-bsreveal>${A.mind({ minutes: 90, size: BG.fit(240), style: k, still: true })}</div></div>
          <div class="t-hero" role="heading" aria-level="1" data-bsname>${st.name}</div>
          <div class="t-body-l" style="color:rgba(255,255,255,.86)">${why} Your brain can wear it any time.</div>
        </div>
      </div>
      <div class="cta clear on-scene">${ui.btn('Wear it', { kind: 'light', act: 'bsWear' })}<button class="btn btn-ghost" style="align-self:center;color:#fff" data-act="bsLater">Not now</button></div>`;
    },
    mount: (el, s) => {
      const box = el.querySelector('[data-bsreveal]'), name = el.querySelector('[data-bsname]'); if (!box) return;
      const k = s.revealStyle || 'aurora', size = BG.fit(240);
      if (s.reduceMotion) { BG.haptic('success'); return; }
      name.style.opacity = '0'; name.style.transition = 'opacity .5s ease';
      let m = 0; box.innerHTML = A.mind({ minutes: 0, size, style: k, still: true });
      const t = setInterval(() => {
        if (!document.body.contains(box)) return clearInterval(t);
        m += 3; box.innerHTML = A.mind({ minutes: Math.min(90, m), size, style: k, still: m < 90, bloom: m >= 90 });
        if (m >= 90) { clearInterval(t); BG.haptic('success'); name.style.opacity = '1'; }
      }, 45);
    } });

  /* ---------- A2: the world brightens in step with a credit (Glow added), and dims as glow is spent ---------- */
  ['AC-15', 'AC-15-full', 'AC-16'].forEach((id) => {
    const d = BG.screens[id]; if (!d) return;
    d.worldGlow = (s) => (s.reduceMotion || !s.lastCredit ? s.balance : s.lastCredit.from);
    const m0 = d.mount;
    d.mount = (el, s, p) => {
      const r = m0 ? m0(el, s, p) : undefined;
      const c = s.lastCredit, w = el.querySelector('.worldlight');
      if (w && c && !s.reduceMotion && c.got > 0) {
        const dur = Math.max(700, Math.min(1500, c.got * 110));
        setTimeout(() => { if (!document.body.contains(w)) return; w.style.transitionDuration = dur + 'ms'; w.style.setProperty('--g', (Math.min(90, c.to) / 90).toFixed(3)); }, 420);
      }
      return r;
    };
  });
  /* while a break runs the brain gives some of its light away */
  ['UN-04', 'UN-06'].forEach((id) => { const d = BG.screens[id]; if (d) d.worldGlow = (s) => Math.max(0, s.balance); });

  /* ---------- A1: parallax. The brain drifts a few points against the tilt of the phone (pointer in the prototype). ---------- */
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.addEventListener) {
    let raf = 0, px = 0, py = 0;
    const set = () => { raf = 0; const app = document.querySelector('#app') || document.querySelector('.app'); if (!app || BG.state.reduceMotion) return; app.style.setProperty('--px', px.toFixed(3)); app.style.setProperty('--py', py.toFixed(3)); };
    const queue = () => { if (!raf) raf = requestAnimationFrame(set); };
    document.addEventListener('pointermove', (e) => {
      const app = document.querySelector('#app'); if (!app) return; const r = app.getBoundingClientRect(); if (!r.width) return;
      px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2)); queue();
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; px = Math.max(-1, Math.min(1, e.gamma / 25)); py = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); queue(); }, { passive: true });
  }
})();
