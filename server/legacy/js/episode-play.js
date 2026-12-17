var __defProp = Object.defineProperty;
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
const EpisodePlay = {
  map(id, count) {
    const items = Array.from({ length: count }, (_, index) => {
      const e = EpisodeContent.game(id, index + 1);
      return "<li><strong>".concat(esc(e.topic), "</strong><small>").concat(esc(e.stage), " · Difficulty ").concat(e.difficulty, "/6 · ").concat(e.items.length, " activities</small><span>").concat(esc(e.objective), "</span></li>");
    });
    return '<details class="card episode-map"><summary>Episode curriculum</summary><ol>'.concat(items.join(""), "</ol></details>");
  },
  question(item, pictures = false) {
    if (item.format === "writing") return { text: item.text, say: item.text, write: item.context, opts: [] };
    const line = item.context ? item.context + " " + item.text : item.text;
    const choices = shuffle(item.choices.slice());
    if (!pictures && choices.length <= 4 && choices.every((label) => label.length <= 14 && hasPic(label))) pictures = true;
    return {
      text: line,
      say: item.say || line,
      explanation: item.explanation,
      notr: true,
      cols: pictures ? Math.min(3, choices.length) : 1,
      opts: choices.map((label) => __spreadValues({ label, ok: label === item.answer }, pictures ? { html: pic(label, 68) + picCap(label) } : {}))
    };
  },
  draft(parent, finish) {
    const form = $("[data-episode-draft]", parent);
    form.onsubmit = (event) => {
      event.preventDefault();
      const input = $("textarea", form);
      if (input.value.trim().split(/\s+/).length < 4 || !new RegExp("\\p{L}", "u").test(input.value)) {
        $("[role=status]", form).textContent = "Write at least four words in your own sentence.";
        return;
      }
      finish();
    };
  },
  draftForm(text) {
    return '<form class="episode-draft" data-episode-draft><label>My draft<textarea maxlength="500" rows="3" required></textarea></label>\n      <p>'.concat(esc(text), '</p><p role="status" aria-live="polite"></p><button class="btn block" type="submit">Continue with my draft</button></form>');
  },
  ask(kit, item, activity, done, opts = {}) {
    const root = kit.el;
    const panel = document.createElement("section");
    const early = !!kit.episode.early;
    panel.className = "overlay episode-stop" + (early ? " early-stop" : "");
    panel.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="episode-stop-title">\n      '.concat(early ? '<h2 id="episode-stop-title" class="early-q notr">'.concat(esc(item.text), "</h2>") : '<p class="episode-kicker">'.concat(esc(opts.kicker || kit.episode.mode + " · " + activity + " of " + kit.episode.items.length), '</p>\n      <h2 id="episode-stop-title">').concat(esc(kit.episode.topic), '</h2>\n      <p class="notr">').concat(esc(item.context || ""), '</p><p class="notr"><strong>').concat(esc(item.text), "</strong></p>"), '\n      <button class="btn small ghost" data-episode-listen>').concat(icon("volume", 18), " Listen</button>\n      ").concat(item.format === "writing" ? this.draftForm("Check that the draft fits the prompt. It stays in this activity.") : '<div class="skill-choices notr '.concat(kit.episode.early && item.choices.every((label) => hasPic(label)) ? "pic-choices" : "", '">').concat(shuffle(item.choices.slice()).map((label, index) => '<button class="btn ghost" data-episode-choice="'.concat(index, '" data-label="').concat(esc(label), '" aria-label="').concat(esc(label), '">').concat(kit.episode.early && hasPic(label) ? pic(label, 72) + picCap(label) : esc(label), "</button>")).join(""), '</div><p data-episode-feedback aria-live="polite"></p>'), '\n      <button class="btn small ghost" data-episode-exit>').concat(esc(opts.leaveLabel || "Leave episode"), "</button></div>");
    root.appendChild(panel);
    kit.body.inert = true;
    const leave = () => {
      panel.remove();
      kit.body.inert = false;
      if (opts.onLeave) opts.onLeave();
      else HK.leave();
    };
    panel.onGameBack = leave;
    $("[data-episode-exit]", panel).onclick = leave;
    const spoken = item.say || [item.context, item.text].filter(Boolean).join(" ");
    $("[data-episode-listen]", panel).onclick = () => speak(spoken);
    if (kit.episode.early) setTimeout(() => {
      if (panel.isConnected) speak(spoken);
    }, 300);
    let answered = false, independent = true;
    const advance = () => {
      if (answered) return;
      answered = true;
      panel.remove();
      kit.body.inert = false;
      done(independent);
    };
    if (item.format === "writing") this.draft(panel, advance);
    else $$("[data-episode-choice]", panel).forEach((btn) => btn.onclick = () => {
      if ((btn.dataset.label || btn.textContent.trim()) === item.answer) {
        if (item.explanation) {
          speak("Correct. " + item.explanation);
          toast(item.explanation);
        }
        advance();
        return;
      }
      const wrongs = panel._wrongs = (panel._wrongs || 0) + 1;
      independent = false;
      btn.disabled = true;
      Sfx.bad();
      FX.shake(btn);
      if (wrongs === 2 && kit.episode.domain === "Mathematics" && typeof MathHelp !== "undefined") {
        const steps = MathHelp.explain(item.say || [item.context, item.text].filter(Boolean).join(" "), item.answer, early ? "early" : MathHelp.tier(kit.child), item.choices);
        if (steps) MathHelp.show($(".modal", panel), steps);
      }
      if (early) speak("Try again");
      else $("[data-episode-feedback]", panel).textContent = "Look at the clues and try another answer.";
    });
    $("[data-episode-listen]", panel).focus();
  },
  quiz(kit, render) {
    GK.quiz(kit, {
      total: kit.episode.items.length,
      render,
      fixedTotal: true,
      make: (i) => this.question(kit.episode.items[i], kit.gm.id === "rescue" && kit.episode.level <= 4 && i === 0)
    });
  }
};
