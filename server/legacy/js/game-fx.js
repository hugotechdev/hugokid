const FX = {
  _imgs: {},
  img(src) {
    if (!this._imgs[src]) {
      const im = new Image();
      im.decoding = "async";
      im.src = src;
      this._imgs[src] = im;
    }
    return this._imgs[src];
  },
  ready(im) {
    return !!(im && im.complete && im.naturalWidth);
  },
  reduced() {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return false;
    }
  },
  /* ---------- canvas: images ---------- */
  /* Fill a box with an image like CSS background-size: cover. */
  cover(ctx, im, x, y, w, h, alignY = 0.5) {
    if (!this.ready(im)) return false;
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) * alignY, dw, dh);
    return true;
  },
  /* Endless horizontal scroll; every other tile is mirrored so the join is invisible. */
  scrollStrip(ctx, im, offset, y, h, W) {
    if (!this.ready(im)) return false;
    const tw = im.naturalWidth * (h / im.naturalHeight);
    let x = -(offset % (tw * 2) + tw * 2) % (tw * 2);
    let k = 0;
    while (x < W) {
      if (k % 2) {
        ctx.save();
        ctx.translate(x + tw, y);
        ctx.scale(-1, 1);
        ctx.drawImage(im, 0, 0, tw, h);
        ctx.restore();
      } else ctx.drawImage(im, x, y, tw, h);
      x += tw;
      k++;
    }
    return true;
  },
  /* Image standing on the ground at (x, bottom), height h, with a soft contact shadow. */
  sprite(ctx, im, x, bottom, h, o = {}) {
    var _a;
    if (!this.ready(im)) return false;
    const w = im.naturalWidth * (h / im.naturalHeight);
    if (o.shadow !== false) this.shadow(ctx, x, bottom - 2, w * (o.shadowW || 0.42), Math.max(4, h * 0.05), (_a = o.shadowA) != null ? _a : 0.3);
    ctx.save();
    ctx.translate(x, bottom);
    if (o.rot) ctx.rotate(o.rot);
    if (o.flip) ctx.scale(-1, 1);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
    return w;
  },
  /* ---------- canvas: light and scenery (shared by every game) ----------
     Everything expensive is drawn once into a small canvas and reused, so the effects stay cheap
     on ordinary phones. FX.perf() turns the extras off by itself when a phone is struggling. */
  _baked: /* @__PURE__ */ new Map(),
  bake(key, w, h, draw) {
    w = Math.max(1, Math.ceil(w));
    h = Math.max(1, Math.ceil(h));
    const id = key + ":" + w + "x" + h;
    let c = this._baked.get(id);
    if (!c) {
      c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      if (this._baked.size > 60) this._baked.delete(this._baked.keys().next().value);
      this._baked.set(id, c);
    }
    return c;
  },
  /* Repeatable random numbers, so baked textures look the same every time. */
  seeded(seed = 1) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  },
  /* Frame-time watch: after two slow seconds it reports low, and the extras switch off. */
  perf() {
    const p = { low: this.reduced(), slow: 0 };
    p.tick = (dt) => {
      if (p.low) return;
      p.slow = dt > 1 / 38 ? p.slow + dt : Math.max(0, p.slow - dt * 0.5);
      if (p.slow > 2) p.low = true;
    };
    return p;
  },
  /* Soft shadows of clouds drifting over the whole scene. offset is how far the world has scrolled. */
  cloudShadows(ctx, W, H, t, offset = 0, o = {}) {
    var _a, _b;
    const blob = this.bake("cloud-shadow", 256, 256, (g, w, h) => {
      const rnd = this.seeded(7);
      for (let i = 0; i < 9; i++) {
        const x = 64 + rnd() * 128, y = 64 + rnd() * 128, r = 50 + rnd() * 40;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(20,30,55,.55)");
        gr.addColorStop(1, "rgba(20,30,55,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }
    });
    const size = Math.max(W, H) * 0.75;
    ctx.save();
    ctx.globalAlpha = (_a = o.alpha) != null ? _a : 0.22;
    if (o.top != null) {
      ctx.beginPath();
      ctx.rect(0, o.top, W, H - o.top);
      ctx.clip();
    }
    for (let i = 0; i < 3; i++) {
      if (o.dir === "x") {
        const span = W + size * 1.6, x = span - (offset * 0.9 + t * 14 + i * span / 3) % span - size;
        ctx.drawImage(blob, x, ((_b = o.top) != null ? _b : 0) + i % 2 * size * 0.15 - size * 0.2, size, size * 0.6);
      } else {
        const span = H + size * 1.6, y = (offset * 0.9 + t * 14 + i * span / 3) % span - size;
        const x = (i * 0.37 + 0.1) % 1 * W - size * 0.4 + Math.sin(t * 0.07 + i) * W * 0.1;
        ctx.drawImage(blob, x, y, size, size * 0.8);
      }
    }
    ctx.restore();
  },
  /* Warm sunlight from the top left, a soft glare and darker corners. */
  sunlight(ctx, W, H, o = {}) {
    var _a;
    const warm = (_a = o.warm) != null ? _a : 0.2;
    const c = this.bake("sun:" + warm, W, H, (g, w, h) => {
      const sun = g.createRadialGradient(w * 0.1, -h * 0.05, 0, w * 0.1, -h * 0.05, Math.max(w, h) * 0.9);
      sun.addColorStop(0, "rgba(255,236,170,".concat(warm + 0.12, ")"));
      sun.addColorStop(0.45, "rgba(255,214,140,".concat(warm * 0.4, ")"));
      sun.addColorStop(1, "rgba(255,214,140,0)");
      g.fillStyle = sun;
      g.fillRect(0, 0, w, h);
      const v = g.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.35, w / 2, h * 0.55, Math.max(w, h) * 0.75);
      v.addColorStop(0, "rgba(10,18,40,0)");
      v.addColorStop(1, "rgba(10,18,40,.32)");
      g.fillStyle = v;
      g.fillRect(0, 0, w, h);
    });
    ctx.drawImage(c, 0, 0, W, H);
  },
  /* Beams of light slanting through the air, slowly breathing. */
  sunRays(ctx, W, H, t, o = {}) {
    var _a;
    const c = this.bake("rays", 256, 512, (g, w, h) => {
      g.translate(w * 0.1, 0);
      g.rotate(-0.35);
      [[20, 34, 0.5], [80, 18, 0.35], [130, 46, 0.45], [205, 22, 0.3]].forEach(([x, bw, a]) => {
        const gr = g.createLinearGradient(x, 0, x + bw, 0);
        gr.addColorStop(0, "rgba(255,244,200,0)");
        gr.addColorStop(0.5, "rgba(255,244,200,".concat(a, ")"));
        gr.addColorStop(1, "rgba(255,244,200,0)");
        g.fillStyle = gr;
        g.fillRect(x, -60, bw, h * 1.4);
      });
    });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = ((_a = o.alpha) != null ? _a : 0.16) * (0.75 + 0.25 * Math.sin(t * 0.6));
    ctx.drawImage(c, -W * 0.1, -H * 0.05, W * 1.2, H * 0.9);
    ctx.restore();
  },
  /* The sun itself, with a glow and a few soft lens rings across the sky. */
  sunFlare(ctx, W, H, t, o = {}) {
    var _a, _b, _c;
    const x = (_a = o.x) != null ? _a : W * 0.82, y = (_b = o.y) != null ? _b : H * 0.12, r = (_c = o.r) != null ? _c : Math.min(W, H) * 0.09;
    const glow = this.bake("sun-glow", 256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(255,255,240,1)");
      gr.addColorStop(0.12, "rgba(255,250,215,.95)");
      gr.addColorStop(0.3, "rgba(255,226,150,.35)");
      gr.addColorStop(1, "rgba(255,220,150,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const pulse = 1 + Math.sin(t * 0.8) * 0.04;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(glow, x - r * 4 * pulse, y - r * 4 * pulse, r * 8 * pulse, r * 8 * pulse);
    if (!o.noRings) {
      const dx = W / 2 - x, dy = H / 2 - y;
      [[0.45, 0.35, "rgba(255,210,150,.10)"], [0.8, 0.18, "rgba(160,220,255,.10)"], [1.25, 0.5, "rgba(255,240,200,.07)"]].forEach(([k, s2, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x + dx * k, y + dy * k, r * s2 * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  },
  /* A baked grass texture for pitches and lawns. */
  grassTile(base = "#3F8F35", seed = 4) {
    return this.bake("grass:" + base, 128, 128, (g, w, h) => {
      const rnd = this.seeded(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,40,0,.12)";
        g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3);
      }
    });
  },
  /* A soft dark shape under a car or object, offset away from the sun. */
  softShadow(ctx, x, y, w, h, a = 0.35) {
    const c = this.bake("soft-shadow", 64, 96, (g, cw, ch) => {
      g.shadowColor = "#000";
      g.shadowBlur = 12;
      g.shadowOffsetX = 1e3;
      this.rr(g, 12 - 1e3, 12, cw - 24, ch - 24, 14);
      g.fillStyle = "#000";
      g.fill();
    });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(c, x - w * 0.62, y - h * 0.6, w * 1.24, h * 1.2);
    ctx.restore();
  },
  /* ---------- canvas: shaded shapes ---------- */
  shadow(ctx, x, y, rx, ry, a = 0.3) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, "rgba(30,24,14,".concat(a, ")"));
    g.addColorStop(1, "rgba(30,24,14,0)");
    ctx.save();
    ctx.fillStyle = g;
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  /* Spinning gold coin. */
  coin(ctx, x, y, r, t = 0) {
    const turn = Math.cos(t * 4);
    const w = Math.max(0.16, Math.abs(turn)) * r;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#B97A00";
    ctx.beginPath();
    ctx.ellipse(r * 0.08 * Math.sign(turn || 1), 0, w, r, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createLinearGradient(-w, -r, w, r);
    g.addColorStop(0, "#FFF1A8");
    g.addColorStop(0.35, "#FFCB2E");
    g.addColorStop(0.7, "#F2A900");
    g.addColorStop(1, "#C98700");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.92, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    if (w > r * 0.45) {
      ctx.strokeStyle = "rgba(160,100,0,.55)";
      ctx.lineWidth = Math.max(1, r * 0.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.64, r * 0.64, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(150,92,0,.6)";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.18 : r * 0.42;
        ctx.lineTo(Math.cos(a) * d * (w / r), Math.sin(a) * d);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.beginPath();
    ctx.ellipse(-w * 0.35, -r * 0.42, w * 0.18, r * 0.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  /* Boulder sitting on the ground (x, bottom). */
  /* Photographed rock, log and clouds; the painted shapes below stand in until they load. */
  _real: {},
  real(name) {
    return this._real[name] || (this._real[name] = this.img("img/real/" + name + ".webp"));
  },
  rock(ctx, x, bottom, w, h, seed = 1) {
    const photo = this.real("jungle-rock");
    if (this.ready(photo)) {
      const dw = w * 1.15, dh = dw * photo.naturalHeight / photo.naturalWidth;
      this.shadow(ctx, x, bottom, w * 0.62, h * 0.18, 0.4);
      ctx.save();
      ctx.translate(x, bottom + dh * 0.04);
      if (seed % 2 > 1) ctx.scale(-1, 1);
      ctx.drawImage(photo, -dw / 2, -dh, dw, dh);
      ctx.restore();
      return;
    }
    this.shadow(ctx, x, bottom, w * 0.62, h * 0.18, 0.35);
    ctx.save();
    ctx.translate(x, bottom);
    const pts = 9, path = [];
    for (let i = 0; i < pts; i++) {
      const a = Math.PI + i / (pts - 1) * Math.PI;
      const j = 0.86 + 0.14 * Math.sin(seed * 7.3 + i * 2.1);
      path.push([Math.cos(a) * w / 2 * j, Math.sin(a) * h * j]);
    }
    const g = ctx.createLinearGradient(-w / 2, -h, w / 2, 0);
    g.addColorStop(0, "#C9C3B6");
    g.addColorStop(0.45, "#8E887C");
    g.addColorStop(1, "#4E4A43");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    path.forEach((p) => ctx.lineTo(p[0], p[1]));
    ctx.lineTo(w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(40,36,30,.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, -h * 0.75);
    ctx.lineTo(w * 0.08, -h * 0.45);
    ctx.lineTo(w * 0.02, -h * 0.2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.beginPath();
    ctx.ellipse(-w * 0.18, -h * 0.72, w * 0.16, h * 0.1, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6E9A3C";
    ctx.beginPath();
    ctx.ellipse(w * 0.3, -2, w * 0.14, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  /* Fallen log lying across the path. */
  log(ctx, x, bottom, w, h) {
    const photo = this.real("jungle-log");
    if (this.ready(photo)) {
      const dh = h * 1.55, dw = dh * photo.naturalWidth / photo.naturalHeight;
      this.shadow(ctx, x, bottom, dw * 0.55, h * 0.25, 0.4);
      ctx.drawImage(photo, x - dw / 2, bottom - dh + dh * 0.05, dw, dh);
      return;
    }
    this.shadow(ctx, x, bottom, w * 0.6, h * 0.25, 0.35);
    ctx.save();
    ctx.translate(x - w / 2, bottom - h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#B07A45");
    g.addColorStop(0.4, "#8A5A2B");
    g.addColorStop(1, "#4E3015");
    ctx.fillStyle = g;
    this.rr(ctx, 0, 0, w, h, h / 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(50,28,10,.45)";
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(w * i / 5 - 6, h * 0.22);
      ctx.quadraticCurveTo(w * i / 5, h * 0.5, w * i / 5 - 4, h * 0.82);
      ctx.stroke();
    }
    const e = ctx.createRadialGradient(w - h * 0.32, h / 2, 1, w - h * 0.32, h / 2, h / 2);
    e.addColorStop(0, "#F0C98E");
    e.addColorStop(0.6, "#D9A260");
    e.addColorStop(1, "#8A5A2B");
    ctx.fillStyle = e;
    ctx.beginPath();
    ctx.ellipse(w - h * 0.32, h / 2, h * 0.3, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(120,70,25,.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(w - h * 0.32, h / 2, h * 0.16, h * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#5E9E38";
    ctx.beginPath();
    ctx.ellipse(w * 0.3, 2, 8, 4, -0.3, 0, Math.PI * 2);
    ctx.ellipse(w * 0.36, 1, 6, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  /* Flapping bird facing left. */
  bird(ctx, x, y, s, t, color = "#2F4A7A") {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const flap = Math.sin(t * 16);
    const body = ctx.createLinearGradient(0, -8, 0, 10);
    body.addColorStop(0, color);
    body.addColorStop(1, "#0E1C38");
    ctx.fillStyle = "#E9EEF6";
    ctx.beginPath();
    ctx.ellipse(2, 3, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(2, 0, 15, 7.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.lineTo(26, -6 + flap * 2);
    ctx.lineTo(25, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-12, -3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFB020";
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(-25, -1);
    ctx.lineTo(-17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-14, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(-14.6, -5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.quadraticCurveTo(4, -22 * flap - 4, 14, -18 * flap - 2);
    ctx.quadraticCurveTo(10, -4, 8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  /* Soft cumulus cloud. */
  cloud(ctx, x, y, s, a = 0.92) {
    const photo = this.real("pilot-cloud-" + Math.floor(Math.abs(s) * 997) % 3);
    if (this.ready(photo)) {
      const w = 150 * s, h = w * photo.naturalHeight / photo.naturalWidth;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a + 0.08);
      ctx.drawImage(photo, x - w / 2, y - h * 0.62, w, h);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, -34, 0, 16);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.7, "#F1F6FB");
    g.addColorStop(1, "#C9D9EA");
    ctx.fillStyle = g;
    ctx.beginPath();
    [[-30, 0, 18], [-10, -12, 24], [16, -8, 20], [34, 2, 14], [0, 4, 20]].forEach(([cx, cy, r]) => {
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.restore();
  },
  rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
  /* Rounded HUD label drawn on the canvas. */
  label(ctx, text, x, y, o = {}) {
    ctx.save();
    ctx.font = o.font || "800 15px Outfit, Roboto, sans-serif";
    const w = ctx.measureText(text).width + 24, h = o.h || 32;
    const lx = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    ctx.fillStyle = o.bg || "rgba(13,36,97,.78)";
    this.rr(ctx, lx, y, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = o.color || "#fff";
    ctx.textBaseline = "middle";
    ctx.fillText(text, lx + 12, y + h / 2 + 1);
    ctx.restore();
    return w;
  },
  /* ---------- canvas: particles and camera ---------- */
  particles() {
    const list = [];
    return {
      list,
      burst(x, y, o = {}) {
        var _a, _b, _c, _d;
        if (FX.reduced() && !o.always) return;
        const n = o.n || 14, cols = o.colors || ["#FFC20E", "#F65B4F", "#1EA7F0", "#0FB394", "#7B61FF"];
        for (let i = 0; i < n; i++) {
          const a = ((_a = o.angle) != null ? _a : -Math.PI / 2) + (Math.random() - 0.5) * ((_b = o.spread) != null ? _b : Math.PI * 2);
          const sp = (o.speed || 220) * (0.45 + Math.random() * 0.75);
          list.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            g: (_c = o.g) != null ? _c : 520,
            drag: (_d = o.drag) != null ? _d : 0.9,
            life: 0,
            max: (o.life || 0.8) * (0.7 + Math.random() * 0.5),
            size: (o.size || 5) * (0.6 + Math.random() * 0.8),
            color: cols[i % cols.length],
            type: o.type || "confetti",
            rot: Math.random() * 6,
            vr: (Math.random() - 0.5) * 14
          });
        }
      },
      dust(x, y, n = 3, color = "rgba(214,180,130,.7)") {
        this.burst(x, y, { n, colors: [color], type: "smoke", speed: 60, g: -30, life: 0.6, size: 7, angle: Math.PI, spread: 1.4 });
      },
      text(x, y, str, color = "#FFC20E") {
        list.push({ x, y, vx: 0, vy: -70, g: 0, drag: 1, life: 0, max: 0.9, size: 22, color, type: "text", str });
      },
      ring(x, y, color = "#fff", r = 40) {
        list.push({ x, y, vx: 0, vy: 0, g: 0, drag: 1, life: 0, max: 0.45, size: r, color, type: "ring" });
      },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += dt;
          if (p.life >= p.max) {
            list.splice(i, 1);
            continue;
          }
          p.vy += p.g * dt;
          p.vx *= Math.pow(p.drag, dt * 10);
          p.vy *= Math.pow(p.drag, dt * 10);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += (p.vr || 0) * dt;
        }
      },
      draw(ctx) {
        for (const p of list) {
          const k = 1 - p.life / p.max;
          ctx.save();
          ctx.globalAlpha = Math.min(1, k * 1.6);
          if (p.type === "text") {
            ctx.font = "900 ".concat(p.size, "px Outfit, Roboto, sans-serif");
            ctx.textAlign = "center";
            ctx.lineWidth = 4;
            ctx.strokeStyle = "rgba(13,36,97,.8)";
            ctx.strokeText(p.str, p.x, p.y);
            ctx.fillStyle = p.color;
            ctx.fillText(p.str, p.x, p.y);
          } else if (p.type === "smoke") {
            const r = p.size * (1 + (1 - k) * 2.2);
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            g.addColorStop(0, p.color);
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.type === "ring") {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 5 * k;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1.4 - k), 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.type === "spark") {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * 0.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
            ctx.stroke();
          } else if (p.type === "drop") {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * k + 1, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2 + Math.abs(Math.sin(p.rot)) * p.size / 2);
          }
          ctx.restore();
        }
      }
    };
  },
  camera() {
    return {
      t: 0,
      mag: 0,
      kick(mag = 8, t = 0.3) {
        if (FX.reduced()) return;
        this.mag = Math.max(this.mag, mag);
        this.t = Math.max(this.t, t);
      },
      update(dt) {
        if (this.t > 0) {
          this.t -= dt;
          if (this.t <= 0) this.mag = 0;
        }
      },
      apply(ctx) {
        if (this.t > 0) ctx.translate((Math.random() - 0.5) * this.mag * 2, (Math.random() - 0.5) * this.mag * 2);
      }
    };
  },
  /* ---------- DOM effects for tap games ---------- */
  _host(root) {
    var _a;
    return ((_a = root == null ? void 0 : root.closest) == null ? void 0 : _a.call(root, ".screen")) || root || document.body;
  },
  burstAt(root, x, y, o = {}) {
    var _a;
    if (FX.reduced()) return;
    const host = this._host(root), box = host.getBoundingClientRect();
    const layer = document.createElement("div");
    layer.className = "fx-layer";
    host.appendChild(layer);
    const cols = o.colors || ["#FFC20E", "#F65B4F", "#1EA7F0", "#0FB394", "#7B61FF", "#fff"];
    const n = o.n || 18;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      const a = Math.random() * Math.PI * 2, d = (o.dist || 90) * (0.4 + Math.random() * 0.8);
      const size = (o.size || 9) * (0.6 + Math.random() * 0.7);
      s.className = o.round ? "fx-dot" : "fx-bit";
      s.style.cssText = "left:".concat(x - box.left, "px;top:").concat(y - box.top, "px;width:").concat(size, "px;height:").concat(o.round ? size : size * 0.55, "px;background:").concat(cols[i % cols.length]);
      layer.appendChild(s);
      s.animate([
        { transform: "translate(-50%,-50%) rotate(0deg) scale(1)", opacity: 1 },
        { transform: "translate(calc(-50% + ".concat(Math.cos(a) * d, "px), calc(-50% + ").concat(Math.sin(a) * d + ((_a = o.fall) != null ? _a : 40), "px)) rotate(").concat((Math.random() - 0.5) * 720, "deg) scale(.4)"), opacity: 0 }
      ], { duration: (o.ms || 750) * (0.75 + Math.random() * 0.4), easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" });
    }
    setTimeout(() => layer.remove(), (o.ms || 750) * 1.3);
  },
  burstFrom(elm, o) {
    if (!(elm == null ? void 0 : elm.isConnected)) return;
    const r = elm.getBoundingClientRect();
    this.burstAt(elm, r.left + r.width / 2, r.top + r.height / 2, o);
  },
  /* A coin flies from an element to the coin counter in the top bar. */
  flyCoin(elm, n = 1) {
    if (!(elm == null ? void 0 : elm.isConnected) || FX.reduced()) return;
    const host = this._host(elm), target = $("#gk-coins", host) || $("#coins", host);
    if (!target) return;
    const a = elm.getBoundingClientRect(), b = target.getBoundingClientRect(), box = host.getBoundingClientRect();
    for (let i = 0; i < Math.min(5, n); i++) {
      const c = document.createElement("i");
      c.className = "fx-coin";
      c.style.left = a.left + a.width / 2 - box.left + "px";
      c.style.top = a.top + a.height / 2 - box.top + "px";
      host.appendChild(c);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      c.animate([
        { transform: "translate(-50%,-50%) scale(.6)", opacity: 0 },
        { transform: "translate(calc(-50% + ".concat(dx * 0.3, "px), calc(-50% + ").concat(dy * 0.3 - 60, "px)) scale(1.25)"), opacity: 1, offset: 0.35 },
        { transform: "translate(calc(-50% + ".concat(dx, "px), calc(-50% + ").concat(dy, "px)) scale(.5)"), opacity: 0.9 }
      ], { duration: 700, delay: i * 90, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
      setTimeout(() => c.remove(), 820 + i * 90);
    }
  },
  shake(elm) {
    if (!(elm == null ? void 0 : elm.isConnected)) return;
    elm.animate([{ transform: "translateX(0)" }, { transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 380, easing: "ease-out" });
  },
  pop(elm, scale = 1.18) {
    if (!(elm == null ? void 0 : elm.isConnected)) return;
    elm.animate([{ transform: "scale(1)" }, { transform: "scale(".concat(scale, ")") }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.3,1.6,.5,1)" });
  },
  /* Good answer: confetti, coin flight and a chime. */
  win(elm, coins = 1) {
    this.burstFrom(elm, { n: 20 });
    this.flyCoin(elm, coins);
    this.pop(elm);
  },
  miss(elm) {
    this.shake(elm);
  }
};
Object.assign(Sfx, {
  noise(dur = 0.3, vol = 0.12, freq = 1200, type = "lowpass", delay = 0, sweep = 0) {
    if (!this.on) return;
    const ac = this.ac();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(ac.destination);
    src.start(t);
    src.stop(t + dur + 0.05);
  },
  whoosh() {
    this.noise(0.35, 0.1, 500, "bandpass", 0, 2200);
  },
  jump() {
    this.tone(380, 0.16, "triangle", 0.12, 0, 420);
  },
  kick() {
    this.tone(110, 0.16, "sine", 0.3, 0, -60);
    this.noise(0.08, 0.15, 2500, "highpass");
  },
  thud() {
    this.tone(90, 0.22, "sine", 0.28, 0, -40);
    this.noise(0.12, 0.1, 400);
  },
  pop() {
    this.tone(900, 0.07, "sine", 0.16, 0, -500);
    this.noise(0.05, 0.08, 3e3, "highpass");
  },
  splash() {
    this.noise(0.45, 0.12, 1800, "bandpass", 0, -1200);
  },
  sparkle() {
    [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.12, "sine", 0.07, i * 0.06));
  },
  cheer() {
    this.noise(1.1, 0.09, 1400, "bandpass", 0, 600);
    this.win();
  },
  flip() {
    this.noise(0.09, 0.08, 2600, "bandpass");
  },
  build() {
    this.tone(300, 0.08, "square", 0.08);
    this.tone(450, 0.1, "square", 0.07, 0.08);
    this.noise(0.1, 0.06, 900, "lowpass", 0.02);
  },
  sizzle() {
    this.noise(0.9, 0.05, 4e3, "highpass");
  },
  step() {
    this.tone(240, 0.05, "triangle", 0.08);
  }
});
