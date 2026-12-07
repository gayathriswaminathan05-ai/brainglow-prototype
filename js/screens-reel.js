/* Weekly glow reel (C47). When a whole week stays on the streak (every day offline, or a planned rest day),
   Sunday's Glow Story adds one page that offers the week as a short video to keep or share.
   - Made on the phone (AVFoundation), 1080 x 1920, 19.2 seconds, from the person's own activity log plus the
     activity photos they chose to keep for it, and any photos or short videos they add from Photos.
   - A day with nothing of theirs uses Brainglow's own photo for that activity (a bundled library, night-toned).
   - Music: an original track made for the reel's grid (tools/reel_score.py). 150 BPM, one bar per beat of the reel,
     so every cut, bulb and photo lands on the music. Clips play muted under it.
   - Never anything from Screen Time, never app names, never a buddy's name or numbers.
   - Plus (founder decision, 7 December 2026). On a perfect week everyone can watch their own reel; keeping and
     sharing it (Share to Stories, More ways to share) needs Plus or the trial. Not called "Wrapped". Its animated
     gradient looks take the energy of the big year-end recaps, in Brainglow's own dark colours, bulbs and glow.
   - Written for the people who will see it: friends and family who may never have heard of Brainglow. First person
     ("1 h 10 m off my phone", "What I did instead"), and the last beat says what the app is: "App blocker for real life".
     No text over photos: words sit on the gradient below them.
   - A week that isn't perfect simply gets the usual Glow Story. Nothing says a reel was missed. */
(function () {
  const A = ART, ui = BG.ui, S = BG.screen;
  const ic = (n, cls) => A.icon(n, cls);

  /* ---------- version 1.1: the reel ships after launch (founder, 7 December 2026) ----------
     Version 1.0 leaves the reel out of the app entirely. It's a build-time switch, so the App Store build has no
     hidden or dormant feature (App Review guideline 2.3.1), while TestFlight builds include it for testers. BG.REEL
     is that switch here. Off (default), the 1.0 flows never mention the reel: the Glow Story, Home's story card, the
     photo sheet, ON-16 and ST-15. The GR screens still open from the Screens list. Add ?v11 to the address to
     preview 1.1 with its entry points. */
  BG.REEL = (() => { try { return /[?&]v11\b/.test(location.search); } catch (e) { return false; } })();

  /* ---------- state ---------- */
  const REEL0 = () => ({ perfect: true, kept: ['paint1', 'meditate', 'cook', 'paint2'], added: ['walk'], off: [], rest: -1, sound: false });
  const base0 = BG.base;
  BG.base = () => Object.assign(base0(), { reel: REEL0() });
  if (!BG.state.reel) BG.state.reel = REEL0();
  const R = (s) => Object.assign(REEL0(), s.reel || {});
  const isPlus = (s) => s.plan === 'trial' || s.plan === 'plus';
  const fromOffer = (p) => !!(p && (p.from === 'plus' || p.from === 'onboarding'));
  BG.reelPerfect = (s) => !!R(s).perfect;

  /* ---------- the week (same numbers as the Glow Story: 9 h 40 m, brightest day Thursday) ---------- */
  const DAYS = [
    { d: 'Mon', long: 'Monday', m: 70, act: 'Painting', cat: 'create' },
    { d: 'Tue', long: 'Tuesday', m: 95, act: 'Meditation', cat: 'calm' },
    { d: 'Wed', long: 'Wednesday', m: 60, act: 'Walking', cat: 'move' },
    { d: 'Thu', long: 'Thursday', m: 130, act: 'Reading', cat: 'focus' },
    { d: 'Fri', long: 'Friday', m: 85, act: 'Cooking', cat: 'home' },
    { d: 'Sat', long: 'Saturday', m: 40, act: 'Painting', cat: 'create' },
    { d: 'Sun', long: 'Sunday', m: 100, act: 'Reading', cat: 'focus' },
  ];
  const LAST_WEEK = 540;
  const TINT = { create: '255,196,110', calm: '176,150,255', move: '110,220,170', focus: '130,170,255', home: '255,150,110', rest: '150,170,230' };
  const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ` ${m} m` : ''}` : `${m} m`; };
  const week = (s) => {
    const r = R(s);
    const days = DAYS.map((x, i) => (i === r.rest ? { d: x.d, long: x.long, m: 0, rest: true, cat: 'rest' } : x));
    const total = days.reduce((n, x) => n + x.m, 0);
    const best = days.reduce((a, b) => (b.m > a.m ? b : a));
    return { range: '23–29 Nov', days, total, best, more: total - LAST_WEEK };
  };
  const all = (s) => { const r = R(s); return r.kept.concat(r.added); };
  const picked = (s) => { const r = R(s); return all(s).filter(id => r.off.indexOf(id) < 0); };

  /* ---------- the pictures ----------
     MEDIA stands in for the person's own: four activity photos they kept (AC-14-photo, "Keep for my weekly reel") and
     one short video added from Photos. Each goes on the day it was taken. LIB is Brainglow's own photo per activity
     for days with nothing of theirs. All are generated stand-ins (Higgsfield, Nano Banana 2.1) for the prototype. */
  const IMG = (n) => `img/reel/${n}.jpg`;
  const MEDIA = {
    paint1: { day: 'Mon', kind: 'photo', label: 'Watercolour of green hills' },
    meditate: { day: 'Tue', kind: 'photo', label: 'A candle and a cushion by the window' },
    cook: { day: 'Fri', kind: 'photo', label: 'Dinner from above' },
    paint2: { day: 'Sat', kind: 'photo', label: 'Painted marigolds on a small canvas' },
    walk: { day: 'Wed', kind: 'video', label: 'A walk in the park at golden hour', secs: 8 },
  };
  // several per activity in the app, so a week with two Reading days never shows the same picture twice
  const LIB = { create: ['lib-create', 'lib-create2'], calm: ['lib-calm'], move: ['lib-move'], focus: ['lib-focus', 'lib-focus2'], home: ['lib-home'], rest: ['lib-rest'] };
  const img = (n) => `<img src="${IMG(n)}" alt="" decoding="async" draggable="false">`;

  /* ---------- looks: the reel's animated gradient backdrops ----------
     Each look is a dark base, four soft glows that drift and loop with the reel (19.2 s), and a second set of glows
     that takes over on the drop (the week's total). Every downbeat brightens it a little. Picked from the same seed
     as the music, so each reel gets one; the person can change it (GR-05). In the app: SwiftUI MeshGradient or a small
     Metal shader, rendered into the export frame by frame. */
  const LOOKS = {
    aurora: { name: 'Aurora', base: '#06101F', glow: ['#13C8A8', '#4E5BFF', '#9B4DF0', '#1FB8E0'], drop: ['#FF5FA2', '#FFB347', '#7C4DFF', '#FF7A59'] },
    ember: { name: 'Ember', base: '#16060D', glow: ['#FF5A36', '#E8287E', '#7029B8', '#FFAA1D'], drop: ['#FFD166', '#FF4D8D', '#FF7A3D', '#B83CFF'] },
    lagoon: { name: 'Lagoon', base: '#03131B', glow: ['#00A6D6', '#2EC4B6', '#3A2FB8', '#5ED6F0'], drop: ['#A3F7BF', '#38BDF8', '#818CF8', '#2DD4BF'] },
    bloom: { name: 'Bloom', base: '#14081C', glow: ['#FF6FAE', '#B66DFF', '#FF9474', '#6E5BFF'], drop: ['#FFD27A', '#FF5FA2', '#FFA3C4', '#9F7AEA'] },
    dusk: { name: 'Dusk', base: '#0D0A22', glow: ['#F49A63', '#D9487A', '#5F45F0', '#2A3B8F'], drop: ['#FFC07A', '#FF6B8B', '#8B7BFF', '#FF9A5A'] },
    night: { name: 'Night', base: '#050816', glow: ['#3346C8', '#6236D9', '#1C64E0', '#C9A24A'], drop: ['#FFD27A', '#7AA2FF', '#B07CFF', '#FFB54A'] },
  };
  const LOOK_IDS = Object.keys(LOOKS);
  const lookOf = (s) => { const r = R(s); return LOOKS[r.look] ? r.look : r.rest >= 0 ? 'dusk' : picked(s).length ? 'aurora' : 'ember'; };
  const lookVars = (id) => { const L = LOOKS[id]; return `--v0:${L.base};${L.glow.map((c, i) => `--g${i + 1}:${c}`).join(';')};${L.drop.map((c, i) => `--d${i + 1}:${c}`).join(';')}`; };
  const backdrop = () => '<span class="gr-bg" aria-hidden="true"><span class="gr-glow"><i></i><i></i><i></i><i></i></span><span class="gr-glow gr-drop"><i></i><i></i><i></i><i></i></span><b></b></span>';

  /* ---------- the reel: 12 bars of the music, one bar per beat (19.2 s), looped in the preview ----------
     SYNC is the grid the music is written on (tools/reel_score.py reads it and refuses to build if they differ).
     150 BPM: a beat is 0.4 s, a bar 1.6 s. Intro bulbs light on eighth notes from beat 2; each day's new bulb on beat 2;
     the "Made this week" photos pop in on four eighth notes. The brain's 45 lights come on one by one between brain0 and
     brain1, faster and faster (brainCurve), and the brain turns pink on the bar-2 downbeat with the seventh bulb. */
  const SYNC = { bpm: 150, bars: 12, introBulb0: 0.4, introBulbStep: 0.2, dayBulb: 0.4, popStep: 0.2, brain0: 0.05, brain1: 1.5, brainCurve: 0.6, firstSound: 0.0001 };
  const BEAT = 240 / SYNC.bpm, BEATS = SYNC.bars, LOOP = BEAT * BEATS;
  const bulbs = (n, lit, o = {}) => `<span class="gr-bulbs ${o.anim ? 'anim' : ''}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < lit ? 'on' : ''}${o.fresh && i === lit - 1 ? ' new' : ''}" style="--i:${i}"></i>`).join('')}</span>`;
  const sc = (beat, inner, o = {}) => `<div class="gr-sc ${o.two ? 's2' : ''} ${o.pv ? 'pv' : ''}" style="--dl:${(beat * BEAT).toFixed(1)}s${o.tint ? `;--tint:${o.tint}` : ''}">${inner}</div>`;
  const mediaFrame = (id) => MEDIA[id].kind === 'video'
    ? `<span class="gr-ph"><span class="gr-mv">${img(id)}</span></span>`
    : `<span class="gr-ph"><span class="gr-kb">${img(id)}</span></span>`;
  const libFrame = (cat, n) => { const l = LIB[cat] || LIB.focus; return `<span class="gr-ph gr-lib"><span class="gr-kb">${img(l[(n || 0) % l.length])}</span></span>`; };
  /* the intro's brain: the dark brain with a lit one over it. In the lit one each light, its halo and every line between
     two lights get a time (--t), so they come on one by one from the centre outwards, faster and faster, each with a
     glint in the music; the brain turns pink on the downbeat after the last one. The art is the app's own (A.mind);
     only its markup is tagged here. In the app: the same timings drive the brain view while the export renders. */
  const lightAt = (k) => SYNC.brain0 + (SYNC.brain1 - SYNC.brain0) * Math.pow(k / 44, SYNC.brainCurve);
  function brainLighting() {
    let k = 0, h = 0;
    const at = {};
    let lit = A.mind({ minutes: 90, size: 200, still: true })
      .replace(/<g transform="translate\(([-\d.]+) ([-\d.]+)\)">/g, (all, x, y) => { const t = lightAt(Math.min(k, 44)); at[x + ' ' + y] = t; k++; return `<g class="gr-n" style="--t:${t.toFixed(3)}s" transform="translate(${x} ${y})">`; })
      .replace(/(<g class="mind-halos[^>]*>)([\s\S]*?)(<\/g>)/, (all, a, inner, b) => a + inner.replace(/<circle /g, () => `<circle class="gr-h" style="--t:${lightAt(Math.min(h++, 44)).toFixed(3)}s" `) + b);
    // a line glows once both of its lights are on
    lit = lit.replace(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g, (all, x1, y1, x2, y2) => {
      const t = Math.max(at[x1 + ' ' + y1] ?? SYNC.brain1, at[x2 + ' ' + y2] ?? SYNC.brain1);
      return `<line class="gr-e" style="--t:${t.toFixed(3)}s" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
    });
    return `<span class="gr-brain gr-light"><span class="gr-off">${A.mind({ minutes: 0, size: 200, still: true })}</span><span class="gr-on">${lit}</span></span>`;
  }
  function reel(s) {
    const w = week(s), use = picked(s), r = R(s);
    const own = (x) => (x.rest ? null : use.find(id => MEDIA[id].day === x.d) || null);
    const pv = w.days.findIndex(x => own(x));
    const restN = w.days.filter(x => x.rest).length;
    const intro = sc(0, `${brainLighting()}
        <span class="gr-k">${w.range}</span><span class="gr-big">7 days</span><span class="gr-l">${restN ? 'Phone down six days, and one rest day' : 'I put my phone down every day'}</span>${bulbs(7, 0, { anim: true })}`, { two: true, pv: pv < 0 });
    const seen = {};
    const days = w.days.map((x, i) => {
      const id = own(x);
      const frame = id ? mediaFrame(id) : libFrame(x.cat, (seen[x.cat] = (seen[x.cat] || 0) + 1) - 1);
      const words = x.rest ? `<span class="gr-dn">${x.long}</span><span class="gr-dm">Rest day</span><span class="gr-da">That counts too</span>`
        : `<span class="gr-dn">${x.long}</span><span class="gr-dm">${hm(x.m)} off my phone</span><span class="gr-da">${x.act}</span>`;
      return sc(2 + i, `${x === w.best ? '<span class="gr-k">My best day</span>' : ''}${frame}${words}${bulbs(7, i + 1, { fresh: true })}`, { pv: i === pv, tint: TINT[x.cat] });
    }).join('');
    const total = sc(9, `<span class="gr-k">My week</span><span class="gr-big">${hm(w.total)}</span><span class="gr-l">off my phone, doing real things</span>${w.more > 0 ? `<span class="gr-da">${hm(w.more)} more than last week</span>` : ''}${bulbs(7, 7)}`);
    const mine = use.filter(id => MEDIA[id].kind === 'photo').concat(use.filter(id => MEDIA[id].kind === 'video')).slice(0, 4);
    const pics = mine.length >= 2
      ? sc(10, `<span class="gr-k">What I did instead</span><span class="gr-grid n${mine.length}">${mine.map((id, i) => `<span class="gr-ph" style="--i:${i}">${img(id)}</span>`).join('')}</span>`)
      : sc(10, `<span class="gr-k">What I did most</span>${libFrame('focus')}<span class="gr-dn">Reading</span><span class="gr-dm">3 h 20 m</span>`, { tint: TINT.focus });
    const outro = sc(11, `<span class="gr-brain gr-pink">${A.mind({ minutes: 90, size: 200, still: true })}</span><span class="gr-mark">Brainglow</span><span class="gr-l">App blocker for real life</span><span class="gr-da">On the App Store</span>`);
    const grid = `--T:${LOOP.toFixed(1)}s;--b0:${SYNC.introBulb0}s;--b8:${SYNC.introBulbStep}s;--bd:${SYNC.dayBulb}s;--bp:${SYNC.popStep}s`;
    return `<div class="gr-frame" style="${grid};${lookVars(lookOf(s))}" ${r.paused ? 'data-paused' : ''}>${backdrop()}${intro}${days}${total}${pics}${outro}<span class="gr-prog" aria-hidden="true"><i></i></span></div>`;
  }
  BG.reel = reel;

  /* ---------- GR-00: the Glow Story page that offers the reel (perfect weeks only) ---------- */
  const SPEC_STORY = 'Story frame as the other Glow Story pages: progress bars, "Your Glow Story · 23–29 Nov", close.';
  S({ id: 'GR-00', name: 'Glow Story: a perfect week', group: 'Weekly reel (1.1)', wf: 'new', light: true,
    spec: { purpose: 'Version 1.1, after launch (founder, 7 December 2026). Reward a whole week on the streak with something to keep: the week as a short video reel. Shown only when every day was offline (or a planned rest day). Everyone can watch it; keeping and sharing it is Plus.',
      layout: `${SPEC_STORY} Pink night. Seven big bulbs in a row (30 pt, 14 pt apart) light one after another, then "A perfect week", "7 days, all lit" in large type and one line. A light button "Watch your reel" pinned at the bottom.`,
      components: ['Story frame (progress bars, close)', 'Bulb row (7)', 'Light button'],
      states: ['Default: 7 of 7 days offline', 'With a rest day: "7 days on your streak" and "One rest day, and that counts."', 'Not a perfect week: the page is skipped and nothing mentions a reel', 'Reel still being made: the button reads "Making your reel…" with a soft shimmer for up to 5 s'],
      interactions: ['It sits just before the share page (GS-06). Like the share page it waits for a tap instead of auto-advancing. "Watch your reel" (pinned at the bottom) opens GR-01 (push, 380 ms); tapping the right side moves on to the share page.', 'After the story has been seen, Home’s story card becomes "Your week, as a reel" and opens GR-01 directly until next Sunday.', 'Bulbs light 120 ms apart with a soft tick haptic on the last one. Reduced motion shows them lit.'],
      a11y: 'Heading "A perfect week. 7 days, all lit." The bulb row is decorative. The button reads "Watch your reel".',
      responsive: 'Bulbs shrink to 30 pt on small phones; the title wraps before the bulbs shrink further.' },
    render: (s) => {
      const restN = week(s).days.filter(x => x.rest).length;
      return BG.gs.frame('GR-00', s, `<div class="scene">${A.sceneAt('calm', 'night')}</div>`, `
      <span class="gr-seven" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>
      <div class="gs-kicker">A perfect week</div>
      <div class="gs-title">${restN ? '7 days on your streak' : '7 days, all lit'}</div>
      <div class="gs-sub">${restN ? 'One rest day, and that counts. ' : ''}We made your week into a short reel.</div>`,
      { cls: 'gs-pink gs-last', foot: `<div class="gs-foot">${ui.btn('Watch your reel', { kind: 'light', go: 'GR-01', icon: 'play' })}</div>` }); },
    mount: (el) => BG.gs.mount(el, 'GR-00') });

  /* ---------- GR-01: the reel ---------- */
  const SPEC_REEL = {
    purpose: 'Version 1.1, after launch (founder, 7 December 2026). Play the week back as a short reel to keep or share: each day’s activity, with the person’s own photos and clips where they chose some (Brainglow’s own photo for that activity where they didn’t), then the week’s total, all cut to an original track.',
    layout: 'Night. Top bar with Close and "Your week, as a reel". The 9:16 player (248 pt wide, 22 pt corners) centred, a thin progress line inside its top edge and a round music button (34 pt) just under it on the right, outside the picture. Under the player two cells side by side: Photos and videos (how many) and Look (its name). Share to Stories (light button) and More ways to share (text button) pinned at the bottom.',
    components: ['Top bar', 'Reel player (9:16)', 'Music button', 'Animated gradient look', 'Bulb row', 'Option cells (Photos and videos, Look)', 'Light button', 'Text button', 'Share sheet'],
    states: [
      'Default (GR-01): 12 bars of the music, 1.6 s each (19.2 s). Intro (2 bars): the brain, "7 days", "I put my phone down every day" while 7 bulbs light on 7 eighth notes. The brain starts dark and its 45 lights glow up one by one from the centre outwards, faster and faster (0.05 to 1.5 s), each with a glint in the music; on the bar-2 downbeat, with the seventh bulb, the brain turns pink with a small hit. One bar per day: the picture in a 4:5 frame, then the day, "1 h 10 m off my phone" and the activity underneath, and that day’s bulb lighting on beat 2; the best day also says "My best day". Then the total on the drop ("My week", 9 h 40 m "off my phone, doing real things", 40 m more than last week), "What I did instead" (up to 4 photos popping in on eighth notes), and the Brainglow mark with "App blocker for real life" and "On the App Store" as the music settles. All on the reel’s animated gradient look (GR-05)',
      'Words: written in the first person for the friends and family who will see it and may not know Brainglow. They say what the time was (off my phone, doing real things) instead of app words like "offline", "glow" or "brightest day", and the last bar names the app and what it is',
      'Pictures: the person’s own photo for a day if they kept or added one; their video if they added one (1.6 s of it, muted, moving); otherwise Brainglow’s own photo for that activity (bundled, several per activity, so two Readings in a week don’t repeat)',
      'No photos of their own (GR-03): every day uses Brainglow’s photos and the grid bar shows the favourite activity. Just as finished, never a lesser version',
      'With a rest day: that day says "Rest day. That counts too." over a calm bedroom photo and the intro says "Phone down six days, and one rest day"',
      'Music on (default in the app; it follows the ring/silent switch) or off. In the prototype it starts off because browsers need a tap first',
      'Making your reel: the first open after Sunday 6 pm shows the brain charging for up to 5 s while the phone makes the video',
      'Free plan: the reel still plays in full, with music (it is their own week and the streak’s reward). Share to Stories and More ways to share give way to one line, "Keep and share your reel with Plus.", and one button, "Try Plus free for 7 days" (ST-15 as a modal; from ST-15 or onboarding it goes back). A perfect week is one of the happy moments Plus may be offered (pricing doc §3.3)',
      'Plus ended: the same as the free plan. Reels already saved to Photos stay there',
      'Under 13: no Share or Save; one line says "Your reel stays on this phone."',
      'Paused: tapping the player pauses and resumes picture and music together; the progress line stops',
    ],
    interactions: [
      'Plays on open, loops, and pauses on tap. Every cut is on a downbeat. Beats cross-fade (300 ms) with a slight rise; photos ease from 114% to 100% (Ken Burns); a video plays forward with a slight sway. Bulbs light on the note.',
      'The music button turns the track on or off (selection haptic); it is part of the player, not the video. The saved video always has the music.',
      'Music: every reel gets its own piece, composed on the phone when the reel is made (tools/reel_score.py, ported to Swift; about a second of work, no server, no AI model, nothing to license). It is seeded by the person and the week, so key, chords, groove, sounds and tune differ from reel to reel, and shaped by the week: each day’s bell is pitched by that day’s time offline, the brightest day gets a splash, a rest day goes quiet, and the photos bar has one note per photo. It is always on the reel’s grid (150 BPM, one bar per beat of the reel), so every cut, bulb, brain light and photo lands on a sound; the composer checks every sync point on the encoded file (within 10 ms). Instagram and Facebook still let people swap the music.',
      'Photos and videos opens GR-02. With Plus, Share to Stories hands the reel straight to Instagram’s story editor in one tap (no Instagram on the phone: the button reads "Share reel" and opens GR-04). More ways to share opens GR-04: Instagram Reels, WhatsApp, Facebook, Save video, or any other app through More.',
      'The video is made on the phone (AVFoundation, 1080 x 1920, H.264 and AAC, 19.2 s, under 12 MB): under Instagram Stories’ 20 s limit for shared video, so it posts as one story. It is kept on the phone for 4 weeks unless saved.',
      'It never contains Screen Time numbers, app names, buddies or the person’s name. Words never sit on top of a photo.',
    ],
    a11y: 'The player is one button, "Your week, as a reel. Play or pause", with a text alternative read before it: "7 days with my phone down. Monday, painting, 1 hour 10 minutes …, 9 hours 40 minutes in all." The music button is a toggle, "Music", with its state read. Reduced motion: no zoom, sway or pops, beats only cross-fade, and the brain’s lights fade on without popping; the music still plays. Exported video has burned-in words, so no captions are needed.',
    responsive: 'The player keeps 9:16 and shrinks to fit above the buttons on small phones (minimum 200 pt wide). The reel itself is drawn in proportion to its width, so the export, the preview and the share thumbnail match.',
  };
  const SND_ON = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11';
  const SND_OFF = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5';
  const sndIc = (on) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? SND_ON : SND_OFF}"/></svg>`;
  const reelScreen = (s, p) => {
    const n = picked(s).length, u13 = s.ageRange === 'u13', on = !!R(s).sound;
    const offer = ui.btn(BG.plus.hasTrial() ? `Try Plus free for ${BG.plus.days()}` : 'See Brainglow Plus', fromOffer(p) ? { back: true } : { go: 'ST-15', mode: 'modal' });
    const acts = u13 ? '<div class="t-cap center">Your reel stays on this phone.</div>'
      : isPlus(s) ? `${ui.btn('Share to Stories', { kind: 'light', act: 'grShared', icon: 'export', data: { 'data-via': 'stories' } })}${ui.btn('More ways to share', { kind: 'ghost', sheet: 'grShare' })}`
      : `<div class="t-cap center" style="margin-bottom:4px">Keep and share your reel with Plus.</div>${offer}`;
    return `${ui.topbar({ left: 'close', title: 'Your week, as a reel' })}
      <div class="scroll" style="padding-top:104px;padding-bottom:180px"><div class="stack g4" style="align-items:center">
        <div class="gr-stage"><button class="gr-player" data-act="grPlay" aria-label="Your week, as a reel. Play or pause">${reel(s)}</button>
          <button class="gr-snd" data-act="grSound" aria-pressed="${on}" aria-label="Music">${sndIc(on)}</button></div>
        <div class="gr-opts"><button class="gr-opt" data-go="GR-02"><b>Photos and videos</b><span>${n ? `${n} from this week` : 'None yet'}</span></button><button class="gr-opt" data-go="GR-05"><b>Look</b><span>${LOOKS[lookOf(s)].name}</span></button></div>
      </div></div>
      <div class="cta gr-cta">${acts}</div>`;
  };
  const reelMount = (el) => music.attach(el);
  // each variant sets the whole week, so jumping between them never leaves one's photos or rest day behind (music stays as set)
  const DEMO = (o) => Object.assign({ perfect: true, kept: ['paint1', 'meditate', 'cook', 'paint2'], added: ['walk'], off: [], rest: -1 }, o || {});
  S({ id: 'GR-01', name: 'Your week, as a reel', group: 'Weekly reel (1.1)', wf: 'new', demo: { plan: 'plus', reel: DEMO() }, spec: SPEC_REEL, render: reelScreen, mount: reelMount });
  S({ id: 'GR-01-free', name: 'Reel on the free plan', group: 'Weekly reel (1.1)', wf: 'new', variantOf: 'GR-01', demo: { plan: 'free', reel: DEMO() },
    spec: Object.assign({}, SPEC_REEL, { purpose: 'Version 1.1, after launch (founder, 7 December 2026). The free plan on a perfect week: the reel plays in full, music and all, and keeping or sharing it is offered with Plus. One line and one button; no countdown, no blur, no nagging.' }), render: reelScreen, mount: reelMount });
  S({ id: 'GR-01-rest', name: 'Reel with a rest day', group: 'Weekly reel (1.1)', wf: 'new', variantOf: 'GR-01', demo: { plan: 'plus', reel: DEMO({ rest: 2 }) },
    spec: Object.assign({}, SPEC_REEL, { purpose: 'Version 1.1, after launch (founder, 7 December 2026). A week kept on the streak with one planned rest day still earns the reel; the rest day gets a calm bar of its own.' }), render: reelScreen, mount: reelMount });
  S({ id: 'GR-03', name: 'Reel without photos', group: 'Weekly reel (1.1)', wf: 'new', variantOf: 'GR-01', demo: { plan: 'plus', reel: DEMO({ kept: [], added: [] }) },
    spec: Object.assign({}, SPEC_REEL, { purpose: 'Version 1.1, after launch (founder, 7 December 2026). No photos or videos of their own this week: the reel is made from the activities alone, with Brainglow’s own photo for each and the week’s numbers, on the same music. Just as finished, never a lesser version.' }), render: reelScreen, mount: reelMount });

  /* ---------- the music in the prototype: the Glow track, kept in step with the picture ----------
     The picture is CSS animation on the reel's timeline; the music is Web Audio, looped sample-exactly. Whenever
     either starts, pauses, resumes or re-renders, the music is re-cued to the picture's position (plus the output
     latency), so a downbeat is heard when its cut is seen. */
  // every reel has its own piece (tools/reel_score.py composes one per person and week); the demo reels have three
  const trackFor = (s) => { const r = R(s); return r.rest >= 0 ? 'rest' : picked(s).length ? 'photos' : 'plain'; };
  const music = (() => {
    const AU = { ctx: null, gain: null, buf: null, lead: 0, track: '', loads: {}, src: null, el: null, t0: 0, p0: 0, timer: 0 };
    const frame = () => AU.el && AU.el.querySelector('.gr-player .gr-frame');
    const onReel = () => { const c = BG.current(); const d = c && BG.screens[c.id]; return !!(d && d.render === reelScreen && AU.el && document.contains(AU.el)); };
    const pos = (f) => { const a = f && f.querySelector('.gr-prog i'); const an = a && a.getAnimations ? a.getAnimations()[0] : null; return an ? ((an.currentTime || 0) / 1000) % LOOP : null; };
    const stop = () => { if (AU.src) { try { AU.src.stop(); } catch (e) { /* already stopped */ } AU.src.disconnect(); AU.src = null; } };
    const load = () => {
      const t = trackFor(BG.state);
      if (!AU.loads[t]) AU.loads[t] = fetch(`img/reel/music-${t}.m4a`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => AU.ctx.decodeAudioData(b)).then(buf => {
          const d = buf.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
          let i = 0; while (i < d.length && Math.abs(d[i]) < pk * 0.02) i++;
          return { buf, lead: Math.max(0, i / buf.sampleRate - SYNC.firstSound) };
        });
      return AU.loads[t].then(x => { AU.buf = x.buf; AU.lead = x.lead; AU.track = t; });
    };
    const cue = () => {
      stop();
      const f = frame();
      if (!AU.buf || !BG.state.reel || !BG.state.reel.sound || !onReel() || !f || f.hasAttribute('data-paused')) return;
      const lat = AU.ctx.outputLatency || AU.ctx.baseLatency || 0;
      const p = ((pos(f) || 0) + lat) % LOOP;
      const s = AU.ctx.createBufferSource();
      s.buffer = AU.buf; s.loop = true; s.loopStart = AU.lead; s.loopEnd = AU.lead + LOOP;
      s.connect(AU.gain); s.start(0, AU.lead + p);
      AU.src = s; AU.t0 = AU.ctx.currentTime; AU.p0 = p;
    };
    const watch = () => {
      clearInterval(AU.timer);
      AU.timer = setInterval(() => {
        if (!onReel()) { stop(); clearInterval(AU.timer); return; }
        const f = frame(); if (!AU.src || !f) return;
        const lat = AU.ctx.outputLatency || AU.ctx.baseLatency || 0;
        const want = ((pos(f) || 0) + lat) % LOOP, have = (AU.p0 + AU.ctx.currentTime - AU.t0) % LOOP;
        const off = Math.abs(want - have); if (Math.min(off, LOOP - off) > 0.03) cue();
      }, 500);
    };
    return {
      attach(el) { AU.el = el; if (AU.ctx && BG.state.reel && BG.state.reel.sound) { AU.ctx.resume(); load().then(() => { cue(); watch(); }).catch(() => {}); } else stop(); },
      toggle(on) {
        if (on && !AU.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return Promise.reject(new Error('no audio')); AU.ctx = new C(); AU.gain = AU.ctx.createGain(); AU.gain.gain.value = 0.9; AU.gain.connect(AU.ctx.destination); }
        if (!on) { stop(); return Promise.resolve(); }
        AU.ctx.resume();
        return load().then(() => { cue(); watch(); });
      },
      cue,
    };
  })();

  /* ---------- GR-02: pick photos and videos ---------- */
  S({ id: 'GR-02', name: 'Photos and videos in your reel', group: 'Weekly reel (1.1)', wf: 'new',
    spec: { purpose: 'Version 1.1, after launch (founder, 7 December 2026). Let the person choose exactly what goes in: photos they kept from this week’s activities, plus any photos or short videos they add from Photos.',
      layout: 'Night. Top bar with Back and "Photos and videos". One line, then a 3-column grid of 4:5 tiles (12 pt gaps) with the day under each (and the length for a video), then an "Add from Photos" tile. One privacy line, and a button pinned at the bottom.',
      components: ['Top bar', 'Photo tile (selectable)', 'Video tile (selectable, play mark)', 'Add tile', 'Primary button'],
      states: ['Default: 4 kept photos and 1 added video, all chosen', 'Some unticked: the button reads "Use 4"', 'None chosen: "Make it without photos" (GR-03)', 'Nothing kept this week: only the Add tile, with "Photos you keep from activities show up here."', 'A video longer than 60 s: "Pick a video under a minute" and it isn’t added'],
      interactions: ['Tap a tile to include or leave it out (a check and a cyan ring; 160 ms). Add from Photos opens the system picker for photos and videos (PHPicker), so Brainglow sees only what is chosen.',
        'Each picture goes on the day it was taken. If a day has two, the video wins and the photo moves to "Made this week". Pictures from outside the week can’t be added.',
        'A video gives the reel 1.6 s (one bar): the steadiest stretch near its middle, muted, under the music. The original stays in Photos untouched.',
        'The button goes back to GR-01 and the reel is remade on the phone in a second or two.',
        'Activity photos are only kept past 24 hours if the person switched on "Keep for my weekly reel" when taking them (AC-14-photo); they are deleted after Sunday’s reel. Added photos and videos are never copied out of Photos until the reel is made.'],
      a11y: 'Each tile is a toggle button read as "Monday, photo, watercolour of green hills, in your reel" or "Wednesday, video, 8 seconds, a walk in the park at golden hour, in your reel". The grid is a group labelled "Photos and videos for your reel".',
      responsive: 'Two columns at the largest text sizes; tiles keep 4:5.' },
    render: (s) => {
      const r = R(s), n = picked(s).length, dayIx = (id) => DAYS.findIndex(x => x.d === MEDIA[id].day);
      const ids = all(s).slice().sort((a, b) => dayIx(a) - dayIx(b));
      const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1);
      const tiles = ids.map(id => { const on = r.off.indexOf(id) < 0, p = MEDIA[id], vid = p.kind === 'video'; const day = DAYS.find(x => x.d === p.day);
        return `<div class="gr-pick-it"><button class="gr-pick ${on ? 'on' : ''}" data-act="grPick" data-id="${id}" aria-pressed="${on}" aria-label="${day.long}, ${vid ? `video, ${p.secs} seconds` : 'photo'}, ${lc(p.label)}${on ? ', in your reel' : ''}">${img(id)}${vid ? `<span class="gr-vid" aria-hidden="true">${ic('play', 'sm')}</span>` : ''}<span class="gr-tick" aria-hidden="true">${on ? ic('check', 'sm') : ''}</span></button><span class="t-cap">${day.d}${vid ? `, ${p.secs} s` : ''}</span></div>`; }).join('');
      return `${ui.topbar({ left: 'back', title: 'Photos and videos' })}
      <div class="scroll" style="padding-top:104px;padding-bottom:140px"><div class="stack g4">
        <div class="t-body">${ids.length ? 'Pick what goes in your reel.' : 'Photos you keep from activities show up here.'}</div>
        <div class="gr-picks" role="group" aria-label="Photos and videos for your reel">${tiles}<div class="gr-pick-it"><button class="gr-pick gr-add" data-act="grAdd" aria-label="Add from Photos">${ic('plus')}</button><span class="t-cap">Add</span></div></div>
        <div class="t-cap">They stay on this phone. Your reel only leaves it when you share it.</div>
      </div></div>
      <div class="cta">${ui.btn(n ? `Use ${n}` : 'Make it without photos', { back: true })}</div>`; } });

  /* ---------- GR-05: the look ---------- */
  S({ id: 'GR-05', name: 'The look of your reel', group: 'Weekly reel (1.1)', wf: 'new', demo: { reel: DEMO() },
    spec: { purpose: 'Version 1.1, after launch (founder, 7 December 2026). The set of animated gradient looks a reel can have, and a way to change this week’s. Each reel gets one picked with its music; the person can swap it before sharing.',
      layout: 'Night. Top bar with Back and "Look". One line, then a 3-column grid of 9:16 tiles (12 pt gaps), each playing its look with seven lit bulbs, its name underneath; the chosen one has a cyan ring and a check. Done pinned at the bottom.',
      components: ['Top bar', 'Look tile (animated, selectable)', 'Primary button'],
      states: ['Default: the look picked for this week is chosen ("Picked for this week" under its name)', 'Another chosen: it plays in the reel as soon as the person goes back', 'Reduced motion: the tiles hold still'],
      interactions: ['Tap a tile to choose it (selection haptic, 160 ms ring). Done goes back to GR-01, which plays with the new look straight away; the music doesn’t change.',
        'The six looks: Aurora (teal, indigo, violet), Ember (red, magenta, gold), Lagoon (cyan, sea green, deep blue), Bloom (pink, lilac, coral), Dusk (peach, rose, violet) and Night (deep blue, violet, a warm star). Each has a second set of colours that takes over on the drop, and every downbeat brightens it a little.',
        'Looks are dark by design (Future stays dark) and are drawn behind the words, never over a photo. New looks can ship without an app update as a small list of colours.'],
      a11y: 'Each tile is a toggle named by its look ("Aurora, chosen"). The grid is a group labelled "Looks". The animation is decorative.',
      responsive: 'Two columns at the largest text sizes; tiles keep 9:16.' },
    render: (s) => {
      const cur = lookOf(s), auto = (() => { const r = R(s); return r.rest >= 0 ? 'dusk' : picked(s).length ? 'aurora' : 'ember'; })();
      const tiles = LOOK_IDS.map(id => { const on = id === cur;
        return `<div class="gr-pick-it"><button class="gr-look ${on ? 'on' : ''}" data-act="grLook" data-id="${id}" aria-pressed="${on}" aria-label="${LOOKS[id].name}${on ? ', chosen' : ''}"><span class="gr-frame" style="--T:${LOOP.toFixed(1)}s;${lookVars(id)}">${backdrop()}<span class="gr-sc pv gr-still">${bulbs(7, 7)}</span></span><span class="gr-tick" aria-hidden="true">${on ? ic('check', 'sm') : ''}</span></button><span class="t-cap">${LOOKS[id].name}${id === auto ? '<br>Picked for this week' : ''}</span></div>`; }).join('');
      return `${ui.topbar({ left: 'back', title: 'Look' })}
      <div class="scroll" style="padding-top:104px;padding-bottom:140px"><div class="stack g4">
        <div class="t-body">Pick the colours for your reel. The music stays the same.</div>
        <div class="gr-picks" role="group" aria-label="Looks">${tiles}</div>
      </div></div>
      <div class="cta">${ui.btn('Done', { back: true })}</div>`; } });

  /* ---------- GR-04: share ---------- */
  /* where a reel can go: Instagram (Stories, Reels), WhatsApp and Facebook, the same in every country (founder,
     7 December 2026). TikTok is left out everywhere: it has been banned in India since June 2020 and its developer site
     is blocked there too. Snapchat and Messages are left out as well; More still reaches any app on the phone. A tile
     shows only if its app is on the phone; Save video and More always show. */
  const tile = (bg, ch, fg) => `<span class="appic" style="background:${bg};color:${fg || '#fff'}" aria-hidden="true">${ch}</span>`;
  const TARGETS = [
    { via: 'stories', label: 'Stories', name: 'Instagram Stories', ic: () => A.app('Instagram') },
    { via: 'reels', label: 'Reels', name: 'Instagram Reels', ic: () => A.app('Instagram') },
    { via: 'whatsapp', label: 'WhatsApp', name: 'WhatsApp', ic: () => A.app('WhatsApp') },
    { via: 'facebook', label: 'Facebook', name: 'Facebook Stories', ic: () => tile('#1B6FE8', 'f') },
    { via: 'save', label: 'Save video', name: 'Save video to Photos', ic: () => ic('download') },
    { via: 'more', label: 'More', name: 'More apps', ic: () => ic('export') },
  ];
  BG.sheet('grShare', (s) => `<div class="stack g4">
      <div class="row g3"><div class="gr-thumb">${reel(s)}</div><div class="stack g1"><div class="t-head">Share your reel</div><span class="t-cap">A ${LOOP.toFixed(0)}-second video of your perfect week, with its music. No app names or Screen Time data, ever.</span></div></div>
      <div class="share-row gr-share">${TARGETS.map(t => `<button data-act="grShared" data-via="${t.via}" aria-label="${t.name}"><span class="share-ic">${t.ic()}</span>${t.label}</button>`).join('')}</div>
    </div>`);
  S({ id: 'GR-04', name: 'Share your reel', group: 'Weekly reel (1.1)', wf: 'new', kind: 'sheet', under: 'GR-01', sheet: 'grShare', demo: { plan: 'plus' }, render: (s) => BG.sheets.grShare(s),
    spec: { purpose: 'Version 1.1, after launch (founder, 7 December 2026). Post the perfect week where friends and family will see it: Instagram Stories first, then Instagram Reels, WhatsApp (chats or Status) and Facebook, or save it. The same in every country. Sharing is Plus (founder decision, reconfirmed 7 December 2026): the reel itself is the streak reward.',
      layout: 'Bottom sheet: a small playing thumbnail of the reel, "Share your reel" and one line on what is (and isn’t) in it, then 6 targets in two rows of 3 (56 pt tiles): Stories, Reels, WhatsApp, Facebook, Save video, More.',
      components: ['Bottom sheet', 'Reel thumbnail (playing)', 'Share target tiles', 'System share sheet (More)', 'Toast'],
      states: ['Default (Plus or trial), any country', 'An app that isn’t installed: its tile is left out and the rest close up; Save video and More always show', 'Free plan or under 13: never shown (GR-01 offers Plus instead)', 'Left out on purpose (founder, 7 December 2026): TikTok (banned in India since June 2020, and its developer site is blocked there), Snapchat and Messages. More still reaches them on phones that have them'],
      interactions: [
        'Stories (also one tap from GR-01, "Share to Stories"): opens Instagram’s story editor with the reel as a full-screen background video (Meta’s Sharing to Stories, instagram-stories://share; 1080p up to 20 s, so the 19.2 s reel goes in as one story). Needs Brainglow’s Meta app ID. The person adds their own stickers or text there; Brainglow adds none.',
        'Reels: Instagram’s Reels composer (Sharing to Reels, instagram-reels://share, 3 to 60 s; works once the Meta app is Live). Facebook: Facebook’s story editor (facebook-stories://share, same app ID, up to 20 s).',
        'WhatsApp: opens WhatsApp alone with the video (a .wam file, type net.whatsapp.movie), where My Status sits at the top of the chat list.',
        'More opens the system share sheet with the MP4, for any other app (YouTube, which posts a vertical video under 3 minutes as a Short; Messages, Telegram, AirDrop…). Save video saves to Photos (asks once).',
        'After a hand-off: success haptic and a toast; the sheet closes. The music keeps playing under the sheet.',
        'Nothing is uploaded by Brainglow; the file only leaves the phone through the app the person picks. No tracking links or referral codes in the video. Keys and setup: docs/launch/12_Sharing_Setup.md (one Meta app ID covers Instagram and Facebook).'],
      a11y: 'Targets are buttons named in full ("Instagram Stories", "Instagram Reels", "Facebook Stories", "Save video to Photos", "More apps"). The thumbnail is hidden from screen readers; the line above describes the video.',
      responsive: 'Two rows of 3; at the largest text sizes, rows of 2.' } });

  /* ---------- behaviour ---------- */
  BG.actions.grPlay = (el) => { const f = el.querySelector('.gr-frame'); if (!f) return; const p = f.hasAttribute('data-paused'); if (p) f.removeAttribute('data-paused'); else f.setAttribute('data-paused', ''); BG.state.reel.paused = !p; music.cue(); };
  BG.actions.grSound = (el) => {
    const on = !BG.state.reel.sound; BG.state.reel.sound = on; BG.haptic('selection');
    el.setAttribute('aria-pressed', String(on)); el.innerHTML = sndIc(on);
    music.toggle(on).catch(() => { BG.state.reel.sound = false; el.setAttribute('aria-pressed', 'false'); el.innerHTML = sndIc(false); BG.toast('The music can’t play in this browser'); });
  };
  BG.actions.grPick = (el, d) => { const r = BG.state.reel; const i = r.off.indexOf(d.id); if (i < 0) r.off.push(d.id); else r.off.splice(i, 1); BG.haptic('selection'); BG.refresh(); };
  BG.actions.grLook = (el, d) => { BG.state.reel.look = d.id; BG.haptic('selection'); BG.refresh(); };
  BG.actions.grAdd = () => BG.toast('Opens Photos. Brainglow only sees what you pick.');
  BG.actions.grSave = () => { BG.haptic('success'); BG.toast('Saved to Photos'); };
  BG.actions.grShared = (el, d) => {
    const t = TARGETS.find(x => x.via === d.via) || TARGETS[0];
    BG.closeSheet(); BG.haptic('success');
    BG.toast(t.via === 'save' ? 'Saved to Photos' : t.via === 'more' ? 'Opens the share sheet for any app' : `Your reel is ready in ${t.name}`);
  };
})();
