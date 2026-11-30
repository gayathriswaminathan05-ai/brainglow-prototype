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
    const sun = o.orb === false ? { defs: '', art: '' } : t === 'night' ? orb(t, L, u, 340, 232, 10) : t === 'day' ? orb(t, L, u, 342, 248, 12) : t === 'morning' ? orb(t, L, u, 30, 300, 12) : orb(t, L, u, 330, 296, 12);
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
  const SCENES = { deep: () => scene({ plateau: 712 }), calm: () => scene({ plateau: 712, orb: false }), hills: () => scene(), path: () => scene({ plateau: 640, trail: true }), room, lake };
  ['dusk', 'night', 'golden'].forEach(k => { SCENES[k] = SCENES.hills; });
  const sceneAt = (k, t) => { const keep = TOD; TOD = TODS.includes(t) ? t : keep; try { return (SCENES[k] || SCENES.hills)(); } finally { TOD = keep; } };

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
  /* one tiny bulb, drawn once per brain and placed with <use>: a classic pear-shaped glass, filament, and a threaded screw base.
     Upright and as large as the grid allows (about 11 × 19 units) so the shape reads at Home size. */
  const GLASS = 'M-2.3 2.2C-2.3 .4 -4.8 -1.2 -4.8 -4.6A4.8 4.8 0 1 1 4.8 -4.6C4.8 -1.2 2.3 .4 2.3 2.2Z';
  const bulbDefs = (u) => `
        <g id="bo${u}" transform="scale(1.15)"><path d="${GLASS}" fill="rgba(170,182,235,.2)" stroke="rgba(228,234,255,.78)" stroke-width=".8"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="rgba(228,234,255,.5)" stroke-width=".7" stroke-linecap="round"/><rect x="-2.5" y="2.1" width="5" height="3.7" rx="1" fill="#A3A9C4"/><path d="M-2.5 3.3h5M-2.5 4.6h5" stroke="#5E6584" stroke-width=".6"/><rect x="-1.3" y="5.7" width="2.6" height="1.2" rx=".6" fill="#6A7192"/><ellipse cx="-2.3" cy="-6.4" rx="1" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-25 -2.3 -6.4)"/></g>
        <g id="bn${u}" transform="scale(1.15)"><path d="${GLASS}" fill="url(#bl${u})" stroke="#FFE9A8" stroke-width=".7"/><path d="M-1.5 1.8V-3.2Q0 -6.2 1.5 -3.2V1.8" fill="none" stroke="#FFFBEA" stroke-width=".8" stroke-linecap="round"/><rect x="-2.5" y="2.1" width="5" height="3.7" rx="1" fill="#B3B8CF"/><path d="M-2.5 3.3h5M-2.5 4.6h5" stroke="#6A7192" stroke-width=".6"/><rect x="-1.3" y="5.7" width="2.6" height="1.2" rx=".6" fill="#6A7192"/><ellipse cx="-2.3" cy="-6.4" rx="1" ry="1.6" fill="#fff" opacity=".85" transform="rotate(-25 -2.3 -6.4)"/></g>`;
  /* when all 45 bulbs are lit (90 min) the dark brain turns pink; below 90 it is dark again */
  const FOLDS = 'M128 48C120 82 136 118 125 168M70 74C86 79 95 92 92 108M188 74C172 80 166 94 170 110M62 124C80 120 96 126 102 140M198 126C182 122 166 128 160 142M100 154C110 146 122 148 128 158';
  function mind(opts) {
    const o = Object.assign({ minutes: 0, size: 280, still: false, charging: false, dimming: false, bloom: false }, opts || {});
    const u = U(); const m = Math.max(0, Math.min(90, o.minutes)); const f = m / 90; const full = m >= 90;
    const n = Math.floor(m / 2), half = Math.floor(m) % 2 === 1, next = n < 45 ? n : -1;
    const halos = BULBS.slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${(y - 3.4).toFixed(1)}" r="12" fill="url(#bh${u})"/>`).join('');
    const bulbs = BULBS.map(([x, y], i) => {
      const on = i < n, part = half && i === n, charge = o.charging && i === next && !o.still;
      /* an odd minute half-lights the next bulb: the off glass with the warm glass at half strength over it */
      const warm = part ? `<use href="#bn${u}" opacity=".5"/>` : '';
      return `<g transform="translate(${x} ${(y + 2).toFixed(1)})"><use href="#${on || charge ? 'bn' : 'bo'}${u}" class="bulb${on ? ' is-on' : ''}${charge ? ' bulb-charging' : ''}"/>${charge ? '' : warm}</g>`;
    }).join('');
    const bloom = full && o.bloom && !o.still;
    const pink = !full ? '' : `<g class="mind-pink">
        <path d="${OUTLINE}" fill="url(#mp${u})"/>
        <g clip-path="url(#mc${u})"><ellipse cx="130" cy="92" rx="120" ry="86" fill="url(#mq${u})"/></g>
        <path d="${FOLDS}" stroke="#C4507C" stroke-opacity=".55" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M58 70Q52 88 58 106" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="${OUTLINE}" fill="none" stroke="#FFE4EE" stroke-opacity=".85" stroke-width="2"/>
      </g>`;
    return `<svg class="mind-svg${full ? ' mind-full' : ''}${bloom ? ' mind-bloom' : ''}" width="${o.size}" height="${Math.round(o.size * .86)}" viewBox="0 0 260 224" role="img" aria-label="${full ? 'Brain fully lit and pink, all 45 bulbs, 90 minutes' : `Brain with ${n} of 45 bulbs lit, ${Math.floor(m)} minutes of glow`}">
      <defs>
        <radialGradient id="mb${u}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#454D80"/><stop offset=".55" stop-color="#2A3058"/><stop offset="1" stop-color="#181C36"/></radialGradient>
        <radialGradient id="mw${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFC861" stop-opacity=".55"/><stop offset="1" stop-color="#FFC861" stop-opacity="0"/></radialGradient>
        <radialGradient id="ma${u}"><stop offset="0" stop-color="${full ? '#FFD3E2' : '#FFD98A'}" stop-opacity=".6"/><stop offset=".5" stop-color="${full ? '#F59AC0' : '#F0A92B'}" stop-opacity=".18"/><stop offset="1" stop-color="${full ? '#F59AC0' : '#F0A92B'}" stop-opacity="0"/></radialGradient>
        <radialGradient id="bh${u}"><stop offset="0" stop-color="#FFE7A1" stop-opacity=".9"/><stop offset=".45" stop-color="#FFC24D" stop-opacity=".3"/><stop offset="1" stop-color="#F0A92B" stop-opacity="0"/></radialGradient>
        <radialGradient id="bl${u}" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#FFFDF0"/><stop offset=".5" stop-color="#FFE08A"/><stop offset="1" stop-color="#F3AE33"/></radialGradient>
        ${full ? `<radialGradient id="mp${u}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#FFDCE7"/><stop offset=".55" stop-color="#F5A2BF"/><stop offset="1" stop-color="#D66A93"/></radialGradient>
        <radialGradient id="mq${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient>` : ''}
        <clipPath id="mc${u}"><path d="${OUTLINE}"/></clipPath>${bulbDefs(u)}
      </defs>
      <g class="mind-g">
      <ellipse cx="130" cy="118" rx="${(118 + f * 20).toFixed(0)}" ry="${(100 + f * 16).toFixed(0)}" fill="url(#ma${u})" opacity="${(0.15 + f * .85).toFixed(2)}"/>
      <ellipse cx="130" cy="212" rx="78" ry="8" fill="#000" opacity=".25"/>
      <path d="${OUTLINE}" fill="url(#mb${u})"/>
      <g clip-path="url(#mc${u})"><ellipse cx="130" cy="96" rx="130" ry="96" fill="url(#mw${u})" opacity="${(f * .9).toFixed(2)}"/></g>
      <path d="${FOLDS}" stroke="#5A64A0" stroke-opacity=".75" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M58 70Q52 88 58 106" stroke="#fff" stroke-opacity=".22" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="${OUTLINE}" fill="none" stroke="#6C77B8" stroke-opacity=".55" stroke-width="2"/>
      ${pink}
      ${bloom ? '<circle class="mind-burst" cx="130" cy="112" r="112" fill="none" stroke="#FFC4D8" stroke-width="5"/>' : ''}
      <g class="mind-halos${o.still ? '' : ' breathe'}" opacity="${full ? .5 : .75}">${halos}</g>
      <g class="mind-bulbs">${bulbs}</g>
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

  window.ART = { icon, mind, scene: (k) => (SCENES[k] || SCENES.hills)(), sceneAt, setTod: (t) => { TOD = TODS.includes(t) ? t : todAt(); return TOD; }, tod: () => TOD, todAt, TODS, ambient, cat, app, brain, pinkBrain, CATS, APPS };
})();
