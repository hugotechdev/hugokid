/* Smart TV support. On a television the remote control's arrow keys move a clear highlight between buttons,
   OK presses the highlighted button and Back goes back. Phones and tablets are not affected. */
const TV = {
  on: false,
  sel: 'button:not([disabled]), a[href], summary, input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"]), [role=button]',

  detect() {
    try { if (window.HugoNative && HugoNative.isTv && HugoNative.isTv()) return true; } catch {}
    if (/[?&]tv=1\b/.test(location.search)) return true;
    return /\b(SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|AFT[A-Z]|GoogleTV|Android TV|HbbTV|Roku)\b/i.test(navigator.userAgent);
  },

  start() {
    this.on = true;
    document.documentElement.classList.add('tv');
    addEventListener('keydown', (e) => this.key(e), true);
    new MutationObserver(() => this.keepFocus()).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
    this.keepFocus();
  },

  visible(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
    const st = getComputedStyle(el);
    return st.visibility !== 'hidden' && st.display !== 'none' && !el.closest('[inert],[aria-hidden="true"]');
  },

  /* Inside an open message only its buttons can be chosen. */
  scope() {
    const overlays = document.querySelectorAll('.overlay');
    return overlays.length ? overlays[overlays.length - 1] : (document.getElementById('app') || document.body);
  },
  items() { return [...this.scope().querySelectorAll(this.sel)].filter(el => this.visible(el)); },

  keepFocus() {
    clearTimeout(this.t);
    this.t = setTimeout(() => {
      const a = document.activeElement;
      if (a && a !== document.body && this.scope().contains(a) && this.visible(a)) return;
      /* Start on the main content, not on the Back button or the menu. */
      const items = this.items();
      const first = items.find(el => !el.closest('.topbar, .kid-nav')) || items[0];
      if (first) first.focus({ preventScroll: false });
    }, 120);
  },

  key(e) {
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    const a = document.activeElement;
    const typing = a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(button|checkbox|radio|range|submit)$/.test(a.type)));
    if (dir) {
      if (typing && (dir === 'left' || dir === 'right')) return;
      e.preventDefault();
      this.move(dir);
      return;
    }
    if ((e.key === 'Enter' || e.keyCode === 23) && a && a !== document.body && !typing && a.tagName !== 'A') {
      if (a.tagName !== 'BUTTON') { e.preventDefault(); a.click(); }
      return;
    }
    if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 10009 || e.keyCode === 461) {
      e.preventDefault();
      const ov = document.querySelector('.overlay');
      if (ov) ov.remove(); else if (window.HK?.back) HK.back();
    }
  },

  /* Picks the nearest button in the pressed direction, preferring ones in line with the current one. */
  move(dir) {
    const items = this.items();
    const cur = document.activeElement;
    if (!cur || !items.includes(cur)) { items[0]?.focus(); return; }
    const c = cur.getBoundingClientRect();
    const cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of items) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const dx = x - cx, dy = y - cy;
      let main, side;
      if (dir === 'up') { if (r.bottom > c.top + 2) continue; main = -dy; side = Math.abs(dx); }
      if (dir === 'down') { if (r.top < c.bottom - 2) continue; main = dy; side = Math.abs(dx); }
      if (dir === 'left') { if (r.right > c.left + 2) continue; main = -dx; side = Math.abs(dy); }
      if (dir === 'right') { if (r.left < c.right - 2) continue; main = dx; side = Math.abs(dy); }
      const score = main + side * 2.5;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (!best) {
      /* Nothing on screen that way: scroll the list so more buttons come into view. */
      const sc = cur.closest('.scroll');
      if (sc && (dir === 'up' || dir === 'down')) sc.scrollBy({ top: dir === 'down' ? 240 : -240, behavior: 'smooth' });
      return;
    }
    best.focus({ preventScroll: true });
    best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  },
};
addEventListener('DOMContentLoaded', () => { if (TV.detect()) TV.start(); });
