/* Platform layer: iPhone or Android. Detected from the browser, switchable in the Simulate panel.
   Android gets Material system dialogs, a Settings page for special access (usage access, display over apps),
   Health Connect instead of Apple Health, and Google first in sign-in. */
(function () {
  const A = window.ART;
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  BG.detectPlatform = () => (/Android/i.test(ua) ? 'android' : 'ios');
  const base = BG.base;
  BG.base = () => Object.assign(base(), { platform: BG.detectPlatform() });
  if (!BG.state.platform) BG.state.platform = BG.detectPlatform();

  BG.isAndroid = () => BG.state.platform === 'android';
  BG.P = {
    health: () => (BG.isAndroid() ? 'Health Connect' : 'Apple Health'),
    access: () => (BG.isAndroid() ? 'usage access' : 'Screen Time access'),
    Access: () => (BG.isAndroid() ? 'Usage access' : 'Screen Time access'),
    source: () => (BG.isAndroid() ? 'From usage access' : 'From Screen Time'),
    phone: () => (BG.isAndroid() ? 'Android' : 'iPhone'),
  };

  /* system alerts: iOS style by default; Android uses a Material 3 dialog (icon, centred title, stacked text buttons, Allow first) */
  const iosAlert = BG.sysAlert;
  BG.sysAlert = (o) => {
    if (!BG.isAndroid() || !o.android) return iosAlert(o);
    const a = o.android, root = document.querySelector('#app') || document.querySelector('.app');
    BG.closeOverlays(true);
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.overlay = '1';
    const d = document.createElement('div'); d.className = 'sysalert md'; d.dataset.overlay = '1'; d.setAttribute('role', 'alertdialog');
    d.innerHTML = `<div class="md-ic">${A.icon(a.icon || 'shield')}</div><b>${a.title}</b>${a.text ? `<p>${a.text}</p>` : ''}<div class="md-a">${a.buttons.map(b => `<button data-act="${b[1]}">${b[0]}</button>`).join('')}</div>`;
    root.appendChild(scrim); root.appendChild(d);
  };
  BG.actions.closeAlert = () => BG.closeSheet(true);

  /* Android special access lives in Settings: a full-screen Settings page with one switch, then back to the app */
  BG.androidSetting = (o) => {
    const root = document.querySelector('#app') || document.querySelector('.app');
    BG.closeOverlays(true);
    const p = document.createElement('div'); p.className = 'andset'; p.dataset.overlay = '1'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', o.title);
    p.innerHTML = `<div class="as-top"><button class="as-back" data-act="${o.cancel}" aria-label="Back">${A.icon('back')}</button><span>${o.title}</span></div>
      <div class="as-app"><span class="as-ic">${A.mind({ minutes: 50, size: 34, still: true })}</span><b>Brainglow</b></div>
      <label class="as-row"><span class="grow"><b>${o.label}</b><small>${o.desc}</small></span><button class="as-sw" role="switch" aria-checked="false" data-act="androidSettingOn" data-next="${o.next}" aria-label="${o.label}"><i></i></button></label>
      <p class="as-note">${o.note || ''}</p>`;
    root.appendChild(p);
  };
  BG.actions.androidSettingOn = (el) => {
    el.classList.add('on'); el.setAttribute('aria-checked', 'true');
    const next = el.dataset.next;
    setTimeout(() => { BG.closeSheet(true); if (BG.actions[next]) BG.actions[next](); }, BG.state.reduceMotion ? 0 : 550);
  };

  /* ---------- onboarding permission: iOS one alert; Android usage access then display over other apps ---------- */
  const iosAsk = BG.actions.askPermission;
  BG.actions.askPermission = () => {
    if (!BG.isAndroid()) return iosAsk();
    BG.androidSetting({ title: 'Usage access', label: 'Permit usage access', desc: 'Lets Brainglow see which apps are open, so it can pause the ones you choose.', note: 'Brainglow never sees messages, photos or what you type.', next: 'permAndroid2', cancel: 'permDeny' });
  };
  BG.actions.permAndroid2 = () => BG.androidSetting({ title: 'Display over other apps', label: 'Allow display over other apps', desc: 'Shows the pause screen when you open an app that is waiting for glow.', note: 'Step 2 of 2. You can turn these off any time in Settings.', next: 'permAllow', cancel: 'permDeny' });
})();
