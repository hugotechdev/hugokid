LESSONS.ai = {
  name: "AI ni nini?",
  icon: "robot",
  color: "var(--navy)",
  hidden: true,
  cards: [
    { t: "AI ni nini", x: "AI ni programu ya kompyuta iliyojifunza kutoka kwa mifano mingi sana. Inaweza kuandika, kujibu maswali na kusaidia kuunda vitu.", q: ["AI inajifunza kutoka wapi?", ["Mifano mingi", "Ndoto", "Hewa"], 0] },
    { t: "Agizo (prompt)", x: "Unachoiambia AI kinaitwa agizo. Agizo zuri linasema: unataka nini, kwa ajili ya nani, na kwa mtindo gani.", q: ["Agizo lipi ni bora?", ['"Hadithi"', '"A funny short story about a giraffe learning to swim"', '"Andika"'], 1] },
    { t: "AI inaweza kukosea", x: "AI haijui kila kitu. Wakati mwingine inakosea au inabuni mambo. Kagua majibu yake kwenye kitabu au muulize mwalimu.", q: ["If AI gives you an answer, what should you do?", ["Uamini kila kitu", "Ulikague", "Ulifute"], 1] },
    { t: "Usalama", x: "Usiiambie AI jina lako kamili, anwani, shule, namba ya simu wala picha zako. Ukiona jambo baya, mwambie mzazi.", q: ["What should you NOT tell an AI?", ["Rangi unayopenda", "Anwani ya nyumbani", "Mnyama unayempenda"], 1] },
    { t: "Kuwa mkweli", x: "AI ni msaidizi, si mbadala wako. Tumia mawazo yako kwanza. Ukitumia AI kwenye kazi, sema ulisaidiwa na AI.", q: ["What should you do if you use AI in your work?", ["Uifiche", "Useme ulisaidiwa", "Umlaumu mwenzako"], 1] },
    { t: "Wewe ni mbunifu", x: "AI inasaidia, lakini wazo bora linatoka kwako. Ukiwa na wazo zuri, AI inakusaidia kulijenga haraka.", q: ["Wazo bora linatoka wapi?", ["Kwako", "Kwenye simu tu", "Hakuna"], 0] }
  ]
};
const STUDIO_RULES = "Use clear, child-appropriate English and avoid personal details.\n- You are in the AI Studio, teaching a child how to USE AI to create things. Keep everything suitable for children and Tanzanian family values: no violence, fear, romance or love stories, brands or copyrighted film characters.\n- Praise the child's ideas and give one tip for improving their prompt. Always answer in English.";
const PROJECTS = [
  { id: "story", name: "Tunga hadithi", sub: "You and Nuru write together", icon: "book", color: "#7B61FF" },
  { id: "quiz", name: "Tengeneza mchezo wa maswali", sub: "Kisha uucheze", icon: "game", color: "#F65B4F" },
  { id: "draw", name: "Chora kwa maneno", sub: "Describe a picture, AI draws it", icon: "image", color: "#1EA7F0" },
  { id: "video", name: "Panga video fupi", sub: "Scenes to act out and record", icon: "camera", color: "#0FB394" },
  { id: "design", name: "Buni mchezo", sub: "Rules, levels and goal", icon: "robot", color: "#FF8A3D" }
];
function studioAllowed(c) {
  return ageYears(c.birth) >= 8;
}
function creations(c) {
  return Store.get("creations_" + c.id, []);
}
function saveCreation(c, item) {
  const list = creations(c);
  list.unshift(Object.assign({ id: uid(), t: Date.now() }, item));
  Store.set("creations_" + c.id, list.slice(0, 60));
  AI.log(c.id, "[Studio: " + item.type + "] " + item.title, item.summary || "");
}
async function askJSON(text, maxTokens = 900) {
  const raw = await AI.ask({ system: STUDIO_RULES + "\nReply with valid JSON ONLY, no other text.", text, maxTokens });
  const m = raw.match(/[\[{][\s\S]*[\]}]/);
  if (!m) throw new Error("The AI answer could not be understood");
  return JSON.parse(m[0]);
}
function safeSVG(src) {
  const m = String(src).match(/<svg[\s\S]*<\/svg>/i);
  if (!m) return "";
  const doc = new DOMParser().parseFromString(m[0], "image/svg+xml");
  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== "svg") return "";
  svg.querySelectorAll("script, foreignObject, image, a, iframe, use").forEach((n) => n.remove());
  [svg, ...svg.querySelectorAll("*")].forEach((n) => [...n.attributes].forEach((a) => {
    if (/^on/i.test(a.name) || /href/i.test(a.name)) n.removeAttribute(a.name);
  }));
  svg.setAttribute("width", "100%");
  svg.removeAttribute("height");
  return new XMLSerializer().serializeToString(svg);
}
HK.screens.aiStudio = (el) => {
  const c = Store.active();
  const mine = creations(c);
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>AI Studio</h1></div>\n    <div class="scroll">\n      <div class="hero" style="margin:4px 0 0;background:linear-gradient(135deg,#7B61FF,#1EA7F0)">\n        <div class="row"><span>').concat(mascot("nuru", 64), '</span><div><div class="nm" style="font-size:20px">Create with Nuru</div><div class="hi">Learn to use AI to create stories, games, pictures and videos.</div></div></div>\n      </div>\n      <div class="section-title">Start here</div>\n      <button class="item" data-lesson="1"><div class="i-ic" style="background:var(--navy)">').concat(icon("robot", 26), '</div>\n        <div class="grow"><div class="i-title">What is AI?</div><div class="i-sub">A short lesson and 5 questions</div></div>').concat(icon("chevR", 22), "</button>\n      ").concat(studioAllowed(c) ? '<button class="item" id="open-app-builder"><div class="i-ic" style="background:var(--blue)">'.concat(icon("game", 26), '</div><div class="grow"><div class="i-title">App Builder</div><div class="i-sub">Read code and build apps and games</div></div>').concat(icon("chevR", 22), "</button>") : "", '\n      <div class="section-title">Miradi</div>\n      ').concat(PROJECTS.map((p) => '<button class="item" data-p="'.concat(p.id, '"><div class="i-ic" style="background:').concat(p.color, '">').concat(icon(p.icon, 26), '</div>\n        <div class="grow"><div class="i-title">').concat(p.name, '</div><div class="i-sub">').concat(p.sub, "</div></div>").concat(icon("chevR", 22), "</button>")).join(""), '\n      <div class="section-title">Kazi zangu (').concat(mine.length, ")</div>\n      ").concat(mine.length ? mine.slice(0, 12).map((m) => '<button class="item" data-m="'.concat(m.id, '"><div class="i-ic" style="background:').concat((PROJECTS.find((p) => p.id === m.type) || {}).color || "var(--blue)", '">').concat(icon((PROJECTS.find((p) => p.id === m.type) || {}).icon || "file", 24), '</div>\n        <div class="grow"><div class="i-title">').concat(esc(m.title), '</div><div class="i-sub">').concat(new Date(m.t).toLocaleDateString(), "</div></div></button>")).join("") : '<p class="muted" style="font-weight:500;margin:0 2px">Kazi utakazounda zitaonekana hapa.</p>', "\n    </div>");
  $("#bk", el).onclick = () => HK.back();
  $("[data-lesson]", el).onclick = () => HK.go("cardLesson", { key: "ai" });
  const appBuilder = $("#open-app-builder", el);
  if (appBuilder) appBuilder.onclick = () => HK.go("appBuilder");
  $$("[data-p]", el).forEach((b) => b.onclick = () => {
    if (!AI.ready()) return modal(el, { iconName: "nuru", title: "Ask your parent", text: "AI Studio needs a parent to set up AI in Settings.", buttons: [{ label: "Sawa" }] });
    HK.go("proj_" + b.dataset.p);
  });
  $$("[data-m]", el).forEach((b) => b.onclick = () => HK.go("creation", { id: b.dataset.m }));
};
function projFrame(el, title, intro) {
  const c = Store.active();
  const t0 = Date.now();
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(title), '</h1></div>\n    <div class="scroll" id="pb"><div class="card row" style="align-items:flex-start;gap:12px"><span>').concat(mascot("nuru", 48), '</span><p style="font-size:15px">').concat(esc(intro), '</p></div><div id="pw"></div></div>');
  $("#bk", el).onclick = () => HK.back();
  speak(intro);
  return { c, body: $("#pw", el), done: () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3)) };
}
const busyBtn = (b, on, label) => {
  b.disabled = on;
  b.innerHTML = on ? "Nuru anaunda..." : label;
};
const promptTip = (txt) => '<div class="card" style="background:#F2EEFF;border-color:#E2DAFF"><b style="font-size:13px;color:#5A43D6">Your instruction to the AI</b><p style="font-size:14px;margin-top:4px;font-style:italic">'.concat(esc(txt), "</p></div>");
HK.screens.proj_story = (el) => {
  const P = projFrame(el, "Tunga hadithi", "Choose a character, a place and a problem. I will write the beginning, then you decide what happens next!");
  const story = [];
  P.body.innerHTML = '\n    <label class="label">Mhusika mkuu</label><input class="field" id="who" placeholder="Mfano: Twiga mdogo anayeitwa Zuri">\n    <label class="label">Mahali</label><input class="field" id="where" placeholder="Mfano: Mlima Kilimanjaro">\n    <label class="label">Problem or challenge</label><input class="field" id="prob" placeholder="Mfano: amepoteza rafiki yake">\n    <div style="height:16px"></div><button class="btn block" id="go">'.concat(icon("send", 20), ' Anza hadithi</button><div id="out"></div>');
  let round = 0;
  const step = async (choice) => {
    const b = $("#go", el) || $(".choice", el);
    const ctx = story.map((s) => s.text).join("\n");
    const who = $("#who", el) ? $("#who", el).value : "";
    const prompt = round === 0 ? "Write the beginning of a children's story (4-5 sentences). Character: ".concat(who, ". Place: ").concat($("#where", el).value, ". Problem: ").concat($("#prob", el).value, '. Return {"title":"story title","text":"...","choices":["first choice for what happens next","second choice"],"tip":"one tip for writing a better prompt"}') : "Story so far:\n".concat(ctx, "\nThe child chose: ").concat(choice, ". Continue with 4-5 sentences. ").concat(round >= 2 ? "End the story happily with a lesson; choices must be []." : "Give 2 choices for what happens next.", ' Return {"text":"...","choices":[...]}');
    if (b) busyBtn(b, true);
    try {
      const j = await askJSON(prompt);
      if (round === 0) {
        story.title = j.title || who;
        story.tip = j.tip;
      }
      story.push({ text: j.text, choice });
      round++;
      speak(j.text);
      $("#out", el).innerHTML = (round === 1 ? promptTip("Hadithi kuhusu ".concat(who, ", mahali ").concat($("#where", el).value, ", tatizo: ").concat($("#prob", el).value)) : "") + '<div class="lesson-card" style="text-align:left;margin:12px 0"><b style="font-size:20px">'.concat(esc(story.title), "</b>").concat(story.map((s) => "".concat(s.choice ? '<p class="muted" style="font-size:13px;margin:10px 0 2px">Ulichagua: '.concat(esc(s.choice), "</p>") : "", '<p style="font-size:16px;line-height:1.6;color:var(--navy)">').concat(esc(s.text), "</p>")).join(""), "</div>") + (story.tip ? '<div class="card"><b style="font-size:13px">Kidokezo cha Nuru</b><p>'.concat(esc(story.tip), "</p></div>") : "") + ((j.choices || []).length ? '<div class="section-title">Nini kinafuata?</div>'.concat(j.choices.map((x) => '<button class="btn block ghost choice" style="margin-bottom:10px">'.concat(esc(x), "</button>")).join("")) : '<button class="btn block" id="save">'.concat(icon("check", 20), " Hifadhi hadithi yangu</button>"));
      $$(".choice", el).forEach((x) => x.onclick = () => step(x.textContent));
      const sv = $("#save", el);
      if (sv) sv.onclick = () => {
        saveCreation(P.c, { type: "story", title: story.title, data: story.map((s) => s.text), summary: story.map((s) => s.text).join(" ").slice(0, 300) });
        Sfx.win();
        confetti(el);
        toast("Story saved");
        HK.back();
      };
      const go = $("#go", el);
      if (go) go.remove();
      $$("#who, #where, #prob", el).forEach((i) => i.disabled = true);
    } catch (e) {
      toast("Nuru couldn't write it. Try again");
      if (b) busyBtn(b, false, "Jaribu tena");
    }
  };
  $("#go", el).onclick = () => {
    if (!$("#who", el).value.trim() || !$("#where", el).value.trim()) return toast("Fill in the character and the place");
    step("");
  };
  return P.done;
};
HK.screens.proj_quiz = (el) => {
  const P = projFrame(el, "Mchezo wa maswali", "Choose a topic you like. I will make questions, you check them, then you play your own game!");
  P.body.innerHTML = '\n    <label class="label">Mada</label><input class="field" id="topic" placeholder="Mfano: Wanyama wa Serengeti">\n    <label class="label">Ugumu</label><div class="chips" id="lvl"><button class="chip on">Easy</button><button class="chip">Wastani</button><button class="chip">Mgumu</button></div>\n    <div style="height:16px"></div><button class="btn block" id="go">'.concat(icon("send", 20), ' Tengeneza maswali</button><div id="out"></div>');
  let lvl = "Rahisi";
  $$("#lvl .chip", el).forEach((b) => b.onclick = () => {
    lvl = b.textContent;
    $$("#lvl .chip", el).forEach((x) => x.classList.toggle("on", x === b));
  });
  $("#go", el).onclick = async () => {
    const topic = $("#topic", el).value.trim();
    if (!topic) return toast("Enter a topic");
    const b = $("#go", el);
    busyBtn(b, true);
    try {
      const qs = await askJSON('Tengeneza maswali 5 ya chaguo kuhusu "'.concat(topic, '" kwa mtoto wa miaka ').concat(ageYears(P.c.birth), ", kiwango ").concat(lvl, '. Ukweli uwe sahihi. Rudisha [{"q":"swali","opts":["a","b","c"],"a":0}] ambapo a ni namba ya jibu sahihi.'));
      const list = qs.filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length >= 2).slice(0, 5);
      if (!list.length) throw new Error("empty");
      $("#out", el).innerHTML = promptTip("Maswali 5 kuhusu ".concat(topic, ", kiwango ").concat(lvl)) + '<div class="section-title">Kagua maswali yako</div>' + list.map((q, i) => '<div class="card"><b>'.concat(i + 1, ". ").concat(esc(q.q), '</b><p style="margin-top:6px">').concat(q.opts.map((o, k) => "".concat(k === q.a ? '<b style="color:var(--teal-d)">' + esc(o) + " (sahihi)</b>" : esc(o))).join(" · "), "</p></div>")).join("") + '<div class="card" style="background:#FFF4D2"><p>Are all the answers correct? AI can make mistakes. If you see an error, create again.</p></div>\n        <div class="btn-row"><button class="btn ghost" id="again">'.concat(icon("repeat", 20), ' Upya</button><button class="btn" id="save" style="flex:2">').concat(icon("play", 20), " Hifadhi na ucheze</button></div>");
      $("#again", el).onclick = () => $("#go", el).click();
      $("#save", el).onclick = () => {
        const title = "Maswali: " + topic;
        saveCreation(P.c, { type: "quiz", title, data: list, summary: list.map((q) => q.q).join(" | ") });
        HK.go("playQuiz", { title, list }, { replace: true });
      };
      busyBtn(b, false, icon("send", 20) + " Tengeneza tena");
    } catch (e) {
      toast("That didn't work. Try another topic");
      busyBtn(b, false, icon("send", 20) + " Jaribu tena");
    }
  };
  return P.done;
};
HK.screens.playQuiz = (el, p) => {
  const c = Store.active();
  runQuiz(
    el,
    p.title,
    p.list.map((q) => ({ text: q.q, say: q.q, cols: 1, opts: shuffle(q.opts.map((o, k) => ({ label: o, ok: k === q.a, style: "font-size:18px;min-height:60px" }))) })),
    (stars) => {
      const cc = Store.active();
      cc.coins = (cc.coins || 0) + stars * 3;
      Store.saveChild(cc);
    }
  );
  const t0 = Date.now();
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1e3));
};
HK.screens.proj_draw = (el) => {
  const P = projFrame(el, "Chora kwa maneno", "Describe the picture you want: what is in it, its colors, and where it is. The better you describe it, the better the picture!");
  P.body.innerHTML = '\n    <label class="label">Describe your picture</label>\n    <textarea class="field" id="d" placeholder="Mfano: Nyumba ndogo ya bluu juu ya mlima, jua la njano angani, na mti wa kijani pembeni"></textarea>\n    <div class="chips" style="margin-top:10px">'.concat(["rangi angavu", "mtindo wa katuni", "usiku wenye nyota", "ufukweni"].map((x) => '<button class="chip add">+ '.concat(x, "</button>")).join(""), '</div>\n    <div style="height:16px"></div><button class="btn block" id="go">').concat(icon("image", 20), ' Chora</button><div id="out"></div>');
  $$(".add", el).forEach((b) => b.onclick = () => {
    const t = $("#d", el);
    t.value = (t.value ? t.value + ", " : "") + b.textContent.slice(2);
  });
  $("#go", el).onclick = async () => {
    const d = $("#d", el).value.trim();
    if (d.length < 8) return toast("Describe the picture a little more");
    const b = $("#go", el);
    busyBtn(b, true);
    try {
      const raw = await AI.ask({ system: STUDIO_RULES, maxTokens: 2500, text: 'Draw this picture as a simple cartoon-style SVG for children: "'.concat(d, '". Use viewBox="0 0 300 300", shapes (rect, circle, ellipse, path, polygon) and bright colours. No text, external images or scripts. Then one line after the SVG: TIP: one tip for improving the description.') });
      const svg = safeSVG(raw);
      if (!svg) throw new Error("nosvg");
      const tip = (raw.split(/TIP:/i)[1] || "").trim();
      $("#out", el).innerHTML = promptTip(d) + '<div class="lesson-card" style="padding:12px;margin:12px 0"><img alt="Generated artwork" src="data:image/svg+xml,'.concat(encodeURIComponent(svg), '" style="width:100%"></div>') + (tip ? '<div class="card"><b style="font-size:13px">Kidokezo cha Nuru</b><p>'.concat(esc(tip), "</p></div>") : "") + '<div class="btn-row"><button class="btn ghost" id="again">'.concat(icon("repeat", 20), ' Badilisha</button><button class="btn" id="save" style="flex:2">').concat(icon("check", 20), " Hifadhi picha</button></div>");
      $("#again", el).onclick = () => {
        $("#d", el).focus();
        toast("Add details, then Draw again");
      };
      $("#save", el).onclick = () => {
        saveCreation(P.c, { type: "draw", title: d.slice(0, 40), data: svg, summary: d });
        Sfx.win();
        toast("Picture saved");
        HK.back();
      };
      busyBtn(b, false, icon("image", 20) + " Chora tena");
    } catch (e) {
      toast("It didn't draw well. Try again");
      busyBtn(b, false, icon("image", 20) + " Jaribu tena");
    }
  };
  return P.done;
};
HK.screens.proj_video = (el) => {
  const P = projFrame(el, "Panga video fupi", "A good video starts with a plan. Tell me your idea, I will help you plan 4 scenes to act out and record with your parent.");
  P.body.innerHTML = '\n    <label class="label">Wazo la video</label><input class="field" id="idea" placeholder="Mfano: Jinsi ya kupanda mti nyumbani">\n    <label class="label">Aina</label><div class="chips" id="kind">'.concat(["Ya kufundisha", "Ya kuchekesha", "Hadithi"].map((k, i) => '<button class="chip '.concat(i ? "" : "on", '">').concat(k, "</button>")).join(""), '</div>\n    <div style="height:16px"></div><button class="btn block" id="go">').concat(icon("camera", 20), ' Panga matukio</button><div id="out"></div>');
  let kind = "Ya kufundisha";
  $$("#kind .chip", el).forEach((b) => b.onclick = () => {
    kind = b.textContent;
    $$("#kind .chip", el).forEach((x) => x.classList.toggle("on", x === b));
  });
  $("#go", el).onclick = async () => {
    const idea = $("#idea", el).value.trim();
    if (!idea) return toast("Write an idea");
    const b = $("#go", el);
    busyBtn(b, true);
    try {
      const j = await askJSON("Plan a short (1 minute) ".concat(kind.toLowerCase(), ' video that a child can record at home with a parent: "').concat(idea, '". Return {"title":"...","scenes":[{"scene":"Scene 1: ...","action":"what they do","say":"words to say"}],"tip":"one tip for recording well"} with 4 scenes.'));
      $("#out", el).innerHTML = promptTip("A ".concat(kind.toLowerCase(), " video about ").concat(idea)) + '<div class="section-title">'.concat(esc(j.title || idea), "</div>") + (j.scenes || []).map((s, i) => '<div class="card"><span class="chip-tag teal">Scene '.concat(i + 1, '</span><h3 style="margin-top:8px">').concat(esc(s.scene), "</h3><p>").concat(esc(s.action), "</p>").concat(s.say ? '<p style="margin-top:6px;font-style:italic">"'.concat(esc(s.say), '"</p>') : "", "</div>")).join("") + (j.tip ? '<div class="card" style="background:#FFF4D2"><b style="font-size:13px">Tip</b><p>'.concat(esc(j.tip), "</p></div>") : "") + '<button class="btn block" id="save">'.concat(icon("check", 20), " Hifadhi mpango</button>");
      $("#save", el).onclick = () => {
        saveCreation(P.c, { type: "video", title: j.title || idea, data: j, summary: idea });
        Sfx.win();
        toast("Plan saved. Ask your parent to record it with you!");
        HK.back();
      };
      busyBtn(b, false, icon("camera", 20) + " Panga upya");
    } catch (e) {
      toast("That didn't work. Try again");
      busyBtn(b, false, icon("camera", 20) + " Jaribu tena");
    }
  };
  return P.done;
};
HK.screens.proj_design = (el) => {
  const P = projFrame(el, "Buni mchezo", "Every game has a goal, rules and levels. Tell me your idea, we will build it together!");
  P.body.innerHTML = '\n    <label class="label">Game idea</label><textarea class="field" id="idea" placeholder="Mfano: Kobe anakusanya matunda msituni huku akiepuka mvua"></textarea>\n    <div style="height:16px"></div><button class="btn block" id="go">'.concat(icon("robot", 20), ' Buni mchezo</button><div id="out"></div>');
  $("#go", el).onclick = async () => {
    const idea = $("#idea", el).value.trim();
    if (idea.length < 8) return toast("Describe the idea a little more");
    const b = $("#go", el);
    busyBtn(b, true);
    try {
      const j = await askJSON('Help a child design a phone game from this idea: "'.concat(idea, '". Return {"name":"game name","goal":"goal","controls":"how to play by tapping","rules":["3 rules"],"levels":["level 1","level 2","level 3"],"twist":"one surprising thing","learn":"what the child will learn","question":"one question that makes the child think more about the game"}'));
      const sec = (t, x) => '<div class="card"><b style="font-size:13px;color:var(--muted)">'.concat(t, '</b><div style="margin-top:4px">').concat(x, "</div></div>");
      $("#out", el).innerHTML = promptTip(idea) + '<div class="hero" style="margin:12px 0;background:linear-gradient(135deg,#FF8A3D,#F65B4F)"><div class="nm">'.concat(esc(j.name), '</div><div class="hi" style="margin-top:4px">').concat(esc(j.goal), "</div></div>") + sec("Jinsi ya kucheza", esc(j.controls)) + sec("Sheria", (j.rules || []).map((r) => "• " + esc(r)).join("<br>")) + sec("Ngazi", (j.levels || []).map((r, i) => "".concat(i + 1, ". ").concat(esc(r))).join("<br>")) + sec("Kitu cha kushangaza", esc(j.twist)) + sec("Utajifunza", esc(j.learn)) + (j.question ? '<div class="card" style="background:#F2EEFF"><b style="font-size:13px;color:#5A43D6">Nuru anakuuliza</b><p>'.concat(esc(j.question), "</p></div>") : "") + '<button class="btn block" id="save">'.concat(icon("check", 20), " Hifadhi mchezo wangu</button>");
      if (j.question) speak(j.question);
      $("#save", el).onclick = () => {
        saveCreation(P.c, { type: "design", title: j.name, data: j, summary: idea });
        Sfx.win();
        confetti(el);
        toast("Your game is saved");
        HK.back();
      };
      busyBtn(b, false, icon("robot", 20) + " Buni upya");
    } catch (e) {
      toast("That didn't work. Try again");
      busyBtn(b, false, icon("robot", 20) + " Jaribu tena");
    }
  };
  return P.done;
};
HK.screens.creation = (el, p) => {
  const c = Store.active();
  const m = creations(c).find((x) => x.id === p.id);
  if (!m) {
    HK.back();
    return;
  }
  let html = "";
  if (m.type === "story") html = '<div class="lesson-card" style="text-align:left">'.concat(m.data.map((t) => '<p style="font-size:16px;line-height:1.6;color:var(--navy)">'.concat(esc(t), "</p>")).join(""), "</div>");
  if (m.type === "draw") html = '<div class="lesson-card" style="padding:12px"><img alt="Generated artwork" src="data:image/svg+xml,'.concat(encodeURIComponent(safeSVG(m.data)), '" style="width:100%"></div><p class="muted" style="padding:0 4px">').concat(esc(m.summary), "</p>");
  if (m.type === "quiz") html = '<button class="btn block" id="play">'.concat(icon("play", 20), " Cheza</button>") + m.data.map((q, i) => '<div class="card" style="margin-top:12px"><b>'.concat(i + 1, ". ").concat(esc(q.q), "</b></div>")).join("");
  if (m.type === "video") html = (m.data.scenes || []).map((s, i) => '<div class="card"><span class="chip-tag teal">Scene '.concat(i + 1, '</span><h3 style="margin-top:8px">').concat(esc(s.scene), "</h3><p>").concat(esc(s.action), "</p>").concat(s.say ? '<p style="font-style:italic">"'.concat(esc(s.say), '"</p>') : "", "</div>")).join("");
  if (m.type === "design") html = '<div class="card"><h3>'.concat(esc(m.data.goal), "</h3><p>").concat(esc(m.data.controls), '</p><p style="margin-top:8px">').concat((m.data.rules || []).map((r) => "• " + esc(r)).join("<br>"), "</p></div>");
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(m.title), '</h1></div><div class="scroll">').concat(html, '\n    <div style="height:14px"></div><button class="btn block ghost" id="del">').concat(icon("trash", 20), " Futa</button></div>");
  $("#bk", el).onclick = () => HK.back();
  const pl = $("#play", el);
  if (pl) pl.onclick = () => HK.go("playQuiz", { title: m.title, list: m.data });
  $("#del", el).onclick = () => confirmBox(el, "Delete this task?", "", "Delete", () => {
    Store.set("creations_" + c.id, creations(c).filter((x) => x.id !== m.id));
    HK.back();
  });
};
