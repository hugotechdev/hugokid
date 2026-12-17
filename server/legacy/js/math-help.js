const MathHelp = /* @__PURE__ */ (() => {
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const MAX_DOTS = 20;
  function tier(child) {
    const g = child ? ageGroup(child) : "adventurer";
    return g === "explorer" ? "early" : g === "master" ? "older" : "middle";
  }
  const num = (s) => {
    if (s == null) return NaN;
    const d = String(s).match(/-?\d+/);
    if (d) return +d[0];
    const w = String(s).toLowerCase().match(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/);
    return w ? WORDS.indexOf(w[1]) : NaN;
  };
  const wordNums = (s) => (String(s).toLowerCase().match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g) || []).map((w) => WORDS.indexOf(w));
  function objectOf(answer) {
    const m = String(answer).match(/^\s*\w+\s+([a-z]+)/i);
    if (!m) return "";
    let w = m[1].toLowerCase();
    w = w.endsWith("oes") ? w.slice(0, -2) : w.endsWith("ies") ? w.slice(0, -3) + "y" : w.endsWith("s") ? w.slice(0, -1) : w;
    const cap = w.charAt(0).toUpperCase() + w.slice(1);
    return typeof hasPic === "function" && hasPic(cap) ? cap : "";
  }
  function things(n, obj, cls = "") {
    n = Math.max(0, Math.min(MAX_DOTS, n));
    const one = obj ? pic(obj, 40) : '<i class="mh-dot"></i>';
    return '<span class="mh-things '.concat(cls, '">').concat(Array.from({ length: n }, (_, i) => '<span class="mh-thing" style="--i:'.concat(i, '">').concat(one, "</span>")).join(""), "</span>");
  }
  const groups = (g, e, obj) => '<span class="mh-groups">'.concat(Array.from({ length: Math.min(g, 10) }, () => '<span class="mh-group">'.concat(things(e, obj), "</span>")).join(""), "</span>");
  const line = (from, to, mark) => {
    const cells = [];
    for (let v = from; v <= to; v++) cells.push('<span class="mh-tick '.concat(v === mark ? "on" : "", '">').concat(v, "</span>"));
    return '<span class="mh-line">'.concat(cells.join(""), "</span>");
  };
  const eq = (s) => '<span class="mh-eq">'.concat(esc(s), "</span>");
  const step = (html, say) => ({ html, say: say || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() });
  const countSay = (from, to) => {
    const r = [];
    for (let v = from; v <= to && r.length < 20; v++) r.push(v);
    return r.join(", ");
  };
  const tens = (n) => Math.floor(n / 10) * 10;
  function add(a, b, t, obj) {
    const c = a + b;
    if (t === "early" || c <= 10 && t !== "older") return [
      step("".concat(things(a, obj), ' <b class="mh-op">+</b> ').concat(things(b, obj, "mh-new")), "Here are ".concat(a, ". Here are ").concat(b, " more.")),
      step("".concat(things(c, obj, "mh-count")), "Let us count them all together: ".concat(countSay(1, c), ".")),
      step(eq("".concat(a, " + ").concat(b, " = ").concat(c)), "".concat(a, " plus ").concat(b, " makes ").concat(c, "."))
    ];
    const big = Math.max(a, b), small = Math.min(a, b);
    if (c > 10 && c <= 20 && big < 10) return [
      step("Make a ten first. ".concat(big, " needs ").concat(10 - big, " more to make 10.")),
      step("".concat(eq("".concat(big, " + ").concat(10 - big, " = 10")), " and ").concat(small, " − ").concat(10 - big, " = ").concat(small - (10 - big), " is left."), "".concat(big, " plus ").concat(10 - big, " makes 10, and ").concat(small - (10 - big), " is left over.")),
      step("".concat(eq("10 + ".concat(small - (10 - big), " = ").concat(c))), "10 plus ".concat(small - (10 - big), " is ").concat(c, "."))
    ];
    if (c <= 20 && big >= 10 && small < 10 && t !== "early") return [
      step("Split ".concat(big, " into ").concat(eq("10 + ".concat(big - 10))), "".concat(big, " is 10 and ").concat(big - 10, ".")),
      step("Add the ones: ".concat(eq("".concat(big - 10, " + ").concat(small, " = ").concat(big - 10 + small)))),
      step("Add the ten: ".concat(eq("10 + ".concat(big - 10 + small, " = ").concat(c))), "10 plus ".concat(big - 10 + small, " is ").concat(c, "."))
    ];
    if (t === "middle" && b < 10) return [
      step("Start at the bigger number: <b>".concat(Math.max(a, b), "</b>"), "Start at the bigger number, ".concat(Math.max(a, b), ".")),
      step(line(Math.max(a, b), c, c), "Count on ".concat(Math.min(a, b), " more: ").concat(countSay(Math.max(a, b) + 1, c), ".")),
      step(eq("".concat(a, " + ").concat(b, " = ").concat(c)), "So ".concat(a, " plus ").concat(b, " is ").concat(c, "."))
    ];
    if (t === "middle") return [
      step("Split into tens and ones: ".concat(eq("".concat(a, " = ").concat(tens(a), " + ").concat(a % 10)), " ").concat(eq("".concat(b, " = ").concat(tens(b), " + ").concat(b % 10)))),
      step("Add the tens: ".concat(eq("".concat(tens(a), " + ").concat(tens(b), " = ").concat(tens(a) + tens(b))))),
      step("Add the ones: ".concat(eq("".concat(a % 10, " + ").concat(b % 10, " = ").concat(a % 10 + b % 10)))),
      step("Put them together: ".concat(eq("".concat(tens(a) + tens(b), " + ").concat(a % 10 + b % 10, " = ").concat(c))))
    ];
    const o = a % 10 + b % 10;
    return [
      step('Write them in columns, ones under ones.<span class="mh-col"><span>'.concat(a, "</span><span>+ ").concat(b, "</span></span>"), "Write ".concat(a, " and ").concat(b, " in columns, ones under ones.")),
      step("Ones: ".concat(eq("".concat(a % 10, " + ").concat(b % 10, " = ").concat(o)), " ").concat(o >= 10 ? "write <b>".concat(o % 10, "</b>, carry <b>1</b> ten") : "write <b>".concat(o, "</b>"))),
      step("Tens: ".concat(eq("".concat(Math.floor(a / 10), " + ").concat(Math.floor(b / 10)).concat(o >= 10 ? " + 1" : "", " = ").concat(Math.floor(c / 10))))),
      step("Answer: ".concat(eq("".concat(a, " + ").concat(b, " = ").concat(c))))
    ];
  }
  function sub(a, b, t, obj) {
    const c = a - b;
    if (t === "early" || a <= 10 && t !== "older") return [
      step(things(a, obj), "Here are ".concat(a, ".")),
      step('<span class="mh-things">'.concat(Array.from({ length: Math.min(a, MAX_DOTS) }, (_, i) => '<span class="mh-thing '.concat(i >= c ? "gone" : "", '" style="--i:').concat(i, '">').concat(obj ? pic(obj, 40) : '<i class="mh-dot"></i>', "</span>")).join(""), "</span>"), "Take away ".concat(b, ". Watch them go.")),
      step(things(c, obj, "mh-count"), "Count what is left: ".concat(countSay(1, c) || "none", ".")),
      step(eq("".concat(a, " − ").concat(b, " = ").concat(c)), "".concat(a, " take away ").concat(b, " leaves ").concat(c, "."))
    ];
    if (t === "middle" && b < 10) return [
      step("Start at <b>".concat(a, "</b> and count back ").concat(b, ".")),
      step(line(c, a, c), "Count back: ".concat(Array.from({ length: b }, (_, i) => a - i - 1).join(", "), ".")),
      step(eq("".concat(a, " − ").concat(b, " = ").concat(c)), "So ".concat(a, " minus ").concat(b, " is ").concat(c, "."))
    ];
    if (t === "middle") return [
      step("Take away the tens first: ".concat(eq("".concat(a, " − ").concat(tens(b), " = ").concat(a - tens(b))))),
      step("Then take away the ones: ".concat(eq("".concat(a - tens(b), " − ").concat(b % 10, " = ").concat(c)))),
      step("Answer: ".concat(eq("".concat(a, " − ").concat(b, " = ").concat(c))))
    ];
    const borrow = a % 10 < b % 10;
    return [
      step('Write them in columns, ones under ones.<span class="mh-col"><span>'.concat(a, "</span><span>− ").concat(b, "</span></span>"), "Write ".concat(a, " and ").concat(b, " in columns, ones under ones.")),
      step(borrow ? "Ones: ".concat(a % 10, " is smaller than ").concat(b % 10, ", so borrow 1 ten. ").concat(eq("".concat(a % 10 + 10, " − ").concat(b % 10, " = ").concat(a % 10 + 10 - b % 10))) : "Ones: ".concat(eq("".concat(a % 10, " − ").concat(b % 10, " = ").concat(a % 10 - b % 10)))),
      step("Tens: ".concat(eq("".concat(Math.floor(a / 10)).concat(borrow ? " − 1" : "").concat(b >= 10 ? " − " + Math.floor(b / 10) : "", " = ").concat(Math.floor(c / 10))))),
      step("Answer: ".concat(eq("".concat(a, " − ").concat(b, " = ").concat(c))))
    ];
  }
  function mul(g, e, t, obj) {
    const c = g * e;
    if (t === "early" || t === "middle" && c <= 20) return [
      step(groups(g, e, obj), "".concat(g, " groups. Each group has ").concat(e, ".")),
      step(things(c, obj, "mh-count"), "Count them all: ".concat(countSay(1, c), ".")),
      step(eq("".concat(g, " × ").concat(e, " = ").concat(c)), "".concat(g, " groups of ").concat(e, " make ").concat(c, "."))
    ];
    if (t === "middle") return [
      step("".concat(g, " × ").concat(e, " means ").concat(g, " groups of ").concat(e, ".")),
      step("Count in ".concat(e, "s: <b>").concat(Array.from({ length: g }, (_, i) => e * (i + 1)).join(", "), "</b>"), "Count in ".concat(e, "s: ").concat(Array.from({ length: g }, (_, i) => e * (i + 1)).join(", "), ".")),
      step(eq("".concat(g, " × ").concat(e, " = ").concat(c)))
    ];
    const big = Math.max(g, e), small = Math.min(g, e);
    if (big > 5) return [
      step("Split ".concat(big, " into 5 and ").concat(big - 5, ".")),
      step("".concat(eq("".concat(small, " × 5 = ").concat(small * 5)), " ").concat(eq("".concat(small, " × ").concat(big - 5, " = ").concat(small * (big - 5))))),
      step("Add them: ".concat(eq("".concat(small * 5, " + ").concat(small * (big - 5), " = ").concat(c))))
    ];
    return [
      step("Count in ".concat(big, "s, ").concat(small, " times: <b>").concat(Array.from({ length: small }, (_, i) => big * (i + 1)).join(", "), "</b>")),
      step(eq("".concat(g, " × ").concat(e, " = ").concat(c)))
    ];
  }
  function div(total, parts, t, obj, groupsOfSize = false) {
    const c = total / parts;
    if (!Number.isInteger(c)) return null;
    if (t === "early" || t === "middle" && total <= 20) return [
      step(things(total, obj), "Here are ".concat(total, ".")),
      step(groups(parts, c, obj), groupsOfSize ? "Make groups of ".concat(parts, ". There are ").concat(c, " groups.") : "Share them into ".concat(parts, " equal groups, one at a time.")),
      step(eq("".concat(total, " ÷ ").concat(parts, " = ").concat(c)), groupsOfSize ? "".concat(c, " groups of ").concat(parts, ".") : "Each group gets ".concat(c, "."))
    ];
    if (t === "middle") return [
      step("Count in ".concat(parts, "s until you reach ").concat(total, ": <b>").concat(Array.from({ length: c }, (_, i) => parts * (i + 1)).join(", "), "</b>"), "Count in ".concat(parts, "s until you reach ").concat(total, ": ").concat(Array.from({ length: c }, (_, i) => parts * (i + 1)).join(", "), ".")),
      step("How many jumps? <b>".concat(c, "</b>"), "That is ".concat(c, " jumps.")),
      step(eq("".concat(total, " ÷ ").concat(parts, " = ").concat(c)))
    ];
    return [
      step("Division undoes multiplication. Ask: ".concat(eq("".concat(parts, " × ? = ").concat(total))), "Ask yourself: ".concat(parts, " times what makes ").concat(total, "?")),
      step("You know ".concat(eq("".concat(parts, " × ").concat(c, " = ").concat(total)))),
      step("So ".concat(eq("".concat(total, " ÷ ").concat(parts, " = ").concat(c))))
    ];
  }
  function fraction(n, d, whole, t) {
    const part = whole / d;
    if (!Number.isInteger(part)) return null;
    const name = { 2: "halves", 3: "thirds", 4: "quarters", 5: "fifths", 10: "tenths" }[d] || "parts";
    const steps = t === "older" ? [
      step("".concat(n, "/").concat(d, " of ").concat(whole, ": divide by the bottom number. ").concat(eq("".concat(whole, " ÷ ").concat(d, " = ").concat(part))), "Divide ".concat(whole, " by ").concat(d, ". That is ").concat(part, ".")),
      step("Multiply by the top number. ".concat(eq("".concat(part, " × ").concat(n, " = ").concat(part * n))), "Multiply by ".concat(n, ". That is ").concat(part * n, "."))
    ] : [
      step("Share ".concat(whole, " into ").concat(d, " equal parts (").concat(name, ").").concat(whole <= MAX_DOTS ? groups(d, part, "") : ""), "Share ".concat(whole, " into ").concat(d, " equal parts.")),
      step("Each part is ".concat(eq("".concat(whole, " ÷ ").concat(d, " = ").concat(part))), "Each part is ".concat(part, "."))
    ];
    if (t !== "older" && n > 1) steps.push(step("Take ".concat(n, " parts: ").concat(eq("".concat(Array(n).fill(part).join(" + "), " = ").concat(part * n))), "Take ".concat(n, " parts: ").concat(part * n, ".")));
    steps.push(step("So ".concat(n, "/").concat(d, " of ").concat(whole, " is <b>").concat(part * n, "</b>.")));
    return steps;
  }
  function explain(text, answer, t, choices = []) {
    const s = String(text).replace(/−/g, "-").replace(/\s+/g, " ");
    const low = s.toLowerCase();
    if (t === "early" && Math.max(0, ...(s.match(/\d+/g) || []).map(Number)) > MAX_DOTS) t = "middle";
    const ans = num(answer);
    const obj = objectOf(answer);
    let m;
    if (m = s.match(/(\d+)\s*\+\s*□\s*=\s*(\d+)/)) {
      const a = +m[1], c = +m[2];
      return [step("Think: what do we add to ".concat(a, " to make ").concat(c, "?")), step("Count up from ".concat(a, " to ").concat(c, ", or take away: ").concat(eq("".concat(c, " − ").concat(a, " = ").concat(c - a)))), step(eq("".concat(a, " + ").concat(c - a, " = ").concat(c)))];
    }
    if (m = s.match(/(\d+)\s*\/\s*(\d+)\s+of\s+(\d+)/)) return fraction(+m[1], +m[2], +m[3], t);
    if (m = low.match(/(one|two|three) (half|halves|third|thirds|quarter|quarters) of (\d+)/)) return fraction(WORDS.indexOf(m[1]), m[2].startsWith("half") ? 2 : m[2].startsWith("third") ? 3 : 4, +m[3], t);
    if (m = low.match(/a basket has (\d+) mangoes\. someone adds (\d+) and shares 1/)) {
      const a = +m[1], b = +m[2];
      return [...add(a, b, t, ""), step("Then 1 is shared away: ".concat(eq("".concat(a + b, " − 1 = ").concat(a + b - 1))))];
    }
    if (m = low.match(/(\d+) tables with (\d+) chairs/)) {
      const g = +m[1] + 1, e = +m[2];
      return [step("One more table makes ".concat(eq("".concat(m[1], " + 1 = ").concat(g)), " tables.")), ...mul(g, e, t, "")];
    }
    if (m = low.match(/(\d+) counters are shared equally among (\d+)/)) return div(+m[1], +m[2], t, "");
    if (m = low.match(/how many groups of (\d+) can you make with (\d+)/)) return div(+m[2], +m[1], t, "", true);
    if (m = low.match(/(\d+) groups of (\d+)/)) return mul(+m[1], +m[2], t, "");
    if (m = low.match(/centimetres are in (\d+) metre/)) return [step("1 metre = 100 centimetres."), step("".concat(m[1], " metres: ").concat(eq("".concat(m[1], " × 100 = ").concat(m[1] * 100))), "".concat(m[1], " times 100 is ").concat(m[1] * 100, "."))];
    if (m = low.match(/comes after (\d+)/)) {
      const n = +m[1];
      return [step(line(Math.max(0, n - 2), n + 2, n + 1), "On the number line, after ".concat(n, " comes ").concat(n + 1, ".")), step("One more than ".concat(n, " is <b>").concat(n + 1, "</b>."))];
    }
    if (m = low.match(/just before (\d+)/)) {
      const n = +m[1];
      return [step(line(Math.max(0, n - 3), n + 1, n - 1), "On the number line, just before ".concat(n, " is ").concat(n - 1, ".")), step("One less than ".concat(n, " is <b>").concat(n - 1, "</b>."))];
    }
    if (m = low.match(/(\d+) tens and (\d+) ones/)) {
      const a = +m[1], b = +m[2];
      return [step("".concat(a, " tens = ").concat(eq("".concat(a, " × 10 = ").concat(a * 10)))), step("Add ".concat(b, " ones: ").concat(eq("".concat(a * 10, " + ").concat(b, " = ").concat(a * 10 + b))))];
    }
    if ((m = low.match(/greater than (\d+)/)) && !isNaN(ans)) {
      const n = +m[1];
      return [step("Look at the tens first, then the ones."), step(line(n - 1, ans + 1, ans), "".concat(ans, " is further along the number line than ").concat(n, ", so ").concat(ans, " is greater."))];
    }
    if (m = s.match(/(\d+)\s*\+\s*(\d+)/)) return add(+m[1], +m[2], t, obj);
    if (m = s.match(/(\d+)\s*-\s*(\d+)/)) return sub(+m[1], +m[2], t, obj);
    if (m = s.match(/(\d+)\s*[×x]\s*(\d+)/)) return mul(+m[1], +m[2], t, obj);
    if (m = s.match(/(\d+)\s*÷\s*(\d+)/)) return div(+m[1], +m[2], t, obj);
    const ws = wordNums(low.replace(/\btap\b.*$/, ""));
    if (/plates\. each plate has/.test(low) && ws.length >= 2) return mul(ws[0], ws[1], t, obj);
    if (/share .* between two/.test(low) && ws.length) return div(ws[0], 2, t, obj);
    if (/(eats|take away|gave|fell out|left)/.test(low) && ws.length >= 2) return sub(ws[0], ws[1], t, obj);
    if (/(more|in all|the other)/.test(low) && ws.length >= 2) return add(ws[0], ws[1], t, obj);
    if (!isNaN(ans) && ans <= MAX_DOTS) return [step(things(ans, obj, "mh-count"), "Let us count together: ".concat(countSay(1, ans), ". That is ").concat(ans, "."))];
    if ((m = low.match(/\b(biggest|smallest|tallest|taller|shortest|longest|heaviest|lightest|fastest|slowest|oldest|youngest)\b/)) && choices.length) {
      const word = m[1] === "taller" ? "tallest" : m[1];
      const card = (c) => '<span class="mh-pick '.concat(c === answer ? "on" : "", '">').concat(typeof hasPic === "function" && hasPic(c) ? pic(c, 56) : "", "<b>").concat(esc(c), "</b></span>");
      return [
        step('<span class="mh-picks">'.concat(choices.map(card).join(""), "</span>"), "Look at each one: ".concat(choices.join(", "), ".")),
        step("Think about them in real life. Which one is the <b>".concat(word, "</b>?")),
        step('<span class="mh-picks">'.concat(card(answer), "</span>"), "The ".concat(answer.toLowerCase(), " is the ").concat(word, "."))
      ];
    }
    return null;
  }
  function show(host, steps, { onDone } = {}) {
    var _a;
    (_a = host.querySelector(".mh-panel")) == null ? void 0 : _a.remove();
    const box = document.createElement("section");
    box.className = "mh-panel";
    box.setAttribute("aria-live", "polite");
    box.innerHTML = '<div class="mh-head">'.concat(mascot("nuru", 54), '<h3>Let me show you how</h3></div><ol class="mh-steps"></ol>\n      <div class="mh-actions"><button class="btn small ghost" id="mh-again">').concat(icon("repeat", 18), ' Show again</button><button class="btn small" id="mh-ok" disabled>').concat(icon("check", 18), " Now I try</button></div>");
    host.appendChild(box);
    const list = box.querySelector(".mh-steps");
    let k = 0, timer = 0;
    const next = () => {
      if (!box.isConnected) return;
      if (k >= steps.length) {
        box.querySelector("#mh-ok").disabled = false;
        return;
      }
      const s = steps[k++];
      list.insertAdjacentHTML("beforeend", '<li class="mh-step">'.concat(s.html, "</li>"));
      list.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
      speak(s.say, "en-TZ");
      timer = setTimeout(next, Math.max(2400, Math.min(7e3, s.say.length * 75)));
    };
    box.querySelector("#mh-again").onclick = () => {
      clearTimeout(timer);
      list.innerHTML = "";
      k = 0;
      box.querySelector("#mh-ok").disabled = true;
      next();
    };
    box.querySelector("#mh-ok").onclick = () => {
      clearTimeout(timer);
      Sfx.tap();
      box.classList.add("done");
      speak("Now you try. Tap the right answer.", "en-TZ");
      onDone && onDone();
    };
    box.scrollIntoView({ block: "nearest", behavior: "smooth" });
    next();
    return box;
  }
  return { tier, explain, show };
})();
