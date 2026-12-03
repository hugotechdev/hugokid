/* iPhone and iPad: HUGO KID is installed by adding it to the Home Screen from Safari.
   Arriving from the download page (/?add=1) shows the steps straight away; otherwise a reminder appears once a week. */
(() => {
  const ua = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!isIos || standalone) return;
  const asked = /[?&]add=1\b/.test(location.search);
  if (asked) history.replaceState(null, '', '/' + location.hash);
  let last = 0;
  try { last = +localStorage.getItem('hk_ios_add') || 0; } catch {}
  if (!asked && Date.now() - last < 7 * 864e5) return;

  const isIpad = /iPad/.test(ua) || navigator.maxTouchPoints > 1 && !/iPhone/.test(ua);
  const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  const share = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M7 10H5v11h14V10h-2"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';

  const open = () => {
    try { localStorage.setItem('hk_ios_add', Date.now()); } catch {}
    const box = document.createElement('div');
    box.className = 'ios-add ' + (isIpad ? 'top' : 'bottom');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Add HUGO KID to your Home Screen');
    box.innerHTML = `<div class="ios-card">
        <button class="ios-x" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="ios-head"><img src="img/icon-180.png" alt="" width="52" height="52"><div><b>Install HUGO KID</b><span>Add it to your Home Screen to open it like an app.</span></div></div>
        ${safari ? `<ol>
          <li><i>${share}</i><span>Tap <b>Share</b> ${isIpad ? 'at the top of Safari' : 'at the bottom of Safari'}.</span></li>
          <li><i>${plus}</i><span>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</span></li>
        </ol>` : `<p>Open <b>kid.hugotech.co.tz</b> in <b>Safari</b>, then tap <b>Share</b> and <b>Add to Home Screen</b>.</p>`}
      </div>${safari ? '<div class="ios-arrow" aria-hidden="true"></div>' : ''}`;
    document.body.appendChild(box);
    box.querySelector('.ios-x').onclick = () => box.remove();
  };
  addEventListener('load', () => setTimeout(open, asked ? 600 : 4000));
})();
