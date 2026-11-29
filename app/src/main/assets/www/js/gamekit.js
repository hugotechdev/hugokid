/* Shared game state, progress and rewards. */

const GK = {
  /* Pre-readers (ages 3–6) get the same episode skill as short spoken questions with picture answers. */
  forAge(episode, id, level, child) {
    if (!Curriculum.earlyYears(child) || ['balloons', 'memory'].includes(id) || !Curriculum.games[id]) return episode;
    /* Mix the picture questions of every skill in the game's subject, one skill after another, so no two questions in a row look alike. */
    const domain = Curriculum.games[id];
    const small = Curriculum.youngest(child);
    const lists = Object.keys(CurriculumContent.pools).filter(key => key.startsWith(domain + '.'))
      .map(key => CurriculumContent.pools[key].filter(q => q.early).sort((a, b) => small ? (a.hard ? 1 : 0) - (b.hard ? 1 : 0) : 0))
      .filter(list => list.length);
    if (!lists.length) return episode;
    const mixed = [];
    for (let round = 0; mixed.length < lists.reduce((n, list) => n + list.length, 0); round++) lists.forEach(list => { if (list[round]) mixed.push(list[round]); });
    const n = episode.items.length, start = ((level - 1) * n) % mixed.length;
    const items = Array.from({ length: n }, (_, k) => {
      const q = mixed[(start + k) % mixed.length];
      return { text: q.text, context: '', choices: q.choices.slice(), answer: q.answer, format: 'choice' };
    });
    return { ...episode, items, early: true, topic: 'Listen and choose', objective: 'Listen to Nuru and tap the right picture' };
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
      curriculumProgress(ratio) {
        if (!episode.direct && completedStops < Math.min(2,Math.floor(ratio*3))) {
          let resume;
          const waiting=new Promise(resolve=>{ resume=resolve; });
          if (learningStop(resume)) return waiting;
        }
      },
      finish(result = {}) {
        if (ended || disposed || finishing) return;
        if (result.won!==false && !episode.direct && completedStops<episode.items.length) {
          finishing=true;
          pendingResult=result;
          if (!stopOpen) finishPending();
          return;
        }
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
        <div class="g-q"><span>${q.html || esc(q.text)}</span>${q.say ? `<button class="icon-btn say" id="say" aria-label="Repeat question">${icon('volume', 22)}</button>` : ''}</div>
        ${explainAnswer ? '<p class="quiz-feedback" aria-live="polite"></p>' : ''}
        ${render ? render(q) : ''}
        ${q.write ? EpisodePlay.draftForm(q.write) : ''}
        <div class="g-opts ${q.opts.some(o => String(o.label || '').length > 14) ? 'long' : ''} ${(q.cols || cols) > 2 ? 'tight' : ''}" style="grid-template-columns:repeat(${q.cols || cols},1fr)">${q.opts.map((o, k) => `<button class="g-opt" data-k="${k}" style="${o.style || ''}">${o.html || esc(o.label)}</button>`).join('')}</div>`;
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
