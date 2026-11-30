/* Screens book for beta testers: every app screen (concepts left out) in phone frames, grouped by journey,
   each with a plain one-line caption. Printed to PDF with headless Chrome. */
(function () {
  const A = ART, esc = BG.ui.esc;
  const LINK = 'https://gayathriswaminathan.com/brainglow-prototype/';
  const CHAPTERS = [
    ['Getting started', 'First launch: a short intro, a few quick choices, and switching on blocking. Brainglow is for everyone; most steps can be skipped or changed later.', [
      ['SP-01', 'The brain switches on as Brainglow opens.'],
      ['IT-01', 'Intro 1 of 3: swap scrolling for real life.'],
      ['IT-02', 'Intro 2 of 3: 2 minutes offline lights 1 minute of glow.'],
      ['IT-03', 'Intro 3 of 3: your chosen apps wait for your glow.'],
      ['ON-02', 'Welcome. Start free with no account, or log in.'],
      ['ON-03', 'One quick question: your age group. Everyone is welcome.', 'Which age group are you in?'],
      ['ON-04', 'Under 13? A parent approves it, and nothing leaves the phone.'],
      ['ON-05', 'What is kept and why, in plain words. Nothing is sold.'],
      ['ON-06', 'Pick what you want more of: focus, calm, movement and more.'],
      ['ON-17', 'Your first name, if you like. It stays on your phone.', 'What\'s your first name?'],
      ['ON-19', 'A best guess of your daily screen time. Nobody judges.', 'Your screen time'],
      ['ON-20', 'When scrolling pulls you in most, so help comes at the right time.', 'When it pulls you in'],
      ['ON-21', 'How much time you want back each day: a goal, not a rule.', 'Time you want back'],
      ['ON-22', 'Your answers become a plan: how many bulbs your daily offline time lights.', 'Your plan'],
      ['ON-07', 'A few activities to start with, picked for your goals. Keep them, or create your own.'],
      ['ON-08', 'How glow works: 2 minutes offline = 1 minute of glow.', 'How glow works'],
      ['ON-09', 'Let Brainglow pause the apps you choose.'],
      ['ON-10', 'Said no? You can still earn glow; blocking just stays off.'],
      ['ON-11', 'Choose the apps that should wait for your glow.'],
      ['ON-12', 'Calls, messages, maps and banking always stay open.'],
      ['ON-13', 'Blocking is checked and switched on.'],
      ['ON-14', 'Optional: three useful notifications, and never any guilt.'],
      ['ON-15', 'Optional: a widget to see your glow at a glance.'],
      ['ON-16', 'Plus, if you like. Continue free is just as easy.'],
      ['AU-02', 'Log in or create an account with Apple, Google or email.', 'Log in'],
    ]],
    ['Home', 'Your brain fills with 45 small bulbs as you earn glow. Each bulb holds 2 minutes, and all 45 lit turns it pink.', [
      ['HM-02', 'Your first Home: a dark brain, ready to light up.', 'Home, first time'],
      ['HM-01', 'Home: your glow, your streak and what to do next.'],
      ['HM-01-wd', 'At night, Home shows that wind-down is on.', 'Home at bedtime'],
      ['HM-06', 'Need an app right now? Override is free and never uses glow.'],
      ['HM-08', 'Pause blocking for a while; it switches back on by itself.'],
      ['SK-01', 'Your streak, with two rest days a week built in.'],
      ['SK-01-ended', 'If a streak ends, your best stays. Start again any time.'],
    ]],
    ['Doing an activity', 'Pick something offline, start the timer, then confirm you did it. Your word is enough; proof is optional.', [
      ['AC-01', 'Every activity, with the ones for your goals first.'],
      ['AC-02', 'One category, with what each activity earns today.'],
      ['AC-03', 'Pick a time and see how much glow it earns.', 'Activity details'],
      ['AC-03-near', 'Close to today’s limit? It tells you before you start.', 'Near the daily limit'],
      ['AC-03-limit', 'Today’s glow is all earned, but the time still counts.', 'Daily limit reached'],
      ['AC-04', 'Create your own activity. The name fills in for you.'],
      ['AC-04-errors', 'Names can be up to 40 characters.', 'Name too long'],
      ['AC-09', 'The timer runs while you’re offline; your apps stay paused.'],
      ['AC-10', 'Paused. Paused time doesn’t count.', 'Timer paused'],
      ['AC-09-done', 'Time’s up. Finish to collect your glow.', 'Time’s up'],
      ['AC-11', 'Plans changed? Cancel the session.'],
      ['AC-14', 'Confirm you did it. Proof is optional and never adds glow.'],
      ['AC-14-walk', 'For walks, your phone’s step count can be added as proof.', 'With steps as proof'],
      ['AC-14-photo', 'Or add a photo that stays on your phone for 24 hours.', 'Add a photo'],
      ['AC-15', 'Glow added: the bulbs light up one by one.'],
      ['AC-15-full', 'All 45 bulbs lit: your brain turns pink.', 'Brain fully lit'],
      ['AC-16', 'Hit a daily limit? It shows exactly what was added.'],
    ]],
    ['Using your glow', 'Spend glow to open a paused app for a short break. When the break ends, the app pauses again.', [
      ['UN-01', 'Choose an app to unlock with your glow.'],
      ['UN-02', 'Pick how long: 5, 10, 15 or 30 minutes.'],
      ['UN-02-low', 'Low on glow? Only the times you can afford are offered.', 'Low on glow'],
      ['UN-02-cap', 'Today’s unlock limit reached, said plainly.', 'Unlock limit reached'],
      ['UN-03', 'One last look before you spend.'],
      ['UN-04', 'Unlocking the app.'],
      ['UN-06', 'Your break is running, even if you close Brainglow.'],
      ['UN-07', 'Done sooner? End the break early.'],
      ['UN-08', 'Break over. The app pauses again.'],
      ['SY-01', 'What you see if you open a paused app.', 'Opening a paused app'],
      ['SY-05', 'Your break counts down on the lock screen.', 'Break on the lock screen'],
      ['SY-04', 'An activity timer on the lock screen.', 'Timer on the lock screen'],
    ]],
    ['Wind-down and buddies', 'Let your apps rest at bedtime, and swap scrolling for real life with a friend. Buddies only ever see your streak and the glow you earn offline.', [
      ['WD-01', 'Choose when your apps rest at night, gently or firmly.'],
      ['WD-02', 'A quiet heads-up 15 minutes before.'],
      ['WD-03', 'Open a resting app at night and this calm screen appears.'],
      ['WD-03-pause', 'Gentle mode: one slow breath, then 5 minutes if you still want it.', 'A 10-second pause'],
      ['WD-04', 'Keep tapping through? One kind suggestion, once a night.'],
      ['WD-05', 'A short wind-down that earns glow like any activity.'],
      ['BD-01', 'Buddies: exactly what is shared, and what never is.'],
      ['BD-02', 'Invite up to 5 friends with a private link.'],
      ['BD-03', 'What your friend sees when they open the invite.'],
      ['BD-04', 'Your buddies, with kind cheers and gentle nudges.'],
      ['BD-05', 'Side by side with a buddy, and something to do together.'],
      ['BD-06', 'A cheer from a buddy arrives quietly.'],
      ['BD-07', 'Choose what buddies see. Pause, remove or block any time.'],
    ]],
    ['Wallet and insights', 'Every minute you earn, spend or let fade is recorded, and Insights shows how your week is going.', [
      ['WL-01', 'Wallet: every minute earned, spent or faded.'],
      ['WL-01-empty', 'An empty wallet, with a way to start.', 'Wallet, empty'],
      ['WL-03', 'The exact record behind any entry, including any proof.'],
      ['IN-01', 'Insights: your offline time and how your week compares.'],
      ['IN-04', 'If usage data isn’t available, it says so instead of guessing.'],
    ]],
    ['Little joys', 'Reasons to come back that aren’t pressure: brain styles you earn by living, a story of your week every Sunday, and a shield that says something new each time.', [
      ['BS-01', 'Brain styles you earn by living, plus seasonal ones that come back each year.'],
      ['BS-02', 'Earn a style and your brain lights up in its colour.', 'New brain style'],
      ['GS-01', 'Every Sunday, a short story of your week offline.', 'Glow Story: your week'],
      ['GS-02', 'Your brightest day, drawn in light.', 'Glow Story: best day'],
      ['GS-06', 'A card to keep or share. Only what’s on the card is shared.', 'Glow Story: share'],
      ['SY-01', 'Open a paused app and the shield says something new each time.', 'Fresh shield'],
    ]],
    ['Settings and account', 'Everything stays changeable. The core app is free; Plus adds deeper insights and brain styles.', [
      ['ST-01', 'Settings: blocking, goals, streak, widgets and more.'],
      ['ST-07', 'Your brain and motion: animations, sounds and appearance.'],
      ['ST-08', 'Pause or stop blocking, safely.'],
      ['AU-01', 'An optional free account to back up your glow.'],
      ['ST-15', 'Brainglow Plus: ' + (BG.plus.hasTrial(true) ? BG.plus.days() + ' free on the yearly plan. ' : '') + 'The core stays free.'],
      ['ST-16', 'Apple confirms the purchase. Apple handles all payments.'],
      ['ST-18', 'Free trial started, with a reminder before it ends.'],
      ['ST-19', 'A reminder ' + (BG.plus.before() === 1 ? 'the day' : BG.plus.before() + ' days') + ' before the trial ends.'],
      ['ST-17', 'Manage, restore or get a refund for Plus, all through Apple.'],
      ['PV-01', 'Privacy and data: where everything lives, with a switch for each choice.'],
      ['PV-02', 'Optional app lock with Face ID.'],
      ['PV-03', 'Download a copy of your data, made on your phone.'],
      ['PV-04', 'Delete everything: hold for 2 seconds. Plus is cancelled separately.'],
      ['PV-05', 'Done. Start fresh any time.'],
      ['HP-01', 'Help: common questions, contact and the legal pages.'],
      ['RC-01', 'If blocking gets switched off, it explains how to fix it.'],
    ]],
  ];

  const opts = { theme: 'light', tod: 'evening', platform: 'ios' };
  window.__live = (id) => BG.renderStatic(id, opts);
  const total = CHAPTERS.reduce((n, c) => n + c[2].length, 0);
  let n = 0;
  const cover = `<section class="cover">
      <div class="art"><img src="icons/icon-512.png" width="250" height="250" alt="The Brainglow brain, fully lit and pink"></div>
      <h1>Brainglow · beta preview</h1>
      <p class="sub">Brainglow helps you spend less time scrolling by letting you earn screen time offline. Read, walk, cook or call a friend, and the bulbs in your brain light up. Then spend that glow on the apps you choose. This booklet shows all ${total} screens of the prototype.</p>
      <div class="link"><b>Try it on your phone</b><span>${LINK}</span></div>
      <div class="cols">
        <div class="box"><h3>How to try it</h3><ul>
          <li>Open the link on your phone. It starts with a short intro.</li>
          <li>It’s a clickable mock-up: it won’t really block your apps.</li>
          <li>Timers run fast: 1 second is 1 minute.</li>
          <li>Reload the page to start again.</li>
          <li>Optional: Add to Home Screen (Safari’s Share button on iPhone, Chrome’s ⋮ menu on Android) to open it like an app.</li></ul></div>
        <div class="box"><h3>What I’d love to know</h3><ol>
          <li>Was anything confusing?</li>
          <li>Would you use it, and for which apps?</li>
          <li>Which screen did you like most, and which least?</li>
          <li>What would make you stop using it?</li></ol></div>
      </div>
      <p class="note">Screens are shown as on an iPhone in the evening. On Android, permissions and sign-in look a little different. Thank you for testing.</p>
    </section>`;
  const chapters = CHAPTERS.map(([title, intro, list], ci) => `<section class="chapter">
      <div class="ch-head"><span>${String(ci + 1).padStart(2, '0')}</span><h2>${title}</h2></div>
      <p class="ch-intro">${intro}</p>
      <div class="grid">${list.map(([id, cap, name]) => {
        const d = BG.screens[id]; if (!d) return '';
        n += 1;
        /* still images captured by tools/book-shots.sh (exactly what the browser shows); live render if an image is missing */
        const label = esc(name || d.name);
        return `<figure><div class="frame"><img src="book-shots/${id}.jpg" width="186" height="390" alt="${label} screen" onerror="this.outerHTML='<div class=device>'+window.__live('${id}')+'</div>'"></div>
          <figcaption><b><i>${n}</i>${label}</b><span>${esc(cap)}</span></figcaption></figure>`;
      }).join('')}</div></section>`).join('');
  document.getElementById('book').innerHTML = cover + chapters;
})();
