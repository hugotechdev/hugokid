/* Small fills for older browsers (smart TVs, old phones). Written in old JavaScript on purpose so it runs everywhere.
   Modern browsers already have all of these and skip every line. */
(function () {
  var AP = Array.prototype, OP = Object, SP = String.prototype;
  function def(obj, name, fn) { if (!obj[name]) Object.defineProperty(obj, name, { value: fn, configurable: true, writable: true }); }
  if (typeof globalThis === 'undefined') window.globalThis = window;
  def(OP, 'fromEntries', function (it) {
    var o = {};
    Array.from(it, function (p) { o[p[0]] = p[1]; });
    return o;
  });
  def(AP, 'flat', function (depth) {
    depth = depth === undefined ? 1 : Number(depth);
    var out = [];
    (function walk(a, d) {
      for (var i = 0; i < a.length; i++) {
        if (Array.isArray(a[i]) && d > 0) walk(a[i], d - 1); else out.push(a[i]);
      }
    })(this, depth);
    return out;
  });
  def(AP, 'flatMap', function (fn, self) { return AP.map.call(this, fn, self).flat(1); });
  def(AP, 'at', function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; });
  function pad(str, len, fill, start) {
    str = String(str); len = len >> 0; fill = fill === undefined ? ' ' : String(fill);
    if (str.length >= len || !fill) return str;
    var need = len - str.length, add = '';
    while (add.length < need) add += fill;
    add = add.slice(0, need);
    return start ? add + str : str + add;
  }
  def(SP, 'padStart', function (len, fill) { return pad(this, len, fill, true); });
  def(SP, 'padEnd', function (len, fill) { return pad(this, len, fill, false); });
  def(SP, 'replaceAll', function (a, b) { return typeof a === 'string' ? this.split(a).join(b) : this.replace(a, b); });
  def(SP, 'trimStart', SP.trimLeft); def(SP, 'trimEnd', SP.trimRight);
  if (window.Promise) {
    def(Promise.prototype, 'finally', function (fn) {
      var P = this.constructor;
      return this.then(function (v) { return P.resolve(fn()).then(function () { return v; }); },
        function (e) { return P.resolve(fn()).then(function () { throw e; }); });
    });
    def(Promise, 'allSettled', function (list) {
      return Promise.all(Array.from(list, function (p) {
        return Promise.resolve(p).then(function (value) { return { status: 'fulfilled', value: value }; },
          function (reason) { return { status: 'rejected', reason: reason }; });
      }));
    });
  }
  if (typeof window.AbortController !== 'function') {
    window.AbortController = function () { this.signal = { aborted: false, addEventListener: function () {}, removeEventListener: function () {} }; };
    window.AbortController.prototype.abort = function () { this.signal.aborted = true; };
  }
  if (typeof window.queueMicrotask !== 'function') window.queueMicrotask = function (fn) { Promise.resolve().then(fn); };
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = AP.forEach;

  /* If the app has not started after 20 seconds, say so instead of leaving the loading bar running. */
  setTimeout(function () {
    var splash = document.querySelector('.hk-splash');
    if (!splash) return;
    var box = document.createElement('div');
    box.style.cssText = 'max-width:420px;margin:8px 24px 0;text-align:center;font:16px/1.5 system-ui,sans-serif;color:#0D2461';
    box.innerHTML = '<p style="margin:0 0 12px">HUGO KID is taking too long to start in this browser.</p>' +
      '<button type="button" style="font:700 16px system-ui,sans-serif;padding:12px 26px;border:0;border-radius:12px;background:#0D2461;color:#fff">Reload</button>' +
      '<p style="margin:14px 0 0;font-size:14px;color:#4A5B7E">If it still does not open, update the TV or phone browser, or install the HUGO KID app from kid.hugotech.co.tz/download.</p>';
    box.querySelector('button').onclick = function () { location.reload(); };
    var bar = splash.querySelector('.sp-bar');
    if (bar) bar.style.display = 'none';
    splash.appendChild(box);
    box.querySelector('button').focus();
  }, 20000);
})();
