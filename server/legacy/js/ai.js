var _a;
try {
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!/^hk_(?:(?:linked|parent)_\d+_)?ai$/.test(key || "")) continue;
    let enabled = true;
    try {
      enabled = ((_a = JSON.parse(localStorage.getItem(key))) == null ? void 0 : _a.enabled) !== false;
    } catch (e) {
    }
    localStorage.setItem(key, JSON.stringify({ enabled }));
  }
} catch (e) {
}
const AI = {
  cfg() {
    const old = Store.get("ai", {}) || {};
    const prefs = { enabled: old.enabled !== false };
    if (Object.keys(old).some((key) => key !== "enabled")) Store.set("ai", prefs);
    return prefs;
  },
  save({ enabled }) {
    Store.set("ai", { enabled: !!enabled });
  },
  ready() {
    return !!(Net.online() && this.cfg().enabled && !Net.accessScreen());
  },
  async ask(opts) {
    var _a2;
    if (!this.ready()) throw new Error("AI requires an active online account.");
    const result = await Net.post("/api/ai/assist", {
      text: opts.text,
      instructions: opts.system,
      images: opts.images,
      history: (_a2 = opts.history) == null ? void 0 : _a2.slice(-8).map((turn) => ({ role: turn.role, text: String(turn.text).slice(0, 1200) })),
      maxTokens: opts.maxTokens
    });
    if (typeof (result == null ? void 0 : result.text) !== "string" || !result.text.trim()) throw new Error("The AI provider returned no response.");
    return result.text;
  },
  async readHomework(images) {
    const sys = "You extract school homework from photos for a children's app. Output ONLY valid JSON, no markdown.";
    const prompt = 'Read the homework in these photos. Return only this JSON:\n{"title":"short homework title","subject":"Mathematics|English|Kiswahili|Science|Other","questions":["question 1 exactly as written","question 2", "..."]}\nCopy each question exactly as it appears on the paper (including numbers and sums). Do not give answers.';
    const raw = await this.ask({ system: sys, text: prompt, images, maxTokens: 1500 });
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("The AI couldn't read the homework well, try a clearer photo");
    const j = JSON.parse(m[0]);
    if (!Array.isArray(j.questions) || !j.questions.length) throw new Error("No readable questions");
    return j;
  },
  log(childId, q, a) {
    const k = "ailog_" + childId;
    const list = Store.get(k, []);
    list.push({ t: Date.now(), q, a });
    Store.set(k, list.slice(-80));
  }
};
HK.screens.aiSettings = (el) => {
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Nuru assistant</h1></div>\n    <div class="scroll"><div class="card"><p>Nuru uses the AI provider configured by the app administrator.</p>\n    <label><input id="ai-enabled" type="checkbox" ').concat(AI.cfg().enabled ? "checked" : "", '> Enable Nuru on this device</label></div>\n    <button id="save" class="btn block">Save</button><button id="log" class="btn block ghost">View conversations</button></div>');
  $("#bk", el).onclick = () => HK.back();
  $("#save", el).onclick = () => {
    AI.save({ enabled: $("#ai-enabled", el).checked });
    HK.back();
  };
  $("#log", el).onclick = () => HK.go("aiLog");
};
HK.screens.aiLog = (el) => {
  const kids = Store.children();
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Chat with Nuru</h1></div>\n    <div class="scroll">').concat(kids.map((k) => {
    const l = Store.get("ailog_" + k.id, []).slice().reverse();
    return '<div class="section-title">'.concat(esc(k.name), "</div>") + (l.length ? l.map((x) => '<div class="card">\n        <div class="muted" style="font-size:12px;font-weight:800">'.concat(new Date(x.t).toLocaleString(), '</div>\n        <p style="margin:6px 0"><b>').concat(esc(k.name), ":</b> ").concat(esc(x.q), "</p><p><b>Nuru:</b> ").concat(esc(x.a), "</p></div>")).join("") : '<p class="muted" style="font-weight:700">Hakuna mazungumzo bado.</p>');
  }).join(""), "</div>");
  $("#bk", el).onclick = () => HK.back();
};
HK.screens.tutor = (el) => {
  const c = Store.active();
  const hist = [];
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button>\n      ").concat(mascot("nuru", 40), '<h1>Uliza Nuru</h1></div>\n    <div class="scroll" id="chat" style="padding-top:6px"></div>\n    <div style="padding:8px 12px 6px;display:flex;gap:8px;overflow-x:auto" id="quick">\n      ').concat(["Nifundishe neno jipya la Kiingereza", "Nipe swali la hesabu", "Nieleze kuhusu tembo", "Nipe hadithi fupi"].map((q) => '<button class="chip" style="white-space:nowrap;flex:none">'.concat(q, "</button>")).join(""), '\n    </div>\n    <div style="display:flex;gap:8px;padding:6px 12px 14px;background:var(--bg)">\n      <input class="field" id="msg" placeholder="Andika swali lako..." style="flex:1">\n      <button class="btn" id="send" style="padding:0 18px">').concat(icon("send", 22), "</button>\n    </div>");
  $("#bk", el).onclick = () => HK.back();
  const chat = $("#chat", el);
  const bubble = (who, text) => {
    const d = document.createElement("div");
    d.style.cssText = "max-width:84%;padding:12px 15px;border-radius:20px;margin:8px 0;font-weight:700;font-size:16px;line-height:1.45;".concat(who === "me" ? "margin-left:auto;background:var(--blue);color:#fff;border-bottom-right-radius:6px" : "background:#fff;box-shadow:0 3px 0 var(--line);border-bottom-left-radius:6px");
    d.textContent = text;
    if (who !== "me") {
      d.onclick = () => speak(text);
    }
    chat.appendChild(d);
    chat.scrollTop = chat.scrollHeight;
    return d;
  };
  if (!AI.ready()) {
    bubble("hugo", "Hello! When your parent sets up AI in Settings, we will talk and learn together.");
    $("#send", el).disabled = true;
    return;
  }
  const hello = "Hi " + c.name + "! I’m Nuru. What would you like to learn today?";
  bubble("hugo", hello);
  speak(hello, I18N.lang === "en" ? "en" : "sw");
  const t0 = Date.now();
  const send = async (text) => {
    text = (text || "").trim();
    if (!text) return;
    $("#msg", el).value = "";
    bubble("me", text);
    const wait = bubble("hugo", "...");
    try {
      const age = ageYears(c.birth);
      const langNote = " Reply in simple English.";
      const a = await AI.ask({ text: "(Learner age ".concat(age, ".").concat(langNote, ") ").concat(text), history: hist.slice(-8), maxTokens: 400 });
      wait.textContent = a;
      speak(a);
      hist.push({ role: "user", text }, { role: "assistant", text: a });
      AI.log(c.id, text, a);
    } catch (e) {
      wait.textContent = "Samahani, sijaweza kujibu sasa. Hakikisha kuna intaneti.";
    }
  };
  $("#send", el).onclick = () => send($("#msg", el).value);
  $("#msg", el).onkeydown = (e) => {
    if (e.key === "Enter") send($("#msg", el).value);
  };
  $$("#quick .chip", el).forEach((b) => b.onclick = () => send(b.textContent));
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
