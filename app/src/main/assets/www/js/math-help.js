/* After two wrong answers on a maths question, Nuru shows how to solve it.
   The method matches the child's level:
   - early  (age 3-5):   real objects or dots, counted out loud, no reading needed
   - middle (age 6-9):   count on, count back, tens and ones, skip counting
   - older  (age 10-12): column steps, known facts, inverse operations
   Each step appears in turn and is read aloud; the child then answers the question again. */
const MathHelp = (() => {
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const MAX_DOTS = 20;

  function tier(child) {
    const g = child ? ageGroup(child) : 'adventurer';
    return g === 'explorer' ? 'early' : g === 'master' ? 'older' : 'middle';
  }

  const num = s => {
    if (s == null) return NaN;
    const d = String(s).match(/-?\d+/);
    if (d) return +d[0];
    const w = String(s).toLowerCase().match(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/);
    return w ? WORDS.indexOf(w[1]) : NaN;
  };
  const wordNums = s => (String(s).toLowerCase().match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g) || []).map(w => WORDS.indexOf(w));

  /* The thing being counted, for picture steps: "Three mangoes" -> "Mango". */
  function objectOf(answer) {
    const m = String(answer).match(/^\s*\w+\s+([a-z]+)/i);
    if (!m) return '';
    let w = m[1].toLowerCase();
    w = w.endsWith('oes') ? w.slice(0, -2) : w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.endsWith('s') ? w.slice(0, -1) : w;
    const cap = w.charAt(0).toUpperCase() + w.slice(1);
    return typeof hasPic === 'function' && hasPic(cap) ? cap : '';
  }

  /* ---------- small visuals ---------- */
  function things(n, obj, cls = '') {
    n = Math.max(0, Math.min(MAX_DOTS, n));
    const one = obj ? pic(obj, 40) : '<i class="mh-dot"></i>';
    return `<span class="mh-things ${cls}">${Array.from({ length: n }, (_, i) => `<span class="mh-thing" style="--i:${i}">${one}</span>`).join('')}</span>`;
  }
  const groups = (g, e, obj) => `<span class="mh-groups">${Array.from({ length: Math.min(g, 10) }, () => `<span class="mh-group">${things(e, obj)}</span>`).join('')}</span>`;
  const line = (from, to, mark) => {
    const cells = [];
    for (let v = from; v <= to; v++) cells.push(`<span class="mh-tick ${v === mark ? 'on' : ''}">${v}</span>`);
    return `<span class="mh-line">${cells.join('')}</span>`;
  };
  const eq = s => `<span class="mh-eq">${esc(s)}</span>`;
  const step = (html, say) => ({ html, say: say || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() });
  const countSay = (from, to) => { const r = []; for (let v = from; v <= to && r.length < 20; v++) r.push(v); return r.join(', '); };
  const tens = n => Math.floor(n / 10) * 10;

  /* ---------- methods ---------- */
  function add(a, b, t, obj) {
    const c = a + b;
    if (t === 'early' || c <= 10 && t !== 'older') return [
      step(`${things(a, obj)} <b class="mh-op">+</b> ${things(b, obj, 'mh-new')}`, `Here are ${a}. Here are ${b} more.`),
      step(`${things(c, obj, 'mh-count')}`, `Let us count them all together: ${countSay(1, c)}.`),
      step(eq(`${a} + ${b} = ${c}`), `${a} plus ${b} makes ${c}.`),
    ];
    const big = Math.max(a, b), small = Math.min(a, b);
    if (c > 10 && c <= 20 && big < 10) return [
      step(`Make a ten first. ${big} needs ${10 - big} more to make 10.`),
      step(`${eq(`${big} + ${10 - big} = 10`)} and ${small} − ${10 - big} = ${small - (10 - big)} is left.`, `${big} plus ${10 - big} makes 10, and ${small - (10 - big)} is left over.`),
      step(`${eq(`10 + ${small - (10 - big)} = ${c}`)}`, `10 plus ${small - (10 - big)} is ${c}.`),
    ];
    if (c <= 20 && big >= 10 && small < 10 && t !== 'early') return [
      step(`Split ${big} into ${eq(`10 + ${big - 10}`)}`, `${big} is 10 and ${big - 10}.`),
      step(`Add the ones: ${eq(`${big - 10} + ${small} = ${big - 10 + small}`)}`),
      step(`Add the ten: ${eq(`10 + ${big - 10 + small} = ${c}`)}`, `10 plus ${big - 10 + small} is ${c}.`),
    ];
    if (t === 'middle' && b < 10) return [
      step(`Start at the bigger number: <b>${Math.max(a, b)}</b>`, `Start at the bigger number, ${Math.max(a, b)}.`),
      step(line(Math.max(a, b), c, c), `Count on ${Math.min(a, b)} more: ${countSay(Math.max(a, b) + 1, c)}.`),
      step(eq(`${a} + ${b} = ${c}`), `So ${a} plus ${b} is ${c}.`),
    ];
    if (t === 'middle') return [
      step(`Split into tens and ones: ${eq(`${a} = ${tens(a)} + ${a % 10}`)} ${eq(`${b} = ${tens(b)} + ${b % 10}`)}`),
      step(`Add the tens: ${eq(`${tens(a)} + ${tens(b)} = ${tens(a) + tens(b)}`)}`),
      step(`Add the ones: ${eq(`${a % 10} + ${b % 10} = ${a % 10 + b % 10}`)}`),
      step(`Put them together: ${eq(`${tens(a) + tens(b)} + ${a % 10 + b % 10} = ${c}`)}`),
    ];
    const o = a % 10 + b % 10;
    return [
      step(`Write them in columns, ones under ones.<span class="mh-col"><span>${a}</span><span>+ ${b}</span></span>`, `Write ${a} and ${b} in columns, ones under ones.`),
      step(`Ones: ${eq(`${a % 10} + ${b % 10} = ${o}`)} ${o >= 10 ? `write <b>${o % 10}</b>, carry <b>1</b> ten` : `write <b>${o}</b>`}`),
      step(`Tens: ${eq(`${Math.floor(a / 10)} + ${Math.floor(b / 10)}${o >= 10 ? ' + 1' : ''} = ${Math.floor(c / 10)}`)}`),
      step(`Answer: ${eq(`${a} + ${b} = ${c}`)}`),
    ];
  }

  function sub(a, b, t, obj) {
    const c = a - b;
    if (t === 'early' || a <= 10 && t !== 'older') return [
      step(things(a, obj), `Here are ${a}.`),
      step(`<span class="mh-things">${Array.from({ length: Math.min(a, MAX_DOTS) }, (_, i) => `<span class="mh-thing ${i >= c ? 'gone' : ''}" style="--i:${i}">${obj ? pic(obj, 40) : '<i class="mh-dot"></i>'}</span>`).join('')}</span>`, `Take away ${b}. Watch them go.`),
      step(things(c, obj, 'mh-count'), `Count what is left: ${countSay(1, c) || 'none'}.`),
      step(eq(`${a} − ${b} = ${c}`), `${a} take away ${b} leaves ${c}.`),
    ];
    if (t === 'middle' && b < 10) return [
      step(`Start at <b>${a}</b> and count back ${b}.`),
      step(line(c, a, c), `Count back: ${Array.from({ length: b }, (_, i) => a - i - 1).join(', ')}.`),
      step(eq(`${a} − ${b} = ${c}`), `So ${a} minus ${b} is ${c}.`),
    ];
    if (t === 'middle') return [
      step(`Take away the tens first: ${eq(`${a} − ${tens(b)} = ${a - tens(b)}`)}`),
      step(`Then take away the ones: ${eq(`${a - tens(b)} − ${b % 10} = ${c}`)}`),
      step(`Answer: ${eq(`${a} − ${b} = ${c}`)}`),
    ];
    const borrow = a % 10 < b % 10;
    return [
      step(`Write them in columns, ones under ones.<span class="mh-col"><span>${a}</span><span>− ${b}</span></span>`, `Write ${a} and ${b} in columns, ones under ones.`),
      step(borrow ? `Ones: ${a % 10} is smaller than ${b % 10}, so borrow 1 ten. ${eq(`${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}`)}` : `Ones: ${eq(`${a % 10} − ${b % 10} = ${a % 10 - b % 10}`)}`),
      step(`Tens: ${eq(`${Math.floor(a / 10)}${borrow ? ' − 1' : ''}${b >= 10 ? ' − ' + Math.floor(b / 10) : ''} = ${Math.floor(c / 10)}`)}`),
      step(`Answer: ${eq(`${a} − ${b} = ${c}`)}`),
    ];
  }

  function mul(g, e, t, obj) {
    const c = g * e;
    if (t === 'early' || (t === 'middle' && c <= 20)) return [
      step(groups(g, e, obj), `${g} groups. Each group has ${e}.`),
      step(things(c, obj, 'mh-count'), `Count them all: ${countSay(1, c)}.`),
      step(eq(`${g} × ${e} = ${c}`), `${g} groups of ${e} make ${c}.`),
    ];
    if (t === 'middle') return [
      step(`${g} × ${e} means ${g} groups of ${e}.`),
      step(`Count in ${e}s: <b>${Array.from({ length: g }, (_, i) => e * (i + 1)).join(', ')}</b>`, `Count in ${e}s: ${Array.from({ length: g }, (_, i) => e * (i + 1)).join(', ')}.`),
      step(eq(`${g} × ${e} = ${c}`)),
    ];
    const big = Math.max(g, e), small = Math.min(g, e);
    if (big > 5) return [
      step(`Split ${big} into 5 and ${big - 5}.`),
      step(`${eq(`${small} × 5 = ${small * 5}`)} ${eq(`${small} × ${big - 5} = ${small * (big - 5)}`)}`),
      step(`Add them: ${eq(`${small * 5} + ${small * (big - 5)} = ${c}`)}`),
    ];
    return [
      step(`Count in ${big}s, ${small} times: <b>${Array.from({ length: small }, (_, i) => big * (i + 1)).join(', ')}</b>`),
      step(eq(`${g} × ${e} = ${c}`)),
    ];
  }

  function div(total, parts, t, obj, groupsOfSize = false) {
    const c = total / parts;
    if (!Number.isInteger(c)) return null;
    if (t === 'early' || (t === 'middle' && total <= 20)) return [
      step(things(total, obj), `Here are ${total}.`),
      step(groups(parts, c, obj), groupsOfSize ? `Make groups of ${parts}. There are ${c} groups.` : `Share them into ${parts} equal groups, one at a time.`),
      step(eq(`${total} ÷ ${parts} = ${c}`), groupsOfSize ? `${c} groups of ${parts}.` : `Each group gets ${c}.`),
    ];
    if (t === 'middle') return [
      step(`Count in ${parts}s until you reach ${total}: <b>${Array.from({ length: c }, (_, i) => parts * (i + 1)).join(', ')}</b>`, `Count in ${parts}s until you reach ${total}: ${Array.from({ length: c }, (_, i) => parts * (i + 1)).join(', ')}.`),
      step(`How many jumps? <b>${c}</b>`, `That is ${c} jumps.`),
      step(eq(`${total} ÷ ${parts} = ${c}`)),
    ];
    return [
      step(`Division undoes multiplication. Ask: ${eq(`${parts} × ? = ${total}`)}`, `Ask yourself: ${parts} times what makes ${total}?`),
      step(`You know ${eq(`${parts} × ${c} = ${total}`)}`),
      step(`So ${eq(`${total} ÷ ${parts} = ${c}`)}`),
    ];
  }

  function fraction(n, d, whole, t) {
    const part = whole / d;
    if (!Number.isInteger(part)) return null;
    const name = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 10: 'tenths' }[d] || 'parts';
    const steps = t === 'older' ? [
      step(`${n}/${d} of ${whole}: divide by the bottom number. ${eq(`${whole} ÷ ${d} = ${part}`)}`, `Divide ${whole} by ${d}. That is ${part}.`),
      step(`Multiply by the top number. ${eq(`${part} × ${n} = ${part * n}`)}`, `Multiply by ${n}. That is ${part * n}.`),
    ] : [
      step(`Share ${whole} into ${d} equal parts (${name}).${whole <= MAX_DOTS ? groups(d, part, '') : ''}`, `Share ${whole} into ${d} equal parts.`),
      step(`Each part is ${eq(`${whole} ÷ ${d} = ${part}`)}`, `Each part is ${part}.`),
    ];
    if (t !== 'older' && n > 1) steps.push(step(`Take ${n} parts: ${eq(`${Array(n).fill(part).join(' + ')} = ${part * n}`)}`, `Take ${n} parts: ${part * n}.`));
    steps.push(step(`So ${n}/${d} of ${whole} is <b>${part * n}</b>.`));
    return steps;
  }

  /* ---------- read the question ---------- */
  function explain(text, answer, t, choices = []) {
    const s = String(text).replace(/−/g, '-').replace(/\s+/g, ' ');
    const low = s.toLowerCase();
    /* Counting objects only works for small numbers; bigger ones use the next method up. */
    if (t === 'early' && Math.max(0, ...(s.match(/\d+/g) || []).map(Number)) > MAX_DOTS) t = 'middle';
    const ans = num(answer);
    const obj = objectOf(answer);
    let m;
    if ((m = s.match(/(\d+)\s*\+\s*□\s*=\s*(\d+)/))) {
      const a = +m[1], c = +m[2];
      return [step(`Think: what do we add to ${a} to make ${c}?`), step(`Count up from ${a} to ${c}, or take away: ${eq(`${c} − ${a} = ${c - a}`)}`), step(eq(`${a} + ${c - a} = ${c}`))];
    }
    if ((m = s.match(/(\d+)\s*\/\s*(\d+)\s+of\s+(\d+)/))) return fraction(+m[1], +m[2], +m[3], t);
    if ((m = low.match(/(one|two|three) (half|halves|third|thirds|quarter|quarters) of (\d+)/))) return fraction(WORDS.indexOf(m[1]), m[2].startsWith('half') ? 2 : m[2].startsWith('third') ? 3 : 4, +m[3], t);
    if ((m = low.match(/a basket has (\d+) mangoes\. someone adds (\d+) and shares 1/))) {
      const a = +m[1], b = +m[2];
      return [...add(a, b, t, ''), step(`Then 1 is shared away: ${eq(`${a + b} − 1 = ${a + b - 1}`)}`)];
    }
    if ((m = low.match(/(\d+) tables with (\d+) chairs/))) {
      const g = +m[1] + 1, e = +m[2];
      return [step(`One more table makes ${eq(`${m[1]} + 1 = ${g}`)} tables.`), ...mul(g, e, t, '')];
    }
    if ((m = low.match(/(\d+) counters are shared equally among (\d+)/))) return div(+m[1], +m[2], t, '');
    if ((m = low.match(/how many groups of (\d+) can you make with (\d+)/))) return div(+m[2], +m[1], t, '', true);
    if ((m = low.match(/(\d+) groups of (\d+)/))) return mul(+m[1], +m[2], t, '');
    if ((m = low.match(/centimetres are in (\d+) metre/))) return [step(`1 metre = 100 centimetres.`), step(`${m[1]} metres: ${eq(`${m[1]} × 100 = ${m[1] * 100}`)}`, `${m[1]} times 100 is ${m[1] * 100}.`)];
    if ((m = low.match(/comes after (\d+)/))) { const n = +m[1]; return [step(line(Math.max(0, n - 2), n + 2, n + 1), `On the number line, after ${n} comes ${n + 1}.`), step(`One more than ${n} is <b>${n + 1}</b>.`)]; }
    if ((m = low.match(/just before (\d+)/))) { const n = +m[1]; return [step(line(Math.max(0, n - 3), n + 1, n - 1), `On the number line, just before ${n} is ${n - 1}.`), step(`One less than ${n} is <b>${n - 1}</b>.`)]; }
    if ((m = low.match(/(\d+) tens and (\d+) ones/))) { const a = +m[1], b = +m[2]; return [step(`${a} tens = ${eq(`${a} × 10 = ${a * 10}`)}`), step(`Add ${b} ones: ${eq(`${a * 10} + ${b} = ${a * 10 + b}`)}`)]; }
    if ((m = low.match(/greater than (\d+)/)) && !isNaN(ans)) { const n = +m[1]; return [step(`Look at the tens first, then the ones.`), step(line(n - 1, ans + 1, ans), `${ans} is further along the number line than ${n}, so ${ans} is greater.`)]; }
    if ((m = s.match(/(\d+)\s*\+\s*(\d+)/))) return add(+m[1], +m[2], t, obj);
    if ((m = s.match(/(\d+)\s*-\s*(\d+)/))) return sub(+m[1], +m[2], t, obj);
    if ((m = s.match(/(\d+)\s*[×x]\s*(\d+)/))) return mul(+m[1], +m[2], t, obj);
    if ((m = s.match(/(\d+)\s*÷\s*(\d+)/))) return div(+m[1], +m[2], t, obj);

    /* Early picture questions use number words. */
    const ws = wordNums(low.replace(/\btap\b.*$/, ''));
    if (/plates\. each plate has/.test(low) && ws.length >= 2) return mul(ws[0], ws[1], t, obj);
    if (/share .* between two/.test(low) && ws.length) return div(ws[0], 2, t, obj);
    if (/(eats|take away|gave|fell out|left)/.test(low) && ws.length >= 2) return sub(ws[0], ws[1], t, obj);
    if (/(more|in all|the other)/.test(low) && ws.length >= 2) return add(ws[0], ws[1], t, obj);
    if (!isNaN(ans) && ans <= MAX_DOTS) return [step(things(ans, obj, 'mh-count'), `Let us count together: ${countSay(1, ans)}. That is ${ans}.`)];
    /* Comparing sizes, speed, age: look at each one, think about them in real life. */
    if ((m = low.match(/\b(biggest|smallest|tallest|taller|shortest|longest|heaviest|lightest|fastest|slowest|oldest|youngest)\b/)) && choices.length) {
      const word = m[1] === 'taller' ? 'tallest' : m[1];
      const card = c => `<span class="mh-pick ${c === answer ? 'on' : ''}">${typeof hasPic === 'function' && hasPic(c) ? pic(c, 56) : ''}<b>${esc(c)}</b></span>`;
      return [
        step(`<span class="mh-picks">${choices.map(card).join('')}</span>`, `Look at each one: ${choices.join(', ')}.`),
        step(`Think about them in real life. Which one is the <b>${word}</b>?`),
        step(`<span class="mh-picks">${card(answer)}</span>`, `The ${answer.toLowerCase()} is the ${word}.`),
      ];
    }
    return null;
  }

  /* ---------- show it ---------- */
  function show(host, steps, { onDone } = {}) {
    host.querySelector('.mh-panel')?.remove();
    const box = document.createElement('section');
    box.className = 'mh-panel';
    box.setAttribute('aria-live', 'polite');
    box.innerHTML = `<div class="mh-head">${mascot('nuru', 54)}<h3>Let me show you how</h3></div><ol class="mh-steps"></ol>
      <div class="mh-actions"><button class="btn small ghost" id="mh-again">${icon('repeat', 18)} Show again</button><button class="btn small" id="mh-ok" disabled>${icon('check', 18)} Now I try</button></div>`;
    host.appendChild(box);
    const list = box.querySelector('.mh-steps');
    let k = 0, timer = 0;
    const next = () => {
      if (!box.isConnected) return;
      if (k >= steps.length) { box.querySelector('#mh-ok').disabled = false; return; }
      const s = steps[k++];
      list.insertAdjacentHTML('beforeend', `<li class="mh-step">${s.html}</li>`);
      list.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      speak(s.say, 'en-TZ');
      timer = setTimeout(next, Math.max(2400, Math.min(7000, s.say.length * 75)));
    };
    box.querySelector('#mh-again').onclick = () => { clearTimeout(timer); list.innerHTML = ''; k = 0; box.querySelector('#mh-ok').disabled = true; next(); };
    box.querySelector('#mh-ok').onclick = () => {
      clearTimeout(timer); Sfx.tap();
      box.classList.add('done');
      speak('Now you try. Tap the right answer.', 'en-TZ');
      onDone && onDone();
    };
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    next();
    return box;
  }

  return { tier, explain, show };
})();
