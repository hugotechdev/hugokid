const CURRICULUM_DOMAINS = [
  ["math", "Mathematics", [
    ["number", "Number sense", "Compare numbers by place value. When counting a group, say one number for each object."],
    ["add", "Addition and subtraction", "Add to find a total. Subtract to find what is left or how far apart two numbers are."],
    ["multiply", "Equal groups and sharing", "Multiply the number of groups by the size of each group. Divide a total into equal groups to find each share."],
    ["fractions", "Fractions and measurement", "The bottom number of a fraction counts equal parts in a whole. Divide by it first, then multiply by the top number."]
  ]],
  ["english", "English", [
    ["sounds", "Letter sounds", "Listen for the beginning and ending sounds. The same letter or letter pair can make a sound in several words."],
    ["words", "Vocabulary and word classes", "A noun names something, a verb shows an action, and an adjective describes a noun."],
    ["sentences", "Grammar in context", "Check who does the action and when it happens. A singular subject and plural subject can take different verb forms."],
    ["meaning", "Meaning in context", "Use the other words in a sentence to work out the meaning of an unfamiliar word."]
  ]],
  ["science", "Science", [
    ["living", "Living things", "Living things need resources from their habitats. Look at what an animal eats and how it moves."],
    ["materials", "Materials and their properties", "Choose materials by their properties. For example, a transparent material lets you see through it."],
    ["habitats", "Habitats and adaptations", "An adaptation is a feature or behaviour that helps a living thing survive in its habitat."],
    ["investigate", "Scientific investigation", "Start with a question. Change one factor, keep other factors the same, and measure what happens."]
  ]],
  ["reading", "Reading", [
    ["details", "Find details", "Look back at the passage to check who, what, where and when."],
    ["sequence", "Read events in order", "Look for words such as first, next and after. Retell the steps in their original order."],
    ["inference", "Use clues to infer", "Combine a clue in the text with what you already know. Check that your answer fits the evidence."],
    ["summary", "Summarise the main idea", "A summary states what the whole passage is about. Leave out small details that do not change the meaning."]
  ]],
  ["writing", "Writing", [
    ["capitals", "Capitals and endings", "Start a sentence with a capital letter. Use a question mark for a direct question and a full stop for a statement."],
    ["order", "Build clear sentences", "In many English statements, the subject comes before the verb. Add details where they clearly describe the action."],
    ["connect", "Connect ideas", "Use and to add a related idea, but to contrast, because to give a reason, and so to show a result."],
    ["edit", "Edit a draft", "Read the draft slowly. Check spelling, capitals, punctuation, and whether each sentence says what you intend."]
  ]],
  ["knowledge", "General Knowledge", [
    ["everyday", "Everyday tools and places", "Match objects and places to what they help people do."],
    ["community", "Community and responsibility", "Think about who can help and what a responsible response would be."],
    ["tanzania", "Explore Tanzania", "Use names, locations and landmarks to explain where places are and what people can find there."],
    ["environment", "Care for shared places", "Keep shared places clean, save resources, and leave wildlife and habitats undisturbed."]
  ]]
];
const CurriculumContent = (() => {
  const examples = {
    math: ["The numbers 8, 9, 10 are in order. One more than 9 is 10.", "Asha has 7 oranges and gives away 2. Count back from 7 twice: 6, 5. She has 5.", "Three bags hold four beans each. Count 4 + 4 + 4 = 12.", "To find two thirds of 18, divide 18 by 3 to get 6. Two parts make 12."],
    english: ["“Sun” and “sand” both begin with the sound written as s.", "In “The little dog jumps”, dog names a thing, little describes it, and jumps tells what it does.", "“They swim every day” describes a habit. “Yesterday they swam” describes the past.", "“The crowded bus had no empty seats.” The clue “no empty seats” helps you understand crowded."],
    science: ["A cow is a living thing. It grows and needs water and food from its surroundings.", "A clear plastic cover is transparent. It lets you read the words beneath it.", "A duck uses its webbed feet to push against water when it swims.", "To compare melting in sun and shade, put equal ice cubes on similar plates and time how long each takes to melt."],
    reading: ["“Ali carried a red bag to school.” The place is school. The colour of the bag is red.", "“First Jo washed the cup. Then Jo filled it.” Washing happened before filling.", "“Ali put on a raincoat before leaving.” A likely inference is that Ali expected rain.", "If a text explains how a class planned, planted and cared for a garden, the main idea is how they grew the garden together."],
    writing: ["“Do you have a pencil?” starts with a capital D and ends with a question mark.", "Put the person before the action: change “ran Mari” to “Mari ran”.", "“The ball was wet, so Mari dried it.” The joining word so introduces the result.", "Edit “the cats runs” to “The cats run.” Capitalise the first letter and make the verb agree with cats."],
    knowledge: ["At a pharmacy, people can collect medicine and ask a pharmacist questions about it.", "If a public tap is broken, tell the adult responsible for the site so it can be repaired.", "Lake Nyasa lies along part of Tanzania’s southwestern border. A map helps you locate it.", "Carry a reusable water bottle and refill it from a safe source to reduce single-use waste."]
  };
  const skills = {};
  const pools = {};
  for (const [domain, , entries] of CURRICULUM_DOMAINS) {
    entries.forEach(([key, title, guide], index) => {
      const id = domain + "." + key;
      skills[id] = { id, domain, title, guide, example: examples[domain][index], stage: index, needs: index ? domain + "." + entries[index - 1][0] : null };
      pools[id] = [];
    });
  }
  const add = (id, text, answer, wrong, context = "", difficulty = 1) => {
    const pool = pools[id];
    const correct = String(answer);
    const choices = [...new Set(wrong.map(String))].filter((choice) => choice !== correct).slice(0, 3);
    if (choices.length < 2) throw new Error("Too few choices for " + id + ": " + text);
    pool.push({ id: id + ":" + (pool.length + 1), text, answer: correct, choices: [correct, ...choices], context, difficulty });
  };
  const numbers = (id, text, answer, spread, difficulty) => add(id, text, answer, [answer + spread, Math.max(0, answer - spread), answer + spread + 1], "", difficulty);
  for (let n = 1; n <= 16; n++) {
    const band = Math.floor((n - 1) / 4);
    const a = 1 + n, b = 2 + n * 3 % 11;
    const place = a * 10 + b % 10;
    numbers("math.number", "What number comes after " + n + "?", n + 1, 1, band);
    numbers("math.number", "What number comes just before " + (n + 2) + "?", n + 1, 1, band);
    numbers("math.number", "What number has " + a + " tens and " + b % 10 + " ones?", place, 10, Math.max(1, band));
    numbers("math.number", "Which number is greater than " + place + "?", place + 2, 1, Math.max(1, band));
    pools["math.number"][pools["math.number"].length - 1].choices = [String(place + 2), String(place), String(place - 1), String(place - 2)];
    numbers("math.add", "What is " + a + " + " + b + "?", a + b, 2, band);
    numbers("math.add", "What is " + (a + b) + " − " + a + "?", b, 1, band);
    numbers("math.add", "What number completes " + a + " + □ = " + (a + b) + "?", b, 2, band);
    numbers("math.add", "A basket has " + a + " mangoes. Someone adds " + b + " and shares 1. How many remain?", a + b - 1, 2, Math.max(1, band));
    const groups = 2 + n % 7, size = 2 + Math.floor(n / 2);
    numbers("math.multiply", "How many altogether in " + groups + " groups of " + size + "?", groups * size, groups, band);
    numbers("math.multiply", groups * size + " counters are shared equally among " + groups + " children. How many does each get?", size, 1, band);
    numbers("math.multiply", "How many groups of " + size + " can you make with " + groups * size + " counters?", groups, 1, band);
    numbers("math.multiply", "There are " + groups + " tables with " + size + " chairs at each. Add one more identical table. How many chairs are there now?", (groups + 1) * size, size, Math.max(1, band));
    const whole = 2 * (n + 2), thirds = 3 * (n + 2), quarters = 4 * (n + 2);
    numbers("math.fractions", "What is one half of " + whole + "?", whole / 2, 2, band);
    numbers("math.fractions", "What is one third of " + thirds + "?", thirds / 3, 2, band);
    numbers("math.fractions", "What is three quarters of " + quarters + "?", quarters / 4 * 3, 3, Math.max(1, band));
    numbers("math.fractions", "How many centimetres are in " + n + (n === 1 ? " metre?" : " metres?"), n * 100, 50, Math.max(1, band));
  }
  function table(id, source, prompts) {
    const rows = source.trim().split("\n").map((line) => line.trim().split("|"));
    rows.forEach((row, index) => prompts.forEach(([column, question, difficulty = 1]) => {
      const choices = rows.slice(index + 1).concat(rows.slice(0, index)).map((other) => other[column]);
      add(id, question(row), row[column], choices, "", difficulty);
    }));
  }
  const words = "\nant|a|t|an|insect|animal\nboat|b|t|a|transport|vehicle\ncloud|c|d|a|weather|sky\ndrum|d|m|a|music|instrument\negg|e|g|an|food|kitchen\nfish|f|sh|a|water|animal\ngoat|g|t|a|farm|animal\nhat|h|t|a|clothes|head\nink|i|k|an|writing|pen\njug|j|g|a|kitchen|container\nkite|k|t|a|play|wind\nleaf|l|f|a|plant|tree\nmoon|m|n|a|space|sky\nnest|n|st|a|birds|home\nowl|o|l|an|birds|animal\npeach|p|ch|a|fruit|food\nring|r|ng|a|jewellery|finger\nsock|s|ck|a|clothes|foot\ntent|t|t|a|camping|shelter\nvan|v|n|a|transport|vehicle\nweb|w|b|a|spider|trap\nzip|z|p|a|clothes|fastener\nchimp|ch|mp|a|forest|animal\nsheep|sh|p|a|farm|animal\nthumb|th|m|a|body|hand\nbench|b|ch|a|furniture|seat\nbrush|br|sh|a|cleaning|tool\ntrain|tr|n|a|transport|railway\nfrog|fr|g|a|pond|animal\nstamp|st|mp|a|post|mail";
  table("english.sounds", words, [
    [1, (r) => "Which letter or letter pair begins the written word “" + r[0] + "”?", 0],
    [2, (r) => "Which letter or letter group is at the end of “" + r[0] + "”?", 1]
  ]);
  const vocabulary = "\nriver|flows|wide|water|stream\ncandle|glows|bright|wax|light\nchef|cooks|busy|meal|kitchen\nbell|rings|loud|sound|chime\nhorse|gallops|strong|animal|foal\nbread|toasts|crisp|food|loaf\nsnail|crawls|slow|shell|slug\nkite|flies|colourful|toy|string\nrain|falls|heavy|weather|shower\ncart|rolls|wooden|vehicle|wagon\nflower|blooms|pink|plant|blossom\nice|melts|cold|frozen water|frost\nbird|sings|small|animal|sparrow\ndrum|beats|round|instrument|rhythm\nlemon|ripens|sour|fruit|lime\nclock|ticks|old|timepiece|watch\nlion|roars|fierce|predator|cub\nbus|stops|yellow|transport|coach\npencil|writes|sharp|tool|crayon\ndoor|opens|tall|entrance|gate\nblanket|covers|warm|bedding|quilt\nsoap|cleans|slippery|cleaner|foam\nboat|floats|light|vessel|canoe\nladder|leans|high|equipment|steps";
  table("english.words", vocabulary, [
    [1, (r) => "In “The " + r[2] + " " + r[0] + " " + r[1] + "”, which word is the verb?", 0],
    [2, (r) => "In “The " + r[2] + " " + r[0] + " " + r[1] + "”, which word describes the noun?", 1],
    [0, (r) => "In “The " + r[2] + " " + r[0] + " " + r[1] + "”, which word names the thing?", 0]
  ]);
  const verbs = "\nwalk|walks|walked|walking\nwash|washes|washed|washing\nmix|mixes|mixed|mixing\nplay|plays|played|playing\ndraw|draws|drew|drawing\nwrite|writes|wrote|writing\nbring|brings|brought|bringing\nsing|sings|sang|singing\njump|jumps|jumped|jumping\npaint|paints|painted|painting\neat|eats|ate|eating\ndrink|drinks|drank|drinking\ncarry|carries|carried|carrying\nwatch|watches|watched|watching\nclap|claps|clapped|clapping\nfold|folds|folded|folding\nbuild|builds|built|building\nrun|runs|ran|running\ntake|takes|took|taking\nswim|swims|swam|swimming".trim().split("\n").map((line) => line.split("|"));
  const V = (list, i) => list[i % list.length];
  verbs.forEach(([base, singular, past, ongoing], i) => {
    add("english.sentences", V(["Which form fits “Every day, she ___”?", "Choose the word: “Each morning, he ___.”", "Complete it: “My friend ___ every day.”", "Which word fits “Every week, Asha ___”?", "Complete it: “Grandfather ___ each evening.”"], i), singular, [base, past, ongoing], "Verb: " + base, 1);
    add("english.sentences", V(["Which form fits “Yesterday, they ___”?", "Complete it: “Last week, we ___.”", "Which word fits “Two days ago, I ___”?", "Choose the word: “Yesterday, Juma ___.”", "Complete it: “Last night, my sister ___.”"], i + 2), past, [base, singular, ongoing], "Verb: " + base, 2);
    add("english.sentences", V(["Which form fits “Right now, we are ___”?", "Complete it: “Look! She is ___.”", "Which word fits “At the moment, they are ___”?", "Choose the word: “Juma is ___ now.”", "Complete it: “Listen! The children are ___.”"], i + 4), ongoing, [base, singular, past], "Verb: " + base, 1);
  });
  const meanings = "\nenormous|very big|The enormous box was too big to fit through the door.|tiny\nsilent|making no sound|The silent room was so quiet that we could hear a pin fall.|noisy\nswift|very fast|The swift runner reached the tree before anyone else.|slow\nfragile|easily broken|We wrapped the fragile cup because it could break easily.|sturdy\ndamp|slightly wet|The damp towel still held a little water.|dry\nbrave|showing courage|The brave girl spoke even though she felt afraid.|afraid\nstale|no longer fresh|The stale bread had been on the shelf for days.|fresh\nscarce|hard to find|Water became scarce and there was very little to share.|plentiful\ntidy|neat and organised|After everything was put away, the room looked tidy.|messy\neager|keen to begin|The eager children could hardly wait to start.|reluctant\nrough|not smooth|The rough rock felt bumpy under my hand.|smooth\ndim|not very bright|The dim lamp gave only a little light.|bright\nnarrow|not wide|Only one person could fit along the narrow path.|wide\npatient|able to wait calmly|She stayed patient while she waited quietly for her turn.|impatient\nvacant|empty or available|We chose the vacant seat because nobody was sitting there.|occupied\ngentle|careful and soft|Use a gentle touch so you do not hurt the chick.|harsh\nportable|easy to carry|The portable lamp was light enough to take outside.|fixed\nbrief|lasting a short time|The brief rain shower ended after only a minute.|long\ncommon|often seen|The bird is common here and we see it almost every morning.|rare\nslippery|hard to grip|The slippery floor made our shoes slide.|grippy\nsturdy|strong and firm|The sturdy shelf held the heavy books without bending.|weak\ngenerous|ready to share|Our generous neighbour gave fruit to everyone.|selfish\npolite|showing good manners|The polite visitor said please and thank you.|rude\nancient|very old|The ancient pot had been buried for hundreds of years.|modern\nuneven|not level|On the uneven ground, one side of the table stood higher.|level\nordinary|usual or familiar|This was an ordinary day, just like most days.|unusual";
  table("english.meaning", meanings, [
    [1, (r) => "What does “" + r[0] + "” mean in this sentence? " + r[2], 1],
    [3, (r) => "Which word is closest to the opposite of “" + r[0] + "”?", 2]
  ]);
  const animals = "\ngiraffe|leaves from trees|savanna|long neck|walks\nzebra|grass|open grassland|black and white stripes|runs\ntilapia|algae and small organisms|fresh water|gills|swims\nchicken|seeds and insects|farmyard|comb on its head|scratches the ground\nfrog|small insects|pond edge|long back legs|jumps\nlion|meat|open plains|retractable claws|stalks\nhoneybee|nectar and pollen|flower-rich areas|pollen baskets|flies\nearthworm|decaying plant matter|moist soil|segmented body|burrows\nsea turtle|food that varies by species|ocean and nesting beaches|flippers|paddles\ncamel|dry shrubs|desert|fat-storing hump|walks on wide feet\npenguin|fish and krill|cold coast|waterproof feathers|dives\nwoodpecker|insects under bark|woodland|strong pointed beak|climbs tree trunks\ncrocodile|fish and other animals|rivers and lakes|eyes high on its head|glides just below the surface\nbat|insects or fruit, depending on species|caves or trees|wings made of skin|flies at dusk\nelephant|grass, leaves and bark|savanna and woodland|flexible trunk|walks in herds";
  table("science.living", animals, [[1, (r) => "What can a " + r[0] + " eat?", 0], [2, (r) => "Where could you observe a " + r[0] + "?", 0], [3, (r) => "Which body feature describes a " + r[0] + "?", 1], [4, (r) => "Which movement or behaviour fits a " + r[0] + "?", 1]]);
  table("science.habitats", animals, [
    [0, (r) => "Which animal can you identify from this clue: " + r[3] + "?", 0],
    [0, (r) => "Which animal typically lives in " + r[2] + " and eats " + r[1] + "?", 1],
    [0, (r) => "A ranger observes an animal that " + r[4] + ". It has " + r[3] + ". What did the ranger see?", 2],
    [3, (r) => "A " + r[0] + " lives around " + r[2] + ". Which trait could help identify it during a habitat survey?", 3]
  ]);
  const materials = "\nglass|transparent|a window pane|a glass jar|can break into sharp pieces\nrubber|elastic|a stretch band|a rubber eraser|returns towards its original shape\nsteel|strong under load|a bridge beam|a steel spoon|can be recycled as metal\ncotton|absorbent|a towel|a cotton shirt|holds water in its fibres\naluminium|light for a metal|a light can|aluminium foil|can be rolled into a thin sheet\nwax|repels water|a coating on paper|a candle|softens when warmed\nclay|mouldable when wet|a sculpted pot|a lump of wet clay|hardens when fired\nwood|has a grain|a wooden stool|a plank|can be cut along its grain\ncork|floats in water|a fishing float|a cork stopper|contains tiny air-filled cells\nwool|traps warmth|a warm jumper|a wool scarf|traps pockets of air\nsandpaper|abrasive|smoothing rough wood|a sanding sheet|wears away raised material\ncardboard|foldable|a carton|a cardboard box|can lose stiffness when soaked\nsponge|compressible|wiping up a spill|a kitchen sponge|releases water when squeezed\ngraphite|leaves a grey mark|a pencil core|a graphite rod|has layers that slide\nconcrete|hard after setting|a building foundation|a paving slab|sets after being mixed with water";
  table("science.materials", materials, [
    [1, (r) => "Which property is especially useful when using " + r[0] + " for " + r[2] + "?", 0],
    [0, (r) => "What material would you pick for " + r[2] + " if it must be " + r[1] + "?", 1],
    [2, (r) => "Which is a common use for " + r[0] + "?", 1],
    [4, (r) => "Which statement describes " + r[3] + "?", 2]
  ]);
  const investigations = "\nwater and seed growth|amount of water|seed type and soil|height of seedlings after one week|a ruler\nlight and bean growth|hours of light|water and seed type|new leaves after one week|a tally sheet\nramp and rolling time|ramp steepness|the ball and ramp length|seconds to reach the end|a stopwatch\npaper and absorption|paper type|size of the paper pieces|millilitres soaked up|a measuring cup\nsalt and dissolving|water temperature|salt amount and amount of stirring|seconds until the salt is no longer visible|a timer\nwind and drying|fan speed|size and initial wetness of cloth|change in cloth mass over ten minutes|scales\nstring and pendulums|string length|the weight on the string|swings completed in thirty seconds|a stopwatch and tally sheet\nwheels and a cart|wheel size|the cart body and load|distance a cart goes after the same push|a measuring tape\nsound and cups|cup material|cup size and tapping strength|sound level at a fixed distance|a sound level meter\nshade and temperature|amount of shade|container type and starting temperature|water temperature after half an hour|a thermometer\nsoil and drainage|soil type|soil volume and amount of water poured|volume of water that drains out|a graduated jug\nstretch and loads|mass of the load|the elastic band|change in the length of the band|a ruler marked in millimetres\nmagnets and distance|distance from the magnet|the magnet and type of clips|number of clips picked up|a ruler and a tally sheet\nwater and sponges|sponge type|dry size and dipping time|change in sponge mass|a kitchen scale\nshade and evaporation|time spent in sunlight|dish size and starting water volume|water remaining at the end|a graduated cylinder";
  table("science.investigate", investigations, [
    [1, (r) => "What should you change when investigating " + r[0] + "?", 1],
    [2, (r) => "What should you keep the same when investigating " + r[0] + "?", 2],
    [3, (r) => "Which observation best measures the outcome in an investigation of " + r[0] + "?", 2],
    [4, (r) => "Which tool is best suited to measuring " + r[3] + "?", 3]
  ]);
  const reading = "\nAsha|a school garden|a dry seed bed|collected water|watered the seed bed|new seedlings appeared a week later\nBaraka|a football field|a loose goal net|found a length of rope|tied the loose net|the ball stayed inside the goal\nNeema|a library|books left on a table|checked the shelf labels|put the books in order|the next class found the books easily\nJuma|a market|a basket with a broken handle|asked for strong string|repaired the handle|the basket could be carried again\nZawadi|a playground|litter near a swing|put on gloves|collected the litter with an adult|the path was clear again\nImani|a bus stop|a timetable wet from rain|found a dry copy indoors|placed it under a clear cover|travellers could read the times again\nMusa|a kitchen|a missing measuring cup|asked where it had been washed|looked at the drying rack|the recipe could continue\nNia|a classroom|an empty pencil pot|checked the supply box|sharpened spare pencils|everyone had something to write with\nAmina|a workshop|a stool with a rough edge|asked an adult for sandpaper|smoothed the rough area with help|the edge no longer scratched\nTunu|a beach|a plastic bag caught on a branch|told a beach cleaner|helped put the bag in a bin|the bag did not blow into the sea\nPendo|a music room|a drum with a loose strap|found a spare strap|attached the new strap|the drum could be carried safely\nSalma|a community hall|a sign that pointed the wrong way|asked where the meeting was|turned the sign towards the right door|visitors found the meeting room\nFuraha|a school office|an envelope without a name|asked who should receive it|wrote the name on the envelope|the letter reached the right person\nDaudi|a tree nursery|a pot with no label|asked what seed was planted|made a new label|the group could identify the plant\nLulu|a canteen|a pile of mixed cups|sorted the cups by size|placed each group on a shelf|the cook could count the cups\nSaidi|a shop entrance|a mat folded at the corner|warned the shopkeeper|flattened the corner with help|people could walk in safely\nFarida|a reading corner|a book with loose pages|told the teacher|moved the book to the repair shelf|the pages did not get lost\nMwajuma|a courtyard|a watering can with a blocked spout|asked an adult to check it|rinsed the spout after it was cleared|water flowed easily again\nDoto|a sports store|a ball with very little air|found the pump|filled the ball with air|the ball bounced again\nBahati|a meeting room|a clock that had stopped|asked an adult for a battery|checked the clock after the battery was replaced|the clock showed the time again\nRehema|a footpath|a fallen branch across the path|asked a caretaker for help|showed the caretaker where it was|people could use the path again\nSwalehe|a craft table|a set of paints without lids|looked for matching lids|covered the paint pots|the paints stayed wet\nTatu|a fruit stall|a torn paper bag|told the stall holder|put the fruit in a stronger bag|the fruit could be taken home safely\nSelemani|an art room|a photograph that had fallen|found the right frame|put the photograph back with help|the display was complete again\nSara|a bicycle shed|a bicycle with a flat tyre|told an adult|brought the bicycle pump|the wheel could be tested again\nUpendo|a farm gate|a gate latch stuck with mud|asked the farmer for help|cleaned the outside of the latch|the gate could close\nYusufu|a computer room|a blank monitor|told the teacher|checked the power switch with permission|the screen lit up\nWema|a flower shop|a wilted bunch of flowers|checked the water level|placed the stems in fresh water|the flowers stood upright later\nDina|an outdoor stage|programmes blowing away|asked for a paperweight|stacked the programmes under the weight|visitors could pick up a copy\nNasra|a school corridor|a poster falling from a wall|fetched new tape|secured the top corners|the notice stayed in place".trim().split("\n").map((line) => line.split("|"));
  const passage = (r) => r[0] + " went to " + r[1] + " and noticed " + r[2] + ". First, " + r[0] + " " + r[3] + ". Next, " + r[0] + " " + r[4] + ". In the end, " + r[5] + ".";
  reading.forEach((r, i) => {
    const other = [1, 2, 3].map((n) => reading[(i + n) % reading.length]);
    const ask = (id, text, j, diff) => add("reading." + id, text, r[j], other.map((row) => row[j]), passage(r), diff);
    ask("details", V(["Where did the events take place?", "Where was " + r[0] + "?", "Which place is the passage about?", "Where did " + r[0] + " notice the problem?", "Where does the passage happen?"], i), 1, 0);
    ask("details", V(["Who is the main person in this passage?", "Who is this passage about?", "Who solved the problem?", "Who noticed " + r[2] + "?", "Who helped in this passage?"], i + 1), 0, 0);
    ask("sequence", "What did " + r[0] + " do first after noticing the problem?", 3, 1);
    add("reading.sequence", "What did " + r[0] + " do after they " + r[3] + "?", r[4], [r[3], other[0][4], other[1][3]], passage(r), 1);
    ask("inference", V(["What evidence shows that the problem was solved?", "How do we know the problem was fixed?", "Which detail shows that it worked?", "What shows the plan was a success?", "Which sentence proves things were better in the end?"], i), 5, 2);
    ask("inference", "Which clue explains why " + r[0] + " took action?", 2, 2);
    const mainIdea = (row) => row[0] + " took steps to help with " + row[2] + ".";
    add("reading.summary", V(["Which sentence best summarises the whole passage?", "Which sentence tells the main idea?", "What is the passage mostly about?", "Which summary fits best?", "Which sentence gives the gist of the passage?"], i), mainIdea(r), other.map(mainIdea), passage(r), 3);
    add("reading.summary", V(["Which heading best captures the problem that was solved?", "Which title fits this passage best?", "Choose the best title for the passage.", "Which heading would you give this passage?", "Which title tells what the passage is about?"], i + 2), "Solving the problem of " + r[2], ["Visiting " + r[1], "Things to do after school", "Choosing a new place to visit"], passage(r), 3);
  });
  const people = ["Asha", "Baraka", "Neema", "Juma", "Zawadi", "Imani", "Musa", "Nia", "Amina", "Tunu", "Pendo", "Salma", "Furaha", "Daudi", "Lulu", "Saidi", "Farida", "Doto", "Bahati", "Rehema"];
  const sentences = [
    "carries a lantern",
    "brings a basket",
    "draws a bird",
    "paints a wall",
    "mixes a drink",
    "reads a note",
    "waves goodbye",
    "opens a gate",
    "folds a shirt",
    "washes a plate",
    "feeds a goat",
    "holds a drum",
    "rides a bicycle",
    "plants a seed",
    "ties a knot",
    "finds a button",
    "plays a tune",
    "packs a bag",
    "rolls a ball",
    "buys a mango"
  ];
  people.forEach((name, i) => {
    const sentence = name + " " + sentences[i] + ".";
    const lower = name.toLowerCase() + " " + sentences[i];
    const item = sentences[i].split(" ");
    const question = "Did " + name + " " + verbs[i][0] + "?";
    add("writing.capitals", V(["Which statement uses a capital letter and a full stop correctly?", "Which sentence is written correctly?", "Which one starts with a capital and ends with a full stop?", "Choose the sentence with correct punctuation."], i), sentence, [lower + ".", sentence.slice(0, -1) + "?", lower + "!"], lower, 0);
    add("writing.capitals", V(["Which direct question is punctuated correctly?", "Which question is written correctly?", "Choose the question with the right punctuation.", "Which one is a correctly written question?"], i + 1), question, [question.slice(0, -1) + ".", question.toLowerCase(), question.slice(0, -1) + ","], "did " + name.toLowerCase() + " " + verbs[i][0], 1);
    add("writing.capitals", V(["Which name is written correctly in a sentence?", "How should the name be written?", "Which spelling of the name uses capitals correctly?", "Fix the name. Which one is right?"], i + 2), name, [name.toLowerCase(), name.toUpperCase(), name[0] + name.slice(1).toUpperCase()], "Please give this note to " + name.toLowerCase() + ".", 0);
    const objects = item.slice(1).join(" ");
    add("writing.order", V(["Choose the complete statement that uses the words in a clear order.", "Put the words in order. Which sentence is right?", "Which sentence has the words in the right order?", "Which order of words makes sense?"], i), sentence, [objects + " " + item[0] + " " + name + ".", item[0] + " " + name + " " + objects + ".", name + " " + objects + " " + item[0] + "."], "Words: " + objects + " / " + name + " / " + item[0], 0);
    add("writing.order", V(["Choose the phrase with the describing word in the usual position.", "Where does “small” go? Choose the right phrase.", "Which phrase sounds right in English?", "Which phrase puts the describing word in the right place?"], i + 1), "the small " + objects.split(" ").slice(-1)[0], ["small the " + objects.split(" ").slice(-1)[0], "the " + objects.split(" ").slice(-1)[0] + " small", "small " + objects.split(" ").slice(-1)[0] + " the"], "Put “the”, “small” and the object in order. Object: " + objects, 1);
    add("writing.order", V(["Which group of words can stand alone as a statement?", "Which one is a full sentence?", "Which group of words makes a complete sentence?", "Which one could be a sentence on its own?"], i + 2), sentence, [objects + ".", "When " + sentence, "Beside " + objects + "."], "Write about " + name + " and " + objects + ".", 1);
    const wrongVerb = verbs[i][0];
    add("writing.edit", V(["Which edit fixes the missing capital letter?", "Fix the draft. Which sentence has the capital letter?", "Which version of the draft is correct?", "Correct the sentence. Which one is right?", "Which edit adds the capital letter it needs?"], i), sentence, [lower + ".", lower + "!", lower + "?"], lower + ".", 1);
    add("writing.edit", V(["Which edit changes the draft into a correctly punctuated question?", "Turn the draft into a question. Which is right?", "Which edit makes the draft a proper question?", "How should the question be written?", "Fix the question. Which version is correct?"], i + 2), question, [question.slice(0, -1) + ".", question.toLowerCase(), question.slice(0, -1) + "!"], "Draft: " + question.slice(0, -1), 1);
    add("writing.edit", V(["Choose the verb form that agrees with the subject in the draft.", "Which verb fixes the draft?", "Which word should fill the gap?", "Correct the verb. Which form is right?"], i), verbs[i][1], [wrongVerb, verbs[i][2], verbs[i][3]], "Draft: Every morning, " + name + " ___ before breakfast. Verb: " + wrongVerb, 2);
  });
  const connections = "\nThe bucket was full|the handle did not break|but\nWe took the path by the river|the main road was closed|because\nThe bell rang|the class went inside|so\nAsha brought pencils|Juma brought erasers|and\nThe picture was colourful|it was difficult to see from far away|but\nThe team took a rest|everyone was tired|because\nThe wind became stronger|we held the kite string tightly|so\nNeema read a story|her brother drew a picture|and\nThe shoes looked clean|the soles were muddy|but\nWe waited in the shade|the sun was very hot|because\nThe tap was left running|the caretaker turned it off|so\nMusa swept the floor|Pendo wiped the table|and\nThe room was small|everyone fitted inside|but\nThe shop closed early|the owner had an appointment|because\nThe road was wet|we walked slowly|so\nThe boat carried baskets|the cart carried sacks|and\nThe bag was light|it could hold many books|but\nThe class worked quietly|another class was taking a test|because\nThe lamp ran out of power|we replaced the batteries|so\nSalma washed the apples|Lulu shared them|and".trim().split("\n").map((row) => row.split("|"));
  const relations = { and: "Add a related idea", but: "Show a contrast", because: "Give a reason", so: "Show a result" };
  connections.forEach(([a, b, c]) => {
    const options = Object.keys(relations).filter((x) => x !== c);
    add("writing.connect", "Which joining word gives this sentence its intended meaning: " + relations[c].toLowerCase() + "?", c, options, a + " ___ " + b + ".", 1);
    add("writing.connect", "What does “" + c + "” do in this sentence?", relations[c], options.map((x) => relations[x]), a + " " + c + " " + b + ".", 2);
    add("writing.connect", "Which joining word would change the relationship from “" + relations[c].toLowerCase() + "” to “" + relations[options[1]].toLowerCase() + "”?", options[1], [c, options[0], options[2]], a + " ___ " + b + ".", 3);
  });
  const everyday = "\nlibrary|borrow a book|librarian|library card\nclinic|get help for an illness|nurse|appointment slip\nmarket|buy vegetables|stall holder|shopping basket\npost office|send a letter|postal clerk|stamp\nfire station|respond to fires|firefighter|fire hose\nbus station|board a bus for another town|driver|bus ticket\ngarage|repair a car|mechanic|spanner\nschool|attend a lesson|teacher|exercise book\nfarm|grow food crops|farmer|hoe\nmuseum|learn about historical objects|guide|exhibit label\nbakery|make bread to sell|baker|baking tray\ntailor shop|have a shirt altered|tailor|measuring tape\nbarber shop|get a haircut|barber|clippers\nrecycling centre|sort recyclable waste|recycling worker|sorting bin\nbank|deposit savings|bank teller|deposit slip";
  table("knowledge.everyday", everyday, [[1, (r) => "What can a person do at a " + r[0] + "?", 0], [0, (r) => "Where would you most likely go to " + r[1] + "?", 0], [2, (r) => "Who normally helps someone to " + r[1] + "?", 1], [3, (r) => "Which item is most directly linked to the task “" + r[1] + "”?", 1]]);
  const community = "\na new child cannot find their classroom|ask the teacher and show the child where to go|A new pupil needs directions|a teacher|help them get to class\nthe school path is blocked by a heavy branch|keep children clear and tell the caretaker|Something is blocking a school path|a school caretaker|keep the path safe\none player never gets a turn|agree on a fair turn-taking order|Everyone should get a turn|the group of players|share the chance to play\na friend left a bag on the bus|tell a trusted adult and contact the bus operator|A bag was left on a bus|the bus operator|recover lost property\na team needs to clean up after an event|ask who will collect and who will sort the waste|The hall needs cleaning after our event|the event organisers|share the work fairly\na classmate is being teased repeatedly|tell a trusted adult and include the classmate|Someone keeps teasing a pupil|a trusted teacher|help the child get support\nthe queue is crowded and someone is pushing|give others space and wait for your turn|People are crowding in the queue|someone supervising the queue|prevent more pushing\npeople cannot find a meeting hall|put up a clear sign after checking the venue|Visitors need directions to the hall|a venue organiser|help visitors find the meeting\nthe class has two ideas for a project|listen to both ideas and take a fair vote|The class needs to choose a project|a class representative|make a decision fairly\na family member is late to collect you|stay with a trusted adult at the agreed place|My ride has not arrived|a designated school staff member|stay where a trusted adult can find you\nlibrary books were mixed up after an activity|check the labels with the librarian before filing them|These books need to be put back|the librarian|keep books easy to find\nthe football pitch has a broken fence|stay clear and tell the grounds manager|Part of the fence is broken|the grounds manager|get the damaged area repaired\na stallholder gives you too much change|explain the mistake and give back the extra money|I think I received too much change|the stallholder|return money honestly\ntwo neighbours disagree about noise|talk calmly with a responsible adult about quieter times|We need to agree on quieter times|a trusted adult in the community|find a respectful compromise\nthe class has supplies for fewer pupils than planned|count the supplies and organise sharing in pairs|There are too few supplies for everyone|the class teacher|make sure every pupil can participate";
  table("knowledge.community", community, [
    [1, (r) => "What is a helpful response when " + r[0] + "?", 0],
    [2, (r) => "What could you tell someone when " + r[0] + "?", 1],
    [3, (r) => "Who could help most directly when " + r[0] + "?", 1],
    [4, (r) => "When " + r[0] + ", why would you " + r[1] + "?", 2]
  ]);
  const places = "\nDodoma|central Tanzania|national capital|Parliament\nDar es Salaam|Indian Ocean coast|large commercial city|major seaport\nUnguja|Zanzibar archipelago|largest island of Zanzibar|Stone Town\nPemba|north of Unguja|Zanzibar island famous for cloves|clove farms\nKilimanjaro|northeastern Tanzania|highest mountain in Africa|Uhuru Peak\nSerengeti|northern Tanzania|national park known for migration|migrating wildebeest\nNgorongoro|northern highlands|conservation area with a large caldera|Ngorongoro Crater\nBagamoyo|coast north of Dar es Salaam|historic coastal town|Kaole ruins\nMwanza|southern shore of Lake Victoria|lakeside city known for rock formations|Bismarck Rock\nKigoma|eastern shore of Lake Tanganyika|town close to Ujiji|Lake Tanganyika port\nGombe|western Tanzania near Kigoma|national park known for chimpanzees|chimpanzee research\nMikumi|inland in the Morogoro Region|national park with a broad floodplain|Mkata floodplain\nTanga|northern coast near Kenya|coastal city near Amboni|Amboni Caves\nIringa|southern highlands|city near Isimila|Isimila Stone Age site\nKilwa Kisiwani|off the southern coast|island with Swahili trading ruins|Great Mosque ruins";
  table("knowledge.tanzania", places, [
    [1, (r) => "Where in Tanzania would you look for " + r[0] + "?", 0],
    [0, (r) => "Which place is a " + r[2] + "?", 1],
    [3, (r) => "Which feature is associated with " + r[0] + "?", 2],
    [0, (r) => "Where would you travel to see " + r[3] + "?", 2]
  ]);
  const environment = "\na dripping tap|water waste|tell an adult it needs fixing|save water\na lamp on in an empty room|unneeded electricity use|switch it off if it is safe|save electricity\nplastic bottles on a beach|plastic entering the ocean|join a clean-up with an adult|protect sea animals\na nest on a low branch|disturbance to nesting birds|look quietly from a distance|keep the nest undisturbed\nsoil washing off a garden bed|soil erosion|grow suitable ground cover|hold the soil in place\nan old notebook with blank pages|wasted paper|use its clean blank pages for drafts|use less new paper\na path beside a river|damage from walking on plants|stay on the marked path|protect plants along the river\nan oily spill by a drain|water pollution|tell an adult before anything reaches the drain|keep oil out of the water\nfood scraps after a meal|avoidable landfill waste|put suitable scraps in a compost bin|return nutrients to soil\na broken glass bottle outside|risk of cuts|keep children away and get an adult|prevent injuries\nloud music near a wildlife hide|animals being frightened|turn off the music and listen quietly|reduce disturbance to wildlife\nsmoke from burning rubbish|dirty air|report it to a responsible adult|protect the air people breathe\na cracked reusable cup|sharp edges and leaking|ask an adult to replace or recycle it safely|prevent cuts and spills\nan animal crossing sign|wildlife road danger|remind a driver to slow down|reduce risk to crossing animals\na pile of sorted paper|paper being mixed with other waste|take it to a suitable recycling point|make it easier to recycle the paper";
  table("knowledge.environment", environment, [
    [1, (r) => "Which problem is most directly associated with " + r[0] + "?", 1],
    [2, (r) => "What is one responsible response to " + r[0] + "?", 1],
    [3, (r) => "What is a benefit when people " + r[2] + "?", 2],
    [0, (r) => "Which situation is an example of " + r[1] + "?", 2]
  ]);
  const earlyTexts = /* @__PURE__ */ new Set();
  const E = (id, text, answer, wrong, frame = id) => {
    if (earlyTexts.has(text)) return;
    const choices = [...new Set(wrong.map(String))].filter((w) => w !== String(answer));
    if (choices.length < 2) return;
    earlyTexts.add(text);
    add(id, text, answer, choices, "", -1);
    pools[id][pools[id].length - 1].frame = frame;
  };
  const low = (w) => w.toLowerCase();
  const rot = (list, i, n = 2, avoid = []) => {
    const out = [];
    for (let k = 1; out.length < n && k <= list.length * 2; k++) {
      const x = list[(i + k * 3) % list.length];
      if (!out.includes(x) && !avoid.includes(x)) out.push(x);
    }
    return out;
  };
  const MASS = /* @__PURE__ */ new Set(["sand", "salt", "sugar", "bread", "soap", "sweets", "water", "milk", "rice", "flour", "oil", "tea"]);
  const a_ = (w) => (MASS.has(low(w)) ? "some " : /^[aeiou]/i.test(w) ? "an " : "a ") + low(w);
  const NUM = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const COUNTABLE = [
    ["ball", "balls"],
    ["mango", "mangoes"],
    ["banana", "bananas"],
    ["orange", "oranges"],
    ["apple", "apples"],
    ["car", "cars"],
    ["book", "books"],
    ["tomato", "tomatoes"],
    ["carrot", "carrots"],
    ["pen", "pens"],
    ["tree", "trees"],
    ["house", "houses"],
    ["avocado", "avocados"],
    ["pineapple", "pineapples"],
    ["sweet", "sweets"],
    ["onion", "onions"],
    ["lime", "limes"]
  ];
  const SMALL = COUNTABLE.filter(([w]) => !["tree", "house"].includes(w));
  const EDIBLE = COUNTABLE.filter(([w]) => ["mango", "banana", "orange", "apple", "tomato", "carrot", "avocado", "sweet", "pineapple"].includes(w));
  const cnt = (n, [one, many]) => NUM[n - 1] + " " + (n === 1 ? one : many);
  const near = (n) => [n + 1 <= 10 ? n + 1 : n - 2, n - 1 >= 1 ? n - 1 : n + 2].filter((x) => x !== n && x >= 1);
  const KIDS = [
    ["Asha", "her"],
    ["Juma", "him"],
    ["Neema", "her"],
    ["Baraka", "him"],
    ["Zawadi", "her"],
    ["Musa", "him"],
    ["Rehema", "her"],
    ["Amani", "him"],
    ["Halima", "her"],
    ["Daudi", "him"],
    ["Imani", "her"],
    ["Salim", "him"]
  ];
  const FAM = ["Mother", "Father", "Brother", "Sister", "Grandmother", "Grandfather"];
  const FRU = ["Mango", "Banana", "Orange", "Pineapple", "Watermelon", "Avocado", "Apple", "Lime"];
  const VEG = ["Tomato", "Carrot", "Onion"];
  const FOOD = ["Bread", "Rice", "Milk", "Tea", "Water", "Sugar", "Salt", "Flour", "Oil"];
  const THG = ["Ball", "Book", "Car", "Pen", "House", "Tree", "Sun", "School", "Soap", "Sand"];
  const BODY = ["Head", "Hand", "Leg", "Eye", "Nose", "Mouth"];
  const COL = ["Red", "Blue", "Yellow", "Green", "Purple", "Black", "White"];
  const FARM = ["Cow", "Goat", "Sheep", "Donkey", "Chicken"];
  const HOME = ["Cat", "Dog"];
  const WILD = ["Lion", "Elephant", "Giraffe", "Zebra", "Rhino", "Buffalo", "Cheetah", "Leopard", "Hyena", "Warthog", "Ostrich", "Meerkat", "Hippo", "Crocodile", "Flamingo", "Baboon", "Camel"];
  const SEA = ["Fish", "Dolphin", "Whale", "Octopus", "Turtle", "Jellyfish", "Seahorse"];
  const ANI = [...HOME, ...FARM, ...WILD, ...SEA, "Bird", "Parrot", "Chameleon", "Penguin"];
  const NOT_ALIVE = ["Ball", "Book", "Car", "Pen", "House", "Bread", "Soap", "Sand", "Salt", "Sugar", "Sweets"];
  NUM.slice(0, 6).forEach((n, i) => E("math.number", "Count the balls. Tap ".concat(low(n), "."), n, [NUM[(i + 1) % 6], NUM[(i + 3) % 6]], "count-balls"));
  const countFrames = [
    (c) => "Tap ".concat(low(c), "."),
    (c) => "Where are ".concat(low(c), "?"),
    (c) => "Find the picture with ".concat(low(c), "."),
    (c) => "Nuru wants ".concat(low(c), ". Which picture is right?"),
    (c) => "Can you find ".concat(low(c), "?"),
    (c) => "Show me ".concat(low(c), "."),
    (c) => "Which basket has ".concat(low(c), "?"),
    (c) => "Point to ".concat(low(c), "."),
    (c) => "Mum asks for ".concat(low(c), ". Tap them.")
  ];
  for (let i = 0; i < 54; i++) {
    const obj = COUNTABLE[i * 5 % COUNTABLE.length], n = 1 + (i * 7 + Math.floor(i / 6)) % 6;
    let f = i % countFrames.length;
    if ((f === 6 || f === 8) && !EDIBLE.includes(obj)) f = i % 6;
    E("math.number", countFrames[f](cnt(n, obj)), cnt(n, obj), near(n).map((m) => cnt(m, obj)), "count-" + f);
  }
  const addPairs = [[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 3], [2, 4], [4, 2], [1, 5], [5, 1]];
  const addFrames = [
    (a, b, o) => "".concat(cnt(a, o), " and ").concat(low(NUM[b - 1]), " more. How many ").concat(o[1], " now?"),
    (a, b, o, k) => "".concat(k[0], " has ").concat(low(cnt(a, o)), ". Mum gives ").concat(k[1], " ").concat(low(NUM[b - 1]), " more. How many ").concat(o[1], " now?"),
    (a, b, o, k) => "There ".concat(a === 1 ? "is" : "are", " ").concat(low(cnt(a, o)), " on the table. ").concat(k[0], " puts ").concat(low(NUM[b - 1]), " more. How many ").concat(o[1], " are there?"),
    (a, b, o) => "".concat(cnt(a, o), " in one hand and ").concat(low(cnt(b, o)), " in the other. How many ").concat(o[1], " in all?"),
    (a, b, o, k) => "".concat(k[0], " finds ").concat(low(cnt(a, o)), ", then ").concat(low(NUM[b - 1]), " more. How many ").concat(o[1], " did ").concat(k[1] === "her" ? "she" : "he", " find?")
  ];
  addPairs.forEach(([a, b], i) => {
    const o = SMALL[(i * 3 + 1) % SMALL.length], k = KIDS[i % KIDS.length], f = i % addFrames.length;
    E("math.add", addFrames[f](a, b, o, k), cnt(a + b, o), near(a + b).map((m) => cnt(m, o)), "add-" + f);
  });
  const takePairs = [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [5, 2], [4, 3], [6, 1], [5, 3], [6, 2], [6, 3]];
  const takeFrames = [
    (a, b, o, k) => "There are ".concat(low(cnt(a, o)), ". ").concat(k[0], " eats ").concat(low(NUM[b - 1]), ". How many are left?"),
    (a, b, o) => "".concat(cnt(a, o), ". Take away ").concat(low(NUM[b - 1]), ". How many ").concat(o[1], " are left?"),
    (a, b, o, k) => "".concat(k[0], " had ").concat(low(cnt(a, o)), " and gave ").concat(low(NUM[b - 1]), " to a friend. How many ").concat(o[1], " are left?"),
    (a, b, o) => "".concat(cnt(a, o), " were in the basket. ").concat(NUM[b - 1], " fell out. How many are still in the basket?")
  ];
  takePairs.forEach(([a, b], i) => {
    const o = EDIBLE[i * 2 % EDIBLE.length], k = KIDS[(i + 5) % KIDS.length], f = i % takeFrames.length;
    E("math.add", takeFrames[f](a, b, o, k), cnt(a - b, o), near(a - b).map((m) => cnt(m, o)), "take-" + f);
  });
  [[2, 1], [3, 1], [2, 2], [4, 1], [5, 1], [3, 2], [2, 3], [6, 1]].forEach(([g, e], i) => {
    const o = EDIBLE[i * 3 % EDIBLE.length];
    E("math.multiply", "".concat(NUM[g - 1], " plates. Each plate has ").concat(low(cnt(e, o)), ". How many ").concat(o[1], " altogether?"), cnt(g * e, o), near(g * e).map((m) => cnt(m, o)), "groups-plates");
  });
  [2, 4, 6].forEach((n, i) => {
    const o = EDIBLE[i + 2];
    E("math.multiply", "Share ".concat(low(cnt(n, o)), " between two friends. How many does each friend get?"), cnt(n / 2, o), near(n / 2).map((m) => cnt(m, o)), "share");
  });
  [2, 3, 4, 5].forEach((n, i) => {
    const o = COUNTABLE[[0, 6, 9, 1][i]];
    E("math.multiply", "".concat(NUM[n - 1], " children each need one ").concat(o[0], ". How many ").concat(o[1], " do we need?"), cnt(n, o), near(n).map((m) => cnt(m, o)), "one-each");
  });
  [["Cat", 2], ["Dog", 2], ["Cow", 2], ["Bird", 2]].forEach(([an, g], i) => E("math.multiply", "A ".concat(low(an), " has two eyes. How many eyes do ").concat(low(NUM[g - 1]), " ").concat(low(an), "s have?"), NUM[g * 2 - 1], [NUM[g * 2 - 2], NUM[g * 2]], "eyes"));
  [[2, 2], [3, 2], [2, 3]].forEach(([g, e], i) => {
    const o = COUNTABLE[[6, 9, 1][i]];
    E("math.multiply", "Put ".concat(low(cnt(e, o)), " in each bag. There are ").concat(low(NUM[g - 1]), " bags. How many ").concat(o[1], "?"), cnt(g * e, o), near(g * e).map((m) => cnt(m, o)), "bags");
  });
  E("math.multiply", "A chicken has two legs. How many legs do two chickens have?", "Four", ["Two", "Three"]);
  E("math.multiply", "Two hands. Each hand holds one mango. How many mangoes?", "Two mangoes", ["One mango", "Three mangoes"]);
  const SIZE = ["Whale", "Elephant", "Hippo", "Rhino", "Giraffe", "Buffalo", "Camel", "Cow", "Zebra", "Lion", "Donkey", "Goat", "Dog", "Cat", "Chicken", "Bird"];
  for (let i = 0; i < 12; i++) {
    const t = [SIZE[i % SIZE.length], SIZE[(i + 5) % SIZE.length], SIZE[(i + 11) % SIZE.length]].sort((x, y) => SIZE.indexOf(x) - SIZE.indexOf(y));
    if (new Set(t).size < 3) continue;
    if (i % 2) E("math.fractions", "Which is the smallest: ".concat(a_(t[0]), ", ").concat(a_(t[1]), " or ").concat(a_(t[2]), "?"), t[2], [t[0], t[1]], "smallest");
    else E("math.fractions", "Which is the biggest: ".concat(a_(t[2]), ", ").concat(a_(t[0]), " or ").concat(a_(t[1]), "?"), t[0], [t[1], t[2]], "biggest");
  }
  [
    ["Which animal is the tallest?", "Giraffe", ["Cat", "Chicken"]],
    ["Which fruit is the biggest?", "Watermelon", ["Lime", "Mango"]],
    ["Which fruit is the smallest?", "Lime", ["Watermelon", "Pineapple"]],
    ["Which one is the biggest thing?", "House", ["Ball", "Pen"]],
    ["Which is taller, a tree or a pen?", "Tree", ["Pen", "Ball"]],
    ["Which runs fastest?", "Cheetah", ["Turtle", "Hippo"]],
    ["Which is the slowest animal?", "Turtle", ["Cheetah", "Zebra"]],
    ["Which is the heaviest?", "Elephant", ["Cat", "Bird"]],
    ["Which is the longest fruit?", "Banana", ["Orange", "Apple"]],
    ["Which person is the oldest?", "Grandfather", ["Brother", "Sister"]]
  ].forEach(([t, a, w], i) => E("math.fractions", t, a, w, "size-" + i % 3));
  const moreFrames = [
    [(o) => "Which plate has the most ".concat(o, "?"), "max"],
    [(o) => "Which plate has the fewest ".concat(o, "?"), "min"],
    [(o) => "Which basket has the most ".concat(o, "?"), "max"],
    [(o) => "Which box has the fewest ".concat(o, "?"), "min"],
    [(o) => "Tap the group with the most ".concat(o, "."), "max"],
    [(o) => "Tap the group with the fewest ".concat(o, "."), "min"]
  ];
  for (let i = 0; i < 18; i++) {
    const o = COUNTABLE[(i * 7 + 2) % COUNTABLE.length], base = 1 + i % 3, set = [base, base + 2, base + 4].map((n) => Math.min(n, 9));
    const [t, m] = moreFrames[i % moreFrames.length], ans = m === "max" ? Math.max(...set) : Math.min(...set);
    E("math.fractions", t(o[1]), cnt(ans, o), set.filter((n) => n !== ans).map((n) => cnt(n, o)), "compare-" + i % moreFrames.length);
  }
  const HAVE = ["Ball", "Book", "Pen", "Mango", "Banana", "Orange", "Car", "Apple", "Bread", "Avocado", "Pineapple", "Carrot"];
  KIDS.forEach(([name], i) => {
    const t = HAVE[i % HAVE.length];
    const frames = ["".concat(name, " has ").concat(a_(t), ". What does ").concat(name, " have?"), "Grandmother gives ".concat(name, " ").concat(a_(t), ". What does ").concat(name, " get?"), "".concat(name, " carries ").concat(a_(t), " to school. What does ").concat(name, " carry?")];
    E("reading.details", frames[i % 3], t, rot(HAVE, i), "has-" + i % 3);
  });
  ["Lion", "Elephant", "Zebra", "Giraffe", "Cow", "Goat", "Hippo", "Buffalo", "Camel", "Donkey"].forEach((an, i) => {
    const frames = [
      "The ".concat(low(an), " drinks water at the river. Who drinks water?"),
      "The ".concat(low(an), " sleeps under a big tree. Who is sleeping?"),
      "Look! The ".concat(low(an), " is walking to the farm. Who is walking?"),
      "The ".concat(low(an), " is eating in the sun. Which animal is eating?"),
      "Nuru saw a ".concat(low(an), " today. What did Nuru see?")
    ];
    E("reading.details", frames[i % 5], an, rot(["Lion", "Elephant", "Zebra", "Giraffe", "Cow", "Goat", "Hippo", "Buffalo", "Camel", "Donkey", "Dog", "Cat"], i), "animal-" + i % 5);
  });
  [["Red", "car"], ["Blue", "ball"], ["Green", "book"], ["Yellow", "pen"], ["Purple", "bag"], ["White", "cup"], ["Black", "shoe"]].forEach(([c, t], i) => {
    const k = KIDS[i + 2][0];
    E("reading.details", i % 2 ? "".concat(k, " has a ").concat(low(c), " ").concat(t, ". What colour is the ").concat(t, "?") : "".concat(k, " sees a ").concat(low(c), " ").concat(t, ". What colour is it?"), c, rot(COL, i), "colour-detail-" + i % 2);
  });
  [["Mother", "rice"], ["Father", "tea"], ["Grandmother", "bread"], ["Sister", "mangoes"], ["Brother", "carrots"], ["Grandfather", "bananas"]].forEach(([f, food], i) => {
    const frames = ["".concat(f, " is cooking ").concat(food, ". Who is cooking?"), "".concat(f, " buys ").concat(food, " at the market. Who goes to the market?"), "".concat(f, " shares ").concat(food, " with us. Who shares?")];
    E("reading.details", frames[i % 3], f, rot(FAM, i), "family-" + i % 3);
  });
  [["Fish", "Water"], ["Bird", "Tree"], ["Cat", "House"], ["Camel", "Sand"], ["Children", "School"]].forEach(([who, place], i) => {
    E("reading.details", "The ".concat(low(who), " ").concat(who === "Children" ? "are" : "is", " in the ").concat(low(place), ". Where ").concat(who === "Children" ? "are they" : "is it", "?"), place, rot(["Water", "Tree", "House", "Sand", "School"], i), "where");
  });
  [[3, "mangoes"], [2, "bananas"], [4, "oranges"], [1, "apple"]].forEach(([n, w], i) => {
    const k = KIDS[i + 6][0], o = COUNTABLE.find((c) => c[1] === w || c[0] === w);
    E("reading.details", "".concat(k, " eats ").concat(low(NUM[n - 1]), " ").concat(w, ". How many ").concat(o[1], " does ").concat(k, " eat?"), cnt(n, o), near(n).map((m) => cnt(m, o)), "eat-count");
  });
  const VERB = ["runs", "jumps", "eats", "sleeps", "drinks", "swims", "walks", "sings"];
  for (let i = 0; i < 14; i++) {
    const pool = ["Cat", "Dog", "Cow", "Goat", "Lion", "Zebra", "Elephant", "Giraffe", "Hippo", "Donkey", "Sheep", "Chicken"];
    const x = pool[i % pool.length], y = pool[(i + 5) % pool.length], z = pool[(i + 8) % pool.length], v = VERB[i % VERB.length];
    const frames = [
      ["First the ".concat(low(x), " ").concat(v, ". Then the ").concat(low(y), " ").concat(v, ". Who ").concat(v, " first?"), x],
      ["First the ".concat(low(x), " ").concat(v, ". Then the ").concat(low(y), " ").concat(v, ". Who ").concat(v, " second?"), y],
      ["The ".concat(low(x), " ").concat(v, " first, the ").concat(low(y), " ").concat(v, " next. Who comes next?"), y],
      ["The ".concat(low(y), " ").concat(v, " after the ").concat(low(x), ". Who ").concat(v, " first?"), x]
    ];
    const [t, ans] = frames[i % 4];
    E("reading.sequence", t, ans, [x, y, z].filter((w) => w !== ans), "order-" + i % 4);
  }
  for (let i = 0; i < 8; i++) {
    const [k, p] = KIDS[i * 5 % KIDS.length], f1 = FRU[i % FRU.length], f2 = FRU[(i + 3) % FRU.length], f3 = FRU[(i + 5) % FRU.length];
    const s = p === "her" ? "she" : "he";
    const frames = [
      ["".concat(k, " eats ").concat(a_(f1), ", then ").concat(a_(f2), ". What does ").concat(s, " eat last?"), f2],
      ["".concat(k, " eats ").concat(a_(f1), " first and ").concat(a_(f2), " after. What does ").concat(s, " eat first?"), f1],
      ["".concat(k, " buys ").concat(a_(f1), ", then ").concat(a_(f2), ", then ").concat(a_(f3), ". What does ").concat(s, " buy last?"), f3],
      ["".concat(k, " picks ").concat(a_(f1), ", then ").concat(a_(f2), ", then ").concat(a_(f3), ". What comes first?"), f1]
    ];
    const [t, ans] = frames[i % 4];
    E("reading.sequence", t, ans, [f1, f2, f3].filter((w) => w !== ans).concat(f3 === ans ? [] : []), "fruit-order-" + i % 4);
  }
  [
    ["First we wash with soap. Then we eat bread. What do we use first?", "Soap", ["Bread", "Pen"]],
    ["Mum buys milk, then bread, then rice. What does she buy first?", "Milk", ["Bread", "Rice"]],
    ["We wake up, wash, then go to school. Where do we go last?", "School", ["House", "Tree"]],
    ["The sun comes up. Then we eat bread and drink tea. What comes up first?", "Sun", ["Bread", "Tea"]],
    ["First Dad reads a book. Then he writes with a pen. What does he use last?", "Pen", ["Book", "Ball"]],
    ["Asha plants a tree, then she gives it water. What does she give it after?", "Water", ["Tree", "Sand"]]
  ].forEach(([t, a, w], i) => E("reading.sequence", t, a, w, "day-order-" + i % 2));
  [
    ["moo", "Cow"],
    ["baa", "Sheep"],
    ["meh meh", "Goat"],
    ["hee-haw", "Donkey"],
    ["meow", "Cat"],
    ["woof woof", "Dog"],
    ["cluck cluck", "Chicken"],
    ["tweet tweet", "Bird"],
    ["roar", "Lion"],
    ["hee hee hee, in the night", "Hyena"]
  ].forEach(([snd, an], i) => {
    const frames = ["It says “".concat(snd, "”. Which animal is it?"), "Listen: “".concat(snd, "”. Who says that?"), "Who says “".concat(snd, "”?")];
    E("reading.inference", frames[i % 3], an, rot(["Cow", "Sheep", "Goat", "Donkey", "Cat", "Dog", "Chicken", "Bird", "Lion", "Hyena", "Zebra", "Fish"], i, 2, [an]), "sound-" + i % 3);
  });
  const RIDDLES = [
    ["It is long and yellow. We peel it.", "Banana", FRU],
    ["It is round, orange and full of juice.", "Orange", FRU],
    ["It is green outside and red inside.", "Watermelon", FRU],
    ["It has spiky leaves on top.", "Pineapple", FRU],
    ["It is sweet and yellow inside, with one big seed.", "Mango", FRU],
    ["It is soft and green with a big round seed.", "Avocado", FRU],
    ["It is small, green and very sour.", "Lime", FRU],
    ["It is red, round and crunchy.", "Apple", FRU],
    ["It is red and we cook it in the sauce.", "Tomato", [...VEG, ...FRU]],
    ["It is long and orange and grows under the ground.", "Carrot", [...VEG, ...FRU]],
    ["When we cut it, our eyes cry.", "Onion", [...VEG, ...FRU]],
    ["It is hot and bright in the sky.", "Sun", THG],
    ["It has pages with pictures and words.", "Book", THG],
    ["We write with it.", "Pen", THG],
    ["It is round and we kick it.", "Ball", THG],
    ["It has four wheels and goes “beep beep”.", "Car", THG],
    ["We sleep in it at night.", "House", THG],
    ["It is tall with green leaves and gives shade.", "Tree", THG],
    ["It makes bubbles when we wash.", "Soap", THG],
    ["It is white and comes from a cow.", "Milk", FOOD],
    ["We drink it when we are thirsty. It has no colour.", "Water", FOOD],
    ["It is sweet. We put it in tea.", "Sugar", FOOD],
    ["It makes food taste salty.", "Salt", FOOD],
    ["It is baked and we eat it with tea.", "Bread", FOOD],
    ["It has black and white stripes.", "Zebra", WILD],
    ["It has a very long neck.", "Giraffe", WILD],
    ["It has a long trunk and big ears.", "Elephant", WILD],
    ["It has sharp teeth and lives in the river.", "Crocodile", WILD],
    ["It has a hump and walks on sand.", "Camel", WILD],
    ["It is pink and stands on one leg.", "Flamingo", WILD],
    ["It is a big bird that runs fast but cannot fly.", "Ostrich", WILD],
    ["It is the fastest runner of all.", "Cheetah", WILD],
    ["It has eight long arms and lives in the sea.", "Octopus", SEA],
    ["It carries its house, a hard shell, on its back.", "Turtle", SEA],
    ["It has a horn on its nose.", "Rhino", WILD],
    ["It has a huge mouth and stays in the river all day.", "Hippo", WILD],
    ["It is the biggest animal in the sea.", "Whale", SEA],
    ["It can change its colour.", "Chameleon", ["Chameleon", "Lion", "Cow", "Dog"]],
    ["It is colourful and can talk like us.", "Parrot", ["Parrot", "Fish", "Goat", "Cow"]],
    ["It is black and white, swims well, but cannot fly.", "Penguin", ["Penguin", "Bird", "Zebra", "Cat"]],
    ["It is a big, spotted cat that climbs trees.", "Leopard", WILD]
  ];
  const THINGS_END = ["What is it?", "Guess! Which one is it?", "Tap the answer."], ANIMAL_END = ["Which animal is it?", "Guess the animal!", "Who is it?"];
  RIDDLES.forEach(([t, ans, list], i) => {
    const animal = ANI.includes(ans);
    E("reading.inference", t + " " + (animal ? ANIMAL_END : THINGS_END)[i % 3], ans, rot(list, i, 2, [ans]), "riddle-" + i % 3);
  });
  const STORIES = [
    ["The hippo swims in the river all day. The hippo is happy.", "Hippo", WILD],
    ["A little goat climbs a rock. It eats green grass.", "Goat", FARM],
    ["The dog runs to the gate. It waves its tail at Juma.", "Dog", [...HOME, ...FARM]],
    ["A big elephant sprays water on its back. Splash!", "Elephant", WILD],
    ["The cat drinks milk and then sleeps on the chair.", "Cat", [...HOME, ...FARM]],
    ["The zebra and her baby walk to the water.", "Zebra", WILD],
    ["A dolphin jumps out of the sea. It smiles at the boat.", "Dolphin", SEA],
    ["The flamingo stands in the lake on one pink leg.", "Flamingo", WILD],
    ["Grandmother tells a story under the mango tree.", "Grandmother", FAM],
    ["Father fixes the car and washes his hands.", "Father", FAM],
    ["My sister reads a book and draws a sun.", "Sister", FAM],
    ["Brother kicks the ball. Goal!", "Brother", FAM],
    ["The mango is yellow and sweet. We share it.", "Mango", FRU],
    ["The ball rolls down the hill and into the grass.", "Ball", THG],
    ["The sun comes up. The sky is bright and warm.", "Sun", THG],
    ["The tree grows tall. Birds sing in its branches.", "Tree", THG],
    ["The turtle walks slowly to the sea.", "Turtle", SEA],
    ["The camel carries water across the sand.", "Camel", WILD]
  ];
  const storyQ = ["Who is the story about?", "What is the story about?", "Which picture tells the story?", "Tap the picture for this story."];
  STORIES.forEach(([t, ans, list], i) => E("reading.summary", "Listen: ".concat(t, " ").concat(storyQ[i % 4]), ans, rot(list, i, 2, [ans]), "story-" + i % 4));
  const WORDS = [
    "Ball",
    "Book",
    "Banana",
    "Bread",
    "Car",
    "Cat",
    "Cow",
    "Carrot",
    "Camel",
    "Dog",
    "Donkey",
    "Dolphin",
    "Fish",
    "Father",
    "Goat",
    "Giraffe",
    "House",
    "Hand",
    "Hippo",
    "Lion",
    "Leg",
    "Lime",
    "Mango",
    "Milk",
    "Mouth",
    "Mother",
    "Nose",
    "Orange",
    "Onion",
    "Octopus",
    "Pen",
    "Parrot",
    "Pineapple",
    "Rice",
    "Rhino",
    "Sun",
    "Salt",
    "Soap",
    "Sheep",
    "Sand",
    "Tree",
    "Tea",
    "Tomato",
    "Turtle",
    "Water",
    "Whale",
    "Zebra",
    "Apple",
    "Avocado",
    "Eye",
    "Elephant"
  ];
  const first = (w) => w[0].toLowerCase();
  WORDS.forEach((w, i) => {
    const others = rot(WORDS, i * 2, 6).filter((x) => first(x) !== first(w)).slice(0, 2);
    const same = WORDS.filter((x) => x !== w && first(x) === first(w));
    const frames = [
      "Which picture starts with “".concat(first(w), "”?"),
      "Find a word that begins with the sound “".concat(first(w), "”."),
      same.length ? "Which one starts like “".concat(low(same[i % same.length]), "”?") : "Tap the picture that starts with “".concat(first(w), "”."),
      "Say it with Nuru: “".concat(first(w), ", ").concat(first(w), ", ").concat(low(w), "”. Tap ").concat(low(w), ".")
    ];
    E("english.sounds", frames[i % 4], w, others, "sound-" + i % 4);
  });
  const CATS = [
    ["animal", ANI],
    ["fruit", FRU],
    ["colour", COL],
    ["part of the body", BODY],
    ["person in a family", FAM],
    ["drink", ["Milk", "Tea", "Water"]],
    ["farm animal", FARM],
    ["sea animal", SEA],
    ["vegetable", VEG],
    ["wild animal", WILD.slice(0, 12)]
  ];
  const NOT_FOR = { "fruit": VEG, "sea animal": ["Penguin", "Turtle", "Hippo", "Crocodile", "Flamingo"], "wild animal": [...WILD, "Parrot", "Chameleon", "Penguin", "Bird", ...SEA], "farm animal": [...HOME, "Bird"], "vegetable": FRU, "drink": FOOD };
  const notIn = (list, c) => [...FRU, ...THG, ...BODY, ...FAM, ...COL, ...ANI, ...VEG, ...FOOD].filter((x) => !list.includes(x) && !(NOT_FOR[c] || []).includes(x));
  const catFrames = [(c) => "Tap the ".concat(c, "."), (c) => "Which one is ".concat(a_(c).replace(/^an? /, (m) => m), "?"), (c) => "Find the ".concat(c, "."), (c) => "Where is the ".concat(c, "?")];
  CATS.forEach(([c, list], ci) => catFrames.forEach((f, fi) => {
    const ans = list[(ci + fi * 3) % list.length], others = rot(notIn(list, c), ci * 7 + fi * 5, 2);
    E("english.words", f(c), ans, others, "category-" + fi);
  }));
  [
    ["Which one can fly?", "Bird", ["Fish", "Car"]],
    ["Who flies over the lake?", "Flamingo", ["Hippo", "Cow"]],
    ["Which one can swim?", "Fish", ["Lion", "Book"]],
    ["Who swims in the deep sea?", "Whale", ["Goat", "Camel"]],
    ["Which one can roll down a hill?", "Ball", ["Tree", "House"]],
    ["Which one can we read?", "Book", ["Ball", "Sun"]],
    ["Which one can we drive?", "Car", ["Tree", "Dog"]],
    ["Which one barks?", "Dog", ["Cat", "Cow"]],
    ["Which one gives us milk?", "Cow", ["Dog", "Lion"]],
    ["Which one lays eggs?", "Chicken", ["Cow", "Goat"]],
    ["Which one climbs trees?", "Baboon", ["Hippo", "Fish"]],
    ["Which one runs very fast?", "Cheetah", ["Turtle", "Cow"]],
    ["Which one can we kick?", "Ball", ["Book", "Bread"]],
    ["Which one can we peel?", "Banana", ["Pen", "Ball"]],
    ["Which one can we drink?", "Milk", ["Bread", "Sand"]],
    ["Which one can we cut and eat with tea?", "Bread", ["Book", "Car"]],
    ["Which one carries heavy loads?", "Donkey", ["Cat", "Bird"]],
    ["Which one shines in the day?", "Sun", ["Tree", "Pen"]],
    ["Which one can we write with?", "Pen", ["Mango", "Sun"]],
    ["Which one grows tall from a seed?", "Tree", ["Car", "Book"]],
    ["Which one hops and croaks?", "Frog", ["Cow", "Car"]],
    ["Which one jumps out of the sea?", "Dolphin", ["Camel", "Goat"]],
    ["Which one purrs on your lap?", "Cat", ["Lion", "Rhino"]],
    ["Which one says “cock-a-doodle-doo” in the morning?", "Chicken", ["Cat", "Fish"]],
    ["Which one can talk like people?", "Parrot", ["Fish", "Goat"]],
    ["Which one crawls slowly with a shell?", "Turtle", ["Cheetah", "Bird"]],
    ["Which one can we bounce?", "Ball", ["Bread", "Rice"]],
    ["Which one do we brush every morning?", "Mouth", ["Leg", "Hand"]],
    ["Which one do we wave hello with?", "Hand", ["Nose", "Leg"]]
  ].forEach(([t, a, w], i) => E("english.sentences", t, a, w, "action-" + i % 5));
  [["puppy", "Dog"], ["kitten", "Cat"], ["chick", "Chicken"], ["calf", "Cow"], ["kid", "Goat"], ["lamb", "Sheep"], ["cub", "Lion"], ["foal", "Donkey"]].forEach(([b, m], i) => {
    const frames = ["A ".concat(b, " is a baby animal. Tap its mother."), "Whose baby is a ".concat(b, "?"), "A ".concat(b, " grows up to be a…")];
    E("english.meaning", frames[i % 3], m, rot([...FARM, ...HOME, "Lion", "Fish", "Bird"], i, 2, [m]), "baby-" + i % 3);
  });
  [
    ["hot", "Sun", ["Water", "Milk"]],
    ["sweet", "Sweets", ["Salt", "Onion"]],
    ["sour", "Lime", ["Sugar", "Bread"]],
    ["salty", "Salt", ["Sugar", "Milk"]],
    ["wet", "Water", ["Sand", "Bread"]],
    ["soft", "Bread", ["Pen", "Car"]],
    ["round", "Ball", ["Pen", "Banana"]],
    ["long", "Banana", ["Orange", "Apple"]],
    ["tall", "Giraffe", ["Chicken", "Cat"]],
    ["tiny", "Meerkat", ["Elephant", "Hippo"]],
    ["heavy", "Elephant", ["Bird", "Cat"]],
    ["fast", "Cheetah", ["Turtle", "Hippo"]],
    ["slow", "Turtle", ["Cheetah", "Zebra"]],
    ["spiky", "Pineapple", ["Banana", "Apple"]],
    ["striped", "Zebra", ["Lion", "Cow"]],
    ["spotted", "Leopard", ["Zebra", "Lion"]],
    ["pink", "Flamingo", ["Crocodile", "Zebra"]],
    ["old", "Grandfather", ["Brother", "Sister"]],
    ["bright", "Sun", ["Book", "Sand"]],
    ["juicy", "Orange", ["Bread", "Rice"]]
  ].forEach(([adj, a, w], i) => {
    const frames = ["Tap something ".concat(adj, "."), "Which one is ".concat(adj, "?"), "Nuru says “".concat(adj, "”. Which picture is ").concat(adj, "?"), "Find the ".concat(adj, " one.")];
    E("english.meaning", frames[i % 4], a, w, "adjective-" + i % 4);
  });
  const LIVE_Q = ["Which one is alive", "Which one breathes", "Which one grows bigger", "Which one needs food", "Which one can move by itself", "Which one needs water to live", "Which one is a living thing", "Which one sleeps at night"];
  for (let i = 0; i < 24; i++) {
    const live = [...ANI, "Tree"][i * 7 % (ANI.length + 1)], d = rot(NOT_ALIVE, i, 2);
    E("science.living", "".concat(LIVE_Q[i % LIVE_Q.length], ": ").concat(a_(d[0]), ", ").concat(a_(live), " or ").concat(a_(d[1]), "?"), live, d, "alive-" + i % 4);
  }
  for (let i = 0; i < 8; i++) {
    const dead = NOT_ALIVE[i * 3 % NOT_ALIVE.length], d = rot(ANI, i * 4, 2);
    E("science.living", "Which one is not alive: ".concat(a_(d[0]), ", ").concat(a_(dead), " or ").concat(a_(d[1]), "?"), dead, d, "not-alive");
  }
  [
    ["What does a baby cow drink?", "Milk", ["Tea", "Oil"]],
    ["What do plants need to grow?", "Water", ["Sweets", "Ball"]],
    ["What grows from a mango seed?", "Tree", ["Car", "Book"]],
    ["What do chickens come from?", "Chicken", ["Fish", "Cow"]].slice(0, 0)
  ].filter((x) => x.length).forEach(([t, a, w]) => E("science.living", t, a, w, "grow"));
  [
    ["What do we wash our hands with?", "Soap", ["Sand", "Sugar"]],
    ["What do we put in tea to make it sweet?", "Sugar", ["Salt", "Soap"]],
    ["What makes food salty?", "Salt", ["Sugar", "Milk"]],
    ["What do we use to make chapati?", "Flour", ["Sand", "Soap"]],
    ["What do we fry food in?", "Oil", ["Water", "Milk"]],
    ["What do we cook with beans?", "Rice", ["Sand", "Soap"]],
    ["What comes from a cow?", "Milk", ["Oil", "Tea"]],
    ["What do we drink when we are thirsty?", "Water", ["Oil", "Salt"]],
    ["What do we drink hot in the morning?", "Tea", ["Oil", "Sand"]],
    ["What do children build castles with on the beach?", "Sand", ["Sugar", "Bread"]],
    ["Which one melts in hot tea?", "Sugar", ["Pen", "Sand"]],
    ["Which one is made from flour?", "Bread", ["Milk", "Mango"]],
    ["Which one has pages?", "Book", ["Ball", "Car"]],
    ["Which one is round and bouncy?", "Ball", ["Book", "House"]],
    ["Which one has a roof?", "House", ["Car", "Tree"]],
    ["Which one is soft to eat?", "Bread", ["Pen", "Sand"]],
    ["Which one makes bubbles?", "Soap", ["Rice", "Salt"]],
    ["Which one has ink inside?", "Pen", ["Ball", "Bread"]],
    ["Which one has wheels?", "Car", ["Tree", "Book"]],
    ["What is white and makes bread?", "Flour", ["Oil", "Tea"]],
    ["Which one do we eat with a spoon?", "Rice", ["Ball", "Pen"]],
    ["Which one is wet?", "Water", ["Bread", "Sand"]],
    ["Which one do we cook in a pot with water?", "Rice", ["Pen", "Ball"]],
    ["Which one gives juice when we squeeze it?", "Orange", ["Bread", "Book"]],
    ["Which one is dry and comes from the beach?", "Sand", ["Water", "Milk"]],
    ["Which one do we pour on salad?", "Oil", ["Sand", "Soap"]]
  ].forEach(([t, a, w], i) => E("science.materials", t, a, w, "use-" + i % 4));
  const SAVANNAH = ["Lion", "Zebra", "Giraffe", "Cheetah", "Buffalo", "Ostrich", "Elephant", "Rhino", "Leopard", "Hyena", "Warthog"];
  const HAB = [
    ["in the sea", SEA, ["Penguin", "Hippo", "Crocodile", "Flamingo"]],
    ["in a river", ["Hippo", "Crocodile"], [...SEA, "Flamingo", "Penguin"]],
    ["on a farm", FARM, [...HOME, "Bird"]],
    ["in a tree", ["Bird", "Parrot", "Chameleon", "Baboon"], ["Leopard", "Cat", "Meerkat"]],
    ["in our home", HOME, [...FARM, "Bird", "Parrot", "Fish"]],
    ["in the savannah", SAVANNAH, [...WILD, "Bird"]],
    ["in the desert", ["Camel", "Meerkat"], ["Ostrich", "Lion", "Cheetah", "Hyena", "Warthog", "Bird"]]
  ];
  const habFrames = [(p, x, y, z) => "Which animal lives ".concat(p, ": ").concat(a_(x), ", ").concat(a_(y), " or ").concat(a_(z), "?"), (p) => "Which animal lives ".concat(p, "?"), (p) => "Who has a home ".concat(p, "?")];
  let hi = 0;
  HAB.forEach(([place, list, skip]) => list.forEach((an) => {
    const others = rot(ANI.filter((x) => !list.includes(x) && !skip.includes(x)), hi * 3, 2);
    const parts = [an, ...others].sort((a, b) => (a.length * 7 + hi) % 5 - (b.length * 7 + hi) % 5);
    let f = hi % 3;
    if (f && earlyTexts.has(habFrames[f](place))) f = 0;
    E("science.habitats", f === 0 ? habFrames[0](place, ...parts) : habFrames[f](place), an, others, "habitat-" + f);
    hi++;
  }));
  [["Fish", "Water"], ["Bird", "Tree"], ["Cat", "House"], ["Camel", "Sand"], ["Dolphin", "Water"], ["Parrot", "Tree"], ["Dog", "House"], ["Octopus", "Water"], ["Chameleon", "Tree"], ["Meerkat", "Sand"], ["Hippo", "Water"], ["Baboon", "Tree"]].forEach(([an, place], i) => {
    const frames = ["Where does the ".concat(low(an), " live?"), "Where does a ".concat(low(an), " sleep?"), "Where can we find a ".concat(low(an), "?")];
    E("science.habitats", frames[i % 3], place, ["Water", "Tree", "House", "Sand"].filter((p) => p !== place).slice(i % 2, i % 2 + 2), "where-" + i % 3);
  });
  [
    ["What do we use to see?", "Eye", ["Nose", "Mouth"]],
    ["What do we use to smell a flower?", "Nose", ["Eye", "Hand"]],
    ["What do we use to taste food?", "Mouth", ["Leg", "Eye"]],
    ["What do we use to clap?", "Hand", ["Leg", "Nose"]],
    ["What do we use to kick a ball?", "Leg", ["Hand", "Eye"]],
    ["Where do we wear a hat?", "Head", ["Leg", "Hand"]],
    ["What do we use to write?", "Hand", ["Nose", "Leg"]],
    ["What do we use to jump?", "Leg", ["Mouth", "Eye"]],
    ["What do we use to smile?", "Mouth", ["Leg", "Hand"]],
    ["What do we use to look at a book?", "Eye", ["Leg", "Mouth"]],
    ["What do we use to smell bread?", "Nose", ["Hand", "Leg"]],
    ["Point to the part we think with.", "Head", ["Leg", "Hand"]],
    ["What gives us light in the day?", "Sun", ["Book", "Car"]],
    ["What do plants drink?", "Water", ["Milk", "Oil"]],
    ["What dries our clothes outside?", "Sun", ["Water", "Tree"]],
    ["When it rains, what falls from the sky?", "Water", ["Sand", "Sugar"]],
    ["What gives us shade on a hot day?", "Tree", ["Sun", "Ball"]],
    ["What do we need to keep our hands clean?", "Soap", ["Sand", "Oil"]],
    ["What do we use to eat an orange?", "Mouth", ["Leg", "Nose"]],
    ["What do we use to walk to school?", "Leg", ["Eye", "Mouth"]],
    ["Which part of us has a nose and eyes?", "Head", ["Leg", "Hand"]],
    ["What can we drink to stay healthy?", "Water", ["Oil", "Salt"]],
    ["Which one is hot in the sky at noon?", "Sun", ["Tree", "House"]],
    ["What do we use to hold a cup?", "Hand", ["Leg", "Eye"]]
  ].forEach(([t, a, w], i) => E("science.investigate", t, a, w, "body-" + i % 4));
  COL.forEach((c, i) => E("writing.capitals", ["Tap the colour ".concat(low(c), "."), "Find ".concat(low(c), "."), "Where is ".concat(low(c), "?")][i % 3], c, rot(COL, i, 2, [c]), "tap-colour-" + i % 3));
  [
    ["a banana", "Yellow"],
    ["a tomato", "Red"],
    ["grass", "Green"],
    ["the sky", "Blue"],
    ["milk", "White"],
    ["the night sky", "Black"],
    ["the sun in a drawing", "Yellow"],
    ["a lime", "Green"],
    ["the sea", "Blue"],
    ["salt", "White"],
    ["the inside of a watermelon", "Red"],
    ["an avocado", "Green"],
    ["snow on Kilimanjaro", "White"],
    ["the leaves of a tree", "Green"],
    ["an apple", "Red"],
    ["a ripe mango inside", "Yellow"],
    ["flour", "White"],
    ["a crow", "Black"]
  ].forEach(([thing, c], i) => {
    const frames = ["What colour is ".concat(thing, "?"), "Which colour do we see on ".concat(thing, "?"), "Colour ".concat(thing, ". Which colour do you need?")];
    E("writing.capitals", frames[i % 3], c, rot(COL, i + 2, 2, [c]), "colour-of-" + i % 3);
  });
  E("writing.capitals", "Which colour is not on the Tanzanian flag?", "Red", ["Green", "Blue"]);
  E("writing.capitals", "Which one do we use to write and draw?", "Pen", ["Ball", "Bread"]);
  E("writing.capitals", "Which one do we draw pictures in?", "Book", ["Water", "Rice"]);
  for (let n = 1; n <= 9; n++) E("writing.order", ["Which number comes after ".concat(low(NUM[n - 1]), "?"), "Count with Nuru: ".concat(NUM.slice(Math.max(0, n - 2), n).map(low).join(", "), "… What comes next?")][n % 2], NUM[n], [NUM[(n + 2) % 10], NUM[n - 1]].filter((x) => x !== NUM[n]).concat([NUM[(n + 4) % 10]]).slice(0, 2), "after-" + n % 2);
  for (let n = 2; n <= 10; n++) E("writing.order", "Which number comes before ".concat(low(NUM[n - 1]), "?"), NUM[n - 2], [NUM[n - 1], NUM[(n + 2) % 10]].filter((x) => x !== NUM[n - 2]), "before");
  [[1, 3, 5], [2, 4, 6], [1, 2, 4], [3, 5, 6], [2, 5, 3], [4, 1, 6]].forEach((set, i) => {
    const big2 = Math.max(...set), small = Math.min(...set), ask = i % 2 ? "smallest" : "biggest", ans = i % 2 ? small : big2;
    E("writing.order", "Which is the ".concat(ask, " number: ").concat(set.map((n) => low(NUM[n - 1])).join(", "), "?"), NUM[ans - 1], set.filter((n) => n !== ans).map((n) => NUM[n - 1]), "compare-number");
  });
  [
    ["pen", "Book", ["Fish", "Lion"]],
    ["soap", "Water", ["Car", "Book"]],
    ["tea", "Milk", ["Sand", "Pen"]],
    ["a fish", "Water", ["Car", "Bread"]],
    ["a bird", "Tree", ["Car", "Bread"]],
    ["flour", "Bread", ["Ball", "Car"]],
    ["a cow", "Milk", ["Pen", "Book"]],
    ["a mango", "Tree", ["Car", "Pen"]],
    ["a camel", "Sand", ["Book", "Bread"]],
    ["school", "Book", ["Fish", "Cow"]],
    ["a hippo", "Water", ["Pen", "Bread"]],
    ["a ball", "Leg", ["Nose", "Eye"]],
    ["Mother", "Father", ["Ball", "Sun"]],
    ["Grandmother", "Grandfather", ["Car", "Pen"]],
    ["Brother", "Sister", ["Tree", "Book"]],
    ["rice", "Salt", ["Cow", "Donkey"]],
    ["a monkey", "Banana", ["Sand", "Soap"]],
    ["a giraffe", "Tree", ["Car", "Book"]],
    ["sugar", "Tea", ["Sand", "Soap"]],
    ["a car", "House", ["Fish", "Banana"]].slice(0, 0),
    ["bread", "Tea", ["Sand", "Pen"]],
    ["a pen", "Hand", ["Leg", "Nose"]],
    ["a hat", "Head", ["Leg", "Hand"]],
    ["a shoe", "Leg", ["Head", "Nose"]]
  ].filter((p) => p.length).forEach(([x, ans, wrong], i) => {
    const frames = ["Which one goes with ".concat(x, "?"), "".concat(x[0].toUpperCase() + x.slice(1), " goes with… which one?"), "Match ".concat(x, " with its friend.")];
    E("writing.connect", frames[i % 3], ans, wrong, "pair-" + i % 3);
  });
  [
    ["What does a monkey like to eat?", "Banana", ["Sand", "Soap"]],
    ["What does a giraffe eat from?", "Tree", ["Car", "House"]],
    ["What does a cat like to drink?", "Milk", ["Oil", "Tea"]],
    ["Where does the car sleep at night?", "House", ["Tree", "Water"]]
  ].forEach(([t, a, w]) => E("writing.connect", t, a, w, "eats"));
  const GROUPS = [
    [FRU, "food"],
    [FARM, "animal"],
    [BODY, "body"],
    [FAM, "family"],
    [COL, "colour"],
    [SEA, "animal"],
    [WILD.slice(0, 10), "animal"],
    [["Ball", "Book", "Pen", "Car"], "thing"],
    [VEG, "food"],
    [["Milk", "Tea", "Water"], "drink"]
  ];
  const oddFrames = ["Which one does not belong", "Which one is different", "Find the odd one out", "Which one is not like the others"];
  for (let i = 0; i < 40; i++) {
    const [g, gk] = GROUPS[i % GROUPS.length], [o, ok] = GROUPS[(i * 3 + 4) % GROUPS.length];
    if (gk === ok) continue;
    const s1 = g[i * 2 % g.length], s2 = g[(i * 2 + 1) % g.length], odd = o[i * 5 % o.length];
    if (s1 === s2) continue;
    const order = [[s1, s2, odd], [s1, odd, s2], [odd, s1, s2]][i % 3];
    E("writing.edit", "".concat(oddFrames[i % 4], ": ").concat(order.map(low).join(", ").replace(/, ([^,]+)$/, " or $1"), "?"), odd, [s1, s2], "odd-" + i % 4);
  }
  [
    ["Where do children learn?", "School", ["House", "Car"]],
    ["Where do we sleep at night?", "House", ["School", "Car"]],
    ["Which one takes us to town?", "Car", ["House", "Tree"]],
    ["What can we eat for breakfast?", "Bread", ["Pen", "Ball"]],
    ["What do we play football with?", "Ball", ["Book", "Bread"]],
    ["What do we take to school to read?", "Book", ["Soap", "Rice"]],
    ["What should we drink every day?", "Water", ["Oil", "Salt"]],
    ["What do we use after playing in the mud?", "Soap", ["Sugar", "Sand"]],
    ["What do we eat for lunch with beans?", "Rice", ["Soap", "Sand"]],
    ["What do we drink with bread in the morning?", "Tea", ["Oil", "Sand"]],
    ["Where do we cook our food?", "House", ["Car", "Tree"]],
    ["What do we write our name with?", "Pen", ["Ball", "Bread"]],
    ["What do we wear on our head when it is sunny?", "Head", ["Leg", "Hand"]].slice(0, 0),
    ["Which fruit do we eat at break time?", "Banana", ["Pen", "Car"]],
    ["Where does the teacher work?", "School", ["Tree", "Car"]],
    ["What helps us get clean in the bath?", "Soap", ["Bread", "Oil"]],
    ["Which one do we ride in to the market?", "Car", ["Book", "Bread"]],
    ["What do we play with at break?", "Ball", ["Salt", "Oil"]]
  ].filter((x) => x.length).forEach(([t, a, w], i) => E("knowledge.everyday", t, a, w, "everyday-" + i % 3));
  [
    ["Who is your mother’s mother?", "Grandmother", ["Sister", "Brother"]],
    ["Who is your father’s father?", "Grandfather", ["Brother", "Mother"]],
    ["A boy in your family is your…", "Brother", ["Sister", "Grandmother"]],
    ["A girl in your family is your…", "Sister", ["Brother", "Father"]],
    ["Who is your father’s wife?", "Mother", ["Sister", "Grandfather"]],
    ["Who is your mother’s husband?", "Father", ["Brother", "Grandmother"]],
    ["Who is the oldest woman in the family?", "Grandmother", ["Sister", "Mother"]],
    ["Who is the oldest man in the family?", "Grandfather", ["Brother", "Father"]],
    ["Your mum’s son is your…", "Brother", ["Grandfather", "Mother"]],
    ["Your dad’s daughter is your…", "Sister", ["Grandfather", "Father"]],
    ["Who tells stories about long ago?", "Grandmother", ["Brother", "Sister"]],
    ["Who is a mum or dad to your mum?", "Grandfather", ["Brother", "Sister"]],
    ["Who helps us at school?", "Teacher", ["Ball", "Car"]].slice(0, 0),
    ["Tap the picture of a dad.", "Father", ["Sister", "Grandmother"]],
    ["Tap the picture of a mum.", "Mother", ["Brother", "Grandfather"]]
  ].filter((x) => x.length).forEach(([t, a, w], i) => E("knowledge.community", t, a, w, "family-" + i % 3));
  [
    ["Which animal lives in the Serengeti?", "Lion", ["Cat", "Chicken"]],
    ["Which animal walks in Tanzania’s parks with a long trunk?", "Elephant", ["Dog", "Fish"]],
    ["Which tall animal lives in Tanzania’s parks?", "Giraffe", ["Chicken", "Cat"]],
    ["Which striped animal lives in Tanzania’s parks?", "Zebra", ["Dog", "Bird"]],
    ["Which fruit grows on trees in Tanzania?", "Mango", ["Ball", "Car"]],
    ["Which animal swims near Zanzibar?", "Dolphin", ["Camel", "Goat"]],
    ["Which pink bird stands in Lake Manyara?", "Flamingo", ["Chicken", "Parrot"]],
    ["Which animal has a horn and lives in Ngorongoro?", "Rhino", ["Cow", "Dog"]],
    ["Which big animal sleeps in Tanzania’s rivers?", "Hippo", ["Cat", "Goat"]],
    ["Which fast spotted cat runs in the Serengeti?", "Cheetah", ["Cat", "Dog"]],
    ["Which fruit do we buy in Tanzania’s markets?", "Pineapple", ["Book", "Pen"]],
    ["Which animal has big horns in the Serengeti herds?", "Buffalo", ["Chicken", "Cat"]],
    ["Which animal lays eggs on Tanzania’s beaches?", "Turtle", ["Lion", "Cow"]],
    ["Which animal do farmers keep in Tanzania for milk?", "Cow", ["Lion", "Fish"]],
    ["Which bird is the biggest in the Serengeti?", "Ostrich", ["Parrot", "Chicken"]],
    ["Which animal laughs at night in the Serengeti?", "Hyena", ["Cow", "Cat"]],
    ["Which big monkey lives near Lake Manyara?", "Baboon", ["Fish", "Cow"]],
    ["Which fruit grows in Tanzania and is green outside, red inside?", "Watermelon", ["Lime", "Apple"]],
    ["Which green fruit with a big seed grows in Tanzania?", "Avocado", ["Banana", "Orange"]],
    ["Which animal hides with spots in Tanzania’s trees?", "Leopard", ["Zebra", "Hippo"]]
  ].forEach(([t, a, w], i) => E("knowledge.tanzania", t, a, w, "tanzania-" + i % 3));
  [
    ["What should we not waste?", "Water", ["Sweets", "Sand"]],
    ["Which one gives us shade?", "Tree", ["Car", "Ball"]],
    ["Where do birds make nests?", "Tree", ["Car", "Book"]],
    ["What do animals need to drink?", "Water", ["Bread", "Pen"]],
    ["What should we plant to keep the air clean?", "Tree", ["Ball", "Car"]],
    ["What do we give a thirsty plant?", "Water", ["Salt", "Oil"]],
    ["What helps the plants grow in the day?", "Sun", ["Car", "Pen"]],
    ["Where should a fish stay?", "Water", ["Sand", "House"]],
    ["Which one should we not cut down?", "Tree", ["Bread", "Book"]],
    ["What do we turn off after washing hands?", "Water", ["Sun", "Tree"]],
    ["What can we reuse to draw on again?", "Book", ["Water", "Salt"]],
    ["Which one gives us fruit to eat?", "Tree", ["Car", "Pen"]],
    ["Who needs clean rivers to live?", "Hippo", ["Car", "Book"]],
    ["Which one keeps a town cool?", "Tree", ["Car", "Sand"]],
    ["What do bees and birds need to live?", "Tree", ["Car", "Ball"]]
  ].forEach(([t, a, w], i) => E("knowledge.environment", t, a, w, "world-" + i % 3));
  const big = /* @__PURE__ */ new Set(["Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]);
  const bigNumber = (label) => big.has(String(label).split(" ")[0]);
  Object.entries(pools).forEach(([id, pool]) => pool.forEach((q) => {
    if (q.difficulty !== -1) return;
    q.early = true;
    if (q.choices.some(bigNumber) || /\b(four|five|six|seven|eight|nine|ten)\b/i.test(q.text) || id === "math.multiply" || id === "writing.edit" || id === "reading.sequence") q.hard = true;
  }));
  return { skills, pools, domains: CURRICULUM_DOMAINS };
})();
