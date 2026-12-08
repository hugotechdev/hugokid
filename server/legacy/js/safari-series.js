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
const SAFARI_ART = {
  Zebra: ["mascot", "pundamilia"],
  Elephant: ["mascot", "tembo"],
  Giraffe: ["mascot", "twiga"],
  Circle: ["shape", 0],
  Triangle: ["shape", 2],
  Square: ["shape", 1],
  Red: ["pic", "red"],
  Blue: ["pic", "blue"],
  Green: ["pic", "green"]
};
function safariArt(answer) {
  const art = SAFARI_ART[answer];
  if (!art) return "";
  if (art[0] === "shape") return shapeSvg(SHAPES[art[1]], "#1e946c", 45);
  return art[0] === "mascot" ? mascot(art[1], 48) : pic(art[1], 45);
}
const SAFARI_LEGACY_TITLES = ["Follow the Footprints", "Kobe’s Shape Bridge", "Twiga’s Letter Trail", "The Coast Clean-Up", "Flags on Kilimanjaro"];
const safariSettings = [
  ["Tembo’s Fruit Salad", "kitchen", "tembo"],
  ["Follow the Stripes", "serengeti", "simba"],
  ["Find the Freshwater Home", "lugha", "kobe"],
  ["Track What Predators Eat", "serengeti", "twiga"],
  ["Classify the Six-Legged Visitor", "herufi", "twiga"],
  ["Trace a Food Chain", "namba", "nuru"],
  ["Protect the Nesting Shore", "lugha", "tembo"]
];
const SAFARI_STORIES = safariSettings.map(([title, scene, guide], index) => {
  const lesson = EpisodeContent.story(index + 1);
  return { title, scene, guide, lesson, rounds: lesson.items.map((item) => [[item.context, item.text].filter(Boolean).join(" "), item.choices, 0, item.explanation]) };
});
function safariUnlocked(child, index) {
  var _a, _b, _c;
  return index === 0 || (index === 1 ? !!((_a = child.saladStory) == null ? void 0 : _a.earned) : !!((_c = (_b = child.safariField) == null ? void 0 : _b[index - 1]) == null ? void 0 : _c.done));
}
function safariGo(index, replace = false) {
  var _a, _b;
  HK.go(index === 0 ? "saladStory" : "safariEpisode", { index, replay: index === 0 && ((_b = (_a = Store.active()) == null ? void 0 : _a.saladStory) == null ? void 0 : _b.stage) === "done" }, { replace });
}
HK.screens.safariSeries = (el) => {
  const child = Store.active();
  if (!child) return HK.boot();
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="series-back" aria-label="Back">'.concat(icon("back"), '</button><h1>Safari with Nuru</h1></div>\n    <div class="scroll"><div class="salad-pass safari-list">').concat(SAFARI_STORIES.map(({ title, scene, guide, lesson }, index) => {
    var _a, _b, _c;
    const unlocked = safariUnlocked(child, index);
    const done = index === 0 ? (_a = child.saladStory) == null ? void 0 : _a.earned : (_c = (_b = child.safariField) == null ? void 0 : _b[index]) == null ? void 0 : _c.done;
    return '<button class="safari-episode-card scene-'.concat(scene, '" data-story="').concat(index, '" ').concat(unlocked ? "" : "disabled", ">\n        ").concat(mascot(guide, 65), "<span><strong>").concat(title, "</strong><small>Episode ").concat(index + 1, " · ").concat(esc(lesson.stage), " · ").concat(done ? "Completed" : unlocked ? "Play episode" : "Finish the previous episode", "</small></span>\n        ").concat(icon(unlocked ? "chevR" : "lock", 20), "</button>");
  }).join(""), "</div></div>");
  $("#series-back", el).onclick = () => HK.back();
  $$("[data-story]", el).forEach((button) => button.onclick = () => safariGo(Number(button.dataset.story)));
};
HK.screens.safariEpisode = (el, { index }) => {
  var _a;
  const child = Store.active();
  if (!child) return HK.boot();
  const episode = SAFARI_STORIES[index];
  if (!(episode == null ? void 0 : episode.rounds.length) || !safariUnlocked(child, index)) return HK.go("safariSeries", {}, { replace: true });
  const rounds = episode.rounds.map(([line, choices, , explanation]) => {
    const options = shuffle(choices.slice());
    return [line, options, options.indexOf(choices[0]), explanation];
  });
  const saved = (_a = child.safariField) == null ? void 0 : _a[index];
  let step = (saved == null ? void 0 : saved.done) ? 0 : (saved == null ? void 0 : saved.step) || 0;
  let finished = false;
  const started = Date.now();
  const draw = () => {
    const round = rounds[step];
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="story-back" aria-label="Back">'.concat(icon("back"), '</button><h1>Safari with Nuru</h1><button class="icon-btn" id="story-listen" aria-label="Listen again">').concat(icon("volume"), '</button></div>\n      <div class="scroll salad-page"><div class="salad-stage scene-').concat(episode.scene, '"><div class="salad-hero-pair">').concat(kidAvatar(child, 66)).concat(mascot(episode.guide, 105), '</div></div>\n      <div class="salad-dialog"><h2>').concat(episode.title, "</h2><p>").concat(round ? esc(round[0]) : "Well done! You earned a passport stamp.", "</p></div>\n      ").concat(round ? '<p class="salad-hint">Challenge '.concat(step + 1, " of ").concat(rounds.length, '</p><div class="salad-options">').concat(round[1].map((answer, i) => '<button class="salad-choice" data-answer="'.concat(i, '">').concat(safariArt(answer)).concat(esc(answer), "</button>")).join(""), '</div><p id="story-feedback" class="salad-hint" aria-live="polite"></p>') : '<div class="salad-options">'.concat(index + 1 < SAFARI_STORIES.length ? '<button class="btn" id="story-next">Next episode</button>' : "", '<button class="btn ghost" id="story-passport">Passport</button></div>'), "\n      </div>");
    const line = round ? round[0] : "Well done! You earned a passport stamp.";
    $("#story-back", el).onclick = () => HK.back();
    $("#story-listen", el).onclick = () => speak(line);
    speak(line);
    if (!round) {
      confetti(el);
      const next = $("#story-next", el);
      if (next) next.onclick = () => safariGo(index + 1, true);
      $("#story-passport", el).onclick = () => HK.go("safariPassport", {}, { replace: true });
      return;
    }
    $$("[data-answer]", el).forEach((button) => button.onclick = () => {
      var _a2;
      if (!el.contains(button) || finished) return;
      if (Number(button.dataset.answer) !== round[2]) {
        $("#story-feedback", el).textContent = "Look at the choices and try again.";
        speak("Look at the choices and try again.");
        return;
      }
      step++;
      finished = step === rounds.length;
      const current = Store.child(child.id);
      if (!current) return HK.back();
      const old = (_a2 = current.safariField) == null ? void 0 : _a2[index];
      current.safariField = __spreadProps(__spreadValues({}, current.safariField), { [index]: { step, done: finished || !!(old == null ? void 0 : old.done) } });
      if (finished && !(old == null ? void 0 : old.done)) {
        current.stars = (current.stars || 0) + 3;
        current.coins = (current.coins || 0) + 10;
      }
      Store.saveChild(current);
      if (finished && !(old == null ? void 0 : old.done)) markMission("lesson");
      Sfx.good();
      draw();
      if (round[3]) toast(round[3]);
    });
  };
  draw();
  return () => {
    stopSaladVoice();
    HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
  };
};
