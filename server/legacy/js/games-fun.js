function gameCanvas(kit) {
  kit.body.innerHTML = '<canvas class="full"></canvas>';
  const cv = $("canvas", kit.body), ctx = cv.getContext("2d");
  const s = { W: 0, H: 0 };
  let density;
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = kit.body.clientWidth, height = kit.body.clientHeight;
    if (width === s.W && height === s.H && density === dpr) return;
    s.W = width;
    s.H = height;
    density = dpr;
    cv.width = s.W * dpr;
    cv.height = s.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  observer == null ? void 0 : observer.observe(kit.body);
  window.addEventListener("resize", resize);
  s.cv = cv;
  s.ctx = ctx;
  s.off = () => {
    observer == null ? void 0 : observer.disconnect();
    window.removeEventListener("resize", resize);
  };
  return s;
}
function loopRun(fn) {
  let raf, last = performance.now(), stop = false;
  const f = (t) => {
    const dt = Math.min(0.05, (t - last) / 1e3);
    last = t;
    if (!stop) {
      fn(dt);
      raf = requestAnimationFrame(f);
    }
  };
  raf = requestAnimationFrame(f);
  return () => {
    stop = true;
    cancelAnimationFrame(raf);
  };
}
const RUNNER_SHIRTS = { amani: "#0E8C8A", baraka: "#1F4FB0", juma: "#8E6223", neema: "#74508A", zuri: "#D64E43" };
function drawRunnerKid(ctx, x, foot, size, o) {
  const s = size / 100, p = o.phase || 0, air = !!o.air;
  const shirt = o.shirt || "#1EA7F0", skin = "#7A4A2C", skinLight = "#9A6440", shorts = "#26355C";
  ctx.save();
  ctx.translate(x, foot);
  ctx.scale(s, s);
  if (o.lean) ctx.rotate(o.lean);
  const limb = (x1, y1, a1, len1, bend, len2, w, col, colEnd) => {
    const kx = x1 + Math.sin(a1) * len1, ky = y1 + Math.cos(a1) * len1;
    const a2 = a1 - bend;
    const fx = kx + Math.sin(a2) * len2, fy = ky + Math.cos(a2) * len2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    return [fx, fy, a2, kx, ky, colEnd];
  };
  const leg = (ph, dark) => {
    let thigh, knee;
    if (air) {
      thigh = dark ? -0.7 : 0.9;
      knee = dark ? 0.4 : 1.6;
    } else {
      thigh = Math.sin(ph) * 0.85;
      knee = 0.25 + Math.max(0, Math.cos(ph)) * 1.45;
    }
    const [fx, fy, a2, kx, ky] = limb(0, -42, thigh, 21, knee, 21, 9.5, dark ? "#5E3820" : skin);
    ctx.strokeStyle = dark ? "#1C2747" : shorts;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(kx * 0.55, -42 + (ky + 42) * 0.55);
    ctx.stroke();
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-a2 * 0.35);
    ctx.fillStyle = dark ? "#C9CED8" : "#FFFFFF";
    FX.rr(ctx, -4, -4, 15, 8, 4);
    ctx.fill();
    ctx.fillStyle = dark ? "#8A2B25" : "#E2463B";
    FX.rr(ctx, -4, 1, 15, 4, 2);
    ctx.fill();
    ctx.restore();
  };
  const arm = (ph, dark) => {
    const up = air ? dark ? -1.1 : 1.9 : -Math.sin(ph) * 0.95;
    limb(2, -64, up, 15, air ? -0.5 : -1.35, 14, 7.5, dark ? "#5E3820" : skinLight);
  };
  leg(p + Math.PI, true);
  arm(p, true);
  const torso = ctx.createLinearGradient(-10, -70, 12, -40);
  torso.addColorStop(0, shirt);
  torso.addColorStop(1, "rgba(0,0,0,.35)");
  ctx.fillStyle = shirt;
  FX.rr(ctx, -10, -70, 22, 32, 9);
  ctx.fill();
  ctx.fillStyle = torso;
  ctx.globalAlpha = 0.45;
  FX.rr(ctx, -10, -70, 22, 32, 9);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#E8A92E";
  FX.rr(ctx, -17, -68, 10, 22, 4);
  ctx.fill();
  ctx.fillStyle = "#B57A14";
  ctx.fillRect(-17, -60, 10, 2.5);
  leg(p, false);
  if (FX.ready(o.head)) {
    const hw = 50, hh = 50;
    ctx.save();
    ctx.translate(4, -86 + Math.abs(Math.sin(p)) * (air ? 0 : 1.6));
    ctx.drawImage(o.head, -hw / 2, -hh / 2, hw, hh);
    ctx.restore();
  } else {
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(4, -84, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  arm(p + Math.PI, false);
  ctx.restore();
}
function drawHeart(ctx, x, y, s, color = "#F65B4F") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  const g = ctx.createLinearGradient(0, -10, 0, 12);
  g.addColorStop(0, "#FF8A7E");
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-14, 0, -12, -12, 0, -6);
  ctx.bezierCurveTo(12, -12, 14, 0, 0, 10);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath();
  ctx.ellipse(-5, -5, 3, 2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawAcacia(ctx, x, base, h, tone = 1) {
  ctx.save();
  ctx.translate(x, base);
  ctx.strokeStyle = "rgba(".concat(78 * tone, ",").concat(52 * tone, ",").concat(30 * tone, ",1)");
  ctx.lineCap = "round";
  ctx.lineWidth = h * 0.06;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-h * 0.04, -h * 0.4, h * 0.02, -h * 0.62);
  ctx.stroke();
  ctx.lineWidth = h * 0.035;
  ctx.beginPath();
  ctx.moveTo(h * 0.01, -h * 0.45);
  ctx.lineTo(-h * 0.22, -h * 0.72);
  ctx.moveTo(h * 0.02, -h * 0.5);
  ctx.lineTo(h * 0.26, -h * 0.74);
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -h, 0, -h * 0.62);
  g.addColorStop(0, "rgb(".concat(110 * tone, ",").concat(150 * tone, ",").concat(62 * tone, ")"));
  g.addColorStop(1, "rgb(".concat(58 * tone, ",").concat(92 * tone, ",").concat(36 * tone, ")"));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.78, h * 0.5, h * 0.12, 0, 0, Math.PI * 2);
  ctx.ellipse(-h * 0.22, -h * 0.84, h * 0.26, h * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(h * 0.24, -h * 0.83, h * 0.24, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
const hash01 = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const speedStart = (g) => [230, 300, 370][g] * 2.6;
HK.screens.g_runner = (el, p) => {
  const kit = GK.frame(el, "runner", { level: p.level });
  const C = gameCanvas(kit), ctx = C.ctx;
  kit.body.classList.add("game-canvas", "fx-canvas");
  const who = jungleRunner(kit.child);
  const art = { head: FX.img("img/life/jungle-portrait-" + who.id + ".webp"), sky: FX.img("img/real/runner-bg.webp"), path: FX.img("img/real/runner-ground.webp"), bush: FX.img("img/real/runner-bush.webp"), tortoise: FX.img("img/safari/kobe.webp") };
  const shirt = RUNNER_SHIRTS[who.id] || kit.child.color;
  const hearts0 = kit.g === 0 ? 99 : 3;
  const S = { y: 0, vy: 0, on: true, dist: 0, hearts: hearts0, inv: 0, obs: [], next: speedStart(kit.g), t: 0, slow: 0, phase: 0, dustT: 0, flash: 0 };
  const speed = [230, 300, 370][kit.g] + kit.level * 12;
  const LEN = 5e3 + kit.level * 600;
  const ps = FX.particles(), cam = FX.camera();
  const ground = () => C.H * 0.79;
  const kidH = () => Math.max(96, Math.min(150, C.H * 0.2));
  const px = () => C.W * 0.24;
  S.y = ground();
  const jump = () => {
    if (S.on && !kit.paused && !kit.ended) {
      S.vy = -Math.sqrt(2 * 2e3 * kidH() * 1.08);
      S.on = false;
      Sfx.jump();
      ps.dust(px(), ground(), 6);
    }
  };
  C.cv.addEventListener("pointerdown", jump);
  const key = (e) => {
    if (e.key === " " || e.key === "ArrowUp") jump();
  };
  window.addEventListener("keydown", key);
  speak("Tap the screen to jump");
  kit.revive = () => {
    S.hearts = Math.max(1, Math.min(2, hearts0));
    S.inv = 2.5;
    S.obs = S.obs.filter((o) => o.t === "coin" || o.x > px() + 260);
  };
  const perf = FX.perf();
  const stop = loopRun((dt) => {
    perf.tick(dt);
    if (!kit.paused && !kit.ended) {
      S.t += dt;
      if (S.inv > 0) S.inv -= dt;
      if (S.slow > 0) S.slow -= dt;
      if (S.flash > 0) S.flash -= dt;
      const v = speed * (S.slow > 0 ? 0.5 : 1), dx = v * dt;
      S.dist += dx;
      S.phase += dt * v / 26;
      S.vy += 2e3 * dt;
      S.y += S.vy * dt;
      if (S.y >= ground()) {
        if (!S.on) {
          ps.dust(px(), ground(), 8);
          Sfx.step();
        }
        S.y = ground();
        S.vy = 0;
        S.on = true;
      }
      S.dustT -= dt;
      if (S.on && S.dustT <= 0) {
        S.dustT = 0.11;
        ps.dust(px() - 10, ground() - 2, 1);
      }
      if (S.dist > S.next && S.dist < LEN - 400) {
        const r = Math.random(), x = C.W + 60, kh2 = kidH();
        if (r < 0.38) S.obs.push({ t: "rock", x, w: kh2 * 0.42, h: kh2 * 0.3, seed: Math.random() * 9 });
        else if (r < 0.66) S.obs.push({ t: "log", x, w: kh2 * 0.52, h: kh2 * 0.24 });
        else if (r < 0.86 || kit.g < 2) S.obs.push({ t: "tortoise", x, w: kh2 * 0.48, h: kh2 * 0.42 });
        else S.obs.push({ t: "bird", x, w: 44, h: 26, y: ground() - kh2 * 1.25 });
        const high = rnd(2);
        for (let k = 0; k < 3; k++) S.obs.push({ t: "coin", x: x + 120 + k * 38, y: ground() - kh2 * (high ? 1.55 : 0.5) - (high ? Math.sin((k + 0.5) / 3 * Math.PI) * 20 : 0) });
        S.next = S.dist + [540, 430, 350][kit.g] + rnd(260);
      }
      S.obs.forEach((o) => {
        o.x -= dx * (o.t === "tortoise" ? 1.04 : o.t === "bird" ? 1.2 : 1);
      });
      const kx = px(), kh = kidH();
      for (const o of S.obs) {
        if (o.gone) continue;
        if (o.t === "coin") {
          if (Math.abs(o.x - kx) < 26 && o.y > S.y - kh * 1.05 && o.y < S.y + 10) {
            o.gone = true;
            kit.addCoins(1);
            ps.burst(o.x, o.y, { n: 8, colors: ["#FFE27A", "#FFC20E", "#fff"], type: "spark", speed: 160, g: 0, life: 0.4 });
            ps.text(o.x, o.y - 16, "+1");
          }
          continue;
        }
        const top = o.t === "bird" ? o.y - o.h / 2 : ground() - o.h, bottom = o.t === "bird" ? o.y + o.h / 2 : ground();
        const hitX = Math.abs(o.x - kx) < o.w / 2 + kh * 0.14;
        const hitY = S.y > top + 6 && S.y - kh * 0.95 < bottom;
        if (hitX && hitY && S.inv <= 0) {
          o.gone = true;
          Sfx.crash();
          vibrate(120);
          cam.kick(9, 0.35);
          S.flash = 0.25;
          ps.burst(kx + 10, S.y - kh * 0.5, { n: 14, colors: ["#FFE27A", "#fff", "#F65B4F"], type: "spark", speed: 260, g: 300, life: 0.5 });
          if (hearts0 > 9) S.slow = 0.8;
          else {
            S.hearts--;
            S.inv = 1.4;
            if (S.hearts <= 0) {
              kit.finish({ won: false, text: "You ran out of hearts" });
            }
          }
        }
      }
      S.obs = S.obs.filter((o) => !o.gone && o.x > -120);
      if (S.dist < LEN) kit.curriculumProgress(S.dist / LEN);
      if (S.dist >= LEN && !kit.ended) {
        ps.burst(kx, S.y - kh, { n: 40, speed: 360, life: 1.2 });
        Sfx.cheer();
        kit.finish({ stars: hearts0 > 9 ? 3 : Math.max(1, S.hearts), text: "You reached the finish!" });
      }
    }
    ps.update(dt);
    cam.update(dt);
    draw();
  });
  function draw() {
    const W = C.W, H = C.H, g = ground(), kh = kidH(), D = S.dist;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    cam.apply(ctx);
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, "#7EC3EE");
    sky.addColorStop(1, "#F6E3B8");
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, g + 20);
    FX.scrollStrip(ctx, art.sky, D * 0.08, -10, g * 1.02 + 10, W);
    if (FX.ready(art.path)) {
      const gap = 260, near = D * 0.75;
      for (let i = Math.floor((near - 200) / gap); i < (near + W + 200) / gap; i++) {
        if (hash01(i + 11) < 0.35) continue;
        FX.sprite(ctx, art.bush, i * gap - near + hash01(i) * 120, g + 4, 64 + hash01(i + 3) * 46, { flip: hash01(i + 5) < 0.5, shadow: false });
      }
      const th = H - g + 22, tw = art.path.naturalWidth * th / art.path.naturalHeight;
      let x = -(D % tw + tw) % tw;
      for (; x < W; x += tw) ctx.drawImage(art.path, x, g - 18, tw + 1, th);
    } else {
      const mid = D * 0.5, gap = 520;
      for (let i = Math.floor((mid - 300) / gap); i < (mid + W + 300) / gap; i++) {
        if (hash01(i + 4) < 0.45) continue;
        drawAcacia(ctx, i * gap - mid + hash01(i) * 200, g - 18, 120 + hash01(i + 9) * 60, 1);
      }
      for (let i = Math.floor((D * 0.75 - 100) / 90); i < (D * 0.75 + W + 100) / 90; i++) {
        const x = i * 90 - D * 0.75 + hash01(i * 3) * 50;
        const r = 14 + hash01(i * 5) * 16;
        const b = ctx.createRadialGradient(x - r * 0.3, g - r * 0.9, 2, x, g - r * 0.4, r * 1.3);
        b.addColorStop(0, "#9CC25A");
        b.addColorStop(1, "#4F7A2B");
        ctx.fillStyle = b;
        ctx.beginPath();
        ctx.ellipse(x, g - r * 0.35, r * 1.3, r * 0.75, 0, Math.PI, 0);
        ctx.fill();
      }
      const dirt = ctx.createLinearGradient(0, g, 0, H);
      dirt.addColorStop(0, "#E2B97F");
      dirt.addColorStop(0.18, "#C9955A");
      dirt.addColorStop(1, "#7A5230");
      ctx.fillStyle = dirt;
      ctx.fillRect(-20, g, W + 40, H - g + 20);
      ctx.fillStyle = "#7FA640";
      ctx.fillRect(-20, g - 3, W + 40, 5);
      ctx.strokeStyle = "rgba(120,80,40,.22)";
      ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        const y = g + 16 + k * 22;
        ctx.setLineDash([60, 40 + k * 12]);
        ctx.lineDashOffset = D * (1 + k * 0.15);
        ctx.beginPath();
        ctx.moveTo(-20, y);
        ctx.lineTo(W + 20, y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (let i = Math.floor((D - 60) / 26); i < (D + W + 60) / 26; i++) {
        const x = i * 26 - D;
        ctx.strokeStyle = "#6E9A3C";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, g);
        ctx.lineTo(x - 3, g - 6 - hash01(i) * 6);
        ctx.moveTo(x + 4, g);
        ctx.lineTo(x + 6, g - 5 - hash01(i + 2) * 5);
        ctx.stroke();
      }
      for (let i = Math.floor((D - 60) / 47); i < (D + W + 60) / 47; i++) {
        const x = i * 47 - D, y = g + 14 + hash01(i * 7) * (H - g - 30);
        ctx.fillStyle = hash01(i) > 0.5 ? "rgba(90,60,30,.25)" : "rgba(255,240,210,.25)";
        ctx.beginPath();
        ctx.ellipse(x, y, 3 + hash01(i * 2) * 6, 2 + hash01(i * 4) * 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const fx = px() + (LEN - D);
    if (fx < W + 80) {
      const ah = kh * 1.9;
      ctx.fillStyle = "#0D2461";
      ctx.fillRect(fx - 4, g - ah, 8, ah);
      ctx.fillRect(fx + 96, g - ah, 8, ah);
      for (let k = 0; k < 10; k++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (k + j) % 2 ? "#0D2461" : "#fff";
        ctx.fillRect(fx + k * 10, g - ah + j * 10, 10, 10);
      }
      ctx.fillStyle = "#F65B4F";
      FX.rr(ctx, fx + 8, g - ah + 24, 88, 22, 6);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "900 13px Outfit, Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FINISH", fx + 52, g - ah + 39);
      ctx.textAlign = "left";
    }
    S.obs.forEach((o) => {
      if (o.t === "coin") FX.coin(ctx, o.x, o.y, 11, S.t + o.x * 0.01);
      else if (o.t === "rock") FX.rock(ctx, o.x, g, o.w, o.h, o.seed);
      else if (o.t === "log") FX.log(ctx, o.x, g, o.w, o.h);
      else if (o.t === "tortoise") {
        if (!FX.sprite(ctx, art.tortoise, o.x, g + 2, o.h * 1.25, { flip: true, shadowW: 0.5 })) FX.rock(ctx, o.x, g, o.w, o.h, 2);
      } else FX.bird(ctx, o.x, o.y, 1.15, S.t);
    });
    const blink = S.inv > 0 && Math.floor(S.inv * 10) % 2 === 0;
    const lift = g - S.y;
    FX.shadow(ctx, px(), g, kh * 0.24 * Math.max(0.4, 1 - lift / 300), 6, 0.35);
    if (!blink) drawRunnerKid(ctx, px(), S.y, kh, { phase: S.phase, air: !S.on, head: art.head, shirt, lean: S.on ? 0.08 : -0.05 });
    ps.draw(ctx);
    if (!perf.low) FX.cloudShadows(ctx, W, H, S.t, D * 0.6, { dir: "x", top: g - 30, alpha: 0.26 });
    const fg = D * 1.35;
    if (!FX.ready(art.path)) for (let i = Math.floor((fg - 80) / 64); i < (fg + W + 80) / 64; i++) {
      const x = i * 64 - fg + hash01(i * 11) * 30, h = 18 + hash01(i * 13) * 26;
      ctx.fillStyle = hash01(i) > 0.5 ? "#5F8F2E" : "#7AA83C";
      ctx.beginPath();
      ctx.moveTo(x - 14, H + 2);
      for (let b = 0; b < 5; b++) ctx.quadraticCurveTo(x - 10 + b * 6, H - h * (0.6 + hash01(i + b) * 0.5), x - 8 + b * 6 + 3, H + 2);
      ctx.fill();
    }
    ctx.restore();
    FX.sunlight(ctx, W, H, { warm: 0.22 });
    if (!perf.low) FX.sunRays(ctx, W, H, S.t, { alpha: 0.18 });
    if (S.flash > 0) {
      ctx.fillStyle = "rgba(246,91,79,".concat(S.flash, ")");
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = "rgba(13,36,97,.35)";
    FX.rr(ctx, 16, 14, W - 32, 14, 7);
    ctx.fill();
    const pg = ctx.createLinearGradient(16, 0, W - 16, 0);
    pg.addColorStop(0, "#0FB394");
    pg.addColorStop(1, "#7BE0B0");
    const pr = Math.min(1, D / LEN);
    ctx.fillStyle = pg;
    FX.rr(ctx, 16, 14, Math.max(14, (W - 32) * pr), 14, 7);
    ctx.fill();
    if (FX.ready(art.head)) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(16 + (W - 32) * pr, 21, 15, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.clip();
      ctx.drawImage(art.head, 16 + (W - 32) * pr - 15, 6, 30, 30);
      ctx.restore();
    }
    if (hearts0 < 9) for (let k = 0; k < 3; k++) drawHeart(ctx, 30 + k * 30, 54, 24, k < S.hearts ? "#F65B4F" : "rgba(13,36,97,.25)");
  }
  return () => {
    stop();
    C.off();
    window.removeEventListener("keydown", key);
    kit.cleanup();
  };
};
function drawPlane(ctx, x, y, s, t, tilt, head) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.fillStyle = "#B9302A";
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-22, -20);
  ctx.lineTo(-10, -20);
  ctx.lineTo(12, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#C8372F";
  ctx.beginPath();
  ctx.moveTo(-40, -2);
  ctx.lineTo(-52, -24);
  ctx.lineTo(-42, -24);
  ctx.lineTo(-28, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(-50, -21, 7, 4);
  ctx.fillStyle = "#A92A24";
  ctx.beginPath();
  ctx.moveTo(-40, 2);
  ctx.lineTo(-54, 6);
  ctx.lineTo(-30, 6);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(0, -14, 0, 14);
  body.addColorStop(0, "#FFB8A6");
  body.addColorStop(0.3, "#F2584A");
  body.addColorStop(0.75, "#C2352C");
  body.addColorStop(1, "#7E1E19");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-46, -3);
  ctx.quadraticCurveTo(-20, -15, 22, -12);
  ctx.quadraticCurveTo(40, -10, 42, 0);
  ctx.quadraticCurveTo(40, 10, 22, 11);
  ctx.quadraticCurveTo(-20, 12, -46, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(-40, 1);
  ctx.lineTo(30, 0);
  ctx.lineTo(30, 3);
  ctx.lineTo(-40, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(6, -12, 13, 11, 0, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#BFE6FB";
  ctx.fillRect(-8, -24, 28, 13);
  if (FX.ready(head)) ctx.drawImage(head, -6, -26, 22, 22);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.beginPath();
  ctx.ellipse(12, -18, 4, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#7E1E19";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(6, -12, 13, 11, 0, Math.PI, 0);
  ctx.stroke();
  const wing = ctx.createLinearGradient(0, 0, 0, 22);
  wing.addColorStop(0, "#FF7B6B");
  wing.addColorStop(1, "#B9302A");
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.lineTo(-20, 24);
  ctx.lineTo(-6, 25);
  ctx.lineTo(14, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-10, 18, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2B3550";
  ctx.beginPath();
  ctx.ellipse(42, 0, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(40,50,80,.18)";
  ctx.beginPath();
  ctx.ellipse(45, 0, 3, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2B3550";
  ctx.save();
  ctx.translate(45, 0);
  ctx.scale(1, Math.cos(t * 50));
  ctx.fillRect(-1.5, -20, 3, 40);
  ctx.restore();
  ctx.strokeStyle = "#2B3550";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 10);
  ctx.lineTo(12, 18);
  ctx.stroke();
  ctx.fillStyle = "#2B3550";
  ctx.beginPath();
  ctx.arc(12, 19, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawHoop(ctx, r, half, glow) {
  const ry = r.r, rx = ry * 0.32;
  ctx.save();
  ctx.translate(r.x, r.y);
  const col = r.done ? r.ok ? ["#7BE0B0", "#0FB394", "#077A63"] : ["#F9A49C", "#E5675D", "#9C2F27"] : ["#FFF1A8", "#FFC20E", "#C98700"];
  const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
  g.addColorStop(0, col[0]);
  g.addColorStop(0.5, col[1]);
  g.addColorStop(1, col[2]);
  ctx.strokeStyle = g;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  if (glow && !r.done) {
    ctx.shadowColor = "rgba(255,214,90,.8)";
    ctx.shadowBlur = 14;
  }
  ctx.beginPath();
  if (half === "back") ctx.ellipse(0, 0, rx, ry, 0, -Math.PI / 2, Math.PI / 2, true);
  else ctx.ellipse(0, 0, rx, ry, 0, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (half === "back") ctx.ellipse(-2, 0, rx, ry - 3, 0, -Math.PI / 2, Math.PI / 2, true);
  else ctx.ellipse(-2, 0, rx, ry - 3, 0, -Math.PI / 2, -0.2);
  ctx.stroke();
  ctx.restore();
}
HK.screens.g_pilot = (el, p) => {
  const kit = GK.frame(el, "pilot", { level: p.level });
  const C = gameCanvas(kit), ctx = C.ctx;
  kit.body.classList.add("game-canvas", "fx-canvas");
  const art = { bg: FX.img("img/real/pilot-sky.webp"), head: FX.img("img/life/jungle-portrait-" + jungleRunner(kit.child).id + ".webp") };
  const S = { y: 0, vy: 0, hold: false, rings: [], birds: [], got: 0, made: 0, t: 0, next: 1.2, hearts: kit.g === 0 ? 99 : 3, inv: 0, clouds: [], dist: 0, smoke: 0 };
  const TOTAL = 10 + kit.level * 2;
  const speed = [170, 220, 270][kit.g] + kit.level * 8;
  const ps = FX.particles(), cam = FX.camera();
  S.y = C.H / 2;
  C.cv.addEventListener("pointerdown", () => {
    S.hold = true;
  });
  window.addEventListener("pointerup", up);
  function up() {
    S.hold = false;
  }
  speak("Hold the screen to go up, release to go down. Fly through the rings");
  for (let k = 0; k < 7; k++) S.clouds.push({ x: Math.random() * (C.W + 200), y: 40 + Math.random() * C.H * 0.75, s: 0.5 + Math.random() * 0.9, front: k > 4 });
  const planeX = () => C.W * 0.26;
  kit.revive = () => {
    S.hearts = 2;
    S.inv = 2.5;
    S.birds = S.birds.filter((b) => b.x > planeX() + 220);
    S.hold = false;
  };
  const perf = FX.perf();
  const stop = loopRun((dt) => {
    perf.tick(dt);
    if (!kit.paused && !kit.ended) {
      S.t += dt;
      if (S.inv > 0) S.inv -= dt;
      S.vy += (S.hold ? -900 : 650) * dt;
      S.vy = Math.max(-320, Math.min(320, S.vy));
      S.y += S.vy * dt;
      S.y = Math.max(40, Math.min(C.H - 40, S.y));
      if (S.y <= 40 || S.y >= C.H - 40) S.vy = 0;
      S.next -= dt;
      if (S.next <= 0 && S.made < TOTAL) {
        S.made++;
        const gap = [130, 110, 90][kit.g];
        S.rings.push({ x: C.W + 40, y: 90 + Math.random() * (C.H - 180), r: gap / 2, done: false });
        if (kit.g > 0 && Math.random() < 0.35 + kit.level * 0.03) S.birds.push({ x: C.W + 40 + speed * 0.9, y: 70 + Math.random() * (C.H - 140) });
        S.next = 1.6 - kit.g * 0.15;
      }
      const dx = speed * dt;
      S.dist += dx;
      S.clouds.forEach((c) => {
        c.x -= dx * (c.front ? 1.3 : 0.35) * c.s;
        if (c.x < -140) {
          c.x = C.W + 120;
          c.y = 40 + Math.random() * C.H * 0.75;
        }
      });
      const px = planeX();
      S.smoke -= dt;
      if (S.smoke <= 0) {
        S.smoke = 0.05;
        ps.burst(px - 46, S.y + 2, { n: 1, colors: ["rgba(255,255,255,.75)"], type: "smoke", speed: 30, g: -10, life: 0.9, size: 6, angle: Math.PI, spread: 0.3, always: true });
      }
      S.rings.forEach((r) => {
        r.x -= dx;
        if (!r.done && r.x < px) {
          r.done = true;
          if (Math.abs(S.y - r.y) < r.r * 0.8) {
            S.got++;
            r.ok = true;
            kit.addCoins(2);
            Sfx.sparkle();
            ps.burst(r.x, r.y, { n: 22, colors: ["#FFE27A", "#FFC20E", "#fff", "#7BE0B0"], speed: 260, g: 120, life: 0.8 });
            ps.ring(r.x, r.y, "#FFE27A", r.r);
            ps.text(r.x, r.y - r.r - 8, "+2");
          } else {
            r.ok = false;
            Sfx.bad();
          }
        }
      });
      S.birds.forEach((b) => {
        b.x -= dx * 1.15;
        if (!b.hit && S.inv <= 0 && Math.abs(b.x - px) < 34 && Math.abs(b.y - S.y) < 26) {
          b.hit = true;
          S.hearts--;
          S.inv = 1.3;
          Sfx.crash();
          vibrate(100);
          cam.kick(10, 0.35);
          ps.burst(b.x, b.y, { n: 12, colors: ["#fff", "#DDE6F2", "#2F4A7A"], type: "confetti", speed: 200, g: 200, life: 0.7 });
          if (S.hearts <= 0) kit.finish({ won: false, text: "The plane hit a bird" });
        }
      });
      if (S.made < TOTAL) kit.curriculumProgress(S.made / TOTAL);
      S.rings = S.rings.filter((r) => r.x > -60);
      S.birds = S.birds.filter((b) => b.x > -60);
      if (S.made >= TOTAL && !S.rings.length && !kit.ended) {
        const ratio = S.got / TOTAL;
        kit.finish({ won: ratio >= 0.4, stars: ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1, text: "Rings ".concat(S.got, "/").concat(TOTAL) });
      }
    }
    ps.update(dt);
    cam.update(dt);
    draw();
  });
  function draw() {
    const W = C.W, H = C.H;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    cam.apply(ctx);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#6FB7EA");
    sky.addColorStop(1, "#D8ECF8");
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, H + 40);
    FX.scrollStrip(ctx, art.bg, S.dist * 0.12, -10, H + 20, W);
    FX.sunFlare(ctx, W, H, S.t, { x: W * 0.8, y: H * 0.1, r: Math.min(W, H) * 0.06, noRings: true });
    S.clouds.filter((c) => !c.front).forEach((c) => FX.cloud(ctx, c.x, c.y, c.s, 0.85));
    S.rings.forEach((r) => drawHoop(ctx, r, "back"));
    ps.draw(ctx);
    S.birds.forEach((b) => {
      if (!b.hit) FX.bird(ctx, b.x, b.y, 1.25, S.t);
    });
    const blink = S.inv > 0 && Math.floor(S.inv * 10) % 2 === 0;
    if (!blink) drawPlane(ctx, planeX(), S.y, Math.min(1.25, W / 330), S.t, S.vy / 900, art.head);
    S.rings.forEach((r) => drawHoop(ctx, r, "front", true));
    S.clouds.filter((c) => c.front).forEach((c) => FX.cloud(ctx, c.x, c.y, c.s * 1.3, 0.55));
    ctx.restore();
    FX.sunlight(ctx, W, H, { warm: 0.14 });
    if (!perf.low) FX.sunRays(ctx, W, H, S.t, { alpha: 0.2 });
    const w = FX.label(ctx, "Rings ".concat(S.got, "/").concat(TOTAL), 16, 14, { font: "900 16px Outfit, Roboto, sans-serif" });
    if (S.hearts < 9) for (let k = 0; k < 3; k++) drawHeart(ctx, 16 + w + 22 + k * 28, 30, 22, k < S.hearts ? "#F65B4F" : "rgba(13,36,97,.25)");
  }
  return () => {
    stop();
    C.off();
    window.removeEventListener("pointerup", up);
    kit.cleanup();
  };
};
function drawKeeperKid(ctx, x, y, size, head, shirt, dive, t) {
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dive * 1.15);
  ctx.scale(s, s);
  const sway = dive ? 0 : Math.sin(t * 5) * 3;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#7A4A2C";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-9, 8);
  ctx.lineTo(-16 - sway, 44);
  ctx.moveTo(9, 8);
  ctx.lineTo(16 + sway, 44);
  ctx.stroke();
  ctx.fillStyle = "#1C2747";
  FX.rr(ctx, -16, 0, 32, 20, 6);
  ctx.fill();
  ctx.fillStyle = "#fff";
  FX.rr(ctx, -22 - sway, 40, 13, 8, 4);
  ctx.fill();
  FX.rr(ctx, 9 + sway, 40, 13, 8, 4);
  ctx.fill();
  const arms = dive ? 1 : 0.35;
  ctx.strokeStyle = "#7A4A2C";
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(-38, -30 - 26 * arms);
  ctx.moveTo(14, -30);
  ctx.lineTo(38, -30 - 26 * arms);
  ctx.stroke();
  const j = ctx.createLinearGradient(-18, -40, 18, 4);
  j.addColorStop(0, shirt);
  j.addColorStop(1, "#0D2461");
  ctx.fillStyle = j;
  FX.rr(ctx, -19, -40, 38, 44, 10);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.font = "900 16px Outfit, Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("1", 0, -12);
  ctx.fillStyle = "#FFC20E";
  ctx.beginPath();
  ctx.arc(-40, -32 - 26 * arms, 8, 0, Math.PI * 2);
  ctx.arc(40, -32 - 26 * arms, 8, 0, Math.PI * 2);
  ctx.fill();
  if (FX.ready(head)) ctx.drawImage(head, -24, -84, 48, 48);
  else {
    ctx.fillStyle = "#7A4A2C";
    ctx.beginPath();
    ctx.arc(0, -58, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawBall(ctx, x, y, r, spin) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.7, "#E8EEF0");
  g.addColorStop(1, "#9AA8AC");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#1F2A40";
  for (let patch = 0; patch < 6; patch++) {
    const a = patch * Math.PI * 2 / 5 + spin, off = patch === 5 ? 0 : r * 0.78;
    const px = x + Math.cos(a) * off, py = y + Math.sin(a) * off;
    ctx.beginPath();
    for (let c = 0; c < 5; c++) {
      const th = a + c * Math.PI * 2 / 5;
      ctx.lineTo(px + Math.cos(th) * r * 0.24, py + Math.sin(th) * r * 0.24);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.42, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2);
  ctx.fill();
}
HK.screens.g_penalty = (el, p) => {
  const kit = GK.frame(el, "penalty", { level: p.level });
  const C = gameCanvas(kit), ctx = C.ctx;
  kit.body.classList.add("game-canvas", "fx-canvas");
  const art = { bg: FX.img("img/safari/bg-penalty.webp"), stadium: FX.img("img/real/penalty-stadium.webp"), lion: FX.img("img/safari/simba.webp"), head: FX.img("img/life/jungle-portrait-" + jungleRunner(kit.child).id + ".webp") };
  const shirt = RUNNER_SHIRTS[jungleRunner(kit.child).id] || kit.child.color;
  const rounds = 5, keepTurns = kit.g > 0;
  const keeperSkill = Math.min(0.68, [0.18, 0.3, 0.42][kit.g] + kit.level * 0.02);
  const S = { turn: "shoot", n: 0, me: 0, cpu: 0, anim: null, keeper: 4, msg: "", t: 0, log: [], cpuLog: [], net: null, big: null };
  const ps = FX.particles(), cam = FX.camera();
  let turnTimer;
  let changingTurn = false;
  const goal = () => {
    const w = C.W * 0.86, h = Math.min(C.H * 0.26, w * 0.39);
    return { x: (C.W - w) / 2, y: C.H * 0.2, w, h };
  };
  const zoneRect = (z) => {
    const g = goal();
    const c = z % 3, r = Math.floor(z / 3);
    return { x: g.x + g.w / 3 * c, y: g.y + g.h / 2 * r, w: g.w / 3, h: g.h / 2 };
  };
  const zoneAt = (x, y) => {
    const g = goal();
    if (x < g.x || x >= g.x + g.w || y < g.y || y >= g.y + g.h) return -1;
    return Math.floor((x - g.x) / (g.w / 3)) + 3 * Math.floor((y - g.y) / (g.h / 2));
  };
  const say = (t) => {
    S.msg = t;
    speak(t);
  };
  say("Tap the goal to take a penalty");
  C.cv.addEventListener("pointerdown", (e) => {
    if (kit.paused || kit.ended || changingTurn || S.anim && S.turn !== "save") return;
    const r = C.cv.getBoundingClientRect();
    const z = zoneAt(e.clientX - r.left, e.clientY - r.top);
    if (z < 0) {
      if (S.turn === "shoot" && !S.anim) say("Tap inside the goal to kick");
      return;
    }
    if (S.turn === "shoot") {
      const dive = Math.random() < keeperSkill ? z : rnd(6);
      S.anim = { kind: "shoot", target: z, dive, t: 0 };
      Sfx.kick();
    } else if (S.turn === "save" && S.pending != null) {
      S.myDive = z;
      Sfx.whoosh();
    }
  });
  const startSave = () => {
    S.turn = "save";
    S.myDive = null;
    S.pending = rnd(6);
    say("Now you are the goalkeeper! Tap the side to save");
    turnTimer = setTimeout(() => {
      if (!kit.ended) {
        S.anim = { kind: "save", target: S.pending, t: 0 };
        Sfx.kick();
      }
    }, 1300);
  };
  const nextTurn = () => {
    changingTurn = false;
    S.net = null;
    S.big = null;
    if (S.turn === "shoot" && keepTurns) return startSave();
    S.n++;
    if (S.n >= rounds) {
      const won = keepTurns ? S.me > S.cpu : S.me >= 3;
      const stars = S.me >= 5 ? 3 : S.me >= 4 ? 2 : 1;
      return kit.finish({ won: won || keepTurns && S.me === S.cpu && S.me >= 3, stars, text: keepTurns ? "You ".concat(S.me, " – ").concat(S.cpu, " Computer") : "Goals ".concat(S.me, "/5") });
    }
    S.turn = "shoot";
    say("Kick again!");
    kit.curriculumProgress(S.n / rounds);
  };
  const center = (z) => {
    const r = zoneRect(z);
    return [r.x + r.w / 2, r.y + r.h / 2];
  };
  const perf = FX.perf();
  const stop = loopRun((dt) => {
    perf.tick(dt);
    S.t += dt;
    if (S.anim && !kit.paused) {
      const a = S.anim;
      a.t += dt / (a.kind === "save" ? 1.1 : 0.7);
      if (a.kind === "save" && S.myDive != null) S.keeper = S.myDive;
      if (a.kind === "shoot") S.keeper = a.t > 0.25 ? a.dive : 4;
      if (a.t >= 1) {
        const [tx, ty] = center(a.target);
        if (a.kind === "shoot") {
          if (a.dive === a.target) {
            say("The goalkeeper saved it!");
            Sfx.thud();
            S.log.push("x");
            cam.kick(5, 0.2);
            S.big = { text: "SAVED", color: "#FFFFFF", t: 0 };
          } else {
            S.me++;
            kit.addCoins(3);
            say("Goal!");
            Sfx.cheer();
            S.log.push("o");
            S.net = { x: tx, y: ty, t: 0 };
            cam.kick(7, 0.3);
            ps.burst(tx, ty, { n: 40, speed: 380, life: 1.3, g: 380 });
            S.big = { text: "GOAL!", color: "#FFC20E", t: 0 };
          }
        } else {
          if (S.myDive === a.target) {
            say("You saved it! Well done");
            kit.addCoins(3);
            Sfx.good();
            S.cpuLog.push("x");
            ps.burst(tx, ty, { n: 26, colors: ["#FFE27A", "#fff", "#0FB394"], speed: 300 });
            S.big = { text: "GREAT SAVE!", color: "#7BE0B0", t: 0 };
          } else {
            S.cpu++;
            say("Computer's goal");
            Sfx.bad();
            S.cpuLog.push("o");
            S.net = { x: tx, y: ty, t: 0 };
          }
        }
        S.anim = null;
        S.keeper = 4;
        changingTurn = true;
        turnTimer = setTimeout(nextTurn, 1300);
      }
    }
    if (S.net) S.net.t += dt;
    if (S.big) S.big.t += dt;
    ps.update(dt);
    cam.update(dt);
    draw();
  });
  function draw() {
    const W = C.W, H = C.H, g = goal();
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    cam.apply(ctx);
    const photo = FX.ready(art.stadium);
    if (photo) {
      const sx = g.w / 525, sy = g.h / 205;
      ctx.drawImage(art.stadium, g.x - 101 * sx, g.y - 326 * sy, 720 * sx, 1280 * sy);
      const near = ctx.createLinearGradient(0, g.y + g.h, 0, H);
      near.addColorStop(0, "rgba(0,30,0,0)");
      near.addColorStop(1, "rgba(0,30,0,.22)");
      ctx.fillStyle = near;
      ctx.fillRect(-20, g.y + g.h, W + 40, H - g.y - g.h + 20);
      if (S.net) {
        const back = { x: g.x + 18, y: g.y - 10, w: g.w - 36, h: g.h * 0.9 };
        const bulge = Math.max(0, 1 - S.net.t * 1.6) * Math.sin(S.net.t * 22) * 6;
        ctx.strokeStyle = "rgba(255,255,255,".concat(0.6 * Math.max(0, 1 - S.net.t * 1.6), ")");
        ctx.lineWidth = 1;
        for (let k = 0; k <= 16; k++) {
          const x = back.x + back.w * k / 16;
          ctx.beginPath();
          ctx.moveTo(x, back.y);
          ctx.quadraticCurveTo(x + (x - S.net.x) * 0.03 * bulge, back.y + back.h / 2, x, g.y + g.h);
          ctx.stroke();
        }
      }
    } else {
      if (!FX.cover(ctx, art.bg, -20, -20, W + 40, g.y + g.h * 0.85 + 20, 0.35)) {
        ctx.fillStyle = "#7EC3EE";
        ctx.fillRect(0, 0, W, g.y + g.h);
      }
      const haze = ctx.createLinearGradient(0, g.y - 30, 0, g.y + g.h);
      haze.addColorStop(0, "rgba(255,255,255,0)");
      haze.addColorStop(1, "rgba(255,255,255,.25)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, W, g.y + g.h);
      const top = g.y + g.h * 0.82;
      const grass = FX.grassTile("#4A9638");
      for (let y = top; y < H; y += 128) for (let x = -20; x < W + 20; x += 128) ctx.drawImage(grass, x, y);
      for (let k = 0; k < 9; k++) {
        const y0 = top + Math.pow(k / 9, 1.6) * (H - top), y1 = top + Math.pow((k + 1) / 9, 1.6) * (H - top);
        ctx.fillStyle = k % 2 ? "rgba(255,255,255,.1)" : "rgba(0,40,0,.06)";
        ctx.fillRect(-20, y0, W + 40, y1 - y0);
      }
      const depth = ctx.createLinearGradient(0, top, 0, H);
      depth.addColorStop(0, "rgba(255,255,220,.12)");
      depth.addColorStop(1, "rgba(0,30,0,.28)");
      ctx.fillStyle = depth;
      ctx.fillRect(-20, top, W + 40, H - top + 20);
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.lineWidth = 3;
      const bl = g.x - W * 0.04, br = g.x + g.w + W * 0.04, boxY = top + (H - top) * 0.32;
      ctx.beginPath();
      ctx.moveTo(-10, top + 2);
      ctx.lineTo(W + 10, top + 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bl + 30, top + 2);
      ctx.lineTo(bl - 4, boxY);
      ctx.lineTo(br + 4, boxY);
      ctx.lineTo(br - 30, top + 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(W / 2, H * 0.84 + 14, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const back = { x: g.x + 18, y: g.y - 10, w: g.w - 36, h: g.h * 0.9 };
      ctx.fillStyle = "rgba(255,255,255,.16)";
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1;
      const bulge = S.net ? Math.max(0, 1 - S.net.t * 1.6) * Math.sin(S.net.t * 22) * 6 : 0;
      for (let k = 0; k <= 16; k++) {
        const x = back.x + back.w * k / 16;
        ctx.beginPath();
        ctx.moveTo(x, back.y);
        ctx.quadraticCurveTo(x + (S.net ? (x - S.net.x) * 0.03 * bulge : 0), back.y + back.h / 2, x, g.y + g.h);
        ctx.stroke();
      }
      for (let k = 0; k <= 8; k++) {
        const y = back.y + (g.y + g.h - back.y) * k / 8;
        ctx.beginPath();
        ctx.moveTo(back.x, y);
        ctx.quadraticCurveTo(back.x + back.w / 2, y + bulge, back.x + back.w, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(back.x, back.y);
      ctx.moveTo(g.x + g.w, g.y);
      ctx.lineTo(back.x + back.w, back.y);
      ctx.moveTo(g.x, g.y + g.h);
      ctx.lineTo(back.x, g.y + g.h);
      ctx.moveTo(g.x + g.w, g.y + g.h);
      ctx.lineTo(back.x + back.w, g.y + g.h);
      ctx.stroke();
    }
    if (!S.anim && !changingTurn) for (let z = 0; z < 6; z++) {
      const [cx, cy] = center(z), pulse = 1 + Math.sin(S.t * 4 + z) * 0.06;
      ctx.strokeStyle = S.turn === "save" ? "rgba(123,224,176,.75)" : "rgba(255,226,122,.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(g.w / 9, g.h / 5) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }
    const still = S.keeper === 4 && !S.anim;
    const kz = still ? 4 : S.keeper, kr = zoneRect(kz);
    let kx = still ? g.x + g.w / 2 : kr.x + kr.w / 2, ky = g.y + g.h;
    const diveDir = still ? 0 : kz % 3 === 0 ? -1 : kz % 3 === 2 ? 1 : 0;
    const high = !still && kz < 3;
    const ksize = g.h * 0.95;
    FX.shadow(ctx, kx, g.y + g.h, ksize * 0.3, 6, 0.35);
    if (S.turn === "save") drawKeeperKid(ctx, kx, ky - ksize * 0.45 - (high ? g.h * 0.25 : 0), ksize, art.head, shirt, diveDir, S.t);
    else {
      ctx.save();
      ctx.translate(kx, ky - (high ? g.h * 0.3 : 0));
      ctx.rotate(diveDir * 0.9);
      if (!FX.sprite(ctx, art.lion, 0, 0, ksize, { shadow: false })) drawKeeperKid(ctx, 0, -ksize * 0.45, ksize, null, "#3A4D80", 0, S.t);
      ctx.restore();
    }
    if (!photo) {
      const post = ctx.createLinearGradient(0, 0, 10, 0);
      post.addColorStop(0, "#DDE3EA");
      post.addColorStop(0.5, "#FFFFFF");
      post.addColorStop(1, "#AEB8C4");
      ctx.fillStyle = post;
      ctx.fillRect(g.x - 5, g.y - 5, 10, g.h + 5);
      ctx.fillRect(g.x + g.w - 5, g.y - 5, 10, g.h + 5);
      const bar = ctx.createLinearGradient(0, g.y - 5, 0, g.y + 5);
      bar.addColorStop(0, "#fff");
      bar.addColorStop(1, "#AEB8C4");
      ctx.fillStyle = bar;
      ctx.fillRect(g.x - 5, g.y - 5, g.w + 10, 10);
    }
    let bx = W / 2, by = H * 0.84, bs = Math.min(30, W * 0.075), spin = 0, shadowY = by + bs;
    if (S.anim) {
      const [tx, ty] = center(S.anim.target), t = Math.min(1, S.anim.t);
      spin = t * 9;
      if (S.anim.kind === "shoot") {
        const e = 1 - Math.pow(1 - t, 2);
        bx = W / 2 + (tx - W / 2) * e;
        by = H * 0.84 + (ty - H * 0.84) * e - Math.sin(t * Math.PI) * 50;
        bs = bs * (1 - 0.55 * e);
        shadowY = H * 0.84 + bs + (g.y + g.h - H * 0.84) * e;
      } else {
        const e = t * t;
        bx = tx + (W / 2 - tx) * e;
        by = ty + (H * 0.8 - ty) * e;
        bs = bs * (0.45 + 0.75 * e);
        shadowY = g.y + g.h + (H * 0.84 - g.y - g.h) * e + bs;
      }
      ps.burst(bx, by, { n: 1, colors: ["rgba(255,255,255,.5)"], type: "smoke", speed: 5, g: 0, life: 0.3, size: bs * 0.5, always: true });
    }
    FX.shadow(ctx, bx, shadowY, bs * 1.1, bs * 0.35, 0.4);
    drawBall(ctx, bx, by, bs, spin);
    ps.draw(ctx);
    ctx.restore();
    if (!perf.low) FX.cloudShadows(ctx, W, H, S.t, 0, { dir: "x", top: g.y + g.h * 0.82, alpha: 0.14 });
    FX.sunlight(ctx, W, H, { warm: 0.16 });
    if (!perf.low) FX.sunRays(ctx, W, H, S.t, { alpha: 0.16 });
    if (S.big && S.big.t < 1.2) {
      const k = Math.min(1, S.big.t * 4), sc = 0.6 + 0.4 * k + Math.sin(S.big.t * 8) * 0.03;
      ctx.save();
      ctx.translate(W / 2, g.y + g.h + 70);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.min(1, (1.2 - S.big.t) * 3);
      ctx.font = "900 46px Outfit, Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#0D2461";
      ctx.strokeText(S.big.text, 0, 0);
      ctx.fillStyle = S.big.color;
      ctx.fillText(S.big.text, 0, 0);
      ctx.restore();
    }
    const sbw = Math.min(W - 32, 300), sbx = (W - sbw) / 2, sby = 12;
    ctx.fillStyle = "rgba(13,36,97,.88)";
    FX.rr(ctx, sbx, sby, sbw, 56, 16);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "900 20px Outfit, Roboto, sans-serif";
    ctx.fillText(keepTurns ? "You ".concat(S.me, "  –  ").concat(S.cpu, " Computer") : "Goals ".concat(S.me, " / ").concat(rounds), W / 2, sby + 24);
    for (let k = 0; k < rounds; k++) {
      const v = S.log[k], cx = W / 2 - (rounds - 1) * 9 + k * 18;
      ctx.fillStyle = v === "o" ? "#0FB394" : v === "x" ? "#F65B4F" : "rgba(255,255,255,.3)";
      ctx.beginPath();
      ctx.arc(cx, sby + 42, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = "left";
    if (S.msg) FX.label(ctx, S.msg, W / 2, H - 52, { align: "center", bg: "rgba(13,36,97,.82)", font: "800 15px Outfit, Roboto, sans-serif", h: 36 });
  }
  return () => {
    clearTimeout(turnTimer);
    stop();
    C.off();
    kit.cleanup();
  };
};
HK.screens.g_bubbles = (el, p) => {
  const kit = GK.frame(el, "bubbles", { level: p.level });
  const COLS = 7, ROWS = 9, NC = [3, 4, 5][kit.g];
  const PAL = ["#F65B4F", "#1EA7F0", "#FFC20E", "#0FB394", "#7B61FF"];
  const target = [50, 80, 110][kit.g] + Math.min(kit.level, 14) * 8;
  let uid = 0;
  let grid = Array.from({ length: COLS }, () => Array.from({ length: ROWS }, () => ({ c: rnd(NC), id: ++uid })));
  let score = 0, busy = false;
  kit.body.innerHTML = '<div class="bub-hud"><b id="sc"></b><div class="bub-bar"><i id="sbar"></i></div><small>Target '.concat(target, '</small></div>\n    <div class="bub-board" id="bb"></div>');
  const board = $("#bb", el);
  speak("Tap two or more touching bubbles of the same color");
  const nodes = /* @__PURE__ */ new Map();
  const group = (c, r) => {
    var _a, _b, _c;
    const col = (_b = (_a = grid[c]) == null ? void 0 : _a[r]) == null ? void 0 : _b.c;
    if (col == null) return [];
    const out = [], seen = /* @__PURE__ */ new Set(), st = [[c, r]];
    while (st.length) {
      const [x, y] = st.pop();
      const k = x + "," + y;
      if (seen.has(k) || x < 0 || y < 0 || x >= COLS || y >= ROWS || ((_c = grid[x][y]) == null ? void 0 : _c.c) !== col) continue;
      seen.add(k);
      out.push([x, y]);
      st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    return out;
  };
  const anyMove = () => {
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (grid[c][r] && group(c, r).length > 1) return true;
    return false;
  };
  const cell = () => Math.min(board.clientWidth / COLS, board.clientHeight / ROWS);
  const place = (instant) => {
    const s = cell(), offX = (board.clientWidth - s * COLS) / 2;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const b = grid[c][r];
      if (!b) continue;
      let n = nodes.get(b.id);
      if (!n) {
        n = document.createElement("button");
        n.className = "bubble";
        n.style.setProperty("--bc", PAL[b.c]);
        n.style.setProperty("--wd", (-(b.id * 0.37) % 3).toFixed(2) + "s");
        n.setAttribute("aria-label", "Bubble");
        n.dataset.id = b.id;
        board.appendChild(n);
        nodes.set(b.id, n);
        n.onclick = () => {
          var _a;
          for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (((_a = grid[x][y]) == null ? void 0 : _a.id) === b.id) return pop(x, y, n);
        };
      }
      n.style.width = n.style.height = s - 4 + "px";
      n.style.transition = instant ? "none" : "";
      n.style.transform = "translate(".concat(offX + c * s + 2, "px, ").concat(board.clientHeight - (r + 1) * s + 2, "px)");
    }
  };
  const hud = () => {
    $("#sc", el).textContent = "Score " + score;
    $("#sbar", el).style.width = Math.min(100, score / target * 100) + "%";
  };
  const pop = (c, r, node) => {
    if (kit.ended || kit.paused || busy) return;
    const g = group(c, r);
    if (g.length < 2) {
      Sfx.bad();
      FX.shake(node);
      return;
    }
    busy = true;
    const gained = g.length * (g.length - 1);
    score += gained;
    kit.addCoins(g.length >= 5 ? 2 : 0);
    g.forEach(([x, y], i) => {
      const b = grid[x][y], n = nodes.get(b.id);
      grid[x][y] = null;
      nodes.delete(b.id);
      setTimeout(() => {
        Sfx.tone(520 + i * 40, 0.06, "sine", 0.1);
        FX.burstFrom(n, { n: 8, colors: [PAL[b.c], "#fff"], round: true, dist: 46, size: 8, ms: 500 });
        n.classList.add("popped");
        setTimeout(() => n.remove(), 260);
        const ring = document.createElement("span");
        ring.className = "bub-ring";
        ring.style.cssText = "width:".concat(n.style.width, ";height:").concat(n.style.height, ";transform:").concat(n.style.transform, ";--bc:").concat(PAL[b.c]);
        board.appendChild(ring);
        setTimeout(() => ring.remove(), 560);
      }, i * 35);
    });
    Sfx.pop();
    const label = document.createElement("span");
    label.className = "bub-gain";
    label.textContent = "+" + gained;
    label.style.transform = node.style.transform;
    board.appendChild(label);
    setTimeout(() => label.remove(), 900);
    grid = grid.map((col) => {
      const v = col.filter(Boolean);
      while (v.length < ROWS) v.push(null);
      return v;
    }).filter((col) => col[0]);
    while (grid.length < COLS) grid.push(Array(ROWS).fill(null));
    setTimeout(() => {
      place(false);
      hud();
      busy = false;
      const movesRemain = anyMove();
      if (movesRemain) kit.curriculumProgress(score / target);
      else {
        const left = grid.flat().filter(Boolean).length;
        if (left === 0) score += 50;
        hud();
        setTimeout(() => kit.finish({ won: score >= target, stars: score >= target * 1.6 || left === 0 ? 3 : score >= target * 1.25 ? 2 : 1, text: "Score ".concat(score) }), 500);
      }
    }, g.length * 35 + 120);
  };
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => place(true)) : null;
  ro == null ? void 0 : ro.observe(board);
  requestAnimationFrame(() => {
    place(true);
    hud();
  });
  return () => {
    ro == null ? void 0 : ro.disconnect();
    kit.cleanup();
  };
};
const BUILDS = [
  { id: "house", name: "Nyumba", icon: "home", color: "#F65B4F", cost: 30 },
  { id: "well", name: "Kisima", icon: "bubbles", color: "#1EA7F0", cost: 20 },
  { id: "tree", name: "Mti", icon: "sunrise", color: "#2E9E5B", cost: 5 },
  { id: "school", name: "Shule", icon: "book", color: "#7B61FF", cost: 60 },
  { id: "shop", name: "Duka", icon: "shop", color: "#FF8A3D", cost: 40 },
  { id: "farm", name: "Shamba", icon: "sliders", color: "#B58B2A", cost: 15 },
  { id: "clinic", name: "Zahanati", icon: "plus", color: "#E0476B", cost: 70 },
  { id: "field", name: "Uwanja", icon: "ball", color: "#0FB394", cost: 25 }
];
const BUILD_ART = {
  house: '<defs><linearGradient id="vh-w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#F7DDB0"/><stop offset="1" stop-color="#D9A66A"/></linearGradient><linearGradient id="vh-r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#E9B45A"/><stop offset="1" stop-color="#A8711F"/></linearGradient></defs>\n    <ellipse cx="32" cy="57" rx="25" ry="5" fill="#3b2a1466"/><path d="M12 32h40v24H12z" fill="url(#vh-w)"/><path d="M40 32h12v24H40z" fill="#C48A4C" opacity=".55"/>\n    <path d="M6 34L32 10l26 24z" fill="url(#vh-r)"/><path d="M6 34L32 10l26 24" fill="none" stroke="#7A4C12" stroke-width="2" stroke-linejoin="round"/>\n    <path d="M14 29l18-16M22 31l12-12M40 23l8 8" stroke="#C78E36" stroke-width="1.4" opacity=".8"/><rect x="27" y="41" width="10" height="15" rx="2" fill="#6B3E1A"/><circle cx="35" cy="49" r="1" fill="#F2C14E"/>\n    <rect x="16" y="39" width="8" height="7" rx="1" fill="#8FD3F5" stroke="#6B3E1A" stroke-width="1.5"/><rect x="42" y="39" width="7" height="7" rx="1" fill="#6FBCE0" stroke="#6B3E1A" stroke-width="1.5"/>',
  well: '<defs><linearGradient id="vw-s" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#C9C3B6"/><stop offset="1" stop-color="#7E786C"/></linearGradient></defs>\n    <ellipse cx="32" cy="57" rx="20" ry="4.5" fill="#3b2a1466"/><path d="M14 40h36v14a18 5 0 0 1-36 0z" fill="url(#vw-s)"/><ellipse cx="32" cy="40" rx="18" ry="5" fill="#9D978A"/><ellipse cx="32" cy="40" rx="13" ry="3.4" fill="#1F6F9E"/><ellipse cx="29" cy="39.4" rx="4" ry="1" fill="#8FD3F5"/>\n    <path d="M17 46h8M30 50h9M42 45h6M20 52h6" stroke="#6C665B" stroke-width="1.6" stroke-linecap="round"/><path d="M17 40V16M47 40V16" stroke="#7A4C2A" stroke-width="3.5" stroke-linecap="round"/>\n    <path d="M10 18L32 6l22 12z" fill="#C0573A"/><path d="M10 18L32 6l22 12" fill="none" stroke="#7E2E1C" stroke-width="2" stroke-linejoin="round"/><path d="M17 22h30" stroke="#5C3A1E" stroke-width="2.4"/><path d="M32 22v9" stroke="#5C3A1E" stroke-width="1"/><path d="M28 31h8l-1 6h-6z" fill="#8A5A2B"/>',
  tree: '<defs><radialGradient id="vt-l" cx=".35" cy=".3" r=".8"><stop stop-color="#9DD35B"/><stop offset=".6" stop-color="#4F9A33"/><stop offset="1" stop-color="#2E6A22"/></radialGradient></defs>\n    <ellipse cx="32" cy="57" rx="18" ry="4.5" fill="#3b2a1466"/><path d="M29 56c1-8 0-16-3-22h6c0 6 2 12 3 22z" fill="#7A4C2A"/><path d="M30 40l-8-6M33 38l7-7" stroke="#7A4C2A" stroke-width="2.6" stroke-linecap="round"/>\n    <circle cx="32" cy="24" r="17" fill="url(#vt-l)"/><circle cx="19" cy="31" r="10" fill="url(#vt-l)"/><circle cx="45" cy="31" r="10" fill="url(#vt-l)"/>\n    <circle cx="24" cy="22" r="2.6" fill="#FFB020"/><circle cx="40" cy="27" r="2.6" fill="#FFB020"/><circle cx="33" cy="33" r="2.4" fill="#F28C28"/>',
  school: '<defs><linearGradient id="vs-w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#FFF1C9"/><stop offset="1" stop-color="#EBC57A"/></linearGradient></defs>\n    <ellipse cx="32" cy="57" rx="28" ry="5" fill="#3b2a1466"/><path d="M4 30h56v26H4z" fill="url(#vs-w)"/><path d="M2 32h60l-6-8H8z" fill="#2E5FA8"/><path d="M8 24h48" stroke="#1C3F75" stroke-width="2"/>\n    <path d="M24 24l8-10 8 10z" fill="#2E5FA8"/><rect x="28" y="40" width="8" height="16" fill="#1C3F75"/>\n    <g fill="#8FD3F5" stroke="#1C3F75" stroke-width="1.3"><rect x="9" y="37" width="7" height="7"/><rect x="18" y="37" width="7" height="7"/><rect x="39" y="37" width="7" height="7"/><rect x="48" y="37" width="7" height="7"/></g>\n    <path d="M32 14V2" stroke="#5C3A1E" stroke-width="1.6"/><path d="M32 2h10v3H32z" fill="#1EB53A"/><path d="M32 5h10v1.4H32z" fill="#FCD116"/><path d="M32 6.4h10v1.4H32z" fill="#111"/><path d="M32 7.8h10v1.4H32z" fill="#FCD116"/><path d="M32 9.2h10v2.8H32z" fill="#00A3DD"/>',
  shop: '<defs><linearGradient id="vp-w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#FFE0B8"/><stop offset="1" stop-color="#E0A562"/></linearGradient></defs>\n    <ellipse cx="32" cy="57" rx="25" ry="5" fill="#3b2a1466"/><path d="M10 22h44v34H10z" fill="url(#vp-w)"/><path d="M8 16h48v6H8z" fill="#8A5A2B"/>\n    <path d="M6 22h52l-4 10H10z" fill="#FF8A3D"/><path d="M14 22l-2 10M22 22v10M30 22v10M38 22v10M46 22l2 10" stroke="#fff" stroke-width="4"/>\n    <rect x="14" y="36" width="36" height="12" rx="2" fill="#6B3E1A"/><circle cx="20" cy="40" r="3" fill="#FFB020"/><circle cx="27" cy="41" r="3" fill="#E23B3B"/><circle cx="34" cy="40" r="3" fill="#B6D94C"/><circle cx="41" cy="41" r="3" fill="#FFD93D"/><circle cx="46" cy="40" r="2.6" fill="#FF8A3D"/>\n    <rect x="22" y="17.5" width="20" height="3" rx="1" fill="#FFE27A"/>',
  farm: '<ellipse cx="32" cy="56" rx="28" ry="5" fill="#3b2a1440"/><path d="M4 26h56l-4 28H8z" fill="#8A5A2B"/>\n    <g stroke="#6B3E1A" stroke-width="2"><path d="M8 32h48M7 39h50M6 46h52"/></g>\n    <g fill="#4FA33D"><path d="M12 31c-2-6 2-9 4-10 0 4-1 7-4 10zM24 31c-2-6 2-9 4-10 0 4-1 7-4 10zM36 31c-2-6 2-9 4-10 0 4-1 7-4 10zM48 31c-2-6 2-9 4-10 0 4-1 7-4 10z"/><path d="M14 38c-2-6 2-9 4-10 0 4-1 7-4 10zM28 38c-2-6 2-9 4-10 0 4-1 7-4 10zM42 38c-2-6 2-9 4-10 0 4-1 7-4 10z"/><path d="M10 45c-2-6 2-9 4-10 0 4-1 7-4 10zM24 45c-2-6 2-9 4-10 0 4-1 7-4 10zM38 45c-2-6 2-9 4-10 0 4-1 7-4 10zM52 45c-2-6 2-9 4-10 0 4-1 7-4 10z"/></g>\n    <circle cx="20" cy="27" r="2" fill="#FFD93D"/><circle cx="44" cy="35" r="2" fill="#E23B3B"/>',
  clinic: '<defs><linearGradient id="vc-w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#D5DEE8"/></linearGradient></defs>\n    <ellipse cx="32" cy="57" rx="27" ry="5" fill="#3b2a1466"/><path d="M6 24h52v32H6z" fill="url(#vc-w)"/><path d="M4 24h56v-5H4z" fill="#0FB394"/>\n    <rect x="25" y="28" width="14" height="14" rx="2" fill="#fff" stroke="#E0476B" stroke-width="1.5"/><path d="M32 30v10M27 35h10" stroke="#E0476B" stroke-width="3.4"/>\n    <rect x="27" y="45" width="10" height="11" fill="#2C8F7B"/><g fill="#8FD3F5" stroke="#2C8F7B" stroke-width="1.3"><rect x="10" y="30" width="9" height="8"/><rect x="45" y="30" width="9" height="8"/><rect x="10" y="44" width="9" height="7"/><rect x="45" y="44" width="9" height="7"/></g>',
  field: '<ellipse cx="32" cy="56" rx="29" ry="5" fill="#3b2a1440"/><path d="M4 18h56v36H4z" fill="#4FA33D"/><path d="M4 18h14v36H4zM32 18h14v36H32z" fill="#5CB547"/>\n    <g fill="none" stroke="#fff" stroke-width="1.6"><rect x="7" y="21" width="50" height="30"/><path d="M32 21v30"/><circle cx="32" cy="36" r="6"/><rect x="7" y="29" width="7" height="14"/><rect x="50" y="29" width="7" height="14"/></g>\n    <circle cx="26" cy="34" r="2.6" fill="#fff" stroke="#20232B" stroke-width="1"/>'
};
const buildArt = (id, s = 44) => '<svg class="build-art" width="'.concat(s, '" height="').concat(s, '" viewBox="0 0 64 64" aria-hidden="true">').concat(BUILD_ART[id] || "", "</svg>");
HK.screens.g_village = (el, p) => {
  const kit = GK.frame(el, "village", { level: p.level });
  const L = kit.level;
  const COLS = 6, ROWS = 7;
  const pool = BUILDS.slice(0, Math.min(BUILDS.length, 3 + Math.ceil(L / 2)));
  const need = {};
  need.house = 1 + Math.ceil(L / 2);
  need.tree = 2 + L % 3;
  need.well = 1 + Math.floor(L / 4);
  pool.slice(3).forEach((b, k) => {
    if (k <= L / 3) need[b.id] = 1;
  });
  const cost = Object.entries(need).reduce((s, [id, n]) => s + BUILDS.find((b) => b.id === id).cost * n, 0);
  const budget = Math.round(cost * [1.5, 1.3, 1.15][kit.g] / 5) * 5;
  const nearRule = kit.g > 0;
  const map = Array(COLS * ROWS).fill(null);
  let sel = "house", money = budget, assistance = 0, fresh = -1;
  kit.body.innerHTML = '\n    <div class="village-hud"><div class="row" style="justify-content:space-between"><b>Village plan</b><span class="village-purse">'.concat(icon("coin", 16), ' <span id="money"></span></span></div>\n      <div id="need" class="village-needs"></div>\n      ').concat(nearRule ? "<p>Build each house next to a well or a tree.</p>" : "", '</div>\n    <div class="village-board" id="map" style="grid-template-columns:repeat(').concat(COLS, ',1fr)"></div>\n    <div class="village-palette" id="pal"></div>\n    <div class="btn-row" style="padding:0 12px 14px"><button class="btn ghost" id="erase">').concat(icon("eraser", 20), ' Remove</button><button class="btn" id="done" style="flex:2">').concat(icon("check", 20), " Finish</button></div>");
  speak("Build your village. Don't spend more than the budget");
  const count = (id) => map.filter((x) => x === id).length;
  const draw = () => {
    $("#money", el).textContent = money;
    $("#need", el).innerHTML = Object.entries(need).map(([id, n]) => {
      const b = BUILDS.find((x) => x.id === id);
      const c = count(id);
      return '<span class="village-need '.concat(c >= n ? "met" : "", '">').concat(buildArt(id, 26), "<span>").concat(b.name, "</span><b>").concat(Math.min(c, n), "/").concat(n, "</b></span>");
    }).join("");
    $("#map", el).innerHTML = map.map((v, i) => '<div class="village-plot '.concat(v ? "built" : "", " ").concat(i === fresh ? "fresh" : "", '" data-i="').concat(i, '" role="button" aria-label="').concat(v ? BUILDS.find((x) => x.id === v).name : "Empty plot", '">').concat(v ? buildArt(v, 60) : "", "</div>")).join("");
    $("#pal", el).innerHTML = pool.map((b) => '<button class="'.concat(sel === b.id ? "sel" : "", " ").concat(money < b.cost ? "poor" : "", '" data-b="').concat(b.id, '">').concat(buildArt(b.id, 46), "<span>").concat(b.name, "</span><small>").concat(icon("coin", 12), " ").concat(b.cost, "</small></button>")).join("");
    $("#erase", el).classList.toggle("navy", sel === "erase");
    $$("#map .village-plot", el).forEach((d) => d.onclick = () => place(+d.dataset.i, d));
    $$("#pal button", el).forEach((b) => b.onclick = () => {
      sel = b.dataset.b;
      Sfx.tap();
      speak(BUILDS.find((x) => x.id === sel).name);
      draw();
    });
    fresh = -1;
  };
  const place = (i, node) => {
    if (kit.ended || kit.paused) return;
    if (sel === "erase") {
      if (map[i]) {
        money += BUILDS.find((x) => x.id === map[i]).cost;
        map[i] = null;
        Sfx.whoosh();
        FX.burstFrom(node, { n: 10, colors: ["#D9B26F", "#B88A45", "#fff"], round: true, dist: 50 });
        draw();
      }
      return;
    }
    if (map[i]) {
      FX.shake(node);
      return;
    }
    const b = BUILDS.find((x) => x.id === sel);
    if (money < b.cost) return tokenChallenge(el, b.cost - money, (reward) => {
      money += reward;
      assistance += reward;
      place(i, node);
    });
    money -= b.cost;
    map[i] = sel;
    fresh = i;
    Sfx.build();
    draw();
    const cellNode = $('.village-plot[data-i="'.concat(i, '"]'), el);
    setTimeout(() => FX.burstFrom(cellNode, { n: 12, colors: ["#E6C48F", "#C9955A", "#fff"], round: true, dist: 44, fall: 10, ms: 600 }), 260);
    const needed = Object.entries(need);
    kit.curriculumProgress(needed.reduce((n, [id, qty]) => n + Math.min(qty, count(id)), 0) / needed.reduce((n, [, qty]) => n + qty, 0));
  };
  $("#erase", el).onclick = () => {
    sel = sel === "erase" ? "house" : "erase";
    draw();
  };
  $("#done", el).onclick = () => {
    const miss = Object.entries(need).filter(([id, n]) => count(id) < n);
    if (miss.length) {
      Sfx.bad();
      const b = BUILDS.find((x) => x.id === miss[0][0]);
      speak("You still need a " + T(b.name).toLowerCase());
      toast("Still needed: " + miss.map(([id, n]) => BUILDS.find((x) => x.id === id).name).join(", "));
      FX.shake($("#need", el));
      return;
    }
    if (nearRule) {
      const bad = map.findIndex((v, i) => {
        if (v !== "house") return false;
        const x = i % COLS, y = Math.floor(i / COLS);
        return ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          return nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && (map[ny * COLS + nx] === "well" || map[ny * COLS + nx] === "tree");
        });
      });
      if (bad >= 0) {
        Sfx.bad();
        speak("There is a house without a well or tree nearby");
        toast("There is a house without a well or tree nearby");
        FX.shake($('.village-plot[data-i="'.concat(bad, '"]'), el));
        return;
      }
    }
    const savings = Math.max(0, money - assistance);
    kit.addCoins(Math.round(savings / 10));
    $$(".village-plot.built", el).forEach((n, k) => setTimeout(() => FX.pop(n, 1.12), k * 60));
    Sfx.cheer();
    setTimeout(() => kit.finish({ stars: savings >= budget * 0.25 ? 3 : savings >= budget * 0.1 ? 2 : 1, text: "Saved ".concat(savings, " coins") }), 700);
  };
  draw();
  return () => kit.cleanup();
};
const INGR = {
  maji: ["Water", "#7CC8F5"],
  chai: ["Tea leaves", "#5B3A1E"],
  maziwa: ["Milk", "#F4F1EA"],
  sukari: ["Sugar", "#FFFFFF"],
  unga: ["Flour", "#F3E3C3"],
  ndimu: ["Lime", "#B6D94C"],
  embe: ["Mango", "#FFB020"],
  ndizi: ["Banana", "#FFD93D"],
  nanasi: ["Pineapple", "#E3B341"],
  tikiti: ["Watermelon", "#E85D5D"],
  mafuta: ["Oil", "#F2C14E"],
  chumvi: ["Salt", "#DCE3EE"],
  mchele: ["Rice", "#FAFAF5"],
  chungwa: ["Orange", "#FF8A3D"],
  karoti: ["Carrot", "#F28C28"],
  kitunguu: ["Onion", "#C9A0DC"],
  nyanya: ["Tomato", "#E23B3B"],
  sabuni: ["Soap", "#9BE7FF"],
  mchanga: ["Sand", "#D9B26F"],
  pipi: ["Candy", "#FF6FB5"]
};
function potSvg(pot) {
  const keys = Object.keys(pot), n = Object.values(pot).reduce((a, b) => a + b, 0);
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  let mix = [124, 200, 245];
  if (keys.length) {
    const t = [0, 0, 0];
    keys.forEach((k) => {
      const c = hex(INGR[k][1]);
      for (let i = 0; i < 3; i++) t[i] += c[i] * pot[k];
    });
    mix = t.map((v) => Math.round(v / n));
  }
  const fill = "rgb(".concat(mix.join(","), ")"), level = n ? Math.min(14, 4 + n * 1.5) : 0;
  return '<svg class="pot-svg" viewBox="0 0 120 92" role="img" aria-label="Cooking pot"><defs>\n    <linearGradient id="pt-b" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8E99A8"/><stop offset=".25" stop-color="#F4F7FA"/><stop offset=".5" stop-color="#C9D1DB"/><stop offset="1" stop-color="#6F7A89"/></linearGradient>\n    <linearGradient id="pt-r" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#A9B3C0"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset="1" stop-color="#8E99A8"/></linearGradient></defs>\n    <path d="M6 30c-6 0-6 12 0 12h8V30zM114 30c6 0 6 12 0 12h-8V30z" fill="#59606C"/>\n    <path d="M14 24h92v44c0 14-20 20-46 20S14 82 14 68z" fill="url(#pt-b)"/>\n    <ellipse cx="60" cy="24" rx="48" ry="12" fill="url(#pt-r)"/><ellipse cx="60" cy="25" rx="43" ry="9.5" fill="#3D4450"/>\n    '.concat(n ? '<ellipse cx="60" cy="'.concat(33 - level, '" rx="').concat(38 + level * 0.3, '" ry="').concat(7 + level * 0.15, '" fill="').concat(fill, '"/><ellipse cx="50" cy="').concat(31 - level, '" rx="10" ry="2" fill="#fff" opacity=".35"/>') : "", '\n    <path d="M24 40v28M98 40v26" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/></svg>');
}
const RECIPES = [
  { name: "Milk tea", items: { maji: 2, chai: 1, maziwa: 1, sukari: 1 } },
  { name: "Porridge", items: { unga: 2, maji: 3, sukari: 1, ndimu: 1 } },
  { name: "Fruit salad", items: { embe: 1, ndizi: 2, nanasi: 1, tikiti: 1 } },
  { name: "Chapati", items: { unga: 3, maji: 1, mafuta: 1, chumvi: 1 } },
  { name: "Cooked rice", items: { mchele: 2, maji: 4, chumvi: 1, mafuta: 1 } },
  { name: "Orange juice", items: { chungwa: 3, maji: 1, sukari: 1 } },
  { name: "Vegetable soup", items: { karoti: 2, kitunguu: 1, nyanya: 2, maji: 3, chumvi: 1 } }
];
HK.screens.g_kitchen = (el, p) => {
  const kit = GK.frame(el, "kitchen", { level: p.level });
  const flyIntoPot = (btn) => {
    const icon2 = $(".dot2", btn), stove = $("#stove", el);
    if (!icon2 || !stove || FX.reduced()) return;
    const a = icon2.getBoundingClientRect(), b = stove.getBoundingClientRect(), box = el.getBoundingClientRect();
    const c = icon2.cloneNode(true);
    c.className = "fly-ing";
    c.style.cssText = "left:".concat(a.left - box.left, "px;top:").concat(a.top - box.top, "px;width:").concat(a.width, "px;height:").concat(a.height, "px");
    el.appendChild(c);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * 0.35 - a.top - a.height / 2;
    c.animate([{ transform: "translate(0,0) scale(1)" }, { transform: "translate(".concat(dx * 0.5, "px,").concat(dy * 0.5 - 90, "px) scale(1.15) rotate(90deg)"), offset: 0.5 }, { transform: "translate(".concat(dx, "px,").concat(dy, "px) scale(.35) rotate(200deg)"), opacity: 0.4 }], { duration: 420, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
    setTimeout(() => c.remove(), 440);
  };
  kit.body.classList.add("g-quiz-body");
  const offset = (kit.level - 1) % RECIPES.length;
  const rotations = [...RECIPES.slice(offset), ...RECIPES.slice(0, offset)];
  const list = rotations.slice(0, 3 + Math.floor((kit.level - 1) / 6));
  const batchSize = kit.level >= 19 ? 3 : kit.level >= 9 ? 2 : 1;
  let ri = 0, perfect = 0, pot = {}, tries = 0;
  const draw = () => {
    if (ri >= list.length) return kit.finish({ stars: perfect === list.length ? 3 : perfect >= Math.ceil(list.length * 2 / 3) ? 2 : 1, text: "".concat(perfect, " of ").concat(list.length, " recipes on the first try") });
    let cooked = false;
    const rc = list[ri];
    const want = Object.fromEntries(Object.entries(rc.items).map(([key, qty]) => [key, kit.g === 0 && kit.level <= 4 ? 1 : qty * batchSize]));
    const shelf = shuffle([...Object.keys(want), ...shuffle(["sabuni", "mchanga", "pipi", ...Object.keys(INGR).filter((k) => !want[k] && !["sabuni", "mchanga", "pipi"].includes(k))]).slice(0, kit.g === 0 ? 2 : 5)]);
    kit.body.innerHTML = '\n      <div class="g-progress">'.concat(list.map((_, k) => '<i class="'.concat(k < ri ? "done" : "", '"></i>')).join(""), '</div>\n      <div class="card" style="margin:0 16px 10px"><div class="row"><b style="font-size:19px" class="grow">').concat(esc(rc.name)).concat(batchSize > 1 ? " · batch ×" + batchSize : "", '</b><button class="icon-btn" id="say" style="width:40px;height:40px">').concat(icon("volume", 20), '</button></div>\n        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">').concat(Object.entries(want).map(([k, n]) => '<span class="chip-tag recipe-item '.concat((pot[k] || 0) === n ? "teal" : "", '">').concat(pic(k, 22)).concat(INGR[k][0]).concat(kit.g || kit.level > 4 ? " × " + n : "", "</span>")).join(""), '</div></div>\n      <div class="stove" id="stove"><div class="steam"><i></i><i></i><i></i></div>').concat(potSvg(pot), '<svg class="fire" viewBox="0 0 120 30" aria-hidden="true"><path d="M18 30c-6-10 4-16 6-24 4 8 10 12 4 24z" fill="#FF8A3D"/><path d="M40 30c-6-12 6-18 8-28 4 10 12 14 5 28z" fill="#FFC20E"/><path d="M64 30c-6-12 6-18 8-28 4 10 12 14 5 28z" fill="#FF8A3D"/><path d="M88 30c-6-10 4-16 6-24 4 8 10 12 4 24z" fill="#FFC20E"/><path d="M30 30c-4-7 3-11 4-16 3 6 8 8 3 16zM54 30c-4-7 3-11 4-16 3 6 8 8 3 16zM78 30c-4-7 3-11 4-16 3 6 8 8 3 16z" fill="#F65B4F"/></svg><span class="pot-count">').concat(Object.values(pot).reduce((a, b) => a + b, 0), '</span>\n        <svg class="jiko" viewBox="0 0 120 46" aria-hidden="true"><defs><linearGradient id="jk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5C6170"/><stop offset="1" stop-color="#23262E"/></linearGradient></defs>\n        <path d="M14 12h92l-10 30H24z" fill="url(#jk)"/><path d="M10 10h100v6H10z" fill="#7A808F"/><g fill="#FF6A2A" opacity=".85"><rect x="40" y="24" width="10" height="7" rx="2"/><rect x="55" y="24" width="10" height="7" rx="2"/><rect x="70" y="24" width="10" height="7" rx="2"/></g></svg></div>\n      <div class="ingredients">').concat(shelf.map((k) => '<button class="ing" data-k="'.concat(k, '">').concat(pot[k] ? '<span class="cnt">'.concat(pot[k], "</span>") : "", '<span class="dot2" style="--ingredient:').concat(INGR[k][1], '" aria-hidden="true">').concat(pic(k, 40), "</span>").concat(INGR[k][0], "</button>")).join(""), '</div>\n      <div class="btn-row" style="padding:0 16px 16px"><button class="btn ghost" id="empty">').concat(icon("repeat", 20), ' Empty pot</button><button class="btn coral" id="cook" style="flex:2">').concat(icon("pot", 20), " Cook</button></div>");
    const sayIt = () => speak("Let’s make " + T(rc.name) + ". We need " + Object.entries(want).map(([k, n]) => (kit.g || kit.level > 4 ? n + " " : "") + T(INGR[k][0])).join(", "));
    $("#say", el).onclick = sayIt;
    if (!Object.keys(pot).length && !tries) sayIt();
    $$(".ing", el).forEach((b) => b.onclick = () => {
      if (cooked) return;
      const k = b.dataset.k;
      flyIntoPot(b);
      pot[k] = (pot[k] || 0) + 1;
      Sfx.tap();
      if (["sabuni", "mchanga", "pipi"].includes(k)) speak(T(INGR[k][0]) + "? That's not for this meal!");
      draw();
      setTimeout(() => {
        const st = $("#stove", el);
        if (st) {
          st.classList.remove("plop");
          void st.offsetWidth;
          st.classList.add("plop");
          Sfx.splash();
        }
      }, 380);
    });
    $("#empty", el).onclick = () => {
      if (!cooked) {
        pot = {};
        draw();
      }
    };
    $("#cook", el).onclick = () => {
      if (cooked || kit.ended) return;
      const keys = /* @__PURE__ */ new Set([...Object.keys(pot), ...Object.keys(want)]);
      const ok = [...keys].every((k) => (pot[k] || 0) === (want[k] || 0));
      if (ok) {
        cooked = true;
        if (!tries) perfect++;
        kit.addCoins(tries ? 2 : 4);
        const serve = () => {
          Sfx.cheer();
          speak("Well done! You made " + T(rc.name));
          kit.body.innerHTML = '<div class="card meal-result">\n            <img class="meal" src="img/life/meal-'.concat(RECIPES.indexOf(rc), '.webp" alt="').concat(esc(rc.name), '">\n            <picture><source media="(prefers-reduced-motion: reduce)" srcset="img/life/mama.webp"><img class="mum" src="img/life/mum-clap.webp" alt="Mum clapping"></picture>\n            <h2>').concat(esc(rc.name), ' is ready!</h2><p>Look what you made!</p>\n            <button class="btn" id="serve">Serve and continue</button></div>');
          $("#serve", kit.body).onclick = () => {
            ri++;
            pot = {};
            tries = 0;
            draw();
            if (ri < list.length) kit.curriculumProgress(ri / list.length);
          };
        };
        const st = $("#stove", el);
        st == null ? void 0 : st.classList.add("cooking");
        Sfx.sizzle();
        $$(".ing, #cook, #empty", el).forEach((x) => {
          x.disabled = true;
        });
        speak("Cooking…");
        setTimeout(() => {
          if (kit.ended || !el.isConnected) return;
          if (rc.name === "Chapati") {
            kit.body.innerHTML = '<div class="card meal-result"><h2>Roll the dough</h2><p>Swipe across the dough or tap it three times to make a round chapati.</p><button class="dough" aria-label="Roll dough"></button></div>';
            const dough = $(".dough", kit.body);
            let rolls = 0;
            const roll = () => {
              if (!dough.isConnected) return;
              rolls++;
              dough.style.transform = "scale(" + (1 + rolls * 0.12) + ")";
              if (rolls === 3) serve();
            };
            dough.onclick = roll;
            let start;
            dough.onpointerdown = (e) => {
              start = e.clientX;
              dough.setPointerCapture(e.pointerId);
            };
            dough.onpointerup = (e) => {
              if (Math.abs(e.clientX - start) > 24) {
                dough.onclick = () => {
                };
                roll();
                setTimeout(() => {
                  dough.onclick = roll;
                }, 0);
              }
            };
          } else serve();
        }, 1500);
      } else {
        tries++;
        Sfx.bad();
        FX.shake($("#stove", el));
        const extra = Object.keys(pot).find((k) => !want[k]);
        const msg = extra ? INGR[extra][0] + " is not needed" : "Count how many of each thing";
        speak(msg);
        toast(msg);
      }
    };
  };
  draw();
  return () => kit.cleanup();
};
