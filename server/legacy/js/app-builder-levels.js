const APP_BUILDER_LEVELS = [
  {
    id: "early",
    title: "Pre-primary",
    focus: "Put actions in order, make matches and count taps.",
    projects: [
      {
        id: "handwashing",
        kind: "sequence",
        title: "Handwashing Steps",
        goal: "Help a young learner remember how to wash their hands.",
        skill: "An algorithm puts actions in the right order.",
        items: ["Wet your hands", "Scrub with soap", "Rinse and dry"]
      },
      {
        id: "colour-cards",
        kind: "flashcards",
        title: "Colour Cards",
        goal: "Help a learner name familiar colours.",
        skill: "A tap changes which side of a card is visible.",
        sample: [{ front: "The colour of a ripe banana", back: "Yellow" }, { front: "The colour of most leaves", back: "Green" }, { front: "The colour of a ripe tomato", back: "Red" }]
      },
      {
        id: "shape-match",
        kind: "matching",
        title: "Shape Match",
        goal: "Help a classmate recognise shapes by their features.",
        skill: "The game checks whether two cards belong to the same pair.",
        sample: [{ front: "Circle", back: "A round shape with no corners" }, { front: "Triangle", back: "A shape with three sides" }, { front: "Square", back: "A shape with four equal sides" }]
      },
      {
        id: "toy-counter",
        kind: "tally",
        title: "Toy Counter",
        goal: "Help a learner count the toys put away.",
        skill: "Each tap adds one to a variable.",
        items: ["Toys put away"]
      },
      {
        id: "table-steps",
        kind: "sequence",
        title: "Set the Table",
        goal: "Help a learner get a place ready for a meal.",
        skill: "One action should finish before the next action begins.",
        items: ["Clear a space", "Put down a plate", "Put a cup beside it"]
      },
      {
        id: "classroom-baskets",
        kind: "tally",
        title: "Classroom Basket Counter",
        goal: "Count pencils and crayons as they go into their baskets.",
        skill: "Each button changes the count for its own basket.",
        items: ["Pencils", "Crayons"]
      },
      {
        id: "sound-pairs",
        kind: "matching",
        title: "First Sounds",
        goal: "Join familiar objects to their first letters.",
        skill: "The game checks a pair before recording a match.",
        sample: [{ "front": "Ball", "back": "B" }, { "front": "Sun", "back": "S" }, { "front": "Cup", "back": "C" }]
      },
      {
        id: "day-night",
        kind: "quiz",
        title: "Day and Night Quiz",
        goal: "Help a learner identify familiar times of day.",
        skill: "A correct answer adds a point.",
        sample: [{ "question": "When does the sun usually rise?", "options": ["Morning", "Midnight", "Late evening"], "correct": 0 }, { "question": "When is the sky usually darkest?", "options": ["Noon", "Night", "Morning"], "correct": 1 }, { "question": "Which thing helps you see in a dark room?", "options": ["A ruler", "A pillow", "A lamp"], "correct": 2 }]
      }
    ]
  },
  {
    id: "first",
    title: "Standards 1–2",
    focus: "Read simple rules, check actions and give feedback.",
    projects: [
      {
        id: "school-bag",
        kind: "checklist",
        title: "Pack My School Bag",
        goal: "Help a pupil check their bag before leaving for school.",
        skill: "A checkbox stores a true or false value.",
        items: ["Pack your exercise book", "Pack a pencil", "Pack your reading book"]
      },
      {
        id: "number-match",
        kind: "matching",
        title: "Number Pairs",
        goal: "Help a classmate practise adding small numbers.",
        skill: "A wrong match leaves the number of correct pairs unchanged.",
        sample: [{ front: "2 + 3", back: "5" }, { front: "4 + 2", back: "6" }, { front: "5 + 3", back: "8" }]
      },
      {
        id: "animal-homes",
        kind: "quiz",
        title: "Animal Homes Quiz",
        goal: "Help a reading group recognise where animals live.",
        skill: "An if statement awards a point for a correct answer.",
        sample: [
          { question: "Where does a frog often live?", options: ["Near a pond", "Inside a cupboard", "On a bookshelf"], correct: 0 },
          { question: "Where can you see a reef fish?", options: ["On a farm", "In the sea", "In a desert"], correct: 1 },
          { question: "Where might a zebra find grass?", options: ["In a cave", "Under the sea", "On a grassland"], correct: 2 }
        ]
      },
      {
        id: "seed-steps",
        kind: "sequence",
        title: "Plant a Seed",
        goal: "Teach a younger pupil the order for planting a seed.",
        skill: "The next action depends on the current step.",
        items: ["Put soil in a pot", "Make a small hole", "Put a seed in the hole", "Cover the seed and water it"]
      },
      {
        id: "reading-steps",
        kind: "sequence",
        title: "Daily Reading Routine",
        goal: "Help a pupil turn daily reading into a sequence.",
        skill: "An app tracks which step the reader is on.",
        items: ["Choose a book", "Read a short section", "Tell someone one thing you learnt", "Put the book away"]
      },
      {
        id: "weather-words",
        kind: "flashcards",
        title: "Weather Words",
        goal: "Help a pupil describe basic weather conditions.",
        skill: "A card has a front and a back; the current view can switch.",
        sample: [{ "front": "Windy", "back": "Air is moving strongly" }, { "front": "Rainy", "back": "Drops of water fall from clouds" }, { "front": "Sunny", "back": "The sun is shining" }]
      },
      {
        id: "sports-kit",
        kind: "checklist",
        title: "Sports-Day Kit",
        goal: "Help a pupil check their things before sports day.",
        skill: "Completion stays saved after the app closes.",
        items: ["Pack a water bottle", "Pack sports shoes", "Check the start time"]
      },
      {
        id: "library-signs",
        kind: "quiz",
        title: "Library Signs Quiz",
        goal: "Help a pupil understand labels in a library.",
        skill: "Feedback shows the correct answer when the learner chooses a wrong answer.",
        sample: [{ "question": "Which sign tells you where to bring a book back?", "options": ["Read here", "Return books here", "Art room"], "correct": 1 }, { "question": "What does Quiet Study ask you to do?", "options": ["Keep your voice low", "Sing a song", "Move the shelf"], "correct": 0 }, { "question": "Where would you look for a made-up story?", "options": ["Maps", "Help desk", "Fiction"], "correct": 2 }]
      }
    ]
  },
  {
    id: "middle",
    title: "Standards 3–4",
    focus: "Organise information, save progress and explain bugs.",
    projects: [
      {
        id: "library-words",
        kind: "flashcards",
        title: "Library Word Coach",
        goal: "Help new readers understand library instructions.",
        skill: "An array stores cards in order and an index selects one.",
        sample: [{ front: "Borrow", back: "Take an item to use and return it later" }, { front: "Catalogue", back: "A list of the items in a collection" }, { front: "Due date", back: "The day an item should be returned" }]
      },
      {
        id: "homework",
        kind: "checklist",
        title: "Homework Planner",
        goal: "Help a pupil list homework, mark it done and find it again after reopening the app.",
        skill: "A list records each task and its completion status.",
        items: ["Read a chapter", "Finish a maths exercise", "Review spelling words"]
      },
      {
        id: "weather-observer",
        kind: "tally",
        title: "Weather Observer",
        goal: "Count how often a class observes different weather.",
        skill: "Several counters store separate values in one object.",
        items: ["Sunny observations", "Cloudy observations", "Rainy observations"]
      },
      {
        id: "school-garden",
        kind: "adventure",
        title: "School Garden Adventure",
        goal: "Help a pupil explore choices for caring for a school garden.",
        skill: "The first decision selects a branch and a second decision selects an ending.",
        sample: {
          opening: "Your class garden has dry soil and a pile of fallen leaves. Which job will you do first?",
          paths: [
            { choice: "Check the soil", scene: "The soil is dry around two seedlings.", endings: [{ choice: "Water the roots", outcome: "The seedlings get water where they need it." }, { choice: "Plan a watering rota", outcome: "Your class shares the watering work fairly." }] },
            { choice: "Collect the leaves", scene: "The leaves can help the garden in different ways.", endings: [{ choice: "Make compost", outcome: "The leaves begin to break down into compost." }, { choice: "Cover bare soil", outcome: "The leaf cover helps slow water loss from the soil." }] }
          ]
        }
      },
      {
        id: "reading-target",
        kind: "decision",
        title: "Reading Target Checker",
        goal: "Help a reading group check whether it met a weekly page goal.",
        skill: "Meeting a minimum includes the exact target.",
        limit: 20,
        input: "Pages read",
        direction: "minimum",
        yes: "Reading target reached",
        no: "Keep reading to reach the target"
      },
      {
        id: "length-converter",
        kind: "converter",
        title: "Metres to Centimetres",
        goal: "Help a class convert measurements recorded in metres to centimetres.",
        skill: "Multiplying by the same factor gives a predictable conversion.",
        factor: 100,
        input: "Metres",
        output: "centimetres"
      },
      {
        id: "class-duty",
        kind: "checklist",
        title: "Class Duty Planner",
        goal: "Help a class make a shared list of end-of-day duties.",
        skill: "Changing the task list should preserve the status of tasks you keep.",
        items: ["Arrange books", "Wipe the board", "Check the materials shelf"]
      },
      {
        id: "plant-parts",
        kind: "matching",
        title: "Plant Parts Match",
        goal: "Help a class connect plant parts to their functions.",
        skill: "Test a wrong pair before checking all correct pairs.",
        sample: [{ "front": "Roots", "back": "Take in water from the soil" }, { "front": "Stem", "back": "Supports leaves and carries water" }, { "front": "Leaves", "back": "Use light to make food" }]
      }
    ]
  },
  {
    id: "upper",
    title: "Standards 5–6",
    focus: "Validate inputs, compare rules and build a useful tool.",
    projects: [
      {
        id: "water-survey",
        kind: "tally",
        title: "Water-Saving Survey",
        goal: "Help a class record which water-saving habits pupils choose.",
        skill: "The app updates one category at a time and undo reverses its latest change.",
        items: ["Turn off the tap", "Report a leak", "Reuse water for plants", "Use a bucket"]
      },
      {
        id: "budget",
        kind: "budget",
        title: "School Supplies Budget",
        goal: "Help a learner plan a school supplies purchase within a TSh 10,000 budget.",
        skill: "The remaining amount equals the budget minus the sum of expenses.",
        budget: 1e4,
        items: [{ label: "Exercise book", amount: 2500 }, { label: "Pencils", amount: 1500 }]
      },
      {
        id: "fraction-check",
        kind: "quiz",
        title: "Fraction Check",
        goal: "Help a pupil spot common errors in fractions.",
        skill: "Test equivalent answers and confirm how the app handles zero points.",
        sample: [
          { question: "Which fraction equals 1/2?", options: ["2/3", "3/6", "1/4"], correct: 1 },
          { question: "Which fraction is larger?", options: ["5/8", "1/8", "3/8"], correct: 0 },
          { question: "What is 2/7 + 3/7?", options: ["5/14", "6/7", "5/7"], correct: 2 }
        ]
      },
      {
        id: "recycling",
        kind: "adventure",
        title: "Recycling Decision Game",
        goal: "Help a school club choose what to do with clean paper and reusable containers.",
        skill: "Test two independent paths and confirm each ending matches the choices.",
        sample: {
          opening: "The school club has collected clean paper and washed containers after an event.",
          paths: [
            { choice: "Sort the paper", scene: "Some sheets are blank on one side.", endings: [{ choice: "Make a notes pad", outcome: "The club reuses the blank sides for notes." }, { choice: "Ask where to recycle it", outcome: "You check which paper the recycler accepts." }] },
            { choice: "Sort the containers", scene: "Some sturdy containers can be used again.", endings: [{ choice: "Store art materials", outcome: "The art group uses them to organise its supplies." }, { choice: "Check recycling rules", outcome: "The club sends only accepted materials to recycling." }] }
          ]
        }
      },
      {
        id: "capacity-converter",
        kind: "converter",
        title: "Litres to Millilitres",
        goal: "Help a science group record liquid measurements in one unit.",
        skill: "A decimal input like 0.5 should produce an exact measurement.",
        factor: 1e3,
        input: "Litres",
        output: "millilitres"
      },
      {
        id: "club-capacity",
        kind: "decision",
        title: "Club Capacity Checker",
        goal: "Help a club know whether its room has enough seats.",
        skill: "A maximum condition includes the limit and rejects larger values.",
        limit: 30,
        input: "People attending",
        direction: "maximum",
        yes: "The group fits in the room",
        no: "The group needs a larger room"
      },
      {
        id: "poster-cost",
        kind: "budget",
        title: "Class Poster Budget",
        goal: "Help a class plan materials for a science display using TSh 12,000.",
        skill: "Show a deficit only when spending is greater than the budget.",
        items: [{ "label": "Card sheets", "amount": 3500 }, { "label": "Markers", "amount": 4e3 }],
        budget: 12e3
      },
      {
        id: "map-scale",
        kind: "quiz",
        title: "Map Scale Quiz",
        goal: "Help a pupil use scale to estimate a real distance.",
        skill: "Use small boundary cases to catch arithmetic and scoring mistakes.",
        sample: [{ "question": "A map uses 1 cm for 2 km. What is 3 cm in real life?", "options": ["5 km", "6 km", "8 km"], "correct": 1 }, { "question": "On this map, how far is 0 cm?", "options": ["0 km", "1 km", "2 km"], "correct": 0 }, { "question": "How many centimetres on this map represent 8 km?", "options": ["2 cm", "8 cm", "4 cm"], "correct": 2 }]
      }
    ]
  },
  {
    id: "final",
    title: "Standard 7",
    focus: "Define a real problem, customise an app and record proof that it works.",
    projects: [
      {
        id: "community-checklist",
        kind: "checklist",
        title: "Community Project Planner",
        goal: "Choose a project your class could run and design a checklist that helps the team finish it.",
        skill: "Write acceptance tests for saving, reopening and completing a task.",
        items: ["Agree on the goal", "List the materials", "Check the results"]
      },
      {
        id: "event-budget",
        kind: "budget",
        title: "Class Event Budget",
        goal: "Plan a class event with limited funds and explain what happens when costs go over budget.",
        skill: "Check the boundary at zero, reject invalid inputs and retest after removing an expense.",
        budget: 2e4,
        items: [{ label: "Paper supplies", amount: 5e3 }, { label: "Display materials", amount: 8500 }]
      },
      {
        id: "community-count",
        kind: "tally",
        title: "Community Data Collector",
        goal: "Choose an observation your group can count without collecting personal information.",
        skill: "Compare categories, verify undo and reopen the project to check that counts persist.",
        items: ["Paper items", "Plastic items", "Other items"]
      },
      {
        id: "service-guide",
        kind: "sequence",
        title: "Guide for a New Student",
        goal: "Design an interactive sequence that explains an unfamiliar school process.",
        skill: "Reproduce an ordering mistake, correct the steps and retest from the start.",
        items: ["Read the class timetable", "Find the correct room", "Prepare your materials", "Check the first task"]
      },
      {
        id: "library-seats",
        kind: "decision",
        title: "Library Seat Checker",
        goal: "Help a library group decide if an activity exceeds its seating limit.",
        skill: "Record and repeat tests for below, exactly at and above the limit.",
        limit: 24,
        input: "Seats needed",
        direction: "maximum",
        yes: "This booking fits",
        no: "Choose a space with more seats"
      },
      {
        id: "scale-worksheet",
        kind: "converter",
        title: "Kilograms to Grams",
        goal: "Help a group standardise material measurements before comparing totals.",
        skill: "Use zero, a fractional value and a large value to test one shared formula.",
        factor: 1e3,
        input: "Kilograms",
        output: "grams"
      },
      {
        id: "repair-plan",
        kind: "checklist",
        title: "Repair and Reuse Planner",
        goal: "Design a plan to sort classroom materials for repair and reuse.",
        skill: "Change the plan after feedback, then check that saved items and notes still reopen.",
        items: ["List materials", "Choose what to repair", "Check what can be reused", "Note what was repaired"]
      },
      {
        id: "garden-cost",
        kind: "budget",
        title: "School Garden Budget",
        goal: "Help a club compare supplies for a garden within TSh 30,000.",
        skill: "Explain how an edit affects the saved expenses and the final balance.",
        items: [{ "label": "Seeds", "amount": 6e3 }, { "label": "Watering can", "amount": 11e3 }],
        budget: 3e4
      }
    ]
  }
];
function appBuilderLevel(child) {
  const grade = String(child.grade || "").trim();
  if (/^(awali|pre[- ]?(primary|unit|school)|sijaanza shule)/i.test(grade)) return APP_BUILDER_LEVELS[0];
  const match = /^(?:Darasa la|Standard|Grade|Std\.?)\s*([1-7])$/i.exec(grade);
  const year = match ? Number(match[1]) : Math.max(0, Math.min(7, ageYears(child.birth) - 6));
  return APP_BUILDER_LEVELS[Math.ceil(year / 2)];
}
