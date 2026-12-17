const LM = {
  native() {
    return !!(window.HugoNative && HugoNative.lmState);
  },
  state() {
    if (!this.native()) return { on: false, allowed: {}, usage: {} };
    try {
      return JSON.parse(HugoNative.lmState());
    } catch (e) {
      return { on: false, allowed: {}, usage: {} };
    }
  },
  apps() {
    if (!this.native()) return [];
    if (this._apps) return this._apps;
    try {
      this._apps = JSON.parse(HugoNative.listApps());
    } catch (e) {
      this._apps = [];
    }
    return this._apps;
  }
};
HK.nativeRoute = (route, app) => {
  if (Net.accessScreen() || HK.startingAccess) return;
  const c = Store.active();
  if (!c) return;
  const top = HK.stack[HK.stack.length - 1];
  if (!top || !["home", "timeUp", "sleep"].includes(top.name)) HK.go("home", {}, { reset: true });
  setTimeout(() => {
    if (Net.accessScreen() || HK.startingAccess) return;
    if (route === "appTimeUp") {
      speak("Your time for " + app + " is up for today.");
      modal(null, { iconName: "clock", iconColor: "var(--blue)", title: "Time's up", text: "Your time for ".concat(app, " is over for today. Let's read or play a learning game!"), buttons: [{ label: "OK" }] });
    } else {
      speak("This app is not allowed");
      modal(null, { iconName: "lock", iconColor: "var(--coral)", title: "Haijaruhusiwa", text: "".concat(app, " haiko kwenye orodha ya mzazi. Muombe mzazi akuruhusu."), buttons: [{ label: "Sawa" }] });
    }
  }, 300);
};
HK.onResume = () => {
  var _a;
  checkConnectedAccess();
  if (window.AppUpdate) AppUpdate.check();
  if (((_a = HK.stack[HK.stack.length - 1]) == null ? void 0 : _a.name) === "learningMode") HK.render();
};
HK.screens.learningMode = (el) => {
  if (!LM.native()) {
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Learning Mode</h1></div>\n      <div class="scroll"><div class="card"><p>Learning Mode works inside the HUGO KID app installed on an Android phone.</p></div></div>');
    $("#bk", el).onclick = () => HK.back();
    return;
  }
  const st = LM.state();
  const apps = LM.apps();
  const allowed = Object.assign({}, st.allowed);
  const step = (ok, title, sub, id) => '<div class="item" style="cursor:default">\n      <div class="i-ic" style="background:'.concat(ok ? "var(--teal)" : "var(--line)", ";color:").concat(ok ? "#fff" : "var(--muted)", '">').concat(icon(ok ? "check" : "lock", 24), '</div>\n      <div class="grow"><div class="i-title" style="font-size:15px">').concat(title, '</div><div class="i-sub">').concat(sub, "</div></div>\n      ").concat(ok ? '<span class="chip-tag teal">Allowed</span>' : id === "p3" && !st.on ? '<span class="chip-tag">Set up later</span>' : '<button class="btn small blue" id="'.concat(id, '">Ruhusu</button>'), "</div>");
  const ready = st.usageAccess && st.overlay;
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Learning Mode</h1></div>\n    <div class="scroll">\n      <div class="card" style="background:').concat(st.on ? "var(--teal-d)" : "#fff", ";color:").concat(st.on ? "#fff" : "var(--navy)", '">\n        <div class="row"><div class="grow"><h3>').concat(st.on ? "On" : "Off").concat(st.paused ? " (paused for parent)" : "", '</h3>\n          <p style="color:inherit;opacity:.9">').concat(st.managed ? "This managed device locks to the allowed learning apps." : "HUGO KID returns your child to learning when another app opens.", '</p></div></div>\n        <div style="height:12px"></div>\n        ').concat(!st.on && !ready ? "<p>Allow usage access and display over other apps below, then return here to turn on Learning Mode.</p>" : "", '\n        <button class="btn block ').concat(st.on ? "ghost" : "", '" id="toggle" ').concat(!ready && !st.on ? "disabled" : "", ">").concat(st.on ? "Zima Learning Mode" : "Washa Learning Mode", "</button>\n        ").concat(st.on ? '<div style="height:10px"></div><button class="btn block ghost small" id="pause">'.concat(icon("clock", 18), " ").concat(st.paused ? "Resume protection now" : "Pause for 30 minutes", "</button>") : "", '\n      </div>\n\n      <div class="section-title">Setup steps (one time only)</div>\n      ').concat(step(st.usageAccess, "1. Usage access permission", "Kujua programu inayotumika", "p1"), "\n      ").concat(step(st.overlay, "2. Display over other apps", "Return to HUGO KID when time runs out", "p2"), "\n      ").concat(step(st.home, "3. HUGO KID iwe Home", st.on ? "Choose HUGO KID as the Home app" : "Turn on Learning Mode first", "p3"), "\n      ").concat(step(st.admin, "4. App removal protection", st.managed ? "Protected while Learning Mode is on" : "Enable device administrator protection", "p4"), "\n      ").concat(step(st.battery !== false, "5. Keep protection running", "Stop the phone from switching off protection to save battery", "p5"), '\n\n      <div class="section-title">Programu anazoruhusiwa</div>\n      <p class="muted" style="font-weight:700;font-size:13px;margin:0 2px 10px">Tap an app to allow it, then choose its daily time.</p>\n      <div id="apps">').concat(apps.map((a) => {
    const on = a.pkg in allowed, used = Math.round((st.usage[a.pkg] || 0) / 60);
    return '<div class="item" data-pkg="'.concat(esc(a.pkg), '" style="flex-wrap:wrap">\n          ').concat(a.icon ? '<img src="'.concat(a.icon, '" style="width:44px;height:44px;border-radius:12px">') : '<div class="i-ic" style="background:var(--line)"></div>', '\n          <div class="grow"><div class="i-title" style="font-size:15px">').concat(esc(a.name), '</div><div class="i-sub">').concat(on ? "Leo: " + used + " dk" : "Imefichwa", '</div></div>\n          <span class="chip ').concat(on ? "on" : "", '" data-tog="1">').concat(on ? "Imeruhusiwa" : "Ruhusu", "</span>\n          ").concat(on ? '<div class="chips" style="width:100%;margin-top:10px">'.concat([0, 15, 30, 60, 120].map((m) => '<button class="chip '.concat(allowed[a.pkg] === m ? "on" : "", '" data-min="').concat(m, '" style="padding:7px 12px;font-size:13px">').concat(m ? m + " dk" : "Bila kikomo", "</button>")).join(""), "</div>") : "", "\n        </div>");
  }).join("") || '<p class="muted">Hakuna programu zilizopatikana.</p>', "</div>\n    </div>");
  $("#bk", el).onclick = () => HK.back();
  const save = () => {
    HugoNative.setAllowed(JSON.stringify(allowed));
  };
  $("#toggle", el).onclick = () => {
    const on = !st.on;
    HugoNative.setLearningMode(on);
    if (on) {
      toast("Learning Mode is on");
      setTimeout(() => {
        HK.render();
        if (!LM.state().home) modal(el, { iconName: "home", title: "Last step", text: "Choose HUGO KID as this phone's Home app, so when the child presses Home they return to HUGO KID.", buttons: [{ label: "Open settings", onClick: () => HugoNative.openHomeSettings() }, { label: "Baadaye", cls: "ghost" }] });
      }, 400);
    } else {
      toast("Learning Mode is off");
      setTimeout(() => HK.render(), 300);
    }
  };
  const pz = $("#pause", el);
  if (pz) pz.onclick = () => {
    HugoNative.pauseGuard(st.paused ? 0 : 30);
    toast(st.paused ? "Protection resumed" : "Protection paused for 30 minutes");
    HK.render();
  };
  const bind = (id, fn) => {
    const b = $("#" + id, el);
    if (b) b.onclick = fn;
  };
  bind("p1", () => HugoNative.openUsageAccess());
  bind("p2", () => HugoNative.openOverlay());
  bind("p3", () => {
    if (st.on) HugoNative.openHomeSettings();
    else toast("Turn on Learning Mode first");
  });
  bind("p4", () => HugoNative.requestAdmin());
  bind("p5", () => HugoNative.openBatterySettings && HugoNative.openBatterySettings());
  $$("#apps .item", el).forEach((row) => {
    const pkg = row.dataset.pkg;
    $("[data-tog]", row).onclick = () => {
      if (pkg in allowed) delete allowed[pkg];
      else allowed[pkg] = 30;
      save();
      HK.render();
    };
    $$("[data-min]", row).forEach((b) => b.onclick = () => {
      allowed[pkg] = +b.dataset.min;
      save();
      HK.render();
    });
  });
};
function childAppsStrip() {
  if (!LM.native()) return "";
  const st = LM.state();
  const pk = Object.keys(st.allowed || {});
  if (!st.on || !pk.length) return "";
  const apps = LM.apps().filter((a) => pk.includes(a.pkg));
  return '<div class="section-title">Programu zangu</div>\n    <div class="games">'.concat(apps.map((a) => {
    const lim = st.allowed[a.pkg], used = (st.usage[a.pkg] || 0) / 60;
    const left = lim ? Math.max(0, Math.ceil(lim - used)) : null;
    return '<button class="game-card" data-app="'.concat(esc(a.pkg), '"><img src="').concat(a.icon, '" style="width:56px;height:56px;border-radius:16px">\n        <div class="g-name">').concat(esc(a.name), "</div>").concat(left == null ? "" : '<span class="chip-tag '.concat(left ? "blue" : "coral", '">').concat(left, " min</span>"), "</button>");
  }).join(""), "</div>");
}
function bindChildApps(el) {
  $$("[data-app]", el).forEach((b) => b.onclick = () => {
    const r = HugoNative.launchApp(b.dataset.app);
    if (r === "limit") {
      speak("This app's time is over for today");
      toast("This app's time is over for today");
    } else if (r === "no") toast("App not allowed");
  });
}
