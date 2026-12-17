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
function exitSetup() {
  Net.logout();
  HK.go("welcome", {}, { reset: true });
  return true;
}
const minutesField = '<label class="label" for="minutes">Extra minutes</label><input class="field" id="minutes" type="number" min="1" max="1440" value="30"><div class="chips">' + [15, 30, 60].map((n) => '<button type="button" class="chip" data-minutes="' + n + '">' + n + " min</button>").join("") + "</div>";
function bindMinutes(el) {
  $$("[data-minutes]", el).forEach((b) => b.onclick = () => $("#minutes", el).value = b.dataset.minutes);
}
function minutesOf(el) {
  const n = Number($("#minutes", el).value);
  if (!Number.isInteger(n) || n < 1 || n > 1440) throw Error("Choose 1 to 1440 minutes.");
  return n;
}
HK.screens.deviceLink = (el) => {
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="back">' + icon("back") + '</button><h1>Child sign-in</h1></div><div class="scroll"><div class="card"><p>Ask your parent for the link code shown on their phone.</p><input class="field" id="code" maxlength="12" placeholder="Link code"><button class="btn block" id="connect">Link this device</button></div></div>';
  $("#back", el).onclick = () => HK.back();
  $("#connect", el).onclick = async () => {
    try {
      const r = await Net.post("/api/device/link", { code: $("#code", el).value });
      Net.acceptSession(r.token, r.user);
      const c = __spreadValues(__spreadValues({ stars: 0, coins: 0 }, Store.child(r.profile.id)), r.profile);
      Store.saveChild(c);
      Store.setActive(c.id);
      Store.set("offlinePin", r.offlinePin);
      Store.set("remoteUntil", 0);
      Store.set("night_" + c.id, 0);
      Store.saveSettings(__spreadProps(__spreadValues({}, Store.settings()), { bedtime: r.bedtime }));
      routeByRole();
      syncDevice().catch(() => {
      });
    } catch (e) {
      toast(e.message);
    }
  };
};
HK.screens.devices = (el, { id }) => {
  const c = Store.child(id);
  if (Net.role() !== "parent" || !c) return HK.boot();
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="back">' + icon("back") + "</button><h1>" + esc(c.name) + ' · Child device</h1></div><div class="scroll"><div class="card"><p id="activity">Checking device…</p><button class="btn block" id="pair">Create link code</button><p id="code"></p>' + minutesField + '<button class="btn block" id="grant">Allow extra time tonight</button><button class="btn ghost" id="unlink">Unlink device</button></div></div>';
  $("#back", el).onclick = () => HK.back();
  bindMinutes(el);
  let path;
  async function init() {
    if (!c.serverId) {
      const r = await Net.post("/api/children", { local_id: c.id, name: c.name, birth: c.birth, color: c.color });
      c.serverId = r.id;
      Store.saveChild(c);
    }
    path = "/api/children/" + c.serverId + "/device";
    const d = await Net.get(path);
    const a = JSON.parse(d.activity || "{}");
    $("#activity", el).textContent = d.seen ? (d.requested ? "Extra time requested. " : "") + "Last seen " + new Date(d.seen).toLocaleString() + ". Today: learning " + Math.round(a.learn / 60 || 0) + " min, games " + Math.round(a.game / 60 || 0) + " min. Homework completed: " + (a.homework || 0) + "." : "No linked device yet.";
  }
  const ready = init();
  ready.catch((e) => toast(e.message));
  $("#pair", el).onclick = async () => {
    try {
      await ready;
      const r = await Net.post(path + "-code", { bedtime: Store.settings().bedtime });
      $("#code", el).textContent = "Link code: " + r.code + " (10 minutes). Your private offline approval PIN: " + r.pin + ". Keep this PIN with the parent.";
    } catch (e) {
      toast(e.message);
    }
  };
  $("#grant", el).onclick = async () => {
    try {
      await ready;
      await Net.post(path + "-time", { minutes: minutesOf(el) });
      toast("Time approved. The child device will update when connected.");
      await init();
    } catch (e) {
      toast(e.message);
    }
  };
  $("#unlink", el).onclick = () => confirmBox(el, "Unlink child device?", "It will sign out when it next connects.", "Unlink", async () => {
    try {
      await ready;
      await Net.del(path);
      HK.render();
    } catch (e) {
      toast(e.message);
    }
  });
  const timer = setInterval(() => {
    if (path) init().catch(() => {
    });
  }, 15e3);
  return () => clearInterval(timer);
};
async function syncDevice(request = false) {
  var _a;
  const c = Store.active();
  if (Net.role() !== "child" || Net.accessScreen() || !c) {
    if (request) throw Error("Sign in again to request more time.");
    return;
  }
  const token = Net.token();
  if (token !== Net.token()) return;
  Curriculum.sync(c, true).catch(() => {
  });
  const { learn, game } = Store.usage(c.id);
  const d = await Net.post("/api/device/status", { learn, game, request });
  if (token !== Net.token()) return;
  Store.set("remoteUntil", d.until);
  if (Store.settings().bedtime !== d.bedtime) Store.saveSettings(__spreadProps(__spreadValues({}, Store.settings()), { bedtime: d.bedtime }));
  if (((_a = HK.stack[HK.stack.length - 1]) == null ? void 0 : _a.name) === "sleep" && !HK.isBedtime()) HK.toChild();
}
function bindNightControls(el) {
  const button = $("#par", el);
  if (Net.role() === "child") {
    const ask = document.createElement("button");
    ask.className = "btn";
    ask.textContent = "Ask for more time";
    button.before(ask);
    ask.onclick = () => syncDevice(true).then(() => toast("Request sent to your parent.")).catch((e) => toast(e.message));
    if (!Store.get("offlinePin", null)) {
      button.remove();
      return;
    }
  }
  button.onclick = () => {
    var _a;
    if (Net.role() === "parent" && !((_a = Store.parent()) == null ? void 0 : _a.pinHash)) {
      toast("Sign in as a parent to set up your PIN.");
      return HK.askParent();
    }
    const box = modal(el, { title: "Allow extra time tonight", html: '<label class="label" for="night-pin">Parent PIN</label><input type="password" class="field" inputmode="numeric" id="night-pin">' + minutesField, buttons: [{ label: "Allow", keepOpen: true, onClick: async (o) => {
      var _a2;
      try {
        const n = minutesOf(o), pin = $("#night-pin", o).value;
        const attempts = Store.get("night_attempts", {});
        if (attempts.until > Date.now()) throw Error("Try again in five minutes.");
        let valid;
        if (Net.role() === "child") {
          const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("offline-" + pin));
          valid = Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, "0")).join("") === Store.get("offlinePin", null);
        } else valid = await hashPin(pin) === ((_a2 = Store.parent()) == null ? void 0 : _a2.pinHash);
        if (!valid) {
          const count = (attempts.count || 0) + 1;
          Store.set("night_attempts", count >= 5 ? { until: Date.now() + 3e5 } : { count });
          throw Error("Incorrect parent PIN.");
        }
        Store.set("night_attempts", {});
        Store.set("night_" + Store.activeId(), Date.now() + n * 6e4);
        o.remove();
        HK.toChild();
      } catch (e) {
        toast(e.message);
      }
    } }, { label: "Cancel", cls: "ghost" }] });
    bindMinutes(box);
  };
}
function enforceNight() {
  var _a;
  const screen = (_a = HK.stack[HK.stack.length - 1]) == null ? void 0 : _a.name;
  if (!screen || Net.accessScreen() || !["parent", "child"].includes(Net.role()) || !Store.active()) return;
  if (ADULT_SCREENS.includes(screen) || ["pin", "devices", "terms", "pickChild", "welcome", "acctAuth", "deviceLink", "sleep"].includes(screen)) return;
  if (HK.isBedtime()) HK.go("sleep", {}, { reset: true });
}
setInterval(enforceNight, 1e3);
setInterval(() => {
  if (!document.hidden) syncDevice().catch(() => {
  });
}, 15e3);
window.addEventListener("online", () => syncDevice().catch(() => {
}));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    enforceNight();
    syncDevice().catch(() => {
    });
  }
});
