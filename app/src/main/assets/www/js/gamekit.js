/* Shared game state, progress and rewards. */

const GK = {
  /* Pre-readers (ages 3–6) get the same episode skill as short spoken questions with picture answers. */
  /* Questions a child gets in a game episode. Pre-readers get spoken picture questions; everyone gets questions
     they have not seen before whenever the bank still has some. The same call within a few seconds returns the same set,
     so the screen and the game share one list. */
  _ageCache: {},
  forAge(episode, id, level, child) {
    if (!child || !Curriculum.games[id]) return episode;
    const key = child.id + '|' + id + '|' + level, hit = GK._ageCache[key];
    if (hit && Date.now() - hit.t < 20000) return hit.e;
    const result = Curriculum.earlyYears(child) ? GK.earlyEpisode(episode, id, child) : GK.freshEpisode(episode, id, child);
    GK._ageCache[key] = { t: Date.now(), e: result };
    return result;
  },
  earlyEpisode(episode, id, child) {
    if (['balloons', 'memory'].includes(id)) return episode;
    const picked = Curriculum.pickEarly(child, Curriculum.games[id], episode.items.length);
    if (!picked.length) return episode;
    const items = episode.items.map((item, k) => {
      const q = picked[k % picked.length];
      /* The screen shows a few words; Nuru reads the whole question aloud. */
      return { id: item.id, text: GK.shortText(q.text), say: q.text, context: '', choices: q.choices.slice(0, 3), answer: q.answer, format: 'choice' };
    });
    return { ...episode, items, early: true, topic: 'Listen and choose', objective: 'Listen to Nuru and tap the right picture' };
  },
  /* A pre-reader's question in as few words as possible: digits instead of number words,
     a short sum for number stories, and only the question itself for everything else. */
  shortText(text) {
    const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const src = String(text || '').trim();
    const t = src
      .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi, (w, _, at, all) =>
        /\b(which|the other|no|this|that|each|in) $/i.test(all.slice(Math.max(0, at - 10), at)) ? w : String(W.indexOf(w.toLowerCase())))
      /* The answer pictures already show the choices, so a list after a colon is dropped. */
      .replace(/^([^:]{6,}):\s[^:]*\bor\b[^:]*\?$/, '$1?');
    if (t.length <= 34) return t;
    const low = t.toLowerCase(), n = (low.match(/\b\d+\b/g) || []).map(Number);
    const noun = (low.match(/how many ([a-z]+)/) || [])[1];
    const what = noun && !['are', 'is', 'do', 'did', 'does'].includes(noun) ? ' ' + noun : '';
    if (n.length >= 2) {
      const [a, b] = n;
      if (/legs|wheels|ears|eyes/.test(low) && /how many .* do \d+/.test(low)) return `${b} ${(low.match(/do \d+ ([a-z]+)/) || [])[1] || ''}. How many${what}?`;
      const named = [...low.matchAll(/\b\d+ ([a-z]+)/g)].map(m => m[1]);
      const after = k => named[k] || '';
      if (/share .* between|each friend|each get/.test(low)) return `${a} ${after(0)}, ${b} ${after(1)}. Each gets?`;
      if (/put \d+ .* in each bag\. there are \d+/.test(low)) return `${b} bags, ${a} in each`;
      if (/each (plate|hand|bag|child|basket)|each need|in each/.test(low)) return `${a} ${after(0)}, ${b} each`;
      if (/take away|fell out|gave|eats|ate|left|still/.test(low)) return `${a} − ${b} = ?`;
      if (/more|in all|the other|then/.test(low) && /how many/.test(low)) return `${a} + ${b} = ?`;
    }
    if (/^which is the (biggest|smallest|tallest|shortest|longest|heaviest|lightest|fastest|slowest|oldest|youngest)\b/i.test(t)) return t.replace(/^(which is the \w+).*/i, '$1?');
    const plain = t.replace(/ in (Tanzania’s \w+|Tanzania|the Serengeti herds|the morning)\b/g, '');
    const parts = plain.split(/(?<=[.?!])\s+/).filter(Boolean);
    let ask = parts.length > 1 ? parts[parts.length - 1] : plain;
    /* "Tap its mother." needs the sentence before it to make sense. */
    if (parts.length > 1 && /\b(its|it|they|them|this|that|he|she|his|her)\b/i.test(ask)) ask = parts.slice(-2).join(' ');
    return ask.replace(/\s+(altogether|in all|now)\?$/i, '?');
  },
  seenGame(child) {
    try { return JSON.parse(localStorage.getItem('hk-gq-' + child.id) || '{}'); } catch { return {}; }
  },
  freshEpisode(episode, id, child) {
    child = Store.child(child.id) || child;
    if (['balloons', 'memory', 'speak'].includes(id)) return episode;
    /* The same clue asked with different wording still counts as seen. */
    const seen = GK.seenGame(child), sig = q => (String(q.context || '').length > 30 ? q.context + '|' + q.answer : q.text + '|' + (q.context || '')).slice(0, 200);
    const domain = Curriculum.games[id], racing = id === 'racing';
    const target = Math.min(3, Math.floor(((episode.difficulty || 1) - 1) / 2));
    const fits = q => !q.early && q.choices.length >= 3 && (racing ? !q.context && q.text.length <= 70 && q.choices.every(c => String(c).length <= 10)
      : String(q.context || '').length <= 220 && q.choices.every(c => String(c).length <= 48));
    let spare = null;
    const nextSpare = (used) => {
      if (!spare) {
        const pool = Object.keys(Curriculum.pools).filter(k => k.startsWith(domain + '.')).flatMap(k => {
          const s = Curriculum.record(child, k)?.seen || {};
          return Curriculum.pools[k].filter(q => fits(q) && !s[q.id] && !seen[sig(q)]);
        });
        spare = shuffle(pool).sort((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target));
      }
      const i = spare.findIndex(q => !used.has(sig(q)));
      return i < 0 ? null : spare.splice(i, 1)[0];
    };
    const used = new Set(), lessonSeen = {};
    const items = episode.items.map(item => {
      if (item.format === 'writing' || !seen[sig(item)]) { used.add(sig(item)); return item; }
      const q = nextSpare(used);
      if (!q) { used.add(sig(item)); return item; }
      used.add(sig(q));
      const k = q.id.split(':')[0];
      (lessonSeen[k] = lessonSeen[k] || { seen: {} }).seen[q.id] = Date.now();
      return { id: item.id, text: q.text, context: q.context || '', choices: [q.answer, ...q.choices.filter(c => c !== q.answer).slice(0, 2)], answer: q.answer, format: 'choice' };
    });
    if (Object.keys(lessonSeen).length) Curriculum.save(child, { skills: lessonSeen });
    const now = Date.now();
    items.forEach(q => { if (q.format !== 'writing') seen[sig(q)] = now; });
    const keep = Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 4000);
    try { localStorage.setItem('hk-gq-' + child.id, JSON.stringify(Object.fromEntries(keep))); } catch {}
    return { ...episode, items };
  },
  prog(child, id) {
    child.gp = child.gp || {};
    child.gp[id] = Object.assign({ level: 1, best: {} }, child.gp[id] || {});
    return child.gp[id];
  },

  frame(el, id, opts = {}) {
    const gm = GAMES.find(g => g.id === id);
    const child = Store.active();
    const group = ageGroup(child);
    const prog = GK.prog(child, id);
    const maxLevel = opts.maxLevel || GAME_EPISODES;
    const level = Math.max(1, Math.min(maxLevel, prog.level, opts.level || prog.level));
    const fun = gm.kind === 'fun';
    const episode = GK.forAge(EpisodeContent.game(id,level), id, level, child);
    let completedStops=0, stopOpen=false, finishing=false, releaseStop;
    let coins = 0, ended = false, disposed = false, acc = 0;
    let tutorialTimer;

    el.classList.add('game-world', 'scene-' + GAME_SCENES[id]);
    el.innerHTML = `
      <div class="topbar game-topbar" style="--game-color:${gm.color}">
        <button class="icon-btn" id="gk-back" aria-label="Back">${icon('back')}</button>
        <span class="game-medal" aria-hidden="true">${icon(gm.icon, 21)}</span>
        <div class="grow"><h1 style="font-size:19px">${esc(gm.name)}</h1><div class="sub">Episode ${level} of ${maxLevel} · ${esc(episode.topic)}</div></div>
        <button class="icon-btn" id="gk-help" aria-label="Game help" style="width:42px;height:42px">${icon('help', 22)}</button>
        <span class="hud-pill" style="background:#fff"><span style="color:var(--sun-d)">${icon('coin', 18)}</span><span id="gk-coins">0</span></span>
      </div>
      <div class="g-body" id="gk-body"></div>`;
    const body = $('#gk-body', el);
    /* Light and drifting life behind the question games (canvas games draw their own). */
    const amb = { bubbles: 'water', jungle: '', ocean: 'water', speak: 'water', memory: 'water', rescue: 'sun', farm: 'sun', bridge: 'sun', letters: 'sun', faith: 'sun', balloons: 'sun', village: 'sun', kitchen: 'sun', market: 'sun', shapes: 'sun', robot: 'sun' }[id];
    if (amb && !FX.reduced()) {
      const layer = document.createElement('div');
      layer.className = 'amb amb-' + amb; layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = '<i class="amb-glow"></i><i class="amb-rays"></i>' + Array.from({ length: 12 }, (_, i) => `<b style="--i:${i};--x:${(i * 37) % 100}%;--d:${7 + (i * 3) % 7}s;--s:${amb === 'water' ? 6 + (i * 5) % 12 : 3 + (i * 3) % 5}px"></b>`).join('');
      el.insertBefore(layer, el.firstChild);
    }

    const tick = setInterval(() => {
      if (ended || kit.paused || document.hidden) return;
      acc++;
      if (acc >= 5) {
        if (fun) HK.addGameTime(child, acc); else HK.addLearnTime(child, acc);
        acc = 0;
        if (fun && HK.gameLeft(Store.active()) <= 0) { ended = true; HK.go('timeUp', {}, { replace: true }); }
      }
    }, 1000);

    const exit = () => {
      if (kit.ended || $('.overlay', el)) return;
      kit.paused = true;
      const resume = () => { kit.paused = false; };
      const dialog = modal(el, {
        title: 'Exit the game?', text: 'You will lose this episode’s points.',
        buttons: [
          { label: 'Yes, exit', cls: 'coral', onClick: () => HK.leave() },
          { label: 'Keep playing', cls: 'ghost', onClick: resume },
        ],
      });
      dialog.onGameBack = () => { dialog.remove(); resume(); };
    };
    $('#gk-back', el).onclick = exit;
    HK.setBack(() => { if (ended) return false; exit(); return true; });

    function learningStop(done) {
      if (disposed || ended || stopOpen || kit.paused || $('.overlay',el) || completedStops>=episode.items.length) return false;
      stopOpen=true;
      releaseStop=done;
      kit.paused=true;
      EpisodePlay.ask(kit,episode.items[completedStops],completedStops+1,independent=>{
        if (disposed) return;
        completedStops++;
        stopOpen=false;
        kit.paused=false;
        if (independent) kit.addCoins(1);
        releaseStop=null;
        if (done) done();
        if (finishing) finishPending();
      });
      return true;
    }
    /* Like the advert in ordinary games: after losing, one question lets the child carry on. */
    let revives = 0, chanceOpen = false;
    function secondChance(result) {
      chanceOpen = true;
      kit.paused = true;
      const item = episode.items[revives % episode.items.length];
      revives++;
      const giveUp = () => { chanceOpen = false; results(result); };
      speak('Oh no! Answer one question to keep playing.');
      const box = modal(el, {
        iconName: 'nuru', title: 'Keep playing?',
        text: 'Answer one question and carry on from here.',
        buttons: [
          { label: 'Answer to continue', icon: 'play', onClick: () => EpisodePlay.ask(kit, item, revives, independent => {
              chanceOpen = false;
              if (independent) kit.addCoins(1);
              Sfx.good(); speak('Well done! Keep going.');
              kit.revive();
              kit.paused = false;
            }, { kicker: 'Second chance', leaveLabel: 'End the game', onLeave: giveUp }) },
          { label: 'End the game', cls: 'ghost', onClick: giveUp },
        ],
      });
      if (box) { box.classList.add('chance-box'); box.onGameBack = () => { box.remove(); giveUp(); }; }
    }
    let pendingResult;
    function finishPending() {
      if (completedStops>=episode.items.length) results(pendingResult);
      else learningStop();
    }
    const first = !GT.seen(child, id);
    const kit = {
      el, body, child, group, level, gm, paused: first, first, afterTut: [], hint: '',
      g: { explorer: 0, adventurer: 1, master: 2 }[group],
      addCoins(n) { coins += n; const ce = $('#gk-coins', el); ce.textContent = coins; if (n > 0) { Sfx.coin(); const pill = ce.closest('.hud-pill'); if (pill) { pill.classList.remove('coin-pop'); void pill.offsetWidth; pill.classList.add('coin-pop'); } } },
      get coins() { return coins; },
      get ended() { return ended || disposed; },
      episode,
      /* Play first: action games no longer stop for questions while the child is playing. */
      curriculumProgress() {},
      /* A game that can bring the player back sets kit.revive = () => { ...one more life... }. */
      revive: null,
      finish(result = {}) {
        if (ended || disposed || finishing || chanceOpen) return;
        if (result.won === false && typeof kit.revive === 'function' && revives < 2 && episode.items.length) return secondChance(result);
        results(result);
      },
      cleanup() {
        if (disposed) return;
        disposed = true;
        if (releaseStop) releaseStop();
        clearTimeout(tutorialTimer);
        clearInterval(tick);
        if (!ended && acc) { if (fun) HK.addGameTime(child, acc); else HK.addLearnTime(child, acc); }
      },
    };
    function results({ won = true, stars = 3, text = '' } = {}) {
        if (ended || disposed) return;
        ended = true;
        if (fun) HK.addGameTime(child, acc); else HK.addLearnTime(child, acc);
        acc = 0;
        const cc = Store.child(child.id);
        if (!cc) return;
        const pr = GK.prog(cc, id);
        cc.coins = (cc.coins || 0) + coins;
        if (won) {
          const prev = pr.best[level] || 0;
          if (stars > prev) { cc.stars = (cc.stars || 0) + (stars - prev); pr.best[level] = stars; }
          if (level >= pr.level && level < maxLevel) pr.level = level + 1;
          Sfx.win(); confetti(el);
          speak(stars === 3 ? "Congratulations! You did very well!" : "Good! You finished this level.");
        } else { Sfx.bad(); speak("Oops, try again. You can do it!"); }
        Store.saveChild(cc);
        if (won && gm.kind === 'learn') markMission('game');
        if (SKILL_OF[id]) logSkill(SKILL_OF[id], won ? stars / 3 * 100 : 20);
        const canPlay = !fun || HK.gameLeft(cc) > 0;
        const last = level >= maxLevel;
        const resultDialog = modal(el, {
          iconName: won ? 'nuru' : 'repeat', iconColor: won ? 'var(--sun)' : 'var(--coral)',
          title: won ? (last ? 'Champion!' : "Congratulations!") : 'Try again',
          html: `${won ? `<div class="earned">${starsHTML(stars, 3, 44)}</div>` : ''}<p>${esc(text)}${text ? ' · ' : ''}Coins ${coins}</p>`,
          buttons: [
            ...(won && !last && canPlay ? [{ label: "Next episode", icon: 'chevR', onClick: () => HK.go('g_' + id, { level: level + 1 }, { replace: true }) }] : []),
            ...(canPlay ? [{ label: "Play again", cls: won ? 'sun' : '', icon: 'repeat', onClick: () => HK.go('g_' + id, { level }, { replace: true }) }] : []),
            { label: canPlay ? 'More games' : 'Time is up', cls: 'ghost', onClick: () => canPlay ? HK.leave() : HK.go('timeUp', {}, { replace: true }) },
          ],
        });
        if (resultDialog) resultDialog.onGameBack = () => { resultDialog.remove(); HK.leave(); };
    }
    const resume = () => { kit.paused = false; const f = kit.afterTut.splice(0); f.forEach(fn => fn()); };
    if (first) tutorialTimer = setTimeout(() => GT.show(el, id, kit.g, resume), 80);
    $('#gk-help', el).onclick = () => {
      if (ended || $('.overlay', el)) return;
      kit.paused = true;
      const help = modal(el, {
        iconName: 'nuru', title: "Do you need help?",
        buttons: [
          { label: "How to play", icon: 'play', onClick: () => GT.show(el, id, kit.g, () => { kit.paused = false; }) },
          { label: 'Ask Nuru', cls: 'blue', icon: 'help', onClick: () => GT.askHugo(el, id, kit.hint, () => { kit.paused = false; }) },
          { label: 'Keep playing', cls: 'ghost', onClick: () => { kit.paused = false; } },
        ],
      });
      help.onGameBack = () => { help.remove(); kit.paused = false; };
    };
    return kit;
  },

  quiz(kit, { total = 8, make, render, cols = 2, explainAnswer = false, fixedTotal = false }) {
    kit.body.classList.add('g-quiz-body');
    if (!fixedTotal && (kit.child.needs || []).includes('attention')) total = Math.min(total, 5);
    let i = 0, locked = false, demo = kit.first;
    const marks = [];
    const advance=()=>{
      if(kit.ended) return;
      i++;
      if(i>=total) end();
      else { draw(); kit.curriculumProgress(i/total); }
    };
    const draw = () => {
      if (kit.ended) return;
      const q = make(i);
      kit.hint = q.text || q.say || '';
      kit.body.innerHTML = `
        <div class="g-progress">${Array.from({ length: total }, (_, k) => `<i class="${marks[k] || ''}"></i>`).join('')}</div>
        <div class="g-q"><span class="${q.notr ? 'notr' : ''}">${q.html || esc(q.text)}</span>${q.say ? `<button class="icon-btn say" id="say" aria-label="Repeat question">${icon('volume', 22)}</button>` : ''}</div>
        ${explainAnswer ? '<p class="quiz-feedback" aria-live="polite"></p>' : ''}
        ${render ? render(q) : ''}
        ${q.write ? EpisodePlay.draftForm(q.write) : ''}
        <div class="g-opts ${q.notr ? 'notr' : ''} ${q.opts.some(o => String(o.label || '').length > 14) ? 'long' : ''} ${(q.cols || cols) > 2 ? 'tight' : ''}" style="grid-template-columns:repeat(${q.cols || cols},1fr)">${q.opts.map((o, k) => `<button class="g-opt" data-k="${k}" style="${o.style || ''}"${o.html && o.label ? ` aria-label="${esc(o.label)}"` : ''}>${o.html || esc(o.label)}</button>`).join('')}</div>`;
      const sayButton = $('#say', kit.body);
      if (sayButton) {
        sayButton.onclick = () => speak(q.say);
        if (!demo) setTimeout(() => { if (sayButton.isConnected && !kit.ended && !kit.paused && !locked) speak(q.say); }, 250);
      }
      locked = false;
      if (q.write) {
        EpisodePlay.draft(kit.body,()=>{ if (!kit.paused && !kit.ended) { marks[i]='draft'; advance(); } });
        return;
      }
      if (demo) { locked = true; kit.afterTut.push(() => showDemo(q)); return; }
      $$('.g-opt', kit.body).forEach(b => b.onclick = () => {
        if (locked || kit.paused || kit.ended) return;
        const o = q.opts[+b.dataset.k];
        if (o.ok) {
          locked = true; b.classList.add('ok'); celebrateMascot(kit.el); marks[i] = marks[i] || 'done';
          Sfx.sparkle(); FX.win(b, marks[i] === 'done' ? 3 : 1);
          $('.g-q', kit.body)?.classList.add('solved');
          kit.addCoins(marks[i] === 'done' ? 3 : 1);
          const feedback = q.explanation ? 'Correct. '+q.explanation : explainAnswer ? 'Correct! You found the ' + o.label.toLowerCase() + '.'
            : pick(['Correct!', 'Great job!', 'Congratulations!', 'You did it!']);
          if (explainAnswer) $('.quiz-feedback', kit.body).textContent = feedback;
          speak(feedback);
          setTimeout(advance, explainAnswer ? 2100 : 750);
        } else {
          b.classList.add('no'); Sfx.bad(); marks[i] = 'miss'; vibrate(60); FX.miss(b);
          $$('.g-progress i', kit.body)[i].className = 'miss';
        }
      });
    };

    const showDemo = (q) => {
      const k = q.opts.findIndex(o => o.ok);
      const btn = $$('.g-opt', kit.body)[k];
      if (!btn) { demo = false; draw(); return; }
      const banner = document.createElement('div');
      banner.className = 'tut-banner'; banner.textContent = "Example: see how to answer";
      kit.body.prepend(banner);
      speak('Look at the example. ' + T(q.say || q.text || ''));
      const off = GT.pointAt(btn, kit.body);
      setTimeout(() => { if (kit.ended) return; btn.classList.add('ok'); Sfx.good(); speak('The correct answer is ' + T(q.opts[k].label || 'this one') + '. Now it’s your turn!'); }, 2200);
      setTimeout(() => { off(); demo = false; draw(); }, 4600);
    };
    const end = () => {
      const firstTry = marks.filter(m => m === 'done').length;
      const scored = total - marks.filter(m=>m==='draft').length;
      const stars = firstTry >= scored ? 3 : firstTry >= Math.ceil(scored * 0.6) ? 2 : 1;
      kit.finish({ won: true, stars, text: `Correct on the first try: ${firstTry}/${scored}` });
    };
    draw();
  },
};

function rnd(n) { return Math.floor(Math.random() * n); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(a) { return a[rnd(a.length)]; }
function numOpts(ans, n = 4, spread = 3, min = 0) {
  const s = new Set([ans]);
  let guard = 0;
  while (s.size < n && guard++ < 100) { const v = ans + (rnd(2) ? 1 : -1) * (1 + rnd(spread)); if (v >= min) s.add(v); }
  return shuffle([...s]).map(v => ({ label: String(v), ok: v === ans }));
}
