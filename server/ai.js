

const { q } = require('./db');
const secrets=require('./ai-secrets');

const DEF = { gemini: 'gemini-2.0-flash', claude: 'claude-sonnet-4-5', openai: 'gpt-4o-mini' };
const PROVIDERS = Object.keys(DEF);

/* A parent can connect their own Gemini, ChatGPT or Claude key. Requests made by the parent or by their
   children run inside withOwner(parentId), and then use that key before the HUGO KID key (if any). */
const { AsyncLocalStorage } = require('node:async_hooks');
const owner = new AsyncLocalStorage();
const withOwner = (id, fn) => (id ? owner.run(Number(id), fn) : fn());
const parentKeyName = id => 'ai:parent:' + Number(id);
function parentSettings(id) {
  const s = q.get('SELECT value FROM settings WHERE key = ?', parentKeyName(id));
  try { return s ? JSON.parse(s.value) || null : null; } catch { return null; }
}
function parentCfg(id) {
  const p = parentSettings(id);
  const key = p && secrets.open(p.sealedKey, undefined, 'parent-ai');
  return key ? { provider: PROVIDERS.includes(p.provider) ? p.provider : 'gemini', key, model: p.model || '', own: true } : null;
}
function adminCfg() {
  const s = q.get(`SELECT value FROM settings WHERE key = 'ai'`);
  const db = s ? JSON.parse(s.value || '{}') || {} : {};
  return {
    provider: db.provider || process.env.AI_PROVIDER || 'gemini',
    key: process.env.AI_KEY || secrets.open(db.sealedKey) || '',
    model: db.model || process.env.AI_MODEL || '',
  };
}
function cfg() {
  const id = owner.getStore();
  return (id && parentCfg(id)) || adminCfg();
}
const ready = () => !!cfg().key;

const usage=new Map();
function reserve(scope,limit=24) {
  const now=Date.now();
  for(const [id,item] of usage) if(item.expires<=now) usage.delete(id);
  const global=usage.get('global')||{count:0,expires:now+3600000};
  const account=usage.get(scope)||{count:0,expires:now+3600000};
  /* A parent's own key has its own costs, so it is not held back by the shared hourly limit. */
  const own = !!(owner.getStore() && cfg().own);
  if(usage.size>=10000 || account.count>=(own?limit*3:limit) || (!own && global.count>=300)) return false;
  account.count++; if(!own) global.count++;
  usage.set(scope,account); usage.set('global',global);
  return true;
}
/* Applies to every AI request in HUGO KID, whatever screen it comes from: the readers are children, parents and teachers in Tanzania. */
const CHILD_CONTENT = 'Content rules for HUGO KID, a learning app for children in Tanzania: keep everything suitable for primary-school children and in line with the family, cultural and religious values of Tanzanian homes and schools. '
  + 'Do not include romantic relationships, dating, love stories or sexual topics of any kind. Present families as children with their parents, grandparents, brothers and sisters. '
  + 'No violence, horror, alcohol, drugs, smoking, gambling, rude words or mocking any religion, tribe or group. '
  + 'If a request asks for any of this, do not produce it; give a short, kind suggestion for a learning topic instead.';
async function ask({ system, text, images = [], max = 900 }) {
  system = CHILD_CONTENT + (system ? '\n' + system : '');
  const c = cfg();
  try { return await providerRequest({system,text,images,max}, c); }
  catch {
    /* If a family's own key fails (no credit, expired), fall back to the HUGO KID key when there is one. */
    const backup = c.own ? adminCfg() : null;
    if (backup && backup.key) { try { return await providerRequest({system,text,images,max}, backup); } catch {} }
    throw new (require('./router').HttpError)(502, c.own ? 'Your AI key did not work. Check it in Settings, Nuru AI.' : 'The AI provider could not complete the request.');
  }
}
async function providerRequest({ system, text, images, max }, c = cfg()) {
  if (!c.key) throw new Error('AI is not set up on the server.');
  const model = c.model || DEF[c.provider];
  const imgs = images.map(d => { const m = /^data:(image\/[a-z+]+);base64,(.*)$/i.exec(d) || []; return { mime: m[1] || 'image/jpeg', data: m[2] || '' }; }).filter(i => i.data);
  const signal = AbortSignal.timeout(20_000);
  let r, j;
  if (c.provider === 'claude') {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', redirect:'error', signal, headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: max, system, messages: [{ role: 'user', content: [...imgs.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.mime, data: i.data } })), { type: 'text', text }] }] }),
    });
    j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'Claude error');
    return (j.content || []).map(x => x.text || '').join('').trim();
  }
  if (c.provider === 'openai') {
    r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', redirect:'error', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + c.key },
      body: JSON.stringify({ model, max_tokens: max, messages: [{ role: 'system', content: system }, { role: 'user', content: [{ type: 'text', text }, ...imgs.map(i => ({ type: 'image_url', image_url: { url: `data:${i.mime};base64,${i.data}` } }))] }] }),
    });
    j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'OpenAI error');
    return (j.choices?.[0]?.message?.content || '').trim();
  }
  r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', redirect:'error', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key':c.key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [...imgs.map(i => ({ inline_data: { mime_type: i.mime, data: i.data } })), { text }] }], generationConfig: { maxOutputTokens: max } }),
  });
  j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'Gemini error');
  return ((j.candidates || [])[0]?.content?.parts || []).map(x => x.text || '').join('').trim();
}
async function askJSON(opts) {
  const raw = await ask({ ...opts, system: (opts.system || '') + '\nReturn valid JSON only.' });
  const m = raw.match(/[\[{][\s\S]*[\]}]/);
  if (!m) throw new Error('The AI did not return JSON.');
  try { return JSON.parse(m[0]); } catch { throw new (require('./router').HttpError)(502,'The AI returned an unreadable response.'); }
}

const TEACHER_SYS = 'You help primary-school teachers in Tanzania. Use simple, age-appropriate language and follow the Tanzanian curriculum where possible. Write in English unless generating material for a Kiswahili lesson.';

async function generate({ task, level, subject, topic, count = 5, lang = 'English' }) {
  lang = /^(kiswahili|swahili)$/i.test(String(subject || '').trim()) && /^(kiswahili|swahili)$/i.test(lang) ? 'Kiswahili' : 'English';
  const n = Math.max(3, Math.min(20, +count || 5));
  if (task === 'quiz') {
    return askJSON({
      system: TEACHER_SYS, max: 2500,
      text: `Create ${n} ${subject || 'general'} questions for ${level || 'primary school'} on the topic "${topic}". Language: ${lang}.
Mix these types: "mcq" (3-4 options), "short" (short answer), "math" (numeric answer). Return:
[{"type":"mcq","q":"question","options":["a","b","c"],"answer":0,"points":1},{"type":"short","q":"...","answer":"answer|other accepted answer","points":1},{"type":"math","q":"...","answer":"12","points":1}]`,
    });
  }
  const txt = await ask({
    system: TEACHER_SYS, max: 1800,
    text: `Create a ${subject || 'general'} worksheet for ${level || 'primary school'} on the topic "${topic}" with ${n} questions, in ${lang}. Start with short instructions for the pupil, then numbered questions. Do not write the answers.`,
  });
  return { text: txt };
}

async function suggest({ homework, images, answersText }) {
  return askJSON({
    system: TEACHER_SYS + ' You mark a pupil\'s work fairly and kindly. The teacher confirms the final mark.',
    images: images.slice(0, 6), max: 600,
    text: `Homework: "${homework.title}" (${homework.subject || ''}). Instructions: ${homework.instructions || '-'}.
${answersText ? 'Pupil answers: ' + answersText : 'Look at the pupil\'s work in the photos.'}
Give a score from 0 to ${homework.max_score}. Return {"score": number, "comment": "short note for the teacher (2 sentences)", "child": "short encouraging message for the pupil"}. Write in English.`,
  });
}

async function childReport({ name, stats }) {
  return ask({
    system: 'You are an education adviser writing to a parent in Tanzania. Use clear, kind English.',
    max: 400,
    text: `Write a short report (3-4 sentences) about ${name}. Say where they do well, one area that needs help, and one practice idea for home this week. Data: ${JSON.stringify(stats)}`,
  });
}

/* Checks a key with a tiny request before it is saved, so a parent knows at once whether it works. */
async function testKey(provider, key, model) {
  const c = { provider, key, model: model || DEF[provider] };
  const reply = await providerRequest({ system: 'Reply with the single word OK.', text: 'OK?', images: [], max: 16 }, c);
  return typeof reply === 'string';
}

module.exports = { reserve, ready, ask, askJSON, generate, suggest, childReport, cfg, CHILD_CONTENT, withOwner, parentSettings, parentKeyName, testKey, PROVIDERS, DEF, adminReady: () => !!adminCfg().key };
