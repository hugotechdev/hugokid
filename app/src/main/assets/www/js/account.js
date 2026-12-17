

const STAFF = ['school_admin', 'teacher', 'superadmin'];

function routeByRole() {
  const gate = Net.accessScreen();
  if (gate) return HK.go(gate, gate === 'changePass' ? { forced: true } : {}, { reset: true });
  const u = Net.user();
  if (u.role === 'child') return HK.go('home', {}, {reset:true});
  if (u.role === 'superadmin') return HK.go('superHome', {}, { reset: true });
  if (STAFF.includes(u.role)) return HK.go('schoolHome', {}, { reset: true });
  HK.startParent();
}

HK.screens.welcome = (el) => {
  el.classList.add('welcome');
  el.innerHTML = `<div class="center-col welcome-wrap">
    <section class="w-intro" aria-label="About HUGO KID">
      <h1 class="w-title">Fun games that build your child's <span class="w-mark">skills</span></h1>
      <p class="w-lead">Racing, football and flying games, lessons by class, homework help and Nuru, a friendly helper. For children from Pre-school to Standard 7.</p>
      <div class="w-stage" aria-hidden="true">
        <div class="w-phone"><img src="img/app-home9.webp" alt=""></div>
        <img class="w-m1" src="img/safari/twiga.webp" alt="">
        <img class="w-m2" src="img/safari/simba.webp" alt="">
        <img class="w-m3" src="img/safari/nuru.webp" alt="">
      </div>
    </section>
    <section class="w-card">
      <div class="hk-logo" aria-label="HUGO KID">
        <div class="mark"><img class="book" src="img/logo-book.webp" alt=""><img class="star" src="img/logo-star.webp" alt=""></div>
        <img class="word" src="img/logo-word.webp" alt="HUGO KID - Learn, Play, Grow">
      </div>
      <div class="actions">
        <button class="btn block blue" id="parent">Create a parent account</button>
        <button class="btn block navy" id="school">School or teacher</button>
        <button class="btn block w-signin" id="login">Sign in</button>
        ${IS_WEB ? `<a class="btn block w-get" href="/download"><span class="w-get-ic">${icon('download', 16)}</span>Get the app</a>` : ''}
      </div>
      ${`<a class="w-about" href="/kids-games" id="about-app">
        <span class="w-about-pics" aria-hidden="true"><img src="img/safari/twiga.webp" alt=""><img src="img/safari/simba.webp" alt=""><img src="img/safari/nuru.webp" alt=""></span>
        <span class="w-about-txt">About HUGO KID</span>
        ${icon('chevR', 18)}
      </a>`}
    </section>
  </div>`;
  $('#parent', el).onclick = () => { Sfx.tap(); HK.go('acctAuth', { kind: 'parent', tab: 'register' }); };
  $('#school', el).onclick = () => { Sfx.tap(); HK.go('acctAuth', { kind: 'school', tab: 'register' }); };
  $('#login', el).onclick = () => { Sfx.tap(); HK.go('acctAuth', { kind: 'any', tab: 'login' }); };
  /* Inside the Android app the About page opens in the phone's browser. */
  if (!IS_WEB && window.HugoNative?.openUrl) $('#about-app', el).onclick = (e) => { e.preventDefault(); Sfx.tap(); HugoNative.openUrl(Net.base() + '/kids-games'); };
};

HK.screens.acctAuth = (el, p) => {
  let tab = p.tab || 'login';
  let kind = p.kind === 'school' ? 'school' : p.kind === 'parent' ? 'parent' : 'any';
  const draw = () => {
    el.innerHTML = `
      <div class="topbar"><button class="icon-btn" id="bk" aria-label="Back">${icon('back')}</button><h1>${kind === 'school' ? 'School accounts' : kind === 'parent' ? 'Parent account' : 'Sign in'}</h1></div>
      <div class="scroll" style="max-width:600px;margin:0 auto;width:100%">
        <div class="seg" style="margin:4px 0 14px"><button data-t="login" class="${tab === 'login' ? 'on' : ''}">Sign in</button><button data-t="register" class="${tab === 'register' ? 'on' : ''}">Create account</button></div>
        ${tab === 'login' ? `
          <label class="label">Phone or email</label><input class="field" id="login" autocomplete="username" placeholder="07xx xxx xxx">
          <label class="label">Password</label><input class="field" id="pass" type="password" autocomplete="current-password">
          <div style="height:18px"></div><button class="btn block" id="go">${icon('key', 20)} Sign in</button>
          <button class="btn small ghost" id="forgot-password" style="margin-top:14px">Forgot password?</button>
          <button class="btn block ghost" id="link-device" style="margin-top:14px">Use a child link code</button>`
        : `
          <label for="registration-kind" class="label">Account type</label>
          <select id="registration-kind" class="field">
            <option value="parent" ${kind !== 'school' ? 'selected' : ''}>Parent or guardian</option>
            <option value="school" ${kind === 'school' ? 'selected' : ''}>School administrator</option>
            <option value="tutor">Private tutor or tuition centre</option>
          </select>
          <p class="muted">Teachers at a registered school sign in with the account provided by their school.</p>
          <label for="name" class="label">Full name</label><input class="field" id="name" maxlength="100" autocomplete="name">
          <label class="label">Phone number</label><input class="field" id="phone" inputmode="tel" placeholder="07xx xxx xxx">
          <label class="label">Email (optional)</label><input class="field" id="email" type="email">
          <label class="label">Password (8+ characters)</label><input class="field" id="pass" type="password" autocomplete="new-password">
          <label class="card row" style="cursor:pointer;gap:12px;align-items:flex-start;margin-top:16px">
            <input type="checkbox" id="ok" style="width:22px;height:22px;flex:none;accent-color:var(--teal)">
            <span style="font-weight:600;font-size:13px">I have read and agree to the <a href="#" id="tlink" style="color:var(--blue)">Terms and Privacy Policy</a>.</span></label>
          <p class="muted">Keep the password you choose here. You’ll use it to sign in after approval.</p>
          <button class="btn block" id="go">${icon('check', 20)} Continue registration</button><button class="link-btn" id="sign-in-instead">Already registered? Sign in</button>`}

      </div>`;
    $('#bk', el).onclick = () => HK.back() || routeByRole();
    $$('.seg button', el).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    const tl = $('#tlink', el); if (tl) tl.onclick = e => { e.preventDefault(); HK.go('terms', { mode: 'view' }); };
    const signIn=$('#sign-in-instead',el); if(signIn) signIn.onclick=()=>{ tab='login'; draw(); };
    $('#go', el).onclick = submit;
    const link = $('#link-device', el);
    if (link) link.onclick = () => HK.go('deviceLink');
    const forgot = $('#forgot-password', el);
    if (forgot) forgot.onclick = () => HK.go('forgotPassword', {
      email: $('#login', el).value.includes('@') ? $('#login', el).value.trim() : '',
    });
  };
  const submit = async () => {
    const b = $('#go', el); b.disabled = true;
    try {
      let r;
      if (tab === 'login') {
        r = await Net.post('/api/login', { login: $('#login', el).value, password: $('#pass', el).value });
        if (r.mfa_required) return HK.go('mfaCode', { login: $('#login', el).value, password: $('#pass', el).value });
      } else {
        if (!$('#ok', el).checked) throw new Error("Accept the terms first");
        const k = $('#registration-kind', el).value;
        r = await Net.post('/api/register', {
          kind: k, name: $('#name', el).value, phone: $('#phone', el).value, email: $('#email', el).value, password: $('#pass', el).value, terms: TERMS_VERSION,
        });
      }
      if (!el.isConnected) return;
      if (r.mfa_setup) return HK.go('mfaSetup', { setup: r.setup, key: r.key, account: r.account });
      Net.acceptSession(r.token, r.user);
      HK.parentEntryToken = r.user.role === 'parent' ? r.token : null;
      Sfx.good();
      if (r.user.role === 'parent' && !Net.accessScreen()) {
        await SchoolSync.pullChildren().catch(() => {});
        if (Net.token() !== r.token) return;
        SchoolSync.maybePush();
      }
      routeByRole();
    } catch (e) { toast(e.message); b.disabled = false; }
  };
  draw();
};

HK.screens.accessCheck = el => {
  if (HK.startingAccess) {
    el.innerHTML = '<div class="center-col opening-avatar" role="status" aria-label="Opening HUGO KID">' + mascot('nuru', 145) + '</div>';
    return;
  }
  el.innerHTML = `<div class="topbar"><h1>Account access</h1></div>
    <div class="scroll" style="max-width:600px;width:100%;margin:auto"><div class="card">
      <h2>Connect to the internet</h2>
      <p>HUGO KID must verify your account on this device before you can learn and play offline.</p>
      <button class="btn block" id="verify-access">Check access</button>
      <button class="btn block ghost" id="verify-signout" style="margin-top:10px">Sign out</button>
      <div id="device-controls"></div>
      <p id="verify-note" role="status"></p>
    </div></div>`;
  $('#verify-access', el).onclick = async () => {
    const button = $('#verify-access', el);
    button.disabled = true;
    try { await Net.refreshAccess(); if (el.isConnected) routeByRole(); }
    catch (error) { $('#verify-note', el).textContent = error.message; }
    finally { button.disabled = false; }
  };
  $('#verify-signout', el).onclick = () => { Net.logout(); routeByRole(); };
  bindLockedDeviceControls(el);
};

HK.screens.changePass = (el, p) => {
  el.innerHTML = `
    <div class="topbar">${p.forced ? '' : `<button class="icon-btn" id="bk">${icon('back')}</button>`}<h1>Change password</h1></div>
    <div class="scroll" style="max-width:480px;margin:0 auto;width:100%">
      ${p.forced ? '<div class="card" style="background:#FFF4D2"><p>Kwa usalama, weka nenosiri jipya kabla ya kuendelea.</p></div>' : ''}
      <label class="label">Current password</label><input class="field" id="old" type="password">
      <label class="label">New password (8+ characters)</label><input class="field" id="new" type="password">
      <label class="label">Repeat new password</label><input class="field" id="new2" type="password">
      <div style="height:18px"></div><button class="btn block" id="go">${icon('check', 20)} Hifadhi</button>
    </div>`;
  const bk = $('#bk', el); if (bk) bk.onclick = () => HK.back();
  $('#go', el).onclick = async () => {
    if ($('#new', el).value !== $('#new2', el).value) return toast("The new passwords don't match");
    try {
      await Net.post('/api/password', { old: $('#old', el).value, new: $('#new', el).value });
      const a = Net.acct();
      if (!el.isConnected || !a) return;
      a.user.must_change = false; Net.setAcct(a);
      toast("Password changed"); routeByRole();
    } catch (e) { toast(e.message); }
  };
};

function passwordRecoveryScreen(el, { title, fields, label, submit, success }) {
  el.innerHTML = `<div class="topbar"><button class="icon-btn" id="recovery-back" aria-label="Back">${icon('back')}</button><h1>${title}</h1></div>
    <div class="scroll" style="max-width:600px;margin:0 auto;width:100%">
      <form id="recovery-form">${fields}
        <button class="btn block" type="submit" style="margin-top:18px">${label}</button>
        <p class="muted" id="recovery-status" role="status" aria-live="polite"></p>
      </form>
    </div>`;
  $('#recovery-back', el).onclick = () => HK.back() || HK.go('acctAuth', {}, { reset: true });
  const form = $('#recovery-form', el);
  const button = $('button[type="submit"]', form);
  const status = $('#recovery-status', el);
  form.onsubmit = async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = '';
    try {
      await submit(form);
      if (el.isConnected) success(form, status);
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

HK.screens.forgotPassword = (el, { email = '' } = {}) => passwordRecoveryScreen(el, {
  title: 'Forgot password?',
  fields: `<p>Enter the email address linked to your account. If you only registered with a phone number, contact HUGO TECH or your school administrator.</p>
    <label class="label" for="recovery-email">Email address</label>
    <input class="field" id="recovery-email" type="email" autocomplete="email" maxlength="254" required value="${esc(email)}">`,
  label: 'Send reset link',
  submit: form => Net.post('/api/password/forgot', { email: $('#recovery-email', form).value }),
  success: (_form, status) => { status.textContent = 'If this email is linked to an account, a reset link will arrive shortly. Check your spam folder as well.'; },
});

HK.screens.resetPassword = (el, { token }) => passwordRecoveryScreen(el, {
  title: 'Reset password',
  fields: `<label class="label" for="recovery-password">New password</label>
    <input class="field" id="recovery-password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>
    <label class="label" for="recovery-confirm">Confirm new password</label>
    <input class="field" id="recovery-confirm" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>`,
  label: 'Set new password',
  submit: form => {
    const password = $('#recovery-password', form).value;
    if (password !== $('#recovery-confirm', form).value) throw new Error('The passwords do not match.');
    return Net.post('/api/password/reset', { token, password });
  },
  success: () => {
    Net.logout();
    HK.go('acctAuth', {}, { reset: true });
    toast('Password updated. Sign in with your new password.');
  },
});


HK.screens.accountAccess = el => {
  const user = Net.user();
  if (!user) return HK.go('acctAuth', {}, { reset: true });
  const pending = user.access_status === 'pending';
  el.innerHTML = `<div class="topbar"><h1>Account access</h1></div>
    <div class="scroll" style="max-width:600px;width:100%;margin:auto">
      <div class="card">
        <h2>${pending ? 'Awaiting approval' : 'Access suspended'}</h2>
        <p>${pending ? 'HUGO TECH will activate your account after checking payment.' : 'Contact HUGO TECH to review your account status.'}</p>
        ${pending && ['parent', 'school_admin'].includes(user.role) ? '<p>After approval, sign in with the phone number or email and password you entered when you registered.</p>' : ''}
        ${user.role === 'child' ? '<p>Ask your parent to check billing on their phone.</p>' : user.role === 'teacher' ? '<p>Ask your school administrator to check the school’s billing status.</p>' : '<button class="btn block" id="access-billing">View invoices and submit payment</button>'}
        ${['parent','school_admin'].includes(user.role) ? '<button class="btn block ghost" id="customer-notices">Notifications</button>' : ''}
        <button class="btn block ghost" id="access-refresh" style="margin-top:10px">Check access again</button>
        <button class="btn block ghost" id="access-signout" style="margin-top:10px">Sign out</button>
        <div id="device-controls"></div>
        <p id="access-note" role="status"></p>
      </div>
    </div>`;
  bindCustomerNotices(el);
  if (pending && ['parent', 'school_admin'].includes(user.role)) {
    Net.get('/api/billing').then(({ invoices }) => {
      if (!el.isConnected) return;
      const heading = $('h2', el);
      const message = heading.nextElementSibling;
      if (!invoices.length) {
        message.textContent = 'Your registration is complete. Your invoice will appear here when pricing is available.';
      } else if (invoices.some(invoice => invoice.status === 'pending')) {
        heading.textContent = 'Awaiting verification';
        message.textContent = 'HUGO TECH is reviewing your payment.';
      } else if (invoices.some(invoice => invoice.status === 'unpaid')) {
        message.textContent = 'Open your invoice to see how to pay and submit proof of payment for approval.';
      }
    }).catch(() => {});
  }
  const billing = $('#access-billing', el);
  if (billing) billing.onclick = () => HK.go('billing');
  $('#access-refresh', el).onclick = async event => {
    const button = event.currentTarget;
    button.disabled = true;
    const note = $('#access-note', el);
    try {
      await Net.refreshAccess();
      if (!el.isConnected) return;
      const status = Net.user()?.access_status;
      note.textContent = status === 'active' ? 'Your account is approved.' : status === 'pending' ? 'Your account is still awaiting approval.' : 'Your account is still suspended.';
    } catch (error) { note.textContent = error.message; }
    finally { button.disabled = false; }
  };
  $('#access-signout', el).onclick = () => { Net.logout(); HK.go('acctAuth', {}, { reset: true }); };
  bindLockedDeviceControls(el);
};

function bindLockedDeviceControls(el) {
  if (!LM.state().on || !Store.parent()?.pinHash || Net.role() !== 'parent') return;
  const controls = $('#device-controls', el);
  controls.innerHTML = '<button class="btn block ghost" id="stop-device-guard" style="margin-top:10px">Turn off device Learning Mode</button>';
  $('#stop-device-guard', el).onclick = () => modal(el, {
    title: 'Confirm your parent PIN',
    html: '<label class="label" for="device-pin">Parent PIN</label><input class="field" id="device-pin" type="password" inputmode="numeric" maxlength="4">',
    buttons: [
      { label: 'Turn off Learning Mode', keepOpen: true, onClick: async overlay => {
        const pin = $('#device-pin', overlay).value;
        if (!/^\d{4}$/.test(pin) || await hashPin(pin) !== Store.parent()?.pinHash) return toast('Incorrect PIN.');
        HugoNative.setLearningMode(false);
        overlay.remove();
        controls.innerHTML = '';
      } },
      { label: 'Cancel', cls: 'ghost' },
    ],
  });
}

/* Admin anawasha uthibitisho wa hatua mbili (MFA) mwenyewe mara ya kwanza */
/* Signs in after the password was accepted, for any account that asked for a code. */
/* Passkeys: sign in with the fingerprint, face or screen lock of this device (administrator only, in a browser). */
const Passkey = {
  b64: buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  bytes: text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
  supported: () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext && !/appassets\.androidplatform\.net/.test(location.host)),
  async signIn() {
    const o = await Net.post('/api/login/passkey/options', {});
    const cred = await navigator.credentials.get({ publicKey: { challenge: Passkey.bytes(o.challenge), rpId: o.rpId, timeout: o.timeout, userVerification: 'required', allowCredentials: [] } });
    if (!cred) throw new Error('No passkey was chosen.');
    const r = cred.response;
    return Net.post('/api/login/passkey', { id: Passkey.b64(cred.rawId), clientDataJSON: Passkey.b64(r.clientDataJSON), authenticatorData: Passkey.b64(r.authenticatorData), signature: Passkey.b64(r.signature), userHandle: r.userHandle ? Passkey.b64(r.userHandle) : '' });
  },
  async add(label) {
    const o = await Net.post('/api/admin/passkeys/options', {});
    const cred = await navigator.credentials.create({ publicKey: {
      ...o, challenge: Passkey.bytes(o.challenge), user: { ...o.user, id: Passkey.bytes(o.user.id) },
      excludeCredentials: o.excludeCredentials.map(c => ({ ...c, id: Passkey.bytes(c.id) })),
    } });
    if (!cred) throw new Error('No passkey was created.');
    const r = cred.response;
    if (!r.getPublicKey || !r.getAuthenticatorData || !r.getPublicKey()) throw new Error('This browser cannot add passkeys. Use an up-to-date Chrome, Edge or Safari.');
    return Net.post('/api/admin/passkeys', { id: Passkey.b64(cred.rawId), clientDataJSON: Passkey.b64(r.clientDataJSON), authenticatorData: Passkey.b64(r.getAuthenticatorData()), publicKey: Passkey.b64(r.getPublicKey()), algorithm: r.getPublicKeyAlgorithm(), label });
  },
  message(e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return 'The passkey was cancelled or timed out.';
    if (e && e.name === 'InvalidStateError') return 'This device already has a passkey for HUGO KID.';
    return (e && e.message) || 'The passkey did not work.';
  },
};

async function finishSignIn(r) {
  if (r.mfa_setup) return HK.go('mfaSetup', { setup: r.setup, key: r.key, account: r.account });
  Net.acceptSession(r.token, r.user);
  Sfx.good();
  routeByRole();
}

/* HUGO TECH owner sign-in, at /admin only. */
HK.screens.adminLogin = el => {
  el.classList.add('admin-login');
  el.innerHTML = `<div class="scroll admin-login-box">
      <div class="admin-brand"><img src="img/mark.webp" alt="" width="64" height="64"><div><b>HUGO KID</b><span>Administrator</span></div></div>
      <div class="card">
        <h1>Administrator sign-in</h1>
        <label class="label" for="admin-email">Email</label><input class="field" id="admin-email" type="email" autocomplete="username" maxlength="254">
        <label class="label" for="admin-pass">Password</label><input class="field" id="admin-pass" type="password" autocomplete="current-password" maxlength="128">
        <button class="btn block navy" id="admin-go" style="margin-top:18px">${icon('key', 20)} Continue</button>
        ${Passkey.supported() ? `<div class="or-line"><span>or</span></div>
        <button class="btn block ghost" id="admin-passkey">${icon('fingerprint', 20)} Sign in with a passkey</button>` : ''}
        <p class="muted" style="margin-top:12px">Parents, schools and teachers sign in from the main page.</p>
      </div></div>`;
  const go = async () => {
    const button = $('#admin-go', el); button.disabled = true;
    try {
      const login = $('#admin-email', el).value, password = $('#admin-pass', el).value;
      const r = await Net.post('/api/login', { login, password, portal: 'admin' });
      if (!el.isConnected) return;
      if (r.mfa_required) return HK.go('mfaCode', { login, password, portal: 'admin' });
      await finishSignIn(r);
    } catch (e) { toast(e.message); button.disabled = false; }
  };
  $('#admin-go', el).onclick = go;
  const passkeyButton = $('#admin-passkey', el);
  if (passkeyButton) passkeyButton.onclick = async () => {
    passkeyButton.disabled = true;
    try {
      const r = await Passkey.signIn();
      if (!el.isConnected) return;
      await finishSignIn(r);
    } catch (e) { toast(Passkey.message(e)); passkeyButton.disabled = false; }
  };
  $('#admin-pass', el).onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#admin-email', el).focus();
};

/* Second step: the 6-digit code from Google or Microsoft Authenticator. */
HK.screens.mfaCode = (el, p) => {
  if (!p.login || !p.password) return HK.go(p.portal === 'admin' ? 'adminLogin' : 'acctAuth', {}, { replace: true });
  el.innerHTML = `<div class="topbar"><button class="icon-btn" id="code-back" aria-label="Back">${icon('back')}</button><h1>Authenticator code</h1></div>
    <div class="scroll" style="max-width:520px;margin:0 auto;width:100%"><div class="card">
      <p>Open Google Authenticator or Microsoft Authenticator on your phone and type the 6-digit code shown for <b>HUGO KID</b>.</p>
      <input class="field" id="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="font-size:28px;letter-spacing:8px;text-align:center" aria-label="6-digit code">
      <button class="btn block" id="code-go" style="margin-top:16px">${icon('check', 20)} Sign in</button>
    </div></div>`;
  $('#code-back', el).onclick = () => HK.back();
  const go = async () => {
    const otp = $('#code', el).value.replace(/\D/g, '');
    if (otp.length !== 6) return toast('Enter the 6-digit code.');
    const button = $('#code-go', el); button.disabled = true;
    try {
      const r = await Net.post('/api/login', { login: p.login, password: p.password, otp, ...(p.portal ? { portal: p.portal } : {}) });
      if (!el.isConnected) return;
      p.password = '';
      await finishSignIn(r);
    } catch (e) { toast(e.message); button.disabled = false; $('#code', el).select(); }
  };
  $('#code-go', el).onclick = go;
  $('#code', el).oninput = e => { if (e.target.value.replace(/\D/g, '').length === 6) go(); };
  $('#code', el).focus();
};

HK.screens.mfaSetup = (el, p) => {
  const key = String(p.key || '');
  const uri = 'otpauth://totp/' + encodeURIComponent('HUGO KID:' + (p.account || 'admin')) + '?secret=' + key + '&issuer=' + encodeURIComponent('HUGO KID');
  el.innerHTML = `
    <div class="topbar"><h1>Secure your admin account</h1></div>
    <div class="scroll" style="max-width:560px;margin:0 auto">
      <div class="card">
        <p>Administrator accounts need a second step at sign-in. Set it up once on your phone.</p>
        <ol style="margin:12px 0 0;padding-left:20px;text-align:left;line-height:1.6">
          <li>Install <b>Google Authenticator</b> or <b>Microsoft Authenticator</b>.</li>
          <li>Tap <b>Add account → Enter a setup key</b>, and enter the key below (time based).</li>
          <li>Type the 6-digit code that the app shows.</li>
        </ol>
      </div>
      <div class="card" style="text-align:center">
        <div class="label" style="margin-top:0">Setup key</div>
        <div class="notr" id="mfa-key" style="font:600 20px/1.5 monospace;letter-spacing:1px;word-break:break-all;user-select:all">${esc(key.replace(/(.{4})/g, '$1 ').trim())}</div>
        <div class="btn-row" style="justify-content:center;margin-top:10px">
          <button class="btn small ghost" id="mfa-copy">Copy key</button>
          <a class="btn small ghost" href="${esc(uri)}">Open in authenticator</a>
        </div>
      </div>
      <label class="label" for="mfa-code">6-digit code</label>
      <input class="field" id="mfa-code" inputmode="numeric" maxlength="6" autocomplete="one-time-code">
      <button class="btn block" id="mfa-go" style="margin-top:14px">${icon('check', 20)} Confirm and sign in</button>
      <p class="muted" style="font-size:13px;margin-top:12px">Keep this phone safe. From now on, you will enter a new code from the authenticator each time you sign in.</p>
    </div>`;
  $('#mfa-copy', el).onclick = () => { try { navigator.clipboard.writeText(key); toast('Key copied'); } catch (e) { toast(key); } };
  $('#mfa-go', el).onclick = async () => {
    const b = $('#mfa-go', el); b.disabled = true;
    try {
      const r = await Net.post('/api/login/mfa-setup', { setup: p.setup, otp: $('#mfa-code', el).value.trim() });
      Net.acceptSession(r.token, r.user);
      Sfx.good();
      routeByRole();
    } catch (e) { toast(e.message); b.disabled = false; }
  };
};
