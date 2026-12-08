(() => {
  const samples = {
    "Animals": [
      { question: "Which animal has a trunk?", options: ["Giraffe", "Elephant", "Zebra"], correct: 1 },
      { question: "What helps a fish breathe underwater?", options: ["Gills", "Feathers", "Fur"], correct: 0 },
      { question: "Which animal is a bird?", options: ["Lion", "Turtle", "Ostrich"], correct: 2 }
    ],
    "Maths": [
      { question: "What is 3 + 4?", options: ["6", "7", "8"], correct: 1 },
      { question: "What is 10 − 6?", options: ["4", "3", "5"], correct: 0 },
      { question: "How many sides does a triangle have?", options: ["4", "2", "3"], correct: 2 }
    ],
    "Space": [
      { question: "Which object is a star?", options: ["Earth", "The Sun", "The Moon"], correct: 1 },
      { question: "Which planet do we live on?", options: ["Earth", "Mars", "Jupiter"], correct: 0 },
      { question: "Which object orbits Earth?", options: ["Mars", "Saturn", "The Moon"], correct: 2 }
    ]
  };
  const projects = Object.assign({
    quiz: {
      name: "Quiz app",
      summary: "Answer questions and earn points",
      samples,
      parse: readQuiz,
      instructions: "Three unique questions with three distinct choices each. The correct field is the zero-based index of the correct choice. Keep questions within 120 characters and choices within 48.",
      shape: '{"questions":[{"question":"...","options":["...","...","..."],"correct":0}]}'
    }
  }, APP_BUILDER_PROJECTS);
  const levelProjects = /* @__PURE__ */ Object.create(null);
  APP_BUILDER_LEVELS.forEach((level) => level.projects.forEach((project) => {
    levelProjects[project.id] = Object.assign({ level: level.id }, project);
  }));
  const lessonCount = APP_BUILDER_LESSONS.length;
  const progressKey = (child) => "lessons_" + child.id + "_appBuilder";
  const getProgress = (child) => Store.get(progressKey(child), {});
  const saveProgress = (child, changes) => Store.set(progressKey(child), Object.assign({}, getProgress(child), changes));
  const savedProject = (progress, kind) => (progress.projects || {})[kind] || (kind === "quiz" ? progress.project : null);
  const saveProject = (child, kind, project) => {
    const progress = getProgress(child);
    const collection = Object.assign({}, progress.projects || {}, { [kind]: project });
    saveProgress(child, { projects: collection });
  };
  const codeBlock = (code) => '<pre class="builder-code" tabindex="0"><code>'.concat(esc(code), "</code></pre>");
  const tierOf = (activity) => !activity ? "full" : activity.level === "first" ? "simple" : activity.level === "middle" ? "guided" : "full";
  const BLOCKS = {
    flashcards: [["hand", "You tap a card"], ["repeat", "The app remembers which side is showing"], ["eye", "It shows the other side"]],
    matching: [["hand", "You tap two cards"], ["help", "The app checks if they are a pair"], ["check", "A right pair stays matched"]],
    quiz: [["hand", "You tap an answer"], ["help", "The app checks if it is right"], ["star", "A right answer adds points"], ["repeat", "Restart sets the score to zero"]],
    adventure: [["hand", "You choose a path"], ["flag", "Your choice opens the next part"], ["star", "Your second choice picks the ending"]]
  };
  const blocksFor = (kind) => '<ol class="eb-blocks">'.concat((BLOCKS[kind] || []).map(([ic, text]) => '<li><span class="eb-block-ic">'.concat(icon(ic, 18), "</span>").concat(esc(text), "</li>")).join(""), "</ol>");
  function frame(el, title) {
    el.innerHTML = '<div class="topbar"><button class="icon-btn" id="builder-back" aria-label="Back">'.concat(icon("back"), "</button><h1>").concat(esc(title), '</h1></div>\n      <div class="scroll builder-body notr"></div>');
    $("#builder-back", el).onclick = () => HK.back();
    return $(".builder-body", el);
  }
  function openForChild(el) {
    const child = Store.active();
    if (child) return child;
    frame(el, "App Builder").textContent = "Choose a learner profile to open App Builder.";
    return null;
  }
  HK.screens.appBuilder = (el) => {
    const child = openForChild(el);
    if (!child) return;
    const progress = getProgress(child);
    const completed = progress.completed || 0;
    const showStudio = studioAllowed(child);
    const recommended = appBuilderLevel(child);
    const body = frame(el, "App Builder");
    body.innerHTML = '\n      <div class="hero builder-hero"><h2>From idea to app</h2><p>Design, build and test your own apps and games.</p></div>\n      <section class="card builder-section">\n        <label class="label" for="builder-level">School level</label>\n        <select class="field" id="builder-level">'.concat(APP_BUILDER_LEVELS.map((level) => '\n          <option value="'.concat(level.id, '" ').concat(level.id === recommended.id ? "selected" : "", ">").concat(level.title).concat(level.id === recommended.id ? " · Recommended" : "", "</option>")).join(""), '</select>\n        <p id="builder-level-focus"></p>\n      </section>\n      <div id="builder-level-projects"></div>\n      ').concat(showStudio ? '<h2 class="section-title">Code foundations</h2>\n      <p class="builder-progress">'.concat(completed, " of ").concat(lessonCount, " lessons complete</p>\n      ").concat(APP_BUILDER_LESSONS.map((lesson, index) => '\n        <button class="item builder-lesson" data-builder-lesson="'.concat(index, '" ').concat(index > completed ? "disabled" : "", '>\n          <span class="grow"><strong>').concat(lesson.title, "</strong><small>").concat(index < completed ? "Completed · Review" : index === completed ? "Ready to start" : "Finish the previous lesson to unlock", "</small></span>\n          ").concat(icon(index < completed ? "check" : index === completed ? "chevR" : "lock", 20), "\n        </button>")).join(""), '\n      <h2 class="section-title">Build an app or game</h2>\n      ').concat(completed < lessonCount ? "<p>Finish the lessons to unlock the projects.</p>" : "", "\n      ").concat(Object.entries(projects).map(([kind, project]) => '\n        <button class="item builder-lesson" data-builder-project="'.concat(kind, '" ').concat(completed < lessonCount ? "disabled" : "", '>\n          <span class="grow"><strong>').concat(project.name, "</strong><small>").concat(savedProject(progress, kind) ? "Saved project · " : "").concat(project.summary, "</small></span>\n          ").concat(icon(completed < lessonCount ? "lock" : "chevR", 20), "\n        </button>")).join("")) : "");
    const levelSelect = $("#builder-level", body);
    levelSelect.value = APP_BUILDER_LEVELS.some((level) => level.id === progress.level) ? progress.level : recommended.id;
    const levelCards = $("#builder-level-projects", body);
    const showLevel = () => {
      const level = APP_BUILDER_LEVELS.find((entry) => entry.id === levelSelect.value) || recommended;
      $("#builder-level-focus", body).textContent = level.focus;
      levelCards.innerHTML = level.projects.map((project) => '\n        <button class="item builder-lesson" data-level-project="'.concat(project.id, '">\n          <span class="grow"><strong>').concat(esc(project.title), "</strong><small>").concat(savedProject(progress, project.id) ? "Saved project · " : "").concat(esc(project.goal), "</small></span>\n          ").concat(icon("chevR", 20), "\n        </button>")).join("");
      $$("[data-level-project]", levelCards).forEach((button) => {
        button.onclick = () => HK.go("appBuilderLevelProject", { id: button.dataset.levelProject });
      });
    };
    levelSelect.onchange = () => {
      saveProgress(child, { level: levelSelect.value });
      showLevel();
    };
    showLevel();
    $$("[data-builder-lesson]", body).forEach((button) => {
      button.onclick = () => HK.go("appBuilderLesson", { index: Number(button.dataset.builderLesson) });
    });
    $$("[data-builder-project]", body).forEach((button) => {
      button.onclick = () => HK.go("appBuilderWorkshop", { kind: button.dataset.builderProject });
    });
  };
  HK.screens.appBuilderLesson = (el, params) => {
    const child = openForChild(el);
    if (!child) return;
    const index = params.index;
    const lesson = APP_BUILDER_LESSONS[index];
    if (!studioAllowed(child) || !Number.isInteger(index) || !lesson || index > (getProgress(child).completed || 0)) return HK.back();
    const started = Date.now();
    let step = 0;
    const body = frame(el, lesson.title);
    const showTask = () => {
      const [code, question, choices, correct, explanation] = lesson.tasks[step];
      body.innerHTML = '\n        <div class="card builder-section"><p>'.concat(lesson.idea, '</p></div>\n        <div class="card builder-section">\n          <p class="muted">Practice ').concat(step + 1, " of ").concat(lesson.tasks.length, "</p>\n          ").concat(codeBlock(code), "\n          <h2>").concat(question, '</h2>\n          <div class="builder-options">').concat(choices.map((label, option) => '<button class="btn ghost block" data-answer="'.concat(option, '">').concat(esc(label), "</button>")).join(""), '</div>\n          <p class="builder-status" role="status"></p>\n          <button type="button" class="btn block" data-continue hidden>').concat(step + 1 === lesson.tasks.length ? "Finish lesson" : "Next question", "</button>\n        </div>");
      const feedback = $(".builder-status", body);
      const next = $("[data-continue]", body);
      const buttons = $$("[data-answer]", body);
      buttons.forEach((button) => {
        button.onclick = () => {
          if (Number(button.dataset.answer) !== correct) {
            feedback.textContent = "Try again. Read the example and trace each step.";
            button.disabled = true;
            buttons.find((option) => !option.disabled).focus();
            return;
          }
          buttons.forEach((option) => {
            option.disabled = true;
          });
          feedback.textContent = explanation;
          next.hidden = false;
          next.focus();
        };
      });
      next.onclick = () => {
        step++;
        if (step < lesson.tasks.length) {
          showTask();
          $(".builder-code", body).focus();
          return;
        }
        const completed = getProgress(child).completed || 0;
        if (index === completed) saveProgress(child, { completed: completed + 1 });
        markMission("lesson");
        HK.back();
      };
    };
    showTask();
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
  };
  function brief(spec, kind, topic, points, revision) {
    const action = revision ? "Revise this project using shorter, simpler wording while keeping its theme and rules." : "Build a new project.";
    const scoreRule = kind === "quiz" ? " Award ".concat(points, " ").concat(points === 1 ? "point" : "points", " per correct answer. A wrong answer adds zero and Restart resets the score.") : "";
    return "".concat(action, " Make a ").concat(spec.name.toLowerCase(), " for primary learners about ").concat(topic, ". ").concat(spec.instructions).concat(scoreRule);
  }
  function readQuiz(value) {
    const rows = value.questions;
    const plain = (value2, max) => typeof value2 === "string" && value2.trim().length > 0 && value2.trim().length <= max && !/[<>\u0000-\u001f]/.test(value2);
    if (!Array.isArray(rows) || rows.length !== 3) throw new Error("Invalid quiz length");
    const quiz = rows.map((row) => {
      if (!row || !plain(row.question, 120) || !Array.isArray(row.options) || row.options.length !== 3 || !row.options.every((choice) => plain(choice, 48)) || new Set(row.options.map((choice) => choice.trim().toLowerCase())).size !== 3 || !Number.isInteger(row.correct) || row.correct < 0 || row.correct > 2) throw new Error("Invalid quiz question");
      return { question: row.question.trim(), options: row.options.map((choice) => choice.trim()), correct: row.correct };
    });
    if (new Set(quiz.map((row) => row.question.toLowerCase())).size !== 3) throw new Error("Duplicate question");
    return quiz;
  }
  HK.screens.appBuilderLevelProject = (el, params) => {
    const child = openForChild(el);
    if (!child) return;
    const project = Object.prototype.hasOwnProperty.call(levelProjects, params.id) ? levelProjects[params.id] : null;
    if (!project) return HK.back();
    if (project.level === "early") {
      const started2 = Date.now();
      appBuilderEarly(frame(el, project.title), project, savedProject(getProgress(child), project.id), (data) => {
        if (Store.activeId() === child.id) saveProject(child, project.id, data);
      });
      return () => HK.addLearnTime(child, Math.round((Date.now() - started2) / 1e3));
    }
    if (project.sample) return showWorkshop(el, child, project.kind, project);
    const started = Date.now();
    const body = frame(el, project.title);
    appBuilderPractical(body, project, savedProject(getProgress(child), project.id), (data) => {
      if (Store.activeId() === child.id) saveProject(child, project.id, data);
    }, studioAllowed(child));
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
  };
  HK.screens.appBuilderWorkshop = (el, params) => {
    const child = openForChild(el);
    if (!child) return;
    const progress = getProgress(child);
    const kind = params.kind || "quiz";
    if (!studioAllowed(child) || (progress.completed || 0) < lessonCount || !Object.prototype.hasOwnProperty.call(projects, kind)) return HK.back();
    return showWorkshop(el, child, kind, null);
  };
  function showWorkshop(el, child, kind, activity) {
    const spec = activity ? Object.assign({}, projects[kind], { samples: { [activity.title]: activity.sample } }) : projects[kind];
    const tier = tierOf(activity);
    const projectId = activity ? activity.id : kind;
    const canUseNuru = studioAllowed(child);
    const started = Date.now();
    const body = frame(el, activity ? activity.title : spec.name);
    let current = savedProject(getProgress(child), projectId);
    body.innerHTML = '\n      <section class="card builder-section">\n        <h2>Your brief</h2>\n        <p>'.concat(activity ? esc(activity.goal + " " + activity.skill) : "Choose a topic and read the instruction before sending it to Nuru.", '</p>\n        <label class="label" for="builder-topic">Topic</label>\n        <select class="field" id="builder-topic">').concat(Object.keys(spec.samples).map((topic) => "<option>".concat(topic, "</option>")).join(""), "</select>\n        ").concat(kind === "quiz" ? '<label class="label" for="builder-points">Points for each correct answer</label>\n        <select class="field" id="builder-points"><option value="1">1 point</option><option value="2">2 points</option></select>' : "", "\n        ").concat(canUseNuru ? '<label class="label" for="builder-revision">Build or revise</label>\n        <select class="field" id="builder-revision"><option value="new">Build a new project</option><option value="easier">Simplify this project</option></select>\n        <p class="builder-prompt" id="builder-prompt"></p>' : "", '\n        <div class="builder-actions">\n          ').concat(canUseNuru ? '<button class="btn" id="builder-generate">Build with Nuru</button>' : "", '\n          <button class="btn ghost" id="builder-sample">Try an offline sample</button>\n        </div>\n        <p class="builder-status" role="status" id="builder-build-status"></p>\n      </section>\n      <div id="builder-result"></div>');
    const briefSection = $("section", body);
    const topicControl = $("#builder-topic", body);
    const pointsControl = $("#builder-points", body);
    const revisionControl = $("#builder-revision", body);
    const generate = $("#builder-generate", body);
    const sample = $("#builder-sample", body);
    const status = $("#builder-build-status", body);
    const target = $("#builder-result", body);
    if (current) {
      topicControl.value = current.topic;
      if (pointsControl) pointsControl.value = current.points;
    }
    const selection = () => ({
      topic: topicControl.value,
      points: pointsControl ? Number(pointsControl.value) : void 0,
      revision: revisionControl && revisionControl.value === "easier"
    });
    const showBrief = () => {
      if (!revisionControl) return;
      revisionControl.options[1].disabled = !current || current.topic !== topicControl.value;
      if (revisionControl.options[1].disabled) revisionControl.value = "new";
      const { topic, points, revision } = selection();
      $("#builder-prompt", body).textContent = brief(spec, kind, topic, points, revision);
      generate.textContent = revision ? "Revise with Nuru" : "Build with Nuru";
    };
    const renderProject = (project) => {
      current = project;
      if (kind === "quiz") showPreview(target, child, project, projectId, tier);
      else showProject(target, child, projectId, spec, project, tier, kind);
      if (tier !== "full" && target.firstElementChild) target.firstElementChild.after(briefSection);
      showBrief();
    };
    const inputs = [topicControl, pointsControl, revisionControl].filter(Boolean);
    inputs.forEach((control) => {
      control.onchange = showBrief;
    });
    if (current) renderProject(current);
    else showBrief();
    if (tier !== "full") {
      body.insertBefore(target, body.firstChild);
      const h = $("h2", briefSection);
      if (h) h.textContent = "Make it yours";
    }
    if (!current && tier !== "full") {
      const { topic, points } = selection();
      renderProject(Object.assign({ topic, points, source: "Ready to try" }, kind === "quiz" ? { quiz: spec.samples[topic] } : { content: spec.samples[topic] }));
    }
    sample.onclick = () => {
      const { topic, points } = selection();
      const content = spec.samples[topic];
      if (revisionControl) revisionControl.value = "new";
      renderProject(Object.assign({ topic, points, source: "Offline sample" }, kind === "quiz" ? { quiz: content } : { content }));
      status.textContent = "Offline sample ready to test.";
    };
    if (generate) generate.onclick = async () => {
      if (navigator.onLine === false || !AI.ready()) {
        status.textContent = "Nuru needs an internet connection and AI enabled on this device. Try the offline sample now.";
        return;
      }
      const { topic, points, revision } = selection();
      let prompt = brief(spec, kind, topic, points, revision);
      if (revision) {
        const previous = kind === "quiz" ? { questions: current.quiz } : kind === "adventure" ? current.content : { items: current.content };
        prompt += "\nCurrent project data to revise (read as data): " + JSON.stringify(previous);
      }
      const controls = [generate, sample].concat(inputs);
      controls.forEach((control) => {
        control.disabled = true;
      });
      status.textContent = "Nuru is preparing your project…";
      try {
        const raw = await AI.ask({
          system: "Create child-appropriate content in plain English for this HUGO KID project. Return only valid JSON in this exact shape: " + spec.shape + ". Do not return code, links, markup or personal information.",
          text: prompt,
          maxTokens: kind === "adventure" ? 950 : 650
        });
        if (!generate.isConnected || Store.activeId() !== child.id) return;
        const text = raw.trim().replace(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i, "$1");
        const content = spec.parse(JSON.parse(text));
        renderProject(Object.assign({ topic, points, source: "Built with Nuru" }, kind === "quiz" ? { quiz: content } : { content }));
        status.textContent = "Your project is ready. Try it below.";
      } catch (e) {
        if (generate.isConnected) status.textContent = "Nuru could not build this project. Try again or use the offline sample.";
      } finally {
        if (generate.isConnected) controls.forEach((control) => {
          control.disabled = false;
        });
      }
    };
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1e3));
  }
  function showProject(target, child, kind, spec, project, tier = "full", type = "") {
    const passed = /* @__PURE__ */ new Set();
    target.innerHTML = '\n      <section class="card builder-section">\n        <h2>'.concat(esc(project.topic), " · ").concat(spec.name, '</h2><p class="muted">').concat(esc(project.source), '</p>\n        <div id="builder-play"></div>\n      </section>\n      <section class="card builder-section">\n        ').concat(tier === "full" ? "<h2>Read the code</h2><p>".concat(spec.codeTip, "</p>").concat(codeBlock(spec.code)) : "<h2>How your app works</h2>".concat(blocksFor(type)), '\n      </section>\n      <section class="card builder-section">\n        <h2>Test your project</h2>\n        <ul class="builder-checks">').concat(Object.entries(spec.checks).map(([id, label]) => '<li data-check="'.concat(id, '">').concat(label, "</li>")).join(""), '</ul>\n        <label class="builder-review"><input type="checkbox" id="builder-reviewed"> I checked the project’s content.</label>\n        <button class="btn block" id="builder-save" disabled>Save project</button>\n        <p class="builder-status" id="builder-save-status" role="status"></p>\n      </section>');
    const save = $("#builder-save", target);
    const reviewed = $("#builder-reviewed", target);
    const required = Object.keys(spec.checks).length;
    const checkSave = () => {
      save.disabled = passed.size !== required || !reviewed.checked;
    };
    reviewed.onchange = checkSave;
    spec.play($("#builder-play", target), project.content, (id) => {
      if (passed.has(id)) return;
      passed.add(id);
      $('[data-check="' + id + '"]', target).textContent += " ✓";
      checkSave();
    });
    save.onclick = () => {
      if (Store.activeId() !== child.id || passed.size !== required || !reviewed.checked) return;
      saveProject(child, kind, project);
      $("#builder-save-status", target).textContent = "Saved on this device. Open this project to play again.";
    };
  }
  function showPreview(target, child, project, projectId, tier = "full") {
    const { topic, points, quiz, source } = project;
    let score = 0;
    let questionIndex = 0;
    let answered = false;
    const checked = /* @__PURE__ */ new Set();
    const code = "let score = 0;\n\nfunction answer(choice, correctChoice) {\n  if (choice === correctChoice) {\n    score = score + ".concat(points, ";\n  }\n}\n\nfunction restart() {\n  score = 0;\n}");
    target.innerHTML = '\n      <section class="card builder-section">\n        <h2>'.concat(esc(topic), ' quiz</h2><p class="muted">').concat(esc(source), '</p>\n        <p class="builder-status" id="builder-score" role="status">Score: 0</p>\n        <div id="builder-play"></div>\n        <div class="builder-actions">\n          <button class="btn ghost" id="builder-restart">Restart</button>\n          <button class="btn" id="builder-next">Next question</button>\n        </div>\n      </section>\n      <section class="card builder-section">\n        ').concat(tier === "full" ? "<h2>Read the scoring code</h2>\n        <p>Find the line that changes the score. Predict what happens if you tap a wrong choice.</p>\n        ".concat(codeBlock(code)) : "<h2>How your app works</h2>".concat(blocksFor("quiz")), '\n      </section>\n      <section class="card builder-section">\n        <h2>Test your app</h2>\n        <p>Check the facts and try one correct answer, one wrong answer and Restart. Watch the score each time.</p>\n        <ul class="builder-checks">\n          <li data-check="correct">Correct answer adds ').concat(points, '</li>\n          <li data-check="wrong">Wrong answer leaves the score alone</li>\n          <li data-check="restart">Restart clears the score</li>\n        </ul>\n        <details>\n          <summary>Review the answer key</summary>\n          <ol class="builder-checks">').concat(quiz.map((row) => "<li>".concat(esc(row.question), " <strong>").concat(esc(row.options[row.correct]), "</strong></li>")).join(""), '</ol>\n        </details>\n        <label class="builder-review"><input type="checkbox" id="builder-reviewed"> I reviewed the quiz questions and answers.</label>\n        <button class="btn block" id="builder-save" disabled>Save project</button>\n        <p class="builder-status" id="builder-save-status" role="status"></p>\n      </section>');
    const play = $("#builder-play", target);
    const scoreText = $("#builder-score", target);
    const next = $("#builder-next", target);
    const reviewed = $("#builder-reviewed", target);
    const save = $("#builder-save", target);
    const checkSave = () => {
      save.disabled = checked.size !== 3 || !reviewed.checked;
    };
    const recordCheck = (kind) => {
      if (checked.has(kind)) return;
      checked.add(kind);
      const item = $('[data-check="' + kind + '"]', target);
      item.textContent += " ✓";
      checkSave();
    };
    const showQuestion = () => {
      answered = false;
      next.disabled = true;
      next.hidden = questionIndex >= quiz.length;
      if (questionIndex >= quiz.length) {
        play.innerHTML = "<p>Quiz complete. Tap Restart to play again.</p>";
        $("#builder-restart", target).focus();
        return;
      }
      const { question, options, correct } = quiz[questionIndex];
      play.innerHTML = "<p>Question ".concat(questionIndex + 1, " of ").concat(quiz.length, '</p><h3 tabindex="-1">').concat(esc(question), '</h3>\n        <div class="builder-options">').concat(options.map((option, index) => '<button class="btn ghost block" data-choice="'.concat(index, '">').concat(esc(option), "</button>")).join(""), "</div>");
      const choices = $$("[data-choice]", play);
      choices.forEach((button) => {
        button.onclick = () => {
          if (answered) return;
          answered = true;
          choices.forEach((choice) => {
            choice.disabled = true;
          });
          const isCorrect = Number(button.dataset.choice) === correct;
          if (isCorrect) score += points;
          scoreText.textContent = "Score: ".concat(score, ". ").concat(isCorrect ? "Correct!" : "The correct answer is " + options[correct] + ".");
          recordCheck(isCorrect ? "correct" : "wrong");
          next.disabled = false;
          next.textContent = questionIndex + 1 === quiz.length ? "Finish quiz" : "Next question";
          next.focus();
        };
      });
    };
    next.onclick = () => {
      questionIndex++;
      showQuestion();
      const heading = $("h3", play);
      if (heading) heading.focus();
    };
    $("#builder-restart", target).onclick = () => {
      if (score > 0) recordCheck("restart");
      score = 0;
      questionIndex = 0;
      scoreText.textContent = "Score: 0";
      showQuestion();
    };
    reviewed.onchange = checkSave;
    save.onclick = () => {
      if (Store.activeId() !== child.id || checked.size !== 3 || !reviewed.checked) return;
      saveProject(child, projectId, project);
      $("#builder-save-status", target).textContent = "Saved on this device. Open the workshop to play your quiz again.";
    };
    showQuestion();
  }
})();
