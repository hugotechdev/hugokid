async function renderParentSchool(body) {
  if (Net.role() !== "parent" || Net.accessScreen()) return;
  body.innerHTML = '<div class="empty">Inapakia...</div>';
  try {
    await SchoolSync.pullChildren();
    await SchoolSync.pushChildren();
    const kids = Store.children();
    const [anns] = await Promise.all([Net.get("/api/announcements").catch(() => [])]);
    const blocks = [];
    for (const c of kids) {
      if (!c.serverId) continue;
      const mode = kidMode(c);
      if (!c.className) {
        blocks.push('<div class="card"><div class="row">'.concat(kidAvatar(c, 48), '<div class="grow"><h3 style="margin:0">').concat(esc(c.name), '</h3><p>Not linked to a school yet.</p></div></div>\n          <div class="form-row" style="margin-top:10px"><input class="field code-in" placeholder="Msimbo kutoka shule" data-code="').concat(c.id, '" style="text-transform:uppercase"><button class="btn small" data-link="').concat(c.id, '">Unganisha</button></div></div>'));
        continue;
      }
      const r = await Net.get("/api/children/".concat(c.serverId, "/report"));
      const s = r.stats;
      const young = mode === "toddler" || mode === "beginner";
      const L = c.learned || {};
      blocks.push('<div class="card">\n        <div class="row">'.concat(kidAvatar(c, 52), '<div class="grow"><h3 style="margin:0">').concat(esc(c.name), "</h3><p>").concat(esc(r.child.class_name)).concat(r.child.teacher ? " · Mwl. " + esc(r.child.teacher) : "", '</p></div>\n          <button class="btn small ghost" data-msg="').concat(c.serverId, '" data-name="').concat(esc(c.name), '">').concat(icon("send", 16), " Mwalimu").concat(s.unread ? " (" + s.unread + ")" : "", "</button></div>\n        ").concat(young ? '<div class="mini-stats">\n            <div><b>'.concat((L.colors || []).length, "</b>Rangi</div><div><b>").concat((L.animals || []).length, "</b>Wanyama</div><div><b>").concat((L.letters || []).length, "</b>Herufi</div><div><b>").concat((L.words || []).length, "</b>Maneno</div><div><b>").concat(Math.round((Store.usage(c.id).learn || 0) / 60), "</b>Dk leo</div></div>") : "", '\n        <div class="mini-stats">\n          <div><b>').concat(s.sent, "</b>Zilizotumwa</div><div><b>").concat(s.marked, "</b>Zimesahihishwa</div><div><b>").concat(s.pending, "</b>Hazijafanywa</div><div><b>").concat(s.attendance == null ? "-" : s.attendance + "%", "</b>Mahudhurio</div></div>\n        ").concat(s.subjects.length ? '<div style="margin-top:10px">'.concat(s.subjects.map((x) => '<div class="row" style="justify-content:space-between;margin:6px 0;font-weight:600"><span>'.concat(esc(x.name), "</span><span>").concat(x.pct, '%</span></div><div class="lvl-bar" style="background:#E8EEF7"><i style="width:').concat(x.pct, "%;background:").concat(x.pct >= 75 ? "var(--teal)" : x.pct >= 50 ? "var(--sun)" : "var(--coral)", ';box-shadow:none"></i></div>')).join(""), "</div>") : "", "\n        ").concat(s.upcoming.length ? '<p style="margin-top:12px"><b>Deadline zinazokuja:</b><br>'.concat(s.upcoming.map((u) => "".concat(esc(u.title), " (").concat(esc(u.subject || ""), ") · ").concat(esc(u.due))).join("<br>"), "</p>") : "", "\n        ").concat(s.overdue ? '<p style="color:var(--coral);font-weight:600;margin-top:6px">'.concat(s.overdue, " homework overdue</p>") : "", '\n        <div class="ai-card card" style="margin:12px 0 0"><div class="row"><span>').concat(mascot("nuru", 36), '</span><b class="grow">Nuru\'s report</b><button class="btn small ghost" data-ai="').concat(c.id, '">').concat(icon("repeat", 14), ' Andaa</button></div>\n          <p id="air-').concat(c.id, '" style="margin-top:6px">').concat(r.ai ? esc(r.ai.text) : 'Tap "Prepare" to get a progress summary and a practice suggestion.', '</p></div>\n        <button class="btn small ghost" data-res="').concat(c.id, '" style="margin-top:10px">').concat(icon("file", 16), " Homework na alama</button>\n      </div>"));
    }
    body.innerHTML = '\n      <div class="card row"><div class="grow"><h3 style="margin:0">'.concat(esc(Net.user().name), "</h3><p>").concat(esc(Net.user().phone || Net.user().email || ""), '</p></div>\n        <button class="btn small ghost" id="bill">').concat(icon("coin", 16), ' Malipo</button><button class="icon-btn" id="out">').concat(icon("logout", 18), "</button></div>\n      ").concat(blocks.join("") || '<div class="empty">Ongeza mtoto kwanza.</div>', "\n      ").concat(anns.length ? '<div class="section-title">School announcements</div>'.concat(anns.slice(0, 5).map((a) => '<div class="card"><h3>'.concat(esc(a.title), "</h3><p>").concat(esc(a.body || ""), '</p><p class="muted" style="font-size:12px">').concat(esc(a.school || ""), " · ").concat(new Date(a.created).toLocaleDateString("sw-TZ"), "</p></div>")).join("")) : "", '\n      <button class="btn block ghost small" id="delacct" style="margin-top:10px">').concat(icon("trash", 16), " Futa akaunti ya mtandaoni</button>");
    $("#delacct", body).onclick = () => confirmBox(body.closest(".screen"), "Delete account?", "Account details and progress backups will be deleted from the server. Data on this phone will remain. Children in schools will stay on the school list without a parent.", "Delete permanently", async () => {
      try {
        await Net.del("/api/account");
        Store.children().forEach((c) => {
          delete c.serverId;
          delete c.school;
          delete c.className;
          Store.saveChild(c);
        });
        Net.clearSession();
        routeByRole();
        toast("Account deleted");
      } catch (e) {
        toast(e.message);
      }
    });
    $("#out", body).onclick = () => confirmBox(body.closest(".screen"), "Sign out of the account?", "You will need the internet to sign in again.", "Sign out", () => {
      Net.logout();
      routeByRole();
    });
    $("#bill", body).onclick = () => HK.go("billing");
    $$("[data-link]", body).forEach((b) => b.onclick = async () => {
      const c = Store.child(b.dataset.link), code = $('[data-code="'.concat(c.id, '"]'), body).value.trim();
      if (!code) return toast("Enter a code");
      try {
        const r = await Net.post("/api/children/link", { code, child_id: c.serverId });
        c.className = r.class_name;
        c.school = r.school;
        Store.saveChild(c);
        Sfx.good();
        toast(c.name + " ameunganishwa na " + r.school);
        renderParentSchool(body);
      } catch (e) {
        toast(e.message);
      }
    });
    $$("[data-msg]", body).forEach((b) => b.onclick = () => HK.go("thread", { childId: +b.dataset.msg, name: b.dataset.name }));
    $$("[data-res]", body).forEach((b) => b.onclick = () => HK.go("parentResults", { id: b.dataset.res }));
    $$("[data-ai]", body).forEach((b) => b.onclick = async () => {
      const c = Store.child(b.dataset.ai);
      const out = $("#air-" + c.id, body);
      out.textContent = "Nuru anaandaa ripoti...";
      const avg = (a) => a && a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
      const local = { mode: MODES[kidMode(c)].name, reading: avg((c.skillLog || {}).read), math: avg((c.skillLog || {}).math), learned: Object.fromEntries(Object.entries(c.learned || {}).map(([k, v]) => [k, v.length])) };
      try {
        const r = await Net.post("/api/children/".concat(c.serverId, "/report/ai"), {});
        out.textContent = r.text;
      } catch (e) {
        if (AI.ready()) {
          try {
            out.textContent = await AI.ask({ system: "Write to the parent in clear, simple English.", text: "Write a short report (3 sentences) about ".concat(c.name, ": where they do well, where they get stuck, and one suggestion. Data: ").concat(JSON.stringify(local)), maxTokens: 300 });
          } catch (x) {
            out.textContent = x.message;
          }
        } else out.textContent = e.message;
      }
    });
  } catch (e) {
    body.innerHTML = '<div class="empty">'.concat(esc(e.message), "</div>");
  }
}
HK.screens.parentResults = (el, p) => {
  const c = Store.child(p.id);
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), "</button><h1>").concat(esc(c.name), ': homework</h1></div><div class="scroll" id="b"><div class="empty">Inapakia...</div></div>');
  $("#bk", el).onclick = () => HK.back();
  Net.get("/api/children/".concat(c.serverId, "/homework")).then((list) => {
    const b = $("#b", el);
    b.innerHTML = list.length ? list.map((h) => {
      const s = h.submission;
      const tag = !s ? '<span class="chip-tag">Bado</span>' : s.status === "marked" ? '<span class="chip-tag teal">'.concat(s.score, "/").concat(s.max_score, "</span>") : s.status === "returned" ? '<span class="chip-tag sun">Irekebishwe</span>' : '<span class="chip-tag coral">Inasubiri mwalimu</span>';
      return '<button class="item" '.concat(s && s.status !== "submitted" ? 'data-s="'.concat(s.id, '"') : "", '><div class="grow"><div class="i-title">').concat(esc(h.title), '</div><div class="i-sub">').concat(esc(h.subject || ""), " · Mwl. ").concat(esc(h.teacher)).concat(h.due ? " · hadi " + esc(h.due) : "", "</div>").concat(s && s.feedback ? '<div class="i-sub" style="color:var(--navy)">"'.concat(esc(s.feedback), '"</div>') : "", "</div>").concat(tag, "</button>");
    }).join("") : '<div class="empty">Hakuna homework bado.</div>';
    $$("[data-s]", b).forEach((x) => x.onclick = () => HK.go("parentSub", { id: +x.dataset.s }));
  }).catch((e) => {
    $("#b", el).innerHTML = '<div class="empty">'.concat(esc(e.message), "</div>");
  });
};
HK.screens.parentSub = (el, p) => {
  el.innerHTML = '<div class="topbar"><button class="icon-btn" id="bk">'.concat(icon("back"), '</button><h1>Marked work</h1></div><div class="scroll" id="b"><div class="empty">Inapakia...</div></div>');
  $("#bk", el).onclick = () => HK.back();
  Net.get("/api/submissions/" + p.id).then((s) => {
    var _a;
    $("#b", el).innerHTML = '<div class="trophy-hero" style="margin:0 0 14px"><div style="font-weight:600">'.concat(esc(s.homework.title), '</div><div class="big">').concat((_a = s.score) != null ? _a : "-", "/").concat(s.max_score, '</div><div class="earned" style="margin:8px 0 0">').concat(starsHTML(s.stars || 0, 3, 30), "</div></div>\n      ").concat(s.feedback ? '<div class="card"><h3>Teacher\'s comments</h3><p>'.concat(esc(s.feedback), "</p></div>") : "", "\n      ").concat((s.marked || s.pages || []).map((x) => '<img class="review-page" src="'.concat(esc(x), '">')).join(""), "\n      ").concat((s.attachments || []).map((a) => /^audio/.test(a.mime) ? '<audio controls src="'.concat(Net.fileUrl(a.file), '" style="width:100%"></audio>') : /^video/.test(a.mime) ? '<video controls playsinline src="'.concat(Net.fileUrl(a.file), '" style="width:100%;border-radius:12px"></video>') : '<img class="review-page" src="'.concat(Net.fileUrl(a.file), '">')).join(""));
  }).catch((e) => {
    $("#b", el).innerHTML = '<div class="empty">'.concat(esc(e.message), "</div>");
  });
};
HK.screens.superHome = (el) => {
  const body = dash(el, "HUGO KID · Admin", "HUGO TECH", loading, false, '<button class="icon-btn" id="out">'.concat(icon("logout", 20), "</button>"));
  $("#out", el).onclick = () => {
    Net.logout();
    HK.go("welcome", {}, { reset: true });
  };
  HK.setBack(() => true);
  (async () => {
    try {
      const [s, b, aiCfg, ttsCfg] = await Promise.all([Net.get("/api/admin/stats"), Net.get("/api/billing"), Net.get("/api/admin/ai"), Net.get("/api/admin/tts")]);
      const paid = b.invoices.filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0);
      const st = { unpaid: ["coral", "Unpaid"], pending: ["sun", "Awaiting verification"], paid: ["teal", "Paid"] };
      const accessLabels = { active: "Active", pending: "Awaiting payment", blocked: "Suspended" };
      const accessAction = (status) => status === "active" ? "Suspend" : status === "pending" ? "Approve account" : "Activate";
      const store = s.storage || { persistent: true };
      const since = store.since ? new Date(store.since).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
      body.innerHTML = "".concat(store.persistent ? "" : '<div class="card" role="alert" style="border:2px solid var(--coral);background:#FFF1EF">\n          <h3 style="color:var(--coral)">'.concat(icon("alert", 20), " Accounts are not being kept</h3>\n          <p>This server has no Railway Volume, so every update erases all accounts. In Railway, add a Volume with mount path <b>/data</b> to the <b>hugokid</b> service.</p></div>"), '\n        <div class="stat-grid">\n          ').concat(statCard("School", s.schools, "build", "var(--blue)")).concat(statCard("Teachers", s.teachers, "user", "var(--teal)")).concat(statCard("Parents", s.parents, "users", "var(--coral)"), "\n          ").concat(statCard("Students", s.children, "star", "var(--sun-d)")).concat(statCard("Homework", s.homework, "file", "#7B61FF")).concat(statCard("Revenue (TSh)", paid.toLocaleString(), "coin", "var(--navy)"), '</div>\n        <div class="section-title">Schools</div><input class="field" id="school-search" aria-label="Search schools" placeholder="Search school name or phone"><div id="school-bulk"></div>\n        <div class="card table-card"><table><tr><th>School</th><th>Location</th><th>Students</th><th>Status</th><th></th></tr>\n          ').concat(s.list.map((x) => '<tr data-search="'.concat(esc(x.name + " " + (x.phone || "")), '"><td><input type="checkbox" data-customer-school="').concat(x.id, '" aria-label="Select ').concat(esc(x.name), '"> ').concat(esc(x.name), '<br><span class="muted">').concat(x.type === "tutor" ? "Tutor" : "School", " · ").concat(esc(x.phone || ""), "</span></td><td>").concat(esc(x.region || ""), " ").concat(esc(x.district || ""), "</td><td>").concat(x.students, '</td>\n            <td><span class="chip-tag ').concat(x.status === "active" ? "teal" : "coral", '">').concat(x.registration_pending ? "Registration incomplete" : accessLabels[x.status] || "Unknown", "</span></td>\n            <td>").concat(x.registration_pending ? "" : '<button class="btn small ghost" data-inv="'.concat(x.id, '" data-n="').concat(esc(x.name), '">Invoice</button> <button class="btn small ').concat(x.status === "active" ? "coral" : "", '" data-st="').concat(x.id, '" data-v="').concat(x.status === "active" ? "blocked" : "active", '">').concat(accessAction(x.status), "</button>"), "</td></tr>")).join(""), '</table></div>\n        <div class="section-title">Users</div>\n        <div class="card"><div class="form-row"><div class="seg" style="margin:0;flex:2" id="ur">').concat([["parent", "Parents"], ["teacher", "Teachers"], ["school_admin", "School admins"], ["children", "Children"]].map(([k, n], i) => '<button data-r="'.concat(k, '" class="').concat(i ? "" : "on", '">').concat(n, "</button>")).join(""), '</div>\n          <input class="field" id="uq" aria-label="Search users" placeholder="Search name, phone or email"></div><div id="ul" style="margin-top:10px"></div></div>\n        <div class="section-title">Invoices</div>\n        ').concat(b.invoices.map((i) => '<div class="item admin-invoice"><div class="grow"><div class="i-title">'.concat(esc(i.school || i.parent || ""), " · ").concat(esc(i.plan), " · ").concat(esc(i.period), '</div><div class="i-sub">TSh ').concat(Number(i.amount).toLocaleString(), "</div>").concat(invoicePaymentDetails(i), "</div>\n           ").concat(i.has_receipt ? '<button class="btn small ghost" data-receipt="'.concat(i.id, '">View receipt</button>') : "", "\n           ").concat(i.phone ? '<button class="btn small ghost" data-share="'.concat(i.id, '">WhatsApp</button>') : "", '<span class="chip-tag ').concat(st[i.status][0], '">').concat(st[i.status][1], "</span>").concat(i.status !== "paid" ? '<button class="btn small" data-paid="'.concat(i.id, '" >Confirm payment & activate</button>') : "", "</div>")).join("") || '<p class="muted">No invoices yet.</p>', '\n        <div class="stat-grid three" style="margin-top:14px">\n          <div class="card"><h3>Pricing</h3><label class="label">Per student per term (school)</label><input class="field" id="p1" type="number" value="').concat(b.plans.school_student_term, '">\n            <label class="label">Parent per month</label><input class="field" id="p2" type="number" value="').concat(b.plans.parent_month, '">\n            <label class="label">Payment instructions</label><textarea class="field" id="p3" placeholder="Example: M-Pesa payment number">').concat(esc(b.plans.pay_info || ""), '</textarea>\n            <button class="btn" id="saveplans" style="margin-top:10px">').concat(icon("check", 18), ' Save</button></div>\n          <div class="card"><h3>Server AI</h3><p style="font-size:13px">Used to mark work and support teachers and parent reports. ').concat(aiCfg.has_key ? "Enabled." : "Setup needed.", '</p>\n            <select class="field" id="ap">').concat(["gemini", "claude", "openai"].map((x) => "<option ".concat(aiCfg.provider === x ? "selected" : "", ">").concat(x, "</option>")).join(""), '</select>\n            <input class="field" id="ak" type="password" placeholder="API key" style="margin-top:8px"><input class="field" id="am" placeholder="Model (optional)" value="').concat(esc(aiCfg.model || ""), '" style="margin-top:8px">\n            <button class="btn" id="saveai" style="margin-top:10px">').concat(icon("check", 18), ' Save</button></div>\n          <div class="card"><h3>Nuru\'s voice</h3><p style="font-size:13px">Imani is the English (Tanzania) narration voice. When Azure is unavailable, the app uses the device’s English voice. ').concat(ttsCfg.has_key ? "Enabled." : "Setup needed.", '</p>\n            <input class="field" id="tr" placeholder="Region (e.g. westeurope)" value="').concat(esc(ttsCfg.region || ""), '">\n            <input class="field" id="tk" type="password" placeholder="Speech key" style="margin-top:8px">\n            <div class="btn-row" style="margin-top:10px"><button class="btn" id="savetts">').concat(icon("check", 18), ' Save</button><button class="btn ghost" id="testtts">').concat(icon("volume", 18), ' Test voice</button></div></div>\n          <div class="card"><h3>Email customers</h3>\n            <p style="font-size:13px">Customers also get emails by themselves for: welcome, new invoices, payment received and confirmed, unpaid invoice reminders (after 3 and 10 days) and account changes. Use this form for news, such as a new update.</p>\n            <p id="mail-ready" class="muted" style="font-size:13px"></p>\n            <label class="label" for="ann-audience">Send to</label>\n            <select class="field" id="ann-audience"><option value="all">All customers</option><option value="parents">Parents</option><option value="schools">Schools and tutors</option></select>\n            <label class="label" for="ann-subject">Subject</label>\n            <input class="field" id="ann-subject" maxlength="120" placeholder="For example: New games in HUGO KID">\n            <label class="label" for="ann-message">Message</label>\n            <textarea class="field" id="ann-message" maxlength="4000" rows="5" placeholder="Write the news for your customers"></textarea>\n            <button class="btn" id="ann-send" style="margin-top:10px">').concat(icon("send", 18), ' Send email and app notice</button>\n            <p id="ann-status" role="status" class="muted" style="margin-top:8px"></p>\n            <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Recent emails</summary><div id="mail-log" class="notr" style="font-size:13px;margin-top:8px"></div></details></div>\n          <div class="card"><h3>Data and backup</h3>\n            <p style="font-size:13px">').concat(store.persistent ? '<span style="display:inline-flex;vertical-align:-3px;margin-right:4px">'.concat(icon("check", 16), "</span>Accounts are saved on permanent storage and stay after updates.") : "Accounts are on temporary storage.").concat(since ? " Database in use since <b>".concat(esc(since), "</b>. If this date changes after an update, tell your developer.") : "", '</p>\n            <button class="btn ghost" id="backup-download" style="margin-top:6px">').concat(icon("download", 18), ' Download backup</button>\n            <p class="muted" style="font-size:12px;margin-top:6px">A copy of all accounts, schools, children and homework records. Keep it somewhere safe and private, for example your own Google Drive. Download one each week.</p>\n            <p id="backup-status" role="status" class="muted"></p></div>\n          <div class="card"><h3>Android download</h3>\n            <p>Publish a signed HUGO KID APK using the same signing key as the previous public version.</p>\n            <label class="label" for="android-apk">Android APK</label>\n            <input class="field" type="file" accept=".apk,application/vnd.android.package-archive" id="android-apk">\n            <div id="apk-hash" hidden style="margin-top:10px">\n              <p style="font-size:13px;margin:0 0 6px">Before publishing, add this value in Railway (service <b>hugokid</b> → Variables) as <b>HUGO_APK_SHA256</b>, then wait for the redeploy:</p>\n              <code id="apk-hash-value" class="notr" style="display:block;word-break:break-all;font-size:12px;background:#F2F5FA;border-radius:10px;padding:10px"></code>\n              <button class="btn small ghost" id="apk-hash-copy" style="margin-top:6px">').concat(icon("check", 16), ' Copy value</button>\n            </div>\n            <button class="btn" id="publish-apk" style="margin-top:10px">Publish APK</button>\n            <p id="apk-status" role="status" class="muted notr" style="margin-top:8px;word-break:break-all"></p></div>\n          <div class="card"><h3>Passkeys</h3>\n            <p style="font-size:13px">Sign in with the fingerprint, face or screen lock of your phone or computer instead of the authenticator code. Add one on each device you use.</p>\n            <div id="passkey-list" class="notr"></div>\n            <button class="btn ghost" id="passkey-add" style="margin-top:10px">').concat(icon("fingerprint", 18), ' Add a passkey on this device</button>\n            <p id="passkey-status" role="status" class="muted" style="margin-top:8px"></p></div>\n          <div class="card"><h3>Account</h3><button class="btn block ghost" id="pw">').concat(icon("key", 18), " Change password</button></div></div>");
      const bulk = (tools, scope, kind) => {
        tools.innerHTML = '<div class="chips"><button class="chip" data-action="active">Activate selected</button><button class="chip" data-action="blocked">Suspend selected</button><button class="chip" data-action="message">Message selected</button></div>';
        $$("[data-action]", tools).forEach((button) => button.onclick = () => {
          const ids = $$("[data-customer-" + kind + "]:checked", scope).map((input) => +input.getAttribute("data-customer-" + kind));
          if (!ids.length) return toast("Select customers first.");
          const action = button.dataset.action;
          modal(el, {
            title: button.textContent + " (" + ids.length + ")",
            html: action === "message" ? '<textarea id="notice" class="field" maxlength="2000" placeholder="Write a notification"></textarea>' : "",
            buttons: [{ label: action === "message" ? "Send message" : "Confirm", keepOpen: true, onClick: async (o) => {
              var _a;
              const submit = o.querySelector(".btn");
              submit.disabled = true;
              try {
                await Net.post("/api/admin/customers/action", { kind, ids, action, message: (_a = o.querySelector("#notice")) == null ? void 0 : _a.value });
                o.remove();
                HK.render();
              } catch (error) {
                toast(error.message);
              } finally {
                submit.disabled = false;
              }
            } }, { label: "Cancel", cls: "ghost" }]
          });
        });
      };
      bulk($("#school-bulk", body), body, "school");
      $("#school-search", body).oninput = (e) => $$("tr[data-search]", body).forEach((row) => {
        row.hidden = !row.dataset.search.toLowerCase().includes(e.target.value.trim().toLowerCase());
        if (row.hidden) row.querySelector("input").checked = false;
      });
      $$("[data-share]", body).forEach((button) => button.onclick = () => {
        const invoice = b.invoices.find((item) => item.id === +button.dataset.share);
        let phone = String(invoice.phone).replace(/\D/g, "").replace(/^00/, "");
        if (/^0\d{9}$/.test(phone)) phone = "255" + phone.slice(1);
        if (!/^[1-9]\d{7,14}$/.test(phone)) return toast("Check the customer phone number.");
        const text = ["HUGO KID invoice #" + invoice.id, invoice.school || invoice.parent, invoice.plan, invoice.period, "TSh " + Number(invoice.amount).toLocaleString(), st[invoice.status][1], b.plans.pay_info].filter(Boolean).join("\n");
        Net.openExternal("https://wa.me/" + phone + "?text=" + encodeURIComponent(text));
      });
      $$("[data-st]", body).forEach((x) => x.onclick = async () => {
        try {
          await Net.post("/api/admin/schools/".concat(x.dataset.st, "/status"), { status: x.dataset.v });
          HK.render();
        } catch (error) {
          toast(error.message);
        }
      });
      bindReceiptButtons(el, body);
      $$("[data-paid]", body).forEach((x) => x.onclick = () => confirmBox(
        el,
        "Confirm payment?",
        "Confirm only after verifying the amount and the receipt or transaction reference. This activates account access.",
        "Confirm and activate",
        async () => {
          try {
            await Net.post("/api/admin/invoices/".concat(x.dataset.paid, "/status"), { status: "paid" });
            HK.render();
          } catch (error) {
            toast(error.message);
          }
        },
        "teal"
      ));
      $$("[data-inv]", body).forEach((x) => x.onclick = () => {
        modal(el, { title: "Invoice: " + x.dataset.n, html: '<input class="field" id="ia" type="number" placeholder="Amount (TSh)"><input class="field" id="ip" placeholder="Period (e.g. Term 1)" style="margin-top:8px"><div style="height:14px"></div>', buttons: [
          { label: "Send invoice", onClick: async (o) => {
            try {
              await Net.post("/api/admin/invoices", { school_id: +x.dataset.inv, amount: +$("#ia", o).value, period: $("#ip", o).value, plan: "HUGO KID School" });
              toast("Invoice sent");
              HK.render();
            } catch (e) {
              toast(e.message);
            }
          } },
          { label: "Cancel", cls: "ghost" }
        ] });
      });
      $("#saveplans", body).onclick = async () => {
        await Net.put("/api/admin/plans", { school_student_term: +$("#p1", body).value, parent_month: +$("#p2", body).value, pay_info: $("#p3", body).value });
        toast("Saved");
      };
      $("#saveai", body).onclick = async () => {
        await Net.put("/api/admin/ai", { provider: $("#ap", body).value, key: $("#ak", body).value, model: $("#am", body).value });
        toast("AI saved");
        HK.render();
      };
      $("#savetts", body).onclick = async () => {
        await Net.put("/api/admin/tts", { region: $("#tr", body).value, key: $("#tk", body).value });
        await Voice.check();
        toast("Saved");
        HK.render();
      };
      $("#testtts", body).onclick = async () => {
        await Voice.check();
        if (!Voice.enabled) return toast("Enter the region and key first");
        speak("Hi! I’m Nuru. Tap one mango. Well done! Now add a second mango.");
      };
      const apkStatus = $("#apk-status", body);
      const apkButton = $("#publish-apk", body);
      const showApkStatus = ({ available }) => {
        apkStatus.textContent = available ? "The APK is available on the download page." : "No APK has been published yet.";
      };
      Net.get("/api/android-download").then((status) => {
        if (!apkButton.disabled) showApkStatus(status);
      }).catch(() => {
      });
      $("#android-apk", body).onchange = async () => {
        const file = $("#android-apk", body).files[0], box = $("#apk-hash", body);
        box.hidden = true;
        if (!file || !crypto.subtle) return;
        try {
          const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
          $("#apk-hash-value", body).textContent = [...new Uint8Array(digest)].map((b2) => b2.toString(16).padStart(2, "0")).join("");
          box.hidden = false;
        } catch (e) {
        }
      };
      $("#apk-hash-copy", body).onclick = async () => {
        const value = $("#apk-hash-value", body).textContent;
        try {
          await navigator.clipboard.writeText(value);
          toast("Copied");
        } catch (e) {
          const range = document.createRange();
          range.selectNodeContents($("#apk-hash-value", body));
          const sel = getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          toast("Selected. Press Ctrl+C to copy.");
        }
      };
      apkButton.onclick = async () => {
        const file = $("#android-apk", body).files[0];
        if (!file || !/\.apk$/i.test(file.name) || file.size > 40 * 1024 * 1024) {
          apkStatus.textContent = "Choose an APK file of up to 40 MB.";
          return;
        }
        apkButton.disabled = true;
        apkStatus.textContent = "Publishing…";
        try {
          const response = await fetch(Net.base() + "/api/admin/android-download", {
            method: "POST",
            headers: { Authorization: "Bearer " + Net.token(), "Content-Type": "application/vnd.android.package-archive" },
            body: file
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Upload failed.");
          showApkStatus(result);
          $("#android-apk", body).value = "";
          $("#apk-hash", body).hidden = true;
        } catch (error) {
          apkStatus.textContent = error.message;
        } finally {
          apkButton.disabled = false;
        }
      };
      $("#pw", body).onclick = () => HK.go("changePass");
      const mailLabels = { sent: "Sent", pending: "Waiting", failed: "Failed", expired: "Not sent" };
      const loadMail = async () => {
        try {
          const m = await Net.get("/api/admin/email");
          if (!body.isConnected) return;
          $("#mail-ready", body).innerHTML = m.ready ? "".concat(icon("check", 14), " Email is set up.") : '<b style="color:var(--coral)">Email is not set up yet.</b> Add RESEND_API_KEY, MAIL_FROM and PUBLIC_APP_URL in Railway. Until then customers only see notices inside the app.';
          $("#mail-log", body).innerHTML = m.recent.length ? m.recent.map((x) => '<div style="padding:6px 0;border-bottom:1px solid rgba(13,36,97,.08)"><b>'.concat(esc(x.subject), '</b><br><span class="muted">').concat(esc(x.recipient), " · ").concat(esc(mailLabels[x.status] || x.status), " · ").concat(esc(new Date(x.sent || x.created).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))).concat(x.status === "failed" && x.error ? " · " + esc(x.error.slice(0, 120)) : "", "</span></div>")).join("") : '<p class="muted">No emails yet.</p>';
        } catch (e) {
        }
      };
      loadMail();
      $("#ann-send", body).onclick = async () => {
        const button = $("#ann-send", body), status = $("#ann-status", body);
        const subject = $("#ann-subject", body).value.trim(), message = $("#ann-message", body).value.trim();
        if (!subject || !message) {
          status.textContent = "Write a subject and a message.";
          return;
        }
        const who = $("#ann-audience", body).selectedOptions[0].textContent.toLowerCase();
        if (!confirm("Send this to ".concat(who, "?"))) return;
        button.disabled = true;
        status.textContent = "Sending…";
        try {
          const r = await Net.post("/api/admin/announce", { audience: $("#ann-audience", body).value, subject, message });
          status.textContent = "Sent to ".concat(r.notified, " customer").concat(r.notified === 1 ? "" : "s", " in the app") + (r.email_ready ? ", ".concat(r.emailed, " by email.") : ". Email is not set up yet.");
          $("#ann-subject", body).value = "";
          $("#ann-message", body).value = "";
          setTimeout(loadMail, 4e3);
        } catch (e) {
          status.textContent = e.message;
        } finally {
          button.disabled = false;
        }
      };
      $("#backup-download", body).onclick = async () => {
        const button = $("#backup-download", body), status = $("#backup-status", body);
        button.disabled = true;
        status.textContent = "Preparing the backup…";
        try {
          const response = await fetch(Net.base() + "/api/admin/backup", { headers: { Authorization: "Bearer " + Net.token() } });
          if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "The backup could not be made.");
          const blob = await response.blob(), link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = (/filename="([^"]+)"/.exec(response.headers.get("content-disposition") || "") || [])[1] || "hugokid-backup.db";
          document.body.append(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(link.href), 3e4);
          status.textContent = "Backup downloaded.";
        } catch (e) {
          status.textContent = e.message;
        } finally {
          button.disabled = false;
        }
      };
      const passkeyStatus = $("#passkey-status", body), passkeyAdd = $("#passkey-add", body);
      const day = (t) => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "never";
      const loadPasskeys = async () => {
        try {
          const list = await Net.get("/api/admin/passkeys");
          if (!body.isConnected) return;
          $("#passkey-list", body).innerHTML = list.length ? list.map((k) => '<div class="passkey-row">'.concat(icon("fingerprint", 20), '<div class="grow"><b>').concat(esc(k.label), "</b><small>Added ").concat(esc(day(k.created)), " · last used ").concat(esc(day(k.last_used)), '</small></div><button class="btn small ghost" data-passkey-remove="').concat(k.id, '">Remove</button></div>')).join("") : '<p class="muted" style="font-size:13px">No passkeys yet.</p>';
          $$("[data-passkey-remove]", body).forEach((button) => button.onclick = async () => {
            if (!confirm("Remove this passkey? You can still sign in with your password and authenticator code.")) return;
            try {
              await Net.del("/api/admin/passkeys/" + button.dataset.passkeyRemove);
              loadPasskeys();
            } catch (e) {
              passkeyStatus.textContent = e.message;
            }
          });
        } catch (e) {
        }
      };
      if (!Passkey.supported()) {
        passkeyAdd.disabled = true;
        passkeyStatus.textContent = "Open the admin page in Chrome, Edge or Safari (not the Android app) to add a passkey.";
      }
      passkeyAdd.onclick = async () => {
        passkeyAdd.disabled = true;
        passkeyStatus.textContent = "Follow the prompt on your device…";
        try {
          const label = /Android/i.test(navigator.userAgent) ? "Android phone" : /iPhone|iPad/i.test(navigator.userAgent) ? "iPhone" : /Mac/i.test(navigator.userAgent) ? "Mac" : /Windows/i.test(navigator.userAgent) ? "Windows computer" : "This device";
          await Passkey.add(label);
          passkeyStatus.textContent = 'Passkey added. Next time, choose "Sign in with a passkey".';
          loadPasskeys();
        } catch (e) {
          passkeyStatus.textContent = Passkey.message(e);
        } finally {
          passkeyAdd.disabled = false;
        }
      };
      loadPasskeys();
      let ur = "parent", searchId = 0;
      const loadUsers = async () => {
        const requestId = ++searchId;
        const qq = encodeURIComponent($("#uq", body).value || "");
        const box = $("#ul", body);
        box.innerHTML = '<p class="muted">Loading…</p>';
        try {
          if (ur === "children") {
            const list2 = await Net.get("/api/admin/children?q=" + qq);
            if (requestId !== searchId) return;
            box.innerHTML = '<div class="table-card" style="padding:0"><table><tr><th>Child</th><th>School / class</th><th>Parent</th></tr>'.concat(list2.map((c) => "<tr><td>".concat(esc(c.name), "</td><td>").concat(esc(c.school || "-"), " ").concat(c.level ? "· " + esc(c.level + (c.stream ? " " + c.stream : "")) : "", "</td><td>").concat(esc(c.parent || "-"), " ").concat(esc(c.phone || ""), "</td></tr>")).join(""), "</table></div>");
            return;
          }
          const role = ur;
          const list = await Net.get("/api/admin/users?role=".concat(role, "&q=").concat(qq));
          if (requestId !== searchId) return;
          box.innerHTML = '<div class="table-card" style="padding:0"><div id="parent-bulk"></div><table><tr><th>Name</th><th>Contact</th><th>'.concat(ur === "parent" ? "Children" : "School", "</th><th>Access</th><th></th></tr>").concat(list.map((x) => {
            var _a;
            return "<tr><td>".concat(ur === "parent" ? '<input type="checkbox" data-customer-parent="'.concat(x.id, '" aria-label="Select ').concat(esc(x.name), '">') : "", " ").concat(esc(x.name), "</td><td>").concat(esc(x.phone || ""), " ").concat(esc(x.email || ""), "</td><td>").concat(esc(ur === "parent" ? (x.children || []).join(", ") : x.school || ""), "</td>\n            <td>").concat(x.registration_pending ? "Registration incomplete" : accessLabels[x.school_status || x.access_status] || "Unknown", "\n              ").concat(((_a = x.matches) == null ? void 0 : _a.length) ? "<details><summary>Possible duplicate</summary>\n                ".concat(x.matches.map((match) => "<p>Same ".concat(esc(match.field), ": ").concat(match.accounts.map((account) => esc(account.name) + " (#" + account.id + ", " + esc(account.role) + ")").join(", "), "</p>")).join(""), "\n              </details>") : "", "</td>\n            <td>").concat(ur === "parent" && !x.registration_pending ? '<button class="btn small '.concat(x.access_status === "active" ? "coral" : "", '" data-parent-access="').concat(x.id, '" data-status="').concat(x.access_status === "active" ? "blocked" : "active", '">').concat(accessAction(x.access_status), "</button> ") : "").concat(x.role === "teacher" || !x.email && (x.school_status || x.access_status) === "active" ? '<button class="btn small ghost" data-rst="'.concat(x.id, '">Recover password</button>') : "").concat(ur === "parent" && !x.registration_pending ? ' <button class="btn small ghost" data-pinv="'.concat(x.id, '" data-n="').concat(esc(x.name), '">Invoice</button>') : "", "</td></tr>");
          }).join(""), "</table></div>");
          if (ur === "parent") bulk($("#parent-bulk", box), box, "parent");
          $$("[data-parent-access]", box).forEach((btn) => btn.onclick = async () => {
            try {
              await Net.post("/api/admin/parents/".concat(btn.dataset.parentAccess, "/status"), { status: btn.dataset.status });
              await loadUsers();
            } catch (error) {
              toast(error.message);
            }
          });
          $$("[data-rst]", box).forEach((btn) => btn.onclick = () => confirmBox(
            el,
            "Recover password?",
            "Only continue if the user requested help signing in. This replaces their current password.",
            "Create temporary password",
            async () => {
              try {
                const result = await Net.post("/api/admin/users/".concat(btn.dataset.rst, "/reset"));
                modal(el, { iconName: "key", title: "Temporary password", html: "<p>".concat(esc(result.login), '</p><p style="font-size:22px;font-weight:700">').concat(esc(result.password), "</p>"), buttons: [{ label: "OK" }] });
              } catch (error) {
                toast(error.message);
              }
            }
          ));
          $$("[data-pinv]", box).forEach((btn) => btn.onclick = () => modal(el, { title: "Invoice: " + btn.dataset.n, html: '<input class="field" id="ia" type="number" placeholder="Amount (TSh)"><input class="field" id="ip" placeholder="Period (e.g. December)" style="margin-top:8px"><div style="height:14px"></div>', buttons: [
            { label: "Send invoice", onClick: async (o) => {
              try {
                await Net.post("/api/admin/invoices", { parent_id: +btn.dataset.pinv, amount: +$("#ia", o).value, period: $("#ip", o).value, plan: "HUGO KID Parent" });
                toast("Invoice sent");
                HK.render();
              } catch (e) {
                toast(e.message);
              }
            } },
            { label: "Cancel", cls: "ghost" }
          ] }));
        } catch (e) {
          if (requestId === searchId) box.innerHTML = '<p class="muted">'.concat(esc(e.message), "</p>");
        }
      };
      $$("#ur button", body).forEach((btn) => btn.onclick = () => {
        ur = btn.dataset.r;
        $$("#ur button", body).forEach((x) => x.classList.toggle("on", x === btn));
        loadUsers();
      });
      let tmr;
      $("#uq", body).oninput = () => {
        searchId++;
        clearTimeout(tmr);
        tmr = setTimeout(loadUsers, 300);
      };
      loadUsers();
    } catch (e) {
      body.innerHTML = errBox(e);
    }
  })();
};
function bindCustomerNotices(el) {
  const button = $("#customer-notices", el);
  if (!button) return;
  if (Net.online() && !Net.accessScreen()) Net.connect();
  const load = () => Net.get("/api/customer/notices");
  const refresh = () => load().then((rows) => {
    button.textContent = rows.some((r) => !r.seen) ? "Notifications •" : "Notifications";
  }).catch(() => {
  });
  refresh();
  const onNotice = () => {
    if (!button.isConnected) return;
    refresh();
    toast("New message from HUGO TECH");
  };
  button.addEventListener("customer-notice", onNotice);
  button.onclick = async () => {
    try {
      const rows = await load();
      modal(el, { title: "Notifications", html: rows.map((r) => '<div class="card"><small>'.concat(esc(new Date(r.created).toLocaleDateString()), "</small><p>").concat(esc(r.body), "</p></div>")).join("") || "<p>No messages yet.</p>", buttons: [{ label: "Close" }] });
      if (rows.length) await Net.post("/api/customer/notices/read", { through: rows[0].id });
      refresh();
    } catch (error) {
      toast(error.message);
    }
  };
}
