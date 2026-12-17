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
const EpisodeContent = (() => {
  const rows = (text) => text.trim().split("\n").map((line) => line.trim().split("|"));
  const math = rows("\nCounting|Count objects one at a time|Count a group\nCounting|Compare two quantities|Find how many more\nCounting|Combine tens and ones|Read place value\nAddition|Combine two groups|Add two quantities\nAddition|Find a missing addend|Complete an addition\nAddition|Add across a ten|Use a make-ten strategy\nAddition|Add three amounts|Find a combined total\nSubtraction|Find how many remain|Take away a quantity\nSubtraction|Find the difference|Compare quantities by subtraction\nSubtraction|Find a missing starting amount|Reverse a subtraction\nMultiplication|Count equal groups|Multiply group size by number of groups\nMultiplication|Use rows and columns|Work with rectangular arrays\nMultiplication|Scale a quantity|Multiply by a scale factor\nDivision|Share equally|Find the size of a share\nDivision|Make equal groups|Find the number of groups\nDivision|Interpret remainders|Identify what is left over\nFractions|Find one half|Split into two equal parts\nFractions|Find one third|Split into three equal parts\nFractions|Find three quarters|Count several equal parts\nFractions|Recognise equivalent fractions|Compare equal shares\nWord Problems|Add then subtract|Track a changing total\nWord Problems|Multiply and combine|Find a total across groups\nWord Problems|Divide and round up|Plan enough containers\nWord Problems|Find a fraction of the remainder|Combine subtraction and fraction reasoning");
  const english = rows("\nLetters|Match a capital and lowercase letter|B|b|d|p|Match the letter shown.|B\nLetters|Complete an alphabet sequence|D|E|F|H|Which letter follows the letter shown?|D\nLetters|Identify the position of a letter|CAT|A|C|T|Which letter is in the middle?|CAT\nSounds|Identify an initial sound|sun|s|m|t|Which letter usually makes the first sound you hear?|sun\nSounds|Identify an ending sound|bed|d|b|m|Which letter makes the final sound?|bed\nSounds|Recognise a two-letter sound|ship|sh|ch|th|Which two letters make the first sound?|ship\nWords|Blend sounds to read a word|c · a · t|cat|cot|cap|Blend the sounds to choose the word.|cat\nWords|Build a compound word|rain + coat|raincoat|rainbow|suncoat|Join the two words.|raincoat\nWords|Choose a word by meaning|a vehicle that travels on rails|train|truck|boat|Choose the word that fits the clue.|train\nSentences|Put words in order|the door / opens / Asha|Asha opens the door.|Opens Asha the door.|The door Asha opens it.|Choose the complete statement.|Asha opens the door.\nSentences|Show when an event happened|Yesterday, we ___ home.|walked|walks|walking|Which form completes the sentence?|We walked home.\nSentences|Punctuate a question|can you help me|Can you help me?|Can you help me.|can you help me?|Choose the correctly written question.|Can you help me?\nReading|Find a stated detail|Asha placed the red bag under the bench.|Under the bench|Above the door|Beside the tree|Where did Asha put the bag?|Asha placed the red bag under the bench.\nReading|Connect a pronoun to its noun|Juma picked up the lantern. He lit it.|The lantern|The match|The path|What does “it” replace?|Juma lit the lantern.\nReading|Sequence two actions|First Neema washed the cup. Then she filled it.|She filled the cup|She washed the cup|She found a plate|Which action happened second?|Neema filled the cup.\nComprehension|Infer a reason from evidence|Musa carried an umbrella. Dark clouds covered the sky.|He expected rain|He wanted to swim|He forgot the time|Why did Musa most likely take an umbrella?|Musa expected rain.\nComprehension|Infer a word meaning|The fragile cup could break unless it was wrapped.|Easily broken|Very heavy|Brightly coloured|What does “fragile” mean here?|Fragile means easily broken.\nComprehension|Choose a main idea|The class sorted paper, bottles and tins into separate bins.|The class sorted materials for recycling|The class bought paper|The bins were expensive|Which main idea fits the whole passage?|The class sorted materials for recycling.\nComprehension|Use a stated cause|The shop closed when water flooded the doorway.|Floodwater blocked the entrance|The owner sold the door|The shop needed more signs|Why did the shop close?|Floodwater blocked the entrance.\nCreative Writing|Choose a vivid verb|The monkey ___ across the branch.|scrambled|was|went|Which verb gives the clearest picture of movement?|The monkey scrambled across the branch.\nCreative Writing|Show a feeling through action|A character is nervous before a race.|She twists her sleeves at the starting line|She feels a feeling|The race is on a track|Which detail shows the character’s feeling through action?|She twists her sleeves at the starting line.\nCreative Writing|Build a story opening|Introduce a character and an immediate problem.|Asha reached the bridge just as its last plank broke|There was something somewhere|The End|Which opening introduces a character and a problem?|Asha reached the bridge just as its last plank broke.\nCreative Writing|Revise for detail|The village was quiet.|Only a goat bell broke the village’s silence|The village was there|It was nice|Which revision adds a detail the reader can hear?|Only a goat bell broke the village’s silence.\nCreative Writing|End a story by resolving a problem|The story begins with a lost drum needed for a festival.|Juma finds the drum and brings it back before the festival|A plane takes off without warning|A new story begins in another town|Which ending resolves the story’s original problem?|Juma brings the drum back before the festival.");
  const animals = rows("\nRecognition|Trunks and tusks|A flexible trunk helps an animal pick up food and spray water.|Elephant|Zebra|Ostrich|Look for the flexible trunk.|Observe from a distance\nRecognition|Coats with stripes|A black-and-white striped horse-like animal grazes nearby.|Zebra|Giraffe|Crocodile|Use its coat pattern and body shape.|Watch the herd quietly\nRecognition|Tall browsers|A spotted animal has a long neck for reaching tall branches.|Giraffe|Lion|Honeybee|Use its long neck and spotted coat.|Look for leaves high in trees\nRecognition|Feathers and wings|An animal has feathers and a beak, even though it cannot fly.|Ostrich|Bat|Tilapia|Feathers identify a bird.|Compare feathers with fur\nHabitats|Open grasslands|Herds graze where rainfall supports wide open areas dominated by grass.|Grassland|Deep ocean|Ice sheet|Grass provides grazing food.|Look for grazers in open areas\nHabitats|Fresh water|A tilapia lives inland in water that has little dissolved salt.|Lake|Salt flat|Dry cliff|Choose a freshwater habitat.|Compare freshwater and saltwater\nHabitats|Coral reefs|Bright fish shelter among living coral in shallow warm seawater.|Coral reef|Mountain forest|City farm|Coral is a marine habitat.|Keep fins away from living coral\nHabitats|Wetland edges|Amphibians find insects beside shallow water and reeds.|Wetland|Dune|Alpine peak|Wet soil and reeds indicate a wetland.|Keep the reed beds intact\nDiets|Plant eaters|A giraffe feeds mainly on leaves and shoots.|Herbivore|Carnivore|Decomposer|Classify using the main food eaten.|Identify plants in its diet\nDiets|Meat eaters|A lion hunts or scavenges other animals for food.|Carnivore|Herbivore|Pollinator|Classify based on food from animals.|Observe the predator from afar\nDiets|Mixed diets|A baboon may eat fruit, seeds, insects and small animals.|Omnivore|Strict herbivore|Strict carnivore|It eats both plants and animals.|List one food from each source\nDiets|Feeding structures|A bee uses a long mouthpart to sip sugary liquid from flowers.|Nectar|Bark|Bones|Nectar is a sugary liquid in flowers.|Protect flowering plants\nClassification|Mammals|An animal has fur and feeds milk to its young.|Mammal|Reptile|Fish|Milk production identifies a mammal.|Compare fur and scales\nClassification|Reptiles|A crocodile has scales, breathes air and lays eggs on land.|Reptile|Amphibian|Insect|Combine its skin and egg-laying clues.|Observe signs without disturbing nests\nClassification|Insects|An adult honeybee has six legs and three body sections.|Insect|Spider|Mammal|Count the legs and body sections.|Compare six with eight legs\nClassification|Amphibians|A frog usually begins as a tadpole and changes body form as it grows.|Amphibian|Bird|Fish|Use its life cycle, not just where it swims.|Compare larva with adult\nEcosystems|Producers|Grass makes sugars using sunlight before a zebra eats it.|Producer|Predator|Parasite|A producer makes its own food from light.|Trace energy from the sun\nEcosystems|Food chains|Grass feeds a zebra. A lion hunts the zebra.|Grass → zebra → lion|Lion → grass → zebra|Zebra → grass → lion|Arrows show where food energy moves.|Draw arrows from food to eater\nEcosystems|Pollination|A bee carries pollen from one flower to another.|Pollination|Hibernation|Erosion|Movement of pollen can help plants form seeds.|Watch insects without catching them\nEcosystems|Decomposition|Fungi break down fallen leaves and return nutrients to soil.|Decomposition|Migration|Camouflage|Dead material is being broken down.|Leave some leaf litter for soil life\nConservation|Wildlife corridors|A fence divides a route animals use to reach water during drought.|Protect a safe crossing|Put food beside traffic|Block every gap|A corridor connects places wildlife needs.|Keep habitat patches connected\nConservation|Reducing water pollution|Rain can carry discarded plastic from a path into a river.|Collect litter safely|Push litter into the drain|Hide litter under reeds|Stop pollution before it reaches water.|Use an organised clean-up\nConservation|Protecting nesting sites|A shorebird nests where walkers sometimes pass.|Keep people on a signed path|Move the eggs for a better view|Leave food beside the nest|Reduce disturbance without moving the nest.|Watch from outside the protected area\nConservation|Monitoring recovery|Rangers want to know if a restored wetland has attracted more birds.|Repeat counts at equal times and places|Count once in a different region|Guess from the colour of the water|Comparable surveys show changes over time.|Record visits consistently");
  const science = rows("\nObservation|Use sight and touch to describe|A dry leaf bends and crackles when lifted.|The leaf is dry and brittle|The leaf is unhappy|The leaf is making food|Describe what you can observe directly.|Observe a fallen leaf\nObservation|Measure instead of guessing|Two seedlings look different in height.|Measure from soil to tip with a ruler|Count the pots|Ask which pot looks nicest|Use the same starting point each time.|Record both heights\nObservation|Observe change over time|A water level looks lower the next morning.|Mark and compare its level each day|Stir it once and guess|Look only when it rains|Repeat observations under known conditions.|Record a daily water level\nObservation|Sort by a property|A collection contains rocks with rough and smooth surfaces.|Sort them by how their surfaces feel|Sort by the owner’s name|Sort by which might hatch|Use an observable feature.|Compare object surfaces\nLiving Things|Recognise signs of life|A bean seed germinates and grows a root.|It is growing|It is shiny|It has melted|Growth is one sign of life.|Look for roots and shoots\nLiving Things|What plants need|Two similar plants have water, but one is kept in darkness.|Light|A larger label|A louder room|Plants need light to make food.|Compare plants with similar water\nLiving Things|Compare life cycles|A caterpillar forms a pupa before becoming a butterfly.|Metamorphosis|Evaporation|Pollution|A larva changes its form as it develops.|Put the life stages in order\nLiving Things|Trace plant structures|Water enters a plant from the soil.|Roots|Petals|Seeds in a fruit|Roots take up water from soil.|Identify root and shoot\nHuman Body|Breathing|A runner needs more oxygen during exercise.|Lungs|Teeth|Hair|The lungs exchange gases.|Notice breathing after gentle activity\nHuman Body|Circulation|Blood carries oxygen from the lungs around the body.|Heart|Stomach|Wrist bones|The heart pumps blood.|Feel a resting pulse\nHuman Body|Muscles and skeleton|An arm bends to lift a basket.|Muscles pull on bones across a joint|Fingernails pull the wrist together|Bones melt at the elbow|Muscles and joints work together.|Compare a bent and a straight arm\nHuman Body|Digestion|You chew food before it reaches the stomach.|Chewing breaks it into smaller pieces|Chewing sends it into your lungs|Chewing turns it into bone|Digestion begins while you chew.|Trace the path of swallowed food\nEnergy|Sources of light|At dusk, a lamp lets you see a path.|Electrical energy becomes light and heat|The path makes its own sunlight|Sound turns into stones|A powered lamp converts energy.|Compare light with and without a lamp\nEnergy|Food and movement|A child eats breakfast and then plays.|The body uses energy from food|The ball gives energy to the child without touching|Food only provides colour|Food stores energy the body can use.|Connect food with activity\nEnergy|Motion and friction|A cart slows when it rolls onto a rough mat.|Friction opposes the motion|The mat creates gravity|The cart loses its mass|Contact between surfaces can slow motion.|Compare smooth and rough surfaces\nEnergy|Heat transfer|A metal spoon warms while standing in hot soup.|Heat moves from the soup into the spoon|The spoon makes the soup hotter by itself|Cold moves from the bowl into the fire|Energy transfers from warmer to cooler material.|Compare safe cold materials with adult help\nEnvironment|Water cycle|Water vapour forms tiny drops on a cold lid.|Condensation|Germination|Erosion|Cooling vapour can form liquid droplets.|Observe droplets on a cold container\nEnvironment|Soil erosion|Heavy rain carries exposed topsoil down a slope.|Plant ground cover|Remove every root|Pour more water down the slope|Roots help hold soil in place.|Compare covered and bare soil\nEnvironment|Reduce waste|A school has single-use cups after every event.|Use washable cups where safe|Throw cups into a river|Burn cups in the classroom|Using items again can cut waste.|Count cups used before and after\nEnvironment|Save habitat resources|A pond edge loses reeds that shelter young animals.|Protect and replant native reeds|Remove all the pond plants|Fill the pond with rubble|Plant cover can provide shelter.|Observe changes from a safe distance\nExperiments|Ask a testable question|A team has paper towels, water and a measuring cup.|Which towel soaks up more water?|Which towel is the friendliest?|What will the weather be next year?|A testable question can be answered by measuring.|Write a measurable question\nExperiments|Keep a comparison fair|You test two ramp heights with a toy car.|Use the same car and ramp surface|Use a different car each time|Push one car but not the other|Change only the factor you are testing.|Name what stays the same\nExperiments|Repeat measurements|One roll down a ramp was unusually slow.|Repeat under the same conditions|Erase the result and stop|Change everything before trying again|Repeating gives more reliable evidence.|Log each result\nExperiments|Draw an evidence-based conclusion|Three equal ice cubes melted sooner in sun than shade.|In this test, the cubes melted faster in sun|All ice melts at exactly the same speed|No future test can change our idea|Limit a conclusion to the evidence collected.|Explain what your data show");
  const design = rows("\nLocate|Use left and right|A marker is one tile left of the gate.|Left|Right|Below|Read position from the stated reference point.|Place a marker beside a gate\nLocate|Use rows and columns|A crate is in row 2, column 3.|Row 2, column 3|Row 3, column 2|Row 1, column 1|Look up the row before the column.|Mark a grid location\nLocate|Compare distance|One route uses three equal tiles. Another uses five.|Three tiles|Five tiles|Eight tiles|Compare lengths using the same units.|Choose the shorter route\nLocate|Identify a simple boundary|A square fence has four straight sides enclosing a plot.|Four sides|Three sides|One curved side|Count edges all the way around.|Trace a square boundary\nPlan|Use a sequence|A box must be opened before its contents can be counted.|Open, then count|Count, then open|Close, then leave|Order steps by dependency.|Plan two linked actions\nPlan|Follow a turn|A robot faces north and makes one right-angle turn to its right.|East|West|South|A right turn from north points east.|Trace a quarter turn\nPlan|Read a boundary condition|A path ends at a blocked cell.|Replan before the blocked cell|Cross the blocked cell|Take away all signs|A valid plan respects obstacles.|Choose an open route\nPlan|Calculate a total length|Three pieces are each 4 units long.|12 units|7 units|16 units|Multiply the number of equal pieces by their length.|Combine parts of a route\nBuild|Choose a strong shape|A square frame wobbles sideways without bracing.|Add a diagonal to form triangles|Remove a corner|Paint the frame|A triangular brace helps a frame resist changing shape.|Compare a braced and unbraced frame\nBuild|Spread a load|A platform sags when the whole load sits at its centre.|Distribute items across the platform|Add everything to the middle|Remove a supporting leg|Avoid concentrating the load in one area.|Plan an even distribution\nBuild|Understand a foundation|A tower leans on soft uneven ground.|Make a level, stable base|Make it taller immediately|Put more weight at the top|A level base makes the structure more stable.|Compare two base designs\nBuild|Recognise reflection symmetry|A shape folds so its left and right sides match.|Line of symmetry|Random border|Unequal diagonal|A fold line can show matching halves.|Check matching sides\nImprove|Find an inefficient loop|A robot returns to its starting point before using the direct route.|Remove the unnecessary loop|Add another loop|Erase the destination|Remove steps that do not help reach the goal.|Shorten an existing plan\nImprove|Use a budget|Three supplies cost 4, 3 and 2 coins. You have 8 coins.|Choose which supplies are essential|Buy them all for 9 coins|Spend without checking prices|The total of 9 is greater than the available 8.|Prioritise within a limit\nImprove|Check a failed step|A route crosses a cell later marked closed.|Find the first step that enters the cell|Change the last step only|Redraw the start as the finish|Find the exact point where the route fails.|Debug a plan\nImprove|Think about accessibility|A building entrance has steps but no step-free route.|Add a usable step-free route|Move the sign inside|Make the steps higher|Different people need access to the same place.|Evaluate who can use a design\nTest|Compare two plans|Two paths meet the same goal. One uses 7 steps, the other 10.|The 7-step path is shorter|The 10-step path is shorter|They have equal length|Compare the same measure for both plans.|Choose with numerical evidence\nTest|Identify a trade-off|A route saves time but crosses an exposed area in a storm.|A longer sheltered route may be safer|Always select the fastest route|Ignore the weather|Speed is only one condition.|Weigh safety and time\nTest|Use a model|A small cardboard bridge shows where a beam bends.|Test a reinforcing idea on the model|Assume all full-size bridges are identical|Ignore what bends|Models can help study a design before building it.|Use a model to guide a change\nTest|Control a variable|You compare two bridge shapes under the same load.|Keep materials and load the same|Change shape, material and load together|Use no load on one bridge|A fair comparison changes one factor.|Plan a fair design test\nApply|Choose a safe alternative route|A flood blocks the shortest route to school.|Use a signed dry route with an adult|Cross floodwater because it is shorter|Remove the warnings|A new constraint can change the best plan.|Replan under a safety constraint\nApply|Interpret a map scale|Each grid square stands for 10 metres. A route uses 6 squares.|60 metres|16 metres|6 metres|Multiply map units by the scale.|Convert map length to actual distance\nApply|Combine a plan and a budget|One route is shorter but needs supplies over budget.|Choose a route that meets both limits|Choose by distance only|Choose the most expensive supplies|A useful solution satisfies all required constraints.|Check more than one criterion\nApply|Make a backup plan|A village route depends on one narrow crossing.|Prepare a safe alternative crossing|Remove all maps|Use the crossing under every condition|A fallback helps when the first route is unavailable.|Plan for an interruption");
  const community = rows("\nCare|Notice a classmate who needs help|A classmate drops books while carrying too much.|Offer to help carry some|Laugh at the books|Walk over the books|Notice a need and offer help.|Choose a caring response\nCare|Include a newcomer|A new player does not know the rules.|Explain the rules and invite them to join|Exclude the player|Hide the equipment|Sharing information helps others join.|Practise inclusion\nCare|Listen and take turns|Two friends are trying to speak at once.|Let each person finish|Interrupt both friends|Decide without listening|Understanding requires listening.|Choose a fair way to listen\nCare|Say thank you with a reason|A neighbour returns a missing basket.|Thank them for returning the basket|Ask for another basket immediately|Pretend nobody helped|Name what you are thankful for.|Express gratitude clearly\nFairness|Share time fairly|Four players want the same ball.|Agree on timed turns|Give one player the whole session|Hide the ball|Set a rule everyone can follow.|Plan fair turns\nFairness|Respect shared rules|The team changes a rule after scoring.|Discuss and agree before the next game|Change the rule secretly|Only tell the winning team|Rules should be known before play.|Recognise a fair process\nFairness|Return something borrowed|A friend lent you a pencil for one lesson.|Return it when promised|Keep it without asking|Pass it to someone else|Keeping a promise builds trust.|Act responsibly with borrowed things\nFairness|Share by need|One child has several sheets and another has none.|Give enough so both can work|Give all sheets to one child|Hide the extra paper|Fairness sometimes means responding to different needs.|Choose an equitable allocation\nHonesty|Correct a mistake|You receive more change than you paid for.|Tell the shopkeeper and return the extra|Hide it|Blame another customer|Honesty includes correcting a mistake that benefits you.|Practise returning extra change\nHonesty|Tell what you actually saw|Friends ask about a broken cup you did not see break.|Say you did not see what happened|Guess and call it a fact|Repeat a rumour as proof|Uncertainty is an honest answer.|Distinguish evidence from guesses\nHonesty|Accept responsibility|You knocked over a pot accidentally.|Explain what happened and ask how to help|Blame someone else|Hide the pot|Taking responsibility helps repair harm.|Choose a repair action\nHonesty|Respect another person’s work|You use a friend’s idea in a group display.|Say who shared the idea|Claim it was only yours|Erase names from the display|Give credit for contributions.|Attribute an idea\nCooperation|Divide roles|A group must set up chairs and signs.|Agree who will do each job|Have everyone do one job only|Leave every job for one pupil|Roles help a group cover the work.|Plan a division of work\nCooperation|Share a disagreement respectfully|Two groups want the same room at the same time.|Discuss times that both groups can use|Shout until one group leaves|Lock the room|Listen to needs and look for a compromise.|Resolve a shared-resource problem\nCooperation|Ask for safe help|A heavy branch blocks the school path.|Keep clear and tell a responsible adult|Move it alone|Ask younger children to climb it|Get help when the task is unsafe alone.|Identify the right helper\nCooperation|Change a plan together|A planned meeting place is closed.|Agree on another place and tell everyone|Move without telling others|Wait in an unsafe spot|Communicate changes to everyone involved.|Update a group plan\nStewardship|Care for shared water|A public tap keeps dripping.|Tell the caretaker so it can be repaired|Leave it until tomorrow without telling anyone|Open the tap wider|Small losses add up when they continue.|Protect a shared resource\nStewardship|Use resources again|An old notebook has many clean pages.|Use the blank pages for drafts|Throw it into the road|Buy new paper before looking|Reuse useful material before replacing it.|Choose a resource-saving action\nStewardship|Protect a community path|People shortcut through a planted area.|Use and sign the marked path|Remove all plants|Move the path through the new bed|Separate walking space from planted areas.|Protect a shared space\nStewardship|Protect others’ privacy|You are about to share a photo of a classmate.|Ask their permission first|Post without asking|Add the classmate’s address|People should decide what is shared about them.|Make a responsible sharing choice\nLeadership|Gather evidence before deciding|The class is choosing which school area needs help first.|Inspect each area and ask people using it|Guess without visiting|Choose only your favourite corner|A decision improves when it uses evidence and views.|Compare community needs\nLeadership|Plan and assign responsibilities|A clean-up needs gloves, bags and a safe collection point.|Check supplies, safety and roles before starting|Begin without telling anyone|Ask children to handle sharp waste|Planning helps people work safely.|Set a practical action plan\nLeadership|Check that an action worked|The class added signs to stop litter at a gate.|Compare litter counts before and after|Assume signs always work|Count rubbish at an unrelated site|Use comparable evidence to evaluate a change.|Measure an outcome\nLeadership|Revise a fair decision|A plan helps one group but makes access harder for another.|Listen and revise the plan to include both groups|Keep the plan and ignore the feedback|Give up on all improvements|A leader can adjust a plan after listening.|Improve a plan using feedback");
  const surveys = {
    racing: ["Mathematics", "road supplies", 5],
    runner: ["Wildlife", "savannah trail", 3],
    penalty: ["Mathematics", "football training", 3],
    pilot: ["Science", "flight field notes", 3],
    village: ["Design", "village planning", 3],
    kitchen: ["Science", "kitchen notebook", 3],
    bubbles: ["Mathematics", "bubble groups", 3],
    jungle: ["English", "jungle trail signs", 4],
    rescue: ["Wildlife", "rescue field station", 3],
    farm: ["Science", "farm notebook", 3],
    bridge: ["Design", "bridge engineering", 3],
    ocean: ["Wildlife", "coast expedition", 3],
    balloons: ["Mathematics", "balloon bundles", 3],
    letters: ["English", "word workshop", 3],
    memory: ["Wildlife", "field guide card pairs", 3],
    robot: ["Design", "robot route planning", 3],
    market: ["Mathematics", "market stock", 3],
    shapes: ["Mathematics", "shape workshop", 3],
    speak: ["English", "spoken door clues", 3],
    faith: ["Community", "values reflection", 3]
  };
  const tracks = { Mathematics: math, English: english, Wildlife: animals, Science: science, Design: design, Community: community };
  const racingIndices = [0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 18, 20, 22, 23];
  const games = Object.keys(surveys);
  const variantOffsets = { runner: 1, pilot: 1, village: 2, kitchen: 2, jungle: 1, memory: 2, ocean: 3, speak: 2, shapes: 3, robot: 1 };
  const statement = (text, answer, wrong, context = "", explanation = "") => ({
    text,
    answer: String(answer),
    choices: [String(answer), ...wrong.map(String)],
    context,
    explanation
  });
  const numeric = (text, n, context = "") => statement(text, n, [n + 1, n === 0 ? 2 : n - 1], context);
  const THEMES = {
    racing: { things: ["tyres", "fuel cans", "cones", "flags", "spanners"], people: "mechanics", place: "Pit stop", box: "toolbox", boxes: "toolboxes" },
    penalty: { things: ["footballs", "cones", "bibs", "water bottles", "socks"], people: "players", place: "Training ground", box: "kit bag", boxes: "kit bags" },
    bubbles: { things: ["bubbles", "soap drops", "sparkles", "rainbows", "pops"], people: "friends", place: "Bubble park", box: "bucket", boxes: "buckets" },
    balloons: { things: ["balloons", "ribbons", "stars", "party hats", "sweets"], people: "guests", place: "Party room", box: "party box", boxes: "party boxes" },
    market: { things: ["mangoes", "bananas", "coins", "oranges", "tomatoes"], people: "shoppers", place: "Market stall", box: "basket", boxes: "baskets" },
    shapes: { things: ["triangles", "squares", "circles", "blocks", "tiles"], people: "builders", place: "Shape workshop", box: "tray", boxes: "trays" }
  };
  const pickV = (list, n) => list[(n % list.length + list.length) % list.length];
  function mathItem(topic, level, i, seed, setting, id) {
    const a = topic === 0 ? i + 1 + seed % 4 : level + i + seed;
    const b = 2 + i + seed % 3;
    const c = 3 + i % 3;
    const total = a + b;
    const share = b * c;
    const th = THEMES[id] || { things: ["items", "objects", "pieces", "things", "parts"], people: "friends", place: "Mission: " + setting, box: "box", boxes: "boxes" };
    const t = pickV(th.things, i + seed), t2 = pickV(th.things, i + seed + 2), v = i + seed;
    const note = th.place + ".";
    const say = (...forms) => {
      const x = pickV(forms, v);
      return x[0].toUpperCase() + x.slice(1);
    };
    switch (topic) {
      case 0:
        return numeric(say("How many marks do you see?", "Count the marks. How many?", "How many " + t + " are shown by the marks?"), a, Array(a).fill("●").join(" "));
      case 1:
        return numeric(say("One group has " + a + " " + t + " and another has " + total + ". How many more are in the larger group?", "You have " + a + " " + t + ". Your friend has " + total + ". How many more does your friend have?", "How many more is " + total + " than " + a + "?"), b, note);
      case 2:
        return numeric(say("What number has " + b + " tens and " + c + " ones?", "Write the number made of " + b + " tens and " + c + " ones.", b + " bundles of ten " + t + " and " + c + " single ones. How many " + t + "?"), 10 * b + c, note);
      case 3:
        return numeric(say("One group has " + a + " " + t + ". Another group has " + b + ". How many altogether?", "There are " + a + " " + t + " and " + b + " " + t2 + ". How many things in total?", "Add " + a + " and " + b + ". What do you get?"), total, note);
      case 4:
        return numeric(say(a + " + □ = " + total + ". What belongs in the box?", "What number makes " + a + " + ? = " + total + "?", "You have " + a + " " + t + " and need " + total + ". How many more do you need?"), b, note);
      case 5:
        return numeric(say("Start at " + (7 + i) + ". Add " + (b + 5) + " by making a ten first. What total do you reach?", "Make a ten to add " + (7 + i) + " + " + (b + 5) + ". What is the total?", 7 + i + " " + t + " and " + (b + 5) + " more. Use a ten to find the total."), 12 + i + b, note);
      case 6:
        return numeric(say("Add " + a + ", " + b + " and " + c + ". What is the total?", "Three " + th.people + " bring " + a + ", " + b + " and " + c + " " + t + ". How many in all?", "What is " + a + " + " + b + " + " + c + "?"), total + c, note);
      case 7:
        return numeric(say("Start with " + total + ". Take away " + b + ". How many remain?", "There are " + total + " " + t + ". " + b + " are used. How many are left?", total + " − " + b + " = ?"), a, note);
      case 8:
        return numeric(say("What is the difference between " + (total + c) + " and " + a + "?", "How far apart are " + a + " and " + (total + c) + "?", "One team has " + (total + c) + " " + t + ", the other has " + a + ". What is the difference?"), b + c, note);
      case 9:
        return numeric(say("After removing " + b + ", " + a + " remain. How many were there at the start?", "Some " + t + " were in the " + th.box + ". " + b + " were taken and " + a + " are left. How many were there first?", "□ − " + b + " = " + a + ". What is □?"), total, note);
      case 10:
        return numeric(say("There are " + c + " groups with " + b + " in each. How many in all?", c + " " + th.people + " each have " + b + " " + t + ". How many " + t + " altogether?", "What is " + c + " × " + b + "?"), share, note);
      case 11:
        return numeric(say("How many spaces in " + c + " rows of " + a + "?", t + " are set out in " + c + " rows of " + a + ". How many are there?", "An array has " + c + " rows and " + a + " columns. How many in total?"), c * a, note);
      case 12:
        return numeric(say("A supply list needs " + a + " items. Make " + c + " times that number. How many?", "We need " + c + " times as many " + t + " as " + a + ". How many is that?", "Multiply " + a + " by " + c + "."), a * c, note);
      case 13:
        return numeric(say("Share " + share + " items equally among " + c + " people. How many does each get?", "Share " + share + " " + t + " equally between " + c + " " + th.people + ". How many each?", "What is " + share + " ÷ " + c + "?"), b, note);
      case 14:
        return numeric(say("Make groups of " + b + " from " + (share + b + i * b) + ". How many full groups?", "Put " + (share + b + i * b) + " " + t + " into sets of " + b + ". How many sets?", "How many " + b + "s are in " + (share + b + i * b) + "?"), c + 1 + i, note);
      case 15:
        return numeric(say("Pack " + (share + 1 + i % b) + " items in bundles of " + b + ". How many are left over?", "Pack " + (share + 1 + i % b) + " " + t + " into bags of " + b + ". How many are left outside the bags?", "What is the remainder when " + (share + 1 + i % b) + " is divided by " + b + "?"), 1 + i % b, note);
      case 16:
        return numeric(say("What is one half of " + 2 * a + "?", "Half of the " + 2 * a + " " + t + " are used. How many is that?", "Split " + 2 * a + " into two equal parts. How big is each part?"), a, note);
      case 17:
        return numeric(say("What is one third of " + 3 * a + "?", "A third of " + 3 * a + " " + t + " go to each team. How many does a team get?", "Share " + 3 * a + " into three equal parts. How big is one part?"), a, note);
      case 18:
        return numeric(say("What is three quarters of " + 4 * a + "?", "Three quarters of " + 4 * a + " " + t + " are ready. How many are ready?", "Find ¾ of " + 4 * a + "."), 3 * a, note);
      case 19:
        return numeric(say("Fill the missing top number: 1/2 = □/" + 2 * b + ".", "Which number makes 1/2 equal to □/" + 2 * b + "?", "Half of " + 2 * b + " " + t + " is how many?"), b, note);
      case 20:
        return numeric(say("Start with " + a + " supplies, collect " + b + " more, then deliver " + c + ". How many are left?", "You have " + a + " " + t + ", get " + b + " more and give away " + c + ". How many now?", a + " + " + b + " − " + c + " = ?"), total - c, note);
      case 21:
        return numeric(say("There are " + c + " trays of " + a + " plus " + b + " loose pieces. How many pieces altogether?", c + " " + th.boxes + " hold " + a + " " + t + " each, and " + b + " more are loose. How many in total?", "What is " + c + " × " + a + " + " + b + "?"), c * a + b, note);
      case 22:
        return numeric(say("Each box holds " + b + " pieces. How many boxes do you need for " + (share + 1) + " pieces, including the final partly filled box?", "A " + th.box + " fits " + b + " " + t + ". How many are needed for " + (share + 1) + " " + t + "?", "How many groups of " + b + " are needed to hold " + (share + 1) + "? Count a part group too."), c + 1, note);
      case 23:
        return numeric(say("Start with " + (3 * a + b) + ", use " + b + ", then save a third of what is left. How many do you save?", "From " + (3 * a + b) + " " + t + ", " + b + " are used. One third of the rest is kept. How many are kept?", "Take " + b + " from " + (3 * a + b) + ", then find one third. What is the answer?"), a, note);
    }
    throw new Error("Unknown maths objective");
  }
  const writingPrompts = [
    "Write a new sentence about an animal moving. Use a verb that shows how it moves.",
    "Write a sentence that shows someone is nervous through an action they take.",
    "Begin a story with a named character and a problem the character notices.",
    "Describe a quiet place. Include one sound a visitor could hear.",
    "End a short story in which a missing object is found just in time."
  ];
  function englishItems(index, vary = 0) {
    const row = english[index];
    const peers = english.filter((r) => r !== row && r[0] === row[0]);
    const alternatives = peers.slice(0, 2);
    const primary = statement(row[6], row[3], [row[4], row[5]], row[2]);
    const tasks = [
      primary,
      statement(pickV(["Which completed reading fits this clue?", "Which finished sentence matches the clue?", "Which answer completes the clue correctly?", "Read the clue. Which line fits it best?"], index + vary), row[7], alternatives.map((r) => r[7]), row[2]),
      statement(pickV(["Which instruction would help you solve the clue?", "Which tip helps you work this out?", "What should you do to solve this?", "Which hint fits this clue?"], index + vary + 1), row[1], alternatives.map((r) => r[1]), row[2] + " · " + row[6])
    ];
    if (row[0] === "Creative Writing") tasks[2] = { text: writingPrompts[index - 19], context: "Write your own idea. Re-read it before continuing.", format: "writing" };
    tasks.push(statement(pickV(["Read the clue again. Which example practises this same skill?", "Which example uses the same skill?", "Which clue is practising the same thing?", "Find another example of this skill."], index + vary + 2), row[2], alternatives.map((r) => r[2]), row[1]));
    return tasks;
  }
  const ASK = [
    ["Which answer fits this situation?", "What is the best answer here?", "Read the clue. Which answer is right?", "Which choice matches what you read?", "Which one is correct here?", "Look at the clue. What is the answer?", "Think about the clue. Which answer fits?"],
    ["Which observation or reason supports your answer?", "Why is that answer right?", "Which clue proves your answer?", "What evidence backs up your answer?", "Which fact helps you know?", "How can you tell you are right?", "Which reason fits best?"],
    ["What would be the best next task for this mission?", "What should you do next?", "What is the best next step?", "Which task would help most now?", "What would a good explorer do next?", "Choose the best next action.", "What is a smart thing to do now?"]
  ];
  function fieldItems(track, index, setting, vary = 0) {
    const r = track[index];
    const alternatives = track.filter((row) => row !== r && row[0] === r[0]).slice(0, 2);
    return [
      statement(pickV(ASK[0], vary), r[3], [r[4], r[5]], r[2], r[6]),
      statement(pickV(ASK[1], vary + 2), r[6], alternatives.map((row) => row[6]), r[2]),
      statement(pickV(ASK[2], vary + 4), r[7], alternatives.map((row) => row[7]), setting + " · " + r[2])
    ];
  }
  const hooks = {
    racing: "Road gates",
    runner: "Trail observation stops",
    penalty: "Match analysis breaks",
    pilot: "Flight notebook stops",
    village: "Planning inspections",
    kitchen: "Kitchen notebook stops",
    bubbles: "Cluster analysis breaks",
    jungle: "Trail forks",
    rescue: "Rescue case decisions",
    farm: "Farm notebook decisions",
    bridge: "Crossing design decisions",
    ocean: "Expedition decisions",
    balloons: "Balloon challenges and in-flight number checks",
    letters: "Letter and writing challenges",
    memory: "Field clue and answer pairs",
    robot: "Route design checks",
    market: "Customer calculations",
    shapes: "Shape design checks",
    speak: "Door clues and speaking/writing tasks",
    faith: "Values decisions"
  };
  const direct = /* @__PURE__ */ new Set(["racing", "jungle", "rescue", "farm", "bridge", "ocean", "letters", "balloons", "faith", "speak", "memory"]);
  function game(id, level) {
    const [domain, setting, count] = surveys[id];
    const index = id === "racing" ? racingIndices[level - 1] : level - 1;
    const track = tracks[domain];
    const stage = track[index][0];
    const peers = track.map((row, i) => row[0] === stage ? i : -1).filter((i) => i >= 0);
    const trackIndex = peers[(peers.indexOf(index) + (variantOffsets[id] || 0)) % peers.length];
    const [, topic, focus] = track[trackIndex];
    const items = domain === "Mathematics" ? Array.from({ length: count }, (_, i) => mathItem(index, level, i, games.indexOf(id) + 1, setting, id)) : domain === "English" ? englishItems(trackIndex, games.indexOf(id) * 3 + level) : fieldItems(track, trackIndex, setting, games.indexOf(id) * 5 + level * 3);
    const selected = id === "jungle" ? items.filter((item) => item.format !== "writing").concat(items.filter((item) => item.format === "writing")) : items.slice(0, count);
    return {
      id,
      level,
      domain,
      stage,
      topic,
      focus: domain === "Mathematics" ? focus : topic,
      objective: domain === "Mathematics" ? focus + " during " + setting : topic + " using " + setting,
      difficulty: Math.min(6, 1 + Math.floor(index / 4)),
      mode: hooks[id],
      direct: direct.has(id),
      items: selected.map((item, i) => __spreadProps(__spreadValues({}, item), { id: id + ":" + level + ":" + (i + 1) }))
    };
  }
  const safariMap = [
    ["Food preparation", "Prepare ingredients safely and follow a recipe", "Practical activity"],
    ["Recognition", "Identify wildlife using visible clues", "Field identification"],
    ["Habitats", "Match an animal to the place that meets its needs", "Habitat matching"],
    ["Diets", "Group animals by the foods they eat", "Food evidence"],
    ["Classification", "Classify by observable traits and life cycles", "Field classification"],
    ["Ecosystems", "Trace relationships between plants and animals", "Food chain"],
    ["Conservation", "Choose actions that reduce disturbance or pollution", "Conservation decision"]
  ];
  const safariIndices = [null, 1, 5, 9, 14, 17, 22];
  function story(episode) {
    const [stage, objective, mode] = safariMap[episode - 1];
    return {
      id: "safari",
      level: episode,
      domain: episode === 1 ? "Science" : "Wildlife",
      stage,
      topic: stage,
      focus: objective,
      objective,
      difficulty: episode,
      mode,
      practical: episode === 1 ? ["Read the invitation", "Select the ingredients", "Pay at the market", "Prepare the salad", "Invite a guest"] : [],
      items: episode === 1 ? [] : fieldItems(animals, safariIndices[episode - 1], "Safari with Nuru").map((q, i) => __spreadProps(__spreadValues({}, q), { id: "safari:" + episode + ":" + (i + 1) }))
    };
  }
  return { games, game, story, safariCount: safariMap.length };
})();
if (typeof module !== "undefined" && module.exports) module.exports = EpisodeContent;
