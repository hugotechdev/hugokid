HK.screens.g_balloons = (el, p) => {
  const kit = GK.frame(el, "balloons", { level: p.level });
  const total = kit.episode.items.length;
  let i = 0, firstTry = 0, missed = false, raf, items = [], ans = 0;
  const COLS = ["#F65B4F", "#1EA7F0", "#FFC20E", "#0FB394", "#7B61FF", "#FF8A3D"];
  const makeQ = () => {
    const item = kit.episode.items[i];
    const dots = kit.level === 1 ? Number(item.answer) : 0;
    return { text: item.text, ans: Number(item.answer), dots, say: dots ? "Count the stars. How many are there?" : item.say || item.text };
  };
  kit.body.innerHTML = '<div class="g-progress" id="pr"></div><div class="g-q" id="q"></div><div id="sky" style="flex:1;position:relative;overflow:hidden;background:transparent"></div>';
  const sky = $("#sky", el);
  let settled = false;
  let nextTimer;
  const next = () => {
    if (i >= total) {
      cancelAnimationFrame(raf);
      const s = firstTry >= total - 1 ? 3 : firstTry >= Math.ceil(total * 0.6) ? 2 : 1;
      return kit.finish({ stars: s, text: "Correct answers ".concat(firstTry, "/").concat(total) });
    }
    missed = false;
    settled = false;
    const q = makeQ();
    ans = q.ans;
    $("#pr", el).innerHTML = Array.from({ length: total }, (_, k) => '<i class="'.concat(k < i ? "done" : "", '"></i>')).join("");
    $("#q", el).innerHTML = q.dots ? '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:260px;color:var(--sun)">'.concat(Array.from({ length: q.dots }, () => '<svg width="30" height="30" viewBox="0 0 24 24" fill="#FFC20E" stroke="#D29E00" stroke-width="1.4"><path d="'.concat("M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.7l-5.3 2.9 1.1-6L3.4 9.5l6-.8z", '"/></svg>')).join(""), "</div>") : '<span style="font-size:20px">'.concat(esc(q.text), "</span>");
    speak(q.say);
    sky.innerHTML = "";
    items = [];
    const vals = numOpts(ans, 4, kit.g === 2 ? 6 : 3, kit.g === 0 ? 1 : 0).map((o) => +o.label);
    const W = sky.clientWidth, H = sky.clientHeight;
    vals.forEach((v, k) => {
      const b = document.createElement("button");
      const col = COLS[(i + k) % COLS.length];
      b.style.cssText = "position:absolute;border:0;background:none;padding:0;width:84px;height:118px;cursor:pointer";
      b.innerHTML = '<svg width="84" height="124" viewBox="0 0 84 124" style="overflow:visible"><defs><radialGradient id="balloon-'.concat(k, '" cx=".32" cy=".26" r=".9"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".18" stop-color="color-mix(in srgb, ').concat(col, ' 55%, #fff)"/><stop offset=".55" stop-color="').concat(col, '"/><stop offset="1" stop-color="color-mix(in srgb, ').concat(col, ' 55%, #000)"/></radialGradient></defs>\n        <path d="M42 90q-9 10 2 18t-3 16" stroke="#7d8aa6" stroke-width="1.6" fill="none"/>\n        <path d="M42 4C19 4 5 23 5 44c0 25 22 44 37 46 15-2 37-21 37-46C79 23 65 4 42 4z" fill="url(#balloon-').concat(k, ')"/>\n        <path d="M42 4C19 4 5 23 5 44c0 25 22 44 37 46 15-2 37-21 37-46C79 23 65 4 42 4z" fill="none" stroke="color-mix(in srgb, ').concat(col, ' 50%, #000)" stroke-opacity=".35" stroke-width="1.5"/>\n        <path d="M38 89l4 7 4-7z" fill="color-mix(in srgb, ').concat(col, ' 70%, #000)"/>\n        <ellipse cx="27" cy="24" rx="8" ry="13" fill="#fff" opacity=".55" transform="rotate(-24 27 24)"/><ellipse cx="60" cy="62" rx="4" ry="7" fill="#fff" opacity=".18" transform="rotate(30 60 62)"/>\n        <text x="42" y="56" text-anchor="middle" font-family="Outfit,Roboto,sans-serif" font-weight="900" font-size="').concat(String(v).length > 2 ? 24 : 32, '" fill="#fff" stroke="color-mix(in srgb, ').concat(col, ' 55%, #000)" stroke-width="1.2" paint-order="stroke">').concat(v, "</text></svg>");
      const it = { b, v, x: W / 4 * k + (W / 4 - 84) / 2, y: H * 0.3 + rnd(Math.max(40, H * 0.6)), sp: 30 + rnd(20) + kit.level * 3, wob: Math.random() * 6 };
      b.onclick = () => {
        if (kit.paused || kit.ended || settled || it.dead) return;
        if (v === ans) {
          settled = true;
          if (!missed) firstTry++;
          kit.addCoins(missed ? 1 : 3);
          Sfx.pop();
          Sfx.good();
          celebrateMascot(el, "pundamilia");
          speak("Correct!");
          FX.burstFrom($("svg", b), { n: 24, colors: [col, col, "#fff", "#FFC20E"], dist: 110, size: 12 });
          FX.flyCoin(b, missed ? 1 : 3);
          b.style.transition = "transform .12s, opacity .12s";
          b.style.transform += " scale(1.5)";
          b.style.opacity = "0";
          i++;
          nextTimer = setTimeout(next, 500);
        } else {
          missed = true;
          Sfx.pop();
          Sfx.bad();
          vibrate(60);
          FX.burstFrom($("svg", b), { n: 12, colors: [col, "#ffffffaa"], dist: 70, size: 9 });
          b.style.transition = "transform .15s, opacity .15s";
          b.style.transform += " scale(1.3)";
          b.style.opacity = "0";
          it.dead = true;
        }
      };
      if (kit.first && i === 0 && v === ans) {
        b.style.filter = "drop-shadow(0 0 10px #fff) drop-shadow(0 0 14px #FFC20E)";
        kit.afterTut.push(() => {
          toast("Example: tap the glowing balloon, it has the correct answer");
          speak("Tap the glowing balloon. It has the correct answer, " + ans);
        });
      }
      sky.appendChild(b);
      items.push(it);
    });
  };
  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1e3);
    last = t;
    if (!kit.paused) items.forEach((it) => {
      if (it.dead) return;
      it.y -= it.sp * dt;
      it.wob += dt * 2;
      if (it.y < -130) it.y = sky.clientHeight + 10;
      it.b.style.transform = "translate(".concat(it.x + Math.sin(it.wob) * 8, "px, ").concat(it.y, "px)");
    });
    raf = requestAnimationFrame(loop);
  };
  nextTimer = setTimeout(() => {
    next();
    raf = requestAnimationFrame(loop);
  }, 50);
  return () => {
    clearTimeout(nextTimer);
    cancelAnimationFrame(raf);
    kit.cleanup();
  };
};
HK.screens.g_letters = (el, p) => {
  const kit = GK.frame(el, "letters", { level: p.level });
  EpisodePlay.quiz(kit);
  return () => kit.cleanup();
};
HK.screens.g_memory = (el, p) => {
  const kit = GK.frame(el, "memory", { level: p.level });
  const pairsN = kit.episode.items.length;
  const cards = shuffle(kit.episode.items.flatMap((item, k) => [
    { k, html: esc(k === 0 ? item.context : item.text + " " + item.context), say: k === 0 ? item.context : item.text + " " + item.context },
    { k, html: esc(item.answer), say: item.answer }
  ]));
  const backArt = '<svg viewBox="0 0 60 60" width="46" height="46" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="#ffffff22"/><path d="M30 10l5.6 12.2 13.4 1.4-10 9 2.8 13.2L30 39l-11.8 6.8L21 32.6l-10-9 13.4-1.4z" fill="#FFC20E" stroke="#fff" stroke-width="2"/></svg>';
  kit.body.innerHTML = '<div class="g-q mem-q">Match each field clue to its answer.<small id="mem-moves">Moves 0</small></div>\n    <div class="mem-grid curriculum-memory flip-grid" style="grid-template-columns:repeat(2,1fr)">'.concat(cards.map((c, i) => '<button class="mem-card flip" data-i="'.concat(i, '" aria-label="Card ').concat(i + 1, '"><span class="face back">').concat(backArt, '</span><span class="face front" aria-hidden="true">').concat(c.html, "</span></button>")).join(""), "</div>");
  let open = [], moves = 0, done = 0, busy = false;
  $$(".mem-card", el).forEach((b) => b.onclick = () => {
    const i = +b.dataset.i, c = cards[i];
    if (busy || c.done || open.includes(i) || kit.ended || kit.paused) return;
    b.classList.add("open");
    b.setAttribute("aria-label", c.say);
    Sfx.flip();
    if (c.say) speak(c.say, c.lang);
    open.push(i);
    if (open.length === 2) {
      moves++;
      busy = true;
      $("#mem-moves", el).textContent = "Moves " + moves;
      const [a, d] = open;
      if (cards[a].k === cards[d].k) {
        setTimeout(() => {
          [a, d].forEach((x) => {
            cards[x].done = true;
            const n = $$(".mem-card", el)[x];
            n.classList.add("done");
            FX.burstFrom(n, { n: 12, dist: 70 });
          });
          Sfx.sparkle();
          FX.flyCoin($$(".mem-card", el)[d], 2);
          kit.addCoins(2);
          done++;
          open = [];
          busy = false;
          if (done === pairsN) {
            const s = moves <= pairsN + 2 ? 3 : moves <= pairsN * 2 ? 2 : 1;
            setTimeout(() => kit.finish({ stars: s, text: "Moves: ".concat(moves) }), 400);
          }
        }, 350);
      } else {
        setTimeout(() => {
          [a, d].forEach((x) => {
            const e = $$(".mem-card", el)[x];
            FX.shake(e);
            e.classList.remove("open");
            e.setAttribute("aria-label", "Card " + (x + 1));
          });
          Sfx.flip();
          open = [];
          busy = false;
        }, 900);
      }
    }
  });
  return () => kit.cleanup();
};
const ROBO_ART = {
  bot: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="rb-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7FD4FF"/><stop offset="1" stop-color="#1679C9"/></linearGradient><linearGradient id="rb-h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#E9F3FB"/><stop offset="1" stop-color="#A9BDD0"/></linearGradient></defs>\n    <ellipse cx="32" cy="58" rx="16" ry="4" fill="#0003"/><path d="M32 6v7" stroke="#5E6B80" stroke-width="2.5"/><circle cx="32" cy="5" r="3.4" fill="#F65B4F"/>\n    <rect x="14" y="12" width="36" height="24" rx="10" fill="url(#rb-h)" stroke="#5E6B80" stroke-width="1.5"/><rect x="18" y="16" width="28" height="15" rx="7" fill="#0D2461"/>\n    <circle cx="26" cy="23.5" r="3.6" fill="#7BE0FF"/><circle cx="38" cy="23.5" r="3.6" fill="#7BE0FF"/><circle cx="27" cy="22.5" r="1.2" fill="#fff"/><circle cx="39" cy="22.5" r="1.2" fill="#fff"/>\n    <rect x="17" y="37" width="30" height="16" rx="7" fill="url(#rb-b)" stroke="#0F5E9E" stroke-width="1.5"/><circle cx="32" cy="45" r="4" fill="#FFC20E" stroke="#B97A00" stroke-width="1.2"/>\n    <path d="M17 42h-5M47 42h5" stroke="#5E6B80" stroke-width="4" stroke-linecap="round"/><rect x="19" y="52" width="9" height="5" rx="2" fill="#2B3550"/><rect x="36" y="52" width="9" height="5" rx="2" fill="#2B3550"/></svg>',
  chest: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ch-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#C98A4B"/><stop offset="1" stop-color="#7A4A22"/></linearGradient></defs>\n    <ellipse cx="32" cy="56" rx="22" ry="4" fill="#0003"/><rect x="10" y="30" width="44" height="24" rx="4" fill="url(#ch-w)" stroke="#5A3414" stroke-width="1.5"/>\n    <path class="lid" d="M10 30c0-12 10-16 22-16s22 4 22 16z" fill="#B57638" stroke="#5A3414" stroke-width="1.5"/>\n    <path d="M10 30h44M21 14.6V54M43 14.6V54" stroke="#E8B23A" stroke-width="3"/><rect x="28" y="28" width="8" height="10" rx="2" fill="#FFD23F" stroke="#B97A00" stroke-width="1.2"/><circle cx="32" cy="33" r="1.4" fill="#5A3414"/></svg>',
  rock: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="rk" cx=".35" cy=".3" r=".8"><stop stop-color="#DAD4C8"/><stop offset=".6" stop-color="#8E887C"/><stop offset="1" stop-color="#4E4A43"/></radialGradient></defs>\n    <ellipse cx="32" cy="54" rx="24" ry="5" fill="#0003"/><path d="M8 52c-2-14 6-26 18-30 8-10 22-6 26 4 8 6 8 18 4 26z" fill="url(#rk)"/><path d="M30 24l4 10-3 8" stroke="#4E4A4366" stroke-width="2" fill="none"/>\n    <path d="M14 52c2-5 6-6 9-4M44 50c3-4 7-3 8 0" stroke="#6E9A3C" stroke-width="3" stroke-linecap="round" fill="none"/></svg>'
};
HK.screens.g_robot = (el, p) => {
  const kit = GK.frame(el, "robot", { level: p.level });
  const N = [4, 5, 6][kit.g];
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const ARROW = { up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
  const arrowSvg = (d, s = 22) => '<svg width="'.concat(s, '" height="').concat(s, '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">').concat(ARROW[d], "</svg>");
  let walls, start, goal, best;
  const bfs = () => {
    const q = [[start[0], start[1], 0]], seen = /* @__PURE__ */ new Set([start.join()]);
    while (q.length) {
      const [x, y, d] = q.shift();
      if (x === goal[0] && y === goal[1]) return d;
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = x + dx, ny = y + dy, k = nx + "," + ny;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || walls.has(k) || seen.has(k)) continue;
        seen.add(k);
        q.push([nx, ny, d + 1]);
      }
    }
    return -1;
  };
  for (let t = 0; t < 200; t++) {
    walls = /* @__PURE__ */ new Set();
    const wc = Math.floor(N * N * (0.12 + kit.level * 0.015));
    while (walls.size < wc) walls.add(rnd(N) + "," + rnd(N));
    start = [rnd(N), rnd(N)];
    goal = [rnd(N), rnd(N)];
    walls.delete(start.join());
    walls.delete(goal.join());
    best = bfs();
    if (best >= Math.min(N + kit.level / 2, N * 2 - 2)) break;
  }
  if (best < 1) {
    walls = /* @__PURE__ */ new Set();
    start = [0, 0];
    goal = [N - 1, N - 1];
    best = 2 * (N - 1);
  }
  let bot = start.slice(), prog = [], running = false, facing = 1;
  const trail = /* @__PURE__ */ new Set([start.join()]);
  const step = kit.g === 0;
  const maxCmd = kit.g === 2 ? best + 2 : 30;
  const size = Math.min(window.innerWidth - 32, 380);
  kit.body.innerHTML = '\n    <div class="g-q robo-q" style="font-size:17px;min-height:56px">'.concat(step ? "Take the robot to the treasure" : "Write the robot's path to the treasure", '</div>\n    <div class="robo-board" id="grid" style="width:').concat(size, "px;--n:").concat(N, '">\n      ').concat(Array.from({ length: N * N }, (_, i) => {
    const x = i % N, y = Math.floor(i / N), k = x + "," + y;
    return '<div class="robo-tile '.concat((x + y) % 2 ? "alt" : "", " ").concat(walls.has(k) ? "wall" : "", '" data-k="').concat(k, '">').concat(walls.has(k) ? ROBO_ART.rock : goal[0] === x && goal[1] === y ? '<span class="robo-chest">'.concat(ROBO_ART.chest, "</span>") : "", "</div>");
  }).join(""), '\n      <div class="robo-bot" id="bot">').concat(ROBO_ART.bot, "</div>\n    </div>\n    ").concat(step ? "" : '<div class="cmd-row robo-cmds" id="cmds"></div>', '\n    <div class="arrows robo-arrows">').concat(["left", "up", "down", "right"].map((d) => '<button class="icon-btn" data-d="'.concat(d, '" aria-label="').concat(d, '">').concat(arrowSvg(d, 30), "</button>")).join(""), "</div>\n    ").concat(step ? "" : '<div class="btn-row" style="padding:0 16px 16px"><button class="btn ghost" id="undo" aria-label="Undo">'.concat(icon("undo", 20), '</button><button class="btn ghost" id="clr" aria-label="Clear">').concat(icon("trash", 20), '</button><button class="btn" id="run" style="flex:2">').concat(icon("play", 20), " Run</button></div>"));
  speak(step ? "Take the robot to the treasure" : "Arrange the arrows to take the robot to the treasure");
  const botEl = $("#bot", el);
  const place = () => {
    botEl.style.transform = "translate(".concat(bot[0] * 100, "%, ").concat(bot[1] * 100, "%)");
    $("svg", botEl).style.transform = "scaleX(".concat(facing, ")");
    $$(".robo-tile", el).forEach((t) => t.classList.toggle("trail", trail.has(t.dataset.k) && !t.classList.contains("wall")));
  };
  const draw = () => {
    place();
    if (!step) $("#cmds", el).innerHTML = prog.length ? prog.map((d) => '<span class="cmd">'.concat(arrowSvg(d, 20), "</span>")).join("") : '<span class="muted" style="font-weight:800">Arrange the arrows, then tap Run'.concat(kit.g === 2 ? " (up to " + maxCmd + ")" : "", "</span>");
  };
  const bump = (d) => {
    const [dx, dy] = DIRS[d];
    botEl.animate([{ translate: "0 0" }, { translate: "".concat(dx * 14, "px ").concat(dy * 14, "px") }, { translate: "0 0" }], { duration: 260, easing: "ease-out" });
    Sfx.thud();
    vibrate(50);
  };
  const moveBot = (d) => {
    const [dx, dy] = DIRS[d];
    const nx = bot[0] + dx, ny = bot[1] + dy;
    if (dx) facing = dx;
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || walls.has(nx + "," + ny)) {
      place();
      return false;
    }
    bot = [nx, ny];
    trail.add(bot.join());
    return true;
  };
  const arrive = () => {
    const chest = $(".robo-chest", el);
    chest == null ? void 0 : chest.classList.add("open");
    Sfx.cheer();
    FX.burstFrom(chest, { n: 34, colors: ["#FFD23F", "#FFC20E", "#fff", "#7BE0FF"], dist: 130 });
    FX.flyCoin(chest, 5);
  };
  let stepMoves = 0;
  $$("[data-d]", el).forEach((b) => b.onclick = () => {
    if (running || kit.ended || kit.paused) return;
    const d = b.dataset.d;
    if (step) {
      if (!moveBot(d)) {
        bump(d);
        return;
      }
      Sfx.step();
      stepMoves++;
      draw();
      if (bot[0] !== goal[0] || bot[1] !== goal[1]) kit.curriculumProgress(stepMoves / Math.max(2, best));
      if (bot[0] === goal[0] && bot[1] === goal[1]) {
        arrive();
        kit.addCoins(5);
        setTimeout(() => kit.finish({ stars: stepMoves <= best + 1 ? 3 : stepMoves <= best + 4 ? 2 : 1, text: "Steps ".concat(stepMoves) }), 700);
      }
      return;
    }
    if (prog.length >= maxCmd) {
      toast("You reached the maximum number of arrows");
      return;
    }
    prog.push(d);
    Sfx.tap();
    draw();
  });
  if (!step) {
    $("#undo", el).onclick = () => {
      prog.pop();
      draw();
    };
    $("#clr", el).onclick = () => {
      prog = [];
      draw();
    };
    $("#run", el).onclick = async () => {
      if (running || kit.paused || !prog.length) return;
      running = true;
      bot = start.slice();
      facing = 1;
      trail.clear();
      trail.add(start.join());
      draw();
      const chips = $$("#cmds .cmd", el);
      for (let k = 0; k < prog.length; k++) {
        await new Promise((r) => setTimeout(r, 420));
        if (kit.ended) return;
        chips[k] && chips[k].classList.add("run");
        if (!moveBot(prog[k])) {
          bump(prog[k]);
          toast("Ouch! The robot bumped into something");
          speak("The robot crashed. Try again");
          break;
        }
        if (kit.ended) return;
        Sfx.step();
        place();
        if (bot[0] !== goal[0] || bot[1] !== goal[1]) await kit.curriculumProgress((k + 1) / Math.max(2, best));
        if (kit.ended) return;
        $$("#cmds .cmd", el).forEach((c, j) => j <= k && c.classList.add("run"));
        if (bot[0] === goal[0] && bot[1] === goal[1]) {
          arrive();
          kit.addCoins(5);
          await new Promise((r) => setTimeout(r, 700));
          return kit.finish({ stars: prog.length <= best ? 3 : prog.length <= best + 3 ? 2 : 1, text: "Arrows ".concat(prog.length) });
        }
      }
      await new Promise((r) => setTimeout(r, 600));
      if (!(bot[0] === goal[0] && bot[1] === goal[1])) {
        toast("You're not there yet. Fix the path");
      }
      bot = start.slice();
      facing = 1;
      trail.clear();
      trail.add(start.join());
      running = false;
      draw();
    };
  }
  draw();
  return () => kit.cleanup();
};
const FRUITS = [
  ["Mango", "#FFB020", "embe"],
  ["Orange", "#FF8A3D", "chungwa"],
  ["Banana", "#FFD93D", "ndizi"],
  ["Pineapple", "#E3B341", "nanasi"],
  ["Watermelon", "#3FB36B", "tikiti"],
  ["Avocado", "#5B8C2A", "parachichi"]
];
function fruitPic(f, s = 40) {
  return pic(f[2], s) || fruitSvg(f[1], s);
}
const picRow = (f, n, s = 30) => '<span class="pic-row">'.concat(Array.from({ length: n }, () => fruitPic(f, s)).join(""), "</span>");
function fruitSvg(col, s = 40) {
  return '<svg width="'.concat(s, '" height="').concat(s, '" viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="').concat(col, '"/><path d="M20 7q4-5 9-3-3 5-9 4z" fill="#3FA34D"/><ellipse cx="14" cy="17" rx="4" ry="6" fill="#fff" opacity=".35"/></svg>');
}
HK.screens.g_market = (el, p) => {
  const kit = GK.frame(el, "market", { level: p.level });
  const total = 6;
  if (kit.g === 1) {
    GK.quiz(kit, {
      total,
      make: () => {
        const [a, b] = shuffle(FRUITS.slice()).slice(0, 2);
        const pa = (1 + rnd(5)) * 100, pb = (1 + rnd(5)) * 100, na = 1 + rnd(kit.level < 4 ? 2 : 3), nb = rnd(3);
        const ans = pa * na + pb * nb;
        const fruitCount = (fruit, count) => {
          const name = T(fruit[0]).toLowerCase();
          return count + " " + name + (count === 1 ? "" : name === "mango" ? "es" : "s");
        };
        const purchase = fruitCount(a, na) + (nb ? " and " + fruitCount(b, nb) : "");
        const txt = "".concat(T(a[0]), ": TSh ").concat(pa, " each. ").concat(T(b[0]), ": TSh ").concat(pb, " each. The customer buys ").concat(purchase, ". What is the total?");
        const s = /* @__PURE__ */ new Set([ans]);
        while (s.size < 4) {
          const v = ans + (rnd(2) ? 1 : -1) * 100 * (1 + rnd(3));
          if (v > 0) s.add(v);
        }
        const tag = (f, pr) => '<span class="price-tag">'.concat(fruitPic(f, 46), "<span>").concat(esc(f[0]), "</span><b>").concat(pr, "/=</b></span>");
        const html = '<div class="market-q">\n            <div class="price-tags">'.concat(tag(a, pa)).concat(tag(b, pb), '</div>\n            <div class="buys"><small>The customer buys:</small>').concat(picRow(a, na)).concat(nb ? "<i>+</i>" + picRow(b, nb) : "", '</div>\n            <b class="q-ask">What is the total?</b></div>');
        return { html, say: txt, opts: shuffle([...s]).map((v) => ({ label: v + "/=", ok: v === ans, style: "font-size:22px" })) };
      }
    });
    return () => kit.cleanup();
  }
  let round = 0, good = 0;
  const NOTES = [[50, "#C9A227", true], [100, "#B8B8B8", true], [200, "#C47A3A", true], [500, "#3FA34D", false], [1e3, "#1EA7F0", false]];
  const next = () => {
    if (kit.ended) return;
    if (round >= total) return kit.finish({ stars: good >= total ? 3 : good >= total - 2 ? 2 : 1, text: "Customers served ".concat(good, "/").concat(total) });
    kit.curriculumProgress(good / total);
    round++;
    let settled = false;
    if (kit.g === 0 && kit.level <= 7) {
      const f = pick(FRUITS), n = 1 + rnd(Math.min(5, 2 + kit.level));
      let got = 0;
      kit.body.innerHTML = '<div class="g-progress">'.concat(Array.from({ length: total }, (_, k) => '<i class="'.concat(k < round - 1 ? "done" : "", '"></i>')).join(""), '</div>\n        <div class="g-q want-q"><div class="want-big">').concat(fruitPic(f, 64), "<b>&times; ").concat(n, "</b></div><span>Order: ").concat(n, " × ").concat(esc(T(f[0])), "</span>").concat(picRow(f, n, 26), '</div>\n        <div class="market-basket"><div id="bk2"></div><svg class="basket-front" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="weave" width="18" height="14" patternUnits="userSpaceOnUse"><rect width="18" height="14" fill="#C68A45"/><path d="M0 7h18M9 0v14" stroke="#8A5A2B" stroke-width="2.4"/><path d="M0 3.5h9M9 10.5h9" stroke="#E0A964" stroke-width="2"/></pattern></defs><path d="M6 8h288l-22 58H28z" fill="url(#weave)" stroke="#6B3E1A" stroke-width="3"/><path d="M2 4h296v10H2z" fill="#8A5A2B" rx="5"/></svg><span class="basket-label">Basket</span></div>\n        <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:6px 16px">').concat(Array.from({ length: 8 }, () => '<button class="ing fr" style="width:72px">'.concat(fruitPic(f, 46), "</button>")).join(""), '</div>\n        <div class="btn-row" style="padding:14px 16px"><button class="btn ghost" id="rs">').concat(icon("repeat", 20), ' Reset</button><button class="btn" id="give" style="flex:2">').concat(icon("check", 20), " Give to customer</button></div>");
      speak("The customer wants " + n + ". Choose the correct number of " + T(f[0]).toLowerCase() + ".");
      $$(".fr", el).forEach((b) => b.onclick = () => {
        if (got >= 9) return;
        got++;
        Sfx.tap();
        speak(String(got));
        const basket = $("#bk2", el), a = b.getBoundingClientRect(), t = basket.getBoundingClientRect(), box = el.getBoundingClientRect();
        if (!FX.reduced()) {
          const c = document.createElement("span");
          c.className = "fly-ing";
          c.innerHTML = fruitPic(f, 46);
          c.style.cssText = "left:".concat(a.left - box.left + a.width / 2 - 23, "px;top:").concat(a.top - box.top + 6, "px");
          el.appendChild(c);
          c.animate([{ transform: "translate(0,0)" }, { transform: "translate(".concat((t.left + t.width / 2 - a.left - a.width / 2) * 0.5, "px,").concat((t.top - a.top) * 0.5 - 60, "px) scale(1.1)"), offset: 0.5 }, { transform: "translate(".concat(t.left + t.width / 2 - a.left - a.width / 2, "px,").concat(t.top + 10 - a.top, "px) scale(.65)") }], { duration: 420, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
          setTimeout(() => c.remove(), 430);
        }
        setTimeout(() => {
          basket.insertAdjacentHTML("beforeend", '<span class="in-basket">'.concat(fruitPic(f, 34), "</span>"));
        }, FX.reduced() ? 0 : 400);
        b.style.visibility = "hidden";
      });
      $("#rs", el).onclick = () => {
        if (!settled) {
          round--;
          next();
        }
      };
      $("#give", el).onclick = () => {
        if (settled || kit.paused) return;
        if (got === n) {
          settled = true;
          good++;
          kit.addCoins(3);
          Sfx.good();
          FX.win($(".market-basket", el), 3);
          speak("Thank you! The customer is happy");
          setTimeout(next, 900);
        } else {
          Sfx.bad();
          FX.shake($(".market-basket", el));
          speak(got < n ? "Add more" : "You added too many");
          toast(got < n ? "Add more" : "You added too many");
        }
      };
      return;
    }
    const price = (2 + kit.level + rnd(12)) * 50;
    const paid = price < 500 ? rnd(2) ? 500 : 1e3 : price < 1e3 ? 1e3 : 2e3;
    const change = paid - price;
    let sum = 0;
    kit.body.innerHTML = '<div class="g-progress">'.concat(Array.from({ length: total }, (_, k) => '<i class="'.concat(k < round - 1 ? "done" : "", '"></i>')).join(""), '</div>\n      <div class="g-q" style="font-size:18px;line-height:1.4">Price: TSh ').concat(price, ". Paid: TSh ").concat(paid, '.<br>Give them their change.</div>\n      <div class="till"><div class="till-screen"><small>Change you give</small><b id="sum">0/=</b></div><div class="till-tray" id="tray"></div></div>\n      <div class="money-row">').concat(NOTES.map(([v, c, coin]) => '<button class="money '.concat(coin ? "coin" : "note", '" data-v="').concat(v, '" style="--m:').concat(c, '"><span>').concat(v, "</span></button>")).join(""), '</div>\n      <div class="btn-row" style="padding:16px"><button class="btn ghost" id="rs">').concat(icon("repeat", 20), ' Reset</button><button class="btn" id="give" style="flex:2">').concat(icon("check", 20), " Give change</button></div>");
    speak("The price is TSh ".concat(price, ". The customer paid TSh ").concat(paid, ". Give the correct change."));
    $$(".money", el).forEach((b) => b.onclick = () => {
      sum += +b.dataset.v;
      Sfx.coin();
      $("#sum", el).textContent = sum + "/=";
      FX.pop($("#sum", el), 1.1);
      const chip = b.cloneNode(true);
      chip.className += " in-tray";
      chip.disabled = true;
      chip.style.rotate = Math.random() * 16 - 8 + "deg";
      $("#tray", el).appendChild(chip);
    });
    $("#rs", el).onclick = () => {
      if (settled) return;
      sum = 0;
      $("#sum", el).textContent = "0/=";
      $("#tray", el).innerHTML = "";
    };
    $("#give", el).onclick = () => {
      if (settled || kit.paused) return;
      if (sum === change) {
        settled = true;
        good++;
        kit.addCoins(4);
        Sfx.good();
        FX.win($(".till", el), 4);
        speak("Correct! The change is " + change);
        setTimeout(next, 900);
      } else {
        Sfx.bad();
        FX.shake($(".till", el));
        toast(sum < change ? "Not enough change" : "Too much change");
      }
    };
  };
  next();
  return () => kit.cleanup();
};
const SHAPES = [
  ["Circle", '<circle cx="30" cy="30" r="24"/>', 0],
  ["Square", '<rect x="8" y="8" width="44" height="44" rx="3"/>', 4],
  ["Triangle", '<path d="M30 6l25 46H5z"/>', 3],
  ["Rectangle", '<rect x="4" y="16" width="52" height="28" rx="3"/>', 4],
  ["Star", '<path d="M30 5l7 16 17 1.5-13 11 4 17-15-9-15 9 4-17-13-11 17-1.5z"/>', 10],
  ["Heart", '<path d="M30 52S6 37 6 21a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 31-24 31z"/>', 0],
  ["Hexagon", '<path d="M30 5l22 12.5v25L30 55 8 42.5v-25z"/>', 6],
  ["Pentagon", '<path d="M30 5l24 18-9 29H15L6 23z"/>', 5],
  ["Diamond", '<path d="M30 4l22 26-22 26L8 30z"/>', 4]
];
const SHAPE_COLS = ["#F65B4F", "#1EA7F0", "#FFC20E", "#0FB394", "#7B61FF", "#FF8A3D", "#E0476B", "#14B8C9", "#0D2461"];
const shapeSvg = (sh, fill, s = 54, stroke) => '<svg width="'.concat(s, '" height="').concat(s, '" viewBox="0 0 60 60"><g fill="').concat(fill, '" ').concat(stroke ? 'stroke="'.concat(stroke, '" stroke-width="3" stroke-dasharray="5 4"') : "", ">").concat(sh[1], "</g></svg>");
let shape3dId = 0;
const shape3d = (sh, col, s = 54) => {
  const id = "sh3-" + ++shape3dId;
  return '<svg width="'.concat(s, '" height="').concat(s, '" viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="').concat(id, '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="color-mix(in srgb, ').concat(col, ' 55%, #fff)"/><stop offset=".45" stop-color="').concat(col, '"/><stop offset="1" stop-color="color-mix(in srgb, ').concat(col, ' 65%, #000)"/></linearGradient></defs>\n    <g transform="translate(0 2.5)" fill="color-mix(in srgb, ').concat(col, ' 55%, #000)" opacity=".85">').concat(sh[1], '</g><g fill="url(#').concat(id, ')" stroke="#ffffff70" stroke-width="1.5">').concat(sh[1], "</g></svg>");
};
HK.screens.g_shapes = (el, p) => {
  const kit = GK.frame(el, "shapes", { level: p.level });
  if (kit.episode.difficulty >= 3) {
    kit.episode.direct = true;
    EpisodePlay.quiz(kit);
    return () => kit.cleanup();
  }
  const n = kit.g === 0 ? Math.min(3 + Math.floor(kit.level / 3), 5) : Math.min(5 + Math.floor(kit.level / 3), 9);
  const set = shuffle(SHAPES.slice()).slice(0, n);
  const cols = set.map((_, k) => SHAPE_COLS[k % SHAPE_COLS.length]);
  const tray = shuffle(set.map((s, k) => k));
  let sel = null, placed = 0, misses = 0;
  kit.body.innerHTML = '<div class="g-q shape-q" style="font-size:18px">Drag each shape into its place</div>\n    <div class="shape-board">'.concat(set.map((s, k) => '<div class="shape-hole" data-k="'.concat(k, '" aria-label="').concat(esc(s[0]), ' space"><svg width="62" height="62" viewBox="0 0 60 60" aria-hidden="true"><g fill="#6B4423" opacity=".55">').concat(s[1], '</g><g fill="none" stroke="#3d2207" stroke-opacity=".35" stroke-width="2">').concat(s[1], "</g></svg></div>")).join(""), '</div>\n    <div class="shape-tray shape-tray-3d">').concat(tray.map((k) => '<button class="shape-pc shape-block" data-k="'.concat(k, '" aria-label="').concat(esc(set[k][0]), '">').concat(shape3d(set[k], cols[k], 56), "</button>")).join(""), "</div>");
  speak("Drag each shape into its place");
  const tryPlace = (k, hole) => {
    var _a;
    if (kit.paused || kit.ended || !hole || hole.classList.contains("filled")) return false;
    if (+hole.dataset.k === k) {
      hole.classList.add("filled");
      hole.innerHTML = shape3d(set[k], cols[k], 62);
      (_a = $('.shape-pc[data-k="'.concat(k, '"]'), el)) == null ? void 0 : _a.remove();
      sel = null;
      placed++;
      Sfx.build();
      FX.burstFrom(hole, { n: 14, colors: [cols[k], "#fff", "#FFC20E"], dist: 60 });
      FX.flyCoin(hole, 2);
      kit.addCoins(2);
      speak(set[k][0]);
      if (placed < n) kit.curriculumProgress(placed / n);
      if (placed === n) {
        Sfx.cheer();
        setTimeout(() => kit.finish({ stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1, text: "Mistakes: ".concat(misses) }), 500);
      }
      return true;
    }
    misses++;
    Sfx.bad();
    vibrate(50);
    FX.shake(hole);
    speak("No, try another");
    return false;
  };
  $$(".shape-pc", el).forEach((b) => {
    const k = +b.dataset.k;
    b.onclick = () => {
      $$(".shape-pc", el).forEach((x) => x.classList.remove("sel"));
      b.classList.add("sel");
      sel = k;
      Sfx.tap();
      speak(set[k][0]);
    };
    b.onpointerdown = (e) => {
      if (kit.paused || kit.ended) return;
      const r = b.getBoundingClientRect(), box = el.getBoundingClientRect();
      let ghost = null, moved = false;
      const move = (ev) => {
        if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
        if (!ghost) {
          moved = true;
          ghost = document.createElement("div");
          ghost.className = "shape-ghost";
          ghost.innerHTML = shape3d(set[k], cols[k], 70);
          el.appendChild(ghost);
          b.classList.add("dragging");
          Sfx.tap();
        }
        ghost.style.transform = "translate(".concat(ev.clientX - box.left - 35, "px, ").concat(ev.clientY - box.top - 35, "px) scale(1.12)");
        $$(".shape-hole", el).forEach((h) => {
          var _a;
          return h.classList.toggle("hover", h === ((_a = document.elementFromPoint(ev.clientX, ev.clientY)) == null ? void 0 : _a.closest(".shape-hole")));
        });
      };
      const up = (ev) => {
        var _a;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        $$(".shape-hole", el).forEach((h) => h.classList.remove("hover"));
        if (!ghost) return;
        ghost.remove();
        b.classList.remove("dragging");
        const hole = (_a = document.elementFromPoint(ev.clientX, ev.clientY)) == null ? void 0 : _a.closest(".shape-hole");
        if (hole) tryPlace(k, hole);
        b.onclick = null;
        setTimeout(() => {
          if (b.isConnected) b.onclick = () => {
            $$(".shape-pc", el).forEach((x) => x.classList.remove("sel"));
            b.classList.add("sel");
            sel = k;
            Sfx.tap();
            speak(set[k][0]);
          };
        }, 0);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      void r;
    };
  });
  $$(".shape-hole", el).forEach((h) => h.onclick = () => {
    if (sel != null) tryPlace(sel, h);
  });
  return () => kit.cleanup();
};
function matchesDoorWord(transcript, target) {
  const normal = (text) => String(text || "").toLowerCase().normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const expected = normal(target);
  const spoken = normal(transcript).replace(/^(?:um |uh |it is |it s |this is |the word is )+/, "");
  if (!expected || !spoken) return false;
  const answer = spoken.replace(/^(?:a|an|the) /, "");
  if (spoken === expected || answer === expected || answer.replace(/ /g, "") === expected.replace(/ /g, "")) return true;
  const variants = { colour: "color", grey: "gray", favourite: "favorite", centre: "center", metre: "meter", neighbour: "neighbor" };
  const canonical = (phrase) => phrase.split(" ").map((word) => variants[word] || word).join(" ");
  if (canonical(answer) === canonical(expected)) return true;
  const sounds = [
    ["one", "won", "1"],
    ["two", "too", "to", "2"],
    ["three", "3"],
    ["four", "for", "4"],
    ["five", "5"],
    ["six", "6"],
    ["seven", "7"],
    ["eight", "ate", "8"],
    ["nine", "9"],
    ["ten", "10"],
    ["blue", "blew"],
    ["red", "read"],
    ["sea", "see"],
    ["eye", "i"]
  ];
  return sounds.some((group) => group.includes(expected) && group.includes(answer));
}
HK.screens.g_speak = (el, p) => {
  var _a, _b;
  const kit = GK.frame(el, "speak", { level: p.level });
  const canListen = !!((_b = (_a = window.HugoNative) == null ? void 0 : _a.canListen) == null ? void 0 : _b.call(_a));
  const tasks = kit.episode.items;
  let step = 0, independent = 0, listening = false, attempts = 0, missed = false;
  const stop = () => {
    window.HK_onSpeech = null;
    listening = false;
  };
  function draw() {
    if (kit.ended) return;
    if (step === tasks.length) {
      const scored = tasks.filter((t) => t.format !== "writing").length;
      kit.finish({ stars: independent === scored ? 3 : independent > 0 ? 2 : 1, text: "Opened " + step + " doors" });
      return;
    }
    const item = tasks[step];
    const choices = item.choices ? shuffle(item.choices.slice()) : [];
    let opening = false;
    const advance = () => {
      if (kit.paused || kit.ended || opening) return;
      opening = true;
      stop();
      if (!missed && item.format !== "writing") independent++;
      kit.addCoins(missed ? 1 : 3);
      const door = $(".door-frame", el);
      door == null ? void 0 : door.classList.add("open");
      Sfx.sparkle();
      Sfx.whoosh();
      FX.burstFrom(door, { n: 26, colors: ["#FFE27A", "#FFC20E", "#fff"], dist: 120 });
      FX.flyCoin(door, missed ? 1 : 3);
      setTimeout(() => {
        step++;
        missed = false;
        attempts = 0;
        draw();
      }, FX.reduced() ? 200 : 900);
    };
    const doorArt = '<div class="door-frame" aria-hidden="true"><div class="door-light">'.concat(icon("star", 34), '</div><div class="door-leaf"><i class="knob"></i><span class="door-lock">').concat(icon("lock", 22), "</span></div></div>");
    kit.body.innerHTML = "".concat(doorArt, '<div class="card episode-door"><span class="chip-tag">Door ').concat(step + 1, " of ").concat(tasks.length, '</span>\n      <div class="episode-kicker">').concat(icon("lock", 28), " ").concat(esc(kit.episode.topic), "</div>\n      <p>").concat(esc(item.context || ""), "</p><h2>").concat(esc(item.text), '</h2>\n      <button class="btn small ghost" id="hear">Listen to clue</button>\n      ').concat(item.format === "writing" ? EpisodePlay.draftForm("Read your sentence aloud before opening this door.") : '<div class="skill-choices '.concat(kit.episode.early ? "pic-choices" : "", '">').concat(choices.map((choice, i) => '<button class="btn ghost word-opt" data-k="'.concat(i, '" aria-label="').concat(esc(choice), '">').concat(kit.episode.early && hasPic(choice) ? pic(choice, 64) : "", "<span>").concat(esc(choice), "</span></button>")).join(""), "</div>\n        ").concat(canListen ? '<button class="btn small" id="mic">Say the answer</button>' : "", '<p id="heard" aria-live="polite"></p>'), "</div>");
    $("#hear", el).onclick = () => speak(item.say || [item.context, item.text].filter(Boolean).join(" "));
    if (item.format === "writing") return EpisodePlay.draft(kit.body, advance);
    const feedback = $("#heard", el);
    $$(".word-opt", el).forEach((btn) => btn.onclick = () => {
      if (kit.paused || kit.ended) return;
      if (choices[+btn.dataset.k] === item.answer) {
        btn.classList.add("ok");
        advance();
      } else {
        missed = true;
        btn.disabled = true;
        Sfx.bad();
        FX.shake(btn);
        FX.shake($(".door-leaf", el));
        feedback.textContent = "Try another answer.";
      }
    });
    const mic = $("#mic", el);
    if (!mic) return;
    mic.onclick = () => {
      var _a2;
      if (listening || kit.paused || kit.ended) return;
      listening = true;
      if (typeof Voice !== "undefined") Voice.stop();
      (_a2 = HugoNative.stopSpeaking) == null ? void 0 : _a2.call(HugoNative);
      mic.disabled = true;
      feedback.textContent = "Listening…";
      window.HK_onSpeech = (result) => {
        if (!listening || !el.isConnected) return;
        stop();
        mic.disabled = false;
        if (Array.isArray(result) && result.some((value) => matchesDoorWord(value, item.answer))) return advance();
        attempts++;
        missed = true;
        feedback.textContent = "Say it again or tap the answer.";
      };
      HugoNative.listen(attempts < 2 ? "en-TZ" : "en-GB");
    };
  }
  draw();
  return () => {
    stop();
    kit.cleanup();
  };
};
HK.screens.g_faith = (el, p) => {
  const kit = GK.frame(el, "faith", { level: p.level });
  EpisodePlay.quiz(kit);
  return () => kit.cleanup();
};
