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
const AI_PROVIDERS = [
  { id: "gemini", name: "Gemini", by: "Google", url: "https://aistudio.google.com/apikey", hint: "Starts with AIza", note: "Has a free tier for light use." },
  { id: "openai", name: "ChatGPT", by: "OpenAI", url: "https://platform.openai.com/api-keys", hint: "Starts with sk-", note: "Paid per use. Add credit in your OpenAI account." },
  { id: "claude", name: "Claude", by: "Anthropic", url: "https://console.anthropic.com/settings/keys", hint: "Starts with sk-ant-", note: "Paid per use. Add credit in your Anthropic account." }
];
HK.screens.aiSettings = (el) => {
  let state = null, chosen = "gemini";
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk" aria-label="Back">'.concat(icon("back"), '</button><h1>Nuru assistant</h1></div>\n    <div class="scroll" id="ai-body"><div class="card"><p class="muted">Loading…</p></div></div>');
  $("#bk", el).onclick = () => HK.back();
  const body = $("#ai-body", el);
  const draw = () => {
    const current = state && state.has_key ? AI_PROVIDERS.find((p) => p.id === state.provider) : null;
    const pick = AI_PROVIDERS.find((p) => p.id === chosen);
    body.innerHTML = "\n      ".concat(current ? '<div class="card ai-connected"><div class="row" style="gap:12px;align-items:center">\n          <span class="ai-dot">'.concat(icon("check", 20), '</span>\n          <div class="grow"><b>Connected to ').concat(current.name, "</b><small>Key ending in ").concat(esc(state.hint || "••••")).concat(state.model ? " · " + esc(state.model) : "", '</small></div>\n          <button class="btn small ghost" id="ai-remove">').concat(icon("trash", 16), ' Remove</button></div>\n          <p class="muted" style="margin:10px 0 0">Nuru uses this key for your children\'s questions, AI Studio, App Builder and homework help.</p></div>') : '<div class="card"><h3>Connect an AI to Nuru</h3><p class="muted">'.concat(state && state.server_ai ? "Nuru already works with the HUGO KID AI. You can also connect your own key so your family uses it instead." : "Choose an AI and paste your API key. Nuru will use it to answer your children, check homework and help in AI Studio.", "</p></div>"), "\n      ").concat(state && !state.can_store ? '<div class="card dup-card"><p>Saving keys is not switched on for this server yet. Ask HUGO TECH to finish the AI setup.</p></div>' : "", '\n      <div class="card">\n        <h3>').concat(current ? "Change AI" : "Choose your AI", '</h3>\n        <div class="ai-pick">').concat(AI_PROVIDERS.map((p) => '<button class="ai-opt'.concat(p.id === chosen ? " on" : "", '" data-p="').concat(p.id, '" aria-pressed="').concat(p.id === chosen, '"><b>').concat(p.name, "</b><small>").concat(p.by, "</small></button>")).join(""), '</div>\n        <ol class="ai-steps">\n          <li>Open <a href="').concat(pick.url, '" target="_blank" rel="noopener">').concat(pick.url.replace("https://", ""), "</a> and sign in.</li>\n          <li>Create an API key and copy it. ").concat(esc(pick.note), "</li>\n          <li>Paste it below. ").concat(esc(pick.hint), '.</li>\n        </ol>\n        <label class="label" for="ai-key">').concat(pick.name, ' API key</label>\n        <div class="ai-key-row"><input class="field" id="ai-key" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your key here"></div>\n        <details class="ai-adv"><summary>Advanced: choose a model</summary>\n          <label class="label" for="ai-model">Model (optional)</label><input class="field" id="ai-model" maxlength="80" placeholder="Leave empty for the recommended model" value="').concat(esc(state && state.provider === chosen ? state.model || "" : ""), '"></details>\n        <button class="btn block" id="ai-save" style="margin-top:14px">Test and save</button>\n        <p class="builder-status" id="ai-status" role="status"></p>\n        <p class="muted" style="font-size:13px;margin:6px 0 0">The key is encrypted on our server and never shown again. Any cost from the AI company is billed to your own account with them.</p>\n      </div>\n      <div class="card">\n        <label class="row" style="gap:10px;align-items:center"><input id="ai-enabled" type="checkbox" ').concat(AI.cfg().enabled ? "checked" : "", '> <span>Allow Nuru on this device</span></label>\n        <button id="log" class="btn block ghost" style="margin-top:12px">View children\'s conversations with Nuru</button>\n      </div>');
    $$(".ai-opt", body).forEach((b) => b.onclick = () => {
      chosen = b.dataset.p;
      draw();
    });
    $("#ai-enabled", body).onchange = (e) => AI.save({ enabled: e.target.checked });
    $("#log", body).onclick = () => HK.go("aiLog");
    const rm = $("#ai-remove", body);
    if (rm) rm.onclick = () => confirmBox(el, "Remove your AI key?", "Nuru stops using your key. You can connect it again at any time.", "Remove", async () => {
      try {
        await Net.del("/api/parent/ai");
        toast("Key removed");
        await load();
      } catch (e) {
        toast(e.message);
      }
    });
    $("#ai-save", body).onclick = async () => {
      const key = $("#ai-key", body).value.trim();
      const status = $("#ai-status", body);
      if (key.length < 20) {
        status.textContent = "Paste the whole API key first.";
        return;
      }
      const button = $("#ai-save", body);
      button.disabled = true;
      status.textContent = "Testing your key with " + pick.name + "…";
      try {
        await Net.put("/api/parent/ai", { provider: chosen, key, model: $("#ai-model", body).value.trim() });
        AI.save({ enabled: true });
        toast(pick.name + " connected");
        await load();
      } catch (e) {
        status.textContent = e.message;
        button.disabled = false;
      }
    };
  };
  const load = async () => {
    if (!Net.online() || Net.role() !== "parent") {
      body.innerHTML = '<div class="card"><h3>Sign in to connect an AI</h3><p class="muted">Connecting Gemini, ChatGPT or Claude needs the internet and a parent account.</p></div>';
      return;
    }
    try {
      state = await Net.get("/api/parent/ai");
      if (state.has_key) chosen = state.provider;
    } catch (e) {
      state = { has_key: false, can_store: true };
    }
    if (el.isConnected) draw();
  };
  load();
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
