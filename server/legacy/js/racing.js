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
const RACE_CARS = [
  { name: "Duma", color: "#F65B4F", dark: "#C63D33", cost: 0 },
  { name: "Twiga", color: "#FFC20E", dark: "#D29E00", cost: 60 },
  { name: "Kifaru", color: "#1EA7F0", dark: "#1381BD", cost: 150 },
  { name: "Tai", color: "#7B61FF", dark: "#5A43D6", cost: 300 },
  { name: "Coastal Rally", color: "#008F85", dark: "#00655F", score: 80 },
  { name: "Golden Champion", color: "#DC9C16", dark: "#996402", score: 100 }
];
const RACE_LOCATIONS = [
  { name: "Serengeti", c: "var(--sun)", cd: "var(--sun-d)", ground: "#B7B15A", ground2: "#8F8A3B", ground3: "#D9CF7C", earth: "#C58A52", dust: "rgba(214,180,120,.6)", deco: "acacia", scene: "race-serengeti", real: "serengeti", tree: "acacia", bush: "termite-mound" },
  { name: "Coastal Circuit", c: "var(--blue)", cd: "var(--blue-d)", ground: "#EBD3A0", ground2: "#D9BC82", ground3: "#F6E6C2", earth: "#CDB07A", dust: "rgba(240,222,180,.6)", deco: "palm", sea: true, scene: "lugha", real: "coast", tree: "palm", bush: "bush" },
  { name: "Kilimanjaro", c: "var(--teal)", cd: "var(--teal-d)", ground: "#7FA868", ground2: "#5E8A52", ground3: "#A5C98C", earth: "#8C7457", dust: "rgba(235,240,245,.65)", deco: "pine", snow: true, scene: "race-kilimanjaro", real: "mountain", tree: "pine", bush: "bush" }
];
const RACE_THEMES = [...RACE_LOCATIONS, ...RACE_LOCATIONS.map((theme) => __spreadProps(__spreadValues({}, theme), {
  name: theme.name + " Challenge"
}))];
const RACE_EPISODES = RACE_THEMES.length * 3;
function racingResult(garage, won, correct, answered) {
  const score = answered ? Math.floor(100 * correct / answered) : 0;
  const prizes = RACE_CARS.filter((car, i) => {
    if (!won || !car.score || score < car.score || garage.cars.includes(i)) return false;
    garage.cars.push(i);
    return true;
  });
  const feedback = prizes.length ? "You won " + prizes.map((car) => car.name).join(" and ") + "! Choose your new car in the Car Shop." : !won ? "Well done! Try the race again and aim for the finish line." : score < 80 ? "Well done! Keep practising. Aim for 80/100 to win a car." : score < 100 ? "Well done! Aim for 100/100 to earn the Golden Champion." : "Well done! A perfect score!";
  return { score, feedback };
}
function raceData(c) {
  c.racing = Object.assign({ unlocked: 1, best: {}, cars: [0], car: 0 }, c.racing || {});
  if (c.racing.unlocked === 9 && c.racing.best[9]) c.racing.unlocked = 10;
  return c.racing;
}
const RACE_CAR_ART = [
  [147, 302, "M73 0C108 0 121 10 132 32C138 44 137 83 134 114L146 124V131L133 126L132 179L136 230C137 256 132 267 126 272C112 285 34 286 19 272C11 263 10 247 9 230L14 171L13 126L0 131V123L13 116C10 95 7 56 10 41C14 16 42 0 73 0Z"],
  [147, 298, "M73 0C100 0 122 8 132 32C139 46 138 64 134 88L133 109L146 116V123L134 120L134 184L139 226C141 250 135 265 124 272C106 283 39 283 21 273C13 267 8 252 8 230L11 190L13 118L0 123V117L12 109L11 91C8 70 6 51 12 36C20 13 45 0 73 0Z"],
  [145, 301, "M71 0C91 0 112 2 124 15C137 30 138 55 134 79L132 109L145 117V123L133 119L137 183L138 228C138 251 132 267 124 275C108 288 39 290 23 276C15 269 10 253 8 231L10 182L11 119L0 124V117L11 110L10 70C6 50 8 29 18 15C29 4 52 0 71 0Z"],
  [145, 304, "M71 0C100 0 120 9 133 31C140 45 141 68 133 91L133 102L144 108V118L132 112L129 176L131 193L131 215L136 231L137 247L141 251V264L128 267C121 286 30 287 17 268L5 264V252L8 248L7 221L12 176L10 111L0 118V110L10 103L9 89C2 72 0 52 7 33C16 12 46 0 71 0Z"],
  [148, 308, "M74 0C100 0 121 11 130 31C137 47 134 86 131 108L142 116V123L132 120L132 179L135 222C138 247 137 266 130 277C117 300 37 300 19 282C9 272 8 254 9 229L12 177L12 120L0 124V117L12 110C8 83 7 55 11 36C17 14 44 0 74 0Z"],
  [150, 310, "M74 0C101 0 126 11 136 33C142 48 140 67 137 91L136 109L148 116V124L137 120L136 191L142 229C143 252 135 270 128 276C112 292 42 293 24 276C13 267 7 252 8 230L13 185L13 119L0 125V117L14 109L13 90C8 68 6 49 12 35C22 13 47 0 74 0Z"]
];
const raceSprites = /* @__PURE__ */ new Map();
function raceCarImage(index) {
  return "img/life/car-" + index + ".webp";
}
function raceSprite(color) {
  if (raceSprites.has(color)) return raceSprites.get(color);
  const index = RACE_CARS.findIndex((car) => car.color === color);
  if (index < 0 || typeof Image === "undefined") return null;
  const image = new Image();
  image.src = raceCarImage(index);
  const [width, height, outline] = RACE_CAR_ART[index];
  const sprite = { image, width, height, clip: new Path2D(outline) };
  raceSprites.set(color, sprite);
  return sprite;
}
function drawCar(ctx, x, y, w, h, color, dark, glow) {
  ctx.save();
  ctx.translate(x, y);
  const sprite = raceSprite(color);
  if (sprite == null ? void 0 : sprite.image.naturalWidth) {
    ctx.translate(-w / 2, -h / 2);
    ctx.scale(w / sprite.width, h / sprite.height);
    ctx.clip(sprite.clip);
    ctx.drawImage(sprite.image, 0, 0, sprite.width, sprite.height);
    const sheen = ctx.createLinearGradient(0, 0, sprite.width, sprite.height * 0.7);
    sheen.addColorStop(0, "rgba(255,255,255,.28)");
    sheen.addColorStop(0.35, "rgba(255,255,255,.04)");
    sheen.addColorStop(1, "rgba(0,0,20,.18)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, sprite.width, sprite.height);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#1B2233";
  const ww = w * 0.16, wh = h * 0.2;
  [[-w / 2 - ww * 0.35, -h * 0.32], [w / 2 - ww * 0.65, -h * 0.32], [-w / 2 - ww * 0.35, h * 0.14], [w / 2 - ww * 0.65, h * 0.14]].forEach(([a, b]) => {
    rr(ctx, a, b, ww, wh, 4);
    ctx.fill();
  });
  const paint = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  paint.addColorStop(0, dark);
  paint.addColorStop(0.28, color);
  paint.addColorStop(0.55, color);
  paint.addColorStop(1, dark);
  ctx.fillStyle = paint;
  ctx.shadowColor = "#10162677";
  ctx.shadowBlur = glow ? 18 : 8;
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.32);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = dark;
  rr(ctx, -w / 2 + w * 0.12, -h * 0.05, w * 0.76, h * 0.42, w * 0.18);
  ctx.fill();
  const windshield = ctx.createLinearGradient(0, -h * 0.3, 0, -h * 0.08);
  windshield.addColorStop(0, "#e1f6ff");
  windshield.addColorStop(0.42, "#89b9d0");
  windshield.addColorStop(1, "#273a51");
  ctx.fillStyle = windshield;
  rr(ctx, -w / 2 + w * 0.17, -h * 0.3, w * 0.66, h * 0.22, w * 0.14);
  ctx.fill();
  ctx.fillStyle = "#6d9ab2";
  rr(ctx, -w * 0.25, h * 0.25, w * 0.5, h * 0.11, w * 0.08);
  ctx.fill();
  ctx.fillStyle = "#f4b3a5";
  ctx.fillRect(-w * 0.28, h * 0.42, w * 0.15, h * 0.035);
  ctx.fillRect(w * 0.13, h * 0.42, w * 0.15, h * 0.035);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  rr(ctx, -w * 0.07, -h / 2 + 4, w * 0.14, h * 0.18, 3);
  ctx.fill();
  ctx.fillStyle = "#FFF3B0";
  ctx.beginPath();
  ctx.arc(-w * 0.3, -h / 2 + 6, w * 0.08, 0, 7);
  ctx.arc(w * 0.3, -h / 2 + 6, w * 0.08, 0, 7);
  ctx.fill();
  ctx.restore();
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
HK.screens.raceMenu = (el) => {
  const c = Store.active();
  const rd = raceData(c);
  Store.saveChild(c);
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Car Racing</h1>\n      <span class="hud-pill" style="background:#fff">').concat(icon("coin", 18), ' <span id="coins">').concat(c.coins || 0, '</span></span></div>\n    <div class="scroll">\n      <button class="btn small" id="shop-link">Car Shop</button>\n      ').concat(EpisodePlay.map("racing", RACE_EPISODES), "\n      ").concat(RACE_THEMES.map((t, ti) => '\n        <section class="race-region scene-'.concat(t.scene, '"><h2>').concat(t.name, '</h2>\n        <div class="levels">').concat([1, 2, 3].map((n) => {
    const lv = ti * 3 + n, open = lv <= rd.unlocked, b = rd.best[lv] || 0;
    return '<button class="level '.concat(open ? "" : "locked", '" data-lv="').concat(lv, '" title="').concat(esc(EpisodeContent.game("racing", lv).topic), '" style="--c:').concat(t.c, ";--cd:").concat(t.cd, '">\n            ').concat(open ? lv : icon("lock", 26), '\n            <span class="lv-stars">').concat([1, 2, 3].map((s) => '<svg width="14" height="14" viewBox="0 0 24 24" class="'.concat(s <= b ? "on" : "", '"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.7l-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/></svg>')).join(""), "</span>\n          </button>");
  }).join(""), "</div></section>")).join(""), '\n      <div class="section-title" id="car-shop">Car Shop</div><p class="muted">Buy a car with coins, or finish a race with a quiz score of 80 or higher to win one.</p>\n      <div class="garage" id="garage"></div>\n    </div>');
  $("#bk", el).onclick = () => HK.back();
  $("#shop-link", el).onclick = () => $("#car-shop", el).scrollIntoView({ block: "start" });
  $$(".level", el).forEach((b) => b.onclick = () => {
    const lv = +b.dataset.lv;
    if (lv > raceData(Store.active()).unlocked) {
      Sfx.bad();
      toast("Finish the level " + (lv - 1) + " first");
      return;
    }
    if (HK.gameLeft(Store.active()) <= 0) return HK.go("timeUp");
    Sfx.tap();
    HK.go("racePlay", { level: lv });
  });
  const drawGarage = () => {
    const cc = Store.active();
    const r = raceData(cc);
    const g = $("#garage", el);
    g.innerHTML = RACE_CARS.map((car, i) => {
      const own = r.cars.includes(i);
      const [width, height, outline] = RACE_CAR_ART[i];
      return '<button class="car-card '.concat(r.car === i ? "on" : "", '" data-i="').concat(i, '">\n        <svg class="shop-car" viewBox="0 0 ').concat(width, " ").concat(height, '" aria-hidden="true">\n          <defs><clipPath id="race-shop-car-').concat(i, '"><path d="').concat(outline, '"/></clipPath></defs>\n          <image href="').concat(raceCarImage(i), '" width="').concat(width, '" height="').concat(height, '" clip-path="url(#race-shop-car-').concat(i, ')"/>\n        </svg>\n        <div class="c-name">').concat(car.name, '</div>\n        <div class="c-price">').concat(r.car === i ? "Selected" : own ? "Choose" : car.score ? car.score + "/100 reward" : icon("coin", 14) + " " + car.cost, "</div></button>");
    }).join("");
    $$(".car-card", g).forEach((b) => b.onclick = () => {
      const i = +b.dataset.i;
      const cc2 = Store.active();
      const r2 = raceData(cc2);
      const car = RACE_CARS[i];
      if (r2.cars.includes(i)) {
        r2.car = i;
        Store.saveChild(cc2);
        Sfx.tap();
        drawGarage();
        return;
      }
      const buy = (tokens = 0) => {
        const current = Store.child(cc2.id);
        if (!current) return;
        const garage = raceData(current);
        const charge = car.cost - tokens;
        if (garage.cars.includes(i) || (current.coins || 0) < charge) return drawGarage();
        current.coins = (current.coins || 0) - charge;
        garage.cars.push(i);
        garage.car = i;
        Store.saveChild(current);
        Sfx.win();
        confetti(el);
        $("#coins", el).textContent = current.coins;
        drawGarage();
      };
      if (car.score) return toast("Finish a race with a quiz score of " + car.score + " or higher to earn this car.");
      const missing = car.cost - (cc2.coins || 0);
      if (missing > 0) return tokenChallenge(el, missing, buy, {
        title: "Not enough coins",
        message: "Earn ".concat(missing, " play tokens with a quick question. A correct answer uses the tokens and your current coins to unlock ").concat(car.name, ".")
      });
      confirmBox(el, "Buy " + car.name + "?", car.cost + " coins", "Buy", () => buy(), "");
    });
  };
  drawGarage();
};
HK.screens.racePlay = (el, p) => {
  const child = Store.active();
  const rd = raceData(child);
  const level = p.level || 1;
  const theme = RACE_THEMES[Math.floor((level - 1) / 3)];
  const group = ageGroup(child);
  const car = RACE_CARS[rd.car] || RACE_CARS[0];
  const episode = GK.forAge(EpisodeContent.game("racing", level), "racing", level, Store.active());
  const gatePics = {};
  const gatePic = (label) => {
    if (!episode.early || !hasPic(label)) return null;
    if (gatePics[label]) return gatePics[label];
    const html = pic(label, 64), img = /<img[^>]*src="([^"]+)"/.exec(html), svg = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(html);
    const src = img ? img[1] : svg ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + svg[1] + "</svg>") : "";
    return gatePics[label] = src ? FX.img(src) : null;
  };
  const CFG = {
    explorer: { speed: 300 + level * 8, gap: 560, hearts: 99, double: 0 },
    adventurer: { speed: 380 + level * 16, gap: 400, hearts: 3, double: level >= 5 ? 0.25 : 0 },
    master: { speed: 460 + level * 22, gap: 320, hearts: 3, double: level >= 3 ? 0.4 : 0.15 }
  }[group];
  const cruisingSpeed = CFG.speed * 0.88;
  const answerSeconds = group === "explorer" ? 5 : 4;
  const LENGTH = 9e3 + level * 1400;
  el.classList.add("race-screen", "scene-" + theme.scene);
  el.innerHTML = '\n    <canvas id="cv"></canvas>\n    <div class="race-hud">\n      <button class="icon-btn" id="pause" style="width:42px;height:42px">'.concat(icon("pause", 22), '</button>\n      <div class="hud-progress"><i id="prog" style="width:0%"></i></div>\n      <span class="hud-pill" ').concat(CFG.hearts > 9 ? 'style="display:none"' : "", '><span style="color:var(--coral)">').concat(icon("heart", 18), '</span><span id="hearts">').concat(CFG.hearts, '</span></span>\n      <span class="hud-pill"><span style="color:var(--sun-d)">').concat(icon("coin", 18), '</span><span id="coins">0</span></span>\n    </div>\n    <div class="race-q hidden-q notr" id="q"></div>');
  const cv = $("#cv", el), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const layoutChanged = W !== el.clientWidth || H !== el.clientHeight;
    W = el.clientWidth;
    H = el.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!layoutChanged) return;
    S.x = laneX(S.lane);
    if (S.gate && !S.gate.done) {
      const box = $("#q", el);
      S.gate.visibleFrom = box.offsetTop + box.offsetHeight + 30;
      S.gate.y = Math.min(S.gate.y, S.gate.visibleFrom);
    }
  };
  const road = () => {
    const rw = Math.min(W * 0.72, 430);
    return { l: (W - rw) / 2, w: rw, lw: rw / 3 };
  };
  const laneX = (i) => {
    const r = road();
    return r.l + r.lw * (i + 0.5);
  };
  const S = {
    dist: 0,
    boost: 0,
    slow: 0,
    lane: 1,
    x: 0,
    hearts: CFG.hearts,
    coins: 0,
    inv: 0,
    objs: [],
    decos: [],
    nextRow: 600,
    nextGate: LENGTH / 6,
    noSpawnUntil: 0,
    gate: null,
    paused: false,
    over: false,
    time: 0,
    saveAcc: 0,
    warned: false,
    correct: 0,
    answered: 0,
    shake: 0
  };
  resize();
  window.addEventListener("resize", resize);
  const ps = FX.particles();
  let smokeT = 0;
  const playerY = () => H - Math.max(120, H * 0.18);
  const carW = () => Math.min(road().lw * 0.58, 64);
  const carH = () => carW() * 1.75;
  function msg(text, color = "#fff") {
    const m = document.createElement("div");
    m.className = "race-msg";
    m.textContent = text;
    m.style.color = color;
    el.appendChild(m);
    setTimeout(() => m.remove(), 900);
  }
  function spawnRow() {
    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    const blocks = Math.random() < CFG.double ? 2 : 1;
    for (let i = 0; i < blocks; i++) {
      const type = Math.random() < 0.7 ? "car" : "rock";
      const traffic = RACE_CARS[Math.floor(Math.random() * RACE_CARS.length)];
      S.objs.push({ type, lane: lanes[i], y: -120, color: traffic.color, dark: traffic.dark, vy: type === "car" ? 0.35 : 0 });
    }
    const free = lanes[blocks];
    const n2 = Math.random() < 0.5 ? 3 : 1;
    for (let k = 0; k < n2; k++) S.objs.push({ type: "coin", lane: free, y: -120 - k * 70 - (blocks ? 160 : 0) });
  }
  function spawnGate() {
    const item = episode.items[S.answered];
    const dots = level === 1 ? item.context : "";
    const q = {
      q: [dots, item.text].filter(Boolean).join(" "),
      say: item.say || item.text,
      opts: shuffle(item.choices.slice()).map((label) => ({ label, color: "#fff", ok: label === item.answer }))
    };
    S.gate = { y: -140, q, done: false, visibleFrom: 0 };
    const box = $("#q", el);
    box.textContent = q.q;
    box.classList.remove("hidden-q");
    S.gate.visibleFrom = box.offsetTop + box.offsetHeight + 30;
    speak(q.say);
  }
  const perf = FX.perf();
  const real = {
    ground: FX.img("img/real/race-ground-" + theme.real + ".webp"),
    road: FX.img("img/real/race-road-" + theme.real + ".webp"),
    tree: FX.img("img/real/race-tree-" + theme.tree + ".webp"),
    bush: FX.img("img/real/race-" + theme.bush + ".webp"),
    sea: theme.sea ? FX.img("img/real/race-sea.webp") : null
  };
  const flakes = theme.snow ? Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), s: 1 + Math.random() * 2.2, v: 0.5 + Math.random() })) : [];
  const groundTile = () => FX.bake("race-ground:" + theme.name, 256, 256, (g, w, h) => {
    const rnd = FX.seeded(theme.name.length * 31);
    g.fillStyle = theme.ground;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const x = rnd() * w, y = rnd() * h, r = 18 + rnd() * 40;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rnd() < 0.5 ? theme.ground3 : theme.earth);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = 0.45;
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      [[0, h], [0, -h], [w, 0], [-w, 0]].forEach(([dx, dy]) => g.fillRect(x - r + dx, y - r + dy, r * 2, r * 2));
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() < 0.5 ? theme.ground2 : theme.ground3;
      g.globalAlpha = 0.25 + rnd() * 0.35;
      g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
    }
    g.globalAlpha = 1;
    g.lineCap = "round";
    for (let i = 0; i < (theme.sea ? 30 : 110); i++) {
      const x = rnd() * w, y = rnd() * h, len = 4 + rnd() * 7;
      g.strokeStyle = rnd() < 0.6 ? theme.ground2 : theme.ground3;
      g.lineWidth = 1.4;
      for (let k = -1; k <= 1; k++) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + k * 3, y - len);
        g.stroke();
      }
    }
    if (theme.sea) for (let y = 6; y < h; y += 14) {
      g.strokeStyle = "rgba(160,120,60,.18)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.08 + y) * 2.5);
      g.stroke();
    }
    if (theme.snow) for (let i = 0; i < 6; i++) {
      const x = rnd() * w, y = rnd() * h, r2 = 14 + rnd() * 20, gr = g.createRadialGradient(x, y, 0, x, y, r2);
      gr.addColorStop(0, "rgba(255,255,255,.85)");
      gr.addColorStop(0.7, "rgba(255,255,255,.55)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(x - r2, y - r2, r2 * 2, r2 * 2);
    }
  });
  const roadTile = (r) => FX.bake("race-road", r.w, 512, (g, w, h) => {
    const rnd = FX.seeded(11);
    const base = g.createLinearGradient(0, 0, w, 0);
    base.addColorStop(0, "#30363f");
    base.addColorStop(0.1, "#464c55");
    base.addColorStop(0.5, "#4f5660");
    base.addColorStop(0.9, "#464c55");
    base.addColorStop(1, "#30363f");
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let l = 0; l < 3; l++) for (const k of [-0.22, 0.22]) {
      const cx = (l + 0.5) * w / 3 + k * w / 3, tw = w / 3 * 0.16;
      const tr = g.createLinearGradient(cx - tw, 0, cx + tw, 0);
      tr.addColorStop(0, "rgba(20,22,28,0)");
      tr.addColorStop(0.5, "rgba(20,22,28,.22)");
      tr.addColorStop(1, "rgba(20,22,28,0)");
      g.fillStyle = tr;
      g.fillRect(cx - tw, 0, tw * 2, h);
    }
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.16)";
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
    }
    for (let i = 0; i < 4; i++) {
      const x = rnd() * w, y = rnd() * h, rr2 = 18 + rnd() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rr2);
      gr.addColorStop(0, "rgba(22,25,30,.22)");
      gr.addColorStop(1, "rgba(22,25,30,0)");
      g.fillStyle = gr;
      g.fillRect(x - rr2, y - rr2, rr2 * 2, rr2 * 2);
    }
    g.strokeStyle = "rgba(20,22,26,.45)";
    g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      let x = rnd() * w, y = rnd() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (rnd() - 0.5) * 18;
        y += 6 + rnd() * 10;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,.85)";
    g.fillRect(7, 0, 3, h);
    g.fillRect(w - 10, 0, 3, h);
  });
  const treeSprite = () => FX.bake("race-tree:" + theme.deco, 120, 120, (g, w, h) => {
    const cx = 52, cy = 52;
    const drawShape = (dx, dy) => {
      if (theme.deco === "acacia") {
        g.beginPath();
        g.ellipse(cx + dx, cy + dy, 40, 28, 0, 0, 7);
        g.ellipse(cx - 20 + dx, cy + 8 + dy, 20, 15, 0, 0, 7);
        g.ellipse(cx + 20 + dx, cy - 8 + dy, 22, 16, 0, 0, 7);
      } else if (theme.deco === "palm") {
        for (let a = 0; a < 9; a++) {
          g.save();
          g.translate(cx + dx, cy + dy);
          g.rotate(a * 0.7 + 0.2);
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(20, -9, 42, 2);
          g.quadraticCurveTo(20, 7, 0, 0);
          g.restore();
        }
      } else {
        g.beginPath();
        for (let a = 0; a < 24; a++) {
          const r = a % 2 ? 30 : 36;
          g.lineTo(cx + dx + Math.cos(a * Math.PI / 12) * r, cy + dy + Math.sin(a * Math.PI / 12) * r);
        }
        g.closePath();
      }
    };
    g.save();
    g.fillStyle = "rgba(15,25,10,.32)";
    drawShape(12, 14);
    g.fill();
    g.restore();
    const leaf = theme.deco === "acacia" ? ["#A9D16C", "#5E9A38", "#355F20"] : theme.deco === "palm" ? ["#7FD28A", "#2E9E5B", "#1C6B3B"] : ["#7BB59A", "#2F6E4E", "#1D4733"];
    const gr = g.createRadialGradient(cx - 14, cy - 16, 3, cx, cy, 44);
    gr.addColorStop(0, leaf[0]);
    gr.addColorStop(0.55, leaf[1]);
    gr.addColorStop(1, leaf[2]);
    g.fillStyle = gr;
    drawShape(0, 0);
    g.fill();
    const rnd = FX.seeded(5);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.14)" : "rgba(0,30,0,.16)";
      g.beginPath();
      g.arc(cx + (rnd() - 0.5) * 60, cy + (rnd() - 0.5) * 44, 2 + rnd() * 4, 0, 7);
      g.fill();
    }
    if (theme.deco === "palm") {
      g.strokeStyle = "rgba(10,60,30,.5)";
      g.lineWidth = 1.2;
      for (let a = 0; a < 9; a++) {
        g.save();
        g.translate(cx, cy);
        g.rotate(a * 0.7 + 0.2);
        g.beginPath();
        g.moveTo(4, 0);
        g.quadraticCurveTo(20, -3, 40, 2);
        g.stroke();
        g.restore();
      }
      const tg = g.createRadialGradient(cx - 2, cy - 2, 0, cx, cy, 8);
      tg.addColorStop(0, "#C9A46B");
      tg.addColorStop(1, "#7A5530");
      g.fillStyle = tg;
      g.beginPath();
      g.arc(cx, cy, 7, 0, 7);
      g.fill();
    }
    if (theme.deco === "pine") for (const [r2, c] of [[22, "rgba(20,60,40,.35)"], [12, "rgba(120,180,150,.35)"]]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(cx - 3, cy - 3, r2, 0, 7);
      g.fill();
    }
    if (theme.snow) {
      const sg = g.createRadialGradient(cx - 12, cy - 12, 0, cx - 12, cy - 12, 18);
      sg.addColorStop(0, "rgba(255,255,255,.9)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = sg;
      g.fillRect(cx - 32, cy - 32, 40, 40);
    }
  });
  const bushSprite = () => FX.bake("race-bush:" + theme.name, 48, 40, (g, w, h) => {
    if (theme.deco === "acacia") {
      g.fillStyle = "rgba(30,20,10,.3)";
      g.beginPath();
      g.ellipse(27, 25, 16, 9, 0, 0, 7);
      g.fill();
      const mg = g.createRadialGradient(18, 14, 2, 22, 20, 17);
      mg.addColorStop(0, "#E0A46A");
      mg.addColorStop(1, "#8F5328");
      g.fillStyle = mg;
      g.beginPath();
      g.ellipse(22, 20, 14, 11, 0, 0, 7);
      g.fill();
      g.fillStyle = "rgba(255,230,190,.35)";
      g.beginPath();
      g.ellipse(18, 15, 5, 3, -0.5, 0, 7);
      g.fill();
      return;
    }
    g.fillStyle = "rgba(15,25,10,.28)";
    g.beginPath();
    g.ellipse(26, 24, 18, 11, 0, 0, 7);
    g.fill();
    const c = theme.sea ? ["#C9C1A9", "#8E8670"] : ["#8DBE5A", "#4F7F2E"];
    const gr = g.createRadialGradient(16, 12, 2, 22, 18, 20);
    gr.addColorStop(0, c[0]);
    gr.addColorStop(1, c[1]);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(22, 18, 16, 11, 0, 0, 7);
    g.ellipse(12, 21, 9, 7, 0, 0, 7);
    g.fill();
  });
  function spawnDeco() {
    const r = road();
    const side = theme.sea || Math.random() < 0.5 ? "L" : "R";
    const margin = side === "L" ? r.l : W - (r.l + r.w);
    if (margin < 20) return;
    const big = Math.random() < 0.55;
    const x = side === "L" ? Math.random() * margin * 0.7 + (big ? 2 : 6) : r.l + r.w + 8 + Math.random() * (margin - 16);
    S.decos.push({ x, y: -90, s: big ? 0.75 + Math.random() * 0.5 : 0.8 + Math.random() * 0.5, big, side });
  }
  function drawDeco(d) {
    const photo = d.big ? real.tree : real.bush;
    if (FX.ready(photo)) {
      const w2 = (d.big ? 112 : 44) * d.s, h2 = w2 * photo.naturalHeight / photo.naturalWidth;
      FX.softShadow(ctx, d.x + w2 * 0.14, d.y + h2 * 0.16, w2 * 0.8, h2 * 0.7, d.big ? 0.42 : 0.32);
      ctx.drawImage(photo, d.x - w2 / 2, d.y - h2 / 2, w2, h2);
      return;
    }
    const im = d.big ? treeSprite() : bushSprite();
    const w = im.width * d.s * (d.big ? 0.8 : 1), h = im.height * d.s * (d.big ? 0.8 : 1);
    ctx.drawImage(im, d.x - w * 0.43, d.y - h * 0.43, w, h);
  }
  function drawSea(r) {
    const sx2 = r.l + r.w + 16;
    if (sx2 >= W) return;
    const t = S.time, sea = ctx.createLinearGradient(sx2, 0, W, 0);
    sea.addColorStop(0, "#5FD0E8");
    sea.addColorStop(0.35, "#2BAFD6");
    sea.addColorStop(1, "#1487B8");
    ctx.fillStyle = sea;
    ctx.fillRect(sx2, 0, W - sx2, H);
    if (FX.ready(real.sea)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx2, 0, W - sx2, H);
      ctx.clip();
      const off2 = (S.dist * 0.6 + t * 10) % 256;
      for (let y = -256 + off2; y < H; y += 256) for (let x = sx2 - t * 5 % 256; x < W; x += 256) ctx.drawImage(real.sea, x, y, 256, 256);
      ctx.globalAlpha = 0.55;
      const deep = ctx.createLinearGradient(sx2, 0, W, 0);
      deep.addColorStop(0, "rgba(10,90,130,0)");
      deep.addColorStop(1, "rgba(10,80,130,.8)");
      ctx.fillStyle = deep;
      ctx.fillRect(sx2, 0, W - sx2, H);
      ctx.restore();
    }
    const tile = FX.bake("race-water", 128, 128, (g, w, h) => {
      const rnd = FX.seeded(3);
      g.strokeStyle = "rgba(255,255,255,.35)";
      g.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) {
        const x = rnd() * w, y = rnd() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 8, y - 4, x + 16, y);
        g.stroke();
      }
    });
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx2, 0, W - sx2, H);
    ctx.clip();
    const off = (S.dist * 0.6 + t * 12) % 128;
    for (let y = -128 + off; y < H; y += 128) for (let x = sx2 - t * 6 % 128; x < W; x += 128) ctx.drawImage(tile, x, y);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath();
    ctx.moveTo(sx2 - 4, -10);
    for (let y = -10; y <= H + 10; y += 12) ctx.lineTo(sx2 + 3 + Math.sin(y * 0.05 + t * 2 + S.dist * 0.01) * 4, y);
    ctx.lineTo(sx2 - 4, H + 10);
    ctx.closePath();
    ctx.fill();
    if (!perf.low) for (let i = 0; i < 10; i++) {
      const gx = sx2 + 10 + i * 53.7 % 1 * (W - sx2 - 14) + i * 37 % (W - sx2), gy = (i * 97 + S.dist * 0.6) % (H + 40) - 20;
      const tw = Math.max(0, Math.sin(t * 3 + i * 1.7));
      if (tw < 0.4) continue;
      ctx.fillStyle = "rgba(255,255,255,".concat(tw * 0.9, ")");
      ctx.fillRect(Math.min(W - 3, gx), gy, 3, 1.4);
      ctx.fillRect(Math.min(W - 3, gx) + 1, gy - 1, 1.4, 3.4);
    }
    ctx.restore();
  }
  function drawWorld() {
    const r = road();
    const gt = FX.ready(real.ground) ? real.ground : groundTile();
    const goff = S.dist % 256;
    for (let y = -256 + goff; y < H; y += 256) for (let x = 0; x < W; x += 256) ctx.drawImage(gt, x, y, 256, 256);
    if (theme.sea) drawSea(r);
    if (FX.ready(real.road)) {
      const tile = r.w * 0.75, roff = S.dist % tile;
      for (let y = -tile + roff; y < H; y += tile) for (let x = r.l; x < r.l + r.w; x += tile) {
        const part = Math.min(tile, r.l + r.w - x);
        ctx.drawImage(real.road, 0, 0, real.road.naturalWidth * part / tile, real.road.naturalHeight, x, y, part, tile);
      }
      ctx.drawImage(FX.bake("race-road-shade", 64, 8, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, "rgba(0,0,0,.38)");
        gr.addColorStop(0.08, "rgba(0,0,0,.1)");
        gr.addColorStop(0.5, "rgba(0,0,0,0)");
        gr.addColorStop(0.92, "rgba(0,0,0,.1)");
        gr.addColorStop(1, "rgba(0,0,0,.38)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }), r.l, 0, r.w, H);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.fillRect(r.l + 7, 0, 3, H);
      ctx.fillRect(r.l + r.w - 10, 0, 3, H);
    } else {
      const rt = roadTile(r), roff = S.dist % 512;
      for (let y = -512 + roff; y < H; y += 512) ctx.drawImage(rt, r.l, y, r.w, 512);
    }
    const st = S.dist % 40;
    for (let y = -40 + st; y < H; y += 40) {
      ctx.fillStyle = Math.floor((y - st) / 40) % 2 ? "#F4F4F2" : "#E8524A";
      ctx.fillRect(r.l - 9, y, 9, 40);
      ctx.fillRect(r.l + r.w, y, 9, 40);
    }
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fillRect(r.l - 9, 0, 2, H);
    ctx.fillRect(r.l + r.w, 0, 2, H);
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.fillRect(r.l - 2, 0, 2, H);
    ctx.fillRect(r.l + r.w + 7, 0, 2, H);
    const dash = S.dist % 70;
    for (let i = 1; i < 3; i++) for (let y = -70 + dash; y < H; y += 70) {
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.fillRect(r.l + r.lw * i - 2, y + 2, 6, 36);
      ctx.fillStyle = "rgba(255,255,255,.88)";
      ctx.fillRect(r.l + r.lw * i - 3, y, 6, 36);
    }
    S.decos.forEach(drawDeco);
    const fy = playerY() - (LENGTH - S.dist);
    if (fy > -60 && fy < H + 40) {
      const sq = r.w / 12;
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.fillRect(r.l, fy + 4, r.w, sq * 2);
      for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? "#0D2461" : "#fff";
        ctx.fillRect(r.l + i * sq, fy + j * sq, sq, sq);
      }
    }
  }
  function drawLight() {
    if (!perf.low) FX.cloudShadows(ctx, W, H, S.time, S.dist, { alpha: 0.34 });
    FX.sunlight(ctx, W, H, { warm: theme.snow ? 0.08 : 0.2 });
    if (!perf.low && !theme.sea) FX.sunRays(ctx, W, H, S.time, { alpha: 0.12 });
    if (flakes.length) {
      ctx.fillStyle = "rgba(255,255,255,.9)";
      for (const f of flakes) {
        const x = ((f.x * W + Math.sin(S.time * f.v + f.y * 9) * 14) % W + W) % W, y = (f.y * H + S.dist * 0.15 + S.time * 40 * f.v) % H;
        ctx.beginPath();
        ctx.arc(x, y, f.s, 0, 7);
        ctx.fill();
        if (perf.low) break;
      }
    }
  }
  function drawObjs() {
    const cw = carW(), ch = carH();
    S.objs.forEach((o) => {
      const x = laneX(o.lane);
      if (o.type === "car") {
        FX.softShadow(ctx, x + 6, o.y + 9, cw, ch, 0.42);
        drawCar(ctx, x, o.y, cw, ch, o.color, o.dark);
      } else if (o.type === "rock") {
        FX.shadow(ctx, x + 6, o.y + 8, cw * 0.62, cw * 0.4, 0.45);
        const rg = ctx.createRadialGradient(x - cw * 0.2, o.y - cw * 0.2, 2, x, o.y, cw * 0.6);
        rg.addColorStop(0, "#D6D0C4");
        rg.addColorStop(0.55, "#8E887C");
        rg.addColorStop(1, "#4E4A43");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(x, o.y, cw * 0.55, cw * 0.44, 0.3, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(40,36,30,.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 4, o.y - 10);
        ctx.lineTo(x + 4, o.y);
        ctx.lineTo(x, o.y + 8);
        ctx.stroke();
      } else if (o.type === "coin") {
        FX.coin(ctx, x, o.y, 14, S.time + o.y * 0.01);
      }
    });
    if (S.gate) {
      const r = road(), g = S.gate;
      g.q.opts.forEach((o, i) => {
        const x = r.l + r.lw * i + 6, w = r.lw - 12;
        const picture = gatePic(o.label);
        if (picture) {
          ctx.fillStyle = "rgba(13,36,97,.25)";
          rr(ctx, x, g.y - 62 + 6, w, 96, 16);
          ctx.fill();
          ctx.fillStyle = o.color;
          rr(ctx, x, g.y - 62, w, 96, 16);
          ctx.fill();
          ctx.strokeStyle = "#0D2461";
          ctx.lineWidth = 3;
          ctx.stroke();
          const size = Math.min(56, w - 16);
          if (FX.ready(picture)) ctx.drawImage(picture, x + (w - size) / 2, g.y - 58, size, size);
          ctx.fillStyle = "#0D2461";
          ctx.font = "800 15px Outfit, Roboto, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const cap = picCaption(o.label);
          let fs = 18;
          ctx.font = "800 ".concat(fs, "px Outfit, Roboto, sans-serif");
          while (fs > 10 && ctx.measureText(cap).width > w - 10) {
            fs--;
            ctx.font = "800 ".concat(fs, "px Outfit, Roboto, sans-serif");
          }
          ctx.fillText(cap, x + w / 2, g.y + 18);
          if (g.done && o.ok) {
            ctx.strokeStyle = "#0FB394";
            ctx.lineWidth = 6;
            rr(ctx, x - 3, g.y - 65, w + 6, 102, 18);
            ctx.stroke();
          }
          return;
        }
        ctx.fillStyle = "rgba(13,36,97,.25)";
        rr(ctx, x, g.y - 30 + 6, w, 60, 16);
        ctx.fill();
        ctx.fillStyle = o.color;
        rr(ctx, x, g.y - 30, w, 60, 16);
        ctx.fill();
        ctx.strokeStyle = "#0D2461";
        ctx.lineWidth = 3;
        ctx.stroke();
        if (o.label) {
          ctx.fillStyle = "#0D2461";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          let fs = 30;
          ctx.font = "900 ".concat(fs, "px Outfit, Roboto, sans-serif");
          while (fs > 12 && ctx.measureText(o.label).width > w - 12) {
            fs--;
            ctx.font = "900 ".concat(fs, "px Outfit, Roboto, sans-serif");
          }
          ctx.fillText(o.label, x + w / 2, g.y + 1);
        }
        if (g.done && o.ok) {
          ctx.strokeStyle = "#0FB394";
          ctx.lineWidth = 6;
          rr(ctx, x - 3, g.y - 33, w + 6, 66, 18);
          ctx.stroke();
        }
      });
    }
  }
  function drawPlayer() {
    const blink = S.inv > 0 && Math.floor(S.inv * 10) % 2 === 0;
    if (blink) return;
    const tilt = (laneX(S.lane) - S.x) * -4e-3;
    FX.softShadow(ctx, S.x + 7, playerY() + 10, carW(), carH(), 0.45);
    ctx.save();
    ctx.translate(S.x, playerY());
    ctx.rotate(tilt);
    if (S.boost > 0) {
      ctx.fillStyle = "rgba(255,194,14,.7)";
      ctx.beginPath();
      ctx.moveTo(-10, carH() / 2);
      ctx.lineTo(0, carH() / 2 + 24 + Math.random() * 14);
      ctx.lineTo(10, carH() / 2);
      ctx.fill();
    }
    drawCar(ctx, 0, 0, carW(), carH(), car.color, car.dark, true);
    ctx.restore();
  }
  function hit(o) {
    const dy = Math.abs(o.y - playerY());
    const dx = Math.abs(laneX(o.lane) - S.x);
    const lim = o.type === "coin" ? carH() / 2 + 14 : (carH() / 2 + (o.type === "car" ? carH() / 2 : carW() * 0.4)) * 0.82;
    return dy < lim && dx < road().lw * 0.55;
  }
  function update(dt) {
    S.time += dt;
    if (S.inv > 0) S.inv -= dt;
    if (S.boost > 0) S.boost -= dt;
    if (S.slow > 0) S.slow -= dt;
    let v = cruisingSpeed * (S.boost > 0 ? 1.45 : 1) * (S.slow > 0 ? 0.45 : 1);
    if (S.gate && !S.gate.done && S.gate.y >= S.gate.visibleFrom) {
      const visibleDistance = Math.max(1, playerY() - 10 - S.gate.visibleFrom);
      v = Math.min(v, visibleDistance / Math.max(answerSeconds, Math.min(9, S.gate.q.q.length / 27 + 2)));
    }
    let dy = v * dt;
    if (S.gate && !S.gate.done && S.gate.y < S.gate.visibleFrom) {
      dy = Math.min(dy, S.gate.visibleFrom - S.gate.y);
    }
    S.dist += dy;
    S.x += (laneX(S.lane) - S.x) * Math.min(1, dt * 14);
    if (S.dist >= S.nextGate && S.answered < episode.items.length && !S.gate) {
      spawnGate();
      S.noSpawnUntil = S.dist + 900;
      S.nextGate += LENGTH / 6;
    }
    if (S.dist >= S.nextRow && S.dist < LENGTH - 500) {
      if (S.dist > S.noSpawnUntil && (!S.gate || S.gate.done) && (S.dist < S.nextGate - 1100 || S.nextGate > LENGTH - 1400)) spawnRow();
      S.nextRow = S.dist + CFG.gap * (0.8 + Math.random() * 0.5);
    }
    if (Math.random() < dt * 3.2) spawnDeco();
    S.decos.forEach((d) => d.y += dy);
    S.decos = S.decos.filter((d) => d.y < H + 60);
    S.objs.forEach((o) => {
      o.y += dy - (o.vy ? v * o.vy * dt : 0);
    });
    for (const o of S.objs) {
      if (o.gone) continue;
      if (hit(o)) {
        if (o.type === "coin") {
          o.gone = true;
          S.coins++;
          Sfx.coin();
          ps.burst(laneX(o.lane), o.y, { n: 8, colors: ["#FFE27A", "#FFC20E", "#fff"], type: "spark", speed: 180, g: 0, life: 0.4 });
          ps.text(laneX(o.lane), o.y - 18, "+1");
        } else if (S.inv <= 0) {
          o.gone = true;
          Sfx.crash();
          vibrate(160);
          S.shake = 0.35;
          ps.burst(S.x, playerY() - carH() / 2, { n: 18, colors: ["#FFE27A", "#fff", "#FF8A3D"], type: "spark", speed: 320, g: 0, life: 0.5 });
          ps.burst(S.x, playerY() - carH() / 2, { n: 6, colors: ["rgba(90,90,90,.6)"], type: "smoke", speed: 60, g: -20, life: 0.9, size: 12 });
          if (CFG.hearts > 9) {
            S.slow = 1;
            msg("Oops! Keep going", "#FFE07A");
          } else {
            S.hearts--;
            S.inv = 1.6;
            S.slow = 0.6;
            $("#hearts", el).textContent = S.hearts;
            if (S.hearts <= 0) return finish(false);
          }
        }
      }
    }
    S.objs = S.objs.filter((o) => !o.gone && o.y < H + 120);
    if (S.gate) {
      S.gate.y += dy;
      if (!S.gate.done && S.gate.y >= playerY() - 10) {
        S.gate.done = true;
        S.answered++;
        const ok = S.gate.q.opts[S.lane].ok;
        if (ok) {
          S.correct++;
          S.coins += 5;
          S.boost = 1.6;
          Sfx.good();
          Sfx.whoosh();
          ps.burst(S.x, playerY() - carH(), { n: 30, speed: 320, life: 1, g: 200 });
          celebrateMascot(el);
          msg("Congratulations! +5", "#FFE07A");
          speak(["Congratulations!", "Well done!", "You did it!"][Math.floor(Math.random() * 3)]);
        } else {
          Sfx.bad();
          msg("Almost! Try again");
        }
        $("#q", el).classList.add("hidden-q");
      }
      if (S.gate.y > H + 80) S.gate = null;
    }
    smokeT -= dt;
    if (smokeT <= 0) {
      smokeT = S.boost > 0 ? 0.02 : 0.06;
      ps.burst(S.x + (Math.random() - 0.5) * 8, playerY() + carH() / 2, { n: 1, colors: [S.boost > 0 ? "rgba(255,200,80,.7)" : theme.dust], type: "smoke", speed: 40, g: 0, angle: Math.PI / 2, spread: 0.6, life: 0.55, size: S.boost > 0 ? 9 : 6, always: true });
    }
    ps.list.forEach((p2) => {
      p2.y += dy;
    });
    ps.update(dt);
    $("#coins", el).textContent = S.coins;
    $("#prog", el).style.width = Math.min(100, S.dist / LENGTH * 100) + "%";
    S.saveAcc += dt;
    if (S.saveAcc >= 3) {
      HK.addGameTime(child, S.saveAcc);
      S.saveAcc = 0;
      const left = HK.gameLeft(Store.active());
      if (left <= 60 && !S.warned) {
        S.warned = true;
        toast("1 minute of games left");
        speak("One minute left");
      }
      if (left <= 0) {
        S.over = true;
        HK.go("timeUp", {}, { replace: true });
        return;
      }
    }
    if (S.dist >= LENGTH && S.answered === episode.items.length) finish(true);
  }
  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (S.shake > 0) ctx.translate((Math.random() - 0.5) * 12 * S.shake / 0.35, 0);
    drawWorld();
    drawObjs();
    ps.draw(ctx);
    drawPlayer();
    drawLight();
    if (S.boost > 0) {
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.lineWidth = 2;
      for (let k = 0; k < 10; k++) {
        const x = (k * 97 + S.dist * 0.3) % W, y = (k * 151 + S.dist * 2.2) % H;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 60);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  let raf, disposed = false, last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1e3);
    last = t;
    perf.tick(dt);
    if (!S.paused && !S.over) {
      if (S.shake > 0) S.shake -= dt;
      update(dt);
    }
    if (disposed || S.over) return;
    render();
    raf = requestAnimationFrame(loop);
  }
  const move = (d) => {
    if (S.paused || S.over) return;
    const n2 = Math.max(0, Math.min(2, S.lane + d));
    if (n2 !== S.lane) {
      S.lane = n2;
      Sfx.tap();
    }
  };
  let sx = null;
  cv.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    sx = e.clientX;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("lostpointercapture", () => {
    sx = null;
  });
  cv.addEventListener("pointerup", (e) => {
    if (!e.isPrimary || sx == null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 30) {
      move(dx > 0 ? 1 : -1);
      return;
    }
    if (S.paused || S.over) return;
    const r = road(), x = e.clientX - cv.getBoundingClientRect().left;
    const lane = Math.max(0, Math.min(2, Math.floor((x - r.l) / r.lw)));
    if (lane !== S.lane) {
      S.lane = lane;
      Sfx.tap();
    }
  });
  const key = (e) => {
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  };
  window.addEventListener("keydown", key);
  function pause() {
    if (S.over || S.paused) return;
    sx = null;
    S.paused = true;
    const dialog = modal(el, {
      iconName: "pause",
      iconColor: "var(--blue)",
      title: "Paused",
      buttons: [
        { label: "Continue", icon: "play", onClick: () => {
          S.paused = false;
          last = performance.now();
        } },
        { label: "How to play", cls: "blue", icon: "help", onClick: () => GT.show(el, "racing", 0, () => {
          S.paused = false;
          last = performance.now();
        }) },
        { label: "Start over", cls: "sun", icon: "repeat", onClick: () => HK.go("racePlay", { level }, { replace: true }) },
        { label: "Exit", cls: "ghost", onClick: () => {
          S.over = true;
          HK.leave();
        } }
      ]
    });
    dialog.onGameBack = () => {
      dialog.remove();
      S.paused = false;
      last = performance.now();
    };
  }
  $("#pause", el).onclick = pause;
  HK.setBack(() => {
    if (S.over || S.paused) return false;
    pause();
    return true;
  });
  HK._pauseHook = pause;
  const onVisibilityChange = () => {
    if (document.hidden) pause();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  function finish(won) {
    if (S.over) return;
    S.over = true;
    HK.addGameTime(child, S.saveAcc);
    S.saveAcc = 0;
    $("#q", el).classList.add("hidden-q");
    const cc = Store.active();
    const r = raceData(cc);
    cc.coins = (cc.coins || 0) + S.coins;
    const { score, feedback } = racingResult(r, won, S.correct, S.answered);
    let stars = 0;
    if (won) {
      stars = CFG.hearts > 9 ? 3 : Math.max(1, S.hearts);
      const prev = r.best[level] || 0;
      if (stars > prev) {
        cc.stars = (cc.stars || 0) + (stars - prev);
        r.best[level] = stars;
      }
      if (level >= r.unlocked && level < RACE_EPISODES) r.unlocked = level + 1;
      Sfx.win();
      confetti(el);
    }
    speak(feedback);
    Store.saveChild(cc);
    const leftNow = HK.gameLeft(cc);
    modal(el, {
      iconName: won ? "trophy" : "repeat",
      iconColor: won ? "var(--sun)" : "var(--coral)",
      title: won ? level === RACE_EPISODES ? "Racing Champion!" : "You finished!" : "Well done!",
      html: "".concat(won ? '<div class="earned">'.concat(starsHTML(stars, 3, 44), "</div>") : "", "\n        <p>Coins +").concat(S.coins, " · Correct answers ").concat(S.correct, "/").concat(S.answered, "</p>").concat(S.answered ? "<b>Quiz score " + score + "/100</b>" : "", "<p>").concat(esc(feedback), "</p>"),
      buttons: [
        ...won && level < RACE_EPISODES && leftNow > 0 ? [{ label: "Next level", icon: "chevR", onClick: () => HK.go("racePlay", { level: level + 1 }, { replace: true }) }] : [],
        ...leftNow > 0 ? [{ label: "Play again", cls: won ? "sun" : "", icon: "repeat", onClick: () => HK.go("racePlay", { level }, { replace: true }) }] : [],
        { label: leftNow > 0 ? "All levels" : "Time is up", cls: "ghost", onClick: () => leftNow > 0 ? HK.leave() : HK.go("timeUp", {}, { replace: true }) }
      ]
    });
  }
  S.paused = true;
  let n = 3, startTimer;
  const countdown = () => {
    if (disposed) return;
    if (document.hidden) {
      startTimer = setTimeout(countdown, 250);
      return;
    }
    if (n === 0) {
      msg("Let's go!", "#FFE07A");
      speak("Let's go!");
      S.paused = false;
      last = performance.now();
      return;
    }
    msg(String(n));
    Sfx.tone(520, 0.12, "square", 0.1);
    n--;
    startTimer = setTimeout(countdown, 750);
  };
  if (GT.seen(child, "racing")) startTimer = setTimeout(countdown, 300);
  else startTimer = setTimeout(() => GT.show(el, "racing", 0, countdown), 200);
  raf = requestAnimationFrame(loop);
  return () => {
    disposed = true;
    clearTimeout(startTimer);
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", key);
    HK._pauseHook = null;
    if (S.saveAcc > 0) HK.addGameTime(child, S.saveAcc);
  };
};
