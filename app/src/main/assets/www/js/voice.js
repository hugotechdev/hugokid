/* Sauti ya Nuru: kila lugha kwa sauti yake (Azure). Kiingereza: Imani. Kiswahili: Rehema.
   Bila mtandao au bila Azure: sauti ya simu ya lugha hiyohiyo. */
const Voice = {
  enabled: false,
  audio: null,
  async check() {
    try {
      const r = await fetch(Net.base() + '/api/tts/status', { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      this.enabled = !!(await r.json()).enabled;
    } catch (e) { this.enabled = false; }
  },
  url(text, lang = 'en') { return Net.base() + '/api/tts?lang=' + lang + '&text=' + encodeURIComponent(text); },
  stop() {
    clearTimeout(this.timeout);
    if (this.audio) { this.audio.onplaying = this.audio.onerror = this.audio.onended = null; this.audio.pause(); this.audio = null; }
  },
};
const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function enNum(n) {
  if (n < 20) return EN_U[n];
  if (n < 100) return EN_T[Math.floor(n / 10)] + (n % 10 ? '-' + EN_U[n % 10] : '');
  if (n < 1000) return EN_U[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + enNum(n % 100) : '');
  if (n < 1e6) return enNum(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + enNum(n % 1000) : '');
  return enNum(Math.floor(n / 1e6)) + ' million' + (n % 1e6 ? ' ' + enNum(n % 1e6) : '');
}

const SW_U = ['sifuri', 'moja', 'mbili', 'tatu', 'nne', 'tano', 'sita', 'saba', 'nane', 'tisa'];
const SW_T = ['', 'kumi', 'ishirini', 'thelathini', 'arobaini', 'hamsini', 'sitini', 'sabini', 'themanini', 'tisini'];
function swNum(n) {
  if (n < 10) return SW_U[n];
  if (n < 100) return SW_T[Math.floor(n / 10)] + (n % 10 ? ' na ' + SW_U[n % 10] : '');
  if (n < 1000) return 'mia ' + SW_U[Math.floor(n / 100)] + (n % 100 ? ' na ' + swNum(n % 100) : '');
  if (n < 1e6) return 'elfu ' + swNum(Math.floor(n / 1000)) + (n % 1000 ? ' na ' + swNum(n % 1000) : '');
  return 'milioni ' + swNum(Math.floor(n / 1e6)) + (n % 1e6 ? ' na ' + swNum(n % 1e6) : '');
}

/* namba na pesa zisomwe kwa maneno ya lugha husika */
function spokenText(text, lang) {
  let t = String(text || '');
  if (lang !== 'en' && lang !== 'sw') return t;
  const sw = lang === 'sw';
  const num = s => +String(s).replace(/,/g, '');
  const words = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9 ? (sw ? swNum : enNum)(n) : String(n);
  const money = n => sw ? 'shilingi ' + words(n) : words(n) + ' shillings';
  t = t.replace(/TSh\.?\s?(\d[\d,]*)/gi, (_, n) => money(num(n)));
  t = t.replace(/(\d[\d,]*)\s?\/=/g, (_, n) => money(num(n)));
  t = t.replace(/(\d+)\s?\/\s?(\d+)/g, (_, a, b) => words(+a) + (sw ? ' kati ya ' : ' out of ') + words(+b));
  t = t.replace(/(^|[^\d:])(\d{1,3}(?:,\d{3})+|\d{1,7})(?![\d:])/g, (_, pre, n) => pre + words(num(n)));
  t = t.replace(/\s×\s/g, sw ? ' mara ' : ' times ').replace(/\s\+\s/g, sw ? ' jumlisha ' : ' plus ');
  return t;
}

/* lugha ya maandishi yasiyotajwa lugha: Kiswahili kama yanafanana na Kiswahili, vinginevyo Kiingereza */
function guessLang(text) {
  const w = String(text || '').toLowerCase().match(/[a-z']+/g) || [];
  const sw = w.filter(x => /^(na|ya|wa|ni|kwa|la|za|cha|vya|hii|hiyo|sasa|tena|wewe|mimi|sana|vizuri|hebu|je|gani|nini|habari|karibu|asante|hongera|mtoto|watoto|kazi|somo|jibu|swali|andika|soma|chora|gusa|chagua|tafadhali|kwenye|yako|wako|yangu)$/.test(x)).length;
  const en = w.filter(x => /^(the|and|is|are|you|your|to|of|it|a|an|in|what|this|that|can|let's|we|i|my|with|for|do|how|good|great|well|done|tap|try|again)$/.test(x)).length;
  return sw > en ? 'sw' : 'en';
}

const _speakDevice = speak;
const VOICE_LANGS = ['en', 'sw', 'fr', 'zh', 'ar'];
speak = function (text, lang) {
  /* lugha iliyotajwa inaheshimiwa (mf. neno la Kiswahili linasomwa na Rehema) */
  let L = String(lang || '').slice(0, 2).toLowerCase();
  if (!VOICE_LANGS.includes(L)) L = guessLang(text);
  const said = spokenText(text, L);
  Voice.stop();
  if (!said.trim()) return;
  const device = rest => _speakDevice(rest, L);
  if (!Voice.enabled || navigator.onLine === false) return device(said);
  try { window.speechSynthesis?.cancel(); window.HugoNative?.stopSpeaking?.(); } catch (e) {}
  const chunks = said.match(/.{1,500}(?:\s|$)|.{1,500}/gs) || [said];
  const play = i => {
    if (i >= chunks.length) return Voice.stop();
    const a = new Audio(Voice.url(chunks[i].trim(), L));
    Voice.audio = a;
    const fail = () => {
      if (Voice.audio !== a) return;
      Voice.stop();
      device(chunks.slice(i).join(' '));
    };
    Voice.timeout = setTimeout(fail, 4500);
    a.onplaying = () => clearTimeout(Voice.timeout);
    a.onended = () => { if (Voice.audio === a) play(i + 1); };
    a.onerror = fail;
    a.play().catch(fail);
  };
  play(0);
};

window.addEventListener('online', () => Voice.check());
setTimeout(() => Voice.check(), 300);
