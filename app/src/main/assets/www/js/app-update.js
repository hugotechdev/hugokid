/* App updates on Android. Every signed build is published to the server by GitHub Actions; the app compares its
   own version with the published one and offers the update. Android downloads it, checks the checksum and opens
   the installer, which only accepts it when it is signed with the same key as the installed app. */
const AppUpdate = {
  info: null,
  checkedAt: 0,
  overlay: null,

  native() { return !!(window.HugoNative && HugoNative.appVersion && HugoNative.installUpdate); },
  installed() { try { return Number(HugoNative.appVersion()) || 0; } catch { return 0; } },
  learningModeOn() { try { return !!(window.LM && LM.native() && LM.state().on); } catch { return false; } },

  async check(force = false) {
    if (!this.native()) return null;
    if (!force && Date.now() - this.checkedAt < 3 * 3600e3) return this.info;
    this.checkedAt = Date.now();
    try {
      const r = await fetch(Net.base() + '/api/android-download', { cache: 'no-store' });
      const info = r.ok ? await r.json() : null;
      this.info = info && info.available && info.versionCode > this.installed() && /^[a-f0-9]{64}$/.test(info.sha256 || '') ? info : null;
    } catch { this.info = null; }
    if (this.info && !force) this.offer();
    return this.info;
  },

  /* Asks once a day for each new version; the parent area always shows it. */
  offer() {
    const info = this.info;
    if (!info) return;
    const key = 'hk_update_later_' + info.versionCode;
    if (Date.now() - (+localStorage.getItem(key) || 0) < 24 * 3600e3) return;
    if (document.querySelector('.overlay')) return;
    const managed = this.learningModeOn() && Net.role() !== 'parent';
    const ov = modal(document.body, {
      iconName: 'nuru',
      title: 'A new version of HUGO KID is ready',
      text: (info.versionName ? `Version ${info.versionName}` : 'This version') + ' brings new lessons and fixes. Updating takes about a minute and keeps all progress.',
      buttons: managed
        ? [{ label: 'Ask a parent to update', icon: 'lock', onClick: () => HK.askParent() },
           { label: 'Later', cls: 'ghost', onClick: () => localStorage.setItem(key, Date.now()) }]
        : [{ label: 'Update now', icon: 'download', onClick: () => this.start() },
           { label: 'Later', cls: 'ghost', onClick: () => localStorage.setItem(key, Date.now()) }],
    });
    /* On the page itself, not inside #app: screens redraw #app and would wipe the question away. */
    ov.classList.add('top-overlay');
  },

  /* Card at the top of the parent area while an update is waiting. */
  card() {
    if (!this.info) return '';
    return `<div class="card update-card" role="status"><div class="row" style="gap:12px;align-items:center">
      <div class="update-ic">${icon('download', 24)}</div>
      <div style="flex:1;min-width:0"><b>Update available${this.info.versionName ? ' · ' + esc(this.info.versionName) : ''}</b><p class="muted" style="margin:2px 0 0;font-size:13px">New lessons and fixes. Progress is kept.</p></div>
      <button class="btn small" data-app-update>Update</button></div></div>`;
  },
  bind(root) { $$('[data-app-update]', root).forEach(b => b.onclick = () => this.start()); },

  start() {
    if (!this.info) return;
    this.panel();
    HugoNative.installUpdate(Net.base() + '/download/HUGO-KID.apk', this.info.sha256);
  },

  /* The progress window. It also opens by itself when Android carries on an update after a restart. */
  panel() {
    if (this.overlay?.isConnected) return this.overlay;
    document.querySelectorAll('.overlay.top-overlay').forEach(o => o.remove());
    const ov = document.createElement('div');
    ov.className = 'overlay top-overlay';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Updating HUGO KID">
      <div style="display:flex;justify-content:center">${mascot('nuru', 90)}</div>
      <h2>Updating HUGO KID</h2>
      <p id="update-text">Downloading…</p>
      <div class="result-track" style="margin:14px 0 4px"><span id="update-bar" style="width:0%"></span></div>
      <div class="btn-row" style="flex-direction:column;gap:12px;margin-top:14px"><button class="btn block ghost" id="update-close">Close</button></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#update-close').onclick = () => { ov.remove(); this.overlay = null; };
    this.overlay = ov;
    return ov;
  },

  /* Called by Android while it downloads and installs. */
  status(state, detail) {
    const ov = state === 'error' ? this.overlay : this.panel();
    const text = ov?.querySelector('#update-text'), bar = ov?.querySelector('#update-bar');
    if (state === 'resume') { if (text) text.textContent = 'Carrying on with the update…'; return; }
    if (state === 'progress') { if (bar) bar.style.width = detail + '%'; if (text) text.textContent = detail >= 100 ? 'Checking the update…' : `Downloading… ${detail}%`; return; }
    if (state === 'installing') { if (bar) bar.style.width = '100%'; if (text) text.textContent = detail; return; }
    if (text) text.textContent = detail; else toast(detail);
  },
};
window.HK_onUpdate = (state, detail) => AppUpdate.status(state, detail);
addEventListener('DOMContentLoaded', () => setTimeout(() => AppUpdate.check(), 5000));
