/* Look switch (C21). Future is the default look since C28; Classic stays one tap away: Simulate › Look, the phone Menu,
   or #classic in the link (#future still works).
   The art (deep-space scene, holographic brain) comes from art.js; the look from css/future.css. */
(function () {
  const A = ART, ui = BG.ui;
  const base0 = BG.base;
  BG.base = () => Object.assign(base0(), { skin: 'future' });
  BG.state.skin = 'future';
  try { if (typeof location !== 'undefined' && /(^|[#&])classic(\b|$)/.test(location.hash)) BG.state.skin = 'classic'; } catch (e) { /* no location in Node */ }
  const ap = BG.applyPrefs;
  BG.applyPrefs = () => {
    A.setSkin(BG.state.skin);
    const r = ap();
    if (typeof document !== 'undefined') { const app = document.querySelector('#app') || document.querySelector('.app'); if (app) app.dataset.skin = BG.state.skin || 'classic'; }
    return r;
  };
  A.setSkin(BG.state.skin);

  /* ---------- Hourglass timer (C22, Future look) ----------
     Replaces the timer ring on Activity timer (AC-09/10) and Unlock running (UN-06/07). The glass is a rendered image
     (img/hourglass.webp: smeared iridescent chrome caps, thin beaded rods, dark clear wavy glass lit only by a coral rim,
     generated with Gemini; its backdrop was turned into transparency so it sits on any scene). The sand is drawn live over it, clipped to the glass: violet sand with a pink surface
     and coral edges drains from the top with a funnel dip, a pink-white heap grows in the bottom and a thin stream falls
     between them while the timer runs. When the activity timer is done a smiley squeezes out of the neck and floats in
     the bottom bulb. p is the share of the time that has passed (0 to 1). Coordinates are in the 420 × 700 image. */
  const HG = 'img/hourglass.webp?v=20261207235653', CX = 211, NECK = 340, FLOOR = 536, f1 = (v) => v.toFixed(1);
  /* the inside of the glass, right side only (mirrored about CX), traced from the render */
  const TOP_R = [[308, 148], [314, 170], [307, 190], [299, 210], [297, 230], [291, 250], [277, 270], [262, 290], [245, 310], [232, 325], [223, 335], [217, 340]];
  const BOT_R = [[217, 340], [225, 350], [240, 365], [262, 385], [282, 405], [293, 425], [297, 450], [306, 475], [316, 495], [311, 515], [300, 532]];
  const mir = (pts) => pts.map(([x, y]) => [2 * CX - x, y]);
  const curve = (P) => { let d = ''; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`; } return d; };
  const TOP = `M${TOP_R[0][0]} ${TOP_R[0][1]}${curve(TOP_R)}L${2 * CX - 217} ${NECK}${curve(mir(TOP_R).reverse())}Z`;
  const BOT = `M${BOT_R[0][0]} ${BOT_R[0][1]}${curve(BOT_R)}L${2 * CX - 300} 532${curve(mir(BOT_R).reverse())}Z`;
  const geo = (p) => {
    p = Math.max(0, Math.min(1, p || 0));
    const ty = NECK - 160 * Math.pow(1 - p, .55);         /* top level: the wide part drains slowly, the cone fast */
    const by = FLOOR - 48 * Math.pow(p, .9);              /* a low layer, so the bottom bulb stays open for the smiley */
    const peak = by - (p > 0 ? 8 + 16 * (1 - p) : 0);     /* the heap is tall while small, flatter as it fills */
    return { p, ty, by, peak };
  };
  const bell = (y, tip, w) => `L${CX - w} ${f1(y)}C${CX - w * .45} ${f1(y)} ${CX - w * .3} ${f1(tip)} ${CX} ${f1(tip)}C${CX + w * .3} ${f1(tip)} ${CX + w * .45} ${f1(y)} ${CX + w} ${f1(y)}`;
  const topD = (g) => g.p >= 1 ? 'M0 0' : `M80 ${f1(g.ty)}${bell(g.ty, g.ty + (g.p > 0 ? 12 : 0), 54)}L340 ${f1(g.ty)}L340 ${NECK + 10}L80 ${NECK + 10}Z`;
  const botD = (g) => g.p <= 0 ? 'M0 0' : `M80 560L80 ${f1(g.by)}${bell(g.by, g.peak, 74)}L340 ${f1(g.by)}L340 560Z`;
  const spark = (x, y, r) => `<path class="hg-spark" transform="translate(${x} ${y})" d="M0 ${-r}Q${r * .18} ${-r * .18} ${r} 0Q${r * .18} ${r * .18} 0 ${r}Q${-r * .18} ${r * .18} ${-r} 0Q${-r * .18} ${-r * .18} 0 ${-r}Z" fill="#FFE3EC"/>`;
  /* the smiley lives at the centre of the glass; CSS moves it: out of the neck, down into the bulb, then out of the
     glass towards you, ending big in front of the hourglass while the glass dims behind it */
  const smile = (u) => `<circle class="hg-neck" cx="${CX}" cy="${NECK}" r="7" fill="none" stroke="#FFD3E2" stroke-width="2.5"/>
  <circle class="hg-burst" cx="${CX}" cy="330" r="40" fill="none" stroke="#FFB27A" stroke-width="3"/>
  <g transform="translate(${CX} 330)"><g class="hg-smile"><g class="hg-bob">
    <circle class="hg-halo" r="40" fill="#FF7A2A" opacity=".55" filter="url(#${u}g)"/>
    <circle r="25" fill="url(#${u}o)"/>
    <ellipse cx="-7" cy="-14" rx="9.5" ry="5.2" fill="#fff" opacity=".32"/>
    <ellipse cx="-8.5" cy="-5" rx="2.6" ry="4.3" fill="#2D34E6"/><ellipse class="hg-wink" cx="8.5" cy="-5" rx="2.6" ry="4.3" fill="#2D34E6"/>
    <path d="M-13 5Q0 19 13 5" fill="none" stroke="#2D34E6" stroke-width="3.2" stroke-linecap="round"/>
  </g></g>${spark(-112, -70, 16)}${spark(118, -28, 11)}${spark(92, -104, 8)}${spark(-96, 64, 9)}</g>`;
  /* load the glass (and the Home head) as soon as the app starts, and keep a timer's hourglass hidden until the glass is
     fully decoded, then fade it in, so it never appears in pieces (C39) */
  let hgReady = typeof Image === 'undefined';
  if (!hgReady) {
    const pre = new Image(); pre.decoding = 'async'; pre.src = HG;
    const done = () => { if (hgReady) return; hgReady = true; document.querySelectorAll('.hg.hg-loading').forEach(n => n.classList.remove('hg-loading')); };
    (pre.decode ? pre.decode() : Promise.reject()).then(done, () => { if (pre.complete) done(); else { pre.addEventListener('load', done); pre.addEventListener('error', done); } });
    setTimeout(done, 4000); /* never stay hidden on a very slow connection */
    const head = new Image(); head.src = 'img/head-future.webp?v=20261207235653';
  }
  let hgN = 0;
  ui.hourglass = (p, inner, o) => {
    o = o || {}; const u = 'hg' + (++hgN), g = geo(p), w = o.width || BG.fit(168), h = Math.round(w * 640 / 420);
    /* "run" means the clock is running; the falling sand shows whenever it runs and there is sand left on top, even when the
       screen opened at 0:00 (C37: before, a freshly started timer never showed the stream) */
    const run = !!o.live && g.p < 1, live = run && g.p > 0;
    return `<div class="hg${hgReady ? '' : ' hg-loading'}${live ? ' hg-live' : ''}${o.paused ? ' hg-paused' : ''}${g.p >= 1 ? ' hg-done' : ''}${o.smile ? ' hg-smiles' : ''}"${run ? ' data-run="1"' : ''} style="--w:${w}px">
      <svg data-bind="${o.bind || 'hg'}" data-p="${g.p}" width="${w}" height="${h}" viewBox="0 16 420 640" role="img" aria-label="Hourglass, ${Math.round(g.p * 100)}% of the time has passed">
        <defs>
          <linearGradient id="${u}x" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
          <linearGradient id="${u}y" x1="0" y1="0" x2="0" y2="1"><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
          <mask id="${u}kx" maskUnits="userSpaceOnUse"><rect width="420" height="700" fill="url(#${u}x)"/></mask>
          <mask id="${u}ky" maskUnits="userSpaceOnUse"><rect width="420" height="700" fill="url(#${u}y)"/></mask>
          <clipPath id="${u}t"><path d="${TOP}"/></clipPath><clipPath id="${u}b"><path d="${BOT}"/></clipPath>
          <clipPath id="${u}c"><path d="${TOP}"/><path d="${BOT}"/></clipPath>
          <clipPath id="${u}ts"><path data-hg="tc" d="${topD(g)}"/></clipPath>
          <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB8CB"/><stop offset=".07" stop-color="#FF7FA2"/><stop offset=".2" stop-color="#6A66F6"/><stop offset=".58" stop-color="#4A40DC"/><stop offset=".86" stop-color="#8B5BF0"/><stop offset="1" stop-color="#FF8FB2"/></linearGradient>
          <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEAF2"/><stop offset=".45" stop-color="#FFB3CB"/><stop offset="1" stop-color="#E5679A"/></linearGradient>
          <radialGradient id="${u}o" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#FFC07A"/><stop offset=".45" stop-color="#FF7A22"/><stop offset="1" stop-color="#E2470C"/></radialGradient>
          <filter id="${u}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
          <filter id="${u}e" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
          <filter id="${u}p" x="-60%" y="-10%" width="220%" height="120%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <g mask="url(#${u}kx)"><g mask="url(#${u}ky)">
          <g class="hg-art"><image href="${HG}" width="420" height="700"/>
          <g class="hg-glow" filter="url(#${u}g)" style="mix-blend-mode:screen" opacity=".7">
            <path data-hg="tg" d="${topD(g)}" fill="#7A6BFF" clip-path="url(#${u}t)"/>
            <path data-hg="bg" d="${botD(g)}" fill="#FF9EC0" clip-path="url(#${u}b)"/>
          </g>
          <path data-hg="t" d="${topD(g)}" fill="url(#${u}s)" clip-path="url(#${u}t)" opacity=".95"/>
          <g clip-path="url(#${u}t)"><g clip-path="url(#${u}ts)"><path d="${TOP}" fill="none" stroke="#FF6F86" stroke-width="13" filter="url(#${u}e)" opacity=".95"/></g></g>
          <path data-hg="b" d="${botD(g)}" fill="url(#${u}h)" clip-path="url(#${u}b)" opacity=".96"/>
          <g class="hg-stream" data-hg="sg" style="--fall:${f1((g.p > 0 ? g.peak : FLOOR) - NECK)}px">
            <line data-hg="s0" x1="${CX}" y1="${NECK - 6}" x2="${CX}" y2="${f1(g.p > 0 ? g.peak : FLOOR)}" stroke="#FF8FAB" stroke-width="18" stroke-linecap="round" opacity=".5" filter="url(#${u}e)"/>
            <line data-hg="s" x1="${CX}" y1="${NECK - 6}" x2="${CX}" y2="${f1(g.p > 0 ? g.peak : FLOOR)}" stroke="#FFD3E2" stroke-width="3" stroke-linecap="round" opacity=".75"/>
            <line class="hg-flow" data-hg="s2" x1="${CX}" y1="${NECK - 6}" x2="${CX}" y2="${f1(g.p > 0 ? g.peak : FLOOR)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 18" opacity=".8"/>
            <ellipse class="hg-land" data-hg="land" cx="${CX}" cy="${f1(g.p > 0 ? g.peak : FLOOR)}" rx="22" ry="7" fill="#FFC2D6" filter="url(#${u}e)"/>
            <circle class="hg-neckglow" cx="${CX}" cy="${NECK}" r="9" fill="#FFE3EC" filter="url(#${u}e)"/>
            <g class="hg-grains" filter="url(#${u}p)">${[[0, 3.4, 0.66, 0], [-2.5, 2.6, 0.78, 0.4], [2, 3.0, 0.7, -0.3], [-1.2, 2.2, 0.84, 0.6], [1.6, 2.8, 0.62, -0.5], [-0.6, 3.2, 0.74, 0.2], [2.6, 2.4, 0.8, -0.6], [-2, 3.0, 0.68, 0.5], [0.8, 2.6, 0.76, -0.2], [-1.8, 2.2, 0.86, 0.3], [1.2, 3.4, 0.64, -0.4], [0, 2.8, 0.72, 0.1]].map(([x, r, d, dx], i) => `<circle class="hg-grain" cx="${CX + x}" cy="${NECK}" r="${r}" fill="#FFF6F9" style="--d:${d}s;--dx:${dx * 3}px;animation-delay:${(-i * d / 12 * 5 % d).toFixed(2)}s"/>`).join('')}</g>
          </g>
          <image href="${HG}" width="420" height="700" clip-path="url(#${u}c)" style="mix-blend-mode:screen" opacity=".28"/></g>
          ${o.smile ? smile(u) : ''}
        </g></g>
      </svg>
      <div class="hg-c">${inner}</div>
    </div>`;
  };
  /* draw one frame of sand at p */
  const hgDraw = (svg, p) => {
    const g = geo(p), q = (k) => svg.querySelector(`[data-hg="${k}"]`);
    const t = topD(g), b = botD(g), end = f1(g.p > 0 ? g.peak : FLOOR);
    [['t', t], ['tg', t], ['tc', t], ['b', b], ['bg', b]].forEach(([k, d]) => { const n = q(k); if (n) n.setAttribute('d', d); });
    ['s0', 's', 's2'].forEach(k => { const n = q(k); if (n) n.setAttribute('y2', end); });
    const land = q('land'); if (land) land.setAttribute('cy', end);
    const sg = q('sg'); if (sg) sg.style.setProperty('--fall', `${f1(end - NECK)}px`);
    const box = svg.parentNode; if (box && box.dataset.run) box.classList.toggle('hg-live', g.p > 0 && g.p < 1);
    svg.dataset.p = g.p; svg._at = (typeof performance !== 'undefined' ? performance.now() : 0);
  };
  ui.hgDraw = hgDraw; /* the landing page drives its own looping hourglass with it */
  const hgFinish = (svg) => { const box = svg.parentNode; if (box && !box.classList.contains('hg-done')) { box.classList.remove('hg-live'); box.classList.add('hg-done'); } };
  /* per tick (core tickBind): glide the sand from where it is to the new level over one tick (1 s), so it never steps */
  ui.hgSet = (svg, p) => {
    const to = Math.max(0, Math.min(1, p || 0)), from = Number(svg.dataset.p || 0);
    svg.setAttribute('aria-label', `Hourglass, ${Math.round(to * 100)}% of the time has passed`);
    if (BG.state.reduceMotion || typeof requestAnimationFrame === 'undefined' || Math.abs(to - from) < 1e-4) { hgDraw(svg, to); if (to >= 1) hgFinish(svg); return; }
    /* frames paused (background tab, low-power mode): no frame has drawn for a while, so draw this tick's level directly */
    if (svg._raf && performance.now() - (svg._at || 0) > 700) { cancelAnimationFrame(svg._raf); svg._raf = 0; svg._hg = null; hgDraw(svg, to); if (to >= 1) hgFinish(svg); return; }
    svg._hg = { from, to, t0: performance.now() };
    /* if frames are paused (background tab, low-power mode), still land on the newest level once the tick is over */
    const mine = svg._hg;
    setTimeout(() => { if (svg._hg !== mine) return; if (svg._raf) { cancelAnimationFrame(svg._raf); svg._raf = 0; } if (Number(svg.dataset.p) !== mine.to) { hgDraw(svg, mine.to); if (mine.to >= 1) hgFinish(svg); } }, 1150);
    if (svg._raf) return;
    const step = (now) => {
      const a = svg._hg; if (!a || !document.body.contains(svg)) { svg._raf = 0; return; }
      const k = Math.min(1, (now - a.t0) / 1000);
      hgDraw(svg, a.from + (a.to - a.from) * k);
      if (k < 1) svg._raf = requestAnimationFrame(step);
      else { svg._raf = 0; if (a.to >= 1) hgFinish(svg); }
    };
    svg._raf = requestAnimationFrame(step);
  };
})();
