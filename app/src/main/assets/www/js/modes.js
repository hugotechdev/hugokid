/* Age modes, placement assessment and starter games. */

const MODES = {
  toddler: { name: 'Mdogo', range: 'Miaka 3-4', group: 'explorer' },
  beginner: { name: 'Anaanza kusoma', range: 'Miaka 5-6', group: 'explorer' },
  explorer: { name: 'Mvumbuzi', range: 'Miaka 7-9', group: 'adventurer' },
  advanced: { name: 'Mvumbuzi Mkuu', range: 'Miaka 10-12', group: 'master' },
};
const MODE_ORDER = ['toddler', 'beginner', 'explorer', 'advanced'];
const GRADES = ['Sijaanza shule', 'Awali - Baby Class', 'Awali - Middle Class', 'Awali - Pre-Unit', 'Darasa la 1', 'Darasa la 2', 'Darasa la 3', 'Darasa la 4', 'Darasa la 5', 'Darasa la 6', 'Darasa la 7'];
const NEEDS = { vision: 'Kuona hafifu', hearing: 'Kusikia hafifu', dyslexia: 'Ugumu wa kusoma (dyslexia)', attention: 'Umakini mfupi' };

function kidMode(c) {
  if (!c) return 'explorer';
  if (MODE_ORDER.includes(c.modeOverride)) return c.modeOverride;
  if (c.place?.version === 2 && MODE_ORDER.includes(c.place.mode)) return c.place.mode;
  const a = ageYears(c.birth);
  let i = a <= 4 ? 0 : a <= 6 ? 1 : a <= 9 ? 2 : 3;
  const pl = c.place;
  if (pl) {
    if (i >= 2 && pl.read <= 1) i = 1;
    else if (i === 1 && pl.read >= 3 && pl.math >= 2) i = 2;
    else if (i === 2 && pl.read >= 3 && pl.math >= 3) i = 3;
    else if (i === 3 && pl.read <= 1) i = 2;
    if (i === 0 && pl.read >= 2) i = 1;
  }
  const s = skillTrend(c);
  if (s > 0 && i < 3 && a >= 5) i++;
  if (s < 0) i = Math.max(a <= 5 ? 0 : 1, i - 1);
  return MODE_ORDER[i];
}

function skillTrend(c) {
  const log = c.skillLog || {};
  const read = Array.isArray(log.read) ? log.read : [];
  const maths = Array.isArray(log.math) ? log.math : [];
  const all = [...read, ...maths].filter(Number.isFinite).slice(-8);
  if (all.length < 6) return 0;
  const avg = all.reduce((a, b) => a + b, 0) / all.length;
  return avg >= 88 ? 1 : avg < 35 ? -1 : 0;
}
function logSkill(skill, pct) {
  const c = Store.active(); if (!c) return;
  c.skillLog = c.skillLog || {};
  c.skillLog[skill] = [...(c.skillLog[skill] || []), Math.round(pct)].slice(-12);
  Store.saveChild(c);
}
const SKILL_OF = { letters: 'read', speak: 'read', faith: 'read', memory: 'read', balloons: 'math', market: 'math', shapes: 'math', robot: 'math' };

function applyNeeds(c) {
  const b = document.body;
  MODE_ORDER.forEach(m => b.classList.remove('mode-' + m));
  Object.keys(NEEDS).forEach(n => b.classList.remove('need-' + n));
  if (!c) return;
  b.classList.add('mode-' + kidMode(c));
  (c.needs || []).forEach(n => b.classList.add('need-' + n));
}
const _speak = speak;
speak = function (text, lang) {
  const c = Store.active();
  if (c && (c.needs || []).includes('hearing') && text && String(text).length < 160 && !/[؀-ۿ]/.test(text)) toast(text);
  return _speak(text, lang);
};

setInterval(() => {
  const c = Store.active(); const top = HK.stack[HK.stack.length - 1];
  if (!c || !top || document.hidden || ['parentHome', 'pin', 'welcome', 'terms', 'acctAuth', 'sleep', 'timeUp', 'call'].includes(top.name) || Net.role() && STAFF.includes(Net.role())) return;
  const k = 'hk_active_' + c.id, n = (+sessionStorage.getItem(k) || 0) + 1;
  sessionStorage.setItem(k, n);
  const limit = (c.needs || []).includes('attention') ? 12 : 30;
  if (n < limit || $('.overlay')) return;
  sessionStorage.setItem(k, 0);
  const b = pick(BREAKS);
  speak('Take a short break. ' + b.say);
  modal(null, { iconName: 'run', iconColor: 'var(--teal)', title: 'Pumzika kidogo', text: b.t, buttons: [{ label: 'Nimemaliza', icon: 'check', onClick: () => { const cc = Store.active(); cc.stars = (cc.stars || 0) + 1; Store.saveChild(cc); toast("1 star for practice"); } }] });
}, 60000);

const COLORS_SW = [['Nyekundu', '#F65B4F'], ['Bluu', '#1EA7F0'], ['Njano', '#FFC20E'], ['Kijani', '#0FB394'], ['Zambarau', '#7B61FF'], ['Chungwa', '#FF8A3D'], ['Nyeusi', '#20232B'], ['Nyeupe', '#FFFFFF']];

function learned(kind, item) {
  const c = Store.active(); if (!c) return;
  c.learned = c.learned || {};
  const set = new Set(c.learned[kind] || []); set.add(item);
  c.learned[kind] = [...set];
  Store.saveChild(c);
}

HK.screens.tapGame = (el, p) => {
  const scenes = { colors: 'bubbles', animals: 'serengeti', numbers: 'namba', shapes: 'maumbo' };
  el.classList.add('game-world', 'scene-' + (scenes[p.kind] || 'serengeti'));
  const c = Store.active();
  const kind = p.kind || 'animals';
  const total = 6; let i = 0, first = 0, missed = false;
  const t0 = Date.now();
  let answerTimer, speechTimer;
  const animalIds = kind === 'animals' ? (ANIMAL_GROUPS[p.habitat] || ANIMAL_GROUPS.familiar).animals.map(([id]) => id) : [];
  const seenAnimals = new Set(c.learned?.animals || []);
  const targets = shuffle(animalIds.slice()).sort((a, b) => Number(seenAnimals.has(a)) - Number(seenAnimals.has(b))).slice(0, total);
  const make = () => {
    if (kind === 'colors') {
      const opts = shuffle(COLORS_SW.slice(0, 6)).slice(0, 3); const a = pick(opts);
      return { say: 'Tap the ' + T(a[0]).toLowerCase() + ' colour', item: a[0], opts: opts.map(o => ({ html: `<span style="display:block;width:100%;height:100%;border-radius:28px;background:${o[1]};border:4px solid rgba(13,36,97,.1)"></span>`, ok: o === a })) };
    }
    if (kind === 'numbers') {
      const nums = shuffle([1, 2, 3, 4, 5]).slice(0, 3); const a = pick(nums);
      return { say: 'Tap ' + a + (a === 1 ? ' star' : ' stars'), item: String(a), opts: nums.map(n => ({ html: `<span style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;height:100%;padding:8px">${Array.from({ length: n }, () => `<svg width="34" height="34" viewBox="0 0 24 24" fill="#FFC20E" stroke="#D29E00" stroke-width="1.4"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.7l-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/></svg>`).join('')}</span>`, ok: n === a })) };
    }
    if (kind === 'shapes') {
      const opts = shuffle(SHAPES.slice(0, 6)).slice(0, 3); const a = pick(opts);
      return { say: 'Tap the ' + T(a[0]).toLowerCase(), item: a[0], opts: opts.map((s, k) => ({ html: shapeSvg(s, SHAPE_COLS[k], 96), ok: s === a })) };
    }
    const id = targets[i];
    return {
      say: 'Tap the ' + ANIMAL_NAMES.get(id).toLowerCase(),
      item: id,
      opts: animalChoices(id, animalIds),
    };
  };
  const draw = () => {
    if (i >= total) {
      const stars = first >= 6 ? 3 : first >= 4 ? 2 : 1;
      const cc = Store.active(); const k = 'tap_' + kind; cc.gp = cc.gp || {}; const prev = (cc.gp[k] || {}).best || 0;
      if (stars > prev) { cc.stars = (cc.stars || 0) + (stars - prev); cc.gp[k] = { best: stars }; }
      cc.coins = (cc.coins || 0) + 3; Store.saveChild(cc);
      Sfx.win(); confetti(el); speak("Congratulations! You did very well!");
      return modal(el, { iconName: 'trophy', iconColor: 'var(--sun)', title: 'Quiz complete!', html: `<div class="earned">${starsHTML(stars, 3, 56)}</div>`, buttons: [{ label: 'Play again', icon: 'repeat', onClick: () => HK.render() }, { label: 'Back to home', cls: 'ghost', icon: 'home', onClick: () => HK.go('home', {}, { reset: true }) }] });
    }
    const q = make(); missed = false;
    el.innerHTML = `
      <div class="topbar"><button class="icon-btn" id="bk">${icon('back')}</button><div class="grow"></div>
        <button class="icon-btn" id="say" aria-label="Repeat question" style="width:64px;height:64px;background:var(--blue-d);color:#fff">${icon('volume', 34)}</button><div class="grow"></div>
        <div class="g-progress" style="padding:0">${Array.from({ length: total }, (_, k) => `<i class="${k < i ? 'done' : ''}" style="width:12px"></i>`).join('')}</div></div>
      <p class="tap-question">${esc(q.say)}</p><div class="tap-grid">${q.opts.map((o, k) => `<button class="tap-opt" data-k="${k}">${o.html}</button>`).join('')}</div>`;
    $('#bk', el).onclick = () => HK.back();
    $('#say', el).onclick = () => speak(q.say);
    speechTimer = setTimeout(() => speak(q.say), 250);
    $$('.tap-opt', el).forEach(b => b.onclick = () => {
      const o = q.opts[+b.dataset.k];
      if (o.ok) {
        clearTimeout(speechTimer);
        if (o.id) playAnimal(b, o.id);
        if (!missed) first++;
        b.classList.add('ok'); Sfx.good(); learned(kind, q.item);
        speak(pick(['Well done!', 'Very good!', 'You did it!']) + (o.id ? ' This is the ' + o.label.toLowerCase() + '.' : ''));
        i++; $$('.tap-opt', el).forEach(choice => choice.disabled = true); answerTimer = setTimeout(draw, o.id ? 2200 : 1300);
      } else { clearTimeout(speechTimer); missed = true; b.classList.add('no'); Sfx.bad(); vibrate(80); speak('Try again. ' + q.say); }
    });
  };
  draw();
  return () => {
    clearTimeout(speechTimer);
    clearTimeout(answerTimer);
    HK.addLearnTime(c, Math.round((Date.now() - t0) / 1000));
  };
};

const ABC_EN = [['A', 'Apple'], ['B', 'Ball'], ['C', 'Cat'], ['D', 'Dog'], ['E', 'Egg'], ['F', 'Fish'], ['G', 'Goat'], ['H', 'Hat'], ['I', 'Insect'], ['J', 'Jug'], ['K', 'Kite'], ['L', 'Lion'], ['M', 'Mango'], ['N', 'Nest'], ['O', 'Orange'], ['P', 'Pen'], ['Q', 'Queen'], ['R', 'Rabbit'], ['S', 'Sun'], ['T', 'Tree'], ['U', 'Umbrella'], ['V', 'Van'], ['W', 'Water'], ['X', 'Box'], ['Y', 'Yam'], ['Z', 'Zebra']];
HK.screens.abc = el => {
  const c = Store.active();
  let i = 0;
  const t0 = Date.now();
  const draw = () => {
    const [L, w] = ABC_EN[i];
    const art = pic(w, 120);
    const rule = L === 'X' ? 'X is the last letter in box.' : L + ' is the first letter in ' + w.toLowerCase() + '.';
    window.HK_onSpeech = null;
    el.innerHTML = `
      <div class="topbar"><button class="icon-btn" id="bk" aria-label="Back">${icon('back')}</button><h1>Alphabet</h1>
        </div>
      <div class="center-col" style="justify-content:flex-start;padding-top:6px">
        <div class="lesson-card" style="width:100%;max-width:380px;padding:18px">
          <div style="font-size:120px;font-weight:700;line-height:1;color:var(--blue)">${L}<span style="font-size:80px;color:var(--coral)">${L.toLowerCase()}</span></div>
          ${art ? `<div style="display:flex;justify-content:center;margin:6px auto">${art}</div>` : ''}
          <div class="big notr" style="font-size:34px">${esc(w)}</div>
          ${L === 'X' ? '<p>X comes at the end of box.</p>' : ''}
        </div>
        <div class="btn-row" style="width:100%;max-width:380px;margin:14px 0">
          <button class="btn blue" id="say">${icon('volume', 24)} Listen</button>
          ${window.HugoNative?.canListen?.() ? `<button class="btn coral" id="mic">${icon('mic', 24)} Repeat</button>` : ''}
        </div>
        <p id="heard" class="muted" style="font-weight:600;min-height:20px"></p>
        <div class="btn-row" style="width:100%;max-width:380px;margin-top:auto;padding-bottom:16px">
          <button class="btn ghost" id="prev" aria-label="Previous letter" ${i ? '' : 'disabled'}>${icon('chevL', 24)}</button>
          <button class="btn" id="next" aria-label="Next letter" style="flex:3">${icon('chevR', 24)}</button>
        </div>
      </div>`;
    const sayButton = $('#say', el);
    sayButton.onclick = () => speak(rule);
    setTimeout(() => { if (sayButton.isConnected && !window.HK_onSpeech) speak(rule); }, 250);
    learned('letters', L);
    $('#bk', el).onclick = () => HK.back();
    $('#prev', el).onclick = () => { if (i) { i--; draw(); } };
    $('#next', el).onclick = () => { Sfx.tap(); i = (i + 1) % ABC_EN.length; draw(); };
    const mic = $('#mic', el);
    if (mic) mic.onclick = () => {
      if (window.HK_onSpeech) return;
      Voice.stop();
      window.speechSynthesis?.cancel();
      HugoNative.stopSpeaking?.();
      $('#heard', el).textContent = 'Listening…';
      window.HK_onSpeech = res => {
        window.HK_onSpeech = null;
        if (!mic.isConnected) return;
        const guesses = Array.isArray(res) ? res : [];
        const said = guesses[0];
        const ok = guesses.some(x => matchesDoorWord(x, w));
        $('#heard', el).textContent = said ? 'Heard: ' + said : 'No speech detected. Try again.';
        if (ok) { Sfx.good(); celebrateMascot(el, 'kobe'); speak("Very good!"); learned('words', w); } else if (said) speak('Good try! Listen again: ' + w);
      };
      HugoNative.listen('en-TZ');
    };
  };
  draw();
  return () => { window.HK_onSpeech = null; HK.addLearnTime(c, Math.round((Date.now() - t0) / 1000)); };
};

/* Placement uses the active learner's saved profile and entirely local question pools. */
/* Practice ideas for the parent, by topic the child missed in the assessment. */
const PLACE_TIPS={
  Colors:'Name the colours of things at home together: a red tomato, a green leaf, a yellow banana.',
  Shapes:'Look for circles, squares and triangles around the house: plates, windows, a roof.',
  Counting:'Count real things together every day: spoons, mangoes, shoes, steps to the door.',
  Letters:'Point to letters on packets, books and signs, and say their names together.',
  Sounds:'Play “I spy”: say a word like “mango” and ask which sound it starts with.',
  'Simple vocabulary':'Name fruits, animals and things as you see them, and ask the child to point to them.',
};
const PLACE_SUBJECT_TIPS={
  math:'Use everyday maths: count money at the shop, share food into equal parts, measure with cups when cooking.',
  read:'Read a short story together each evening and ask two questions about it: who was in it, and what happened.',
};
const PLACE_TOPIC_NAMES={Colors:'Colours','Simple vocabulary':'Naming things'};
/* The last assessment, for the parent dashboard. */
function placeReport(child) {
  const p=child.place;
  if(!p) return '';
  const level=Assessment.levels[p.level]||'';
  const when=p.at?new Date(p.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
  const again=`<button type="button" class="btn small ghost" data-place-again="${esc(child.id)}" style="margin-top:10px">${icon('repeat',16)} Take the check again</button>`;
  if(p.total==null) return `<p>Starting level: <b>${esc(level)}</b>${when?` · ${esc(when)}`:''}</p>${again}`;
  const early=p.level<=2;
  const labels=early?{math:'Numbers, colours and shapes',read:'Letters and words'}:{math:'Mathematics',read:'Reading and English'};
  const percent=p.total?Math.round(100*p.correct/p.total):0;
  const bars=['math','read'].map(k=>{const x=(p.subjects||{})[k]||{right:0,total:0};const w=x.total?Math.round(100*x.right/x.total):0;
    return `<div class="result-bar"><div class="result-bar-top"><span>${esc(labels[k])}</span><b>${x.right} of ${x.total}</b></div><div class="result-track"><span style="width:${w}%"></span></div></div>`;}).join('');
  const chips=list=>list.map(t=>`<span class="result-chip">${esc(PLACE_TOPIC_NAMES[t]||t)}</span>`).join('');
  const tips=[...new Set((p.missed||[]).map(t=>PLACE_TIPS[t]).filter(Boolean))].slice(0,3);
  const expected=p.expected??p.level;
  return `<p style="margin:0 0 10px"><b>${p.correct} of ${p.total} correct</b> (${percent}%)${when?` · ${esc(when)}`:''}</p>${bars}
    <p style="margin:12px 0 0">Starting level: <b>${esc(level)}</b>${p.level<expected?' · a little below their age and class':p.level>expected?' · above their age and class':''}</p>
    ${p.strong?.length?`<p style="margin:12px 0 6px;font-weight:700">Doing well</p><div class="result-chips">${chips(p.strong)}</div>`:''}
    ${p.missed?.length?`<p style="margin:12px 0 6px;font-weight:700">To practise</p><div class="result-chips">${chips(p.missed)}</div>`:''}
    ${tips.length?`<ul class="result-tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${again}`;
}

HK.screens.placement = el => {
  const learner=Store.active();
  let session;
  let transitionTimer;
  let audioTimer;
  let busy=false;
  let disposed=false;
  let failureMessage='';
  const live=()=>!disposed && el.isConnected;
  const currentLearner=()=>{
    const current=Store.active();
    if(!learner || current?.id!==learner.id) throw new Error('Learner profile changed');
    return current;
  };
  const leave=()=>HK.go('home', {}, {reset:true});
  const visual=choice=>{
    if(choice.dots) return pic(['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][choice.dots-1]||String(choice.dots),80);
    if(choice.color) return '<span aria-hidden="true" style="background:'+choice.color+';border-radius:16px;border:1px solid #8899b0;width:80%;height:65%;display:block"></span>';
    if(choice.shape) {
      const shape=SHAPES.find(value=>value[0].trim()===choice.shape);
      return shape ? shapeSvg(shape,'#1b7296',70) : esc(choice.label);
    }
    if(choice.picture) return pic(choice.picture,80) || esc(choice.label);
    return esc(choice.label);
  };
  function fail(stage,error) {
    if(!live()) return;
    clearTimeout(audioTimer);
    console.error('[HUGO KID] Assessment failed: '+stage+' ('+(error instanceof Error?error.name:'UnknownError')+').');
    busy=false;
    intro(failureMessage || 'The assessment could not open. Please try again.');
    $('#placement-status',el).focus();
  }
  function run(stage,action) {
    if(!live() || busy) return;
    busy=true;
    clearTimeout(audioTimer);
    const button=$('#placement-start',el);
    if(button) {button.disabled=true;button.textContent='Preparing…';}
    const status=$('#placement-status',el);
    if(status) {status.setAttribute('role','status');status.textContent='Preparing your assessment…';}
    el.setAttribute('aria-busy','true');
    transitionTimer=setTimeout(()=>{
      if(!live()) return;
      try {action();}
      catch(error) {fail(stage,error);}
      finally {busy=false;el.removeAttribute('aria-busy');}
    },50);
  }
  function intro(message='') {
    el.innerHTML = `<div class="center-col">
      ${mascot('nuru',110)}
      <h2>Find your learning level</h2>
      <p class="muted" style="max-width:320px">Answer a few short questions. A parent can help read the instructions.</p>
      <p id="placement-status" tabindex="-1" style="min-height:1.5em;color:var(--navy)" role="${message?'alert':'status'}">${esc(message)}</p>
      <button type="button" class="btn blue" id="placement-start" style="min-width:220px">${icon('play',22)} ${message?'Try again':'Start'}</button>
      <button type="button" class="btn ghost small" id="placement-skip">Skip for now</button></div>`;
    $('#placement-start',el).addEventListener('click',()=>run(session?'resume':'start',()=>{
      failureMessage='';
      const child=currentLearner();
      if(!session) {
        const validBirth=typeof child.birth==='string' && /^\d{4}-\d{2}-\d{2}$/.test(child.birth);
        const birth=validBirth?new Date(child.birth+'T00:00:00Z'):null;
        const age=birth && Number.isFinite(birth.getTime()) && birth<=new Date() && birth.toISOString().slice(0,10)===child.birth ? ageYears(child.birth) : null;
        const profile={age,grade:child.grade};
        if(Assessment.startingPoint(profile).profileReview) {
          failureMessage='The saved age and class are far apart. Ask a parent to check the profile, or skip for now.';
        }
        session=Assessment.create(profile);
      }
      showQuestion();
    }));
    $('#placement-skip',el).addEventListener('click',()=>{
      if(busy || !live()) return;
      try {
        const child=Store.active();
        if(child?.id===learner?.id && child && !child.placeAsked) Store.saveChild({...child,placeAsked:true});
        leave();
      } catch(error) {fail('skip',error);}
    });
  }
  function showQuestion() {
    currentLearner();
    const item=session.pickNext();
    if(!item) return finish();
    const choices=shuffle(item.choices.slice());
    const count=session.attempts.length+1;
    const readPrompt=item.subject==='math' || item.visual || item.topic==='Letters' || item.topic==='Sounds';
    el.innerHTML=`<div class="topbar">
      <span class="grow">Question ${count} of ${session.range.total}</span>
      <button type="button" class="icon-btn" id="placement-listen" aria-label="${readPrompt?'Read the question aloud':'Listen to instructions'}">${icon('volume',22)}</button></div>
      <h2 class="tap-question" id="placement-question" tabindex="-1">${esc(item.prompt)}</h2>
      <p id="placement-status" role="status" aria-live="polite" style="text-align:center"></p>
      <div class="tap-grid">${choices.map((choice,index)=>`<button type="button" class="tap-opt" data-option="${index}" aria-label="${esc(choice.label)}" style="height:auto;min-height:90px;overflow-wrap:anywhere;white-space:normal;font-size:clamp(17px,4.5vw,30px)">${visual(choice)}</button>`).join('')}</div>`;
    const title=$('#placement-question',el);
    const narrate=()=>{if(live() && title.isConnected && !busy) speak(readPrompt?item.prompt:'Read the question and choose an answer.');};
    $('#placement-listen',el).addEventListener('click',narrate);
    audioTimer=setTimeout(narrate,250);
    $$('.tap-opt',el).forEach(button=>button.addEventListener('click',()=>{
      if(busy || !live() || !title.isConnected) return;
      if(!session.answer(item.id,choices[+button.dataset.option].label)) return;
      $$('.tap-opt',el).forEach(choice=>{choice.disabled=true;});
      run('advance',showQuestion);
    }));
    title.focus();
  }
  function finish() {
    const child=currentLearner();
    const place={...session.results(),at:Date.now()};
    Store.saveChild({...child,place,placeAsked:true});
    const total=place.total||session.attempts.length, right=place.correct??session.attempts.filter(a=>a.correct).length;
    const wrong=total-right, percent=total?Math.round(100*right/total):0;
    const early=session.range.early;
    const labels=early?{math:'Numbers, colours and shapes',read:'Letters and words'}:{math:'Mathematics',read:'Reading and English'};
    const level=Assessment.levels[place.level], expected=place.expected??place.level;
    const compare=place.level===expected?'This matches what we expect for their age and class.'
      :place.level<expected?'This is a little below their age and class. Lessons start here and move up as the child improves.'
      :'This is above their age and class. Lessons will give the child more challenge.';
    const overall=percent>=80?'A great start. Let the child learn and play every day for 15 to 20 minutes; lessons get harder by themselves.'
      :percent>=50?'A good start. Practise the topics listed above together for about 10 minutes a day.'
      :'Start gently. Sit with the child for the first lessons, read the questions aloud and praise every try. Take this check again in two weeks.';
    const tips=[...new Set([...place.missed.map(topic=>PLACE_TIPS[topic]||PLACE_SUBJECT_TIPS[session.attempts.find(a=>a.topic===topic)?.subject]).filter(Boolean)])].slice(0,3);
    const bar=subject=>{const x=(place.subjects||{})[subject]||{right:0,total:0};const p=x.total?Math.round(100*x.right/x.total):0;
      return `<div class="result-bar"><div class="result-bar-top"><span>${esc(labels[subject])}</span><b>${x.right} of ${x.total}</b></div><div class="result-track"><span style="width:${p}%"></span></div></div>`;};
    const chips=list=>list.map(topic=>`<span class="result-chip">${esc(PLACE_TOPIC_NAMES[topic]||topic)}</span>`).join('');
    el.innerHTML=`<div class="scroll result-screen">
      <div class="result-head">${kidAvatar(child,72)}<div><h2>Well done, ${esc(child.name||'')}!</h2><p class="muted">Assessment complete</p></div></div>
      <div class="card result-score">
        <div class="result-ring" style="--p:${percent}" role="img" aria-label="${right} of ${total} correct"><b>${right}</b><small>of ${total}</small></div>
        <div><p class="result-big">${right} correct</p><p class="muted">${wrong} missed · ${percent}%</p></div>
      </div>
      <div class="card">${bar('math')}${bar('read')}</div>
      <div class="card"><h3>Suggested starting level: ${esc(level)}</h3><p>${esc(compare)}</p></div>
      ${place.strong.length?`<div class="card"><h3>Doing well</h3><div class="result-chips">${chips(place.strong)}</div></div>`:''}
      ${place.missed.length?`<div class="card"><h3>To practise</h3><div class="result-chips">${chips(place.missed)}</div></div>`:''}
      <div class="card"><h3>For the parent: what to do now</h3><p>${esc(overall)}</p>
        ${tips.length?`<ul class="result-tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
        ${AI.ready()?`<button type="button" class="btn ghost" id="placement-advice" style="margin-top:12px">${icon('help',18)} Get personal advice</button><div id="placement-advice-text" class="result-advice" role="status"></div>`:''}
      </div>
      <button type="button" class="btn block" id="placement-home">${icon('home',22)} Continue to home</button></div>`;
    $('#placement-home',el).addEventListener('click',leave);
    const adviceButton=$('#placement-advice',el);
    if(adviceButton) adviceButton.addEventListener('click',async()=>{
      const out=$('#placement-advice-text',el);
      adviceButton.disabled=true; out.textContent='Preparing advice…';
      const subjects=Object.entries(place.subjects||{}).map(([k,v])=>`${labels[k]}: ${v.right} of ${v.total}`).join('; ');
      try {
        const text=await AI.ask({maxTokens:500,
          system:'You advise Tanzanian parents about their child\'s learning. Write in simple, warm English for a parent. Give 4 short practical tips as lines starting with "- ", using everyday things found at home in Tanzania. No medical or diagnostic words, no comparing the child with others.',
          text:`Child: ${child.name||'the child'}, age ${child.birth?ageYears(child.birth):'unknown'}, class ${child.grade||'not given'}. Placement check: ${right} of ${total} correct. ${subjects}. Suggested starting level: ${level}; expected level for age and class: ${Assessment.levels[expected]}. Topics missed: ${place.missed.join(', ')||'none'}. Topics done well: ${place.strong.join(', ')||'none'}. What should the parent do this week?`});
        if(!live()) return;
        const lines=text.split('\n').map(l=>l.replace(/^\s*[-*•]\s*/,'').trim()).filter(Boolean).slice(0,6);
        out.innerHTML=`<ul class="result-tips">${lines.map(l=>`<li>${esc(l.replace(/\*\*/g,''))}</li>`).join('')}</ul>`;
        adviceButton.remove();
      } catch(error) { if(live()) {out.textContent=error.message||'Advice is not available right now.'; adviceButton.disabled=false;} }
    });
    setTimeout(()=>{ if(live()) speak(right>=total/2?`Well done! You got ${right} right.`:`Good try! You got ${right} right. Let's learn more together.`); },300);
    $('#placement-home',el).focus({preventScroll:true});
    const top=$('.result-screen',el); if(top) top.scrollTop=0;
  }
  intro(learner?'':'Choose a learner profile before starting.');
  return ()=>{
    disposed=true;
    clearTimeout(transitionTimer);
    clearTimeout(audioTimer);
  };
};
