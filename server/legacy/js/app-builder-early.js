const EARLY_ART = (() => {
  const s = (inner) => '<svg viewBox="0 0 64 64" aria-hidden="true">'.concat(inner, "</svg>");
  return {
    towel: s('<rect x="14" y="10" width="36" height="44" rx="6" fill="#7CC8F4"/><path d="M14 44h36" stroke="#fff" stroke-width="4"/><path d="M14 50h36" stroke="#4FA9DD" stroke-width="3"/><rect x="10" y="8" width="44" height="6" rx="3" fill="#8A5A2B"/>'),
    table: s('<rect x="8" y="24" width="48" height="8" rx="3" fill="#B97A45"/><path d="M14 32v22M50 32v22" stroke="#8A5A2B" stroke-width="5" stroke-linecap="round"/><path d="M20 20l6-8M44 20l-6-8" stroke="#E0476B" stroke-width="3" stroke-linecap="round"/>'),
    plate: s('<ellipse cx="32" cy="36" rx="26" ry="14" fill="#E6EDF7"/><ellipse cx="32" cy="35" rx="17" ry="8.5" fill="#fff" stroke="#CBD6E6" stroke-width="2"/>'),
    cup: s('<path d="M14 20h30l-4 32a4 4 0 0 1-4 3H22a4 4 0 0 1-4-3z" fill="#1EA7F0"/><path d="M44 26h4a7 7 0 0 1 0 14h-6" fill="none" stroke="#1EA7F0" stroke-width="5"/><path d="M18 28h24" stroke="#fff" stroke-width="3" opacity=".6"/>'),
    toys: s('<rect x="8" y="30" width="48" height="24" rx="4" fill="#F5A524"/><rect x="8" y="30" width="48" height="7" fill="#E08E0B"/><circle cx="22" cy="24" r="9" fill="#E0476B"/><rect x="34" y="14" width="14" height="16" rx="3" fill="#0FB394"/><circle cx="41" cy="22" r="3" fill="#fff"/>'),
    crayon: s('<path d="M16 52l4-12 24-24 8 8-24 24z" fill="#7B61FF"/><path d="M44 16l4-4 8 8-4 4z" fill="#5A43D6"/><path d="M16 52l4-12 8 8z" fill="#F4D7A1"/><path d="M16 52l2-5 3 3z" fill="#7B61FF"/>'),
    leaf: s('<path d="M12 52C12 26 30 10 54 10c0 26-16 42-42 42z" fill="#2FB45A"/><path d="M14 50L46 18" stroke="#1C8A40" stroke-width="3" stroke-linecap="round"/>'),
    moon: s('<rect width="64" height="64" rx="14" fill="#1C2A5A"/><path d="M40 14a20 20 0 1 0 12 30A16 16 0 0 1 40 14z" fill="#FFE27A"/><circle cx="16" cy="18" r="1.6" fill="#fff"/><circle cx="22" cy="46" r="1.2" fill="#fff"/><circle cx="50" cy="52" r="1.4" fill="#fff"/>'),
    evening: s('<rect width="64" height="64" rx="14" fill="#FF9A5C"/><circle cx="32" cy="42" r="13" fill="#FFD25E"/><rect y="42" width="64" height="22" fill="#E0476B" opacity=".85"/><path d="M0 42h64" stroke="#B5345A" stroke-width="2"/>'),
    noon: s('<rect width="64" height="64" rx="14" fill="#8FD3FF"/><circle cx="32" cy="22" r="11" fill="#FFC20E"/><g stroke="#FFC20E" stroke-width="3" stroke-linecap="round"><path d="M32 4v5M32 35v5M14 22h5M45 22h5M19 9l3 3M42 32l3 3M45 9l-3 3M22 32l-3 3"/></g><rect y="48" width="64" height="16" fill="#2FB45A"/>'),
    morning: s('<rect width="64" height="64" rx="14" fill="#BFE6FF"/><circle cx="32" cy="44" r="13" fill="#FFC20E"/><g stroke="#FFC20E" stroke-width="3" stroke-linecap="round"><path d="M32 20v6M14 32l4 3M50 32l-4 3"/></g><rect y="46" width="64" height="18" fill="#2FB45A"/>'),
    ruler: s('<rect x="6" y="24" width="52" height="16" rx="3" fill="#FFC20E" transform="rotate(-20 32 32)"/><g stroke="#8A6400" stroke-width="2" transform="rotate(-20 32 32)"><path d="M14 24v6M22 24v4M30 24v6M38 24v4M46 24v6"/></g>'),
    pillow: s('<path d="M8 22c8-6 40-6 48 0 4 6 4 16 0 22-8 6-40 6-48 0-4-6-4-16 0-22z" fill="#E9E3FF"/><path d="M14 26c10-3 26-3 36 0" stroke="#C9BEF5" stroke-width="2" fill="none"/>'),
    lamp: s('<path d="M20 12h24l8 20H12z" fill="#FFC20E"/><rect x="29" y="32" width="6" height="18" fill="#8A5A2B"/><rect x="18" y="50" width="28" height="6" rx="3" fill="#8A5A2B"/><path d="M14 40l-6 4M50 40l6 4M32 38v6" stroke="#FFE27A" stroke-width="3" stroke-linecap="round"/>'),
    circle: s('<circle cx="32" cy="32" r="22" fill="#1EA7F0"/>'),
    triangle: s('<path d="M32 9l24 44H8z" fill="#F5A524"/>'),
    square: s('<rect x="12" y="12" width="40" height="40" rx="3" fill="#0FB394"/>')
  };
})();
const EARLY_COLOURS = { yellow: "#FFC20E", green: "#2FB45A", red: "#E23B3B", blue: "#1EA7F0", orange: "#FF8A3D", purple: "#7B61FF", black: "#20232B", white: "#FFFFFF", brown: "#8A5A2B", pink: "#FF7FB0" };
function earlyPicture(text) {
  const t = String(text || "").toLowerCase();
  const art = (name) => '<span class="eb-art">'.concat(EARLY_ART[name], "</span>");
  const known = (word) => typeof pic === "function" ? pic(word, 64) : "";
  const rules = [
    [/\bwet\b|water/, () => known("maji")],
    [/soap|scrub/, () => known("sabuni")],
    [/rinse|dry|towel/, () => art("towel")],
    [/clear|space|table/, () => art("table")],
    [/plate/, () => art("plate")],
    [/\bcup\b/, () => art("cup")],
    [/toy/, () => art("toys")],
    [/pencil/, () => known("kalamu")],
    [/crayon/, () => art("crayon")],
    [/banana/, () => known("ndizi")],
    [/lea(f|ves)/, () => art("leaf")],
    [/tomato/, () => known("nyanya")],
    [/\bball\b/, () => known("mpira")],
    [/\bsun\b|rise/, () => known("jua")],
    [/midnight|\bnight\b|dark/, () => art("moon")],
    [/evening/, () => art("evening")],
    [/\bnoon\b/, () => art("noon")],
    [/morning/, () => art("morning")],
    [/ruler/, () => art("ruler")],
    [/pillow/, () => art("pillow")],
    [/lamp/, () => art("lamp")],
    [/circle/, () => art("circle")],
    [/triangle/, () => art("triangle")],
    [/square/, () => art("square")]
  ];
  for (const [re, make] of rules) if (re.test(t)) {
    const out = make();
    if (out) return out;
  }
  const colour = Object.keys(EARLY_COLOURS).find((c) => new RegExp("\\b" + c + "\\b").test(t));
  if (colour) return '<span class="eb-art"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="'.concat(EARLY_COLOURS[colour], '" stroke="#D5DCE8" stroke-width="2"/></svg></span>');
  const letter = (String(text || "?").trim()[0] || "?").toUpperCase();
  return '<span class="eb-art eb-letter">'.concat(esc(letter), "</span>");
}
function appBuilderEarly(body, project, saved, persist) {
  const themes = [["#1EA7F0", "Blue"], ["#0FB394", "Green"], ["#F5A524", "Orange"], ["#E0476B", "Pink"]];
  const data = Object.assign({ theme: themes[0][0], plays: 0, result: "" }, saved);
  const say = (text) => {
    try {
      speak(text);
    } catch (e) {
    }
  };
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const howItWorks = {
    sequence: [["hand", "You tap a picture"], ["help", "Is it the next step?"], ["check", "Yes: it moves up"], ["repeat", "No: try another"]],
    tally: [["hand", "You tap the picture"], ["plus", "The number goes up by one"], ["check", "The app remembers it"]],
    flashcards: [["hand", "You tap the card"], ["repeat", "The card turns over"], ["volume", "Nuru says the answer"]],
    matching: [["volume", "Nuru says a word"], ["hand", "You tap a picture"], ["check", "A right picture stays bright"]],
    quiz: [["volume", "Nuru asks a question"], ["hand", "You tap a picture"], ["star", "A right answer gives a star"]]
  }[project.kind];
  const intro = {
    sequence: "Tap the pictures in the right order.",
    tally: "Tap the picture every time you put one away.",
    flashcards: "Tap a card to turn it over.",
    matching: "Listen to Nuru, then tap the right picture.",
    quiz: "Listen to the question, then tap the right picture."
  }[project.kind];
  body.innerHTML = '\n    <section class="card eb-card eb-play">\n      <div class="eb-head">'.concat(mascot("nuru", 64), "<div><h2>Play your app</h2><p>").concat(esc(intro), '</p></div>\n        <button class="icon-btn eb-say" id="eb-say" aria-label="Listen">').concat(icon("volume", 22), '</button></div>\n      <div id="eb-game" style="--eb:').concat(data.theme, '"></div>\n    </section>\n    <section class="card eb-card">\n      <h2>Make it yours</h2><p>Choose the colour of your app.</p>\n      <div class="eb-themes">').concat(themes.map(([c, n]) => '<button class="eb-theme'.concat(c === data.theme ? " on" : "", '" data-theme="').concat(c, '" style="--c:').concat(c, '" aria-label="').concat(n, '" aria-pressed="').concat(c === data.theme, '"></button>')).join(""), '</div>\n    </section>\n    <section class="card eb-card">\n      <h2>How your app works</h2>\n      <ol class="eb-blocks">').concat(howItWorks.map(([ic, text], i) => '<li style="--i:'.concat(i, '"><span class="eb-block-ic">').concat(icon(ic, 20), "</span>").concat(esc(text), "</li>")).join(""), '</ol>\n      <button class="btn ghost small" id="eb-how">').concat(icon("volume", 18), ' Listen</button>\n    </section>\n    <section class="card eb-card">\n      <h2>Did your app work?</h2>\n      <div class="eb-result">\n        <button class="eb-answer good').concat(data.result === "worked" ? " on" : "", '" data-result="worked">').concat(mascot("tembo", 56), '<b>It worked</b></button>\n        <button class="eb-answer try').concat(data.result === "problem" ? " on" : "", '" data-result="problem">').concat(mascot("twiga", 56), '<b>Something was wrong</b></button>\n      </div>\n      <p class="eb-note" id="eb-note" role="status"></p>\n    </section>');
  const game = $("#eb-game", body);
  const note = $("#eb-note", body);
  const save = () => persist(Object.assign({}, data));
  const done = () => {
    data.plays = (data.plays || 0) + 1;
    save();
    Sfx.good();
  };
  const games = {
    sequence() {
      let step = 0;
      const order = shuffle(project.items.map((_, i) => i));
      say(intro);
      const draw = () => {
        game.innerHTML = '<div class="eb-slots">'.concat(project.items.map((item, i) => '<div class="eb-slot'.concat(i < step ? " filled" : "", '">').concat(i < step ? earlyPicture(item) : "<span>".concat(i + 1, "</span>"), "</div>")).join(""), '</div>\n          <div class="eb-pics">').concat(order.map((i) => '<button class="eb-pic" data-i="'.concat(i, '" ').concat(i < step ? "hidden" : "", ' aria-label="').concat(esc(project.items[i]), '">').concat(earlyPicture(project.items[i]), "<small>").concat(esc(project.items[i]), "</small></button>")).join(""), "</div>\n          ").concat(step === project.items.length ? '<button class="btn block" id="eb-again">Play again</button>' : "");
        $$(".eb-pic", game).forEach((b) => b.onclick = () => {
          var _a;
          const i = Number(b.dataset.i);
          say(project.items[i]);
          if (i !== step) {
            b.classList.remove("shake");
            void b.offsetWidth;
            b.classList.add("shake");
            (_a = Sfx.bad) == null ? void 0 : _a.call(Sfx);
            setTimeout(() => say("Not yet. What comes first?"), 700);
            return;
          }
          step++;
          Sfx.tap();
          draw();
          if (step === project.items.length) {
            done();
            setTimeout(() => say("Well done! All the steps are in order."), 600);
          }
        });
        const again = $("#eb-again", game);
        if (again) again.onclick = () => games.sequence();
      };
      draw();
    },
    tally() {
      const counts = Object.assign({}, data.counts || {});
      say(intro);
      const draw = () => {
        game.innerHTML = '<div class="eb-pics eb-count">'.concat(project.items.map((item, i) => '<button class="eb-pic" data-i="'.concat(i, '" aria-label="Add one: ').concat(esc(item), '">').concat(earlyPicture(item), '<b class="eb-num">').concat(counts[item] || 0, "</b><small>").concat(esc(item), "</small></button>")).join(""), '</div>\n          <button class="btn ghost small" id="eb-zero">').concat(icon("undo", 16), " Start from zero</button>");
        $$(".eb-pic", game).forEach((b) => b.onclick = () => {
          const item = project.items[Number(b.dataset.i)];
          counts[item] = (counts[item] || 0) + 1;
          data.counts = counts;
          save();
          Sfx.tap();
          say(String(counts[item]));
          draw();
          if (counts[item] === 5) setTimeout(() => say("Five! Great counting."), 500);
        });
        $("#eb-zero", game).onclick = () => {
          Object.keys(counts).forEach((k) => {
            counts[k] = 0;
          });
          data.counts = counts;
          save();
          draw();
        };
      };
      draw();
    },
    flashcards() {
      const cards = project.sample;
      const open = /* @__PURE__ */ new Set();
      say(intro);
      const draw = () => {
        game.innerHTML = '<div class="eb-pics eb-cards">'.concat(cards.map((card, i) => '<button class="eb-pic eb-flip'.concat(open.has(i) ? " open" : "", '" data-i="').concat(i, '" aria-label="').concat(esc(open.has(i) ? card.back : card.front), '">\n            ').concat(open.has(i) ? earlyPicture(card.back) : earlyPicture(card.front), "<small>").concat(esc(open.has(i) ? card.back : "?"), "</small></button>")).join(""), "</div>");
        $$(".eb-pic", game).forEach((b) => b.onclick = () => {
          const i = Number(b.dataset.i);
          if (open.has(i)) {
            open.delete(i);
            say(cards[i].front);
          } else {
            open.add(i);
            say(cards[i].back);
          }
          Sfx.tap();
          draw();
          if (open.size === cards.length) done();
        });
      };
      draw();
    },
    matching() {
      const pairs = project.sample;
      let round = 0;
      const ask = () => {
        const pair = pairs[round];
        return /^[a-z]$/i.test(String(pair.back).trim()) ? "Which picture starts with the sound ".concat(pair.back, "?") : "Find the ".concat(pair.front, ".");
      };
      const draw = () => {
        if (round >= pairs.length) {
          game.innerHTML = '<p class="eb-win">'.concat(icon("star", 28), ' You found them all!</p><button class="btn block" id="eb-again">Play again</button>');
          $("#eb-again", game).onclick = () => {
            round = 0;
            draw();
            say(ask());
          };
          return;
        }
        const pair = pairs[round];
        game.innerHTML = '<p class="eb-ask">'.concat(esc(ask())).concat(/^[a-z]$/i.test(String(pair.back).trim()) ? ' <b class="eb-letter-big">'.concat(esc(pair.back), "</b>") : "", '</p>\n          <div class="eb-pics">').concat(shuffle(pairs.map((_, i) => i)).map((i) => '<button class="eb-pic" data-i="'.concat(i, '" aria-label="').concat(esc(pairs[i].front), '">').concat(earlyPicture(pairs[i].front), "<small>").concat(esc(pairs[i].front), "</small></button>")).join(""), "</div>");
        $$(".eb-pic", game).forEach((b) => b.onclick = () => {
          const i = Number(b.dataset.i);
          if (i !== round) {
            b.classList.remove("shake");
            void b.offsetWidth;
            b.classList.add("shake");
            say("Try again. " + ask());
            return;
          }
          Sfx.good();
          say("Yes! " + pairs[i].front + ".");
          round++;
          if (round >= pairs.length) done();
          setTimeout(() => {
            draw();
            if (round < pairs.length) say(ask());
          }, 900);
        });
      };
      draw();
      say(ask());
    },
    quiz() {
      const rows = project.sample;
      let q = 0, stars = 0;
      const draw = () => {
        if (q >= rows.length) {
          game.innerHTML = '<p class="eb-win">'.concat(icon("star", 28), " ").concat(stars, " of ").concat(rows.length, ' stars</p><button class="btn block" id="eb-again">Play again</button>');
          $("#eb-again", game).onclick = () => {
            q = 0;
            stars = 0;
            draw();
            say(rows[0].question);
          };
          return;
        }
        const row = rows[q];
        game.innerHTML = '<p class="eb-ask">'.concat(esc(row.question), '</p>\n          <div class="eb-pics">').concat(row.options.map((o, i) => '<button class="eb-pic" data-i="'.concat(i, '" aria-label="').concat(esc(o), '">').concat(earlyPicture(o), "<small>").concat(esc(o), "</small></button>")).join(""), "</div>");
        $$(".eb-pic", game).forEach((b) => b.onclick = () => {
          const i = Number(b.dataset.i);
          $$(".eb-pic", game).forEach((x) => {
            x.disabled = true;
          });
          if (i === row.correct) {
            stars++;
            b.classList.add("right");
            Sfx.good();
            say("Yes! " + row.options[i]);
          } else {
            b.classList.add("wrong");
            $$(".eb-pic", game)[row.correct].classList.add("right");
            say("The answer is " + row.options[row.correct]);
          }
          q++;
          if (q >= rows.length) done();
          setTimeout(() => {
            draw();
            if (q < rows.length) say(rows[q].question);
          }, 1500);
        });
      };
      draw();
      say(rows[0].question);
    }
  };
  games[project.kind]();
  $("#eb-say", body).onclick = () => say(intro);
  $("#eb-how", body).onclick = () => say(howItWorks.map(([, text]) => text).join(". "));
  $$("[data-theme]", body).forEach((b) => b.onclick = () => {
    data.theme = b.dataset.theme;
    save();
    Sfx.tap();
    game.style.setProperty("--eb", data.theme);
    $$("[data-theme]", body).forEach((x) => {
      x.classList.toggle("on", x === b);
      x.setAttribute("aria-pressed", x === b);
    });
  });
  $$("[data-result]", body).forEach((b) => b.onclick = () => {
    data.result = b.dataset.result;
    save();
    $$("[data-result]", body).forEach((x) => x.classList.toggle("on", x === b));
    if (data.result === "worked") {
      note.textContent = "Great building! You made an app that works.";
      say(note.textContent);
      Sfx.good();
      try {
        markMission("lesson");
      } catch (e) {
      }
    } else {
      note.textContent = "Good checking. Show an adult what went wrong, then play again.";
      say(note.textContent);
    }
  });
}
