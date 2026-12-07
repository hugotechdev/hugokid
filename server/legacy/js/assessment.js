var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const Assessment = (() => {
  const levels = ["Baby Class", "Middle Class", "Pre-Unit", ...Array.from({ length: 7 }, (_, i) => "Standard " + (i + 1))];
  const earlyTopics = ["Colors", "Shapes", "Counting", "Letters", "Sounds", "Simple vocabulary"];
  const option = (label, visual = {}) => __spreadValues({ label: String(label) }, visual);
  const question = (topic, subject, prompt, choices, answer, visual = false) => ({ topic, subject, prompt, choices, answer: String(answer), visual });
  const early = Array.from({ length: 3 }, (_, level) => {
    const colorSets = [["Red", "Blue", "Yellow"], ["Green", "Orange", "Purple"], ["Brown", "Black", "Pink"]];
    const shapeSets = [["Circle", "Square", "Triangle"], ["Rectangle", "Triangle", "Circle"], ["Square", "Rectangle", "Triangle"]];
    const letters = [["A", "B", "M"], ["C", "T", "S"], ["D", "G", "P"]];
    const words = [["Mango", "Banana", "Orange"], ["Dog", "Cat", "Giraffe"], ["Tree", "Fish", "Car"]];
    const sounds = [["Moon", "Sun", "Fish"], ["Boat", "Cat", "Dog"], ["Map", "Pen", "Cup"]];
    const pool = [];
    for (let index = 0; index < 3; index++) {
      const color = colorSets[level][index];
      pool.push(question("Colors", "math", "Tap " + color.toLowerCase() + ".", colorSets[level].map((label) => option(label, { color: label.toLowerCase() })), color, true));
      const shape = shapeSets[level][index];
      pool.push(question("Shapes", "math", "Tap the " + shape.toLowerCase() + ".", shapeSets[level].map((label) => option(label, { shape: label })), shape, true));
      const count = level + index + 1;
      pool.push(question("Counting", "math", "Tap the group with " + count + " balls.", [count, count + 1, count + 2].map((n) => option(n, { dots: n })), count, true));
      const letter = letters[level][index];
      pool.push(question("Letters", "read", "Tap the letter " + letter + ".", letters[level].map((label) => option(label)), letter));
      const word = sounds[level][index];
      pool.push(question("Sounds", "read", "Listen to “" + word.toLowerCase() + "”. Tap its first letter.", sounds[level].map((value) => option(value[0])), word[0]));
      const picture = words[level][index];
      pool.push(question("Simple vocabulary", "read", "Tap the " + picture.toLowerCase() + ".", words[level].map((label) => option(label, { picture: label })), picture, true));
    }
    return pool;
  });
  const literacy = [
    [
      ["Word building", "Join c, a and t. What word do they make?", "cat", "cap", "bat"],
      ["Word building", "Join s, u and n. What word do they make?", "sun", "sit", "run"],
      ["Simple sentences", "“The dog ran.” Which word names the animal?", "dog", "ran", "the"],
      ["Simple sentences", "“Asha has a bag.” What does Asha have?", "a bag", "a pen", "a cup"],
      ["Letter order", "Which letter comes after B?", "C", "A", "D"]
    ],
    [
      ["Sentence reading", "“Juma put the cup on the table.” Where is the cup?", "on the table", "in the bag", "under the bed"],
      ["Sentence order", "Choose the sentence that starts with the person doing the action.", "Asha reads a book.", "Reads book Asha.", "Book a reads Asha."],
      ["Word spelling", "Which word is spelled correctly?", "plant", "palnt", "plnat"],
      ["Instructions", "“Put the pencil in the box.” What goes in the box?", "the pencil", "the box", "the book"],
      ["Sentence reading", "“Neema washed the cup, then dried it.” What did she do first?", "washed the cup", "dried the cup", "filled the cup"]
    ],
    [
      ["Action words", "“Pendo opens the window.” Which word shows the action?", "opens", "Pendo", "window"],
      ["Description", "“A red kite flew above the tree.” What colour was the kite?", "red", "blue", "green"],
      ["Simple questions", "Which sentence asks where something is?", "Where is the book?", "The book is here.", "Open the book."],
      ["Reading a short text", "“Musa carried a bag and a bottle to school.” What did Musa carry?", "a bag and a bottle", "a bag and a ball", "a bottle and a pencil"],
      ["Reading a short text", "“Asha walked to the shop on Monday.” When did she go?", "on Monday", "on Friday", "on Sunday"]
    ],
    [
      ["Time and verbs", "Choose the verb that completes “Yesterday I ___ to school.”", "walked", "walking", "walks"],
      ["Instructions", "“First rinse the cup. Then fill it.” What should you do second?", "fill the cup", "rinse the cup", "dry the cup"],
      ["Pronouns", "“Asha picked up the ruler. She used it to measure the page.” What does “it” mean?", "the ruler", "the page", "Asha"],
      ["Description", "“A tiny bird sat near the gate.” Which word describes the bird?", "tiny", "gate", "sat"],
      ["Cause and effect", "“The rain stopped, so the children went outside.” Why did they go outside?", "the rain had stopped", "they needed umbrellas", "the gate was closed"]
    ],
    [
      ["Meaning in context", "“Only one chair was vacant. No one was sitting on it.” What does “vacant” mean?", "empty", "broken", "heavy"],
      ["Sequence", "“After folding the paper, Musa drew a line along the fold.” What happened first?", "he folded the paper", "he drew the line", "he painted the paper"],
      ["Main idea", "“Families brought seedlings. Pupils planted them and agreed to water them.” What is the main idea?", "people planted and cared for seedlings", "families bought new books", "pupils measured the school gate"],
      ["Time and verbs", "Choose the verb that completes “By lunchtime, we had ___ the work.”", "finished", "finish", "finishing"],
      ["Reason and evidence", "“The library was closed because the shelves were being repaired.” Why was it closed?", "the shelves needed repairs", "the books were all borrowed", "the librarian was on a trip"]
    ],
    [
      ["Inference", "“Juma returned with muddy shoes and a wet coat.” What is most likely?", "he had been outside in wet weather", "he had just baked bread", "he had been asleep"],
      ["Connect ideas", "Choose the best joining word. “The road was busy, ___ we waited before crossing.”", "so", "unless", "although"],
      ["Summary", "“The group checked the broken handle, found a replacement and fixed it.” Which summary fits?", "the group repaired the handle", "the group made a new door", "the group sold the handle"],
      ["Purpose", "A notice says “Please return borrowed books by Friday.” What is its purpose?", "to remind readers about a deadline", "to tell a story about Friday", "to describe the cover of a book"],
      ["Evidence", "Which sentence directly supports “The shop opened late”?", "The sign said it opened at noon instead of nine.", "The shop sold fruit.", "The shop was painted green."]
    ],
    [
      ["Fact and opinion", "Which statement expresses an opinion?", "This is the nicest park in town.", "The park has two gates.", "The park opens at eight."],
      ["Compare claims", "One report gives daily rainfall measurements. Another says the month “felt rainy”. Which offers stronger evidence?", "the report with measurements", "the report about feelings", "both offer the same evidence"],
      ["Linking ideas", "Which word completes “The path was steep. ___, the group reached the top.”?", "However", "For example", "Before"],
      ["Infer a purpose", "A notice lists three ways families can save water. Why was it written?", "to help people reduce water use", "to tell a story about a river", "to announce a football match"],
      ["Summarise a change", "“At first, pupils fetched water daily. After a tank was fitted, they used stored rainwater.” What changed?", "they began using rainwater from a tank", "they stopped collecting water because it never rained", "they moved the school"]
    ]
  ];
  function maths(grade, index) {
    const n = index + 2;
    let values;
    switch (grade) {
      case 1:
        values = [["Number order", "What comes after " + (10 + n) + "?", 11 + n], ["Addition within 99", "What is " + (20 + n) + " + 6?", 26 + n], ["Place value", "What number has " + n + " tens and 2 ones?", 10 * n + 2]];
        break;
      case 2:
        values = [["Three-digit addition", "What is " + (120 + 10 * n) + " + 43?", 163 + 10 * n], ["Equal grouping", "What is " + n + " × 4?", 4 * n], ["Equal sharing", "Share " + 6 * n + " equally among " + n + " children. How many each?", 6]];
        break;
      case 3:
        values = [["Whole number operations", "What is " + 240 * n + " − 120?", 240 * n - 120], ["Whole number operations", "What is " + 12 * n + " × 4?", 48 * n], ["Length measurement", "How many centimetres are in " + n + " metres?", 100 * n]];
        break;
      case 4:
        values = [["Division", "What is " + 12 * n + " ÷ 4?", 3 * n], ["Length conversion", "How many millimetres are in " + n + " centimetres?", 10 * n], ["Perimeter", "A rectangle is " + n + " cm long and 3 cm wide. What is its perimeter in centimetres?", 2 * n + 6]];
        break;
      case 5:
        values = [["Fraction addition", "What is " + n + "/12 + 1/6? Give the numerator when the denominator is 12.", n + 2], ["Simple equations", "If 4x = " + 4 * n + ", what is x?", n], ["Percentage conversion", "What is " + (n / 10).toFixed(1) + " as a percentage? Choose the number before the percent sign.", 10 * n]];
        break;
      case 6:
        values = [["Distance and time", "A cyclist travels " + 12 * n + " kilometres in " + n + " hours. How many hours would it take to travel " + 12 * (n + 1) + " kilometres at that speed?", n + 1], ["Volume", "A box is " + n + " cm long, 3 cm wide and 4 cm high. What is its volume in cubic centimetres?", 12 * n], ["Integer operations", "What is " + -4 * n + " + " + n + "?", -3 * n]];
        break;
      default:
        values = [["Percentages", "A bag costs " + 2e3 * n + " shillings. Its price is reduced by 10%. What is the new price?", 1800 * n], ["Rates", "A bus travels " + 60 * n + " kilometres in " + n + " hours at a steady speed. How many kilometres does it travel in one hour?", 60], ["Simple equations", "If 3x + 5 = " + (3 * n + 5) + ", what is x?", n]];
    }
    return values.map(([topic, prompt, answer]) => question(topic, "math", prompt, [answer, answer + 1, answer + 2].map((label) => option(label)), answer));
  }
  const pools = early.concat(literacy.map((rows, i) => {
    const seen = /* @__PURE__ */ new Set();
    const items = [
      ...Array.from({ length: 5 }, (_, index) => maths(i + 1, index)).flat(),
      ...rows.map(([topic, prompt, answer, ...wrong]) => question(topic, "read", prompt, [answer, ...wrong].map((label) => option(label)), answer))
    ];
    return items.filter((item) => !seen.has(item.prompt) && seen.add(item.prompt));
  })).map((pool, tier) => pool.map((item, index) => __spreadProps(__spreadValues({}, item), { tier, id: tier + ":" + index })));
  function startingPoint({ age, grade } = {}) {
    var _a;
    const ageTier = Number.isFinite(age) ? Math.max(0, Math.min(9, Math.floor(age) - 3)) : null;
    const name = String(grade || "").toLowerCase().trim();
    const match = /^(?:darasa\s+la|standard|grade|class|year)\s+([1-7])$/.exec(name);
    const earlyClass = /baby class|sijaanza|not yet|preschool/.test(name) ? 0 : /middle class/.test(name) ? 1 : /pre[ -]?unit|kindergarten|awali|pre[ -]?primary/.test(name) ? 2 : null;
    const declared = match ? Number(match[1]) + 2 : earlyClass;
    const earlyOnly = earlyClass !== null || ageTier !== null && ageTier < 3 || declared === null && ageTier === null;
    const lo = earlyOnly ? 0 : 3, hi = earlyOnly ? 2 : 9;
    const cap = (n) => Math.max(lo, Math.min(hi, n));
    const compatibleClass = declared !== null && declared >= lo && declared <= hi ? declared : null;
    const classFloor = compatibleClass === null ? lo : Math.max(lo, compatibleClass - 1);
    const classCeiling = compatibleClass === null ? hi : Math.min(hi, compatibleClass + 1);
    const anchor = cap(Math.max(classFloor, compatibleClass !== null && ageTier !== null ? Math.min(compatibleClass, ageTier) : (_a = compatibleClass != null ? compatibleClass : ageTier) != null ? _a : 0));
    const upper = Math.min(classCeiling, anchor + 1, ageTier === null ? hi : Math.max(anchor, ageTier + 1));
    const profileReview = !earlyOnly && ageTier !== null && compatibleClass !== null && ageTier < compatibleClass - 1;
    return { anchor, lower: Math.max(classFloor, anchor - 1), upper, early: earlyOnly, total: earlyOnly ? 6 : 8, profileReview };
  }
  function create(profile) {
    const range = startingPoint(profile);
    if (range.profileReview) throw new Error("Assessment profile needs review");
    const attempts = [];
    let tier = range.anchor, streak = 0, current = null;
    const pickNext = (random = Math.random) => {
      if (current || attempts.length >= range.total) return current;
      const seen = new Set(attempts.map((attempt) => attempt.id));
      const usedTopics = new Set(attempts.map((attempt) => attempt.topic));
      const subject = attempts.length % 2 ? "read" : "math";
      const available = pools[tier].filter((item) => !seen.has(item.id) && (range.early || item.subject === subject));
      const fresh = available.filter((item) => !usedTopics.has(item.topic));
      const candidates = fresh.length ? fresh : available;
      if (!candidates.length) throw new Error("Assessment question pool is empty");
      current = candidates[Math.floor(random() * candidates.length)];
      return current;
    };
    function answer(id, choice) {
      if (!current || current.id !== id || !current.choices.some((option2) => option2.label === choice)) return false;
      const correct = choice === current.answer;
      attempts.push({ id, tier, topic: current.topic, subject: current.subject, correct });
      current = null;
      if (!correct) {
        tier = Math.max(range.lower, tier - 1);
        streak = 0;
      } else if (++streak === 2) {
        tier = Math.min(range.upper, tier + 1);
        streak = 0;
      }
      return true;
    }
    function results() {
      const correctAt = (level) => attempts.filter((attempt) => attempt.tier === level && attempt.correct);
      const demonstrated = [range.upper, range.anchor, range.lower].find((level) => {
        const at = attempts.filter((attempt) => attempt.tier === level);
        const correct = correctAt(level);
        return correct.length >= 2 && correct.some((a) => a.subject === "math") && correct.some((a) => a.subject === "read") && correct.length / at.length >= 2 / 3;
      });
      const recommendation = demonstrated != null ? demonstrated : attempts.some((a) => !a.correct) ? range.lower : range.anchor;
      const support = attempts.filter((a) => a.tier === recommendation);
      const evidence = correctAt(recommendation);
      const coverage = ["read", "math"].filter((subject) => evidence.some((a) => a.subject === subject)).length / 2;
      const confidence = Math.round(100 * (attempts.length / range.total) * coverage * (evidence.length / Math.max(3, support.length)));
      const mode = recommendation === 0 ? "toddler" : recommendation <= 3 ? "beginner" : recommendation <= 6 ? "explorer" : "advanced";
      return {
        version: 2,
        level: recommendation,
        mode,
        confidence,
        read: Math.min(3, attempts.filter((a) => a.subject === "read" && a.correct).length),
        math: Math.min(3, attempts.filter((a) => a.subject === "math" && a.correct).length),
        distribution: attempts.reduce((counts, item) => __spreadProps(__spreadValues({}, counts), { [item.tier]: (counts[item.tier] || 0) + 1 }), {}),
        /* For the results screen and the parent: how many were right, and which topics need practice. */
        total: attempts.length,
        correct: attempts.filter((a) => a.correct).length,
        subjects: Object.fromEntries(["math", "read"].map((subject) => {
          const list = attempts.filter((a) => a.subject === subject);
          return [subject, { right: list.filter((a) => a.correct).length, total: list.length }];
        })),
        missed: [...new Set(attempts.filter((a) => !a.correct).map((a) => a.topic))],
        strong: [...new Set(attempts.filter((a) => a.correct).map((a) => a.topic))].filter((topic) => !attempts.some((a) => a.topic === topic && !a.correct)),
        expected: range.anchor
      };
    }
    return { range, attempts, pickNext, answer, results };
  }
  return { levels, earlyTopics, pools, startingPoint, create };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Assessment;
