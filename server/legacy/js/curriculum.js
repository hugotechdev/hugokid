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
const Curriculum = (() => {
  const { skills, pools, domains } = CurriculumContent;
  const games = {
    racing: "math",
    runner: "knowledge",
    penalty: "math",
    pilot: "science",
    village: "knowledge",
    kitchen: "science",
    bubbles: "math",
    jungle: "reading",
    rescue: "science",
    farm: "science",
    bridge: "math",
    ocean: "science",
    balloons: "math",
    letters: "english",
    memory: "reading",
    robot: "writing",
    market: "math",
    shapes: "math",
    speak: "english",
    faith: "knowledge"
  };
  const syncs = /* @__PURE__ */ new Map();
  const latestSync = /* @__PURE__ */ new Map();
  const state = (child) => (child == null ? void 0 : child.curriculum) || { skills: {}, episodes: {} };
  const record = (child, id) => {
    var _a;
    return (_a = state(child).skills) == null ? void 0 : _a[id];
  };
  const mastered = (child, id) => CurriculumState.mastered(record(child, id));
  const available = (child, skill) => !skill.needs || mastered(child, skill.needs);
  const firstMissing = (child, skill) => {
    while (skill.needs && !mastered(child, skill.needs)) skill = skills[skill.needs];
    return skill;
  };
  const status = (child, skill) => {
    var _a;
    return mastered(child, skill.id) ? "Mastered" : !available(child, skill) ? "Locked" : ((_a = record(child, skill.id)) == null ? void 0 : _a.practised) ? "Practising" : "Ready to learn";
  };
  function save(child, update) {
    const current = Store.child(child.id);
    if (!current) return;
    current.curriculum = CurriculumState.merge(current.curriculum, update);
    Store.saveChild(current);
  }
  function sync(child, background = false) {
    if (!(child == null ? void 0 : child.serverId) || !Net.online() || !["parent", "child"].includes(Net.role()) || Net.accessScreen()) return Promise.resolve();
    const token = Net.token();
    const key = token + ":" + child.serverId;
    if (background && (syncs.has(key) || Date.now() - (latestSync.get(key) || 0) < 6e4)) return Promise.resolve();
    const previous = syncs.get(key) || Promise.resolve();
    const current = previous.catch(() => {
    }).then(async () => {
      if (Net.token() !== token || Net.accessScreen() || !Store.child(child.id)) return;
      const value = state(Store.child(child.id));
      const remote = await Net.put("/api/children/" + child.serverId + "/curriculum", { progress: { skills: Object.fromEntries(Object.entries(value.skills || {}).map(([id, record2]) => [id, { seen: record2.seen }])) } });
      if (Net.token() === token && !Net.accessScreen()) {
        latestSync.set(key, Date.now());
        save(child, remote);
      }
    });
    syncs.set(key, current);
    return current.finally(() => {
      if (syncs.get(key) === current) syncs.delete(key);
    });
  }
  function syncActive() {
    sync(Store.active()).catch(() => {
    });
  }
  function skillFor(game, level) {
    const [, , entries] = domains.find((row) => row[0] === games[game]);
    const span = game === "racing" ? 5 : 6;
    const stage = Math.min(entries.length - 1, Math.floor((level - 1) / span));
    return skills[games[game] + "." + entries[stage][0]];
  }
  function episode(game, level) {
    const skill = skillFor(game, level);
    const span = game === "racing" ? 5 : 6;
    const step = (level - 1) % span;
    return { skill, step, count: [3, 4, 4, 5, 5, 6][step], title: skill.title + " · " + ["Discover", "Recognise", "Choose", "Apply", "Check", "Challenge"][step] };
  }
  function nextRoute(name, params) {
    var _a;
    const id = name === "racePlay" ? "racing" : name.startsWith("g_") ? name.slice(2) : "";
    if (!Object.prototype.hasOwnProperty.call(games, id)) return null;
    const child = Store.active();
    if (!child || Net.accessScreen() || HK.startingAccess) return null;
    const progress = id === "racing" ? raceData(child).unlocked : GK.prog(child, id).level;
    const max = id === "racing" ? RACE_EPISODES : GAME_EPISODES;
    const level = Math.max(1, Math.min(max, progress, Number.isInteger(params.level) ? params.level : progress));
    const skill = skillFor(id, level);
    if (!available(child, skill)) return { name: "skillPractice", params: { id: firstMissing(child, skill).id, game: id, level } };
    if ((_a = state(child).episodes) == null ? void 0 : _a[id + ":" + level]) return { name, params: __spreadProps(__spreadValues({}, params), { level }) };
    return { name: "skillPractice", params: { id: skill.id, game: id, level } };
  }
  function earlyYears(child) {
    if (!child) return false;
    const grade = GRADES.indexOf(child.grade);
    if (grade >= 0 && grade <= 3) return true;
    if (grade >= 4) return kidMode(child) === "toddler";
    return ["toddler", "beginner"].includes(kidMode(child));
  }
  function youngest(child) {
    const grade = GRADES.indexOf(child == null ? void 0 : child.grade);
    if (grade >= 0) return grade <= 2;
    const years = (child == null ? void 0 : child.birth) ? ageYears(child.birth) : Number(child == null ? void 0 : child.age);
    return Number.isFinite(years) ? years <= 4 : kidMode(child) === "toddler";
  }
  function spread(list2) {
    const rest = list2.slice(), out = [];
    while (rest.length) {
      const prev = out[out.length - 1];
      const i = rest.findIndex((q) => !prev || (!q.frame || q.frame !== prev.frame) && q.answer !== prev.answer);
      out.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
    }
    return out;
  }
  function pickEarly(child, domain, count) {
    child = Store.child(child.id) || child;
    const small = youngest(child);
    const lists = Object.keys(pools).filter((id) => id.startsWith(domain + ".")).map((id) => {
      var _a;
      const seen = ((_a = record(child, id)) == null ? void 0 : _a.seen) || {};
      const early = pools[id].filter((q) => q.early);
      const fresh2 = shuffle(early.filter((q) => !seen[q.id]));
      const ordered = small ? [...fresh2.filter((q) => !q.hard), ...fresh2.filter((q) => q.hard)] : fresh2;
      return [...ordered, ...early.filter((q) => seen[q.id]).sort((a, b) => seen[a.id] - seen[b.id])];
    }).filter((list2) => list2.length);
    if (!lists.length) return [];
    const out = [], used = /* @__PURE__ */ new Set();
    const fill = (ok) => {
      for (let start = Math.floor(Math.random() * lists.length), guard = 0; out.length < count && guard < lists.length * (count + 2); guard++) {
        const list2 = lists[(start + guard) % lists.length], prev = out[out.length - 1];
        const free = list2.filter((x) => !used.has(x.id) && ok(x));
        const q = free.find((x) => !prev || x.frame !== prev.frame && x.answer !== prev.answer) || (guard >= lists.length * count ? free[0] : null);
        if (q) {
          out.push(q);
          used.add(q.id);
        }
      }
    };
    const seenAt = {};
    Object.keys(pools).filter((id) => id.startsWith(domain + ".")).forEach((id) => {
      var _a;
      return Object.assign(seenAt, ((_a = record(child, id)) == null ? void 0 : _a.seen) || {});
    });
    const fresh = (x) => !seenAt[x.id];
    if (small) fill((x) => fresh(x) && !x.hard);
    fill(fresh);
    if (small) fill((x) => !x.hard);
    fill(() => true);
    if (out.length) {
      const now = Date.now(), update = {};
      out.forEach((q, i) => {
        const id = q.id.split(":")[0];
        (update[id] = update[id] || { seen: {} }).seen[q.id] = now + i;
      });
      save(child, { skills: update });
    }
    return out;
  }
  function choose(child, skill, count, step = 0) {
    const saved = record(child, skill.id);
    const recent = new Set(Object.keys((saved == null ? void 0 : saved.seen) || {}));
    const level = Math.max(0, MODE_ORDER.indexOf(kidMode(child)));
    const target = Math.min(3, Math.floor((level + step + ((saved == null ? void 0 : saved.practised) ? 1 : 0)) / 3));
    const pool = pools[skill.id];
    let selected;
    if (earlyYears(child) && pool.some((q) => q.early)) {
      const small = youngest(child);
      const early = pool.filter((q) => q.early).sort((a, b) => small ? (a.hard ? 1 : 0) - (b.hard ? 1 : 0) : 0);
      const freshAll = early.filter((q) => !recent.has(q.id));
      const fresh = [...shuffle(freshAll.filter((q) => !small || !q.hard)), ...shuffle(freshAll.filter((q) => small && q.hard))];
      const reuse = early.filter((q) => recent.has(q.id)).sort((a, b) => (saved.seen[a.id] || 0) - (saved.seen[b.id] || 0));
      selected = spread([...fresh, ...reuse].slice(0, count));
    } else {
      const order = shuffle(pool.filter((q) => !recent.has(q.id) && !q.early));
      order.sort((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target));
      selected = order.slice(0, count);
    }
    if (selected.length) {
      const now = Math.max(Date.now(), ...Object.values((saved == null ? void 0 : saved.seen) || {}).map((time) => time + 1));
      save(child, { skills: { [skill.id]: { seen: Object.fromEntries(selected.map((q, index) => [q.id, now + index])) } } });
    }
    return selected;
  }
  function finish(child, skill, correct, total) {
    var _a;
    const time = Date.now();
    const passed = correct.length >= Math.ceil(total * 0.8);
    const previous = ((_a = record(Store.child(child.id), skill.id)) == null ? void 0 : _a.evidence) || {};
    const fresh = correct.filter((id) => !previous[id]);
    const evidence = Object.fromEntries(correct.map((id) => [id, time]));
    const wins = passed && fresh.length >= 3 ? { [fresh[0]]: time } : {};
    save(child, { skills: { [skill.id]: { evidence, wins, practised: time } } });
    sync(child).catch(() => {
    });
    return passed;
  }
  function legacy(child, skill) {
    if (child && skills[skill]) save(child, { skills: { [skill]: { practised: Date.now() } } });
  }
  function list(child) {
    return domains.map(([domain, title, entries]) => '<section class="card curriculum-domain"><h2>'.concat(title, "</h2>\n      ").concat(entries.map(([key], index) => {
      const skill = skills[domain + "." + key];
      const label = status(child, skill);
      return '<button class="item" data-skill="'.concat(skill.id, '" ').concat(available(child, skill) ? "" : "disabled", '><span class="i-ic" style="background:var(--navy)">').concat(icon(label === "Locked" ? "lock" : "book", 20), '</span><span class="grow"><strong>').concat(index + 1, ". ").concat(skill.title, '</strong><span class="i-sub">').concat(label).concat(skill.needs && !available(child, skill) ? " · First master " + skills[skill.needs].title : "", "</span></span></button>");
    }).join(""), "</section>")).join("");
  }
  function summary(child) {
    return domains.map(([domain, title, entries]) => {
      const skillEntries = entries.map(([key]) => skills[domain + "." + key]);
      return "<p><b>".concat(title, "</b> · ").concat(skillEntries.filter((skill) => mastered(child, skill.id)).length, "/").concat(entries.length, " mastered<br>").concat(skillEntries.map((skill) => esc(skill.title) + " · " + status(child, skill)).join("<br>"), "</p>");
    }).join("");
  }
  window.addEventListener("online", syncActive);
  return { skills, pools, games, available, mastered, episode, nextRoute, choose, pickEarly, finish, list, summary, sync, syncActive, legacy, save, state, earlyYears, youngest, record };
})();
HK.screens.curriculum = (el) => {
  const child = Store.active();
  if (!child) return HK.boot();
  const render = () => {
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="skill-back" aria-label="Back">'.concat(icon("back"), '</button><h1>Learning paths</h1></div>\n      <div class="scroll curriculum">').concat(Curriculum.list(Store.child(child.id)), "</div>");
    $("#skill-back", el).onclick = () => HK.back();
    $$("[data-skill]:not([disabled])", el).forEach((btn) => btn.onclick = () => HK.go("skillPractice", { id: btn.dataset.skill }));
  };
  render();
  Curriculum.sync(child).then(() => {
    if (el.isConnected) render();
  }).catch(() => {
  });
};
HK.screens.skillPractice = (el, p) => {
  var _a;
  const child = Store.active();
  const skill = Curriculum.skills[p.id];
  if (!child || !skill || !Curriculum.available(child, skill)) return HK.go("curriculum", {}, { replace: true });
  const target = p.game && Curriculum.games[p.game] ? Curriculum.episode(p.game, p.level) : null;
  const forGame = (target == null ? void 0 : target.skill.id) === skill.id;
  const planned = forGame ? target.count : 5;
  const size = ((_a = child.needs) == null ? void 0 : _a.includes("attention")) ? Math.min(4, planned) : planned;
  let questions, index, correct, touched, assisted, wrong = 0;
  const started = Date.now();
  const layout = (body, title = skill.title) => {
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="practice-back" aria-label="Back">'.concat(icon("back"), "</button><h1>").concat(esc(title), '</h1></div><div class="scroll curriculum"><section class="card">').concat(body, "</section></div>");
    $("#practice-back", el).onclick = () => HK.back();
  };
  const start = () => {
    questions = Curriculum.choose(Store.child(child.id), skill, size, forGame ? target.step : 0);
    index = 0;
    correct = [];
    touched = false;
    assisted = false;
    wrong = 0;
    if (questions.length !== size) {
      layout("<p>There are no fresh questions available for this skill yet.</p>");
      return;
    }
    draw();
  };
  function draw() {
    const q = questions[index];
    if (!q) {
      const passed = Curriculum.finish(child, skill, correct, questions.length);
      const ready = Curriculum.mastered(Store.child(child.id), skill.id);
      const summary = "<h2>".concat(ready ? "Skill mastered" : passed ? "Practice round passed" : "Keep practising", "</h2><p>").concat(correct.length, " of ").concat(questions.length, " answered independently on the first try.</p>");
      if (forGame && passed) {
        Curriculum.save(child, { episodes: { [p.game + ":" + p.level]: Date.now() } });
        Curriculum.sync(child).catch(() => {
        });
        layout(summary + '<button class="btn block" id="play-episode">Play episode</button>');
        $("#play-episode", el).onclick = () => HK.go(p.game === "racing" ? "racePlay" : "g_" + p.game, { level: p.level }, { replace: true });
      } else {
        const continueEpisode = !!target && ready;
        layout(summary + (continueEpisode ? '<button class="btn block" id="practice-next">Continue to episode</button>' : "") + '<button class="btn block ghost" id="practice-retry">Start another practice round</button><button class="btn block ghost" id="practice-done">Done</button>');
        $("#practice-retry", el).onclick = intro;
        $("#practice-done", el).onclick = () => HK.back();
        if (continueEpisode) $("#practice-next", el).onclick = () => HK.go(p.game === "racing" ? "racePlay" : "g_" + p.game, { level: p.level }, { replace: true });
      }
      return;
    }
    const choices = shuffle(q.choices.slice());
    const pictures = q.early && choices.every((choice) => hasPic(choice));
    layout('<p class="chip-tag">Question '.concat(index + 1, " of ").concat(questions.length, "</p>").concat(q.context ? '<p class="curriculum-context">' + esc(q.context) + "</p>" : "", '\n      <h2 class="notr ').concat(q.early ? "early-q" : "", '">').concat(esc(q.text), '</h2><button id="question-listen" class="btn small ghost">').concat(icon("volume", 18), ' Listen</button>\n      <div class="skill-choices notr ').concat(pictures ? "pic-choices" : "", '">').concat(choices.map((choice, i) => '<button class="btn ghost" data-choice="'.concat(i, '" aria-label="').concat(esc(choice), '">').concat(pictures ? pic(choice, 84) + picCap(choice) : esc(choice), "</button>")).join(""), '</div>\n      <button class="btn small ghost" id="practice-hint">Show a hint</button><p id="practice-feedback" aria-live="polite"></p>'));
    $("#question-listen", el).onclick = () => speak([q.context, q.text, ...choices].filter(Boolean).join(" "), "en-TZ");
    if (q.early) setTimeout(() => {
      if (el.isConnected) speak(q.text, "en-TZ");
    }, 350);
    $("#practice-hint", el).onclick = () => {
      assisted = true;
      $("#practice-feedback", el).textContent = skill.guide;
    };
    $$("[data-choice]", el).forEach((button) => button.onclick = () => {
      if (button.disabled) return;
      if (choices[+button.dataset.choice] !== q.answer) {
        touched = true;
        button.disabled = true;
        Sfx.bad();
        FX.shake(button);
        if (q.early) speak("Try again", "en-TZ");
        $("#practice-feedback", el).textContent = q.early ? "" : "Try again. " + skill.guide;
        if (++wrong === 2 && skill.domain === "math") {
          const steps = MathHelp.explain(q.text, q.answer, q.early ? "early" : MathHelp.tier(child), q.choices);
          if (steps) {
            assisted = true;
            $("#practice-feedback", el).textContent = "";
            MathHelp.show($(".card", el), steps);
          }
        }
        return;
      }
      if (!touched && !assisted) correct.push(q.id);
      index++;
      touched = false;
      assisted = false;
      wrong = 0;
      if (q.early) {
        button.classList.add("right");
        Sfx.good();
        FX.burstFrom(button, { n: 18 });
        speak("Well done!", "en-TZ");
        setTimeout(() => {
          if (el.isConnected) draw();
        }, 900);
        return;
      }
      draw();
    });
  }
  function intro() {
    const title = forGame ? "Episode " + p.level + " · " + EpisodeContent.game(p.game, p.level).topic : skill.title;
    const guide = target && !forGame ? "<p>Master this skill before continuing to " + esc(target.skill.title) + ".</p>" : "";
    if (Curriculum.earlyYears(child)) {
      layout('<div class="early-intro">'.concat(mascot("nuru", 96), '<h2>Listen, then tap the right picture</h2><p>Nuru reads each question out loud.</p></div><button class="btn block" id="practice-start">').concat(icon("play", 20), " Start</button>"), title);
      $("#practice-start", el).onclick = start;
      speak("Listen, then tap the right picture.", "en-TZ");
      return;
    }
    layout(guide + "<p>" + esc(skill.guide) + '</p><p class="curriculum-context"><b>Worked example</b><br>' + esc(skill.example) + '</p><button class="btn small ghost" id="example-listen">' + icon("volume", 18) + " Listen to example</button><p>" + size + " questions · " + Math.ceil(size * 0.8) + ' correct without hints to pass.</p><button class="btn block" id="practice-start">Start practice</button>', title);
    $("#practice-start", el).onclick = start;
    $("#example-listen", el).onclick = () => speak(skill.guide + " " + skill.example, "en-TZ");
  }
  intro();
  return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
};
