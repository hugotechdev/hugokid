const JUNGLE_REGIONS = [
  /* vx, vy: where the trail meets the distance in the photo, as a share of its width and height. */
  { name: 'Forest Trail', landmark: 'Forest fork', photo: 0, scene: 'forest', vx: .47, vy: .47, surface: 'earth' },
  { name: 'River Crossing', landmark: 'River bridge', photo: 1, scene: 'river', vx: .5, vy: .37, surface: 'wood' },
  { name: 'Cave Passage', landmark: 'Cave gate', photo: 2, scene: 'cave', vx: .6, vy: .5, surface: 'stone' },
];
const JUNGLE_VIEW = 86;
const JUNGLE_PLAYER_DEPTH = 17;
const JUNGLE_RUNNERS = [
  { id: 'amani', name: 'Amani' },
  { id: 'baraka', name: 'Baraka' },
  { id: 'zuri', name: 'Zuri' },
  { id: 'juma', name: 'Juma' },
  { id: 'neema', name: 'Neema' },
];

function jungleRunner(child) {
  return JUNGLE_RUNNERS.find(runner => runner.id === child?.jungleRunner) || JUNGLE_RUNNERS[0];
}

function jungleRunnerOptions(current) {
  return `<div class="jungle-runners" role="group" aria-label="Choose your runner">${JUNGLE_RUNNERS.map(({ id, name }) => `
    <button type="button" data-jungle-runner="${id}" aria-pressed="${id === current.id}">
      <img src="img/life/jungle-portrait-${id}.webp" alt="" width="60" height="60">
      <span>${name}</span>
    </button>`).join('')}</div>`;
}

function bindJungleRunners(root, onSelect) {
  const buttons = $$('[data-jungle-runner]', root);
  buttons.forEach(button => button.onclick = () => {
    const chosen = JUNGLE_RUNNERS.find(runner => runner.id === button.dataset.jungleRunner);
    const child = Store.active();
    if (!chosen || !child) return;
    Store.saveChild({ ...child, jungleRunner: chosen.id });
    buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    Sfx.tap();
    onSelect?.(chosen);
  });
}

TUT.jungle = {
  revision: 2,
  rules: 'Swipe to dodge or jump. Choose the correct path before the trail guardian catches up.',
  steps: () => [
    { t: 'Swipe left or right to change lanes. You can also use the arrow buttons.', g: 'lr', ic: 'run' },
    { t: 'Swipe up or press Jump to clear a rock or log. Collect coins along the trail.', g: 'tap', ic: 'coin' },
    { t: 'Listen to Nuru at the fork. Try again after a wrong answer. Two wrong answers let the guardian catch up, and you can retry the fork.', g: 'tap', ic: 'flag' },
  ],
};

function jungleTrail(group, episode, leg, length) {
  const items = [];
  const spacing = [28, 23, 19][group];
  for (let distance = 21; distance < length - 24; distance += spacing) {
    const lane = rnd(3) - 1;
    const safeLane = lane === 0 ? (rnd(2) ? -1 : 1) : 0;
    const kind = (items.length / 4 + leg + episode) % 2 ? 'rock' : 'log';
    items.push({ distance, lane, kind });
    for (let i = 0; i < 3; i++) items.push({ distance: distance + i * 3, lane: safeLane, kind: 'coin' });
  }
  return items;
}

const junglePerf = FX.perf();

/* Draws the photo filling the screen, its vanishing point at (vx, vy) on screen, scaled by zoom about that point. */
function jungleBackdrop(ctx, image, width, height, vx, vy, zoom, shift) {
  const base = Math.max(width / image.width, height / image.height);
  const s = base * zoom;
  const px = vx * image.width, py = vy * image.height;
  ctx.drawImage(image, width * vx - px * s + shift, height * vy - py * s, image.width * s, image.height * s);
}

function drawJungle(ctx, width, height, state, region, art, reduceMotion) {
  if (!width || !height) return;
  const background = art.scenes[region.scene];
  const image = background.naturalWidth ? background : null;
  /* Line the trail up with the photo: work out where its vanishing point lands on this screen. */
  const base = image ? Math.max(width / image.width, height / image.height) : 1;
  const offX = image ? (width - image.width * base) / 2 : 0, offY = image ? (height - image.height * base) / 2 : 0;
  const vxScreen = image ? (offX + region.vx * image.width * base) / width : .5;
  const horizon = image ? offY + region.vy * image.height * base : height * .4;
  const roadBottom = height * 1.04;
  const project = (lane, depth) => {
    const t = Math.max(0, Math.min(1, 1 - depth / JUNGLE_VIEW));
    const perspective = Math.pow(t, 1.72);
    const center = width * (vxScreen + (.5 - vxScreen) * perspective);
    return {
      x: center + lane * width * (.03 + .26 * perspective),
      y: horizon + (roadBottom - horizon) * perspective,
      scale: .1 + .9 * perspective,
    };
  };
  const ellipse = (color, x, y, rx, ry) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  };
  const drawSprite = (img, x, y, h, flip) => {
    if (!img.naturalWidth) return;
    const w = h * img.naturalWidth / img.naturalHeight;
    if (flip) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore(); }
    else ctx.drawImage(img, x - w / 2, y - h, w, h);
  };
  const rich = !junglePerf.low && !reduceMotion;

  /* The photo moves toward the child: two copies zoom out of the vanishing point and cross-fade,
     so the real trail, trees and light stream past like a walk through the forest. */
  ctx.fillStyle = '#1f3327'; ctx.fillRect(0, 0, width, height);
  if (image) {
    const shift = -state.position * width * .02;
    const vx = vxScreen, vy = horizon / height;
    if (rich) {
      const phase = (state.travel / 34) % 1;
      const zoomOf = p => Math.pow(1.45, p);
      const older = (phase + .5) % 1;
      const weight = p => Math.sin(Math.PI * p);
      jungleBackdrop(ctx, image, width, height, vx, vy, zoomOf(older), shift);
      ctx.globalAlpha = weight(phase) / (weight(phase) + weight(older) + 1e-6);
      jungleBackdrop(ctx, image, width, height, vx, vy, zoomOf(phase), shift);
      ctx.globalAlpha = 1;
    } else {
      jungleBackdrop(ctx, image, width, height, vx, vy, 1.02 + .02 * Math.sin(state.travel * .4), shift);
    }
  }

  /* Plants and rocks along both sides pass close by, which gives the run its sense of speed. */
  const plants = art.plants, sideRocks = region.surface === 'stone';
  if (region.surface !== 'wood') {
    for (let tick = Math.floor((state.travel + JUNGLE_VIEW) / 6); tick >= Math.ceil(state.travel / 6); tick--) {
      const depth = tick * 6 - state.travel;
      /* Inside the cave the plants grow only near the entrance, along the walls. */
      if (sideRocks && depth > JUNGLE_VIEW * .45) continue;
      for (const side of [-1, 1]) {
        if ((tick + (side > 0 ? 1 : 0)) % 2) continue;
        const at = project(side * ((sideRocks ? 2.35 : 1.85) + ((tick * 13) % 5) * .12), depth);
        if (sideRocks && tick % 3 === 0) drawSprite(art.rock, at.x, at.y, 70 * at.scale, side < 0);
        else drawSprite(plants[(tick + (side > 0 ? 1 : 0)) % plants.length], at.x, at.y, (120 + ((tick * 7) % 4) * 26) * at.scale, (tick % 2) === 0);
      }
    }
  }

  for (const item of [...state.items].reverse()) {
    const depth = JUNGLE_PLAYER_DEPTH + item.distance - state.distance;
    if (item.done || depth < 0 || depth > JUNGLE_VIEW) continue;
    const { x, y, scale } = project(item.lane, depth);
    const size = Math.min(48, width * .127) * scale;
    if (item.kind === 'coin') {
      ellipse('#20180755', x, y + 1, size * .32, size * .09);
      ellipse('#9f5d11', x, y - size * .49, size * .28, size * .36);
      ellipse('#ffcc49', x - size * .04, y - size * .51, size * .22, size * .29);
      ellipse('#fff4a7', x - size * .11, y - size * .63, size * .056, size * .11);
    } else if (item.kind === 'rock') {
      FX.softShadow(ctx, x, y - size * .05, size * 1.9, size * .34, .45);
      drawSprite(art.rock, x, y + size * .04, size * 1.25);
    } else {
      FX.softShadow(ctx, x, y - size * .05, size * 1.7, size * .3, .45);
      drawSprite(art.log, x, y + size * .04, size * .95);
    }
  }

  const gateDepth = state.length - state.distance + JUNGLE_PLAYER_DEPTH;
  if (gateDepth < JUNGLE_VIEW) {
    const gates = state.question.values;
    for (let lane = -1; lane <= 1; lane++) {
      const { x, y, scale } = project(lane, gateDepth + 10);
      const wide = width * .104 * scale;
      const tall = Math.min(height * .16, width * .25) * scale;
      ctx.fillStyle = '#533a27';
      ctx.fillRect(x - wide, y - tall, wide * .17, tall);
      ctx.fillRect(x + wide * .83, y - tall, wide * .17, tall);
      const selected = state.phase === 'crossing' && state.lane === lane;
      ctx.fillStyle = selected ? '#18835f' : '#d4a56c';
      rr(ctx, x - wide * 1.04, y - tall, wide * 2.08, tall * .4, 4 * scale); ctx.fill();
      if (state.phase !== 'running') {
        ctx.fillStyle = selected ? '#fff' : '#302519';
        ctx.font = 'bold ' + Math.max(9, tall * .27) + 'px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(gates[lane + 1]), x, y - tall * .795);
      }
    }
  }

  const runner = project(state.position, JUNGLE_PLAYER_DEPTH);
  const size = Math.min(150, width * .32, height * .34);
  const lift = state.jump ? Math.sin(Math.PI * state.jump / .8) : 0;
  const running = state.phase === 'running' || state.phase === 'crossing';
  const stride = running && !reduceMotion ? Math.sin(state.travel * 1.7) : 0;
  ellipse('#130f0b76', runner.x, runner.y, size * (.28 - .08 * lift), size * .066);
  ctx.save();
  ctx.translate(runner.x, runner.y - size * .65 * lift - Math.abs(stride) * 5);
  ctx.rotate(stride * .07);
  if (stride < 0) ctx.scale(-1, 1);
  const sprite = art.runner;
  if (sprite.naturalWidth) {
    const spriteWidth = size * sprite.naturalWidth / sprite.naturalHeight;
    ctx.drawImage(sprite, -spriteWidth / 2, -size, spriteWidth, size);
  }
  ctx.restore();
  if (art.guardian.naturalWidth) {
    const guardian = project(state.position * .75 - .32, JUNGLE_PLAYER_DEPTH - 11 + state.guardian * 4.8);
    const guardianSize = size * .78;
    ellipse('#130f0b72', guardian.x, guardian.y, guardianSize * .31, guardianSize * .08);
    const ratio = art.guardian.naturalWidth / art.guardian.naturalHeight;
    ctx.save();
    ctx.translate(guardian.x, guardian.y - Math.abs(stride) * 6);
    if (stride < 0) ctx.scale(-1, 1);
    ctx.drawImage(art.guardian, -guardianSize * ratio / 2, -guardianSize, guardianSize * ratio, guardianSize);
    ctx.restore();
  }
  /* Specks of light drifting in the air (forest) or dust in the cave light. */
  if (rich) {
    const t = state.travel * .07;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 71 + t * (6 + i % 4) * 9) % (width + 40)) - 20;
      const fy = horizon * (.5 + (i * 37 % 100) / 100 * 1.2) + Math.sin(t * 3 + i) * 14;
      const glow = .45 + .55 * Math.sin(t * 6 + i * 1.7);
      ctx.fillStyle = `rgba(255,240,170,${.45 * glow})`;
      ctx.beginPath(); ctx.arc(fx, fy, 1.4 + (i % 3) * .6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

HK.screens.g_jungle = (el, { level } = {}) => {
  const kit = GK.frame(el, 'jungle', { level });
  const board = gameCanvas(kit);
  const group = kit.g ?? 0;
  const legs = kit.episode.items.length;
  const length = [114, 132, 150][group] + (kit.level - 1) % 6 * 3;
  const speed = [12, 15, 18][group] + Math.floor((kit.level - 1) / 6);
  const asset = src => { const image = new Image(); image.src = src; return image; };
  const art = {
    scenes: Object.fromEntries(JUNGLE_REGIONS.map(region => [region.scene, asset('img/real/jungle-bg-' + region.scene + '.webp')])),
    guardian: asset('img/life/jungle-guardian.webp'),
    plants: ['fern', 'broadleaf', 'bush'].map(name => asset('img/real/jungle-plant-' + name + '.webp')),
    rock: asset('img/real/jungle-rock.webp'),
    log: asset('img/real/jungle-log.webp'),
    runners: new Map(),
  };
  function selectRunner({ id, name }) {
    if (!art.runners.has(id)) art.runners.set(id, asset('img/life/jungle-runner-' + id + '.webp'));
    art.runner = art.runners.get(id);
    runnerButton.setAttribute('aria-label', 'Change runner. Current runner: ' + name);
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let region;
  const state = { leg: 0, length, travel: 0, lane: 0, position: 0, jump: 0, slow: 0, phase: 'running', firstTry: 0, guardian: 0 };
  const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ' ': 'jump' };
  const controls = document.createElement('div');
  controls.className = 'jungle-controls';
  controls.innerHTML = '<button type="button" data-move="left" aria-label="Move left">' + icon('chevL', 25)
    + '</button><button type="button" data-move="jump">Jump</button><button type="button" data-move="right" aria-label="Move right">'
    + icon('chevR', 25) + '</button>';
  const status = document.createElement('div');
  status.className = 'jungle-status';
  status.innerHTML = '<b></b><span></span><button type="button" class="jungle-change">Runner</button><progress max="100" value="0" aria-label="Trail progress"></progress>';
  const fork = document.createElement('div');
  fork.className = 'jungle-fork';
  fork.hidden = true;
  const notice = document.createElement('p');
  notice.className = 'jungle-notice';
  notice.setAttribute('role', 'status');
  kit.body.classList.add('jungle-run');
  kit.body.append(status, notice, controls, fork);
  const progress = $('progress', status);
  const runnerButton = $('.jungle-change', status);
  selectRunner(jungleRunner(kit.child));
  runnerButton.onclick = () => {
    if (kit.paused || kit.ended) return;
    kit.paused = true;
    const resume = () => { kit.paused = false; runnerButton.focus(); };
    const picker = modal(el, {
      title: 'Choose your runner',
      html: jungleRunnerOptions(jungleRunner(Store.active())),
      buttons: [{ label: 'Keep playing', onClick: resume }],
    });
    picker.onGameBack = () => { picker.remove(); resume(); };
    bindJungleRunners(picker, selectRunner);
    $('[aria-pressed="true"]', picker)?.focus();
  };

  function startLeg() {
    region = JUNGLE_REGIONS[(kit.level - 1 + state.leg) % JUNGLE_REGIONS.length];
    state.phase = 'running';
    state.distance = 0;
    state.jump = 0;
    state.slow = 0;
    state.missed = false;
    state.wrongPaths = 0;
    state.guardian = 0;
    state.nextStep = state.travel + 3;
    state.items = jungleTrail(group, kit.level, state.leg, length);
    const item=kit.episode.items[state.leg];
    const line=[item.context,item.text].filter(Boolean).join(' ');
    state.question={...item,text:line,say:item.say||line,hint:item.explanation || 'Read the clue carefully.',values:item.choices?shuffle(item.choices.slice()):[]};
    kit.hint = 'Swipe sideways to dodge, or press Jump. Read the clue at the next fork.';
    $('b', status).textContent = region.name;
    $('span', status).textContent = 'Trail ' + (state.leg + 1) + ' of ' + legs;
    progress.value = 100 * state.leg / legs;
    fork.hidden = true;
    controls.hidden = false;
    notice.textContent = '';
  }

  function choosePath(value, lane, button) {
    if (kit.paused || kit.ended || state.phase !== 'question' || button.getAttribute('aria-disabled') === 'true') return;
    const q = state.question;
    const feedback = $('.jungle-feedback', fork);
    if (value !== q.answer) {
      state.missed = true;
      state.wrongPaths++;
      button.setAttribute('aria-disabled', 'true');
      Sfx.bad();
      if (state.wrongPaths === 2) return catchUp();
      feedback.textContent = 'The guardian is getting closer. ' + q.hint;
      speak(feedback.textContent);
      return;
    }
    if (!state.missed) state.firstTry++;
    kit.addCoins(state.missed ? 2 : 4);
    Sfx.good();
    speak('Correct! The path is open.');
    state.lane = lane;
    state.phase = 'crossing';
    state.wrongPaths = 0;
    state.crossing = 0;
    fork.hidden = true;
    notice.textContent = 'Path open!';
  }

  function catchUp() {
    state.phase = 'caught';
    kit.hint = state.question.hint;
    const line = 'The guardian caught up. Try the fork again!';
    fork.innerHTML = `<h2>${line}</h2><button type="button" class="btn block" id="jungle-retry">Try again</button>`;
    const retry = $('#jungle-retry', fork);
    retry.onclick = () => {
      if (kit.paused || kit.ended || state.phase !== 'caught') return;
      state.wrongPaths = 0;
      state.phase = 'running';
      state.distance = length - 18;
      controls.hidden = false;
      fork.hidden = true;
      runnerButton.focus({ preventScroll: true });
    };
    retry.focus({ preventScroll: true });
    speak(line);
  }

  function showFork() {
    state.phase = 'question';
    state.jump = 0;
    controls.hidden = true;
    notice.textContent = '';
    const q = state.question;
    kit.hint = q.say + ' ' + q.hint;
    if (q.format==='writing') {
      fork.innerHTML=`<h2>${esc(q.text)}</h2>${EpisodePlay.draftForm('Write your own ending before you cross.')}`;
      fork.hidden=false;
      EpisodePlay.draft(fork,()=>{
        if (kit.paused || kit.ended) return;
        state.phase='crossing'; state.crossing=0; state.lane=0;
        fork.hidden=true;
      });
      return;
    }
    fork.innerHTML = `
      <div class="jungle-clue">${mascot('nuru', 44)}<div><span>${esc(kit.episode.topic)}</span><h2 tabindex="-1" class="notr">${esc(q.text)}</h2></div>
        <button type="button" class="icon-btn" aria-label="Repeat question">${icon('volume', 22)}</button></div>
      <p class="jungle-feedback" aria-live="polite">Choose the correct path to stay ahead.</p>
      <div class="jungle-paths notr">${q.values.map((value, index) =>
        `<button type="button" data-path="${index}" class="${kit.episode.early && hasPic(value) ? 'with-pic' : ''}" aria-label="${['Left', 'Middle', 'Right'][index]} path, ${esc(value)}">${kit.episode.early && hasPic(value) ? pic(value, 54) + picCap(value) : `<span>${esc(value)}</span>`}</button>`).join('')}</div>`;
    fork.hidden = false;
    $('.jungle-clue button', fork).onclick = () => { if (!kit.paused) speak(q.say); };
    $$('.jungle-paths button', fork).forEach((button, index) => {
      button.onclick = () => choosePath(q.values[index], index - 1, button);
    });
    $('h2', fork).focus({ preventScroll: true });
    speak(q.say);
  }

  function move(direction) {
    if (kit.paused || kit.ended || state.phase !== 'running') return;
    if (direction === 'jump') {
      if (!state.jump) {
        state.jump = .8;
        Sfx.tone(360, .11, 'sine', .10, 0, 620);
      }
      return;
    }
    state.lane = Math.max(-1, Math.min(1, state.lane + (direction === 'left' ? -1 : 1)));
  }

  controls.onclick = event => {
    const button = event.target.closest('[data-move]');
    if (button) move(button.dataset.move);
  };
  let gesture;
  board.cv.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || state.phase !== 'running' || kit.paused) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    board.cv.setPointerCapture?.(event.pointerId);
  });
  board.cv.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 'left' : 'right');
    else if (dy < -24) move('jump');
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const bounds = board.cv.getBoundingClientRect();
      const fraction = (event.clientX - bounds.left) / bounds.width;
      move(fraction < .33 ? 'left' : fraction > .67 ? 'right' : 'jump');
    }
  });
  board.cv.addEventListener('pointercancel', () => { gesture = null; });
  const keydown = event => {
    if (event.repeat || kit.paused || kit.ended) return;
    if (state.phase === 'question' && state.question.format!=='writing' && /^[123]$/.test(event.key)) {
      event.preventDefault();
      const index = +event.key - 1;
      $$('[data-path]', fork)[index]?.click();
    } else if (state.phase === 'running' && keys[event.key] && !(event.key === ' ' && event.target.closest?.('button'))) {
      event.preventDefault();
      move(keys[event.key]);
    }
  };
  window.addEventListener('keydown', keydown);

  function advance(dt) {
    state.position += (state.lane - state.position) * Math.min(1, dt * 11);
    const pressure = Math.max(state.wrongPaths, state.slow ? .85 : 0);
    state.guardian += (pressure - state.guardian) * Math.min(1, dt * 5);
    if (state.phase === 'question' || state.phase === 'caught' || state.phase === 'finished') return;
    if (state.phase === 'crossing') {
      state.crossing += dt;
      state.distance += speed * dt;
      state.travel += speed * dt;
      if (state.crossing >= 1.12) {
        state.leg++;
        if (state.leg < legs) startLeg();
        else {
          state.phase = 'finished';
          const scored=kit.episode.items.filter(item=>item.format!=='writing').length;
          const stars = state.firstTry === scored ? 3 : state.firstTry >= scored - 1 ? 2 : 1;
          kit.finish({ stars, text: 'Trail complete! Correct on the first try: ' + state.firstTry + '/' + scored });
        }
      }
      return;
    }
    if (state.slow > 0) {
      state.slow = Math.max(0, state.slow - dt);
      if (!state.slow) notice.textContent = '';
    }
    state.jump = Math.max(0, state.jump - dt);
    const remaining = length - state.distance;
    const pace = remaining < 15 ? .56 + .44 * (remaining / 15) : 1;
    const distance = speed * pace * (state.slow ? .48 : 1) * dt;
    state.distance = Math.min(length, state.distance + distance);
    state.travel += distance;
    if (state.travel >= state.nextStep) {
      state.nextStep += 3;
      if (!state.jump) Sfx.tone(region.surface === 'wood' ? 165 : 92, .055, 'triangle', .047, 0, 60);
    }
    for (const item of state.items) {
      if (item.done || item.distance > state.distance) continue;
      item.done = true;
      if (Math.abs(item.lane - state.position) > .38) continue;
      if (item.kind === 'coin') kit.addCoins(1);
      else if (Math.sin(Math.PI * state.jump / .8) < .42) {
        state.slow = .7;
        notice.textContent = 'Watch the trail!';
        Sfx.bad();
        vibrate(38);
      }
    }
    progress.value = 100 * (state.leg + state.distance / length) / legs;
    if (state.distance === length) showFork();
  }

  startLeg();
  const stop = loopRun(dt => {
    if (document.hidden || kit.ended) return;
    if (!kit.paused) advance(dt);
    junglePerf.tick(dt);
    drawJungle(board.ctx, board.W, board.H, state, region, art, reduced);
  });
  return () => {
    stop();
    board.off();
    window.removeEventListener('keydown', keydown);
    kit.cleanup();
  };
};
