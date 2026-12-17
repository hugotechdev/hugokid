/* Sauti ya Nuru (Azure Speech): kila lugha na sauti yake ya kike ya asili.
   Kiingereza: Imani (Tanzania). Kiswahili: Rehema (Tanzania). */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { q, DATA_DIR } = require('./db');

const VOICES = {
  en: { locale: 'en-TZ', name: 'en-TZ-ImaniNeural' },
  sw: { locale: 'sw-TZ', name: 'sw-TZ-RehemaNeural' },
  fr: { locale: 'fr-FR', name: 'fr-FR-DeniseNeural' },
  zh: { locale: 'zh-CN', name: 'zh-CN-XiaoxiaoNeural' },
  ar: { locale: 'ar-SA', name: 'ar-SA-ZariyahNeural' },
};
const voiceFor = lang => VOICES[String(lang || '').slice(0, 2).toLowerCase()] || VOICES.en;
const DIR = path.join(DATA_DIR, 'tts');
fs.mkdirSync(DIR, { recursive: true });

function cfg() {
  const s = q.get(`SELECT value FROM settings WHERE key = 'tts'`);
  const db = s ? JSON.parse(s.value) : {};
  return {
    key: require('./ai-secrets').open(db.sealedKey, undefined, 'tts') || db.key || process.env.AZURE_SPEECH_KEY || '',
    region: db.region || process.env.AZURE_SPEECH_REGION || '',
    enabled: db.enabled !== false,
  };
}
const ready = () => { const c = cfg(); return !!(c.key && /^[a-z0-9]+$/i.test(c.region) && c.enabled); };

const hits = new Map();
setInterval(() => {
  const cutoff = Date.now() - 600_000;
  for (const [key, samples] of hits) if (samples.at(-1) <= cutoff) hits.delete(key);
}, 600_000).unref();
function allow(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length >= 150) return false;
  if (!hits.has(ip) && hits.size >= 5000) hits.delete(hits.keys().next().value);
  h.push(now); hits.set(ip, h);
  return true;
}

const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Ceiling on new (uncached) phrases per day for the whole server, to cap the Azure bill if the endpoint is abused. */
let day = '', made = 0;
const DAILY = Number(process.env.TTS_DAILY_LIMIT) > 0 ? Number(process.env.TTS_DAILY_LIMIT) : 20000;
async function file(text, ip, lang = 'en') {
  const VOICE = voiceFor(lang);
  text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 600);
  if (!text) throw Object.assign(new Error('Enter text to read.'), { code: 400 });
  const id = crypto.createHash('sha1').update(VOICE.name + '|' + text).digest('hex');
  const out = path.join(DIR, id + '.mp3');
  if (fs.existsSync(out)) return out;
  if (!ready()) throw Object.assign(new Error('The voice service is not configured.'), { code: 503 });
  if (!allow(ip)) throw Object.assign(new Error('Too many voice requests. Try again later.'), { code: 429 });
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; made = 0; }
  if (++made > DAILY) throw Object.assign(new Error('The voice service reached its daily limit.'), { code: 429 });
  const c = cfg();
  if (!/^[a-z][a-z0-9]{1,29}$/.test(c.region)) throw Object.assign(new Error('Speech region is invalid.'),{code:503});

  const body = xml(text).replace(/([.!?])\s+/g, '$1 <break time="350ms"/> ');
  const ssml = `<speak version="1.0" xml:lang="${VOICE.locale}"><voice name="${VOICE.name}"><prosody rate="-8%">${body}</prosody></voice></speak>`;
  const r = await fetch(`https://${c.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST', redirect:'error',
    headers: { 'Ocp-Apim-Subscription-Key': c.key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'hugo-kid' },
    body: ssml,
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw Object.assign(new Error('Azure Speech: ' + r.status), { code: 502 });
  const buf = Buffer.from(await r.arrayBuffer());
  const temporary = out + '.' + crypto.randomUUID() + '.tmp';
  try { fs.writeFileSync(temporary, buf); fs.renameSync(temporary, out); }
  finally { fs.rmSync(temporary, { force: true }); }
  return out;
}

module.exports = { cfg, ready, file, voiceFor };
