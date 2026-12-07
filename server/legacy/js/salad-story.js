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
const saladTitle = () => "Tembo’s Fruit Salad";
const saladRecipe = ["embe", "embe", "ndizi"];
const saladGuests = ["twiga", "kobe", "simba"];
function saladHomeCard(c) {
  const saved = c.saladStory;
  const action = (saved == null ? void 0 : saved.earned) ? "Explore all six episodes" : saved && saved.stage !== "intro" ? "Continue" : "Start story";
  return '<button class="salad-home" data-go="safariSeries">\n    '.concat(mascot("tembo", 80), "<span><small>Adventure series</small>\n    <strong>Safari with Nuru</strong><span>").concat(action, " →</span></span></button>");
}
function newSaladStory(child) {
  var _a;
  return { stage: "intro", mode: kidMode(child), picked: 0, mixed: [], guest: "", earned: ((_a = child.saladStory) == null ? void 0 : _a.earned) || false };
}
const SALAD_LINES = {
  "intro": "I’m making a fruit salad today. Will you help me pick two mangoes?",
  "letter": "Mango! Which letter starts the word mango?",
  "first": "Tap a mango to put it in the basket.",
  "second": "Add one more mango.",
  "banana": "Now pick one banana.",
  "change": "Two mangoes cost 400 shillings each and one banana costs 200. What is your change from 1,500 shillings?",
  "mix": "Drag a fruit to the bowl, or tap it to put it in.",
  "invite": "The salad is ready! Who would you like to invite to the table?",
  "done": "Your friend is here to share your salad. Thank you! You earned a salad sticker.",
  "added": "Into the bowl!",
  "letter-hint": "Listen: mmm, mango. Tap M.",
  "retry": "Try again.",
  "one": "One!",
  "two": "Two!",
  "change-hint": "The total is 1,000 shillings. Subtract 1,000 from 1,500.",
  "drop": "Drop the fruit in the bowl.",
  "recap": "You helped Tembo buy two mangoes and one banana at the market. Together you put them in the bowl, made a salad and invited a friend to eat."
};
const saladLine = (key) => SALAD_LINES[key];
function narrateSalad(...lines) {
  speak(lines.filter(Boolean).join(" "));
}
function stopSaladVoice() {
  var _a, _b, _c;
  Voice.stop();
  (_a = window.speechSynthesis) == null ? void 0 : _a.cancel();
  (_c = (_b = window.HugoNative) == null ? void 0 : _b.stopSpeaking) == null ? void 0 : _c.call(_b);
}
function saladFruitName(key) {
  return {
    embe: "Mango",
    ndizi: "Banana",
    chungwa: "Orange"
  }[key];
}
function saladVessel(kind, fruits, label) {
  return '<div class="salad-vessel '.concat(kind, '" aria-label="').concat(esc(label), '">\n    <div class="salad-contents" aria-hidden="true">').concat(fruits.map((key) => pic(key, 38)).join(""), '</div>\n    <div class="salad-rim"></div></div>');
}
function saladSticker() {
  return '<span class="salad-sticker" aria-hidden="true">'.concat(saladVessel("bowl", saladRecipe, ""), "</span>");
}
HK.screens.saladStory = (el, params = {}) => {
  const child = Store.active();
  if (!child) return HK.boot();
  let state = params.replay || !child.saladStory ? newSaladStory(child) : __spreadValues({}, child.saladStory);
  delete params.replay;
  const save = () => {
    const current = Store.child(child.id);
    if (current) Store.saveChild(__spreadProps(__spreadValues({}, current), { saladStory: state }));
  };
  save();
  const older = ["explorer", "advanced"].includes(state.mode);
  const guestName = (key) => ({ twiga: "Giraffe", kobe: "Tortoise", simba: "Lion" })[key];
  let instruction = "", drag = null;
  const action = (value, label, art = "") => '<button class="salad-choice" data-action="'.concat(value, '">').concat(art, "<span>").concat(label, "</span></button>");
  const advance = (stage) => {
    state.stage = stage;
    save();
    draw();
  };
  const feedback = (...lines) => {
    $(".salad-hint", el).textContent = lines.join(" ");
    narrateSalad(...lines);
  };
  function draw(prefix = "") {
    let controls = "", props = "", receipt = "", scene = "soko", heading = saladTitle();
    let guide = "tembo";
    switch (state.stage) {
      case "intro":
        instruction = saladLine("intro");
        controls = action("start", "Go to the market", icon("chevR", 28));
        break;
      case "letter":
        heading = "First letter";
        guide = "nuru";
        instruction = saladLine("letter");
        props = pic("embe", 72);
        controls = ["B", "M", "T"].map((l) => action("letter-" + l, l)).join("");
        break;
      case "market": {
        guide = "nuru";
        heading = "Little Market";
        instruction = [
          saladLine("first"),
          saladLine("second"),
          saladLine("banana")
        ][state.picked] || "";
        props = saladVessel("basket", saladRecipe.slice(0, state.picked), "Basket");
        if (older) receipt = '<div class="salad-receipt">'.concat("Budget", " <b>TSh 1,500</b></div>");
        controls = ["chungwa", "ndizi", "embe"].map((k) => action("buy-" + k, saladFruitName(k) + (older ? " · " + { embe: 400, ndizi: 200, chungwa: 300 }[k] : ""), pic(k, 58))).join("");
        break;
      }
      case "pay":
        heading = "Market change";
        guide = "nuru";
        instruction = saladLine("change");
        props = saladVessel("basket", saladRecipe, "Basket");
        receipt = '<div class="salad-receipt">2 × 400 + 1 × 200</div>';
        controls = [300, 500, 700].map((n) => action("pay-" + n, "TSh " + n)).join("");
        break;
      case "kitchen":
        heading = "In Tembo’s kitchen";
        scene = "kitchen";
        instruction = saladLine("mix");
        props = saladVessel("bowl", state.mixed.map((i) => saladRecipe[i]), "Bowl");
        controls = saladRecipe.map((k, i) => state.mixed.includes(i) ? "" : action("mix-" + i, saladFruitName(k), pic(k, 60))).join("");
        break;
      case "invite":
        heading = "Come to the table";
        scene = "kitchen";
        instruction = saladLine("invite");
        props = saladVessel("bowl", saladRecipe, "Salad");
        controls = saladGuests.map((k) => action("invite-" + k, guestName(k), mascot(k, 62))).join("");
        break;
      case "done":
        scene = "kitchen";
        guide = state.guest;
        heading = "The salad is ready!";
        instruction = saladLine("done");
        props = saladSticker();
        controls = action("next-episode", "Next episode", icon("chevR", 22)) + action("passport", "Open my passport", icon("book", 26));
        break;
      default:
        state = newSaladStory(child);
        return advance("intro");
    }
    el.innerHTML = '<div class="topbar"><button class="icon-btn" data-action="back" aria-label="'.concat("Back", '">').concat(icon("back"), "</button>\n      <h1>").concat("Safari with Nuru", '</h1><button class="icon-btn" data-action="listen" aria-label="').concat("Listen again", '">').concat(icon("volume"), '</button></div>\n      <div class="scroll salad-page notr"><div class="salad-stage scene-').concat(scene, '">').concat(receipt, '\n      <div class="salad-hero-pair">').concat(kidAvatar(child, 66)).concat(mascot(guide, 105), '</div>\n      <div class="salad-props">').concat(props, '</div></div>\n      <div class="salad-dialog"><h2>').concat(heading, "</h2><p>").concat(esc(instruction), '</p></div>\n      <div class="salad-options">').concat(controls, '</div>\n      <p class="salad-hint" aria-live="polite">').concat(esc(prefix), "</p></div>");
    narrateSalad(prefix, instruction);
  }
  function mix(i) {
    if (state.stage !== "kitchen" || !Number.isInteger(i) || i < 0 || i >= saladRecipe.length || state.mixed.includes(i)) return;
    state.mixed = [...state.mixed, i];
    if (state.mixed.length === saladRecipe.length) return advance("invite");
    save();
    draw(saladLine("added"));
  }
  el.onclick = (e) => {
    var _a;
    const button = e.target.closest("[data-action]");
    if (!button || !el.contains(button)) return;
    const [cmd, value] = button.dataset.action.split("-");
    if (cmd === "back") return HK.back();
    if (cmd === "listen") return narrateSalad(instruction);
    if (cmd === "start") return advance(state.mode === "beginner" ? "letter" : "market");
    if (cmd === "letter") return value === "M" ? advance("market") : feedback(saladLine("letter-hint"));
    if (cmd === "buy") {
      if (value !== saladRecipe[state.picked]) return feedback(saladLine("retry"), instruction);
      const count = ++state.picked;
      if (count === saladRecipe.length) return advance(older ? "pay" : "kitchen");
      save();
      return draw(count === 1 ? saladLine("one") : saladLine("two"));
    }
    if (cmd === "pay") return value === "500" ? advance("kitchen") : feedback(saladLine("change-hint"));
    if (cmd === "mix") return mix(Number(value));
    if (cmd === "invite" && saladGuests.includes(value)) {
      const first = !state.earned;
      state.guest = value;
      state.earned = true;
      advance("done");
      confetti(el);
      if (first) {
        const cur = Store.child(child.id);
        if (cur) {
          cur.stars = (cur.stars || 0) + 3;
          cur.coins = (cur.coins || 0) + 10;
          Store.saveChild(cur);
        }
        if (typeof markMission === "function") markMission("lesson");
        toast("3 stars and 10 coins!");
      }
      return;
    }
    if (cmd === "next") return safariGo(1, true);
    if (cmd === "passport") {
      if (((_a = HK.stack[HK.stack.length - 2]) == null ? void 0 : _a.name) === "safariPassport") return HK.back();
      HK.go("safariPassport", {}, { replace: true });
    }
  };
  function releaseDrag() {
    if (!drag) return;
    drag.button.style.transform = "";
    drag.button.classList.remove("moving");
    drag = null;
  }
  el.onpointerdown = (e) => {
    const button = e.target.closest('[data-action^="mix-"]');
    if (!button || !e.isPrimary) return;
    drag = { button, x: e.clientX, y: e.clientY, id: e.pointerId };
    button.setPointerCapture(e.pointerId);
  };
  el.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) < 8 && !drag.moved) return;
    drag.moved = true;
    drag.button.classList.add("moving");
    drag.button.style.transform = "translate(".concat(dx, "px,").concat(dy, "px)");
  };
  el.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { button, moved } = drag;
    releaseDrag();
    if (!moved) return;
    button.addEventListener("click", (event) => event.stopPropagation(), { once: true });
    const box = $(".bowl", el).getBoundingClientRect();
    if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) mix(Number(button.dataset.action.slice(4)));
    else draw(saladLine("drop"));
  };
  el.onpointercancel = releaseDrag;
  let visibleSince = document.hidden ? null : Date.now();
  const recordTime = () => {
    if (visibleSince !== null) HK.addLearnTime(child, Math.round((Date.now() - visibleSince) / 1e3));
    visibleSince = null;
  };
  const visibility = () => {
    if (document.hidden) {
      recordTime();
      stopSaladVoice();
    } else visibleSince = Date.now();
  };
  document.addEventListener("visibilitychange", visibility);
  draw();
  return () => {
    document.removeEventListener("visibilitychange", visibility);
    releaseDrag();
    stopSaladVoice();
    recordTime();
  };
};
HK.screens.safariPassport = (el) => {
  var _a;
  const child = Store.active();
  if (!child) return HK.boot();
  const earned = !!((_a = child.saladStory) == null ? void 0 : _a.earned);
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="pb" aria-label="'.concat("Back", '">').concat(icon("back"), "</button>\n    <h1>").concat("My Safari Passport", '</h1></div>\n    <div class="scroll salad-page notr"><div class="salad-pass">\n    ').concat(kidAvatar(child, 72), "<h2>").concat(esc(child.name), "</h2>\n    ").concat(earned ? '<button class="salad-seal" id="sticker">'.concat(saladSticker(), "<strong>").concat(saladTitle(), "</strong>").concat(icon("volume", 20), "</button>") : "<p>".concat("Help Tembo make a fruit salad to earn your first sticker.", "</p>"), "\n    ").concat(SAFARI_STORIES.slice(1).map((story, i) => {
    var _a2, _b;
    return ((_b = (_a2 = child.safariField) == null ? void 0 : _a2[i + 1]) == null ? void 0 : _b.done) ? '<button class="salad-seal" data-replay="'.concat(i + 1, '">').concat(mascot(story.guide, 65), "<strong>").concat(story.title, "</strong><small>Replay episode</small></button>") : "";
  }).join(""), "\n    ").concat(SAFARI_LEGACY_TITLES.some((_, i) => {
    var _a2, _b;
    return (_b = (_a2 = child.safariSeries) == null ? void 0 : _a2[i + 1]) == null ? void 0 : _b.done;
  }) ? "<details><summary>Earlier passport stamps</summary>".concat(SAFARI_LEGACY_TITLES.filter((_, i) => {
    var _a2, _b;
    return (_b = (_a2 = child.safariSeries) == null ? void 0 : _a2[i + 1]) == null ? void 0 : _b.done;
  }).map((title) => "<p>".concat(esc(title), "</p>")).join(""), "</details>") : "", '\n    <button class="btn ghost" id="all-stories">All episodes</button>\n    <button class="btn" id="play-story">').concat(icon("play", 22)).concat(earned ? "Play the story again" : saladTitle(), "</button></div></div>");
  $("#pb", el).onclick = () => HK.back();
  $("#all-stories", el).onclick = () => HK.go("safariSeries");
  $$("[data-replay]", el).forEach((button) => button.onclick = () => safariGo(Number(button.dataset.replay)));
  $("#play-story", el).onclick = () => {
    var _a2;
    return HK.go("saladStory", { replay: earned && ((_a2 = child.saladStory) == null ? void 0 : _a2.stage) === "done" });
  };
  if (earned) $("#sticker", el).onclick = () => narrateSalad(saladLine("recap"));
  return stopSaladVoice;
};
