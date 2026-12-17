(() => {
  const ua = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isTv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|AFT[A-Z]|GoogleTV|Android TV|HbbTV/i.test(ua);
  const tabs = [...document.querySelectorAll('[role=tab]')];

  const show = (name) => {
    tabs.forEach(t => {
      const on = t.dataset.panel === name;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById('panel-' + t.dataset.panel).hidden = !on;
    });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.panel)));
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['android', 'ios', 'tv'].includes(h)) show(h); });

  const fromHash = location.hash.slice(1);
  show(['android', 'ios', 'tv'].includes(fromHash) ? fromHash : isIos ? 'ios' : isTv ? 'tv' : 'android');

  /* iPhone and iPad go straight to adding HUGO KID to the Home Screen. */
  if (isIos && !fromHash) location.replace('/?add=1');

  const label = document.getElementById('download-status');
  fetch('/api/android-download', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(({ available, size, versionName }) => {
      if (!available) { label.textContent = 'The Android download is not available yet.'; return; }
      label.textContent = 'Android app' + (versionName ? ' · version ' + versionName : '') + ' · ' + (size / (1024 * 1024)).toFixed(1) + ' MB';
      document.getElementById('download-apk').hidden = false;
    })
    .catch(() => { label.textContent = 'Could not check the download. Refresh this page to try again.'; });
})();
