const isAdmin = () => Net.role() === "school_admin";
const dash = (el, title, sub, body, back = true, actions = "") => {
  el.classList.add("dash-screen");
  el.innerHTML = '<div class="topbar dash-top">'.concat(back ? '<button class="icon-btn" id="bk">'.concat(icon("back"), "</button>") : '<img src="img/mark.png" style="width:40px;height:40px;object-fit:contain">', '\n    <div class="grow"><h1>').concat(esc(title), "</h1>").concat(sub ? '<div class="sub">'.concat(esc(sub), "</div>") : "", "</div>").concat(actions, '</div>\n    <div class="scroll dash-body">').concat(body, "</div>");
  const bk = $("#bk", el);
  if (bk) bk.onclick = () => HK.back();
  return $(".dash-body", el);
};
const loading = '<div class="empty">Inapakia...</div>';
const errBox = (e) => '<div class="empty">'.concat(esc(e.message), '<br><button class="btn small ghost" data-retry style="margin-top:12px">Try again</button></div>');
const pct = (v) => v == null ? "-" : v + "%";
const fmtDate = (t) => t ? new Date(t).toLocaleDateString("sw-TZ", { day: "numeric", month: "short" }) : "";
const statCard = (n, v, ic, col) => '<div class="stat-card" style="--sc:'.concat(col, '"><span class="sc-ic">').concat(icon(ic, 22), "</span><b>").concat(v != null ? v : "-", "</b><span>").concat(esc(n), "</span></div>");
HK.screens.schoolHome = (el) => {
  const u = Net.user();
  if (!u) return HK.boot();
  const admin = isAdmin();
  const body = dash(
    el,
    u.school ? u.school.name : "School",
    (admin ? u.school && u.school.type === "tutor" ? "Private tutor" : "Head teacher" : "Teacher") + " · " + u.name,
    loading,
    false,
    "".concat(admin ? '<button class="chip" id="customer-notices">Notifications</button>' : "", '<button class="icon-btn" id="out" title="Toka">').concat(icon("logout", 20), "</button>")
  );
  bindCustomerNotices(el);
  $("#out", el).onclick = () => confirmBox(el, "Sign out of the account?", "", "Exit", () => {
    Net.logout();
    HK.go("welcome", {}, { reset: true });
  });
  HK.setBack(() => true);
  Net.connect();
  const off = Net.on((m) => {
    if (m.t === "refresh") HK.render();
  });
  (async () => {
    try {
      const [classes, anns] = await Promise.all([Net.get("/api/classes"), Net.get("/api/announcements")]);
      const an = admin ? await Net.get("/api/school/analytics") : null;
      const menu = admin ? [
        ["aClasses", "Madarasa", "build", "var(--blue)"],
        ["aTeachers", "Walimu", "users", "var(--teal)"],
        ["aParents", "Wazazi", "user", "var(--coral)"],
        ["announce", "Matangazo", "bell", "var(--sun-d)"],
        ["inbox", "Ujumbe", "send", "#7B61FF"],
        ["aSubjects", "Masomo", "book", "var(--navy)"],
        ["billing", "Malipo", "coin", "#FF8A3D"],
        ["aSettings", "Mipangilio", "sliders", "var(--muted)"]
      ] : [["inbox", "Ujumbe", "send", "#7B61FF"], ["announce", "Matangazo", "bell", "var(--sun-d)"], ["aSettings", "Akaunti", "sliders", "var(--muted)"]];
      body.innerHTML = "\n        ".concat(admin ? '<div class="stat-grid">\n          '.concat(statCard("Wanafunzi", an.students, "users", "var(--blue)")).concat(statCard("Walimu", an.teachers, "user", "var(--teal)"), "\n          ").concat(statCard("Wazazi", an.parents, "heart", "var(--coral)")).concat(statCard("Ufaulu", pct(an.performance), "trophy", "var(--sun-d)"), "\n          ").concat(statCard("Homework zilizofanywa", pct(an.completion), "check", "#7B61FF")).concat(statCard("Mahudhurio", pct(an.attendance), "clock", "var(--navy)"), "\n        </div>") : "", '\n        <div class="menu-grid">').concat(menu.map(([go, n, ic, col]) => '<button class="menu-tile" data-go="'.concat(go, '"><span style="background:').concat(col, '">').concat(icon(ic, 24), "</span>").concat(n, "</button>")).join(""), '</div>\n        <div class="section-title">').concat(admin ? "Madarasa ya shule" : "Madarasa yangu", "</div>\n        ").concat(classes.length ? '<div class="class-grid">'.concat(classes.map((c) => '<button class="item" data-class="'.concat(c.id, '">\n          <div class="i-ic" style="background:var(--blue)">').concat(icon("build", 24), '</div>\n          <div class="grow"><div class="i-title">').concat(esc(c.name), '</div><div class="i-sub">Wanafunzi ').concat(c.students).concat(c.teacher ? " · Mwl. " + esc(c.teacher) : "", "</div></div>").concat(icon("chevR", 20), "</button>")).join(""), "</div>") : '<div class="empty">'.concat(admin ? 'No classes yet. Open "Classes" to start.' : "You haven't been assigned a class yet. Ask the head teacher.", "</div>"), "\n        ").concat(admin && an.classes.length ? '<div class="section-title">Performance by class</div><div class="card table-card"><table><tr><th>Class</th><th>Wanafunzi</th><th>Ufaulu</th><th>Homework</th><th>Mahudhurio</th></tr>\n          '.concat(an.classes.map((c) => "<tr><td>".concat(esc(c.name), "</td><td>").concat(c.students, "</td><td>").concat(pct(c.performance), "</td><td>").concat(pct(c.completion), "</td><td>").concat(pct(c.attendance), "</td></tr>")).join(""), "</table></div>") : "", "\n        ").concat(anns.length ? '<div class="section-title">Matangazo</div>'.concat(anns.slice(0, 3).map((a) => '<div class="card"><h3>'.concat(esc(a.title), "</h3><p>").concat(esc(a.body || ""), '</p><p class="muted" style="font-size:12px">').concat(fmtDate(a.created), "</p></div>")).join("")) : "");
      $$("[data-go]", body).forEach((b) => b.onclick = () => HK.go(b.dataset.go));
      $$("[data-class]", body).forEach((b) => b.onclick = () => HK.go("tClass", { id: +b.dataset.class }));
    } catch (e) {
      body.innerHTML = errBox(e);
    }
  })();
  return off;
};
HK.screens.aClasses = (el) => {
  const body = dash(el, "Madarasa", "", loading);
  (async () => {
    try {
      const [classes, teachers, me] = await Promise.all([Net.get("/api/classes"), Net.get("/api/teachers"), Net.get("/api/me")]);
      const levels = (Net.user().school || {}).levels || me.levels;
      body.innerHTML = '<div class="card">\n          <h3>Add class</h3>\n          <div class="form-row"><select class="field" id="lv">'.concat(levels.map((l) => "<option>".concat(esc(l), "</option>")).join(""), '</select>\n          <input class="field" id="st" placeholder="Mkondo (mf. A)" style="max-width:140px">\n          <select class="field" id="tc"><option value="">Class teacher</option>').concat(teachers.map((t) => '<option value="'.concat(t.id, '">').concat(esc(t.name), "</option>")).join(""), '<option value="').concat(Net.user().id, '">Mimi (').concat(esc(Net.user().name), ')</option></select></div>\n          <button class="btn" id="add" style="margin-top:12px">').concat(icon("plus", 20), " Ongeza</button></div>\n        ").concat(classes.map((c) => '<div class="item" style="cursor:default"><div class="i-ic" style="background:var(--blue)">'.concat(icon("build", 22), '</div>\n          <div class="grow"><div class="i-title">').concat(esc(c.name), '</div><div class="i-sub">Wanafunzi ').concat(c.students, '</div></div>\n          <select class="field" data-tc="').concat(c.id, '" style="max-width:190px;padding:10px">').concat(['<option value="">Hakuna mwalimu</option>', ...teachers.map((t) => '<option value="'.concat(t.id, '" ').concat(c.teacher_id === t.id ? "selected" : "", ">").concat(esc(t.name), "</option>")), '<option value="'.concat(Net.user().id, '" ').concat(c.teacher_id === Net.user().id ? "selected" : "", ">Mimi</option>")].join(""), '</select>\n          <button class="icon-btn" data-open="').concat(c.id, '">').concat(icon("chevR", 20), "</button></div>")).join(""));
      $("#add", body).onclick = async () => {
        try {
          await Net.post("/api/classes", { level: $("#lv", body).value, stream: $("#st", body).value, teacher_id: $("#tc", body).value || null });
          toast("Class added");
          HK.render();
        } catch (e) {
          toast(e.message);
        }
      };
      $$("[data-tc]", body).forEach((s) => s.onchange = async () => {
        const c = classes.find((x) => x.id === +s.dataset.tc);
        try {
          await Net.put("/api/classes/" + c.id, { level: c.level, stream: c.stream, teacher_id: s.value || null });
          toast("Saved");
        } catch (e) {
          toast(e.message);
        }
      });
      $$("[data-open]", body).forEach((b) => b.onclick = () => HK.go("tClass", { id: +b.dataset.open }));
    } catch (e) {
      body.innerHTML = errBox(e);
    }
  })();
};
HK.screens.aTeachers = (el) => {
  const body = dash(el, "Walimu", "", loading);
  const showCreds = (r) => modal(null, { iconName: "key", title: "Sign-in details", html: '<div class="card" style="text-align:left"><p>Simu/barua pepe: <b>'.concat(esc(r.login), '</b></p><p>Nenosiri la muda: <b style="font-size:20px;letter-spacing:1px">').concat(esc(r.password), '</b></p></div><p style="font-size:13px">Give the teacher these details. They will change the password on first sign-in.</p>'), buttons: [{ label: "Sawa" }] });
  (async () => {
    try {
      const list = await Net.get("/api/teachers");
      body.innerHTML = '<div class="card"><h3>Add teacher</h3>\n          <div class="form-row"><input class="field" id="n" placeholder="Jina kamili"><input class="field" id="p" placeholder="Namba ya simu" inputmode="tel"><input class="field" id="e" placeholder="Barua pepe (si lazima)"></div>\n          <button class="btn" id="add" style="margin-top:12px">'.concat(icon("plus", 20), " Ongeza</button></div>\n        ").concat(list.length ? list.map((t) => '<div class="item" style="cursor:default"><div class="i-ic" style="background:var(--teal)">'.concat(icon("user", 22), '</div>\n          <div class="grow"><div class="i-title">').concat(esc(t.name), '</div><div class="i-sub">').concat(esc(t.phone || t.email || "")).concat(t.classes.length ? " · " + esc(t.classes.join(", ")) : "").concat(t.must_change ? " · bado hajaingia" : "", '</div></div>\n          <button class="btn small ghost" data-reset="').concat(t.id, '">').concat(icon("key", 16), ' Nenosiri</button><button class="icon-btn" data-del="').concat(t.id, '">').concat(icon("trash", 18), "</button></div>")).join("") : '<div class="empty">Bado hakuna walimu.</div>');
      $("#add", body).onclick = async () => {
        try {
          const r = await Net.post("/api/teachers", { name: $("#n", body).value, phone: $("#p", body).value, email: $("#e", body).value });
          HK.render();
          showCreds(r);
        } catch (e) {
          toast(e.message);
        }
      };
      $$("[data-reset]", body).forEach((b) => b.onclick = async () => {
        try {
          showCreds(await Net.post("/api/teachers/".concat(b.dataset.reset, "/reset")));
        } catch (e) {
          toast(e.message);
        }
      });
      $$("[data-del]", body).forEach((b) => b.onclick = () => confirmBox(el, "Remove teacher?", "They will not be able to sign in again.", "Remove", async () => {
        await Net.del("/api/teachers/" + b.dataset.del);
        HK.render();
      }));
    } catch (e) {
      body.innerHTML = errBox(e);
    }
  })();
};
HK.screens.aParents = (el) => {
  const body = dash(el, "Wazazi", "Parents linked to the school's students", loading);
  Net.get("/api/parents").then((list) => {
    body.innerHTML = list.length ? '<input class="field" id="f" placeholder="Tafuta jina au simu" style="margin-bottom:12px"><div class="card table-card"><table id="t"><tr><th>Parent</th><th>Simu</th><th>Watoto</th></tr>\n      '.concat(list.map((p) => "<tr><td>".concat(esc(p.name), "</td><td>").concat(esc(p.phone || p.email || ""), "</td><td>").concat(p.children.map((c) => esc(c.name) + " (" + esc(c.class_name) + ")").join("<br>"), "</td></tr>")).join(""), "</table></div>") : '<div class="empty">Bado hakuna mzazi aliyeunganisha. Wazazi wanaunganisha kwa msimbo wa mwanafunzi.</div>';
    const f = $("#f", body);
    if (f) f.oninput = () => $$("#t tr", body).forEach((r, i) => {
      if (i) r.style.display = r.textContent.toLowerCase().includes(f.value.toLowerCase()) ? "" : "none";
    });
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
};
HK.screens.aSubjects = (el) => {
  const body = dash(el, "Masomo", "", loading);
  Net.get("/api/subjects").then((list) => {
    body.innerHTML = '<div class="card"><div class="form-row"><input class="field" id="n" placeholder="Jina la somo"><button class="btn" id="add">'.concat(icon("plus", 20), ' Ongeza</button></div></div>\n      <div class="chips">').concat(list.map((s) => '<span class="chip">'.concat(esc(s.name)).concat(s.id > 0 ? ' <button data-del="'.concat(s.id, '" style="border:0;background:none;padding:0;color:var(--muted)">').concat(icon("x", 14), "</button>") : "", "</span>")).join(""), "</div>");
    $("#add", body).onclick = async () => {
      try {
        await Net.post("/api/subjects", { name: $("#n", body).value });
        HK.render();
      } catch (e) {
        toast(e.message);
      }
    };
    $$("[data-del]", body).forEach((b) => b.onclick = async () => {
      await Net.del("/api/subjects/" + b.dataset.del);
      HK.render();
    });
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
};
HK.screens.aSettings = (el) => {
  const u = Net.user();
  const body = dash(el, "Mipangilio", "", loading);
  (async () => {
    let s = null;
    if (isAdmin()) {
      try {
        s = await Net.get("/api/school");
      } catch (e) {
      }
    }
    body.innerHTML = "".concat(s ? '<div class="card"><h3>School details</h3>\n        <label class="label">Jina</label><input class="field" id="n" value="'.concat(esc(s.school.name), '">\n        <div class="form-row"><div class="grow"><label class="label">Mkoa</label><input class="field" id="r" value="').concat(esc(s.school.region || ""), '"></div><div class="grow"><label class="label">Wilaya</label><input class="field" id="d" value="').concat(esc(s.school.district || ""), '"></div></div>\n        <label class="label">Madarasa</label><div class="chips" id="lv">').concat(s.levels.map((l) => '<button class="chip '.concat(s.school.levels.includes(l) ? "on" : "", '" data-l="').concat(esc(l), '" style="padding:8px 12px;font-size:13px">').concat(esc(l.replace("Awali - ", "")), "</button>")).join(""), '</div>\n        <button class="btn" id="save" style="margin-top:14px">').concat(icon("check", 20), " Hifadhi</button></div>") : "", '\n      <div class="card"><h3>').concat(esc(u.name), "</h3><p>").concat(esc(u.phone || ""), " ").concat(esc(u.email || ""), '</p>\n        <div class="btn-row" style="margin-top:12px"><button class="btn ghost" id="pw">').concat(icon("key", 18), ' Badilisha nenosiri</button><button class="btn ghost" id="terms">').concat(icon("file", 18), ' Masharti</button></div></div>\n      <button class="btn block coral" id="out">').concat(icon("logout", 20), " Toka</button>");
    if (s) {
      $$("#lv .chip", body).forEach((b) => b.onclick = () => b.classList.toggle("on"));
      $("#save", body).onclick = async () => {
        const levels = $$("#lv .chip.on", body).map((b) => b.dataset.l);
        try {
          await Net.put("/api/school", { name: $("#n", body).value, region: $("#r", body).value, district: $("#d", body).value, levels });
          const a = Net.acct();
          a.user.school.levels = levels;
          a.user.school.name = $("#n", body).value;
          Net.setAcct(a);
          toast("Saved");
        } catch (e) {
          toast(e.message);
        }
      };
    }
    $("#pw", body).onclick = () => HK.go("changePass");
    $("#terms", body).onclick = () => HK.go("terms", { mode: "view" });
    $("#out", body).onclick = () => {
      Net.logout();
      HK.go("welcome", {}, { reset: true });
    };
  })();
};
HK.screens.tClass = (el, p) => {
  let tab = p.tab || "hw";
  const body = dash(el, "Darasa", "", loading);
  const draw = async () => {
    HK.stack[HK.stack.length - 1].params.tab = tab;
    try {
      const classes = await Net.get("/api/classes");
      const c = classes.find((x) => x.id === p.id);
      if (!c) throw new Error("Darasa halipo");
      $(".dash-top h1", el).textContent = c.name;
      $(".dash-top .sub", el) ? $(".dash-top .sub", el).textContent = "Wanafunzi " + c.students : null;
      const tabs = '<div class="seg" style="margin:0 0 14px">'.concat([["hw", "Homework"], ["st", "Wanafunzi"], ["at", "Mahudhurio"], ["rp", "Ripoti"]].map(([k, n]) => '<button data-t="'.concat(k, '" class="').concat(tab === k ? "on" : "", '">').concat(n, "</button>")).join(""), "</div>");
      let html = "";
      if (tab === "hw") {
        const list = await Net.get("/api/homework?class_id=" + c.id);
        html = '<button class="btn block blue" id="new">'.concat(icon("plus", 20), ' Tengeneza homework</button><div style="height:14px"></div>') + (list.length ? list.map((h) => '<button class="item" data-hw="'.concat(h.id, '">\n          <div class="i-ic" style="background:').concat({ quiz: "var(--coral)", open: "#7B61FF", paper: "var(--sun)" }[h.kind], '">').concat(icon(h.kind === "quiz" ? "check" : h.kind === "open" ? "edit" : "file", 22), '</div>\n          <div class="grow"><div class="i-title">').concat(esc(h.title), '</div><div class="i-sub">').concat(esc(h.subject || ""), " · ").concat(fmtDate(h.created)).concat(h.due ? " · hadi " + esc(h.due) : "", '</div></div>\n          <span class="chip-tag ').concat(h.to_review ? "coral" : "teal", '">').concat(h.submitted, "/").concat(h.students).concat(h.to_review ? " · " + h.to_review + " to mark" : "", "</span></button>")).join("") : '<div class="empty">No homework yet.</div>');
      }
      if (tab === "st") {
        const list = await Net.get("/api/classes/".concat(c.id, "/students"));
        html = '<div class="card"><h3>Ongeza wanafunzi</h3><p style="font-size:13px">Write one name per line.</p>\n          <textarea class="field" id="names" placeholder="Amani Juma&#10;Neema Ali"></textarea>\n          <div class="btn-row" style="margin-top:12px"><button class="btn" id="add">'.concat(icon("plus", 20), ' Ongeza</button><button class="btn ghost" id="print">').concat(icon("file", 20), ' Chapisha misimbo</button></div></div>\n          <div class="card table-card"><table><tr><th>Mwanafunzi</th><th>Parent code</th><th>Parent</th>').concat(isAdmin() ? "<th></th>" : "", "</tr>\n          ").concat(list.map((s) => "<tr><td>".concat(esc(s.name), '</td><td><b class="code">').concat(esc(s.link_code || "-"), "</b></td><td>").concat(s.parent ? esc(s.parent.name) + '<br><span class="muted">' + esc(s.parent.phone || "") + '</span><br><button class="btn small ghost" data-msg="' + s.id + '" data-n="' + esc(s.name) + '" style="margin-top:6px;padding:6px 10px">Ujumbe</button>' : '<span class="muted">Bado</span>', "</td>\n            ").concat(isAdmin() ? '<td><button class="icon-btn" data-del="'.concat(s.id, '" style="width:36px;height:36px">').concat(icon("trash", 16), "</button></td>") : "", "</tr>")).join(""), "</table></div>");
        body.dataset.students = JSON.stringify(list);
      }
      if (tab === "at") {
        const day = p.day || Store.today();
        const r = await Net.get("/api/classes/".concat(c.id, "/attendance?day=").concat(day));
        html = '<div class="form-row" style="margin-bottom:12px"><input class="field" type="date" id="day" value="'.concat(day, '"><button class="btn small ghost" id="all">').concat(icon("check", 16), " Wote wapo</button></div>\n          ").concat(r.students.map((s) => '<div class="item" style="cursor:default"><div class="grow"><div class="i-title">'.concat(esc(s.name), '</div></div>\n            <div class="chips"><button class="chip ').concat(s.present === true ? "on" : "", '" data-p="').concat(s.id, '" data-v="1">Yupo</button><button class="chip ').concat(s.present === false ? "on no" : "", '" data-p="').concat(s.id, '" data-v="0">Hayupo</button></div></div>')).join(""), '\n          <button class="btn block" id="saveat">').concat(icon("check", 20), " Hifadhi mahudhurio</button>");
        body.dataset.att = JSON.stringify(Object.fromEntries(r.students.filter((s) => s.present !== null).map((s) => [s.id, s.present])));
      }
      if (tab === "rp") {
        const r = await Net.get("/api/classes/".concat(c.id, "/results"));
        const li = (arr, empty, f) => arr.length ? arr.map(f).join("") : '<p class="muted">'.concat(empty, "</p>");
        html = '<div class="stat-grid three">\n            <div class="card"><h3>'.concat(icon("trophy", 18), " Wanafunzi bora</h3>").concat(li(r.top, "Bado hakuna alama", (s) => "<p>".concat(esc(s.name), " · <b>").concat(s.avg, "%</b></p>")), '</div>\n            <div class="card"><h3>').concat(icon("repeat", 18), " Wanaoshuka</h3>").concat(li(r.declining, "Hakuna", (s) => "<p>".concat(esc(s.name), ' · <b style="color:var(--coral)">').concat(s.trend, "%</b></p>")), '</div>\n            <div class="card"><h3>').concat(icon("heart", 18), " Wanaohitaji msaada</h3>").concat(li(r.need_help, "Hakuna", (s) => "<p>".concat(esc(s.name), " · ").concat(pct(s.avg), " · homework ").concat(pct(s.completion), "</p>")), '</div></div>\n          <div class="card table-card"><table><tr><th>Mwanafunzi</th><th>Wastani</th><th>Mwenendo</th><th>Homework</th><th>Mahudhurio</th></tr>\n          ').concat(r.students.map((s) => "<tr><td>".concat(esc(s.name), "</td><td>").concat(pct(s.avg), "</td><td>").concat(s.trend ? (s.trend > 0 ? "+" : "") + s.trend + "%" : "-", "</td><td>").concat(pct(s.completion), "</td><td>").concat(pct(s.attendance), "</td></tr>")).join(""), "</table></div>");
      }
      body.innerHTML = tabs + html;
      $$(".seg button", body).forEach((b) => b.onclick = () => {
        tab = b.dataset.t;
        body.innerHTML = tabs + loading;
        draw();
      });
      const nb = $("#new", body);
      if (nb) nb.onclick = () => HK.go("tHwNew", { classId: c.id, className: c.name });
      $$("[data-hw]", body).forEach((b) => b.onclick = () => HK.go("tHw", { id: +b.dataset.hw }));
      const add = $("#add", body);
      if (add) add.onclick = async () => {
        const names = $("#names", body).value.split("\n").map((x) => x.trim()).filter(Boolean);
        if (!names.length) return toast("Enter names");
        try {
          await Net.post("/api/classes/".concat(c.id, "/students"), { names });
          toast("Added");
          draw();
        } catch (e) {
          toast(e.message);
        }
      };
      const pr = $("#print", body);
      if (pr) pr.onclick = () => printCodes(c, JSON.parse(body.dataset.students || "[]"));
      $$("[data-del]", body).forEach((b) => b.onclick = () => confirmBox(el, "Remove student?", "", "Remove", async () => {
        await Net.del("/api/students/" + b.dataset.del);
        draw();
      }));
      $$("[data-msg]", body).forEach((b) => b.onclick = () => HK.go("thread", { childId: +b.dataset.msg, name: b.dataset.n }));
      if (tab === "at") {
        const att = JSON.parse(body.dataset.att || "{}");
        $("#day", body).onchange = (e) => {
          p.day = e.target.value;
          draw();
        };
        $$("[data-p]", body).forEach((b) => b.onclick = () => {
          att[b.dataset.p] = b.dataset.v === "1";
          $$('[data-p="'.concat(b.dataset.p, '"]'), body).forEach((x) => x.classList.toggle("on", x === b));
          b.classList.toggle("no", b.dataset.v === "0");
        });
        $("#all", body).onclick = () => $$('[data-v="1"]', body).forEach((b) => b.click());
        $("#saveat", body).onclick = async () => {
          try {
            await Net.post("/api/classes/".concat(c.id, "/attendance"), { day: $("#day", body).value, present: att });
            toast("Attendance saved");
          } catch (e) {
            toast(e.message);
          }
        };
      }
    } catch (e) {
      body.innerHTML = errBox(e);
    }
  };
  draw();
  const off = Net.on((m) => {
    if (m.t === "refresh" && tab === "hw") draw();
  });
  return off;
};
function printCodes(c, list) {
  const w = window.open("", "_blank");
  const html = "<html><head><title>Misimbo ".concat(esc(c.name), "</title><style>body{font-family:Arial;padding:20px}.k{display:inline-block;width:46%;border:2px dashed #999;border-radius:12px;padding:14px;margin:6px;vertical-align:top}b{font-size:22px;letter-spacing:2px}</style></head><body>\n    <h2>").concat(esc((Net.user().school || {}).name || ""), " · ").concat(esc(c.name), "</h2>\n    ").concat(list.map((s) => '<div class="k">Parent of <strong>'.concat(esc(s.name), '</strong><br>Download HUGO KID, open Settings, choose "Link to school" and enter the code:<br><b>').concat(esc(s.link_code || ""), "</b></div>")).join(""), "\n    <script>window.print()<\/script></body></html>");
  if (w) {
    w.document.write(html);
    w.document.close();
  } else toast("Allow pop-up windows to print");
}
HK.screens.tHwNew = (el, p) => {
  const st = { kind: "paper", attachments: [], pages: [], questions: [] };
  const body = dash(el, "Homework mpya", p.className, loading);
  (async () => {
    const subjects = await Net.get("/api/subjects").catch(() => []);
    const qRow = (x, i) => '<div class="qrow"><b>'.concat(i + 1, '.</b><span class="grow">').concat(esc(x.q), ' <span class="chip-tag">').concat({ mcq: "Chaguo", short: "Jibu fupi", math: "Hesabu", spelling: "Tahajia", match: "Unganisha", text: "Maelezo" }[x.type], '</span>\n      <br><span class="muted" style="font-size:12px">').concat(x.type === "mcq" ? "Jibu: " + esc((x.options || [])[x.answer] || "") : x.type === "match" ? (x.pairs || []).map((pr) => esc(pr[0]) + " = " + esc(pr[1])).join(", ") : x.answer ? "Jibu: " + esc(x.answer) : "Mwalimu atasahihisha", '</span></span>\n      <button class="icon-btn" data-rmq="').concat(i, '" style="width:34px;height:34px">').concat(icon("x", 16), "</button></div>");
    const draw = () => {
      body.innerHTML = '\n        <label class="label">Homework type</label>\n        <div class="seg" style="margin:0">'.concat([["paper", "Karatasi (kuandika/kuchora)"], ["quiz", "Quiz (marked by AI)"], ["open", "Open task (essay, project)"]].map(([k, n]) => '<button data-k="'.concat(k, '" class="').concat(st.kind === k ? "on" : "", '">').concat(n, "</button>")).join(""), '</div>\n        <div class="form-row"><div class="grow"><label class="label">Kichwa</label><input class="field" id="title" value="').concat(esc(st.title || ""), '" placeholder="Mfano: Sentensi 5 kuhusu familia"></div>\n          <div><label class="label">Lesson</label><select class="field" id="subj"><option value="">Choose a subject</option>').concat(subjects.map((s) => "<option ".concat(st.subject === s.name ? "selected" : "", ">").concat(esc(s.name), "</option>")).join(""), '</select></div></div>\n        <label class="label">Instructions for the student</label><textarea class="field" id="ins" placeholder="Mfano: Andika sentensi 5 za English kuhusu familia yako.">').concat(esc(st.instructions || ""), '</textarea>\n        <div class="form-row"><div class="grow"><label class="label">Mwisho (deadline)</label><input class="field" type="date" id="due" value="').concat(esc(st.due || ""), '"></div>\n          <div class="grow"><label class="label">Top scores</label><input class="field" type="number" id="max" value="').concat(st.max || 10, '" min="1" max="100"></div></div>\n\n        <label class="label">File (PDF, image, audio)</label>\n        <div class="chips">').concat(st.attachments.map((a, i) => '<span class="chip">'.concat(esc(a.label), ' <button data-rma="').concat(i, '" style="border:0;background:none;padding:0">').concat(icon("x", 14), "</button></span>")).join(""), '\n          <button class="chip" id="addfile">').concat(icon("plus", 16), " Ongeza faili</button></div>\n\n        ").concat(st.kind === "paper" ? '<label class="label">Pages to write on (worksheet images)</label>\n          <div class="pages-grid">'.concat(st.pages.map((pg, i) => '<div class="page-thumb"><img src="'.concat(esc(pg.bg), '"><span class="num">').concat(i + 1, '</span><button class="rm" data-rmp="').concat(i, '">').concat(icon("x", 16), "</button></div>")).join(""), '</div>\n          <button class="btn small ghost" id="addpage" style="margin-top:10px">').concat(icon("camera", 18), ' Ongeza ukurasa</button>\n          <p class="muted" style="font-size:12px;margin-top:6px">Without a picture, the student gets a lined paper with your instructions on top.</p>') : "", "\n\n        ").concat(st.kind === "quiz" ? '<label class="label">Maswali ('.concat(st.questions.length, ')</label>\n          <div class="card">').concat(st.questions.map(qRow).join("") || '<p class="muted">Ongeza maswali au tumia AI.</p>', '</div>\n          <div class="card"><h3>Ongeza swali</h3>\n            <div class="form-row"><select class="field" id="qt" style="max-width:170px"><option value="mcq">Chaguo</option><option value="short">Short answer</option><option value="math">Hesabu</option><option value="spelling">Tahajia</option><option value="match">Unganisha</option><option value="text">Notes (teacher)</option></select>\n              <input class="field" id="qq" placeholder="Swali"></div>\n            <input class="field" id="qa" style="margin-top:8px" placeholder="">\n            <button class="btn small" id="addq" style="margin-top:10px">').concat(icon("plus", 16), " Ongeza swali</button></div>") : "", '\n\n        <div class="card ai-card"><div class="row"><span>').concat(mascot("nuru", 44), '</span><div class="grow"><h3 style="margin:0">Teacher\'s AI assistant</h3><p style="font-size:13px">Example: "addition math quiz" or "English worksheet about family"</p></div></div>\n          <div class="form-row" style="margin-top:10px"><input class="field" id="topic" placeholder="Mada"><input class="field" id="cnt" type="number" value="5" style="max-width:90px">\n            <select class="field" id="lang" style="max-width:140px"><option>English</option></select></div>\n          <div class="btn-row" style="margin-top:10px"><button class="btn small blue" id="genq">').concat(icon("check", 16), ' Tengeneza quiz</button><button class="btn small ghost" id="genw">').concat(icon("file", 16), ' Tengeneza worksheet</button></div></div>\n\n        <button class="btn block" id="save">').concat(icon("send", 20), " Tuma kwa ").concat(esc(p.className || "darasa"), "</button>");
      const keep = () => {
        st.title = $("#title", body).value;
        st.subject = $("#subj", body).value;
        st.instructions = $("#ins", body).value;
        st.due = $("#due", body).value;
        st.max = +$("#max", body).value || 10;
      };
      $$("[data-k]", body).forEach((b) => b.onclick = () => {
        keep();
        st.kind = b.dataset.k;
        draw();
      });
      const qt = $("#qt", body), qa = $("#qa", body);
      const hint = () => {
        if (!qt) return;
        qa.placeholder = { mcq: "Chaguo zitenganishwe kwa | na la kwanza liwe sahihi: 7|6|8", short: "Jibu sahihi (majibu mbadala kwa |): kijani|green", math: "Jibu la namba: 12", spelling: "Neno sahihi: elephant", match: "Jozi kwa | na = : Paka=Cat|Mbwa=Dog", text: "No answer (teacher/AI will mark)" }[qt.value];
      };
      if (qt) {
        qt.onchange = hint;
        hint();
      }
      const aq = $("#addq", body);
      if (aq) aq.onclick = () => {
        keep();
        const t = qt.value, q = $("#qq", body).value.trim(), a = qa.value.trim();
        if (!q && t !== "match") return toast("Enter a question");
        const item = { type: t, q, points: 1 };
        if (t === "mcq") {
          const o = a.split("|").map((x) => x.trim()).filter(Boolean);
          if (o.length < 2) return toast("Add at least 2 choices");
          const right = o[0];
          item.options = shuffle(o);
          item.answer = item.options.indexOf(right);
        } else if (t === "match") {
          item.pairs = a.split("|").map((x) => x.split("=").map((y) => y.trim())).filter((x) => x.length === 2 && x[0] && x[1]);
          if (item.pairs.length < 2) return toast("Add at least 2 pairs");
          item.q = q || "Unganisha";
        } else if (t !== "text") {
          if (!a) return toast("Enter the correct answer");
          item.answer = a;
        }
        st.questions.push(item);
        draw();
      };
      $$("[data-rmq]", body).forEach((b) => b.onclick = () => {
        keep();
        st.questions.splice(+b.dataset.rmq, 1);
        draw();
      });
      $$("[data-rma]", body).forEach((b) => b.onclick = () => {
        keep();
        st.attachments.splice(+b.dataset.rma, 1);
        draw();
      });
      $$("[data-rmp]", body).forEach((b) => b.onclick = () => {
        keep();
        st.pages.splice(+b.dataset.rmp, 1);
        draw();
      });
      $("#addfile", body).onclick = () => pickFile("application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*,audio/*", async (f) => {
        keep();
        const w = modal(el, { iconName: "file", title: "Inapakia...", buttons: [] });
        try {
          const r = await Net.upload(f, f.name || "Faili");
          st.attachments.push({ file: r.file, mime: r.mime, label: f.name || "Faili" });
          w.remove();
          draw();
        } catch (e) {
          w.remove();
          toast(e.message);
        }
      });
      const ap = $("#addpage", body);
      if (ap) ap.onclick = () => pickFile("image/*", async (f) => {
        keep();
        const r = await fileToImageData(f);
        st.pages.push({ bg: r.data, w: r.w, h: r.h });
        draw();
      }, true);
      const gen = async (task) => {
        keep();
        const topic = $("#topic", body).value.trim();
        if (!topic) return toast("Enter a topic");
        const w = modal(el, { iconName: "nuru", title: "AI inatengeneza...", text: "Subiri kidogo", buttons: [] });
        try {
          const r = await Net.post("/api/ai/generate", { task, topic, count: +$("#cnt", body).value || 5, subject: st.subject, level: p.className, lang: $("#lang", body).value });
          w.remove();
          if (task === "quiz") {
            st.kind = "quiz";
            st.questions = st.questions.concat((Array.isArray(r) ? r : []).filter((x) => x && x.q));
            if (!st.title) st.title = "Quiz: " + topic;
          } else {
            st.instructions = r.text;
            if (!st.title) st.title = "Worksheet: " + topic;
          }
          toast("Created. Check before sending");
          draw();
        } catch (e) {
          w.remove();
          toast(e.message);
        }
      };
      $("#genq", body).onclick = () => gen("quiz");
      $("#genw", body).onclick = () => gen("worksheet");
      $("#save", body).onclick = async () => {
        keep();
        if (!st.subject) return toast("Choose a subject");
        try {
          await Net.post("/api/homework", { class_id: p.classId, title: st.title, subject: st.subject, kind: st.kind, instructions: st.instructions, due: st.due || null, max_score: st.max, attachments: st.attachments, pages: st.pages, questions: st.questions });
          Sfx.good();
          toast("Homework sent to students");
          HK.back();
        } catch (e) {
          toast(e.message);
        }
      };
    };
    draw();
  })();
};
function pickFile(accept, fn, multiple) {
  const i = document.createElement("input");
  i.type = "file";
  i.accept = accept;
  if (multiple) i.multiple = true;
  i.onchange = async () => {
    for (const file of Array.from(i.files || [])) {
      try {
        await fn(file);
      } catch (error) {
        toast(error.message || "Could not open this file.");
      }
    }
  };
  i.click();
}
HK.screens.tHw = (el, p) => {
  const body = dash(el, "Homework", "", loading);
  const draw = () => Net.get("/api/homework/" + p.id).then((h) => {
    $(".dash-top h1", el).textContent = h.title;
    const label = (s) => !s ? '<span class="chip-tag">Hajatuma</span>' : s.status === "submitted" ? '<span class="chip-tag coral">Sahihisha'.concat(s.ai_score != null ? " · AI " + s.ai_score : "", "</span>") : s.status === "returned" ? '<span class="chip-tag sun">Imerudishwa</span>' : '<span class="chip-tag teal">'.concat(s.score, "/").concat(s.max_score, "</span>");
    body.innerHTML = '<div class="card"><p><b>'.concat(esc(h.class_name), "</b> · ").concat(esc(h.subject || ""), " · ").concat({ paper: "Karatasi", quiz: "Quiz", open: "Kazi ya wazi" }[h.kind]).concat(h.due ? " · hadi " + esc(h.due) : "", "</p>").concat(h.instructions ? '<p style="margin-top:6px">'.concat(esc(h.instructions), "</p>") : "").concat(attachmentsHTML(h.attachments), "</div>\n      ").concat(h.students.map((s) => '<button class="item" '.concat(s.submission ? 'data-s="'.concat(s.submission.id, '"') : "disabled", '><div class="i-ic" style="background:').concat(s.submission ? "var(--teal)" : "var(--line)", '">').concat(icon("user", 22), '</div>\n        <div class="grow"><div class="i-title">').concat(esc(s.name), '</div><div class="i-sub">').concat(s.submission ? "Ametuma " + fmtDate(s.submission.submitted) : "", "</div></div>").concat(label(s.submission), "</button>")).join(""), '\n      <button class="btn block ghost" id="del">').concat(icon("trash", 18), " Futa homework</button>");
    bindAttachments(body, h.attachments);
    $$("[data-s]", body).forEach((b) => b.onclick = () => HK.go("tReview", { id: +b.dataset.s }));
    $("#del", body).onclick = () => confirmBox(el, "Delete homework?", "All student answers will be deleted.", "Delete", async () => {
      await Net.del("/api/homework/" + h.id);
      HK.back();
    });
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
  draw();
  return Net.on((m) => {
    if (m.t === "refresh") draw();
  });
};
HK.screens.tReview = (el, p) => {
  const body = dash(el, "Sahihisha", "", loading);
  let marks = [];
  Net.get("/api/submissions/" + p.id).then((s) => {
    var _a, _b, _c;
    $(".dash-top h1", el).textContent = s.child;
    $(".dash-top .sub", el) && ($(".dash-top .sub", el).textContent = s.homework.title);
    const h = s.homework;
    const answersHTML = h.kind === "quiz" ? '<div class="card"><h3>Answers (marked by AI)</h3>'.concat((h.questions || []).map((qn, i) => {
      const a = (s.answers || [])[i];
      const ok = s.detail ? s.detail[i] : null;
      const shown = qn.type === "mcq" ? (qn.options || [])[a] : qn.type === "match" ? (qn.pairs || []).map((pr, k) => pr[0] + " = " + ((qn.pairs[(a || [])[k]] || [])[1] || "?")).join(", ") : a;
      return '<div class="qrow"><span class="grow"><b>'.concat(i + 1, ". ").concat(esc(qn.q), "</b><br>").concat(esc(shown != null ? shown : "-"), "</span>").concat(ok === true ? '<span class="chip-tag teal">'.concat(icon("check", 14), "</span>") : ok === false ? '<span class="chip-tag coral">'.concat(icon("x", 14), "</span>") : '<span class="chip-tag sun">Kagua</span>', "</div>");
    }).join(""), "</div>") : "";
    body.innerHTML = "\n      ".concat(answersHTML, "\n      ").concat((s.pages || []).length ? '<div class="mark-tools"><span class="muted" style="font-weight:600">Sahihisha:</span>\n        <button class="tool on" data-m="pen" title="Kalamu nyekundu"><span class="dot" style="width:16px;height:16px;background:#E53935"></span></button>\n        <button class="tool" data-m="tick" title="Vema">'.concat(icon("check", 22), '</button><button class="tool" data-m="cross" title="Kosa">').concat(icon("x", 22), '</button>\n        <button class="tool" id="mundo">').concat(icon("undo", 22), '</button></div>\n        <div id="pages">').concat(s.pages.map((pg, i) => '<div class="mark-wrap" data-i="'.concat(i, '"><img src="').concat(esc(pg), '" class="review-page" style="margin:0"><canvas></canvas></div>')).join(""), "</div>") : "", "\n      ").concat((s.attachments || []).length ? '<div class="card"><h3>Extra answers</h3>'.concat((s.attachments || []).map((a) => /^audio/.test(a.mime) ? "<p>".concat(esc(a.label), '</p><audio controls src="').concat(Net.fileUrl(a.file), '" style="width:100%"></audio>') : /^video/.test(a.mime) ? "<p>".concat(esc(a.label), '</p><video controls playsinline src="').concat(Net.fileUrl(a.file), '" style="width:100%;border-radius:12px"></video>') : '<img class="review-page" src="'.concat(Net.fileUrl(a.file), '">')).join(""), "</div>") : "", '\n      <div class="card ai-card"><div class="row"><span>').concat(mascot("nuru", 40), '</span><div class="grow"><h3 style="margin:0">Pendekezo la AI</h3>\n        <p id="aitext">').concat(s.ai_score != null ? "Alama inayopendekezwa: <b>".concat(s.ai_score, "/").concat(s.max_score, "</b><br>").concat(esc(s.ai_comment || "")) : s.auto_score != null ? "Alama ya moja kwa moja: <b>".concat(s.auto_score, "/").concat(s.max_score, "</b>") : "No suggestion yet.", '</p></div></div>\n        <button class="btn small ghost" id="ask">').concat(icon("help", 16), ' Omba AI ipendekeze</button></div>\n      <div class="card"><h3>Final score (teacher)</h3>\n        <div class="form-row"><input class="field" type="number" id="score" min="0" max="').concat(s.max_score, '" step="0.5" value="').concat((_c = (_b = (_a = s.score) != null ? _a : s.ai_score) != null ? _b : s.auto_score) != null ? _c : "", '" style="max-width:120px"><span style="font-weight:700;font-size:18px">/ ').concat(s.max_score, '</span></div>\n        <label class="label">Comments for the student and parent</label><textarea class="field" id="fb" placeholder="Mfano: Kazi nzuri! Rekebisha herufi kubwa mwanzoni mwa sentensi.">').concat(esc(s.feedback || ""), '</textarea>\n        <div class="btn-row" style="margin-top:12px"><button class="btn sun" id="ret">').concat(icon("repeat", 18), ' Arekebishe</button><button class="btn" id="ok" style="flex:2">').concat(icon("check", 18), " Thibitisha alama</button></div></div>");
    let tool = "pen";
    $$(".mark-wrap", body).forEach((w) => {
      const img = $("img", w), cv = $("canvas", w), item = { cv, strokes: [], img };
      marks.push(item);
      const setup = () => {
        cv.width = img.naturalWidth;
        cv.height = img.naturalHeight;
        redraw(item);
      };
      if (img.complete) setup();
      else img.onload = setup;
      let cur = null;
      const pos = (e) => {
        const r = cv.getBoundingClientRect();
        return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height];
      };
      cv.onpointerdown = (e) => {
        cv.setPointerCapture(e.pointerId);
        const pt = pos(e);
        if (tool === "pen") {
          cur = { t: "pen", pts: [pt] };
          item.strokes.push(cur);
        } else {
          item.strokes.push({ t: tool, pts: [pt] });
          redraw(item);
        }
      };
      cv.onpointermove = (e) => {
        if (cur) {
          cur.pts.push(pos(e));
          redraw(item);
        }
      };
      cv.onpointerup = () => {
        cur = null;
      };
    });
    function redraw(it) {
      const x = it.cv.getContext("2d");
      const k = it.cv.width / 1e3;
      x.clearRect(0, 0, it.cv.width, it.cv.height);
      x.strokeStyle = "#E53935";
      x.lineCap = "round";
      x.lineJoin = "round";
      it.strokes.forEach((s2) => {
        const [a, b] = s2.pts[0];
        if (s2.t === "pen") {
          x.lineWidth = 5 * k;
          x.beginPath();
          x.moveTo(a, b);
          s2.pts.forEach(([px, py]) => x.lineTo(px, py));
          x.stroke();
        }
        if (s2.t === "tick") {
          x.lineWidth = 9 * k;
          x.beginPath();
          x.moveTo(a - 30 * k, b);
          x.lineTo(a - 8 * k, b + 24 * k);
          x.lineTo(a + 36 * k, b - 30 * k);
          x.stroke();
        }
        if (s2.t === "cross") {
          x.lineWidth = 9 * k;
          x.beginPath();
          x.moveTo(a - 26 * k, b - 26 * k);
          x.lineTo(a + 26 * k, b + 26 * k);
          x.moveTo(a + 26 * k, b - 26 * k);
          x.lineTo(a - 26 * k, b + 26 * k);
          x.stroke();
        }
      });
    }
    $$("[data-m]", body).forEach((b) => b.onclick = () => {
      tool = b.dataset.m;
      $$("[data-m]", body).forEach((x) => x.classList.toggle("on", x === b));
    });
    const mu = $("#mundo", body);
    if (mu) mu.onclick = () => {
      const it = [...marks].reverse().find((m) => m.strokes.length);
      if (it) {
        it.strokes.pop();
        redraw(it);
      }
    };
    $("#ask", body).onclick = async () => {
      $("#aitext", body).textContent = "AI inakagua...";
      try {
        const r = await Net.post("/api/submissions/".concat(s.id, "/ai"));
        $("#aitext", body).innerHTML = "Alama inayopendekezwa: <b>".concat(r.ai_score, "/").concat(s.max_score, "</b><br>").concat(esc(r.ai_comment || ""));
        if ($("#score", body).value === "") $("#score", body).value = r.ai_score;
      } catch (e) {
        $("#aitext", body).textContent = e.message;
      }
    };
    const merged = () => marks.map((m) => {
      if (!m.strokes.length) return m.img.src;
      const c = document.createElement("canvas");
      c.width = m.cv.width;
      c.height = m.cv.height;
      const x = c.getContext("2d");
      x.drawImage(m.img, 0, 0);
      x.drawImage(m.cv, 0, 0);
      return c.toDataURL("image/jpeg", 0.82);
    });
    const send = async (status) => {
      const score = $("#score", body).value;
      if (status === "marked" && score === "") return toast("Set the final score");
      try {
        await Net.post("/api/submissions/".concat(s.id, "/review"), { status, score: score === "" ? null : +score, feedback: $("#fb", body).value, marked: marks.length ? merged() : void 0 });
        Sfx.good();
        toast(status === "marked" ? "Score sent to parent and student" : "Returned to the student");
        HK.back();
      } catch (e) {
        toast(e.message);
      }
    };
    $("#ok", body).onclick = () => send("marked");
    $("#ret", body).onclick = () => send("returned");
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
};
HK.screens.announce = (el) => {
  const admin = isAdmin();
  const body = dash(el, "Matangazo", "", loading);
  Net.get("/api/announcements").then((list) => {
    body.innerHTML = "".concat(admin ? '<div class="card"><h3>Tangazo jipya</h3>\n        <input class="field" id="t" placeholder="Kichwa">\n        <textarea class="field" id="b" placeholder="Ujumbe" style="margin-top:8px"></textarea>\n        <label class="label">It goes to</label><div class="chips" id="aud">'.concat([["all", "Wote"], ["parents", "Wazazi"], ["teachers", "Walimu"], ["students", "Wanafunzi"]].map(([k, n], i) => '<button class="chip '.concat(i ? "" : "on", '" data-a="').concat(k, '">').concat(n, "</button>")).join(""), '</div>\n        <button class="btn" id="send" style="margin-top:12px">').concat(icon("send", 18), " Tuma</button></div>") : "", "\n      ").concat(list.length ? list.map((a) => '<div class="card"><div class="row"><h3 class="grow">'.concat(esc(a.title), '</h3><span class="chip-tag">').concat({ all: "Wote", parents: "Wazazi", teachers: "Walimu", students: "Wanafunzi" }[a.audience], "</span>").concat(admin ? '<button class="icon-btn" data-del="'.concat(a.id, '" style="width:34px;height:34px">').concat(icon("trash", 16), "</button>") : "", "</div><p>").concat(esc(a.body || ""), '</p><p class="muted" style="font-size:12px">').concat(fmtDate(a.created)).concat(a.school ? " · " + esc(a.school) : "", "</p></div>")).join("") : '<div class="empty">Hakuna matangazo.</div>');
    let aud = "all";
    $$("#aud .chip", body).forEach((b) => b.onclick = () => {
      aud = b.dataset.a;
      $$("#aud .chip", body).forEach((x) => x.classList.toggle("on", x === b));
    });
    const sb = $("#send", body);
    if (sb) sb.onclick = async () => {
      try {
        await Net.post("/api/announcements", { title: $("#t", body).value, body: $("#b", body).value, audience: aud });
        toast("Announcement sent");
        HK.render();
      } catch (e) {
        toast(e.message);
      }
    };
    $$("[data-del]", body).forEach((b) => b.onclick = async () => {
      await Net.del("/api/announcements/" + b.dataset.del);
      HK.render();
    });
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
};
HK.screens.inbox = (el) => {
  const body = dash(el, "Ujumbe", "", loading);
  Net.get("/api/inbox").then((list) => {
    body.innerHTML = list.length ? list.map((t) => '<button class="item" data-c="'.concat(t.child_id, '"><div class="i-ic" style="background:#7B61FF">').concat(icon("send", 22), '</div>\n      <div class="grow"><div class="i-title">About ').concat(esc(t.child), '</div><div class="i-sub">').concat(fmtDate(t.last), "</div></div>").concat(t.unread ? '<span class="chip-tag coral">'.concat(t.unread, " new</span>") : "", "</button>")).join("") : '<div class="empty">Hakuna ujumbe bado. Kuanza mazungumzo na mzazi: fungua darasa, kichupo cha Wanafunzi, kisha "Ujumbe".</div>';
    $$("[data-c]", body).forEach((b) => b.onclick = () => HK.go("thread", { childId: +b.dataset.c }));
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
};
HK.screens.thread = (el, p) => {
  const me = Net.user();
  const body = dash(el, "Mazungumzo", p.name || "", loading);
  const draw = () => Net.get("/api/children/".concat(p.childId, "/messages")).then((list) => {
    body.innerHTML = '<div id="msgs">'.concat(list.map((m) => '<div class="bubble '.concat(m.from_id === me.id ? "me" : "", '"><span class="who">').concat(esc(m.from_name), "</span>").concat(esc(m.body), '<span class="when">').concat(new Date(m.created).toLocaleString("sw-TZ", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), "</span></div>")).join("") || '<div class="empty">Anza mazungumzo.</div>', '</div>\n      <div class="form-row" style="position:sticky;bottom:0;background:var(--bg);padding:10px 0"><input class="field" id="m" placeholder="Andika ujumbe"><button class="btn" id="s">').concat(icon("send", 20), "</button></div>");
    body.scrollTop = body.scrollHeight;
    $("#s", body).onclick = async () => {
      const v = $("#m", body).value.trim();
      if (!v) return;
      try {
        await Net.post("/api/children/".concat(p.childId, "/messages"), { body: v });
        draw();
      } catch (e) {
        toast(e.message);
      }
    };
  }).catch((e) => {
    body.innerHTML = errBox(e);
  });
  draw();
  return Net.on((m) => {
    if (m.t === "message" && m.child_id === p.childId) draw();
  });
};
function invoicePaymentDetails(invoice) {
  const entries = [
    ["Payment type", invoice.method],
    ["Bank or network", invoice.provider],
    ["Account holder", invoice.account_name],
    ["Transaction reference", invoice.reference]
  ];
  return entries.filter(([, value]) => value).map(([label, value]) => '<div class="i-sub">'.concat(label, " · ").concat(esc(value), "</div>")).join("");
}
function bindReceiptButtons(root, scope = root) {
  $$("[data-receipt]", scope).forEach((button) => button.onclick = async () => {
    button.disabled = true;
    try {
      const { image } = await Net.get("/api/billing/".concat(button.dataset.receipt, "/receipt"));
      if (!root.isConnected) return;
      const dialog = modal(root, {
        title: "Payment receipt",
        html: '<img alt="Payment receipt" style="display:block;width:100%;height:auto;margin-bottom:12px">',
        buttons: [{ label: "Close", cls: "ghost" }]
      });
      $("img", dialog).src = image;
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
    }
  });
}
function showPaymentForm(el, invoiceId) {
  modal(el, {
    title: "Submit payment",
    text: "Attach a receipt image or enter the transaction reference. You can provide both.",
    html: '<div style="margin-bottom:16px;text-align:left">\n      <label for="pay-type" class="label">Payment type</label>\n      <select id="pay-type" class="field"><option value="">Choose payment type</option><option>Mobile money</option><option>Bank transfer</option><option>Other</option></select>\n      <label for="pay-provider" class="label">Bank, mobile network or provider</label>\n      <input id="pay-provider" class="field" maxlength="100" placeholder="e.g. CRDB or M-Pesa">\n      <label for="pay-account" class="label">Account holder name</label>\n      <input id="pay-account" class="field" maxlength="120" placeholder="Name on the account used to pay">\n      <label for="pay-reference" class="label">Transaction reference</label>\n      <input id="pay-reference" class="field" maxlength="60" placeholder="Transaction number">\n      <label for="pay-receipt" class="label">Receipt image</label>\n      <input id="pay-receipt" class="field" type="file" accept="image/*">\n      <p id="pay-error" role="alert" style="margin:8px 0 0;color:var(--coral-d)"></p>\n    </div>',
    buttons: [{
      label: "Submit payment",
      keepOpen: true,
      onClick: async (dialog) => {
        const button = $(".btn-row .btn", dialog);
        const error = $("#pay-error", dialog);
        const payment_type = $("#pay-type", dialog).value;
        const provider = $("#pay-provider", dialog).value.trim();
        const account_name = $("#pay-account", dialog).value.trim();
        const reference = $("#pay-reference", dialog).value.trim();
        const image = $("#pay-receipt", dialog).files[0];
        if (button.disabled) return;
        error.textContent = "";
        if (!payment_type || !provider || !account_name) {
          error.textContent = "Enter the payment type, provider and account holder name.";
          return;
        }
        if (!reference && !image) {
          error.textContent = "Attach a receipt image or enter the transaction reference.";
          return;
        }
        button.disabled = true;
        try {
          const receipt = image ? (await fileToImageData(image, 2e3)).data : void 0;
          if (!dialog.isConnected) return;
          await Net.post("/api/billing/".concat(invoiceId, "/pay"), { payment_type, provider, account_name, reference, receipt });
          if (!dialog.isConnected) return;
          dialog.remove();
          toast("Payment submitted for verification.");
          HK.render();
        } catch (failure) {
          error.textContent = failure.message;
        } finally {
          button.disabled = false;
        }
      }
    }, { label: "Cancel", cls: "ghost" }]
  });
}
HK.screens.billing = (el) => {
  const body = dash(el, "Billing", "", loading);
  Net.get("/api/billing").then((b) => {
    const st = { unpaid: ["coral", "Unpaid"], pending: ["sun", "Awaiting verification"], paid: ["teal", "Paid"] };
    body.innerHTML = "".concat(b.plans.pay_info ? '<div class="card"><h3>How to pay</h3><p>'.concat(esc(b.plans.pay_info), "</p></div>") : "", "\n      ").concat(b.invoices.length ? b.invoices.map((i) => '<div class="card">\n        <div class="row"><div class="grow"><h3 style="margin:0">'.concat(esc(i.plan), " · ").concat(esc(i.period), "</h3><p>TSh ").concat(Number(i.amount).toLocaleString(), '</p></div><span class="chip-tag ').concat(st[i.status][0], '">').concat(st[i.status][1], "</span></div>\n        ").concat(i.status === "unpaid" ? '<button class="btn small" style="margin-top:10px" data-pay="'.concat(i.id, '">Submit payment</button>') : invoicePaymentDetails(i), "\n        ").concat(i.has_receipt && i.status !== "unpaid" ? '<button class="btn small ghost" style="margin-top:10px" data-receipt="'.concat(i.id, '">View receipt</button>') : "", "\n      </div>")).join("") : '<div class="empty">No invoices yet.</div>');
    $$("[data-pay]", body).forEach((button) => button.onclick = () => showPaymentForm(el, button.dataset.pay));
    bindReceiptButtons(el, body);
  }).catch((error) => {
    body.innerHTML = errBox(error);
  });
};
