/* Brainglow illustration kit: original vector art, drawn in code.
   Style: smooth, rounded, softly shaded shapes on skies that follow the time of day, inspired by the soft character worlds of
   companion apps, but with Brainglow's own subject: a dark brain filled with small bulbs that light as offline time is earned, turning pink when all 45 are lit. */
(function () {
  let uid = 0;
  const U = () => 'a' + (++uid);
  const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- UI icon set (24px grid, 1.9 stroke) ---------- */
  const P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
    jar: 'M8 3h8M9 3v3.2M15 3v3.2M7.6 8C5.9 9 5 10.6 5 12.4V18a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5.6c0-1.8-.9-3.4-2.6-4.4zM10 14.5h.01M13.5 12.5h.01M12.5 17h.01',
    chart: 'M4 20V11M10 20V5M16 20v-6M21 20H3',
    gear: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3 1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8 1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
    back: 'M15 18l-6-6 6-6', close: 'M18 6 6 18M6 6l12 12', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M20 6 9 17l-5-5',
    chev: 'M9 18l6-6-6-6', down: 'M6 9l6 6 6-6',
    lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11', unlock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 6.6-1.6',
    play: 'M8 5v14l11-7z', pause: 'M9 5v14M15 5v14', stop: 'M7 7h10v10H7z',
    info: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM12 16v-4.5M12 8h.01',
    warn: 'M10.3 4 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0zM12 9.5v4M12 17h.01',
    bell: 'M18 8.5a6 6 0 0 0-12 0c0 6.5-3 8.5-3 8.5h18s-3-2-3-8.5M13.7 21a2 2 0 0 1-3.4 0',
    moon: 'M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7z',
    sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    shield: 'M12 21.5s7.5-3.8 7.5-9.5V5.5L12 2.5 4.5 5.5V12c0 5.7 7.5 9.5 7.5 9.5z',
    user: 'M19.5 21v-1.8a4 4 0 0 0-4-4h-7a4 4 0 0 0-4 4V21M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    clock: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM12 7v5l3.5 2',
    pencil: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    archive: 'M20.5 8v12.5h-17V8M1.5 3.5h21V8h-21zM10 12h4',
    refresh: 'M21 4v6h-6M3 20v-6h6M5 9.5A7.5 7.5 0 0 1 18.4 7L21 10M3 14l2.6 3A7.5 7.5 0 0 0 19 14.5',
    eye: 'M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    star: 'M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
    export: 'M12 3v12M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    heart: 'M20.8 5.6a5.4 5.4 0 0 0-7.7 0L12 6.7l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.8-8.7a5.4 5.4 0 0 0 0-7.7z',
    hand: 'M12 3.5v8M8.5 6v6M15.5 5v7M19 8v6.5a7 7 0 0 1-7 7 7 7 0 0 1-6.3-4L3.5 13a1.6 1.6 0 0 1 2.7-1.6L8.5 14',
    help: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM9.2 9a2.9 2.9 0 0 1 5.6 1c0 2-2.8 2.7-2.8 4.4M12 17.5h.01',
    doc: 'M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8zM14 2.5V8h5.5M8.5 13h7M8.5 17h5',
    phone: 'M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11 18.5h2',
    wifioff: 'M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 5.2-2.6M16.7 10.6A10 10 0 0 1 19 12.6M1.5 9a15 15 0 0 1 4.4-2.8M12 20h.01',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20.5c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.6c1.9.9 3 2.9 3 5.9',
    trash: 'M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5a2 2 0 0 0 2 1.8h7a2 2 0 0 0 2-1.8L18.5 7M9 7V4.5h6V7',
    eyeoff: 'M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c5.5 0 9 5.5 10 7-.5.8-1.6 2.4-3.2 3.9M6.6 6.6C4.4 8 2.9 10.2 2 12c1 1.5 4.5 7 10 7 1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2',
    send: 'M21 3 10 14M21 3l-7 18-4-7-7-4z',
    link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2',
    faceid: 'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v3.5h-1M9.5 16a4 4 0 0 0 5 0',
    mail: 'M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5zM3.5 6l8.5 7 8.5-7',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    cloud: 'M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6-1A4.5 4.5 0 0 0 7 18.5z',
    download: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
  };
  function icon(name, cls) {
    return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[name] || P.info}"/></svg>`;
  }

  /* ---------- scenes: the activity picks the place, the clock picks the light ----------
     Morning 5:00–10:59, day 11:00–16:59, evening 17:00–19:59, night 20:00–4:59 (phone's local time).
     Clean skies: the gradient shows the time, with only a small orange sun with rays (morning, day, evening) or a small crescent moon (night) and no clouds.
     Faint stars appear only at night. */
  const TODS = ['morning', 'day', 'evening', 'night'];
  const todAt = (d) => { const h = (d || new Date()).getHours(); return h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'evening' : 'night'; };
  let TOD = todAt();
  const LIGHT = {
    morning: { sky: [['0', '#2C5C9A'], ['.5', '#4B72B4'], ['.72', '#7E92C4'], ['.86', '#F0C29A'], ['1', '#FBE3B0']],
      hills: ['#86AFAE', '#4E8A6E', '#3A775C', '#9AD0A8'], ground: '#24523E', trees: ['#8CCB9C', '#3F8662'], far: .8,
      stars: 0, cloud: '#FFF0DC', sun: '#FFF6DA', glow: '#FFE09A', trail: '#D9C29E', grass: '#9AD3AE' },
    day: { sky: [['0', '#1C5A9E'], ['.5', '#2E73BA'], ['.78', '#4A8CCB'], ['.92', '#86BFE6'], ['1', '#B6DDF3']],
      hills: ['#7DB5CC', '#4E9E6E', '#3A8A5C', '#A6DEB2'], ground: '#28684A', trees: ['#9BD3A4', '#4E9670'], far: .85,
      stars: 0, cloud: '#FFFFFF', sun: '#FFFBE8', glow: '#FFF0B0', trail: '#E6D6AE', grass: '#A6E0B8' },
    evening: { sky: [['0', '#1B3456'], ['.38', '#3F4F88'], ['.6', '#82629A'], ['.78', '#E0837A'], ['.9', '#F4AE7E']],
      hills: ['#6F78A8', '#3F7C6B', '#2C6551', '#64A786'], ground: '#1B4A3B', trees: ['#6CB08F', '#2D6A55'], far: .8,
      stars: 0, cloud: '#EFA0A0', sun: '#FFC98A', glow: '#FF9450', trail: '#B99C86', grass: '#7FC29A' },
    night: { sky: [['0', '#0E1C2A'], ['.5', '#1B2F45'], ['1', '#2C3F5E']],
      hills: ['#1F4A50', '#173B3A', '#10302C', '#3C7A6A'], ground: '#0A1F1C', trees: ['#2F6E5C', '#173F35'], far: 1,
      stars: 50, cloud: null, sun: '#FFF4DA', glow: '#FFE3A8', trail: '#3F5A55', grass: '#4F8F74' },
  };
  const stopsOf = (L) => L.sky.map(([off, c]) => `<stop offset="${off}" stop-color="${c}"/>`).join('');
  function stars(n, seed, maxY, opacity) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = r() * 366, y = r() * maxY, rad = r() < .15 ? 1.6 : .9 + r() * .5;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${(opacity * (.4 + r() * .6)).toFixed(2)}"/>`;
    }
    return s;
  }
  /* a small sun or moon, kept small so the brain stays the only big object in the sky.
     Sun: an orange disc with short rounded rays (warmer as the day goes on). Moon: a crescent cut with a mask. */
  const SUN_CORE = { morning: '#FFB547', day: '#FFA531', evening: '#FF8A3D' };
  function orb(t, L, u, x, y, r) {
    if (t === 'night') {
      const g = r * 3;
      const defs = `<radialGradient id="og${u}"><stop offset="0" stop-color="${L.sun}" stop-opacity=".55"/><stop offset=".45" stop-color="${L.glow}" stop-opacity=".12"/><stop offset="1" stop-color="${L.glow}" stop-opacity="0"/></radialGradient>
        <mask id="om${u}" maskUnits="userSpaceOnUse"><rect x="${x - r - 2}" y="${y - r - 2}" width="${2 * r + 4}" height="${2 * r + 4}" fill="#fff"/><circle cx="${(x + r * .45).toFixed(1)}" cy="${(y - r * .3).toFixed(1)}" r="${(r * .88).toFixed(1)}" fill="#000"/></mask>`;
      return { defs, art: `<circle cx="${x}" cy="${y}" r="${g}" fill="url(#og${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${L.sun}" mask="url(#om${u})"/>` };
    }
    const core = SUN_CORE[t] || SUN_CORE.day, g = r * 3;
    const defs = `<radialGradient id="og${u}"><stop offset="0" stop-color="${core}" stop-opacity=".55"/><stop offset=".45" stop-color="${L.glow}" stop-opacity=".22"/><stop offset="1" stop-color="${L.glow}" stop-opacity="0"/></radialGradient>
        <radialGradient id="oc${u}" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#FFE29A"/><stop offset="1" stop-color="${core}"/></radialGradient>`;
    let rays = '';
    for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4, c = Math.cos(an), sn = Math.sin(an), a1 = r + 4, a2 = r + 9;
      rays += `M${(x + c * a1).toFixed(1)} ${(y + sn * a1).toFixed(1)}L${(x + c * a2).toFixed(1)} ${(y + sn * a2).toFixed(1)}`;
    }
    return { defs, art: `<circle cx="${x}" cy="${y}" r="${g}" fill="url(#og${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#oc${u})"/><path d="${rays}" stroke="${core}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` };
  }
  function tree(x, y, s, c1, c2) {
    const u = U();
    return `<g transform="translate(${x} ${y}) scale(${s})"><defs><radialGradient id="t${u}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
      <rect x="-3" y="-6" width="6" height="26" rx="3" fill="#3B2F2A" opacity=".8"/><ellipse cx="0" cy="-24" rx="20" ry="24" fill="url(#t${u})"/><ellipse cx="-7" cy="-33" rx="7" ry="5" fill="#fff" opacity=".18"/></g>`;
  }
  function grass(y, c) {
    const r = rnd(5); let g = '';
    for (let i = 0; i < 26; i++) { const x = r() * 366, h = 8 + r() * 10; g += `<path d="M${x.toFixed(1)} ${y + r() * 160} q2 -${h.toFixed(1)} 5 -${(h * 1.2).toFixed(1)}" stroke="${c}" stroke-width="2" fill="none" opacity="${(.25 + r() * .3).toFixed(2)}" stroke-linecap="round"/>`; }
    return g;
  }
  /* open hills: Home (low horizon), activity hills, and the walking trail */
  function scene(opts) {
    const o = Object.assign({ plateau: 600, trail: false }, opts || {});
    const t = TOD, L = LIGHT[t], u = U(), p = o.plateau, H = L.hills;
    const warm = t === 'night' ? '' : `<ellipse cx="183" cy="${p - 50}" rx="340" ry="130" fill="${L.glow}" opacity="${t === 'day' ? .12 : .26}"/>`;
    /* low left in the morning, high right by day, low right in the evening, high right at night: beside the brain, never behind text.
       Placed so the rays stay at least ~26 pt clear of the biggest brain (Home, 300 pt), measured against the brain outline */
    /* kept below the top 120 pt so phone screens (which crop the sky's top edge) never put it behind the top buttons */
    /* onboarding uses the 'calm' scene: the same sky and hills with no sun or moon, so nothing competes with the words */
    const sun = o.orb === false ? { defs: '', art: '' } : t === 'night' ? orb(t, L, u, 340, 232, 10) : t === 'day' ? orb(t, L, u, 338, 252, 12) : t === 'morning' ? orb(t, L, u, 30, 300, 12) : orb(t, L, u, 330, 296, 12);
    const trail = !o.trail ? '' : `<path d="M118 820C150 ${p + 150} 226 ${p + 76} 196 ${p + 10}L206 ${p + 10}C242 ${p + 78} 200 ${p + 156} 236 820Z" fill="${L.trail}" opacity=".5"/>`;
    return `<svg viewBox="0 0 366 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-tod="${t}">
      <defs>
        <linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1">${stopsOf(L)}</linearGradient>
        <linearGradient id="hf${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H[2]}"/><stop offset="1" stop-color="${L.ground}"/></linearGradient>
        ${sun.defs}
      </defs>
      <rect width="366" height="820" fill="url(#sk${u})"/>
      ${L.stars ? stars(L.stars, 11, 520, .75) : ''}
      ${warm}${sun.art}
      <path d="M-20 ${p - 70} C40 ${p - 120} 120 ${p - 110} 180 ${p - 80} C240 ${p - 50} 300 ${p - 130} 390 ${p - 100} V900 H-20Z" fill="${H[0]}" opacity="${L.far}"/>
      <path d="M-20 ${p - 10} C60 ${p - 60} 130 ${p - 40} 200 ${p - 20} C270 ${p} 330 ${p - 50} 390 ${p - 30} V900 H-20Z" fill="${H[1]}"/>
      <path d="M-20 ${p + 40} C70 ${p - 6} 150 ${p - 14} 200 ${p} C260 ${p + 14} 330 ${p - 10} 390 ${p + 20} V900 H-20Z" fill="url(#hf${u})"/>
      <path d="M-20 ${p + 40} C70 ${p - 6} 150 ${p - 14} 200 ${p} C260 ${p + 14} 330 ${p - 10} 390 ${p + 20}" stroke="${H[3]}" stroke-width="3" fill="none" opacity=".7"/>
      ${trail}
      ${tree(40, p - 46, .8, L.trees[0], L.trees[1])}
      ${tree(322, p - 34, 1, L.trees[0], L.trees[1])}
      ${tree(345, p - 20, .62, L.trees[0], L.trees[1])}
      ${grass(p + 26, L.grass)}</svg>`;
  }

  /* reading nook: the window shows the sky for the time of day; the lamp is on in the evening and at night */
  function room() {
    const t = TOD, L = LIGHT[t], u = U(), lamp = t === 'evening' || t === 'night';
    const W = { morning: ['#3A4F78', '#4A4A72', '#34355A'], day: ['#3C5680', '#47557E', '#373D62'], evening: ['#2E3A5E', '#3D3A5C', '#2A2742'], night: ['#1E2944', '#2A2946', '#1E1C32'] }[t];
    const sun = t === 'night' ? orb(t, L, u, 238, 214, 8) : t === 'day' ? orb(t, L, u, 240, 206, 9) : t === 'morning' ? orb(t, L, u, 118, 330, 9) : orb(t, L, u, 250, 336, 9);
    const winStars = L.stars ? `<g clip-path="url(#wc${u})">${stars(18, 3, 330, .75).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${(70 + Number(x) * 226 / 366).toFixed(1)}"`).replace(/cy="([\d.]+)"/g, (m, y) => `cy="${(150 + Number(y)).toFixed(1)}"`)}</g>` : '';
    return `<svg viewBox="0 0 366 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-tod="${t}"><defs>
      <linearGradient id="w${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${W[0]}"/><stop offset="1" stop-color="${W[1]}"/></linearGradient>
      <linearGradient id="win${u}" x1="0" y1="0" x2="0" y2="1">${stopsOf(L)}</linearGradient>
      <radialGradient id="lamp${u}" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#FFD98A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
      <clipPath id="wc${u}"><rect x="70" y="150" width="226" height="270" rx="113"/></clipPath>${sun.defs}</defs>
      <rect width="366" height="820" fill="url(#w${u})"/>
      <rect x="70" y="150" width="226" height="270" rx="113" fill="url(#win${u})"/>
      <g clip-path="url(#wc${u})">${winStars}${sun.art}
        <path d="M70 360 C130 330 220 340 296 360 V420 H70Z" fill="${L.hills[1]}" opacity=".95"/></g>
      ${lamp ? '' : `<path d="M74 430 L292 430 L340 720 L26 720Z" fill="${L.sun}" opacity=".07"/>`}
      <rect x="62" y="414" width="242" height="16" rx="8" fill="#5A4636"/>
      <path d="M64 150 h28 v270 h-28z" fill="#7A5E86" opacity=".7"/><path d="M274 150 h28 v270 h-28z" fill="#7A5E86" opacity=".7"/>
      <rect x="0" y="600" width="366" height="220" fill="${W[2]}"/>
      <ellipse cx="183" cy="640" rx="200" ry="40" fill="#fff" opacity=".06"/>
      <g transform="translate(40 470)"><rect width="18" height="130" rx="3" fill="#3B3150"/><rect x="18" y="20" width="16" height="110" rx="3" fill="#E59E8E"/><rect x="34" y="8" width="14" height="122" rx="3" fill="#63C3A0"/><rect x="48" y="30" width="18" height="100" rx="3" fill="#F6C99B"/></g>
      <g transform="translate(290 500)"><path d="M0 100 Q-6 40 14 0 Q22 40 20 100Z" fill="#3F8862"/><path d="M20 100 Q30 30 50 10 Q44 60 34 100Z" fill="#5AA176"/><rect x="-6" y="96" width="44" height="40" rx="8" fill="#C98E5A"/></g>
      ${lamp ? `<circle cx="300" cy="110" r="150" fill="url(#lamp${u})"/>` : ''}
    </svg>`;
  }
  /* calm lake: sky, a small sun or moon with a faint reflection, and water follow the time of day */
  function lake() {
    const t = TOD, L = LIGHT[t], u = U();
    const WATER = { morning: ['#6A7DB4', '#24395E'], day: ['#3E82C2', '#17426C'], evening: ['#3D4E85', '#16263E'], night: ['#1A2F4D', '#0A1626'] }[t];
    const [bx, by] = t === 'night' ? [110, 180] : t === 'day' ? [120, 150] : t === 'morning' ? [64, 300] : [300, 300];
    const sun = orb(t, L, u, bx, by, t === 'night' ? 10 : 12);
    const SHORE = { morning: '#4D6E8A', day: '#3F7A6A', evening: '#2B4A55', night: '#16303A' }[t];
    return `<svg viewBox="0 0 366 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-tod="${t}"><defs>
      <linearGradient id="s${u}" x1="0" y1="0" x2="0" y2="1">${stopsOf(L)}</linearGradient>
      <linearGradient id="l${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WATER[0]}"/><stop offset="1" stop-color="${WATER[1]}"/></linearGradient>${sun.defs}</defs>
      <rect width="366" height="470" fill="url(#s${u})"/>${L.stars ? stars(34, 21, 360, .75) : ''}${sun.art}
      <path d="M-10 470 C60 430 120 440 190 455 C260 470 320 430 380 450 V480 H-10Z" fill="${SHORE}"/>
      <rect y="470" width="366" height="350" fill="url(#l${u})"/>
      <rect x="${bx - 6}" y="482" width="12" height="120" rx="6" fill="${L.sun}" opacity=".12"/>
      <path d="M70 540h80M210 580h60M120 620h50" stroke="#fff" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="270" cy="640" rx="34" ry="9" fill="#3F8862"/><ellipse cx="60" cy="700" rx="26" ry="7" fill="#3F8862"/><circle cx="276" cy="634" r="7" fill="#F6C1CF"/>
      <path d="M330 470 q-4 -60 4 -100 M342 470 q2 -50 -6 -84 M20 470 q4 -50 -2 -80" stroke="#1E3E3A" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  /* Home is open sky over low hills; old scene names map onto the places so the catalogue keeps working */
  const SCENES = { deep: () => scene({ plateau: 712 }), calm: () => scene({ plateau: 712, orb: false }), calmnight: () => { const keep = TOD; TOD = 'night'; try { return scene({ plateau: 712, orb: false }); } finally { TOD = keep; } }, hills: () => scene(), path: () => scene({ plateau: 640, trail: true }), room, lake };
  ['dusk', 'night', 'golden'].forEach(k => { SCENES[k] = SCENES.hills; });
  const sceneAt = (k, t) => { const keep = TOD; TOD = TODS.includes(t) ? t : keep; try { return SKIN === 'future' ? voidScene(k === 'calmnight' ? 'night' : TOD) : (SCENES[k] || SCENES.hills)(); } finally { TOD = keep; } };

  /* ambient twinkling stars (HTML layer over a scene) */
  function ambient(n, seed) {
    const r = rnd(seed || 9); let s = '<div class="ambient" aria-hidden="true">';
    for (let i = 0; i < n; i++) {
      s += `<i style="left:${(r() * 92 + 2).toFixed(1)}%;top:${(r() * 70 + 15).toFixed(1)}%;--d:${(6 + r() * 6).toFixed(1)}s;--dl:-${(r() * 8).toFixed(1)}s;--dx:${((r() - .5) * 40).toFixed(0)}px;--dy:${(-10 - r() * 30).toFixed(0)}px;transform:scale(${(.6 + r() * .6).toFixed(2)})"></i>`;
    }
    return s + '</div>';
  }

  /* ---------- category badges (64px) ---------- */
  const CATS = {
    focus: { bg: ['#DCE8FF', '#B5CBF5'], art: '<path d="M14 22 L32 27 L50 22 L50 46 L32 51 L14 46Z" fill="#fff"/><path d="M32 27V51" stroke="#C7D3EA" stroke-width="2"/><path d="M14 22 L32 27 L50 22" fill="none" stroke="#3E6FD1" stroke-width="4" stroke-linejoin="round"/><rect x="18" y="14" width="28" height="6" rx="3" fill="#F0A92B"/>' },
    calm: { bg: ['#E9E2FF', '#C9BDF4'], art: '<path d="M32 48 C20 44 14 34 16 24 C24 26 30 32 32 40 C34 32 40 26 48 24 C50 34 44 44 32 48Z" fill="#9C84E0"/><path d="M32 48 C27 40 27 26 32 16 C37 26 37 40 32 48Z" fill="#C2B2F5"/><ellipse cx="32" cy="50" rx="16" ry="3" fill="#7FB49A" opacity=".7"/>' },
    move: { bg: ['#DDF5E8', '#AEE3C6'], art: '<path d="M12 40 C16 30 22 26 28 27 L36 30 C40 32 46 33 50 36 C54 39 53 46 48 46 H16 C12 46 11 43 12 40Z" fill="#2B8A66"/><path d="M12 42 H52" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 30l3 6M31 31l3 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' },
    rest: { bg: ['#DDE3F3', '#AFBCDD'], art: '<path d="M44 38A14 14 0 1 1 30 20a11 11 0 0 0 14 18z" fill="#F6D27A"/><rect x="12" y="40" width="40" height="10" rx="5" fill="#fff"/><circle cx="46" cy="18" r="2" fill="#fff"/><circle cx="18" cy="16" r="1.5" fill="#fff"/>' },
    home: { bg: ['#FFE7D6', '#F8C7A6'], art: '<rect x="16" y="28" width="32" height="18" rx="6" fill="#E07A4F"/><rect x="12" y="26" width="40" height="6" rx="3" fill="#C9603A"/><path d="M24 22 q2 -6 0 -10 M32 22 q2 -6 0 -10 M40 22 q2 -6 0 -10" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".9"/>' },
    people: { bg: ['#FFE0E8', '#F6B6C8'], art: '<rect x="12" y="26" width="18" height="20" rx="5" fill="#fff"/><path d="M30 31 q6 0 6 5 t-6 5" stroke="#fff" stroke-width="3" fill="none"/><rect x="34" y="26" width="18" height="20" rx="5" fill="#E86C8E"/><path d="M24 18 c-2 -4 -8 -2 -6 2 l6 6 6 -6 c2 -4 -4 -6 -6 -2z" fill="#E86C8E" transform="translate(9 -6) scale(.9)"/>' },
    create: { bg: ['#FFF0CC', '#F7D58A'], art: '<path d="M18 46 C10 40 12 24 26 18 C40 12 54 22 50 34 C48 40 40 36 38 42 C36 48 26 52 18 46Z" fill="#fff"/><circle cx="24" cy="30" r="4" fill="#E86C8E"/><circle cx="32" cy="23" r="4" fill="#3E6FD1"/><circle cx="42" cy="26" r="4" fill="#2B8A66"/><circle cx="26" cy="40" r="4" fill="#F0A92B"/>' },
    custom: { bg: ['#E7ECE5', '#C9D4C8'], art: '<path d="M32 16l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#F0A92B"/><circle cx="46" cy="44" r="4" fill="#fff"/>' },
  };
  function cat(id, size) {
    const c = CATS[id] || CATS.custom, u = U(), s = size || 44;
    if (SKIN === 'future') return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="c${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C2350"/><stop offset="1" stop-color="#0A0E22"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#c${u})"/><rect x=".5" y=".5" width="63" height="63" rx="17.5" fill="none" stroke="rgba(255,255,255,.16)"/>${c.art}</svg>`;
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="c${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg[0]}"/><stop offset="1" stop-color="${c.bg[1]}"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#c${u})"/>${c.art}</svg>`;
  }

  /* ---------- generic app tiles (no brand marks) ---------- */
  const APPS = {
    Instagram: ['linear-gradient(135deg,#7A4BD8,#E0457B 55%,#F6A23A)', 'I'], YouTube: ['#D93A35', 'Y'], Reddit: ['#EE6522', 'R'], X: ['#20262B', 'X'],
    Snapchat: ['#F4CF2E', 'S', '#2A2412'], Games: ['linear-gradient(135deg,#4F5BD5,#7C8CF2)', 'G'], Messages: ['#34C759', 'M'], Phone: ['#30B05A', 'P'], Maps: ['#4D8EF0', 'M'], Bank: ['#2F5D8A', 'B'], WhatsApp: ['#25A35A', 'W'], Slack: ['#5B2E6E', 'S'],
  };
  function app(name, opts) {
    const o = opts || {}; const a = APPS[name] || ['#607068', name[0]];
    return `<span class="appic ${o.sm ? 'sm' : ''}" style="background:${a[0]};color:${a[2] || '#fff'}" aria-hidden="true">${a[1]}${o.locked ? `<span class="lk">${icon('lock')}</span>` : ''}</span>`;
  }

  /* ---------- concept B: the glass mind ---------- */
  function brain(opts) {
    const o = Object.assign({ level: 1, size: 240, still: false }, opts || {});
    const u = U(); const lv = Math.max(0, Math.min(1, o.level));
    const r = rnd(41); const cols = ['#FFD66B', '#7FD8B6', '#8FB3FF', '#F59AC0', '#C3A6FF', '#FFB27A'];
    let sparks = '';
    const n = Math.round(lv * 54);
    for (let i = 0; i < 54; i++) {
      const x = 52 + r() * 116, y = 52 + r() * 92, c = cols[i % cols.length], rr = 2.6 + r() * 2.6;
      const d = (2 + r() * 2).toFixed(2), dl = (r() * 3).toFixed(2);
      if (i < n) sparks += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="${o.still ? '' : 'ff-move'}" style="--m:${(4 + r() * 4).toFixed(1)}s;--dl:-${dl}s;--fx:${((r() - .5) * 10).toFixed(1)}px;--fy:${((r() - .5) * 10).toFixed(1)}px"><circle r="${(rr * 2.4).toFixed(1)}" fill="${c}" opacity=".2"/><circle r="${rr.toFixed(1)}" fill="${c}" class="${o.still ? '' : 'ff'}" style="--d:${d}s;--dl:-${dl}s"/></g></g>`;
    }
    const outline = 'M66 42C46 42 32 58 36 76C20 84 20 110 36 118C32 138 48 154 68 150C76 166 102 170 114 156C126 170 154 168 162 152C184 156 200 140 196 120C212 110 212 86 196 78C200 58 184 42 164 46C156 30 132 26 118 38C106 26 80 28 66 42Z';
    const grey = 1 - lv;
    return `<svg width="${o.size}" height="${Math.round(o.size * .82)}" viewBox="0 0 232 190" role="img" aria-label="Mind at ${Math.round(lv * 100)} percent colour">
      <defs>
        <radialGradient id="bf${u}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#E9F4FF"/><stop offset=".6" stop-color="#B9CCF6"/><stop offset="1" stop-color="#8EA6E6"/></radialGradient>
        <radialGradient id="bg${u}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#E5E7E6"/><stop offset="1" stop-color="#A9AFAC"/></radialGradient>
        <radialGradient id="ba${u}"><stop offset="0" stop-color="#C8D8FF" stop-opacity=".7"/><stop offset="1" stop-color="#C8D8FF" stop-opacity="0"/></radialGradient>
        <clipPath id="bc${u}"><path d="${outline}"/></clipPath>
      </defs>
      <ellipse cx="116" cy="100" rx="120" ry="96" fill="url(#ba${u})" opacity="${(lv * .9).toFixed(2)}"/>
      <path d="${outline}" fill="url(#bf${u})" opacity="${(.35 + lv * .45).toFixed(2)}"/>
      <path d="${outline}" fill="url(#bg${u})" opacity="${(grey * .75).toFixed(2)}"/>
      <g clip-path="url(#bc${u})">${sparks}</g>
      <path d="${outline}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>
      <path d="M116 44C110 76 122 108 114 152M66 70C80 74 88 86 86 100M164 70C150 76 144 88 148 102M58 106C64 120 62 132 70 142M174 106C168 120 170 132 162 142" stroke="#fff" stroke-opacity=".55" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M58 64Q54 80 60 96" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- the Brainglow mind: a dark brain filled with 45 small bulbs (1 bulb = 2 min of glow, 90 min = all 45) ----------
     Positions sit on a hex grid inside the outline, listed in lighting order: glow spreads from the centre outwards. */
  const OUTLINE = 'M70 46C48 46 33 63 37 83C19 92 19 121 37 130C33 152 51 170 73 166C82 184 111 188 124 172C137 188 168 186 177 168C201 172 219 155 215 133C233 122 233 95 215 87C219 65 201 47 179 51C170 34 144 29 128 43C115 29 86 31 70 46Z';
  const GRID = [[128.8,113.5],[107.2,113.5],[118,94.8],[139.6,94.8],[150.4,113.5],[161.2,94.8],[139.6,132.2],[96.4,94.8],[85.6,113.5],[118,132.2],[161.2,132.2],[96.4,132.2],[128.8,76.1],[172,113.5],[150.4,76.1],[107.2,76.1],[74.8,94.8],[128.8,150.9],[85.6,76.1],[74.8,132.2],[182.8,132.2],[182.8,94.8],[139.6,57.4],[118,57.4],[172,76.1],[150.4,150.9],[107.2,150.9],[85.6,150.9],[193.6,113.5],[64,113.5],[74.8,57.4],[172,150.9],[161.2,57.4],[64,76.1],[204.4,94.8],[96.4,57.4],[193.6,150.9],[193.6,76.1],[139.6,169.6],[96.4,169.6],[53.2,94.8],[64,150.9],[53.2,132.2],[42.4,113.5],[215.2,113.5]];
  const BULBS = (() => { const r = rnd(29); return GRID.map(([x, y]) => [+(x + (r() - .5) * 1.6).toFixed(1), +(y + (r() - .5) * 1.6).toFixed(1)]); })();
  const GLASS = 'M-2.3 2.2C-2.3 .4 -4.8 -1.2 -4.8 -4.6A4.8 4.8 0 1 1 4.8 -4.6C4.8 -1.2 2.3 .4 2.3 2.2Z';
  /* ---------- brain styles (C19): earned and seasonal looks. Same 45 bulbs and rules; only colour and light change.
     shell: glass body (light → dark); fold, edge: line colours; bulbs: one or more lit-glass ramps; halo, aura: glow;
     inner: light inside the glass; full: the bloom when all 45 are lit (pink for Classic). */
  const STYLES = {
    classic: { name: 'Classic', shell: ['#454D80', '#2A3058', '#181C36'], fold: '#5A64A0', edge: '#8F9BE0', bulbs: [['#FFFDF0', '#FFE08A', '#F3AE33', '#FFE9A8']], halo: ['#FFE7A1', '#FFC24D', '#F0A92B'], aura: ['#FFD98A', '#F0A92B'], inner: '#FFC861', full: ['#FFDCE7', '#F5A2BF', '#D66A93', '#C4507C', '#FFE4EE'] },
    aurora: { name: 'Aurora', shell: ['#2F5E78', '#1A3653', '#0D1B31'], fold: '#3F8199', edge: '#8FF0DE', bulbs: [['#F4FFFB', '#A6F4D6', '#36C79E', '#C9FFEC'], ['#F7F2FF', '#CDB8FF', '#8A6CF0', '#E4D8FF']], halo: ['#C9FFEC', '#5FE0B8', '#1FA88A'], aura: ['#B7F5E3', '#7A8CF0'], inner: '#7FF0D0', full: ['#E2FFF6', '#8FE9D0', '#4C9FC7', '#3C7FA8', '#E6FFFA'] },
    ember: { name: 'Ember', shell: ['#6B3447', '#3E1C2C', '#21101A'], fold: '#8B4B5F', edge: '#F0A08A', bulbs: [['#FFF6EC', '#FFB57E', '#EE6A3A', '#FFD3B2']], halo: ['#FFD3B2', '#FF8A4C', '#E0522A'], aura: ['#FFC09A', '#F0703F'], inner: '#FF9A5C', full: ['#FFE6D6', '#FFAA7A', '#E2603A', '#B9452A', '#FFE9DC'] },
    constellation: { name: 'Constellation', shell: ['#232A4A', '#141934', '#080B1C'], fold: '#313B6A', edge: '#B4C0FF', bulbs: [['#FFFFFF', '#E6ECFF', '#A9B8FF', '#FFFFFF']], halo: ['#FFFFFF', '#C3CEFF', '#7F93FF'], aura: ['#DDE4FF', '#8C9CFF'], inner: '#C7D2FF', full: ['#F1F4FF', '#B9C5FF', '#6F7FE0', '#5664C0', '#FFFFFF'] },
    twin: { name: 'Twin', shell: ['#3E4380', '#272B5A', '#161937'], fold: '#5560A8', edge: '#F2B7D0', bulbs: [['#FFFDF0', '#FFE08A', '#F3AE33', '#FFE9A8'], ['#FFF2F7', '#FFB3CF', '#E5679A', '#FFD6E6']], halo: ['#FFE2C8', '#FFB98A', '#F08AAF'], aura: ['#FFD9B8', '#F29AC0'], inner: '#FFC2A0', full: ['#FFE6EE', '#F7B0C9', '#D9779D', '#C4507C', '#FFEAF1'] },
    diya: { name: 'Diya', season: 'Diwali', shell: ['#6E2B2B', '#45171C', '#260C10'], fold: '#913C37', edge: '#F5BC5E', bulbs: [['#FFFBEA', '#FFD36B', '#FF9A1A', '#FFE6A0']], halo: ['#FFE6A0', '#FFB83D', '#F07B12'], aura: ['#FFD98A', '#F59A1F'], inner: '#FFB347', full: ['#FFF0C8', '#FFC24A', '#E07A12', '#B8580C', '#FFF4D6'] },
    holi: { name: 'Holi', season: 'Holi', shell: ['#3D3F78', '#262855', '#151632'], fold: '#545AA0', edge: '#FFB3D6', bulbs: [['#FFF0F6', '#FF94C4', '#E5408A', '#FFC9E0'], ['#FFFDE6', '#FFE46E', '#F2B705', '#FFF2A8'], ['#F0FFF3', '#93F0AC', '#2BB95C', '#C8FFD6'], ['#EEF6FF', '#94C6FF', '#2F7BEA', '#C9E2FF'], ['#F7F0FF', '#C9A2FF', '#7D4CE0', '#E3D2FF']], halo: ['#FFE6F2', '#FFB2D4', '#B48CFF'], aura: ['#FFC9E2', '#9DB8FF'], inner: '#FFC2E0', full: ['#FFE2F0', '#FFB0D2', '#9C7CF0', '#7B5AD8', '#FFF0F7'] },
    lantern: { name: 'Lantern', season: 'Ramadan', shell: ['#283463', '#161E42', '#0B1029'], fold: '#36457E', edge: '#EBCB7E', bulbs: [['#FFFAEA', '#FFDC8A', '#E8A93C', '#FFEDB8']], halo: ['#FFEDB8', '#F4C467', '#D9952A'], aura: ['#F7DFA0', '#D9A13A'], inner: '#F2C46A', full: ['#FFF4D9', '#F1CF85', '#C99536', '#A7781F', '#FFF7E3'] },
    lunar: { name: 'Lunar', season: 'Lunar New Year', shell: ['#7C1F2A', '#4C1119', '#2A080D'], fold: '#9E2E3A', edge: '#F7C955', bulbs: [['#FFFBE6', '#FFDB6E', '#E9A61C', '#FFEBA3']], halo: ['#FFEBA3', '#FFC94A', '#E08E12'], aura: ['#FFD978', '#E9A01E'], inner: '#FFCC55', full: ['#FFF0C2', '#FFCF5C', '#D9930F', '#B6760A', '#FFF5D6'] },
  };
  let STYLE = 'classic';
  const stopsOf3 = (c) => `<stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>`;
  /* one tiny bulb, drawn once per brain and placed with <use>: a classic pear-shaped glass, filament, and a threaded screw base.
     Upright and as large as the grid allows (about 11 × 19 units) so the shape reads at Home size. bn{k} is the lit bulb in colour k. */
  const bulbDefs = (u, S) => `
        <g id="bo${u}" transform="scale(1.15)"><path d="${GLASS}" fill="rgba(170,182,235,.2)" stroke="rgba(228,234,255,.78)" stroke-width=".8"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="rgba(228,234,255,.5)" stroke-width=".7" stroke-linecap="round"/><rect x="-2.5" y="2.1" width="5" height="3.7" rx="1" fill="#A3A9C4"/><path d="M-2.5 3.3h5M-2.5 4.6h5" stroke="#5E6584" stroke-width=".6"/><rect x="-1.3" y="5.7" width="2.6" height="1.2" rx=".6" fill="#6A7192"/><ellipse cx="-2.3" cy="-6.4" rx="1" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-25 -2.3 -6.4)"/></g>
        ${S.bulbs.map((b, k) => `<g id="bn${k}${u}" transform="scale(1.15)"><path d="${GLASS}" fill="url(#bl${k}${u})" stroke="${b[3]}" stroke-width=".7"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="#FFFBEA" stroke-width=".8" stroke-linecap="round"/><rect x="-2.5" y="2.1" width="5" height="3.7" rx="1" fill="#B3B8CF"/><path d="M-2.5 3.3h5M-2.5 4.6h5" stroke="#6A7192" stroke-width=".6"/><rect x="-1.3" y="5.7" width="2.6" height="1.2" rx=".6" fill="#6A7192"/><ellipse cx="-2.3" cy="-6.4" rx="1" ry="1.6" fill="#fff" opacity=".85" transform="rotate(-25 -2.3 -6.4)"/></g>`).join('')}`;
  /* when all 45 bulbs are lit (90 min) the dark brain blooms: pink for Classic, the style's own colour otherwise; below 90 it is dark again */
  const FOLDS = 'M128 48C120 82 136 118 125 168M70 74C86 79 95 92 92 108M188 74C172 80 166 94 170 110M62 124C80 120 96 126 102 140M198 126C182 122 166 128 160 142M100 154C110 146 122 148 128 158';
  function mind(opts) {
    const o = Object.assign({ minutes: 0, size: 280, still: false, charging: false, dimming: false, bloom: false, style: STYLE }, opts || {});
    if (SKIN === 'future') return o.form === 'glass' ? mindFuture(o) : o.form === 'profile' ? neuralHead(o) : headBack(o);
    const S = STYLES[o.style] || STYLES.classic, K = S.bulbs.length;
    const u = U(); const m = Math.max(0, Math.min(90, o.minutes)); const f = m / 90; const full = m >= 90;
    const n = Math.floor(m / 2), half = Math.floor(m) % 2 === 1, next = n < 45 ? n : -1;
    const halos = BULBS.slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${(y - 3.4).toFixed(1)}" r="12" fill="url(#bh${u})"/>`).join('');
    const bulbs = BULBS.map(([x, y], i) => {
      const on = i < n, part = half && i === n, charge = o.charging && i === next && !o.still, k = i % K;
      /* an odd minute half-lights the next bulb: the off glass with the warm glass at half strength over it */
      const warm = part ? `<use href="#bn${k}${u}" opacity=".5"/>` : '';
      return `<g transform="translate(${x} ${(y + 2).toFixed(1)})"><use href="#${on || charge ? 'bn' + k : 'bo'}${u}" class="bulb${on ? ' is-on' : ''}${charge ? ' bulb-charging' : ''}"/>${charge ? '' : warm}</g>`;
    }).join('');
    const bloom = full && o.bloom && !o.still, F = S.full;
    const pink = !full ? '' : `<g class="mind-pink">
        <path d="${OUTLINE}" fill="url(#mp${u})"/>
        <g clip-path="url(#mc${u})"><ellipse cx="130" cy="92" rx="120" ry="86" fill="url(#mq${u})"/></g>
        <path d="${FOLDS}" stroke="${F[3]}" stroke-opacity=".55" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M58 70Q52 88 58 106" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="${OUTLINE}" fill="none" stroke="${F[4]}" stroke-opacity=".85" stroke-width="2"/>
      </g>`;
    const label = full ? `Brain fully lit${o.style === 'classic' ? ' and pink' : ''}, all 45 bulbs, 90 minutes` : `Brain with ${n} of 45 bulbs lit, ${Math.floor(m)} minutes of glow`;
    return `<svg class="mind-svg${full ? ' mind-full' : ''}${bloom ? ' mind-bloom' : ''}${o.still ? ' mind-still' : ''}" data-style="${o.style}" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${label}">
      <defs>
        <radialGradient id="mb${u}" cx="38%" cy="30%" r="80%">${stopsOf3(S.shell)}</radialGradient>
        <radialGradient id="mw${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${S.inner}" stop-opacity=".55"/><stop offset="1" stop-color="${S.inner}" stop-opacity="0"/></radialGradient>
        <radialGradient id="ma${u}"><stop offset="0" stop-color="${full ? F[0] : S.aura[0]}" stop-opacity=".6"/><stop offset=".5" stop-color="${full ? F[1] : S.aura[1]}" stop-opacity=".18"/><stop offset="1" stop-color="${full ? F[1] : S.aura[1]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="bh${u}"><stop offset="0" stop-color="${S.halo[0]}" stop-opacity=".9"/><stop offset=".45" stop-color="${S.halo[1]}" stop-opacity=".3"/><stop offset="1" stop-color="${S.halo[2]}" stop-opacity="0"/></radialGradient>
        ${S.bulbs.map((b, k) => `<radialGradient id="bl${k}${u}" cx="45%" cy="40%" r="65%">${stopsOf3(b)}</radialGradient>`).join('')}
        <linearGradient id="me${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".38" stop-color="${S.edge}" stop-opacity=".5"/><stop offset="1" stop-color="${S.edge}" stop-opacity=".08"/></linearGradient>
        <radialGradient id="ms${u}" cx="34%" cy="24%" r="34%"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="mk${u}" cx="50%" cy="100%" r="62%"><stop offset="0" stop-color="${S.inner}" stop-opacity=".42"/><stop offset="1" stop-color="${S.inner}" stop-opacity="0"/></radialGradient>
        ${full ? `<radialGradient id="mp${u}" cx="38%" cy="30%" r="80%">${stopsOf3(F)}</radialGradient>
        <radialGradient id="mq${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient>` : ''}
        <clipPath id="mc${u}"><path d="${OUTLINE}"/></clipPath>${bulbDefs(u, S)}
      </defs>
      <g class="mind-g">
      <ellipse cx="130" cy="118" rx="${(118 + f * 20).toFixed(0)}" ry="${(100 + f * 16).toFixed(0)}" fill="url(#ma${u})" opacity="${(0.15 + f * .85).toFixed(2)}"/>
      <ellipse cx="130" cy="212" rx="78" ry="8" fill="#000" opacity=".25"/>
      <path d="${OUTLINE}" fill="url(#mb${u})"/>
      <g clip-path="url(#mc${u})">
        <ellipse cx="130" cy="96" rx="130" ry="96" fill="url(#mw${u})" opacity="${(f * .9).toFixed(2)}"/>
        <ellipse cx="130" cy="214" rx="124" ry="62" fill="url(#mk${u})" opacity="${(.25 + f * .75).toFixed(2)}"/>
        <path d="${OUTLINE}" fill="none" stroke="url(#me${u})" stroke-width="12" opacity=".32"/>
        <ellipse cx="98" cy="70" rx="74" ry="46" fill="url(#ms${u})"/>
      </g>
      <path d="${FOLDS}" stroke="${S.fold}" stroke-opacity=".75" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M58 70Q52 88 58 106" stroke="#fff" stroke-opacity=".3" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M66 58Q78 50 92 49" stroke="#fff" stroke-opacity=".38" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="${OUTLINE}" fill="none" stroke="url(#me${u})" stroke-width="2.2"/>
      ${pink}
      ${bloom ? `<circle class="mind-burst" cx="130" cy="112" r="112" fill="none" stroke="${F[0]}" stroke-width="5"/>` : ''}
      <g class="mind-halos${o.still ? '' : ' breathe'}" opacity="${full ? .5 : .75}">${halos}</g>
      <g class="mind-bulbs">${bulbs}</g>
      </g>
    </svg>`;
  }

  /* ---------- Future skin (C21): the same brain and rules in a deep-space world ----------
     The sky is a near-black void with a soft horizon glow (it still follows the time of day), a faint perspective grid
     for the ground and fine starlight. No sun, moon, hills or trees. The brain is holographic glass with an iridescent
     edge, light-point bulbs and a ring of light it hovers over. */
  let SKIN = 'classic';
  const VOID = {
    morning: { sky: ['#03050C', '#0A1424', '#16182E'], glow: ['#3FC7B8', '#E58AA8'], grid: 'rgba(130,220,210,', aurora: ['#5FE3D0', '#E58AA8'], stars: 26 },
    day: { sky: ['#02050C', '#071328', '#0D1C38'], glow: ['#3A8BFF', '#7CF7FF'], grid: 'rgba(130,180,255,', aurora: ['#7CF7FF', '#7A8CFF'], stars: 18 },
    evening: { sky: ['#04030B', '#110A22', '#26102E'], glow: ['#B65BE0', '#FF7A9A'], grid: 'rgba(210,150,255,', aurora: ['#B48CFF', '#FF8AD8'], stars: 34 },
    night: { sky: ['#020309', '#060918', '#0D0A22'], glow: ['#4B3FD0', '#7C5CFF'], grid: 'rgba(150,140,255,', aurora: ['#7CF7FF', '#B48CFF'], stars: 70 },
  };
  function voidScene(t) {
    const V = VOID[t] || VOID.night, u = U(), r = rnd(17);
    let stars = '';
    for (let i = 0; i < V.stars; i++) { const x = r() * 366, y = r() * 560, rad = r() < .12 ? 1.3 : .5 + r() * .5; stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${(.18 + r() * .55).toFixed(2)}"/>`; }
    /* perspective grid: rays from a vanishing point on the horizon, and rungs that open up towards the viewer */
    const hz = 612, vx = 183; let grid = '';
    for (let i = -9; i <= 9; i++) grid += `M${vx} ${hz}L${(vx + i * 62).toFixed(0)} 860`;
    for (let k = 1; k <= 9; k++) { const y = hz + Math.pow(k / 9, 2.1) * 230; grid += `M-20 ${y.toFixed(1)}H386`; }
    return `<svg viewBox="0 0 366 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-tod="${t}" data-skin="future">
      <defs>
        <linearGradient id="vs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${V.sky[0]}"/><stop offset=".55" stop-color="${V.sky[1]}"/><stop offset="1" stop-color="${V.sky[2]}"/></linearGradient>
        <radialGradient id="vg${u}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${V.glow[1]}" stop-opacity=".5"/><stop offset=".45" stop-color="${V.glow[0]}" stop-opacity=".22"/><stop offset="1" stop-color="${V.glow[0]}" stop-opacity="0"/></radialGradient>
        <linearGradient id="va${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${V.aurora[0]}" stop-opacity="0"/><stop offset=".35" stop-color="${V.aurora[0]}" stop-opacity=".16"/><stop offset=".7" stop-color="${V.aurora[1]}" stop-opacity=".12"/><stop offset="1" stop-color="${V.aurora[1]}" stop-opacity="0"/></linearGradient>
        <linearGradient id="vf${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
        <mask id="vm${u}" maskUnits="userSpaceOnUse"><rect x="0" y="${hz}" width="366" height="240" fill="url(#vf${u})"/></mask>
        <radialGradient id="vv${u}" cx="50%" cy="42%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
      </defs>
      <rect width="366" height="820" fill="url(#vs${u})"/>
      ${stars}
      <path d="M-40 170C40 130 120 196 200 160S330 110 420 140L420 186C330 162 280 200 200 196S60 178 -40 210Z" fill="url(#va${u})" opacity=".65"/>
      <ellipse cx="183" cy="${hz}" rx="330" ry="120" fill="url(#vg${u})"/>
      <rect x="0" y="${hz}" width="366" height="240" fill="#02030A" opacity=".55"/>
      <path d="M-20 ${hz}H386" stroke="${V.glow[1]}" stroke-opacity=".55" stroke-width="1"/>
      <path d="${grid}" stroke="${V.grid}.20)" stroke-width=".8" fill="none" mask="url(#vm${u})"/>
      <rect width="366" height="820" fill="url(#vv${u})"/>
    </svg>`;
  }
  const IRID = ['#7CF7FF', '#9AB8FF', '#B48CFF', '#FF8AD8'];
  const bulbDefsFuture = (u, S) => `
        <g id="bo${u}" transform="scale(1.15)"><path d="${GLASS}" fill="rgba(140,160,255,.06)" stroke="rgba(180,198,255,.5)" stroke-width=".55"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="rgba(180,198,255,.28)" stroke-width=".5" stroke-linecap="round"/><rect x="-2.4" y="2.2" width="4.8" height="3.5" rx=".9" fill="none" stroke="rgba(180,198,255,.4)" stroke-width=".5"/></g>
        ${S.bulbs.map((b, k) => `<g id="bn${k}${u}" transform="scale(1.15)"><path d="${GLASS}" fill="url(#bl${k}${u})" stroke="#fff" stroke-opacity=".9" stroke-width=".5"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/><rect x="-2.4" y="2.2" width="4.8" height="3.5" rx=".9" fill="rgba(255,255,255,.75)"/><ellipse cx="-2.2" cy="-6.3" rx=".9" ry="1.5" fill="#fff" opacity=".9" transform="rotate(-25 -2.2 -6.3)"/></g>`).join('')}`;
  function mindFuture(o) {
    const S = STYLES[o.style] || STYLES.classic, K = S.bulbs.length;
    const u = U(); const m = Math.max(0, Math.min(90, o.minutes)); const f = m / 90; const full = m >= 90;
    const n = Math.floor(m / 2), half = Math.floor(m) % 2 === 1, next = n < 45 ? n : -1;
    const halos = BULBS.slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${(y - 3.4).toFixed(1)}" r="15" fill="url(#bh${u})"/>`).join('');
    const bulbs = BULBS.map(([x, y], i) => {
      const on = i < n, part = half && i === n, charge = o.charging && i === next && !o.still, k = i % K;
      const warm = part ? `<use href="#bn${k}${u}" opacity=".5"/>` : '';
      return `<g transform="translate(${x} ${(y + 2).toFixed(1)})"><use href="#${on || charge ? 'bn' + k : 'bo'}${u}" class="bulb${on ? ' is-on' : ''}${charge ? ' bulb-charging' : ''}"/>${charge ? '' : warm}</g>`;
    }).join('');
    const bloom = full && o.bloom && !o.still, F = S.full;
    const ir = o.style === 'classic' ? IRID : [S.edge, IRID[1], IRID[2], S.halo[1]];
    const pink = !full ? '' : `<g class="mind-pink"><path d="${OUTLINE}" fill="url(#mp${u})" opacity=".62"/><path d="${OUTLINE}" fill="none" stroke="${F[4]}" stroke-opacity=".9" stroke-width="1.6"/></g>`;
    const label = full ? `Brain fully lit${o.style === 'classic' ? ' and pink' : ''}, all 45 bulbs, 90 minutes` : `Brain with ${n} of 45 bulbs lit, ${Math.floor(m)} minutes of glow`;
    return `<svg class="mind-svg mind-future${full ? ' mind-full' : ''}${bloom ? ' mind-bloom' : ''}${o.still ? ' mind-still' : ''}" data-style="${o.style}" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="ir${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ir[0]}"/><stop offset=".35" stop-color="${ir[1]}"/><stop offset=".68" stop-color="${ir[2]}"/><stop offset="1" stop-color="${ir[3]}"/></linearGradient>
        <radialGradient id="mb${u}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#18204A"/><stop offset=".55" stop-color="#0B1028"/><stop offset="1" stop-color="#05070F"/></radialGradient>
        <radialGradient id="mw${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${S.inner}" stop-opacity=".5"/><stop offset="1" stop-color="${S.inner}" stop-opacity="0"/></radialGradient>
        <radialGradient id="mk${u}" cx="50%" cy="100%" r="62%"><stop offset="0" stop-color="${ir[0]}" stop-opacity=".35"/><stop offset="1" stop-color="${ir[0]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="ma${u}"><stop offset="0" stop-color="${full ? F[0] : S.aura[0]}" stop-opacity=".55"/><stop offset=".5" stop-color="${full ? F[1] : ir[2]}" stop-opacity=".16"/><stop offset="1" stop-color="${ir[2]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="bh${u}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="${S.halo[0]}" stop-opacity=".6"/><stop offset=".6" stop-color="${S.halo[1]}" stop-opacity=".18"/><stop offset="1" stop-color="${S.halo[2]}" stop-opacity="0"/></radialGradient>
        ${S.bulbs.map((b, k) => `<radialGradient id="bl${k}${u}" cx="45%" cy="40%" r="65%">${stopsOf3(b)}</radialGradient>`).join('')}
        <radialGradient id="lv${u}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${ir[0]}" stop-opacity=".45"/><stop offset="1" stop-color="${ir[2]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="ms${u}" cx="34%" cy="22%" r="32%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        ${full ? `<radialGradient id="mp${u}" cx="38%" cy="30%" r="80%">${stopsOf3(F)}</radialGradient>` : ''}
        <clipPath id="mc${u}"><path d="${OUTLINE}"/></clipPath>${bulbDefsFuture(u, S)}
      </defs>
      <g class="mind-g">
      <ellipse cx="130" cy="118" rx="${(124 + f * 20).toFixed(0)}" ry="${(104 + f * 16).toFixed(0)}" fill="url(#ma${u})" opacity="${(.18 + f * .82).toFixed(2)}"/>
      <ellipse cx="130" cy="214" rx="104" ry="12" fill="url(#lv${u})" opacity="${(.45 + f * .55).toFixed(2)}"/>
      <ellipse cx="130" cy="214" rx="82" ry="6.5" fill="none" stroke="url(#ir${u})" stroke-width="1.3" opacity=".8"/>
      <path d="${OUTLINE}" fill="url(#mb${u})" opacity=".94"/>
      <g clip-path="url(#mc${u})">
        <ellipse cx="130" cy="96" rx="130" ry="96" fill="url(#mw${u})" opacity="${(f * .85).toFixed(2)}"/>
        <ellipse cx="130" cy="214" rx="124" ry="62" fill="url(#mk${u})" opacity="${(.35 + f * .5).toFixed(2)}"/>
        <path d="${OUTLINE}" fill="none" stroke="url(#ir${u})" stroke-width="14" opacity=".16"/>
        <ellipse cx="96" cy="66" rx="70" ry="40" fill="url(#ms${u})"/>
      </g>
      <path d="${FOLDS}" stroke="url(#ir${u})" stroke-opacity=".34" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="${OUTLINE}" fill="none" stroke="url(#ir${u})" stroke-width="7" opacity=".16"/>
      <path d="${OUTLINE}" fill="none" stroke="url(#ir${u})" stroke-width="1.7"/>
      <path d="M62 66Q74 52 94 49" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${pink}
      ${bloom ? `<circle class="mind-burst" cx="130" cy="112" r="112" fill="none" stroke="url(#ir${u})" stroke-width="4"/>` : ''}
      <g class="mind-halos${o.still ? '' : ' breathe'}" opacity="${full ? .55 : .85}" style="mix-blend-mode:screen">${halos}</g>
      <g class="mind-bulbs">${bulbs}</g>
      </g>
    </svg>`;
  }

  /* ---------- Future brain v2 (C22): a neural head ----------
     A sculpted human profile (facing right) with the brain inside as a network: the 45 bulbs become light nodes joined by
     fine lines. Unlit nodes are small and cool blue; lit nodes glow warm (or in the brain style's colour) with bloom, and
     a line glows when both of its nodes are lit. A thin band at eye level fills from the back of the head to the brow as
     glow grows. All 45 lit: the brain fills with translucent pink plasma and the band glows end to end. */
  const HEAD = 'M104 224C104 210 102 197 92 187C70 177 40 151 34 113C28 67 64 19 122 15C176 11 208 41 210 77C211 89 214 97 218 104C222 112 232 122 238 130C240 134 236 138 228 139C230 144 230 148 226 151C230 155 228 160 222 162C224 168 222 174 214 178C196 186 176 186 164 190C158 200 158 212 160 224Z';
  /* nodes sit in the brain above eye level, with a little organic jitter so the network doesn't read as a mesh */
  const NODES = (() => { const r = rnd(53); return BULBS.map(([x, y]) => [+(118 + (x - 126) * .72 + (r() - .5) * 6).toFixed(1), +(.58 * y + 13.18 + (r() - .5) * 5).toFixed(1)]); })();
  const EDGES = (() => { const e = []; for (let i = 0; i < GRID.length; i++) for (let j = i + 1; j < GRID.length; j++) { const dx = GRID[i][0] - GRID[j][0], dy = GRID[i][1] - GRID[j][1]; if (dx * dx + dy * dy < 23 * 23) e.push([i, j]); } return e; })();
  const BRAIN_T = 'matrix(.72 0 0 .58 27.3 13.18)';
  const BAND = 'M38 128C90 136 160 130 220 113';
  function neuralHead(o) {
    const S = STYLES[o.style] || STYLES.classic, K = S.bulbs.length;
    const u = U(); const m = Math.max(0, Math.min(90, o.minutes)); const f = m / 90; const full = m >= 90;
    const n = Math.floor(m / 2), half = Math.floor(m) % 2 === 1, next = n < 45 ? n : -1, small = o.size < 110;
    const F = S.full, warm = (k) => S.bulbs[k % K];
    const lit = (i) => i < n || (full);
    /* contour lines over the skull, like a sculpted surface */
    let contours = '';
    if (!small) for (let r = 18; r <= 150; r += 7.5) contours += `<ellipse cx="104" cy="62" rx="${r.toFixed(1)}" ry="${(r * .64).toFixed(1)}" transform="rotate(-14 104 62)"/>`;
    /* the network: cool lines everywhere, warm where both ends are lit */
    const edges = small ? '' : EDGES.map(([a, b]) => {
      const A1 = NODES[a], B1 = NODES[b], both = lit(a) && lit(b), one = lit(a) || lit(b);
      return `<line x1="${A1[0]}" y1="${A1[1]}" x2="${B1[0]}" y2="${B1[1]}" stroke="${both ? `url(#ew${u})` : '#6FA8FF'}" stroke-opacity="${both ? .85 : one ? .32 : .2}" stroke-width="${both ? .9 : .55}"/>`;
    }).join('');
    const halos = NODES.slice(0, full ? 45 : n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${small ? 9 : 11}" fill="url(#nh${u})"/>`).join('');
    const nodes = NODES.map(([x, y], i) => {
      const on = lit(i), part = half && i === n, charge = o.charging && i === next && !o.still, k = i % K;
      if (on || charge) return `<g transform="translate(${x} ${y})"><circle class="bulb is-on${charge ? ' bulb-charging' : ''}" r="${small ? 3.2 : 2.7}" fill="url(#nc${k}${u})"/><circle r="${small ? 1.4 : 1.1}" fill="#fff"/></g>`;
      return `<g transform="translate(${x} ${y})"><circle class="bulb" r="${small ? 2.2 : 1.7}" fill="#0A1430" stroke="#7FB4FF" stroke-opacity=".7" stroke-width=".55"/>${part ? `<circle r="2.2" fill="url(#nc${k}${u})" opacity=".55"/>` : ''}</g>`;
    }).join('');
    const pink = !full ? '' : `<g class="mind-pink"><path d="${OUTLINE}" transform="${BRAIN_T}" fill="url(#mp${u})" opacity=".55"/><path d="${OUTLINE}" transform="${BRAIN_T}" fill="none" stroke="${F[4]}" stroke-opacity=".7" stroke-width="1.6"/></g>`;
    const bloom = full && o.bloom && !o.still;
    const label = full ? `Head with the brain fully lit${o.style === 'classic' ? ' and pink' : ''}, all 45 lights, 90 minutes` : `Head with ${n} of 45 brain lights lit, ${Math.floor(m)} minutes of glow`;
    const bandCol = full ? F[1] : '#FF8A3D';
    return `<svg class="mind-svg mind-future mind-head${full ? ' mind-full' : ''}${bloom ? ' mind-bloom' : ''}${o.still ? ' mind-still' : ''}" data-style="${o.style}" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="hf${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#151A33"/><stop offset=".55" stop-color="#0A0D1D"/><stop offset="1" stop-color="#05060D"/></linearGradient>
        <radialGradient id="hl${u}" cx="78%" cy="44%" r="42%"><stop offset="0" stop-color="#2A2F4E" stop-opacity=".9"/><stop offset="1" stop-color="#2A2F4E" stop-opacity="0"/></radialGradient>
        <linearGradient id="hr${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6FA8FF" stop-opacity=".7"/><stop offset=".55" stop-color="#9AB8FF" stop-opacity=".25"/><stop offset="1" stop-color="#FFB46B" stop-opacity=".85"/></linearGradient>
        <linearGradient id="hm${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <mask id="hk${u}" maskUnits="userSpaceOnUse"><rect width="260" height="224" fill="url(#hm${u})"/></mask>
        <clipPath id="hc${u}"><path d="${HEAD}"/></clipPath>
        <radialGradient id="bg${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${S.inner}" stop-opacity=".55"/><stop offset="1" stop-color="${S.inner}" stop-opacity="0"/></radialGradient>
        <radialGradient id="bk${u}" cx="45%" cy="40%" r="75%"><stop offset="0" stop-color="#121A3C"/><stop offset="1" stop-color="#070A18"/></radialGradient>
        <linearGradient id="ew${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${warm(0)[1]}"/><stop offset="1" stop-color="${warm(1)[2]}"/></linearGradient>
        <radialGradient id="nh${u}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".12" stop-color="${S.halo[0]}" stop-opacity=".85"/><stop offset=".34" stop-color="${S.halo[1]}" stop-opacity=".5"/><stop offset=".66" stop-color="${S.halo[2]}" stop-opacity=".14"/><stop offset="1" stop-color="${S.halo[2]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="nb${u}"><stop offset="0" stop-color="#7CC2FF" stop-opacity=".55"/><stop offset=".45" stop-color="#3D8BFF" stop-opacity=".18"/><stop offset="1" stop-color="#3D8BFF" stop-opacity="0"/></radialGradient>
        ${S.bulbs.map((b, k) => `<radialGradient id="nc${k}${u}" cx="40%" cy="35%" r="70%">${stopsOf3(b)}</radialGradient>`).join('')}
        <filter id="gl${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <linearGradient id="bd${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${bandCol}" stop-opacity=".2"/><stop offset=".7" stop-color="${bandCol}"/><stop offset="1" stop-color="#FFD9A8"/></linearGradient>
        ${full ? `<radialGradient id="mp${u}" cx="40%" cy="35%" r="80%">${stopsOf3(F)}</radialGradient>` : ''}
      </defs>
      <g class="mind-g">
      <ellipse cx="118" cy="76" rx="${(88 + f * 14).toFixed(0)}" ry="${(60 + f * 10).toFixed(0)}" fill="url(#bg${u})" opacity="${(.1 + f * .45).toFixed(2)}"/>
      <g mask="url(#hk${u})">
        <path d="${HEAD}" fill="url(#hf${u})"/>
        <path d="${HEAD}" fill="url(#hl${u})"/>
        ${small ? '' : `<g clip-path="url(#hc${u})" fill="none" stroke="#C9D6FF" stroke-opacity=".11" stroke-width=".6">${contours}</g>`}
        <path d="${HEAD}" fill="none" stroke="url(#hr${u})" stroke-width="6" opacity=".14"/>
        <path d="${HEAD}" fill="none" stroke="url(#hr${u})" stroke-width="1.1"/>
      </g>
      <path d="${OUTLINE}" transform="${BRAIN_T}" fill="url(#bk${u})" opacity=".92"/>
      <path d="${OUTLINE}" transform="${BRAIN_T}" fill="url(#bg${u})" opacity="${(f * .8).toFixed(2)}"/>
      <path d="${FOLDS}" transform="${BRAIN_T}" stroke="#7FB4FF" stroke-opacity=".16" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="${OUTLINE}" transform="${BRAIN_T}" fill="none" stroke="#8FB8FF" stroke-opacity=".38" stroke-width="1"/>
      ${pink}
      <g class="nh-edges">${edges}</g>
      <g class="mind-halos${o.still ? '' : ' breathe'}" opacity="${full ? .6 : .9}" style="mix-blend-mode:screen">${halos}</g>
      <g class="mind-bulbs">${nodes}</g>
      <path d="${BAND}" fill="none" stroke="${bandCol}" stroke-opacity=".16" stroke-width="1.4" stroke-linecap="round"/>
      ${f > 0 ? `<path class="nh-band" d="${BAND}" pathLength="1" fill="none" stroke="${bandCol}" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" stroke-dasharray="${f.toFixed(3)} 1"/>
      <path d="${BAND}" pathLength="1" fill="none" stroke="url(#bd${u})" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="${f.toFixed(3)} 1"/>` : ''}
      ${bloom ? `<circle class="mind-burst" cx="118" cy="76" r="76" fill="none" stroke="${F[0]}" stroke-width="4"/>` : ''}
      </g>
    </svg>`;
  }

  /* ---------- Future brain v3 (C22): the head seen from behind ----------
     A rendered head (img/head-future.webp, generated with Gemini, background cut out) is the base: a sculpted bust seen from behind with a
     glass skull showing the brain. The live parts are drawn over it: the 45 lights as a network across the brain, the
     lines between lit lights, and the band at eye level that fills outwards from the centre as glow grows. All 45 lit:
     a translucent pink glow fills the brain. Same rules and lighting order as the bulb brain. */
  const HEADIMG = 'img/head-future.webp?v=20261201115323';
  /* the brain seen from behind (two hemispheres, folds, cerebellum), drawn in a 520-wide space and fitted into the head's
     glass with BRAIN_B; it shapes the glow and the pink of a full brain (C22) */
  const BRAIN_CORTEX = 'M256 60C255 53 252 56 249 55C247 54 244 54 242 54C239 54 236 54 234 54C231 54 228 52 226 52C224 52 221 53 218 53C216 53 213 52 210 52C208 52 205 53 203 54C200 54 198 56 196 57C193 58 191 59 188 60C186 61 184 62 181 63C178 64 175 63 172 64C169 65 167 66 165 68C162 70 161 73 159 75C157 77 156 78 154 80C152 82 150 84 148 86C146 87 143 88 141 89C139 91 137 94 136 96C135 99 136 102 135 104C134 107 132 109 131 112C130 114 129 116 128 118C126 121 124 123 123 125C122 128 121 130 121 133C121 135 123 138 123 141C123 143 122 146 122 148C121 151 122 153 122 156C122 159 121 162 121 164C121 167 121 170 122 172C123 175 125 178 126 180C127 182 129 184 130 186C131 188 133 190 134 193C135 195 135 198 136 200C137 202 139 205 142 206C144 208 147 207 149 208C152 209 154 211 156 212C158 213 160 215 162 216C164 217 167 219 170 220C172 221 175 222 177 222C180 223 183 221 186 221C189 221 191 222 194 222C197 222 199 221 202 221C205 221 207 222 210 223C213 223 216 224 218 223C221 222 223 220 226 219C228 217 230 217 233 216C235 215 238 215 240 214C242 213 245 212 247 212C249 211 252 210 254 209C255 207 254 210 255 204C256 198 257 182 257 170C257 158 255 142 255 130C255 118 257 107 257 95C257 83 257 67 256 60ZM263 95C263 107 265 118 265 130C265 142 263 158 263 170C263 182 264 198 265 204C266 210 265 207 266 209C268 210 271 211 273 212C275 212 278 213 280 214C282 215 285 215 287 216C290 217 292 217 294 219C297 220 299 222 302 223C304 224 307 223 310 223C313 222 315 221 318 221C321 221 323 222 326 222C329 222 331 221 334 221C337 221 340 223 343 222C345 222 348 221 350 220C353 219 356 217 358 216C360 215 362 213 364 212C366 211 368 209 371 208C373 207 376 208 378 206C381 205 383 202 384 200C385 198 385 195 386 193C387 190 389 188 390 186C391 184 393 182 394 180C395 178 397 175 398 172C399 170 399 167 399 164C399 162 398 159 398 156C398 153 399 151 398 148C398 146 397 143 397 141C397 138 399 135 399 133C399 130 398 128 397 125C396 123 394 121 392 118C391 116 390 114 389 112C388 109 386 107 385 104C384 102 385 99 384 96C383 94 381 91 379 89C377 88 374 87 372 86C370 84 368 82 366 80C364 78 363 77 361 75C359 73 358 70 355 68C353 66 351 65 348 64C345 63 342 64 339 63C336 62 334 61 332 60C329 59 327 58 324 57C322 56 320 54 317 54C315 53 312 52 310 52C307 52 304 53 302 53C299 53 296 52 294 52C292 52 289 54 286 54C284 54 281 54 278 54C276 54 273 54 271 55C268 56 265 53 264 60C263 67 263 83 263 95ZM258 206C255 200 246 202 240 203C234 204 227 206 222 209C217 212 212 217 210 221C208 225 209 230 212 233C215 236 220 240 226 242C232 244 241 246 246 245C251 244 256 246 258 239C260 232 261 212 258 206ZM262 239C264 246 269 244 274 245C279 246 288 244 294 242C300 240 305 236 308 233C311 230 312 225 310 221C308 217 303 212 298 209C293 206 286 204 280 203C274 202 265 200 262 206C259 212 260 232 262 239Z';
  const BRAIN_FOLDS = 'M180 69C181 70 184 71 186 72C188 73 190 74 192 74C194 74 197 73 199 73C201 73 203 74 205 74C207 74 210 74 212 73C214 72 216 71 218 71C220 70 223 69 224 69M224 67C223 67 220 64 219 63C217 62 214 62 212 61C210 61 207 59 206 59M157 87C157 88 157 92 158 94C158 96 159 98 160 100C161 101 164 103 165 104C166 106 167 108 167 110C168 112 167 115 167 117C166 119 166 121 165 123C164 125 162 126 160 127C158 128 156 129 154 129C152 130 149 132 148 132M173 93C174 94 175 97 176 99C177 101 179 102 179 104C180 106 180 109 181 111C182 113 184 114 185 116C186 117 188 119 188 121C189 123 189 126 189 128C189 130 189 132 189 134C188 136 188 138 187 141C187 143 186 146 186 147M204 91C205 92 208 94 210 95C211 97 212 99 213 100C214 102 215 104 217 106C218 108 220 109 222 110C224 111 226 111 228 111C230 111 232 109 234 109C237 109 239 110 241 109C243 109 246 107 247 107M225 91C225 90 226 87 227 85C227 83 227 80 227 78C227 76 227 74 228 72C228 70 228 67 228 65C229 63 232 61 232 60M132 116C133 116 136 117 138 118C140 118 143 118 145 118C147 119 148 121 150 122C152 124 154 125 155 126C156 128 157 131 158 132C159 134 162 136 163 137M148 119C148 120 146 123 146 125C145 127 145 129 144 131C143 133 142 134 140 136C139 138 138 140 136 142C135 143 134 145 133 147C132 149 131 152 130 153M171 117C170 117 167 118 165 118C163 119 161 120 159 121C157 121 154 121 152 121C150 121 148 120 146 121C144 122 142 123 140 125C139 126 138 130 138 131M194 115C195 116 196 119 197 121C197 123 198 125 198 127C198 129 197 131 196 133C196 135 195 137 194 139C193 141 191 143 191 145C190 147 190 149 189 151C188 153 187 155 187 157C186 159 185 161 184 163C184 165 184 168 183 170M221 114C222 114 226 114 228 114C230 114 232 114 234 114C236 114 239 114 241 113C243 113 246 111 246 111M126 132C128 132 131 131 133 131C135 131 137 130 139 130C141 130 143 131 146 132C148 132 150 133 152 133C154 133 156 132 158 132C160 132 164 133 165 133M156 138C156 139 158 142 159 144C160 146 162 147 163 149C164 151 165 153 165 155C165 157 165 160 165 162C165 164 165 166 165 168C165 170 165 174 165 175M176 135C175 136 172 137 170 138C168 138 166 137 164 138C162 138 160 140 158 141C156 142 154 142 152 143C150 144 147 144 146 145M201 131C201 132 198 134 198 136C196 138 196 140 195 142C195 144 195 147 195 149C195 151 196 153 196 155C196 157 197 160 197 162C197 164 196 166 195 168C194 170 192 171 191 173C190 175 188 176 187 178C186 180 186 183 185 184M225 137C226 137 229 137 231 137C234 137 236 136 238 137C240 137 242 138 244 140C245 141 247 144 248 145M124 162C125 161 127 159 128 157C130 155 130 153 132 152C133 150 134 148 136 146C137 145 140 145 141 143C143 142 144 139 145 138M153 162C154 162 156 164 158 165C160 166 162 166 164 167C166 168 168 169 170 170C172 171 173 174 175 175C176 176 179 176 181 177C182 178 184 179 186 181C187 182 188 185 190 186C191 188 193 190 194 191M174 158C175 159 177 162 178 164C178 166 179 168 179 170C179 172 178 174 177 176C176 178 176 180 175 182C174 184 171 186 170 187M205 157C205 158 207 160 208 162C209 164 210 166 210 168C211 170 210 173 210 175C211 177 213 179 213 181C213 183 212 185 213 187C213 189 215 191 216 193C217 195 220 197 220 198M230 160C230 159 232 156 232 154C232 152 231 150 230 147C230 145 230 143 229 141C228 139 226 138 224 136C223 135 221 133 220 132C219 130 217 128 216 126C215 125 213 123 212 121C211 120 209 117 208 116M133 178C133 177 133 174 133 172C133 170 132 168 132 166C132 163 132 161 131 159C131 157 129 155 129 153C128 151 129 149 129 147C130 145 131 142 131 140C131 138 130 136 130 134C129 132 129 129 129 128M154 176C154 175 157 173 158 172C160 170 162 170 164 169C166 168 169 168 171 168C173 166 174 164 176 163C177 162 180 159 180 159M175 181C175 182 176 185 176 188C176 190 176 192 175 194C174 196 173 198 171 199C170 201 168 203 168 205C167 207 166 210 166 211M199 185C200 185 203 186 205 186C208 186 210 185 212 185C214 184 216 183 218 183C220 183 222 184 224 184C226 185 228 186 230 187C232 188 234 189 236 190C238 191 240 192 242 193C244 194 247 195 248 196M226 178C226 177 223 175 222 173C220 172 219 170 217 169C216 167 214 165 213 163C212 162 212 160 211 157C210 155 209 153 209 151C208 149 209 147 209 145C209 143 208 140 208 138C207 136 206 133 206 132M253 176C252 176 250 174 248 172C247 171 246 168 245 167C244 165 242 163 241 162C239 160 238 158 237 157C236 155 234 153 234 151C233 149 232 147 232 144C232 142 233 139 234 138M157 199C158 200 161 201 163 202C165 202 167 200 170 200C172 201 174 201 176 202C178 202 180 202 182 202C185 202 188 202 189 202M178 197C179 198 181 200 183 201C185 202 187 203 189 204C191 204 193 206 195 206C197 207 199 206 201 206C204 207 206 208 208 208C210 208 213 208 214 208M199 204C200 204 203 204 205 205C207 206 209 207 211 209C212 210 213 214 214 214M220 199C219 198 216 196 214 195C212 194 210 195 208 194C206 193 204 191 203 190C201 188 200 187 198 185C197 183 196 180 195 179M245 203C244 203 241 203 239 202C237 201 235 200 233 199C232 198 230 196 229 194C228 192 227 190 226 188C226 186 226 184 225 182C225 180 225 177 224 175C223 173 222 172 221 170C221 168 221 165 221 163C221 161 222 158 222 157M320 73C319 74 317 76 315 77C313 78 311 79 309 80C307 80 304 80 302 80C300 80 298 80 296 79C294 79 291 77 290 76M277 66C278 66 281 67 283 67C285 67 287 65 289 64C291 64 293 62 295 62C297 62 300 62 302 62C304 63 305 65 307 66C309 67 311 66 314 66C316 67 319 67 320 67M364 91C364 92 363 95 362 97C361 99 359 100 358 102C357 104 357 106 357 109C357 111 358 113 358 115C358 117 358 119 358 122C359 124 358 126 358 128C358 130 357 133 356 134M350 93C350 94 350 98 350 100C351 102 350 104 350 106C350 108 351 110 352 112C352 115 351 117 351 119C351 121 351 123 351 125C352 127 354 129 355 131C356 133 357 136 357 137M316 93C316 94 314 97 313 98C311 100 310 102 308 103C306 104 304 105 302 106C300 106 298 105 296 105C294 106 291 106 289 107C287 108 285 110 284 110M296 95C296 94 295 91 294 89C293 87 292 85 291 83C290 81 288 80 288 78C287 76 286 74 286 72C286 70 285 66 284 65M386 114C386 115 386 118 385 120C385 122 385 124 384 127C384 129 383 131 382 133C381 134 379 136 377 137C375 138 372 138 371 138C369 139 367 141 365 142C363 143 362 145 360 146C358 147 356 149 355 150M368 112C368 113 365 116 364 118C363 120 363 122 362 124C361 126 361 128 360 130C359 132 358 133 356 135C355 137 354 139 352 140C351 142 349 142 347 144C345 145 342 146 341 147M341 112C341 113 341 116 342 118C342 120 344 122 344 124C345 126 346 128 347 130C348 132 348 134 349 137C349 139 349 141 349 143C350 145 350 147 351 149C352 151 354 152 356 154C357 156 358 158 360 159C361 160 365 161 366 161M325 112C324 113 323 116 322 118C321 120 320 122 319 123C317 125 316 127 315 129C314 131 314 133 312 135C311 136 309 138 307 139C305 140 303 141 301 142C299 143 296 144 295 144M290 114C289 114 286 115 284 115C282 116 280 117 278 117C275 118 272 118 271 118M391 135C390 135 386 136 384 136C382 137 380 136 378 136C376 136 373 137 371 137C369 137 367 135 365 135C363 135 361 135 359 136C357 136 354 137 352 137C350 138 348 138 346 138C344 138 341 137 339 138C337 138 335 140 334 141M362 134C363 135 365 138 367 139C368 140 371 140 373 141C375 141 377 142 379 142C381 142 384 142 386 142C388 141 391 140 392 140M347 139C347 140 349 143 349 145C349 147 348 149 348 152C348 154 349 156 349 158C350 160 351 162 351 164C352 166 352 170 352 171M316 132C315 132 312 133 310 133C308 133 305 133 303 133C301 133 299 133 297 134C295 134 292 133 290 134C288 134 286 136 285 137C283 139 283 141 282 143C281 145 280 148 280 149M291 138C290 139 287 139 285 140C283 140 281 141 279 143C277 144 276 146 275 147C273 149 270 151 270 152M396 160C395 160 392 159 390 158C388 157 386 156 384 155C382 154 380 154 378 154C376 154 374 153 372 152C370 152 367 152 365 151C363 150 361 149 360 148C358 146 356 144 355 143M372 161C372 162 370 164 368 166C366 167 364 168 362 169C360 170 358 169 356 169C354 169 352 169 350 169C347 169 345 169 343 168C341 168 340 166 338 164C336 163 333 162 332 162M344 157C344 158 343 161 342 163C342 166 342 168 341 170C340 172 338 173 337 175C336 177 336 179 336 181C336 184 335 186 335 188C334 190 334 193 334 194M324 157C323 157 321 160 319 161C318 163 315 164 314 165C312 166 311 169 310 170C308 172 307 173 305 174C303 175 301 175 299 176C297 177 295 178 293 180C291 181 290 182 288 183C286 184 284 185 282 186C280 188 279 191 278 192M290 158C290 157 290 154 291 152C292 150 294 149 295 147C296 145 297 143 297 141C298 138 297 136 298 134C298 132 299 129 300 128M271 160C271 159 271 156 271 154C271 151 272 149 272 147C274 145 275 144 277 142C278 141 281 141 282 139C284 138 285 136 287 134C288 132 289 131 290 129C291 127 293 125 294 123C295 122 295 118 295 117M387 184C386 183 383 181 381 181C379 180 377 182 375 181C373 181 370 180 368 180C366 180 364 181 362 181C360 182 358 182 356 183C354 184 352 186 350 186C349 187 346 187 344 187C342 188 340 189 338 190C336 190 333 192 332 192M368 178C367 178 364 177 362 177C360 178 358 179 356 180C354 180 351 180 349 179C347 179 346 177 343 177C341 176 339 177 337 176C335 176 333 174 331 173C330 171 329 169 328 167C327 166 325 163 324 162M341 184C340 184 337 183 335 183C333 183 330 184 328 183C326 182 325 181 323 179C321 178 320 176 319 174C318 173 318 170 317 168C317 166 317 163 317 162M321 181C320 180 318 178 316 176C315 175 313 173 312 171C312 169 312 167 311 165C310 163 309 161 308 159C308 157 306 155 306 153C305 151 306 149 305 147C305 144 304 142 303 140C303 138 302 135 301 134M295 177C296 176 298 174 299 172C300 170 301 168 302 166C302 164 303 161 303 159C303 157 302 155 302 153C301 151 298 150 297 148C296 146 295 144 294 142C294 140 294 138 294 136C294 134 296 131 296 130M276 180C276 179 275 176 274 174C273 172 272 170 272 168C272 166 272 164 273 162C273 160 275 158 275 156C276 154 275 151 274 149C274 147 272 145 271 144M364 202C363 202 360 204 358 205C357 206 355 208 353 209C352 211 350 213 349 214M342 201C342 201 339 203 337 204C335 204 332 204 330 205C328 206 327 207 325 209C323 210 321 213 321 214M321 206C320 206 317 204 315 203C313 202 312 201 310 199C308 198 307 196 306 195C304 193 302 192 300 191C298 190 295 189 294 188M301 198C301 197 302 194 302 192C301 190 300 188 299 186C299 184 298 182 297 180C296 178 294 176 293 175C292 173 291 171 289 170C288 168 286 167 284 165C283 164 281 162 280 160C279 158 278 155 278 154M278 201C278 201 282 200 284 200C286 199 288 199 290 199C292 199 295 199 297 199C299 199 301 197 303 196C305 196 307 196 309 196C311 196 314 197 316 197C318 197 320 196 322 195C324 194 326 193 328 192C329 191 331 188 332 187M224 215C227 214 236 212 241 212C246 212 254 214 256 214M262 214C265 214 273 212 279 212C285 212 293 214 296 215M216 223C220 222 230 220 237 220C244 220 253 222 256 222M262 222C266 222 276 220 283 220C290 220 300 222 304 223M218 231C221 230 232 228 238 228C244 228 253 230 256 230M262 230C265 230 275 228 282 228C289 228 299 230 302 231M228 239C230 238 238 236 243 236C248 236 254 238 256 238M262 238C264 238 272 236 277 236C282 236 290 238 292 239';
  const BRAIN_B = 'matrix(.444 0 0 .571 14.56 -8.5)';
  /* in the Future look the Classic lights take the hourglass timer's glow: white core, pink, coral */
  const FUT_GLOW = { bulbs: [['#FFF4F7', '#FF9DB6', '#FF4F78', '#FFD0DD']], halo: ['#FFB8CA', '#FF6F8E', '#FF4F78'], inner: '#FF6F8E' };
  const NODES_B = (() => { const r = rnd(61); return BULBS.map(([x, y]) => [+(130 + (x - 128.6) * .69 + (r() - .5) * 5).toFixed(1), +(72 + (y - 113.5) * .885 + (r() - .5) * 5).toFixed(1)]); })();
  /* four of the lowest lights sit in the two lower lobes (the cerebellum), so that part of the brain lights up too (C39);
     still 45 lights in the same order */
  Object.entries({ 25: [143, 115.5], 26: [117.5, 116], 38: [141.5, 126], 39: [120.5, 126.5] }).forEach(([i, xy]) => { NODES_B[i] = xy; });
  const NODE_SZ = (() => { const r = rnd(83); return BULBS.map(() => +(.78 + r() * .62).toFixed(2)); })();
  const BAND_L = 'M130 153.8Q96.5 153.8 63 137.7', BAND_R = 'M130 153.8Q163.5 153.8 197 137.7';
  function headBack(o) {
    const S0 = STYLES[o.style] || STYLES.classic, S = S0 === STYLES.classic ? Object.assign({}, S0, FUT_GLOW) : S0, K = S.bulbs.length;
    const u = U(); const m = Math.max(0, Math.min(90, o.minutes)); const f = m / 90; const full = m >= 90;
    const n = Math.floor(m / 2), half = Math.floor(m) % 2 === 1, next = n < 45 ? n : -1, small = o.size < 110;
    const F = S.full, lit = (i) => full || i < n;
    /* lights that really glow, like lit glass beads: lit ones are white-hot cores in a wide pink bloom, and the lines
       between two lit lights glow too; unlit ones are small cool-blue beads on faint blue lines, so the lit part of the
       brain reads at a glance. Sizes vary a little, as in a real network. */
    const sz = (i) => NODE_SZ[i];
    const edges = small ? '' : EDGES.map(([a, b]) => {
      const A1 = NODES_B[a], B1 = NODES_B[b], both = lit(a) && lit(b), one = lit(a) || lit(b), xy = `x1="${A1[0]}" y1="${A1[1]}" x2="${B1[0]}" y2="${B1[1]}"`;
      return both ? `<line ${xy} stroke="${S.halo[1]}" stroke-opacity=".55" stroke-width="2.6"/><line ${xy} stroke="${S.halo[0]}" stroke-width=".9"/>`
        : `<line ${xy} stroke="#5AA8FF" stroke-opacity="${one ? .42 : .3}" stroke-width=".6"/>`;
    }).join('');
    const halos = NODES_B.map(([x, y], i) => lit(i) ? `<circle cx="${x}" cy="${y}" r="${((small ? 9 : 11.5) * sz(i)).toFixed(1)}" fill="url(#nh${u})"/>`
      : small ? '' : `<circle cx="${x}" cy="${y}" r="${(5.5 * sz(i)).toFixed(1)}" fill="url(#nb${u})"/>`).join('');
    const nodes = NODES_B.map(([x, y], i) => {
      const on = lit(i), part = half && i === n, charge = o.charging && i === next && !o.still, k = i % K, z = sz(i);
      if (on || charge) return `<g transform="translate(${x} ${y})"><circle class="bulb is-on${charge ? ' bulb-charging' : ''}" r="${((small ? 3.6 : 3.1) * z).toFixed(2)}" fill="url(#nc${k}${u})"/><circle r="${((small ? 1.6 : 1.35) * z).toFixed(2)}" fill="#fff"/></g>`;
      return `<g transform="translate(${x} ${y})"><circle class="bulb" r="${((small ? 2.3 : 1.7) * z).toFixed(2)}" fill="#6BB6FF" fill-opacity=".85"/><circle r="${(.7 * z).toFixed(2)}" fill="#DDF0FF" opacity=".8"/>${part ? `<circle r="${(5 * z).toFixed(1)}" fill="url(#nh${u})" opacity=".55"/>` : ''}</g>`;
    }).join('');
    const bandCol = full ? F[1] : '#FF6F86', bloom = full && o.bloom && !o.still;
    const band = (d) => `<path d="${d}" fill="none" stroke="${bandCol}" stroke-opacity=".14" stroke-width="1.3" stroke-linecap="round"/>${f > 0 ? `<path d="${d}" pathLength="1" fill="none" stroke="${bandCol}" stroke-opacity=".4" stroke-width="6" stroke-linecap="round" stroke-dasharray="${f.toFixed(3)} 1"/><path d="${d}" pathLength="1" fill="none" stroke="${full ? F[0] : '#FFD2A6'}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${f.toFixed(3)} 1"/>` : ''}`;
    const label = full ? `Head with the brain fully lit${o.style === 'classic' ? ' and pink' : ''}, all 45 lights, 90 minutes` : `Head with ${n} of 45 brain lights lit, ${Math.floor(m)} minutes of glow`;
    return `<svg class="mind-svg mind-future mind-head mind-back${full ? ' mind-full' : ''}${bloom ? ' mind-bloom' : ''}${o.still ? ' mind-still' : ''}" data-style="${o.style}" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="im${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
        <mask id="ik${u}" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="260" height="224" fill="url(#im${u})"/></mask>
        <radialGradient id="bg${u}" cx="50%" cy="48%" r="55%"><stop offset="0" stop-color="${S.inner}" stop-opacity=".6"/><stop offset="1" stop-color="${S.inner}" stop-opacity="0"/></radialGradient>
        <linearGradient id="ew${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${S.bulbs[0][1]}"/><stop offset="1" stop-color="${S.bulbs[1 % K][2]}"/></linearGradient>
        <radialGradient id="nh${u}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".12" stop-color="${S.halo[0]}" stop-opacity=".85"/><stop offset=".34" stop-color="${S.halo[1]}" stop-opacity=".5"/><stop offset=".66" stop-color="${S.halo[2]}" stop-opacity=".14"/><stop offset="1" stop-color="${S.halo[2]}" stop-opacity="0"/></radialGradient>
        <radialGradient id="nb${u}"><stop offset="0" stop-color="#7CC2FF" stop-opacity=".55"/><stop offset=".45" stop-color="#3D8BFF" stop-opacity=".18"/><stop offset="1" stop-color="#3D8BFF" stop-opacity="0"/></radialGradient>
        ${S.bulbs.map((b, k) => `<radialGradient id="nc${k}${u}" cx="40%" cy="35%" r="70%">${stopsOf3(b)}</radialGradient>`).join('')}
        <filter id="gl${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <linearGradient id="bd${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE3EC"/><stop offset=".35" stop-color="${bandCol}"/><stop offset="1" stop-color="${bandCol}" stop-opacity=".35"/></linearGradient>
        ${full ? `<radialGradient id="mp${u}" cx="50%" cy="42%" r="60%">${stopsOf3(F)}</radialGradient>` : ''}
      </defs>
      <g class="mind-g">
      <image href="${HEADIMG}" x="18" y="0" width="224" height="224" preserveAspectRatio="xMidYMid slice" mask="url(#ik${u})" opacity=".6"/>
      <g transform="${BRAIN_B}"><path d="${BRAIN_CORTEX}" fill="#121A3E" fill-opacity=".55" stroke="#9CC4FF" stroke-opacity=".35" stroke-width="2"/>${small ? '' : `<path d="${BRAIN_FOLDS}" fill="none" stroke="#9CC4FF" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>`}
      <path d="${BRAIN_CORTEX}" fill="url(#bg${u})" opacity="${(.1 + f * .75).toFixed(2)}" style="mix-blend-mode:screen"/>
      ${full ? `<g class="mind-pink"><path d="${BRAIN_CORTEX}" fill="url(#mp${u})" opacity=".55" style="mix-blend-mode:screen"/></g>` : ''}</g>
      <g class="nh-edges"${small ? '' : ` filter="url(#gl${u})"`}>${edges}</g>
      <g class="mind-halos${o.still ? '' : ' breathe'}" opacity="${full ? .7 : .92}" style="mix-blend-mode:screen">${halos}</g>
      <g class="mind-bulbs"${small ? '' : ` filter="url(#gl${u})"`}>${nodes}</g>
      ${band(BAND_L)}${band(BAND_R)}
      ${bloom ? `<circle class="mind-burst" cx="130" cy="74" r="74" fill="none" stroke="${F[0]}" stroke-width="4"/>` : ''}
      </g>
    </svg>`;
  }

  /* ---------- concept C: the greying brain ----------
     A whole pink brain in 6 parts. App time greys it part by part (10 min a part); offline time brings parts back (20 min a part).
     grey is 0–6 and may be fractional, so the part that is changing is partly grey. */
  const MID = 'M128 20C124 44 126 70 129 90C132 108 130 128 127 146C125 166 126 186 125 205';
  const SEAMS = [MID, 'M0 106C30 98 60 82 92 96C104 101 118 94 129 90', 'M129 90C142 95 156 100 168 95C200 84 230 98 260 106', 'M0 142C34 132 68 148 96 140C110 136 120 142 127 146', 'M127 146C134 142 146 137 162 141C192 148 226 132 260 142'];
  /* in greying order: lower left, lower right, middle left, middle right, upper left, upper right */
  const PARTS = [
    ['lower left', 'M0 142C34 132 68 148 96 140C110 136 120 142 127 146C125 166 126 186 125 205V224H0Z'],
    ['lower right', 'M127 146C134 142 146 137 162 141C192 148 226 132 260 142V224H125V205C126 186 125 166 127 146Z'],
    ['middle left', 'M0 106C30 98 60 82 92 96C104 101 118 94 129 90C132 108 130 128 127 146C120 142 110 136 96 140C68 148 34 132 0 142Z'],
    ['middle right', 'M129 90C142 95 156 100 168 95C200 84 230 98 260 106V142C226 132 192 148 162 141C146 137 134 142 127 146C130 128 132 108 129 90Z'],
    ['upper left', 'M0 0H128V20C124 44 126 70 129 90C118 94 104 101 92 96C60 82 30 98 0 106Z'],
    ['upper right', 'M128 0H260V106C230 98 200 84 168 95C156 100 142 95 129 90C126 70 124 44 128 20Z'],
  ];
  function pinkBrain(opts) {
    const o = Object.assign({ grey: 0, size: 280, still: false }, opts || {});
    const u = U(), g = Math.max(0, Math.min(6, o.grey)), greyParts = Math.round(g * 10) / 10;
    const pinkLeft = 6 - Math.ceil(g - 0.001);
    const parts = PARTS.map(([name, d], i) => { const lv = Math.max(0, Math.min(1, g - i)); return lv > 0 ? `<path d="${d}" fill="url(#cg${u})" opacity="${lv.toFixed(2)}" data-part="${name}"/>` : ''; }).join('');
    const label = g <= 0 ? 'Pink brain, all 6 parts pink' : `Brain with ${Math.max(0, pinkLeft)} of 6 parts fully pink, ${greyParts} ${greyParts === 1 ? 'part' : 'parts'} greyed`;
    return `<svg class="pinkbrain" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${label}">
      <defs>
        <radialGradient id="cp${u}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#FFDCE7"/><stop offset=".55" stop-color="#F5A2BF"/><stop offset="1" stop-color="#D66A93"/></radialGradient>
        <radialGradient id="cg${u}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#E4E6E8"/><stop offset=".55" stop-color="#B4B8BD"/><stop offset="1" stop-color="#868C93"/></radialGradient>
        <radialGradient id="ch${u}"><stop offset="0" stop-color="#FFD3E2" stop-opacity=".7"/><stop offset=".5" stop-color="#F59AC0" stop-opacity=".2"/><stop offset="1" stop-color="#F59AC0" stop-opacity="0"/></radialGradient>
        <radialGradient id="cl${u}" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#FFF6E4" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6E4" stop-opacity="0"/></radialGradient>
        <clipPath id="cc${u}"><path d="${OUTLINE}"/></clipPath>
      </defs>
      <g class="${o.still ? '' : 'pb-g'}">
      <ellipse cx="130" cy="114" rx="140" ry="114" fill="url(#ch${u})" opacity="${(.2 + .8 * (1 - g / 6)).toFixed(2)}"/>
      <ellipse cx="130" cy="212" rx="78" ry="8" fill="#000" opacity=".22"/>
      <g clip-path="url(#cc${u})">
        <path d="${OUTLINE}" fill="url(#cp${u})"/>
        ${parts}
        <ellipse cx="130" cy="92" rx="118" ry="84" fill="url(#cl${u})"/>
        <path d="${SEAMS.join('')}" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="${FOLDS}" stroke="#B9577D" stroke-opacity=".28" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M58 70Q52 88 58 106" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="${OUTLINE}" fill="none" stroke="#FFE4EE" stroke-opacity=".85" stroke-width="2"/>
      </g>
    </svg>`;
  }

  window.ART = { icon, mind, STYLES, setStyle: (k) => { STYLE = STYLES[k] ? k : 'classic'; return STYLE; }, style: () => STYLE, scene: (k) => (SKIN === 'future' ? voidScene(k === 'calmnight' ? 'night' : TOD) : (SCENES[k] || SCENES.hills)()), sceneAt, setSkin: (k) => { SKIN = k === 'future' ? 'future' : 'classic'; return SKIN; }, skin: () => SKIN, setTod: (t) => { TOD = TODS.includes(t) ? t : todAt(); return TOD; }, tod: () => TOD, todAt, TODS, ambient, cat, app, brain, pinkBrain, CATS, APPS };
})();
