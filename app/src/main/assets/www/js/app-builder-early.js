/* Pictures for the Pre-primary App Builder. Words in a step, card or answer pick a picture, so no reading is needed. */
const EARLY_ART = (() => {
  const s = inner => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  return {
    towel: s('<rect x="14" y="10" width="36" height="44" rx="6" fill="#7CC8F4"/><path d="M14 44h36" stroke="#fff" stroke-width="4"/><path d="M14 50h36" stroke="#4FA9DD" stroke-width="3"/><rect x="10" y="8" width="44" height="6" rx="3" fill="#8A5A2B"/>'),
    table: s('<rect x="8" y="24" width="48" height="8" rx="3" fill="#B97A45"/><path d="M14 32v22M50 32v22" stroke="#8A5A2B" stroke-width="5" stroke-linecap="round"/><path d="M20 20l6-8M44 20l-6-8" stroke="#E0476B" stroke-width="3" stroke-linecap="round"/>'),
    plate: s('<ellipse cx="32" cy="36" rx="26" ry="14" fill="#E6EDF7"/><ellipse cx="32" cy="35" rx="17" ry="8.5" fill="#fff" stroke="#CBD6E6" stroke-width="2"/>'),
    cup: s('<path d="M14 20h30l-4 32a4 4 0 0 1-4 3H22a4 4 0 0 1-4-3z" fill="#1EA7F0"/><path d="M44 26h4a7 7 0 0 1 0 14h-6" fill="none" stroke="#1EA7F0" stroke-width="5"/><path d="M18 28h24" stroke="#fff" stroke-width="3" opacity=".6"/>'),
    toys: s('<rect x="8" y="30" width="48" height="24" rx="4" fill="#F5A524"/><rect x="8" y="30" width="48" height="7" fill="#E08E0B"/><circle cx="22" cy="24" r="9" fill="#E0476B"/><rect x="34" y="14" width="14" height="16" rx="3" fill="#0FB394"/><circle cx="41" cy="22" r="3" fill="#fff"/>'),
    crayon: s('<path d="M16 52l4-12 24-24 8 8-24 24z" fill="#7B61FF"/><path d="M44 16l4-4 8 8-4 4z" fill="#5A43D6"/><path d="M16 52l4-12 8 8z" fill="#F4D7A1"/><path d="M16 52l2-5 3 3z" fill="#7B61FF"/>'),
    leaf: s('<path d="M12 52C12 26 30 10 54 10c0 26-16 42-42 42z" fill="#2FB45A"/><path d="M14 50L46 18" stroke="#1C8A40" stroke-width="3" stroke-linecap="round"/>'),
    moon: s('<rect width="64" height="64" rx="14" fill="#1C2A5A"/><path d="M40 14a20 20 0 1 0 12 30A16 16 0 0 1 40 14z" fill="#FFE27A"/><circle cx="16" cy="18" r="1.6" fill="#fff"/><circle cx="22" cy="46" r="1.2" fill="#fff"/><circle cx="50" cy="52" r="1.4" fill="#fff"/>'),
    evening: s('<rect width="64" height="64" rx="14" fill="#FF9A5C"/><circle cx="32" cy="42" r="13" fill="#FFD25E"/><rect y="42" width="64" height="22" fill="#E0476B" opacity=".85"/><path d="M0 42h64" stroke="#B5345A" stroke-width="2"/>'),
    noon: s('<rect width="64" height="64" rx="14" fill="#8FD3FF"/><circle cx="32" cy="22" r="11" fill="#FFC20E"/><g stroke="#FFC20E" stroke-width="3" stroke-linecap="round"><path d="M32 4v5M32 35v5M14 22h5M45 22h5M19 9l3 3M42 32l3 3M45 9l-3 3M22 32l-3 3"/></g><rect y="48" width="64" height="16" fill="#2FB45A"/>'),
    morning: s('<rect width="64" height="64" rx="14" fill="#BFE6FF"/><circle cx="32" cy="44" r="13" fill="#FFC20E"/><g stroke="#FFC20E" stroke-width="3" stroke-linecap="round"><path d="M32 20v6M14 32l4 3M50 32l-4 3"/></g><rect y="46" width="64" height="18" fill="#2FB45A"/>'),
    ruler: s('<rect x="6" y="24" width="52" height="16" rx="3" fill="#FFC20E" transform="rotate(-20 32 32)"/><g stroke="#8A6400" stroke-width="2" transform="rotate(-20 32 32)"><path d="M14 24v6M22 24v4M30 24v6M38 24v4M46 24v6"/></g>'),
    pillow: s('<path d="M8 22c8-6 40-6 48 0 4 6 4 16 0 22-8 6-40 6-48 0-4-6-4-16 0-22z" fill="#E9E3FF"/><path d="M14 26c10-3 26-3 36 0" stroke="#C9BEF5" stroke-width="2" fill="none"/>'),
    lamp: s('<path d="M20 12h24l8 20H12z" fill="#FFC20E"/><rect x="29" y="32" width="6" height="18" fill="#8A5A2B"/><rect x="18" y="50" width="28" height="6" rx="3" fill="#8A5A2B"/><path d="M14 40l-6 4M50 40l6 4M32 38v6" stroke="#FFE27A" stroke-width="3" stroke-linecap="round"/>'),
    circle: s('<circle cx="32" cy="32" r="22" fill="#1EA7F0"/>'),
    triangle: s('<path d="M32 9l24 44H8z" fill="#F5A524"/>'),
    square: s('<rect x="12" y="12" width="40" height="40" rx="3" fill="#0FB394"/>'),
  };
})();

const EARLY_COLOURS = { yellow: '#FFC20E', green: '#2FB45A', red: '#E23B3B', blue: '#1EA7F0', orange: '#FF8A3D', purple: '#7B61FF', black: '#20232B', white: '#FFFFFF', brown: '#8A5A2B', pink: '#FF7FB0' };

/* Finds a picture for a step, card or answer from the words in it. */
function earlyPicture(text) {
  const t = String(text || '').toLowerCase();
  const art = name => `<span class="eb-art">${EARLY_ART[name]}</span>`;
  const known = word => (typeof pic === 'function' ? pic(word, 64) : '');
  const rules = [
    [/\bwet\b|water/, () => known('maji')], [/soap|scrub/, () => known('sabuni')], [/rinse|dry|towel/, () => art('towel')],
    [/clear|space|table/, () => art('table')], [/plate/, () => art('plate')], [/\bcup\b/, () => art('cup')],
    [/toy/, () => art('toys')], [/pencil/, () => known('kalamu')], [/crayon/, () => art('crayon')],
    [/banana/, () => known('ndizi')], [/lea(f|ves)/, () => art('leaf')], [/tomato/, () => known('nyanya')],
    [/\bball\b/, () => known('mpira')], [/\bsun\b|rise/, () => known('jua')],
    [/midnight|\bnight\b|dark/, () => art('moon')], [/evening/, () => art('evening')], [/\bnoon\b/, () => art('noon')], [/morning/, () => art('morning')],
    [/ruler/, () => art('ruler')], [/pillow/, () => art('pillow')], [/lamp/, () => art('lamp')],
    [/circle/, () => art('circle')], [/triangle/, () => art('triangle')], [/square/, () => art('square')],
  ];
  for (const [re, make] of rules) if (re.test(t)) { const out = make(); if (out) return out; }
  const colour = Object.keys(EARLY_COLOURS).find(c => new RegExp('\\b' + c + '\\b').test(t));
  if (colour) return `<span class="eb-art"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="${EARLY_COLOURS[colour]}" stroke="#D5DCE8" stroke-width="2"/></svg></span>`;
  const letter = (String(text || '?').trim()[0] || '?').toUpperCase();
  return `<span class="eb-art eb-letter">${esc(letter)}</span>`;
}

/* Pre-primary App Builder as a story (about 3 to 6 years). A friendly animal asks for help, Nuru's voice gives
   one short instruction at a time, the child taps a big picture, and the picture comes alive. No reading needed:
   3–4 year olds see no words at all, from 5 years one short word sits under each picture.
   At the end the child's answers become "their app": a little film of the steps that they can show at home. */

/* Big animated scenes for handwashing: a lion's paws at a sink. */
const WASH_SCENES = (() => {
  const paws = (dx = 0) => `<g class="ws-paws" style="--dx:${dx}px">
      <path d="M108 168c-10-26 4-46 26-46 16 0 24 10 26 22l2 40z" fill="#E7A04A"/><path d="M212 168c10-26-4-46-26-46-16 0-24 10-26 22l-2 40z" fill="#E7A04A"/>
      <g fill="#C97B2E"><circle cx="122" cy="134" r="6"/><circle cx="136" cy="128" r="6"/><circle cx="150" cy="132" r="6"/><circle cx="198" cy="134" r="6"/><circle cx="184" cy="128" r="6"/><circle cx="170" cy="132" r="6"/></g>
      <ellipse cx="136" cy="150" rx="13" ry="10" fill="#F7C99A"/><ellipse cx="184" cy="150" rx="13" ry="10" fill="#F7C99A"/></g>`;
  const sink = `<rect width="320" height="240" fill="#DDF1FF"/><g stroke="#C6E4F8" stroke-width="2"><path d="M0 60h320M0 120h320M80 0v180M160 0v60M240 0v180"/></g>
    <path d="M40 176h240l-18 52H58z" fill="#fff" stroke="#B9CFE6" stroke-width="4"/><ellipse cx="160" cy="178" rx="120" ry="12" fill="#EAF4FC" stroke="#B9CFE6" stroke-width="4"/>`;
  const tap = (on) => `<g class="ws-tap"><rect x="148" y="20" width="24" height="40" rx="6" fill="#9AA8BD"/><path d="M160 60v20" stroke="#9AA8BD" stroke-width="16" stroke-linecap="round"/>
      <g class="ws-handle${on ? ' on' : ''}"><rect x="134" y="14" width="52" height="12" rx="6" fill="#E0476B"/></g></g>`;
  const water = `<g class="ws-water"><path d="M160 86v80" stroke="#4FB6F5" stroke-width="22" stroke-linecap="round" opacity=".85"/><path d="M160 90v76" stroke="#BFE6FF" stroke-width="4" stroke-dasharray="6 10" class="ws-flow"/></g>`;
  const soap = (inPaws) => inPaws
    ? `<g class="ws-soap-in"><rect x="128" y="118" width="64" height="38" rx="14" fill="#FF7FB0"/><rect x="134" y="122" width="52" height="16" rx="8" fill="#FFB3D2"/><path d="M142 128h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`
    : `<g class="ws-soap-dish"><ellipse cx="262" cy="170" rx="26" ry="7" fill="#B9CFE6"/><rect x="246" y="152" width="32" height="18" rx="8" fill="#FF9EC7"/></g>`;
  const bubbles = n => `<g class="ws-bubbles">${Array.from({ length: n }, (_, i) => {
    const x = 116 + (i * 37) % 96, y = 110 + (i * 23) % 50, r = 6 + (i % 4) * 3;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#A9DBFF" stroke-width="2" style="--b:${(i % 5) * 0.35}s"/>`;
  }).join('')}</g>`;
  const towel = `<g class="ws-towel"><rect x="94" y="96" width="132" height="74" rx="14" fill="#FFD25E"/><path d="M94 150h132M94 160h132" stroke="#F5A524" stroke-width="4"/></g>`;
  const sparkle = `<g class="ws-sparkle" fill="#FFC20E">${[[100, 96], [220, 92], [160, 70], [236, 140]].map(([x, y], i) => `<path d="M${x} ${y - 10}l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" style="--b:${i * 0.3}s"/>`).join('')}</g>`;
  const wrap = (inner, label) => `<svg viewBox="56 6 208 184" class="ws" role="img" aria-label="${label}">${inner}</svg>`;
  return {
    water: wrap(sink + tap(true) + water + paws(), 'Turn on the water'),
    soap: wrap(sink + tap(false) + paws() + soap(true) + bubbles(3), 'Put on soap'),
    scrub: wrap(sink + tap(false) + `<g class="ws-rub">${paws()}</g>` + bubbles(12), 'Scrub your hands'),
    rinse: wrap(sink + tap(true) + water + paws() + bubbles(4).replace('ws-bubbles', 'ws-bubbles fall'), 'Rinse with water'),
    dry: wrap(sink + tap(false) + paws() + towel + sparkle, 'Dry your hands'),
  };
})();

/* Every Pre-primary project as a short story. say/word come in English and Kiswahili. */
const EARLY_STORIES = {
  handwashing: {
    friend: 'simba', type: 'order',
    hello: { en: 'Help me wash my hands!', sw: 'Nisaidie kunawa mikono!' },
    steps: [
      { scene: 'water', say: { en: 'First, turn on the water.', sw: 'Kwanza, fungua maji.' }, word: { en: 'Water', sw: 'Maji' } },
      { scene: 'soap', say: { en: 'Now put on soap.', sw: 'Sasa weka sabuni.' }, word: { en: 'Soap', sw: 'Sabuni' } },
      { scene: 'scrub', say: { en: 'Scrub, scrub, scrub your hands.', sw: 'Sugua, sugua mikono yako.' }, word: { en: 'Scrub', sw: 'Sugua' } },
      { scene: 'rinse', say: { en: 'Rinse the soap away with water.', sw: 'Osha sabuni kwa maji.' }, word: { en: 'Rinse', sw: 'Osha' } },
      { scene: 'dry', say: { en: 'Last, dry your hands.', sw: 'Mwisho, kausha mikono.' }, word: { en: 'Dry', sw: 'Kausha' } },
    ],
    thanks: { en: 'Thank you! My hands are clean.', sw: 'Asante! Mikono yangu ni safi.' },
  },
  'table-steps': {
    friend: 'tembo', type: 'order',
    hello: { en: 'Help me get the table ready for dinner!', sw: 'Nisaidie kuandaa meza ya chakula!' },
    steps: [
      { pic: 'table', say: { en: 'First, clear a space on the table.', sw: 'Kwanza, safisha nafasi mezani.' }, word: { en: 'Table', sw: 'Meza' } },
      { pic: 'plate', say: { en: 'Now put down a plate.', sw: 'Sasa weka sahani.' }, word: { en: 'Plate', sw: 'Sahani' } },
      { pic: 'cup', say: { en: 'Put a cup next to the plate.', sw: 'Weka kikombe pembeni ya sahani.' }, word: { en: 'Cup', sw: 'Kikombe' } },
    ],
    thanks: { en: 'Thank you! Dinner is ready.', sw: 'Asante! Chakula kiko tayari.' },
  },
  'toy-counter': {
    friend: 'twiga', type: 'count',
    hello: { en: 'Help me put my toys in the box!', sw: 'Nisaidie kuweka vitu vyangu vya kuchezea kwenye sanduku!' },
    counts: [{ pic: 'toys', n: 5, say: { en: 'Tap each toy to put it away.', sw: 'Gusa kila kitu cha kuchezea ukiweke ndani.' }, word: { en: 'Toys', sw: 'Vitu' } }],
    thanks: { en: 'Five toys! Thank you for tidying up.', sw: 'Vitu vitano! Asante kwa kupanga.' },
  },
  'classroom-baskets': {
    friend: 'tembo', type: 'count',
    hello: { en: 'Help me count the pencils and crayons!', sw: 'Nisaidie kuhesabu penseli na kalamu za rangi!' },
    counts: [
      { pic: 'pencil', n: 3, say: { en: 'Tap each pencil to count it.', sw: 'Gusa kila penseli uihesabu.' }, word: { en: 'Pencils', sw: 'Penseli' } },
      { pic: 'crayon', n: 3, say: { en: 'Now count the crayons.', sw: 'Sasa hesabu kalamu za rangi.' }, word: { en: 'Crayons', sw: 'Kalamu za rangi' } },
    ],
    thanks: { en: 'Three pencils and three crayons. Well done!', sw: 'Penseli tatu na kalamu tatu. Hongera!' },
  },
  'colour-cards': {
    friend: 'pundamilia', type: 'pick',
    hello: { en: 'Help me learn my colours!', sw: 'Nisaidie kujifunza rangi!' },
    rounds: [
      { show: 'banana', ask: { en: 'What colour is the banana?', sw: 'Ndizi ni rangi gani?' }, options: ['yellow', 'green', 'red'], right: 0, praise: { en: 'Yellow! The banana is yellow.', sw: 'Njano! Ndizi ni njano.' } },
      { show: 'leaf', ask: { en: 'What colour is the leaf?', sw: 'Jani ni rangi gani?' }, options: ['red', 'green', 'yellow'], right: 1, praise: { en: 'Green! The leaf is green.', sw: 'Kijani! Jani ni kijani.' } },
      { show: 'tomato', ask: { en: 'What colour is the tomato?', sw: 'Nyanya ni rangi gani?' }, options: ['green', 'yellow', 'red'], right: 2, praise: { en: 'Red! The tomato is red.', sw: 'Nyekundu! Nyanya ni nyekundu.' } },
    ],
    words: { yellow: { en: 'Yellow', sw: 'Njano' }, green: { en: 'Green', sw: 'Kijani' }, red: { en: 'Red', sw: 'Nyekundu' } },
    thanks: { en: 'You know your colours!', sw: 'Unajua rangi!' },
  },
  'shape-match': {
    friend: 'twiga', type: 'pick',
    hello: { en: 'Help me find the shapes!', sw: 'Nisaidie kutafuta maumbo!' },
    rounds: [
      { ask: { en: 'Find the circle. It is round.', sw: 'Tafuta duara. Ni la mviringo.' }, options: ['circle', 'square', 'triangle'], right: 0, praise: { en: 'Yes, a circle!', sw: 'Ndiyo, duara!' } },
      { ask: { en: 'Find the triangle. It has three sides.', sw: 'Tafuta pembetatu. Ina pande tatu.' }, options: ['square', 'triangle', 'circle'], right: 1, praise: { en: 'Yes, a triangle!', sw: 'Ndiyo, pembetatu!' } },
      { ask: { en: 'Find the square. It has four sides.', sw: 'Tafuta mraba. Una pande nne.' }, options: ['triangle', 'circle', 'square'], right: 2, praise: { en: 'Yes, a square!', sw: 'Ndiyo, mraba!' } },
    ],
    words: { circle: { en: 'Circle', sw: 'Duara' }, square: { en: 'Square', sw: 'Mraba' }, triangle: { en: 'Triangle', sw: 'Pembetatu' } },
    thanks: { en: 'You found all the shapes!', sw: 'Umepata maumbo yote!' },
  },
  'sound-pairs': {
    friend: 'simba', type: 'pick', english: true,
    hello: { en: 'Help me hear the first sounds!' },
    rounds: [
      { ask: { en: 'Buh, buh, ball. Find the ball.' }, options: ['ball', 'sun', 'cup'], right: 0, praise: { en: 'Ball starts with B!' } },
      { ask: { en: 'Sss, sss, sun. Find the sun.' }, options: ['cup', 'sun', 'ball'], right: 1, praise: { en: 'Sun starts with S!' } },
      { ask: { en: 'Kuh, kuh, cup. Find the cup.' }, options: ['ball', 'sun', 'cup'], right: 2, praise: { en: 'Cup starts with C!' } },
    ],
    words: { ball: { en: 'B  ball' }, sun: { en: 'S  sun' }, cup: { en: 'C  cup' } },
    thanks: { en: 'Great listening!' },
  },
  'day-night': {
    friend: 'kobe', type: 'pick',
    hello: { en: 'Help me learn about day and night!', sw: 'Nisaidie kujifunza mchana na usiku!' },
    rounds: [
      { ask: { en: 'When does the sun come up?', sw: 'Jua huchomoza lini?' }, options: ['morning', 'midnight', 'evening'], right: 0, praise: { en: 'In the morning!', sw: 'Asubuhi!' } },
      { ask: { en: 'When is the sky dark?', sw: 'Anga huwa na giza lini?' }, options: ['noon', 'night', 'morning'], right: 1, praise: { en: 'At night!', sw: 'Usiku!' } },
      { ask: { en: 'What helps you see in a dark room?', sw: 'Nini kinakusaidia kuona chumba chenye giza?' }, options: ['ruler', 'pillow', 'lamp'], right: 2, praise: { en: 'A lamp gives light!', sw: 'Taa inatoa mwanga!' } },
    ],
    words: { morning: { en: 'Morning', sw: 'Asubuhi' }, midnight: { en: 'Midnight', sw: 'Usiku wa manane' }, evening: { en: 'Evening', sw: 'Jioni' }, noon: { en: 'Noon', sw: 'Mchana' }, night: { en: 'Night', sw: 'Usiku' }, ruler: { en: 'Ruler', sw: 'Rula' }, pillow: { en: 'Pillow', sw: 'Mto' }, lamp: { en: 'Lamp', sw: 'Taa' } },
    thanks: { en: 'You know day and night!', sw: 'Unajua mchana na usiku!' },
  },
};

const STORY_WORDS = {
  wellDone: { en: ['Well done!', 'Great!', 'Yes!'], sw: ['Hongera!', 'Vizuri sana!', 'Safi!'] },
  tryAgain: { en: 'Not that one. Listen again.', sw: 'Sio hiyo. Sikiliza tena.' },
  myApp: { en: 'You made an app! Tap play to show your family.', sw: 'Umetengeneza app! Bonyeza cheza uwaonyeshe familia yako.' },
  numbers: { en: ['one', 'two', 'three', 'four', 'five'], sw: ['moja', 'mbili', 'tatu', 'nne', 'tano'] },
};

function appBuilderEarly(body, project, saved, persist) {
  const story = EARLY_STORIES[project.id];
  const child = Store.active() || {};
  const age = child.birth ? ageYears(child.birth) : 5;
  const words = age >= 5;
  let lang = story.english ? 'en' : (saved && saved.storyLang) || child.storyLang || 'sw';
  const L = v => (v && (v[lang] || v.en)) || '';
  const say = (text, after) => { try { speak(text, lang); } catch {} if (after) setTimeout(after, Math.min(4200, 900 + String(text).length * 55)); };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const big = (key, cls = '') => story.type === 'order' && WASH_SCENES[key] ? `<div class="st-scene ${cls}">${WASH_SCENES[key]}</div>` : `<div class="st-scene st-pic ${cls}">${earlyPicture(key)}</div>`;
  const friendImg = (size, cls = '') => `<img class="st-friend ${cls}" src="img/safari/${story.friend}.webp" alt="" width="${size}" height="${size}">`;
  const keep = extra => persist(Object.assign({}, saved || {}, { storyLang: lang }, extra || {}));

  function frame(inner, { dots = 0, at = 0 } = {}) {
    body.innerHTML = `<div class="st">
      <div class="st-top">
        ${dots ? `<div class="st-dots">${Array.from({ length: dots }, (_, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('')}</div>` : '<span></span>'}
        <button class="st-round" id="st-say" aria-label="Listen again">${icon('volume', 24)}</button>
      </div>${inner}</div>`;
  }

  /* ---------- Start: the friend asks for help ---------- */
  function start() {
    frame(`<div class="st-hello">${friendImg(220, 'st-bounce')}<div class="st-bubble">${icon('volume', 22)}</div></div>
      ${story.english ? '' : `<div class="st-lang" role="group" aria-label="Voice language"><button class="${lang === 'sw' ? 'on' : ''}" data-lang="sw">Kiswahili</button><button class="${lang === 'en' ? 'on' : ''}" data-lang="en">English</button></div>`}
      <button class="st-go" id="st-go" aria-label="Start">${icon('play', 44)}</button>`);
    const hello = () => say(L(story.hello));
    hello();
    $('#st-say', body).onclick = hello;
    $('.st-hello', body).onclick = hello;
    $$('[data-lang]', body).forEach(b => b.onclick = () => { lang = b.dataset.lang; keep(); try { const c = Store.active(); if (c) { c.storyLang = lang; Store.saveChild(c); } } catch {} start(); });
    $('#st-go', body).onclick = () => { Sfx.tap(); story.type === 'order' ? order(0) : story.type === 'count' ? count(0, 0) : choose(0); };
  }

  /* ---------- Order: one step at a time, pick the right picture ---------- */
  function order(k) {
    const steps = story.steps;
    if (k >= steps.length) return finish();
    const s = steps[k];
    const others = shuffle(steps.map((_, i) => i).filter(i => i !== k)).slice(0, age <= 4 ? 1 : 2);
    const opts = shuffle([k, ...others]);
    const key = i => steps[i].scene || steps[i].pic;
    frame(`<div class="st-ask">${friendImg(70)}<span>${icon('volume', 18)}</span></div>
      <div class="st-opts n${opts.length}">${opts.map(i => `<button class="st-opt" data-i="${i}" aria-label="${esc(L(steps[i].word))}">${big(key(i), 'still')}${words ? `<b>${esc(L(steps[i].word))}</b>` : ''}</button>`).join('')}</div>`, { dots: steps.length, at: k });
    const ask = () => say(L(s.say));
    ask();
    $('#st-say', body).onclick = ask;
    $('.st-ask', body).onclick = ask;
    $$('.st-opt', body).forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i);
      if (i !== k) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); Sfx.bad(); say(L(STORY_WORDS.tryAgain) + ' ' + L(s.say)); return; }
      Sfx.good();
      frame(`<div class="st-stage">${big(key(k), 'play')}${words ? `<b class="st-word">${esc(L(s.word))}</b>` : ''}</div>`, { dots: steps.length, at: k + 1 });
      /* Praise, let the picture play, then the next instruction ("Hongera! ... Sasa weka sabuni"). */
      say(pick(STORY_WORDS.wellDone[lang] || STORY_WORDS.wellDone.en));
      setTimeout(() => { if ($('.st-stage', body)) order(k + 1); }, 2800);
    });
  }

  /* ---------- Count: tap each thing, the number is said aloud ---------- */
  function count(c, n) {
    const group = story.counts[c];
    if (!group) return finish();
    const nums = STORY_WORDS.numbers[lang] || STORY_WORDS.numbers.en;
    frame(`<div class="st-ask">${friendImg(70)}<span>${icon('volume', 18)}</span></div>
      <div class="st-count">${Array.from({ length: group.n }, (_, i) => `<button class="st-thing${i < n ? ' in' : ''}" data-t="${i}" ${i < n ? 'disabled' : ''} aria-label="${esc(L(group.word))}">${earlyPicture(group.pic)}</button>`).join('')}</div>
      <div class="st-box"><b>${n}</b>${words ? `<small>${esc(L(group.word))}</small>` : ''}</div>`, { dots: story.counts.length, at: c });
    const ask = () => say(L(group.say));
    if (n === 0) ask();
    $('#st-say', body).onclick = ask;
    $$('.st-thing:not([disabled])', body).forEach(b => b.onclick = () => {
      b.classList.add('in'); b.disabled = true; Sfx.tap();
      const now = n + 1;
      say(nums[now - 1] || String(now));
      setTimeout(() => (now === group.n ? (Sfx.good(), say(pick(STORY_WORDS.wellDone[lang] || STORY_WORDS.wellDone.en), () => count(c + 1, 0))) : count(c, now)), 450);
    });
  }

  /* ---------- Choose: listen, then tap the right big picture ---------- */
  function choose(r) {
    const round = story.rounds[r];
    if (!round) return finish();
    const word = k => (story.words && story.words[k] ? L(story.words[k]) : k);
    frame(`<div class="st-ask">${friendImg(70)}<span>${icon('volume', 18)}</span></div>
      ${round.show ? big(round.show, 'st-show') : ''}
      <div class="st-opts n${round.options.length}${round.show ? ' small' : ''}">${round.options.map((o, i) => `<button class="st-opt" data-o="${i}" aria-label="${esc(word(o))}">${big(o, 'still')}${words ? `<b>${esc(word(o))}</b>` : ''}</button>`).join('')}</div>`, { dots: story.rounds.length, at: r });
    const ask = () => say(L(round.ask));
    ask();
    $('#st-say', body).onclick = ask;
    $('.st-ask', body).onclick = ask;
    $$('.st-opt', body).forEach(b => b.onclick = () => {
      const i = Number(b.dataset.o);
      if (i !== round.right) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); Sfx.bad(); say(L(STORY_WORDS.tryAgain) + ' ' + L(round.ask)); return; }
      Sfx.good(); b.classList.add('yes');
      $$('.st-opt', body).forEach(x => { x.disabled = true; });
      say(L(round.praise), () => choose(r + 1));
    });
  }

  /* ---------- Finish: thanks, stars, and the child's app ---------- */
  function finish() {
    const first = !(saved && saved.storyDone);
    saved = Object.assign({}, saved || {}, { storyDone: true, storyLang: lang, plays: ((saved && saved.plays) || 0) + 1 });
    persist(saved);
    if (first) { try { const c = Store.active(); if (c) { c.stars = (c.stars || 0) + 3; Store.saveChild(c); } } catch {} try { markMission('lesson'); } catch {} }
    frame(`<div class="st-end">${friendImg(200, 'st-jump')}
        <div class="st-stars">${icon('star', 40)}${icon('star', 48)}${icon('star', 40)}</div>
        <div class="st-end-btns">
          <button class="st-round big" id="st-film" aria-label="Play my app">${icon('play', 34)}</button>
          <button class="st-round big ghost" id="st-again" aria-label="Start again">${icon('repeat', 30)}</button>
        </div></div>`);
    const end = () => say(L(story.thanks) + ' ' + L(STORY_WORDS.myApp));
    end();
    $('#st-say', body).onclick = end;
    $('#st-again', body).onclick = () => start();
    $('#st-film', body).onclick = () => film(0);
  }

  /* ---------- The child's app: a little film of the steps ---------- */
  function film(k) {
    const items = story.type === 'order' ? story.steps.map(s => ({ key: s.scene || s.pic, say: s.say, word: s.word }))
      : story.type === 'count' ? story.counts.map(g => ({ key: g.pic, say: { en: String(g.n) + ' ' + (g.word.en || ''), sw: (g.word.sw || '') + ' ' + ((STORY_WORDS.numbers.sw[g.n - 1]) || g.n) }, word: g.word }))
        : story.rounds.map(r => ({ key: r.options[r.right], say: r.praise, word: story.words && story.words[r.options[r.right]] }));
    if (k >= items.length) return finish();
    const it = items[k];
    frame(`<div class="st-film">${big(it.key, 'play')}${words && it.word ? `<b class="st-word">${esc(L(it.word))}</b>` : ''}</div>`, { dots: items.length, at: k });
    $('#st-say', body).onclick = () => say(L(it.say));
    say(L(it.say), () => { if (body.isConnected && $('.st-film', body)) film(k + 1); });
  }

  start();
}
