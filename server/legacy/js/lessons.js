HK.screens.lessons = (el) => {
  const c = Store.active();
  const done = Store.get("lessons_" + c.id, {});
  const row = (go, name, sub, guide, tone, params = "") => '<button class="lesson-row '.concat(tone, '" data-go="').concat(go, "\" data-p='").concat(params, "'>").concat(mascot(guide, 64), '<span class="grow"><b>').concat(esc(name), "</b><small>").concat(esc(sub), "</small></span>").concat(icon("chevR", 24), "</button>");
  el.innerHTML = '\n    <div class="topbar"><h1 style="font-size:24px">Lessons</h1></div>\n    <div class="scroll">\n      '.concat(sceneBanner("herufi", "twiga"), '\n      <div class="lesson-list">\n        ').concat(row("curriculum", "Learning paths", "Practise skills and unlock new challenges", "nuru", "teal"), "\n        ").concat(studioAllowed(c) ? row("aiStudio", "AI Studio", "Create stories, games, pictures and videos", "nuru", "violet") : "", "\n        ").concat(row("appBuilder", "App Builder", "Build apps and games for your school level", "nuru", "blue"), "\n        ").concat(row("swahiliLesson", "Kiswahili", "Everyday words", "twiga", "sun"), "\n        ").concat(row("langCats", "English vocabulary", "Word cards", "pundamilia", "blue", '{"lang":"en"}'), "\n        ").concat(row("mathLesson", "Maths quiz", "Number practice", "tembo", "coral"), "\n        ").concat(Object.entries(LESSONS).filter(([, l]) => !l.hidden).map(([k, l], i) => row("cardLesson", l.name, done[k] ? done[k] + " stars" : "Start lesson", ["kobe", "simba", "twiga"][i % 3], ["green", "coral", "blue"][i % 3], JSON.stringify({ key: k }))).join(""), "\n      </div>\n    </div>");
  kidNav(el, "lessons");
  HK.setBack(() => {
    HK.go("home", {}, { reset: true });
    return true;
  });
  $$("[data-go]", el).forEach((b) => b.onclick = () => {
    Sfx.tap();
    HK.go(b.dataset.go, b.dataset.p ? JSON.parse(b.dataset.p) : {});
  });
};
HK.screens.langCats = (el, p) => {
  const L = LANGS.en;
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(L.name), '</h1></div>\n    <div class="scroll">').concat(Object.keys(VOCAB).map((cat) => '<button class="item" data-cat="'.concat(cat, '">\n      <div class="i-ic" style="background:var(--blue)">').concat(icon("book", 26), '</div>\n      <div class="grow"><div class="i-title">').concat(esc(T(cat)), '</div><div class="i-sub">').concat(VOCAB[cat].length, " words</div></div>").concat(icon("chevR", 22), "</button>")).join(""), "</div>");
  $("#bk", el).onclick = () => HK.back();
  $$("[data-cat]", el).forEach((b) => b.onclick = () => HK.go("langLesson", { cat: b.dataset.cat }));
};
HK.screens.langLesson = (el, p) => {
  const c = Store.active();
  const words = VOCAB[p.cat];
  const title = T(p.cat);
  let i = 0;
  const t0 = Date.now();
  const card = () => {
    const row = words[i], w = vocabWord(row);
    el.innerHTML = '\n      <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(title), '</h1><span class="chip-tag">').concat(i + 1, "/").concat(words.length, '</span></div>\n      <div class="center-col" style="justify-content:flex-start;padding-top:10px">\n        <div class="lesson-card" style="width:100%;max-width:380px">\n          ').concat(pic(row[1], 104), '\n\n          <div class="big notr">').concat(esc(w.word), "</div>\n          ").concat(w.sub ? '<div class="tr notr">'.concat(esc(w.sub), "</div>") : "", '\n          <div style="height:14px"></div>\n          <button class="btn blue" id="say">').concat(icon("volume", 22), ' Listen</button>\n        </div>\n        <p class="muted" style="font-weight:800">Listen, then repeat out loud</p>\n        <div class="btn-row" style="width:100%;max-width:380px;margin-top:auto;padding-bottom:16px">\n          <button class="btn ghost" id="prev" ').concat(i === 0 ? "disabled" : "", ">").concat(icon("chevL", 22), '</button>\n          <button class="btn" id="next" style="flex:3">').concat(i < words.length - 1 ? "Next word" : "Take the quiz", " ").concat(icon("chevR", 22), "</button>\n        </div>\n      </div>");
    const sayButton = $("#say", el);
    sayButton.onclick = () => speak(w.say);
    setTimeout(() => {
      if (sayButton.isConnected) speak(w.say);
    }, 250);
    $("#bk", el).onclick = () => HK.back();
    $("#prev", el).onclick = () => {
      if (i > 0) {
        i--;
        card();
      }
    };
    $("#next", el).onclick = () => {
      Sfx.tap();
      if (i < words.length - 1) {
        i++;
        card();
      } else quiz();
    };
  };
  const quiz = () => {
    const qs = shuffle(words.slice()).slice(0, Math.min(5, words.length));
    runQuiz(el, title, qs.map((row) => {
      const w = vocabWord(row);
      const others = shuffle(words.filter((r) => r !== row)).slice(0, 2);
      return {
        text: "Listen and choose the word you hear.",
        say: w.say,
        notr: true,
        opts: shuffle([row, ...others]).map((r) => ({ label: vocabWord(r).word, ok: r === row }))
      };
    }), (stars) => saveLesson(c, "lang_en_" + p.cat, stars));
  };
  card();
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
HK.screens.cardLesson = (el, p) => {
  const c = Store.active();
  const L = LESSONS[p.key];
  const cards = L.cards;
  let i = 0;
  const t0 = Date.now();
  const card = () => {
    const k = cards[i];
    el.innerHTML = '\n      <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(L.name), '</h1><span class="chip-tag">').concat(i + 1, "/").concat(cards.length, '</span></div>\n      <div class="center-col" style="justify-content:flex-start;padding-top:10px">\n        <div class="lesson-card" style="width:100%;max-width:400px;text-align:left">\n          <div class="big-ic" style="background:').concat(L.color, ';margin:0 0 12px">').concat(icon(L.icon, 46, 2.2), '</div>\n          <div style="font-size:28px;font-weight:900">').concat(esc(k.t), '</div>\n          <p style="font-size:19px;line-height:1.5;font-weight:700;color:var(--navy-2)">').concat(esc(k.x), '</p>\n          <button class="btn blue small" id="say">').concat(icon("volume", 20), ' Listen</button>\n        </div>\n        <div class="btn-row" style="width:100%;max-width:400px;margin-top:auto;padding-bottom:16px">\n          <button class="btn ghost" id="prev" ').concat(i === 0 ? "disabled" : "", ">").concat(icon("chevL", 22), '</button>\n          <button class="btn" id="next" style="flex:3">').concat(i < cards.length - 1 ? "Continue" : "Take the quiz", " ").concat(icon("chevR", 22), "</button>\n        </div>\n      </div>");
    const sayIt = () => speak(k.t + ". " + k.x);
    const sayButton = $("#say", el);
    sayButton.onclick = sayIt;
    setTimeout(() => {
      if (sayButton.isConnected) sayIt();
    }, 250);
    $("#bk", el).onclick = () => HK.back();
    $("#prev", el).onclick = () => {
      if (i > 0) {
        i--;
        card();
      }
    };
    $("#next", el).onclick = () => {
      Sfx.tap();
      if (i < cards.length - 1) {
        i++;
        card();
      } else quiz();
    };
  };
  const quiz = () => runQuiz(el, L.name, shuffle(cards.slice()).slice(0, 5).map((k) => ({ text: k.q[0], say: k.q[0], cols: 1, opts: shuffle(k.q[1].map((o, j) => ({ label: o, ok: j === k.q[2], style: "font-size:19px;min-height:60px" }))) })), (stars) => saveLesson(c, p.key, stars));
  card();
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
HK.screens.mathLesson = (el) => {
  const c = Store.active();
  const g = ageGroup(c);
  const t0 = Date.now();
  const make = () => {
    if (g === "explorer") {
      const a = 1 + rnd(5), b = 1 + rnd(4);
      return { html: "<span>".concat(a, " + ").concat(b, ' = ?<br><span style="font-size:15px;color:var(--muted)">Use your fingers to count</span></span>'), math: "".concat(a, " + ").concat(b), say: "".concat(a, " plus ").concat(b), opts: numOpts(a + b, 3, 2, 1) };
    }
    if (g === "adventurer") {
      const t2 = rnd(3);
      if (t2 === 0) {
        const a2 = 10 + rnd(40), b2 = 1 + rnd(20);
        return { text: "".concat(a2, " + ").concat(b2, " = ?"), say: "".concat(a2, " plus ").concat(b2), opts: numOpts(a2 + b2, 4, 5) };
      }
      if (t2 === 1) {
        const a2 = 20 + rnd(40), b2 = 1 + rnd(19);
        return { text: "".concat(a2, " − ").concat(b2, " = ?"), say: "".concat(a2, " minus ").concat(b2), opts: numOpts(a2 - b2, 4, 5) };
      }
      const a = 2 + rnd(4), b = 2 + rnd(9);
      return { text: "".concat(a, " × ").concat(b, " = ?"), say: "".concat(a, " times ").concat(b), opts: numOpts(a * b, 4, 4) };
    }
    const t = rnd(3);
    if (t === 0) {
      const a = 3 + rnd(9), b = 3 + rnd(9);
      return { text: "".concat(a, " × ").concat(b, " = ?"), say: "".concat(a, " times ").concat(b), opts: numOpts(a * b, 4, 8) };
    }
    if (t === 1) {
      const b = 2 + rnd(9), r = 2 + rnd(11);
      return { text: "".concat(b * r, " ÷ ").concat(b, " = ?"), say: "".concat(b * r, " divided by ").concat(b), opts: numOpts(r, 4, 3, 1) };
    }
    const denominators = [[2, "half", "halves"], [4, "quarter", "quarters"], [5, "fifth", "fifths"], [10, "tenth", "tenths"]];
    const [d, singular, plural] = pick(denominators);
    const n = 1 + rnd(d - 1);
    return { text: "What is ".concat(n, "/").concat(d, " of ").concat(d * 10, "?"), math: "".concat(n, "/").concat(d, " of ").concat(d * 10), say: "What is ".concat(n, " ").concat(n === 1 ? singular : plural, " of ").concat(d * 10, "?"), opts: numOpts(n * 10, 4, 10, 1) };
  };
  runQuiz(el, "Maths", Array.from({ length: 8 }, make), (stars) => saveLesson(c, "math", stars), "math");
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
function saveLesson(c, key, stars) {
  const objectives = { math: "math.number", sayansi: "science.living", maisha: "knowledge.everyday", hisia: "knowledge.community", ai: "science.investigate" };
  Curriculum.legacy(c, key.startsWith("lang_en_") ? "english.words" : objectives[key]);
  const k = "lessons_" + c.id;
  const d = Store.get(k, {});
  const prev = d[key] || 0;
  if (stars > prev) {
    d[key] = stars;
    Store.set(k, d);
    const cc = Store.active();
    cc.stars = (cc.stars || 0) + (stars - prev);
    cc.coins = (cc.coins || 0) + stars * 5;
    Store.saveChild(cc);
  }
}
function runQuiz(el, title, qs, onDone, skill = "read") {
  let i = 0, first = 0, missed = false, wrong = 0;
  const child = Store.active();
  const draw = () => {
    if (i >= qs.length) {
      const stars = first >= qs.length ? 3 : first >= Math.ceil(qs.length * 0.6) ? 2 : 1;
      onDone && onDone(stars);
      markMission("lesson");
      logSkill(skill, first / qs.length * 100);
      Sfx.win();
      confetti(el);
      speak("Congratulations! You finished the lesson");
      return modal(el, { iconName: "nuru", title: "Lesson complete!", html: '<div class="earned">'.concat(starsHTML(stars, 3, 44), "</div><p>Correct on the first try: ").concat(first, "/").concat(qs.length, "</p>"), buttons: [{ label: "Repeat lesson", cls: "sun", icon: "repeat", onClick: () => HK.render() }, { label: "More lessons", cls: "ghost", onClick: () => HK.back() }] });
    }
    const q = qs[i];
    missed = false;
    wrong = 0;
    el.innerHTML = '\n      <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(title), '</h1></div>\n      <div class="g-body g-quiz-body">\n        <div class="g-progress">').concat(qs.map((_, k) => '<i class="'.concat(k < i ? "done" : "", '"></i>')).join(""), '</div>\n        <div class="g-q">').concat(q.html || "<span>".concat(esc(q.text), "</span>")).concat(q.say ? '<button class="icon-btn say" id="say" aria-label="Repeat question">'.concat(icon("volume", 22), "</button>") : "", '</div>\n        <div class="g-opts" style="grid-template-columns:repeat(').concat(q.cols || 2, ',1fr)">').concat(q.opts.map((o, k) => '<button class="g-opt '.concat(q.notr ? "notr" : "", '" data-k="').concat(k, '" style="').concat(o.style || "", '">').concat(o.html || esc(o.label), "</button>")).join(""), "</div>\n      </div>");
    $("#bk", el).onclick = () => HK.back();
    const sayButton = $("#say", el);
    if (sayButton) {
      sayButton.onclick = () => speak(q.say);
      setTimeout(() => {
        if (sayButton.isConnected && !$(".g-opt.ok", el)) speak(q.say);
      }, 250);
    }
    $$(".g-opt", el).forEach((b) => b.onclick = () => {
      const o = q.opts[+b.dataset.k];
      if (b.closest(".g-opts").querySelector(".ok")) return;
      if (o.ok) {
        b.classList.add("ok");
        if (!missed) first++;
        Sfx.good();
        celebrateMascot(el);
        i++;
        setTimeout(() => {
          if (b.isConnected) draw();
        }, 650);
      } else {
        b.classList.add("no");
        missed = true;
        Sfx.bad();
        vibrate(60);
        if (++wrong === 2 && skill === "math") {
          const right = q.opts.find((x) => x.ok);
          const steps = MathHelp.explain(q.math || q.text || q.say || "", right && right.label, MathHelp.tier(child));
          if (steps) MathHelp.show($(".g-body", el), steps);
        }
      }
    });
  };
  draw();
}
HK.screens.faith = (el) => {
  const c = Store.active();
  const f = FAITH[c.religion] || FAITH.values;
  const t0 = Date.now();
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(f.name), '</h1></div>\n    <div class="scroll">\n      <button class="item" id="game"><div class="i-ic" style="background:var(--sun)">').concat(icon("sunrise", 26), '</div>\n        <div class="grow"><div class="i-title">Faith Journey</div><div class="i-sub">Quiz game</div></div>').concat(icon("chevR", 22), "</button>\n      ").concat(f.cards.map((k, i) => '<div class="card">\n        <div class="row"><h3 class="grow" style="margin:0">'.concat(esc(k.t), '</h3><button class="icon-btn" data-say="').concat(i, '" style="width:40px;height:40px">').concat(icon("volume", 20), "</button></div>\n        ").concat(k.ar ? '<div class="arabic" style="text-align:right;margin:8px 0 4px;color:var(--navy)">'.concat(esc(k.ar), "</div>") : "", "\n        ").concat(k.tr ? '<p style="font-style:italic;margin-bottom:6px">'.concat(esc(k.tr), "</p>") : "", '\n        <p style="font-size:15px">').concat(esc(k.x), "</p></div>")).join(""), "\n    </div>");
  $("#bk", el).onclick = () => HK.back();
  $("#game", el).onclick = () => HK.go("g_faith");
  $$("[data-say]", el).forEach((b) => b.onclick = () => {
    const k = f.cards[+b.dataset.say];
    speak(k.t + ". " + k.x);
  });
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
HK.screens.swahiliLesson = (el) => {
  const child = Store.active();
  const started = Date.now();
  const words = Object.entries(VOCAB).flatMap(([category, rows]) => rows.map(([swahili, english]) => ({ category, swahili, english })));
  let index = 0;
  const draw = () => {
    const { category, swahili, english } = words[index];
    el.innerHTML = '<div class="topbar">\n      <button class="icon-btn" id="sw-back" aria-label="Back">'.concat(icon("back"), '</button>\n      <h1>Kiswahili</h1><span class="chip-tag">').concat(index + 1, "/").concat(words.length, '</span>\n    </div><div class="scroll">\n      <div class="lesson-card">\n        <p>').concat(esc(T(category)), '</p>\n        <div class="big notr" lang="sw-TZ">').concat(esc(swahili), '</div>\n        <p class="notr">').concat(esc(english), '</p>\n        <button class="btn small blue" id="sw-say">').concat(icon("volume", 18), ' Listen</button>\n      </div>\n      <div class="btn-row">\n        <button class="btn ghost" id="sw-prev" ').concat(index === 0 ? "disabled" : "", '>Previous</button>\n        <button class="btn" id="sw-next">').concat(index === words.length - 1 ? "Finish lesson" : "Next", "</button>\n      </div>\n    </div>");
    $("#sw-back", el).onclick = () => HK.back();
    $("#sw-say", el).onclick = () => speak(swahili, "sw");
    setTimeout(() => {
      if ($("#sw-say", el)) speak(swahili, "sw");
    }, 250);
    $("#sw-prev", el).onclick = () => {
      if (index > 0) {
        index--;
        draw();
      }
    };
    $("#sw-next", el).onclick = () => {
      if (index < words.length - 1) {
        index++;
        draw();
        return;
      }
      saveLesson(child, "swahili", 3);
      modal(el, { title: "Lesson complete!", text: "You reached the end of the Kiswahili word cards.", buttons: [{ label: "Back to lessons", onClick: () => HK.back() }] });
    };
  };
  draw();
  return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
};
