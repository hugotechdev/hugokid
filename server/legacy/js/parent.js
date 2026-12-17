var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
HK.screens.pin = (el, p) => {
  var _a;
  const mode = p.mode || "verify";
  if (mode === "verify" && Net.role() === "parent" && !((_a = Store.parent()) == null ? void 0 : _a.pinHash)) {
    return HK.go("acctAuth", { kind: "parent" }, { replace: true });
  }
  let step = mode === "verify" ? "verify" : "new";
  let first = "";
  let pin = "";
  let tries = 0;
  const titles = {
    verify: ["Eneo la Mzazi", "Enter your 4-digit PIN"],
    new: [mode === "change" ? "PIN mpya" : "Create a parent PIN", "4 digits. The child shouldn't know it."],
    confirm: ["Rudia PIN", "Enter the same PIN again"]
  };
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1></h1></div>\n    <div class="center-col" style="justify-content:flex-start;padding-top:20px">\n      <div class="big-ic" style="background:var(--navy);margin-bottom:12px">').concat(icon("lock", 46, 2.4), '</div>\n      <div class="pin-title"></div>\n      <div class="pin-sub"></div>\n      <div class="pin-dots"><i></i><i></i><i></i><i></i></div>\n      <div class="pin-pad">\n        ').concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button data-n="'.concat(n, '">').concat(n, "</button>")).join(""), '\n        <button class="blank"></button><button data-n="0">0</button>\n        <button data-del="1">').concat(icon("back", 28), "</button>\n      </div>\n      ").concat(mode === "verify" ? '<button class="btn small ghost" id="forgot" style="margin-top:22px">Umesahau PIN?</button>' : "", "\n    </div>");
  const fg = $("#forgot", el);
  if (fg) fg.onclick = () => {
    const u = Net.user();
    if ((u == null ? void 0 : u.role) !== "parent") return;
    modal(el, { iconName: "key", title: "Confirm it's you", html: "<p>Weka nenosiri la akaunti ya ".concat(esc(u.phone || u.email), '</p><input class="field" id="apw" type="password"><div style="height:14px"></div>'), buttons: [
      { label: "Endelea", keepOpen: true, onClick: async (o) => {
        try {
          await Net.post("/api/login", { login: u.phone || u.email, password: $("#apw", o).value });
          o.remove();
          HK.go("pin", { mode: "change" }, { replace: true });
        } catch (e) {
          toast("Wrong password");
        }
      } },
      { label: "Ghairi", cls: "ghost" }
    ] });
  };
  if (mode === "create" && !p.forChildMode && !p.fromDashboard) HK.setBack(exitSetup);
  $("#bk", el).onclick = () => mode === "create" && !p.forChildMode && !p.fromDashboard ? exitSetup() : HK.back();
  const dots = $$(".pin-dots i", el);
  const draw = () => {
    const [t, s] = titles[step];
    $(".pin-title", el).textContent = t;
    $(".pin-sub", el).textContent = s;
    dots.forEach((d, i) => d.classList.toggle("on", i < pin.length));
  };
  const fail = (msg) => {
    const box = $(".pin-dots", el);
    box.classList.remove("shake");
    void box.offsetWidth;
    box.classList.add("shake");
    vibrate(120);
    pin = "";
    draw();
    $(".pin-sub", el).textContent = msg;
  };
  const done = async () => {
    if (!el.isConnected || Net.accessScreen()) return;
    if (step === "verify") {
      const h = await hashPin(pin);
      if (!el.isConnected || Net.accessScreen()) return;
      if (h === (Store.parent() || {}).pinHash) {
        Sfx.good();
        HK.go(p.next || "parentHome", p.nextParams || {}, { replace: true });
      } else {
        tries++;
        fail(tries >= 3 ? "Incorrect. Try again in a little while." : "PIN si sahihi");
      }
      return;
    }
    if (step === "new") {
      first = pin;
      pin = "";
      step = "confirm";
      draw();
      return;
    }
    if (step === "confirm") {
      if (pin !== first) {
        step = "new";
        first = "";
        return fail("Hazikulingana, anza upya");
      }
      const h = await hashPin(pin);
      if (!el.isConnected || Net.accessScreen()) return;
      const par = Store.parent() || { created: Date.now(), settings: {} };
      par.pinHash = h;
      Store.saveParent(par);
      Sfx.good();
      if (p.fromDashboard) {
        toast("Parent PIN set");
        HK.back();
      } else if (p.forChildMode && p.openPlacement) HK.go("placement", {}, { replace: true });
      else if (p.forChildMode) HK.toChild();
      else if (mode === "create") routeByRole();
      else {
        toast("PIN changed");
        HK.back();
      }
    }
  };
  $$(".pin-pad button", el).forEach((b) => b.onclick = () => {
    if (b.dataset.del) {
      pin = pin.slice(0, -1);
      draw();
      return;
    }
    if (!b.dataset.n || pin.length >= 4) return;
    Sfx.tap();
    pin += b.dataset.n;
    draw();
    if (pin.length === 4) setTimeout(done, 150);
  });
  draw();
};
HK.screens.childForm = (el, p) => {
  const editing = p.id ? Store.child(p.id) : null;
  const c = editing ? __spreadValues({}, editing) : {
    id: uid(),
    name: "",
    birth: "",
    color: AVATAR_COLORS[Store.children().length % AVATAR_COLORS.length],
    religion: "values",
    faithOn: true,
    grade: "",
    lang: I18N.lang,
    needs: [],
    stars: 0,
    coins: 0,
    created: Date.now()
  };
  c.needs = c.needs || [];
  const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const used = Store.children().filter((k) => k.id !== c.id).map((k) => k.avatar);
  if (!editing) c.avatar = KID_AVATARS.find((a) => !used.includes(a)) || KID_AVATARS[0];
  let age0 = c.birth ? Math.min(13, Math.max(3, ageYears(c.birth))) : 0;
  const chipRow = (id, items, isOn) => '<div class="chips" id="'.concat(id, '">').concat(items.map(([v, l]) => '<button class="chip '.concat(isOn(v) ? "on" : "", '" data-v="').concat(esc(v), '">').concat(esc(l), "</button>")).join(""), "</div>");
  el.innerHTML = '\n    <div class="topbar">\n      <button class="icon-btn" id="bk">'.concat(icon("back"), "</button>\n      <h1>").concat(editing ? "Hariri wasifu" : p.first ? "Mtoto wako" : "Ongeza mtoto", '</h1>\n    </div>\n    <div class="scroll">\n      ').concat(p.first ? '<div class="card"><p>Programu itajipanga kulingana na umri na uwezo wa mtoto.</p></div>' : "", '\n      <label class="label">Child\'s name</label>\n      <input class="field" id="name" maxlength="20" placeholder="Mfano: Amani" value="').concat(esc(c.name), '">\n\n      <label class="label">Child\'s age</label>\n      <div class="chips age-chips" id="age">').concat(AGES.map((a) => '<button class="chip '.concat(age0 === a ? "on" : "", '" data-v="').concat(a, '">').concat(a === 13 ? "13+" : a, "</button>")).join(""), '</div>\n      <div id="grp" style="margin-top:10px"></div>\n\n      <label class="label">Class</label>\n      <select class="field" id="grade">').concat(GRADES.map((g) => "<option ".concat(c.grade === g ? "selected" : "", ">").concat(esc(g), "</option>")).join(""), '</select>\n\n      <label class="label">Learning language</label>\n\n      <label class="label">Avatar yake (ataigusa kuingia)</label>\n      <div class="avatar-pick">').concat(KID_AVATARS.map((id) => '<button data-a="'.concat(id, '" class="').concat(c.avatar === id ? "on" : "", '">').concat(kidAvatar(__spreadProps(__spreadValues({}, c), { avatar: id, acc: "" }), 54), "</button>")).join(""), '</div>\n\n      <label class="label">Faith section</label>\n      ').concat(chipRow("fon", [["1", "Iwepo"], ["0", "Isiwepo"]], (v) => v === "1" === faithOn(c)), '\n      <div id="relbox" class="').concat(faithOn(c) ? "" : "hidden", '" style="margin-top:10px">\n        ').concat(chipRow("rel", Object.entries(RELIGIONS).map(([k, r]) => [k, r.name]), (v) => c.religion === v), '\n      </div>\n\n      <label class="label">Special needs (if any)</label>\n      ').concat(chipRow("needs", Object.entries(NEEDS), (v) => c.needs.includes(v)), '\n\n      <div style="height:22px"></div>\n      <button class="btn block" id="save">').concat(icon("check", 22), " Hifadhi</button>\n      ").concat(editing ? "" : '<div style="height:12px"></div><button class="btn block ghost" id="more">'.concat(icon("plus", 20), " Hifadhi na ongeza mtoto mwingine</button>"), "\n      ").concat(editing ? '<div style="height:12px"></div><button class="btn block ghost" id="place">'.concat(icon("repeat", 20), " Pima uwezo tena</button>") : "", "\n      ").concat(editing && Store.children().length > 1 ? '<div style="height:12px"></div><button class="btn block ghost" id="del">'.concat(icon("trash", 20), " Futa wasifu huu</button>") : "", "\n    </div>");
  if (p.first) HK.setBack(exitSetup);
  $("#bk", el).onclick = () => p.first ? exitSetup() : HK.back();
  const birthFor = (a) => {
    const d = /* @__PURE__ */ new Date();
    d.setFullYear(d.getFullYear() - a);
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  };
  const showMode = () => {
    if (!age0) {
      $("#grp", el).innerHTML = "";
      return;
    }
    const m = kidMode(__spreadProps(__spreadValues({}, c), { birth: birthFor(age0) }));
    $("#grp", el).innerHTML = '<span class="chip-tag teal">'.concat(esc(MODES[m].name), " · Miaka ").concat(age0, "</span>");
  };
  $$("#age .chip", el).forEach((b) => b.onclick = () => {
    Sfx.tap();
    age0 = +b.dataset.v;
    $$("#age .chip", el).forEach((x) => x.classList.toggle("on", x === b));
    showMode();
  });
  showMode();
  const single = (id, fn) => $$("#" + id + " .chip", el).forEach((b) => b.onclick = () => {
    Sfx.tap();
    fn(b.dataset.v);
    $$("#" + id + " .chip", el).forEach((x) => x.classList.toggle("on", x === b));
  });
  single("fon", (v) => {
    c.faithOn = v === "1";
    $("#relbox", el).classList.toggle("hidden", !c.faithOn);
  });
  single("rel", (v) => {
    c.religion = v;
  });
  $$("#needs .chip", el).forEach((b) => b.onclick = () => {
    const v = b.dataset.v;
    Sfx.tap();
    c.needs = c.needs.includes(v) ? c.needs.filter((x) => x !== v) : [...c.needs, v];
    b.classList.toggle("on", c.needs.includes(v));
  });
  $$(".avatar-pick button", el).forEach((b) => b.onclick = () => {
    Sfx.tap();
    c.avatar = b.dataset.a;
    c.color = AVATAR_COLORS[(+b.dataset.a - 1) % AVATAR_COLORS.length];
    $$(".avatar-pick button", el).forEach((x) => x.classList.toggle("on", x === b));
  });
  const save = (another) => {
    var _a;
    c.name = $("#name", el).value.trim();
    c.grade = $("#grade", el).value;
    if (!c.name) return toast("Enter the child's name");
    if (!age0) return toast("Choose the child's age");
    if (!c.birth || Math.min(13, Math.max(3, ageYears(c.birth))) !== age0) c.birth = birthFor(age0);
    Store.saveChild(c);
    if (Net.online() && Net.role() === "parent") SchoolSync.pushChildren().catch(() => {
    });
    Sfx.good();
    if (editing) return HK.back();
    if (!p.first && !((_a = Store.parent()) == null ? void 0 : _a.pinHash) && !another) return HK.back();
    if (another) {
      toast(c.name + " ameongezwa");
      return HK.go("childForm", { first: p.first }, { replace: true });
    }
    if (Store.children().length > 1) return HK.go("pickChild", {}, { reset: true });
    Store.setActive(c.id);
    return HK.go("home", {}, { reset: !!p.first });
  };
  $("#save", el).onclick = () => save(false);
  const more = $("#more", el);
  if (more) more.onclick = () => save(true);
  const pl = $("#place", el);
  if (pl) pl.onclick = () => {
    var _a;
    Store.setActive(c.id);
    if (!((_a = Store.parent()) == null ? void 0 : _a.pinHash)) return HK.go("pin", { mode: "create", forChildMode: true, openPlacement: true });
    HK.go("placement");
  };
  const del = $("#del", el);
  if (del) del.onclick = () => confirmBox(el, "Remove " + c.name + "?", "Their stars, coins and progress will be deleted on every device.", "Yes, remove", async () => {
    if (!await removeChildEverywhere(c)) return;
    HK.back();
  });
};
async function removeChildEverywhere(c) {
  var _a;
  if (c.serverId && Net.role() === "parent") {
    if (!Net.online()) {
      toast("Connect to the internet to remove a child profile.");
      return false;
    }
    try {
      await Net.del("/api/children/" + c.serverId);
    } catch (e) {
      if (e.status !== 404) {
        toast(e.message || "Could not remove the profile.");
        return false;
      }
    }
  }
  Store.removeChild(c.id);
  if (Store.activeId() === c.id) Store.setActive(((_a = Store.children()[0]) == null ? void 0 : _a.id) || null);
  return true;
}
function duplicateGroups() {
  const groups = {};
  for (const c of Store.children()) {
    const key = String(c.name || "").trim().toLowerCase().replace(/\s+/g, " ");
    (groups[key] = groups[key] || []).push(c);
  }
  return Object.values(groups).filter((g) => g.length > 1);
}
HK.screens.dupKids = (el) => {
  const draw = () => {
    const groups = duplicateGroups();
    const usage = (c) => (c.stars || 0) * 1e3 + (c.coins || 0) + Object.keys(c.curriculum || {}).length;
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk" aria-label="Back">'.concat(icon("back"), '</button><h1>Repeated profiles</h1></div>\n      <div class="scroll">\n        ').concat(groups.length ? '<p class="muted" style="margin:0 0 14px">These children appear more than once. Keep one profile for each child and remove the others. The one marked <b>Most progress</b> is usually the one to keep.</p>' : '<div class="card"><h3>All tidy</h3><p class="muted">Every child now has one profile.</p></div>', "\n        ").concat(groups.map((g) => {
      const best = g.slice().sort((a, b) => usage(b) - usage(a))[0];
      return '<div class="card dup-group"><h3>'.concat(esc(g[0].name), ' <span class="muted" style="font-weight:500">· ').concat(g.length, " profiles</span></h3>\n            ").concat(g.map((c) => '<div class="dup-row">'.concat(kidAvatar(c, 52), '\n              <div class="grow"><b>').concat(esc(c.name), "</b>").concat(c === best ? ' <span class="dup-keep">Most progress</span>' : "", "\n                <small>").concat(c.birth ? ageYears(c.birth) + " years" : "Age not set", " · ").concat(c.stars || 0, " stars · ").concat(c.coins || 0, " coins").concat(c.school ? " · " + esc(c.school) : "").concat(c.created ? " · added " + new Date(c.created).toLocaleDateString() : "", '</small></div>\n              <button class="btn small ghost" data-rm="').concat(esc(c.id), '">').concat(icon("trash", 16), " Remove</button></div>")).join(""), "\n          </div>");
    }).join(""), "\n      </div>");
    $("#bk", el).onclick = () => HK.back();
    $$("[data-rm]", el).forEach((b) => b.onclick = () => {
      const c = Store.child(b.dataset.rm);
      if (!c) return;
      confirmBox(el, "Remove this " + c.name + "?", "This profile, its stars and its progress are deleted on every device.", "Remove", async () => {
        if (await removeChildEverywhere(c)) {
          toast(c.name + " removed");
          draw();
        }
      });
    });
  };
  draw();
  if (Net.online() && Net.role() === "parent") SchoolSync.pullChildren().then((n) => {
    if (n) draw();
  }).catch(() => {
  });
};
HK.screens.parentHome = (el, p) => {
  let tab = p.tab || "kids";
  el.innerHTML = '\n    <div class="topbar">\n      <img src="img/mark.webp" style="width:34px;height:34px;object-fit:contain">\n      <div class="grow" style="min-width:0"><h1 style="font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Parent</h1></div>\n      <button class="chip" id="customer-notices">Notifications</button><button class="btn small" id="tochild">'.concat(icon("home", 18), " Switch to child mode</button>\n      ").concat(Net.token() ? '<button class="icon-btn" id="signout" aria-label="Sign out" title="Sign out">'.concat(icon("logout", 20), "</button>") : "", '\n    </div>\n    <div class="seg">\n      <button data-t="kids">Children</button>\n      <button data-t="hw">Homework</button>\n      <button data-t="school">School</button>\n      <button data-t="set">Settings</button>\n    </div>\n    <div class="scroll" id="body"></div>');
  bindCustomerNotices(el);
  $("#tochild", el).onclick = () => HK.toChild();
  const signOut = () => confirmBox(el, "Sign out?", "The children on this device go back to the start screen. Sign in again with your email and password.", "Sign out", () => {
    Net.logout();
    HK.parentEntryToken = null;
    routeByRole();
  });
  const so = $("#signout", el);
  if (so) so.onclick = signOut;
  AppUpdate.check(true).then((info) => {
    if (info) AppUpdate.offer();
  });
  if (Net.online() && Net.role() === "parent") {
    const token = Net.token();
    SchoolSync.pullChildren().then((n) => {
      if (n && Net.token() === token && tab === "kids" && el.isConnected) show("kids");
    }).catch(() => {
    });
  }
  HK.setBack(() => {
    var _a;
    if ((_a = Store.parent()) == null ? void 0 : _a.pinHash) HK.toChild();
    return true;
  });
  const tabs = $$(".seg button", el);
  const show = (t) => {
    var _a;
    tab = t;
    HK.stack[HK.stack.length - 1].params.tab = t;
    tabs.forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    const body = $("#body", el);
    body.scrollTop = 0;
    if (t === "kids") {
      renderKids(body);
      const dups = duplicateGroups();
      if (dups.length) {
        body.insertAdjacentHTML("afterbegin", '<div class="card dup-card"><h3>'.concat(icon("users", 20), " Some children appear more than once</h3><p>").concat(dups.map((g) => esc(g[0].name) + " (" + g.length + ")").join(", "), '. Keep one profile for each child.</p><button class="btn small" id="review-dups">Review profiles</button></div>'));
        $("#review-dups", body).onclick = () => HK.go("dupKids");
      }
      if (!((_a = Store.parent()) == null ? void 0 : _a.pinHash)) {
        body.insertAdjacentHTML("afterbegin", '<div class="card"><h3>Parent PIN</h3><p>Set up your PIN before switching to child mode or approving extra time on this device.</p><button class="btn small" id="set-parent-pin">Set up parent PIN</button></div>');
        $("#set-parent-pin", body).onclick = () => HK.go("pin", { mode: "create", fromDashboard: true });
      }
    }
    if (t === "hw") renderHw(body);
    if (t === "set") {
      renderSettings(body);
      const so2 = $("#signout2", body);
      if (so2) so2.onclick = signOut;
    }
    if (t === "school") renderParentSchool(body);
    if (t === "kids" || t === "set") {
      const addCard = () => {
        if (!$(".update-card", body) && AppUpdate.info) {
          body.insertAdjacentHTML("afterbegin", AppUpdate.card());
          AppUpdate.bind(body);
        }
      };
      addCard();
      AppUpdate.check(true).then(addCard);
    }
  };
  tabs.forEach((b) => b.onclick = () => {
    Sfx.tap();
    show(b.dataset.t);
  });
  function renderKids(body) {
    const kids = Store.children();
    const s = Store.settings();
    const learnMin = kids.reduce((t, k) => t + Math.round((Store.usage(k.id).learn || 0) / 60), 0);
    const starsAll = kids.reduce((t, k) => t + (k.stars || 0), 0);
    const pname = (Net.user() && Net.user().name || "").split(" ")[0];
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const hero = '<div class="parent-hero">\n        <div class="ph-text"><small>'.concat(hour < 12 ? "Habari za asubuhi" : hour < 16 ? "Habari za mchana" : "Habari za jioni").concat(pname ? ", " + esc(pname) : "", '</small>\n          <b>Your children\'s progress today</b></div>\n        <div class="ph-stats">\n          <div><b>').concat(kids.length, "</b><span>Watoto</span></div>\n          <div><b>").concat(learnMin, "</b><span>Learning min</span></div>\n          <div><b>").concat(starsAll, '</b><span>Stars</span></div>\n        </div>\n        <div class="ph-kids">').concat(kids.slice(0, 4).map((k) => kidAvatar(k, 34)).join(""), "</div>\n      </div>");
    body.innerHTML = hero + kids.map((c) => {
      const u = Store.usage(c.id);
      const g = MODES[kidMode(c)];
      const used = Math.round((u.game || 0) / 60);
      const limit = s.gameLimitMin + (u.bonus || 0);
      const week = Store.weekUsage(c.id);
      const max = Math.max(1, ...week.map((w) => (w.game || 0) + (w.learn || 0)));
      const days = ["Jpl", "Jtt", "Jnn", "Jtn", "Alh", "Iju", "Jms"];
      return '<div class="card kid-card" style="--kc:'.concat(c.color || "#1EA7F0", '">\n        <div class="row">\n          ').concat(kidAvatar(c, 56), '\n          <div class="grow">\n            <h3 style="margin:0">').concat(esc(c.name), " ").concat(Store.activeId() === c.id ? '<span class="chip-tag teal">anatumia sasa</span>' : "", '</h3>\n            <div class="muted" style="font-size:13px;font-weight:600">').concat(esc(g.name), " · Miaka ").concat(ageYears(c.birth)).concat(c.grade && c.grade !== GRADES[0] ? " · " + esc(c.grade) : "", " · ").concat(faithOn(c) ? esc((RELIGIONS[c.religion] || RELIGIONS.values).name) : "Imani: imezimwa", '</div>\n          </div>\n        </div>\n        <details class="curriculum-parent" data-skill-report="').concat(esc(c.id), '"><summary>Learning skills</summary><div>').concat(Curriculum.summary(c), "</div></details>\n        ").concat(c.place ? '<details class="curriculum-parent"><summary>Assessment result</summary><div>'.concat(placeReport(c), "</div></details>") : "", '\n        <div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">\n          <span class="chip-tag sun">').concat(icon("star", 14), " Nyota ").concat(c.stars || 0, '</span>\n          <span class="chip-tag blue">').concat(icon("clock", 14), " Play today: ").concat(used, "/").concat(limit, ' min</span>\n          <span class="chip-tag">').concat(icon("book", 14), " Learning today: ").concat(Math.round((u.learn || 0) / 60), " min</span>\n        </div>\n        ").concat((() => {
        const L = c.learned || {};
        const n = (k) => (L[k] || []).length;
        return n("colors") + n("animals") + n("letters") + n("words") ? '<p style="font-size:13px;margin-top:10px">Amejifunza: rangi '.concat(n("colors"), " · wanyama ").concat(n("animals"), " · herufi ").concat(n("letters"), " · maneno ").concat(n("words"), "</p>") : "";
      })(), '\n        <div style="display:flex;align-items:flex-end;gap:8px;height:74px;margin:16px 2px 4px">\n          ').concat(week.map((w) => {
        const gH = Math.round((w.game || 0) / max * 56), lH = Math.round((w.learn || 0) / max * 56);
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">\n              <div style="width:100%;max-width:22px;display:flex;flex-direction:column;justify-content:flex-end;height:56px">\n                <div style="height:'.concat(lH, 'px;background:var(--teal);border-radius:6px 6px 0 0"></div>\n                <div style="height:').concat(gH, "px;background:var(--blue);border-radius:").concat(lH ? 0 : "6px 6px", ' 0 0"></div>\n              </div>\n              <span style="font-size:10px;font-weight:900;color:var(--muted)">').concat(days[w.day.getDay()], "</span></div>");
      }).join(""), '\n        </div>\n        <div class="row" style="gap:12px;font-size:11px;font-weight:800;color:var(--muted);margin-bottom:12px">\n          <span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:var(--teal)"></i>Kujifunza</span>\n          <span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:var(--blue)"></i>Games</span>\n        </div>\n        <button class="btn small ghost" data-device="').concat(c.id, '">Child device &amp; extra time</button><div class="btn-row kid-actions">\n          ').concat(Store.activeId() === c.id ? "" : '<button class="btn small blue" data-use="'.concat(c.id, '">').concat(icon("user", 18), " Mpe simu</button>"), '\n          <button class="btn small ghost" data-edit="').concat(c.id, '">').concat(icon("edit", 18), ' Hariri</button>\n          <button class="btn small sun" data-bonus="').concat(c.id, '">').concat(icon("plus", 18), ' Dakika 10</button>\n          <button class="btn small ghost" data-friends="').concat(c.id, '">').concat(icon("users", 18), " Marafiki</button>\n        </div>\n      </div>");
    }).join("") + '<button class="btn block blue" id="addkid">'.concat(icon("plus", 22), " Ongeza mtoto</button>");
    $$("[data-place-again]", body).forEach((button) => button.onclick = () => {
      var _a;
      Store.setActive(button.dataset.placeAgain);
      if (!((_a = Store.parent()) == null ? void 0 : _a.pinHash)) return HK.go("pin", { mode: "create", forChildMode: true, openPlacement: true });
      HK.go("placement");
    });
    $$("[data-skill-report]", body).forEach((report) => report.ontoggle = () => {
      if (!report.open) return;
      const child = Store.child(report.dataset.skillReport);
      Curriculum.sync(child).then(() => {
        if (report.isConnected) report.querySelector("div").innerHTML = Curriculum.summary(Store.child(child.id));
      }).catch(() => {
      });
    });
    $$("[data-use]", body).forEach((b) => b.onclick = () => {
      Store.setActive(b.dataset.use);
      toast("Changed");
      renderKids(body);
    });
    $$("[data-device]", body).forEach((btn) => btn.onclick = () => HK.go("devices", { id: btn.dataset.device }));
    $$("[data-edit]", body).forEach((b) => b.onclick = () => HK.go("childForm", { id: b.dataset.edit }));
    $$("[data-bonus]", body).forEach((b) => b.onclick = () => {
      HK.addBonus(b.dataset.bonus, 10);
      Sfx.good();
      toast("10 minutes of games added today");
      renderKids(body);
    });
    $("#addkid", body).onclick = () => HK.go("childForm", {});
    $$("[data-friends]", body).forEach((b) => b.onclick = () => HK.go("friends", { id: b.dataset.friends }));
  }
  async function renderHw(body) {
    body.innerHTML = '<button class="btn block blue" id="addhw" style="margin-bottom:18px">'.concat(icon("camera", 22), ' Ongeza homework</button><div id="list"><div class="empty">Inapakia...</div></div>');
    $("#addhw", body).onclick = () => HK.go("hwNew", {});
    const all = await HWDB.all();
    const kids = Store.children();
    const name = (id) => (kids.find((k) => k.id === id) || {}).name || "";
    const list = $("#list", body);
    if (!list) return;
    if (!all.length) {
      list.innerHTML = '<div class="empty"><div class="e-ic">'.concat(icon("file", 40), "</div>Hakuna homework bado.<br>Take a photo of the child's homework, they will do it here on the phone.</div>");
      return;
    }
    const waiting = all.filter((h) => h.status === "submitted");
    const rest = all.filter((h) => h.status !== "submitted");
    const item = (h) => {
      const st = HW_STATUS[h.status];
      const first = h.pages[0] || {};
      return '<button class="item" data-id="'.concat(h.id, '">\n        ').concat(first.bg ? '<img class="thumb" src="'.concat(first.bg, '">') : '<div class="i-ic" style="background:var(--sun)">'.concat(icon("file", 26), "</div>"), '\n        <div class="grow"><div class="i-title">').concat(esc(h.title), '</div>\n          <div class="i-sub">').concat(esc(name(h.childId)), " · ").concat(esc(h.subject), " · kurasa ").concat(h.pages.length, '</div></div>\n        <span class="chip-tag ').concat(st.cls, '">').concat(st.label, "</span>\n      </button>");
    };
    list.innerHTML = (waiting.length ? '<div class="section-title">Waiting for your review ('.concat(waiting.length, ")</div>") + waiting.map(item).join("") : "") + (rest.length ? '<div class="section-title">All</div>' + rest.map(item).join("") : "");
    $$(".item", list).forEach((b) => b.onclick = () => HK.go("hwReview", { id: b.dataset.id }));
  }
  function renderSettings(body) {
    var _a, _b, _c;
    const s = Store.settings();
    const opt = (arr, cur, fmt) => arr.map((v) => '<button class="chip '.concat(String(v) === String(cur) ? "on" : "", '" data-v="').concat(v, '">').concat(fmt(v), "</button>")).join("");
    const setCard = (acc, ic, title, text, id, chips) => '\n      <div class="card set-card" style="--acc:'.concat(acc, '">\n        <div class="set-head"><span class="set-ic">').concat(icon(ic, 22), "</span><div><h3>").concat(title, "</h3><p>").concat(text, '</p></div></div>\n        <div class="chips set-chips" id="').concat(id, '" style="--n:').concat(Math.min(3, (chips.match(/class="chip/g) || []).length) === 3 && (chips.match(/class="chip/g) || []).length === 4 ? 4 : Math.min(3, (chips.match(/class="chip/g) || []).length), '">').concat(chips, "</div>\n      </div>");
    const row = (id, acc, ic, title, sub) => '<button class="set-row" id="'.concat(id, '" style="--acc:').concat(acc, '"><span class="set-ic">').concat(icon(ic, 20), '</span><span class="grow"><b>').concat(title, "</b>").concat(sub ? '<small id="'.concat(id, '-sub">').concat(sub, "</small>") : "", "</span>").concat(icon("chevR", 20), "</button>");
    body.innerHTML = '<div class="set-wrap">\n      <div class="set-group">Time and games</div>\n      '.concat(setCard("#1EA7F0", "game", "Daily game time", "When it runs out, games close. The child can earn extra minutes by doing homework well.", "lim", opt([10, 15, 20, 30, 45, 60], s.gameLimitMin, (v) => v + " dk")), "\n      ").concat(setCard("#E0A100", "gift", "Zawadi ya homework", "Extra game minutes when you approve their homework.", "bon", opt([0, 5, 10, 15], s.bonusMin, (v) => v ? "+" + v + " dk" : "Hapana")), "\n      ").concat(setCard("#7B61FF", "moon", "Muda wa kulala", "After this time the app tells the child to go to sleep (until 5:30 am).", "bed", opt(["off", "19:30", "20:00", "20:30", "21:00", "21:30"], s.bedtime, (v) => v === "off" ? "Zima" : v)), '\n      <div class="set-group">Safety and AI</div>\n      <div class="card set-list">\n        ').concat(row("aiset", "#0D2461", "robot", "Nuru AI: Gemini, ChatGPT or Claude", " "), "\n        ").concat(row("lmset", "#0FB394", "lock", "Learning Mode", LM.state().on ? "Imewashwa" : "Hide other apps and control their time"), '\n      </div>\n      <div class="set-group">Account</div>\n      <div class="card set-list">\n        ').concat(row("chpin", "#F65B4F", "key", ((_a = Store.parent()) == null ? void 0 : _a.pinHash) ? "Change parent PIN" : "Set up parent PIN", ""), "\n        ").concat(row("terms", "#6B778C", "file", "Terms and Privacy", ""), "\n        ").concat(Net.token() ? '<button class="set-row" id="signout2" style="--acc:#E0476B"><span class="set-ic">'.concat(icon("logout", 20), '</span><span class="grow"><b>Sign out</b><small>').concat(esc(((_c = (_b = Net.acct()) == null ? void 0 : _b.user) == null ? void 0 : _c.email) || ""), "</small></span>").concat(icon("chevR", 20), "</button>") : "", '\n      </div>\n      <p class="set-foot">HUGO KID ').concat(esc(typeof WebUpdate !== "undefined" ? WebUpdate.mine : ""), " · Learn, Play, Grow<br>HUGO TECH · info@hugotech.co.tz</p></div>");
    const bind = (id, key, num) => $$("#" + id + " .chip", body).forEach((b) => b.onclick = () => {
      Sfx.tap();
      const st = Store.settings();
      st[key] = num ? Number(b.dataset.v) : b.dataset.v;
      Store.saveSettings(st);
      $$("#" + id + " .chip", body).forEach((x) => x.classList.toggle("on", x === b));
      toast("Saved");
    });
    bind("lim", "gameLimitMin", true);
    bind("bon", "bonusMin", true);
    bind("bed", "bedtime", false);
    $("#chpin", body).onclick = () => {
      var _a2;
      return HK.go("pin", ((_a2 = Store.parent()) == null ? void 0 : _a2.pinHash) ? { mode: "change" } : { mode: "create", fromDashboard: true });
    };
    $("#terms", body).onclick = () => HK.go("terms", { mode: "view" });
    const ac = AI.cfg();
    $("#aiset-sub", body).textContent = ac.enabled ? "Enabled on this device" : "Disabled on this device";
    if (Net.online() && Net.role() === "parent") Net.get("/api/parent/ai").then((st) => {
      const sub = $("#aiset-sub", body);
      if (!sub) return;
      const names = { gemini: "Gemini", openai: "ChatGPT", claude: "Claude" };
      sub.textContent = st.has_key ? "Connected: " + names[st.provider] + (ac.enabled ? "" : " · off on this device") : st.server_ai ? "Using HUGO KID AI · tap to add your own key" : "Not connected · add Gemini, ChatGPT or Claude";
    }).catch(() => {
    });
    $("#aiset", body).onclick = () => HK.go("aiSettings");
    $("#lmset", body).onclick = () => HK.go("learningMode");
  }
  show(tab);
};
