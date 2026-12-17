const APP_BUILDER_LESSONS = [
  {
    title: 'Think like an app builder',
    idea: 'Start with a person and a problem. A library visitor wants to find a book. The app needs an input, an action and a result.',
    tasks: [
      ['INPUT: type a book title\nACTION: tap Search\nRESULT: see matching books', 'Which line is the input?', ['See matching books', 'Type a book title', 'Tap Search'], 1, 'The input is the information the visitor gives the app.'],
      ['1. Read the search word\n2. Find matching books\n3. Show the results', 'What must happen before the app shows results?', ['Find matching books', 'Close the app', 'Clear every book'], 0, 'The app finds the matches before showing them.'],
    ],
  },
  {
    title: 'Read code line by line',
    idea: 'A variable gives a value a name. Read the lines from top to bottom and keep track of what changes.',
    tasks: [
      ['let score = 2;\nscore = score + 1;\nshow(score);', 'What will the app show?', ['2', '4', '3'], 2, 'The second line adds one to the starting score of two.'],
      ['const title = "Animal Quiz";\nlet score = 0;\nshow(title);', 'Which value is sent to show?', ['Animal Quiz', '0', 'title'], 0, 'The name title refers to the text Animal Quiz.'],
    ],
  },
  {
    title: 'Buttons and decisions',
    idea: 'An event is something that happens, such as a tap. An if statement checks a rule to decide what happens next.',
    tasks: [
      ['button.addEventListener("click", startQuiz);', 'When will startQuiz run?', ['Before the app opens', 'When the button is tapped', 'Every second'], 1, 'The click event runs startQuiz when the button is tapped.'],
      ['const score = 2;\nif (score >= 3) {\n  show("Level unlocked");\n} else {\n  show("Keep practising");\n}', 'Which message appears?', ['Level unlocked', 'Both messages', 'Keep practising'], 2, 'Two is below three, so the else branch runs.'],
    ],
  },
  {
    title: 'Lists, loops and functions',
    idea: 'A list groups values. A loop repeats work for each item. A function gives a set of steps a name so you can call it again.',
    tasks: [
      ['const animals = ["Lion", "Zebra", "Elephant"];\nfor (const animal of animals) {\n  show(animal);\n}', 'How many times will show run?', ['Three times', 'Once', 'Twice'], 0, 'The loop runs once for each of the three animals.'],
      ['function addPoint(points) {\n  return points + 1;\n}\nshow(addPoint(4));', 'Which number will be shown?', ['4', '1', '5'], 2, 'The function receives four and returns five.'],
    ],
  },
  {
    title: 'Read the parts of a web app',
    idea: 'HTML gives a page its structure, CSS controls its appearance, and JavaScript handles actions and rules.',
    tasks: [
      ['<button>Start quiz</button>', 'What does this HTML add to the page?', ['A score', 'A Start quiz button', 'A picture'], 1, 'The button tags make a button and the text inside labels it.'],
      ['button { background: blue; }\n\nstartButton.addEventListener("click", startQuiz);', 'Which part tells the quiz when to start?', ['The colour blue', 'Both parts', 'The click listener'], 2, 'The CSS sets the colour and the JavaScript listens for the tap.'],
    ],
  },
  {
    title: 'Give Nuru a clear brief',
    idea: 'A prompt is an instruction to AI. Explain the user, the goal, what the app should do and how you will check it. Use fictional examples.',
    tasks: [
      ['A. Make an app.\nB. Make it colourful.\nC. Make a three-question animal quiz for primary learners. Show the score and let them restart.', 'Which prompt gives Nuru enough detail to start?', ['A', 'B', 'C'], 2, 'C names the users, the topic, the size and two required features.'],
      ['Nuru asks for an example learner to test the quiz.', 'What can you safely use?', ['A made-up learner called Quiz Player', 'Your name and school', 'A friend’s phone number'], 0, 'A fictional example gives Nuru what it needs while keeping real details private.'],
    ],
  },
  {
    title: 'Test, fix and review',
    idea: 'A bug is a difference between what should happen and what actually happens. Give AI the steps, the expected result and the result you saw. Test the fix again.',
    tasks: [
      ['Start with 0 points.\nTap one wrong answer.\nThe app shows 1 point.', 'What should you ask Nuru to change?', ['Use a brighter background', 'Keep the score at 0 after a wrong answer', 'Always add two points'], 1, 'Describe the action and the expected score so Nuru knows which rule to fix.'],
      ['Nuru has changed the score rule.\nA test with a wrong answer now passes.', 'Which test should you run as well?', ['Check that the title exists only', 'Skip testing and share the app', 'Check that a correct answer still earns a point'], 2, 'A fix can change other behaviour. Try a correct answer too.'],
    ],
  },
];
