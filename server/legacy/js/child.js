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
const GAMES = [
  // Entertainment
  { id: "racing", name: "Racing", icon: "car", color: "#F65B4F", kind: "fun" },
  { id: "runner", name: "Savannah Runner", icon: "run", color: "#FF8A3D", kind: "fun" },
  { id: "penalty", name: "Penalty Shootout", icon: "ball", color: "#0FB394", kind: "fun" },
  { id: "pilot", name: "Little Pilot", icon: "plane", color: "#1EA7F0", kind: "fun" },
  { id: "village", name: "Build Your Village", icon: "build", color: "#7B61FF", kind: "fun" },
  { id: "kitchen", name: "Cooking with Mum", icon: "pot", color: "#E0476B", kind: "fun" },
  { id: "bubbles", name: "Colour Bubbles", icon: "bubbles", color: "#14B8C9", kind: "fun" },
  { id: "jungle", name: "Nuru’s Jungle Quest", icon: "run", color: "#137D72", kind: "learn" },
  { id: "rescue", name: "Wildlife Rescue", icon: "heart", color: "#137D72", kind: "learn" },
  { id: "farm", name: "My Little Farm", icon: "sunrise", color: "#137D72", kind: "learn" },
  { id: "bridge", name: "Build a Bridge", icon: "build", color: "#137D72", kind: "learn" },
  { id: "ocean", name: "Ocean Explorer", icon: "flag", color: "#137D72", kind: "learn" },
  // Learning
  { id: "balloons", name: "Number Balloons", icon: "balloon", color: "#F65B4F", kind: "learn" },
  { id: "letters", name: "Missing Letters", icon: "letters", color: "#1EA7F0", kind: "learn" },
  { id: "memory", name: "Safari Memory", icon: "cards", color: "#0FB394", kind: "learn" },
  { id: "robot", name: "Robot Route", icon: "robot", color: "#0D2461", kind: "learn" },
  { id: "market", name: "Little Market", icon: "shop", color: "#FF8A3D", kind: "learn" },
  { id: "shapes", name: "Shape Puzzle", icon: "shapes", color: "#7B61FF", kind: "learn" },
  { id: "speak", name: "Say It to Open", icon: "mic", color: "#E0476B", kind: "learn" },
  { id: "faith", name: "Faith Journey", icon: "sunrise", color: "#D9A100", kind: "learn" }
];
const GAMES_FOR = {
  toddler: ["jungle", "rescue", "farm", "racing", "runner", "pilot", "bubbles", "balloons", "memory", "shapes", "kitchen"],
  beginner: ["jungle", "rescue", "farm", "bridge", "ocean", "racing", "runner", "pilot", "bubbles", "balloons", "memory", "shapes", "kitchen", "letters", "market", "robot", "penalty", "speak", "village"]
};
function gamesFor(c) {
  const allow = GAMES_FOR[kidMode(c)];
  return GAMES.filter((g) => (!allow || allow.includes(g.id)) && (g.id !== "faith" || faithOn(c)));
}
HK.screens.pickChild = (el) => {
  const kids = Store.children();
  el.innerHTML = '\n    <div class="topbar"><img src="img/mark.webp" style="width:40px;height:40px;object-fit:contain"><h1>Who is playing?</h1>\n      <button class="icon-btn" id="par">'.concat(icon("lock"), '</button></div>\n    <div class="scroll"><p class="muted pick-hint">Tap your picture to sign in</p><div class="tiles pick-kids">\n      ').concat(kids.map((c) => '<button class="tile" data-id="'.concat(c.id, '" style="--c:#fff;--cd:var(--line);color:var(--navy);align-items:center;text-align:center;min-height:180px">\n        ').concat(kidAvatar(c, 96), '<div class="t-name">').concat(esc(c.name), "</div></button>")).join(""), "\n    </div></div>");
  $$(".tile", el).forEach((b) => b.onclick = () => {
    Sfx.tap();
    Store.setActive(b.dataset.id);
    HK.go("home", {}, { reset: true });
  });
  $("#par", el).onclick = () => HK.askParent();
  if (Net.online() && Net.role() === "parent" && !el.dataset.pulled) {
    el.dataset.pulled = "1";
    SchoolSync.pullChildren().then((n) => {
      if (n && el.isConnected) HK.screens.pickChild(el);
    }).catch(() => {
    });
  }
};
HK.screens.kidProfile = (el) => {
  const c = Store.active();
  const caption = I18N.lang === "en" ? "Avatar" : "Picha";
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk" aria-label="Nyuma">'.concat(icon("back"), '</button><h1>My profile</h1></div>\n    <div class="scroll">\n      <div class="card profile-preview"><div id="avatar-now">').concat(kidAvatar(c, 106), "</div>\n        <h2>").concat(esc(c.name), '</h2></div>\n      <div class="section-title">Choose an avatar</div>\n      <div class="profile-avatars">\n        ').concat(KID_AVATARS.map((id) => '<button data-avatar="'.concat(id, '" aria-label="').concat(caption, " ").concat(id, '" aria-pressed="').concat(c.avatar === id, '">').concat(kidAvatar(__spreadProps(__spreadValues({}, c), { avatar: id }), 84), "</button>")).join(""), '\n        <button class="avatar-reset" data-avatar="" aria-pressed="').concat(!kidAvatarSrc(c), '">').concat(kidAvatar(__spreadProps(__spreadValues({}, c), { avatar: "" }), 52), "<span>Original avatar</span></button>\n      </div>\n      ").concat(Store.children().length > 1 ? '<button class="btn ghost block" id="switch-kid">'.concat(icon("users", 22), " Switch player</button>") : "", "\n    </div>");
  $("#bk", el).onclick = () => HK.back();
  const pickChild = $("#switch-kid", el);
  if (pickChild) pickChild.onclick = () => HK.go("pickChild", {}, { reset: true });
  $$("[data-avatar]", el).forEach((button) => button.onclick = () => {
    c.avatar = button.dataset.avatar;
    Store.saveChild(c);
    SchoolSync.maybePush();
    Sfx.tap();
    $("#avatar-now", el).innerHTML = kidAvatar(c, 106);
    $$("[data-avatar]", el).forEach((option) => option.setAttribute("aria-pressed", option === button));
  });
};
function kidNav(el, active) {
  el.classList.add("has-nav");
  const items = [["home", "home", "Nyumbani"], ["games", "game", "Michezo"], ["lessons", "book", "Masomo"], ["rewards", "trophy", "Zawadi"]];
  const nav = document.createElement("div");
  nav.className = "kid-nav";
  nav.innerHTML = items.map(([to, ic, label]) => '<button data-nav="'.concat(to, '" class="').concat(to === active ? "on" : "", '">').concat(icon(ic, 22)).concat(label, "</button>")).join("");
  el.appendChild(nav);
  $$("[data-nav]", nav).forEach((b) => b.onclick = () => {
    const to = b.dataset.nav;
    if (to === active) return;
    Sfx.tap();
    HK.go(to, {}, { reset: true });
  });
}
function kidLevel(c) {
  const s = c.stars || 0;
  return { level: Math.floor(s / 10) + 1, pct: s % 10 * 10, left: 10 - s % 10 };
}
HK.screens.games = (el) => {
  const c = Store.active();
  const left = HK.gameLeft(c);
  const best = (id) => {
    const pr = id === "racing" ? raceData(c).best : ((c.gp || {})[id] || {}).best || {};
    return Object.keys(pr).length;
  };
  const card = (gm) => '<button class="game-card" data-id="'.concat(gm.id, '">\n      <div class="g-ic scene-').concat(GAME_SCENES[gm.id], '" style="--gc:').concat(gm.color, '"><span>').concat(icon(gm.icon, 28), '</span></div>\n      <div class="g-name">').concat(esc(gm.name), '</div>\n      <span class="chip-tag ').concat(gm.kind === "fun" ? "blue" : "teal", '">').concat(best(gm.id), " / ").concat(gm.id === "racing" ? RACE_EPISODES : GAME_EPISODES, " episodes</span>\n    </button>");
  el.innerHTML = '\n    <div class="topbar"><h1 style="font-size:24px">Games</h1>\n      <span class="hud-pill" style="background:#fff">'.concat(icon("clock", 18), " ").concat(Math.ceil(left / 60), ' min</span></div>\n    <div class="scroll">\n      ').concat(sceneBanner("serengeti", "simba"), '\n      <div class="section-title">Entertainment <span class="chip-tag blue" style="margin-left:6px">').concat(Math.ceil(left / 60), ' min today</span></div>\n      <div class="games">').concat(gamesFor(c).filter((g) => g.kind === "fun").map(card).join(""), '</div>\n      <div class="section-title">Learn through play <span class="chip-tag teal" style="margin-left:6px">No time limit</span></div>\n      <div class="games">').concat(gamesFor(c).filter((g) => g.kind === "learn").map(card).join(""), "</div>\n    </div>");
  kidNav(el, "games");
  HK.setBack(() => {
    HK.go("home", {}, { reset: true });
    return true;
  });
  $$(".game-card", el).forEach((b) => b.onclick = () => {
    const gm = GAMES.find((x) => x.id === b.dataset.id);
    if (gm.kind === "fun" && HK.gameLeft(c) <= 0) return HK.go("timeUp");
    Sfx.tap();
    if (gm.id === "racing") HK.go("raceMenu");
    else HK.go("gameEpisodes", { id: gm.id });
  });
};
HK.screens.rewards = (el) => {
  const c = Store.active();
  const lv = kidLevel(c);
  el.innerHTML = '<div class="topbar"><h1 style="font-size:24px">Rewards</h1></div><div class="scroll"><button class="item" id="open-passport">'.concat(icon("book", 30), '<b class="grow">').concat("My Safari Passport", "</b>").concat(icon("chevR", 20), '</button><div id="rw"></div></div>');
  $("#open-passport", el).onclick = () => HK.go("safariPassport");
  kidNav(el, "rewards");
  HK.setBack(() => {
    HK.go("home", {}, { reset: true });
    return true;
  });
  HWDB.byChild(c.id).catch(() => []).then((hw) => {
    const approved = (hw || []).filter((h) => h.status === "approved").length;
    const lessons = Store.get("lessons_" + c.id, {});
    const langs = new Set(Object.keys(lessons).filter((k) => k.startsWith("lang_")).map((k) => k.split("_")[1]));
    const played = Object.keys(c.gp || {}).filter((k) => Object.keys(c.gp[k].best || {}).length).length + (Object.keys(raceData(c).best).length ? 1 : 0);
    const B = [
      ["First step", "Pata nyota 1", "star", "#FFC20E", (c.stars || 0) >= 1],
      ["Nyota 25", "Kusanya nyota 25", "star", "#FF8A3D", (c.stars || 0) >= 25],
      ["Nyota 100", "Kusanya nyota 100", "trophy", "#F65B4F", (c.stars || 0) >= 100],
      ["First homework", "Mzazi akubali 1", "pencil", "#1EA7F0", approved >= 1],
      ["Mchapakazi", "Homework 10", "pencil", "#0D2461", approved >= 10],
      ["Mwanafunzi", "Maliza masomo 3", "book", "#0FB394", Object.keys(lessons).length >= 3],
      ["Lugha nyingi", "Lugha 3 tofauti", "letters", "#7B61FF", langs.size >= 3],
      ["Mchezaji", "Michezo 5 tofauti", "game", "#E0476B", played >= 5],
      ["Games champion", "Michezo 12 tofauti", "game", "#14B8C9", played >= 12],
      ["Dereva bingwa", "Racing level 9", "car", "#F65B4F", (raceData(c).best[9] || 0) > 0],
      ["Akiba", "300 coins", "coin", "#D9A100", (c.coins || 0) >= 300],
      ["Level 5", "Reach level 5", "sunrise", "#0FB394", lv.level >= 5]
    ];
    const got = B.filter((b) => b[4]).length;
    $("#rw", el).innerHTML = '\n      <div class="trophy-hero">\n        '.concat(mascot("nuru", 78, "mascot-peek"), '\n        <div style="display:flex;justify-content:center;margin-bottom:6px">').concat(icon("trophy", 56, 2), '</div>\n        <div class="big">').concat(c.stars || 0, '</div><div style="font-weight:600">Nyota · Ngazi ').concat(lv.level, '</div>\n        <div class="lvl-bar" style="margin:14px 10px 4px;background:rgba(255,255,255,.3)"><i style="width:').concat(Math.max(4, lv.pct), '%;background:#fff"></i></div>\n        <div style="font-size:12px;font-weight:500">Nyota ').concat(lv.left, " kufika ngazi ").concat(lv.level + 1, "</div>\n      </div>\n      ").concat(kidMode(c) !== "toddler" ? '<button class="item" id="rep" style="margin-top:14px"><div class="i-ic" style="background:var(--teal)">'.concat(icon("trophy", 24), '</div><div class="grow"><div class="i-title">My report</div><div class="i-sub">Skills, lessons and school scores</div></div>').concat(icon("chevR", 20), "</button>") : "", '\n      <div class="section-title">My character</div>\n      <div class="card"><div class="row" style="gap:16px">').concat(kidAvatar(c, 84), '<div class="grow"><p style="font-size:13px">Buy things with your coins and dress up your character.</p><p><b>').concat(c.coins || 0, '</b> coins</p></div></div>\n        <div class="acc-grid">').concat(["", ...Object.keys(ACCESSORIES)].map((k) => {
      const a = ACCESSORIES[k];
      const own = !k || (c.accOwned || []).includes(k);
      return '<button class="acc '.concat(c.acc === k || !k && !c.acc ? "on" : "", '" data-acc="').concat(k, '">').concat(kidAvatar(c, 54, "happy", k), "<span>").concat(a ? a.name : "Bila kitu", '</span><span class="muted">').concat(own ? c.acc === k || !k && !c.acc ? "Amevaa" : "Vaa" : icon("coin", 12) + " " + a.cost, "</span></button>");
    }).join(""), '</div></div>\n      <div class="section-title">Medali · ').concat(got, " kati ya ").concat(B.length, '</div>\n      <div class="badges">').concat(B.map(([n, d, ic, col, ok]) => '<div class="badge-c '.concat(ok ? "" : "locked", '" style="--mc:').concat(col, '">\n        <div class="medal">').concat(icon(ok ? ic : "lock", 28), "</div><b>").concat(esc(n), "</b><span>").concat(esc(d), "</span></div>")).join(""), "</div>");
    const rep = $("#rep", el);
    if (rep) rep.onclick = () => HK.go("myReport");
    $$("[data-acc]", el).forEach((b) => b.onclick = () => {
      const k = b.dataset.acc, cc = Store.active(), a = ACCESSORIES[k];
      cc.accOwned = cc.accOwned || [];
      if (k && !cc.accOwned.includes(k)) {
        const missing = a.cost - (cc.coins || 0);
        if (missing > 0) return tokenChallenge(el, missing, (tokens) => {
          const current = Store.child(cc.id);
          if (!current || (current.accOwned || []).includes(k) || (current.coins || 0) < a.cost - tokens) return;
          current.coins = (current.coins || 0) - (a.cost - tokens);
          current.accOwned = [...current.accOwned || [], k];
          current.acc = k;
          Store.saveChild(current);
          HK.render();
        }, { title: "Not enough coins", message: "Earn ".concat(missing, " play tokens. A correct answer uses the tokens and your current coins to unlock ").concat(T(a.name), ".") });
        cc.coins -= a.cost;
        cc.accOwned.push(k);
        Sfx.win();
        confetti(el);
      } else Sfx.tap();
      cc.acc = k;
      Store.saveChild(cc);
      HK.render();
    });
  });
};
const BREAKS = [
  { t: "Jump 10 times", n: 10, say: "Stand up and jump ten times with me." },
  { t: "Touch your toes 8 times", n: 8, say: "Bend down and touch your toes eight times." },
  { t: "Take 5 deep breaths", n: 5, say: "Take a deep breath, then breathe out slowly. Repeat five times." },
  { t: "Spin your arms 10 times", n: 10, say: "Circle your arms ten times." }
];
HK.screens.timeUp = (el) => {
  const c = Store.active();
  const b = BREAKS[Math.floor(Math.random() * BREAKS.length)];
  el.classList.add("timeup");
  el.innerHTML = '\n    <div class="center-col">\n      <div style="margin-bottom:8px">'.concat(kidAvatar(c, 110), '</div>\n      <h2 style="font-size:26px;margin:6px 0">Game time is over!</h2>\n      <p class="muted" style="font-weight:700;margin:0;max-width:310px">You played well today. Now let\'s rest our eyes and move our bodies.</p>\n      <div class="activity">\n        <b>').concat(esc(b.t), '</b>\n        <div class="count-big" id="cnt">').concat(b.n, '</div>\n        <button class="btn block blue" id="tap">').concat(icon("check", 22), ' Gusa kila ukimaliza moja</button>\n      </div>\n      <button class="btn sun" id="hw">').concat(icon("pencil", 22), ' Fanya homework, upate dakika zaidi</button>\n      <div style="height:12px"></div>\n      <button class="btn ghost" id="home">').concat(icon("home", 22), " Rudi nyumbani</button>\n    </div>");
  setTimeout(() => speak("Game time is up. " + b.say), 300);
  let n = b.n;
  $("#tap", el).onclick = () => {
    if (n <= 0) return;
    n--;
    Sfx.tap();
    $("#cnt", el).textContent = n;
    if (n === 0) {
      Sfx.win();
      confetti(el);
      speak("Congratulations! You did very well.");
      $("#tap", el).textContent = "Congratulations!";
      const cc = Store.active();
      cc.stars = (cc.stars || 0) + 1;
      Store.saveChild(cc);
      toast("You got 1 star for practice");
    }
  };
  $("#hw", el).onclick = () => HK.go("hwList", {}, { replace: true });
  $("#home", el).onclick = () => HK.go("home", {}, { reset: true });
};
HK.screens.sleep = (el) => {
  const c = Store.active();
  el.classList.add("sleep");
  const sharedDevice = Net.role() === "parent";
  el.innerHTML = "\n    ".concat(sharedDevice ? '<div class="topbar sleep-bar"><button class="btn ghost small" id="parent-dashboard">'.concat(icon("lock", 18), " Parent dashboard</button></div>") : "", '\n    <div class="center-col">\n      <div style="color:#FFC20E;margin-bottom:10px">').concat(icon("moon", 64, 2), "</div>\n      ").concat(avatarSVG(c ? c.color : "#1EA7F0", 120, "sleep"), '\n      <h2 style="font-size:28px;margin:18px 0 6px">Good night').concat(c ? ", " + esc(c.name) : "", '</h2>\n      <p style="font-weight:700;max-width:300px;margin:0 0 30px">It\'s bedtime. Your brain grows well when you sleep early. See you tomorrow!</p>\n      <button class="btn ghost small" id="par">').concat(icon("clock", 18), " ").concat(sharedDevice ? "Ask for more time" : "Approve here with PIN", "</button>\n    </div>");
  if (sharedDevice) $("#parent-dashboard", el).onclick = () => HK.askParent();
  const bedtimeSpeech = setTimeout(() => speak("Good night. It's time to sleep."), 300);
  bindNightControls(el);
  HK.setBack(() => true);
  return () => clearTimeout(bedtimeSpeech);
};
