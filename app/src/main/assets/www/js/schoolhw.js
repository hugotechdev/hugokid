

const PROFILE_KEYS = ['religion','faithOn','grade','lang','needs','avatar','modeOverride'];
function progressOf(c) {
  return {profile:Object.fromEntries(PROFILE_KEYS.filter(key=>c[key]!==undefined).map(key=>[key,c[key]]))};
}

const SchoolSync = {

  async pushChildren() {
    if (Net.role() !== 'parent' || Net.accessScreen()) return;
    const token = Net.token();
    for (const c of Store.children()) {
      if (Net.token() !== token || Net.accessScreen()) return;
      const r = await Net.post('/api/children', { name: c.name, birth: c.birth, color: c.color, local_id: c.id });
      if (Net.token() !== token || Net.accessScreen()) return;
      const cc = Store.child(c.id); if (!cc) continue;
      cc.serverId = r.id; cc.school = r.school; cc.className = r.class_name; Store.saveChild(cc);
      await Net.put(`/api/children/${r.id}/progress`, { progress: progressOf(cc) }).catch(() => {});
      await Curriculum.sync(cc).catch(() => {});
    }
    if (Net.token() === token && !Net.accessScreen()) Store.set('lastPush', Date.now());
  },

  async pullChildren() {
    if (Net.role() !== 'parent' || Net.accessScreen()) return 0;
    const token = Net.token();
    const list = await Net.get('/api/children');
    if (Net.token() !== token || Net.accessScreen()) return 0;
    let added = 0;
    /* Profiles removed on another device leave this one too. An empty list is not trusted for this,
       so a server problem can never wipe the children kept on the device. */
    if (list.length) {
      const live = new Set(list.map(s => s.id));
      for (const c of Store.children()) {
        if (c.serverId && !live.has(c.serverId)) { Store.removeChild(c.id); added++; }
      }
      if (Store.activeId() && !Store.child(Store.activeId())) Store.setActive(Store.children()[0]?.id || null);
    }
    for (const s of list) {
      const local = Store.children().find(c => c.serverId === s.id || (s.local_id && c.id === s.local_id));
      if (local) {
        if (s.name && local.name !== s.name) { local.name = s.name; added++; }
        local.serverId = s.id; local.school = s.school; local.className = s.class_name; Store.saveChild(local); continue;
      }
      const pr = s.progress || {};
      const c = Object.assign({ id: s.local_id || uid(), name: s.name, birth: s.birth || '', color: s.color || AVATAR_COLORS[0], religion: 'values', faithOn: true, stars: 0, coins: 0, created: Date.now() },
        Object.fromEntries(PROFILE_KEYS.filter(key=>pr.profile?.[key]!==undefined).map(key=>[key,pr.profile[key]])),
        { serverId: s.id, school: s.school, className: s.class_name });
      Store.saveChild(c); added++;
    }
    if (added && !Store.activeId()) Store.setActive(Store.children()[0].id);
    return added;
  },

  maybePush() {
    if (Date.now() - Store.get('lastPush', 0) > 10 * 60 * 1000) this.pushChildren().catch(() => {});
  },

  async pull(c) {
    if (!(Net.online() && ['parent','child'].includes(Net.role()) && c && c.serverId)) return;
    const token = Net.token();
    const list = await Net.get(`/api/children/${c.serverId}/homework`);
    if (Net.token() !== token) return;
    for (const h of list) {
      const legacyId = 's' + h.id;
      const id = legacyId + ':' + c.id;
      const stored = await HWDB.get(id);
      const legacy = !stored && await HWDB.get(legacyId);
      const ex = stored || (legacy?.childId === c.id ? { ...legacy, id } : null);
      if (Net.token() !== token) return;
      const sub = h.submission;
      const st = !sub ? (ex && ex.status === 'doing' ? 'doing' : 'new') : sub.status === 'marked' ? 'approved' : sub.status === 'returned' ? 'returned' : 'submitted';
      const pages = ex ? ex.pages : (h.pages && h.pages.length ? h.pages.map(p => ({ ...p, strokes: [] })) : (h.kind === 'quiz' ? [] : [{ bg: null, questions: [h.instructions || h.title], strokes: [] }]));
      await HWDB.put(Object.assign(ex || { id, created: h.created, pages, attach: [] }, {
        origin: 'school', remoteId: h.id, childId: c.id, title: h.title, subject: h.subject || 'Shule', kind: h.kind,
        instructions: h.instructions, files: h.attachments || [], questions: h.questions || [], due: h.due, max_score: h.max_score,
        teacher: h.teacher, status: ex && ex.status === 'doing' && !sub ? 'doing' : st,
        score: sub ? sub.score : null, stars: sub ? sub.stars : 0, feedback: sub ? sub.feedback : '', marked: sub ? sub.marked : null,
      }));
      if (legacy?.childId === c.id) await HWDB.del(legacyId);
    }
  },
  async submit(hw, extra = {}) {
    const c = Store.child(hw.childId);
    if (!c || !c.serverId) throw new Error("Child not linked to a school");
    const r = await Net.post(`/api/children/${c.serverId}/submit`, { homework_id: hw.remoteId, pages: extra.pages || [], answers: extra.answers, attachments: hw.attach || [] });
    hw.status = r.status === 'marked' ? 'approved' : 'submitted';
    hw.score = r.score; hw.stars = r.stars; hw.detail = r.detail;
    await HWDB.put(hw);
    markMission('hw');
    return r;
  },
};

function attachmentsHTML(files) {
  if (!files || !files.length) return '';
  return `<div class="att-list">${files.map((f, i) => {
    const ic = /^image/.test(f.mime) ? 'image' : /^audio/.test(f.mime) ? 'volume' : /^video/.test(f.mime) ? 'camera' : 'file';
    return `<button class="chip" data-att="${i}">${icon(ic, 18)} ${esc(f.label || (ic === 'file' ? 'Document' : ic === 'volume' ? 'Sauti' : ic === 'camera' ? 'Video' : 'Picha'))}</button>`;
  }).join('')}</div>`;
}
function bindAttachments(root, files) {
  $$('[data-att]', root).forEach(b => b.onclick = () => {
    const f = files[+b.dataset.att]; const url = Net.fileUrl(f.file);
    if (/^application\//.test(f.mime)) return Net.openExternal(url);
    const media = /^image/.test(f.mime) ? `<img src="${url}" style="width:100%;border-radius:16px">`
      : /^audio/.test(f.mime) ? `<audio controls autoplay src="${url}" style="width:100%"></audio>`
      : `<video controls autoplay playsinline src="${url}" style="width:100%;border-radius:16px;max-height:60vh"></video>`;
    modal(root, { title: f.label || '', html: media + '<div style="height:14px"></div>', buttons: [{ label: "Close", cls: 'ghost' }] });
  });
}

async function addResponse(root, hw, type) {
  const c = Store.child(hw.childId);
  if (type === 'audio' && navigator.mediaDevices && window.MediaRecorder) return recordAudio(root, hw);
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = type === 'photo' ? 'image/*' : type === 'video' ? 'video/*' : 'audio/*';
  inp.setAttribute('capture', type === 'photo' ? 'environment' : '');
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    let blob = f;
    if (type === 'photo') { const r = await fileToImageData(f, 1800); blob = dataToBlob(r.data); }
    await uploadResponse(root, hw, blob, type === 'photo' ? 'Picha ya daftari' : type === 'video' ? 'Video' : 'Sauti', c);
  };
  inp.click();
}
async function uploadResponse(root, hw, blob, label, c) {
  const w = modal(root, { iconName: 'nuru', title: 'Inatuma...', text: 'Subiri kidogo', buttons: [] });
  try {
    const r = await Net.upload(blob, label, c && c.serverId);
    hw.attach = [...(hw.attach || []), { file: r.file, mime: r.mime, label }];
    if (hw.status === 'new' || hw.status === 'returned') hw.status = 'doing';
    await HWDB.put(hw);
    w.remove(); Sfx.good(); toast(label + ' imeongezwa');
    const box = $('#myatt', root); if (box) box.innerHTML = myAttHTML(hw);
  } catch (e) { w.remove(); toast(e.message); }
}
const myAttHTML = hw => (hw.attach || []).length ? `<span class="muted" style="font-size:12px;font-weight:600">Umeambatisha: ${hw.attach.map(a => esc(a.label)).join(', ')}</span>` : '';
function recordAudio(root, hw) {
  let recorder, stream, timer;
  const chunks = [];
  function release() {
    clearInterval(timer);
    stream?.getTracks().forEach(track => track.stop());
  }
  function cancel() {
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      recorder.stop();
    }
    release();
    dialog.remove();
  }
  const dialog = modal(root, {
    iconName: 'mic', iconColor: 'var(--coral)', title: 'Record audio',
    html: '<p id="rt" style="font-size:28px;font-weight:700">0:00</p>',
    buttons: [
      { label: 'Start recording', cls: 'coral', icon: 'mic', keepOpen: true, onClick: async () => {
        const button = $('.btn', dialog);
        if (button.disabled) return;
        button.disabled = true;
        if (recorder?.state === 'recording') { recorder.stop(); return; }
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (!dialog.isConnected) { release(); return; }
          recorder = new MediaRecorder(stream);
          recorder.ondataavailable = event => chunks.push(event.data);
          recorder.onerror = () => { cancel(); toast('Could not record audio.'); };
          recorder.onstop = async () => {
            release();
            if (!dialog.isConnected) return;
            dialog.remove();
            await uploadResponse(root, hw, new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }), 'Audio', Store.child(hw.childId));
          };
          recorder.start();
        } catch {
          cancel();
          return toast('Could not start the microphone.');
        }
        const start = Date.now();
        button.innerHTML = icon('check', 20) + ' Finish';
        button.disabled = false;
        timer = setInterval(() => {
          const seconds = Math.floor((Date.now() - start) / 1000);
          if (!dialog.isConnected) { cancel(); return; }
          $('#rt', dialog).textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
        }, 300);
      } },
      { label: 'Cancel', cls: 'ghost', onClick: cancel },
    ],
  });
  dialog.onGameBack = cancel;
  return cancel;
}

HK.screens.hwQuiz = (el, p) => {
  const c = Store.active();
  const t0 = Date.now();
  HWDB.get(p.id).then(hw => {
    if (!el.isConnected) return;
    if (!hw || hw.childId !== c?.id) return HK.back();
    const answers = hw.answers || [];
    const done = hw.status === 'approved' || hw.status === 'submitted';
    const qHTML = (qn, i) => {
      const a = answers[i];
      const res = hw.detail ? hw.detail[i] : null;
      const mark = res === true ? `<span class="chip-tag teal">${icon('check', 14)} Sahihi</span>` : res === false ? `<span class="chip-tag coral">${icon('x', 14)} Si sahihi</span>` : '';
      let body = '';
      if (qn.type === 'mcq') body = `<div class="g-opts" style="padding:8px 0 0;grid-template-columns:1fr">${(qn.options || []).map((o, k) => `<button class="g-opt ${a != null && a !== '' && +a === k ? 'sel' : ''}" data-q="${i}" data-v="${k}" style="font-size:17px;min-height:54px" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
      else if (qn.type === 'match') {
        const rights = (qn.pairs || []).map(x => x[1]);
        body = (qn.pairs || []).map((pr, k) => `<div class="row" style="margin-top:8px"><b class="grow">${esc(pr[0])}</b><select class="field" data-m="${i}" data-k="${k}" style="width:55%" ${done ? 'disabled' : ''}><option value="">Choose</option>${rights.map((r, j) => `<option value="${j}" ${a?.[k] != null && a[k] !== '' && +a[k] === j ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>`).join('');
      } else body = `<input class="field" data-t="${i}" style="margin-top:8px" ${qn.type === 'math' ? 'inputmode="decimal"' : ''} value="${esc(a ?? '')}" placeholder="Jibu lako" ${done ? 'disabled' : ''}>`;
      return `<div class="card"><div class="row" style="align-items:flex-start"><b class="grow" style="font-size:17px">${i + 1}. ${esc(qn.q)}</b><button class="icon-btn" data-say="${i}" style="width:38px;height:38px">${icon('volume', 18)}</button></div>${body}<div style="margin-top:8px">${mark}</div></div>`;
    };
    el.innerHTML = `
      <div class="topbar"><button class="icon-btn" id="bk">${icon('back')}</button><div class="grow"><h1 style="font-size:18px">${esc(hw.title)}</h1><div class="sub">${esc(hw.subject)}${hw.teacher ? ' · Mwl. ' + esc(hw.teacher) : ''}</div></div></div>
      <div class="scroll">
        ${hw.status === 'approved' ? `<div class="trophy-hero" style="margin:0 0 14px"><div class="big">${hw.score}/${hw.max_score}</div><div class="earned" style="margin:8px 0 0">${starsHTML(hw.stars || 0, 3, 32)}</div>${hw.feedback ? `<p style="color:inherit;margin-top:8px">${esc(hw.feedback)}</p>` : ''}</div>` : ''}
        ${hw.instructions ? `<div class="card"><p>${esc(hw.instructions)}</p>${attachmentsHTML(hw.files)}</div>` : attachmentsHTML(hw.files)}
        ${hw.questions.map(qHTML).join('')}
        ${done ? '' : `<button class="btn block" id="send">${icon('send', 20)} Tuma majibu</button>`}
      </div>`;
    $('#bk', el).onclick = () => HK.back();
    bindAttachments(el, hw.files);
    $$('[data-say]', el).forEach(b => b.onclick = () => speak(hw.questions[+b.dataset.say].q));
    $$('[data-q]', el).forEach(b => b.onclick = () => { answers[+b.dataset.q] = +b.dataset.v; $$(`[data-q="${b.dataset.q}"]`, el).forEach(x => x.classList.toggle('sel', x === b)); Sfx.tap(); });
    $$('[data-t]', el).forEach(i => i.oninput = () => { answers[+i.dataset.t] = i.value; });
    $$('[data-m]', el).forEach(s => s.onchange = () => { const i = +s.dataset.m; answers[i] = answers[i] || []; answers[i][+s.dataset.k] = s.value === '' ? null : +s.value; });
    const send = $('#send', el);
    if (send) send.onclick = () => {
      const empty = hw.questions.filter((q, i) => {
        const answer = answers[i];
        if (q.type === 'match') return (q.pairs || []).some((_, j) => answer?.[j] == null || answer[j] === '');
        return answer == null || String(answer).trim() === '';
      }).length;
      confirmBox(el, "Send answers?", empty ? `${empty} question${empty === 1 ? ' is' : 's are'} not answered yet.` : 'Your answers will be marked straight away.', "Send", async () => {
        try {
          hw.answers = answers;
          const r = await SchoolSync.submit(hw, { answers });
          Sfx.win(); confetti(el);
          if (r.status === 'marked') { speak(`You got ${r.score} out of ${r.max_score}`); toast(`Score: ${r.score}/${r.max_score}`); }
          else toast("Sent. The teacher will mark it");
          HK.render();
        } catch (e) { toast(e.message); }
      }, '');
    };
  });
  return () => HK.addLearnTime(c, Math.round((Date.now() - t0) / 1000));
};
