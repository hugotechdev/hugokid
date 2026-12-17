(() => {
  const samples = {
    'Animals': [
      { question: 'Which animal has a trunk?', options: ['Giraffe', 'Elephant', 'Zebra'], correct: 1 },
      { question: 'What helps a fish breathe underwater?', options: ['Gills', 'Feathers', 'Fur'], correct: 0 },
      { question: 'Which animal is a bird?', options: ['Lion', 'Turtle', 'Ostrich'], correct: 2 },
    ],
    'Maths': [
      { question: 'What is 3 + 4?', options: ['6', '7', '8'], correct: 1 },
      { question: 'What is 10 − 6?', options: ['4', '3', '5'], correct: 0 },
      { question: 'How many sides does a triangle have?', options: ['4', '2', '3'], correct: 2 },
    ],
    'Space': [
      { question: 'Which object is a star?', options: ['Earth', 'The Sun', 'The Moon'], correct: 1 },
      { question: 'Which planet do we live on?', options: ['Earth', 'Mars', 'Jupiter'], correct: 0 },
      { question: 'Which object orbits Earth?', options: ['Mars', 'Saturn', 'The Moon'], correct: 2 },
    ],
  };
  const projects = Object.assign({
    quiz: {
      name: 'Quiz app', summary: 'Answer questions and earn points',
      samples, parse: readQuiz,
      instructions: 'Three unique questions with three distinct choices each. The correct field is the zero-based index of the correct choice. Keep questions within 120 characters and choices within 48.',
      shape: '{"questions":[{"question":"...","options":["...","...","..."],"correct":0}]}',
    },
  }, APP_BUILDER_PROJECTS);
  const levelProjects = Object.create(null);
  APP_BUILDER_LEVELS.forEach(level => level.projects.forEach(project => { levelProjects[project.id] = Object.assign({ level: level.id }, project); }));
  const lessonCount = APP_BUILDER_LESSONS.length;
  const progressKey = child => 'lessons_' + child.id + '_appBuilder';
  const getProgress = child => Store.get(progressKey(child), {});
  const saveProgress = (child, changes) => Store.set(progressKey(child), Object.assign({}, getProgress(child), changes));
  const savedProject = (progress, kind) => (progress.projects || {})[kind] || (kind === 'quiz' ? progress.project : null);
  const saveProject = (child, kind, project) => {
    const progress = getProgress(child);
    const collection = Object.assign({}, progress.projects || {}, { [kind]: project });
    saveProgress(child, { projects: collection });
  };
  const codeBlock = code => `<pre class="builder-code" tabindex="0"><code>${esc(code)}</code></pre>`;
  /* Std 1–4 see how the app works as picture blocks; Std 5–7 read the real code. */
  const tierOf = activity => !activity ? 'full' : activity.level === 'first' ? 'simple' : activity.level === 'middle' ? 'guided' : 'full';
  const BLOCKS = {
    flashcards: [['hand', 'You tap a card'], ['repeat', 'The app remembers which side is showing'], ['eye', 'It shows the other side']],
    matching: [['hand', 'You tap two cards'], ['help', 'The app checks if they are a pair'], ['check', 'A right pair stays matched']],
    quiz: [['hand', 'You tap an answer'], ['help', 'The app checks if it is right'], ['star', 'A right answer adds points'], ['repeat', 'Restart sets the score to zero']],
    adventure: [['hand', 'You choose a path'], ['flag', 'Your choice opens the next part'], ['star', 'Your second choice picks the ending']],
  };
  const blocksFor = kind => `<ol class="eb-blocks">${(BLOCKS[kind] || []).map(([ic, text]) => `<li><span class="eb-block-ic">${icon(ic, 18)}</span>${esc(text)}</li>`).join('')}</ol>`;

  function frame(el, title) {
    el.innerHTML = `<div class="topbar"><button class="icon-btn" id="builder-back" aria-label="Back">${icon('back')}</button><h1>${esc(title)}</h1></div>
      <div class="scroll builder-body notr"></div>`;
    $('#builder-back', el).onclick = () => HK.back();
    return $('.builder-body', el);
  }

  function openForChild(el) {
    const child = Store.active();
    if (child) return child;
    frame(el, 'App Builder').textContent = 'Choose a learner profile to open App Builder.';
    return null;
  }

  HK.screens.appBuilder = el => {
    const child = openForChild(el);
    if (!child) return;
    const progress = getProgress(child);
    const completed = progress.completed || 0;
    const showStudio = studioAllowed(child);
    const recommended = appBuilderLevel(child);
    const body = frame(el, 'App Builder');
    body.innerHTML = `
      <div class="hero builder-hero"><h2>From idea to app</h2><p>Design, build and test your own apps and games.</p></div>
      <section class="card builder-section">
        <label class="label" for="builder-level">School level</label>
        <select class="field" id="builder-level">${APP_BUILDER_LEVELS.map(level => `
          <option value="${level.id}" ${level.id === recommended.id ? 'selected' : ''}>${level.title}${level.id === recommended.id ? ' · Recommended' : ''}</option>`).join('')}</select>
        <p id="builder-level-focus"></p>
      </section>
      <div id="builder-level-projects"></div>
      ${showStudio ? `<h2 class="section-title">Code foundations</h2>
      <p class="builder-progress">${completed} of ${lessonCount} lessons complete</p>
      ${APP_BUILDER_LESSONS.map((lesson, index) => `
        <button class="item builder-lesson" data-builder-lesson="${index}" ${index > completed ? 'disabled' : ''}>
          <span class="grow"><strong>${lesson.title}</strong><small>${index < completed ? 'Completed · Review' : index === completed ? 'Ready to start' : 'Finish the previous lesson to unlock'}</small></span>
          ${icon(index < completed ? 'check' : index === completed ? 'chevR' : 'lock', 20)}
        </button>`).join('')}
      <h2 class="section-title">Build an app or game</h2>
      ${completed < lessonCount ? '<p>Finish the lessons to unlock the projects.</p>' : ''}
      ${Object.entries(projects).map(([kind, project]) => `
        <button class="item builder-lesson" data-builder-project="${kind}" ${completed < lessonCount ? 'disabled' : ''}>
          <span class="grow"><strong>${project.name}</strong><small>${savedProject(progress, kind) ? 'Saved project · ' : ''}${project.summary}</small></span>
          ${icon(completed < lessonCount ? 'lock' : 'chevR', 20)}
        </button>`).join('')}` : ''}`;
    const levelSelect = $('#builder-level', body);
    levelSelect.value = APP_BUILDER_LEVELS.some(level => level.id === progress.level) ? progress.level : recommended.id;
    const levelCards = $('#builder-level-projects', body);
    const showLevel = () => {
      const level = APP_BUILDER_LEVELS.find(entry => entry.id === levelSelect.value) || recommended;
      $('#builder-level-focus', body).textContent = level.focus;
      levelCards.innerHTML = level.projects.map(project => `
        <button class="item builder-lesson" data-level-project="${project.id}">
          <span class="grow"><strong>${esc(project.title)}</strong><small>${savedProject(progress, project.id) ? 'Saved project · ' : ''}${esc(project.goal)}</small></span>
          ${icon('chevR', 20)}
        </button>`).join('');
      $$('[data-level-project]', levelCards).forEach(button => {
        button.onclick = () => HK.go('appBuilderLevelProject', { id: button.dataset.levelProject });
      });
    };
    levelSelect.onchange = () => {
      saveProgress(child, { level: levelSelect.value });
      showLevel();
    };
    showLevel();
    $$('[data-builder-lesson]', body).forEach(button => {
      button.onclick = () => HK.go('appBuilderLesson', { index: Number(button.dataset.builderLesson) });
    });
    $$('[data-builder-project]', body).forEach(button => {
      button.onclick = () => HK.go('appBuilderWorkshop', { kind: button.dataset.builderProject });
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
      body.innerHTML = `
        <div class="card builder-section"><p>${lesson.idea}</p></div>
        <div class="card builder-section">
          <p class="muted">Practice ${step + 1} of ${lesson.tasks.length}</p>
          ${codeBlock(code)}
          <h2>${question}</h2>
          <div class="builder-options">${choices.map((label, option) => `<button class="btn ghost block" data-answer="${option}">${esc(label)}</button>`).join('')}</div>
          <p class="builder-status" role="status"></p>
          <button type="button" class="btn block" data-continue hidden>${step + 1 === lesson.tasks.length ? 'Finish lesson' : 'Next question'}</button>
        </div>`;
      const feedback = $('.builder-status', body);
      const next = $('[data-continue]', body);
      const buttons = $$('[data-answer]', body);
      buttons.forEach(button => {
        button.onclick = () => {
          if (Number(button.dataset.answer) !== correct) {
            feedback.textContent = 'Try again. Read the example and trace each step.';
            button.disabled = true;
            buttons.find(option => !option.disabled).focus();
            return;
          }
          buttons.forEach(option => { option.disabled = true; });
          feedback.textContent = explanation;
          next.hidden = false;
          next.focus();
        };
      });
      next.onclick = () => {
        step++;
        if (step < lesson.tasks.length) {
          showTask();
          $('.builder-code', body).focus();
          return;
        }
        const completed = getProgress(child).completed || 0;
        if (index === completed) saveProgress(child, { completed: completed + 1 });
        markMission('lesson');
        HK.back();
      };
    };
    showTask();
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1000));
  };

  function brief(spec, kind, topic, points, revision) {
    const action = revision ? 'Revise this project using shorter, simpler wording while keeping its theme and rules.' : 'Build a new project.';
    const scoreRule = kind === 'quiz' ? ` Award ${points} ${points === 1 ? 'point' : 'points'} per correct answer. A wrong answer adds zero and Restart resets the score.` : '';
    return `${action} Make a ${spec.name.toLowerCase()} for primary learners about ${topic}. ${spec.instructions}${scoreRule}`;
  }

  function readQuiz(value) {
    const rows = value.questions;
    const plain = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max && !/[<>\u0000-\u001f]/.test(value);
    if (!Array.isArray(rows) || rows.length !== 3) throw new Error('Invalid quiz length');
    const quiz = rows.map(row => {
      if (!row || !plain(row.question, 120) || !Array.isArray(row.options) || row.options.length !== 3 ||
          !row.options.every(choice => plain(choice, 48)) || new Set(row.options.map(choice => choice.trim().toLowerCase())).size !== 3 ||
          !Number.isInteger(row.correct) || row.correct < 0 || row.correct > 2) throw new Error('Invalid quiz question');
      return { question: row.question.trim(), options: row.options.map(choice => choice.trim()), correct: row.correct };
    });
    if (new Set(quiz.map(row => row.question.toLowerCase())).size !== 3) throw new Error('Duplicate question');
    return quiz;
  }

  HK.screens.appBuilderLevelProject = (el, params) => {
    const child = openForChild(el);
    if (!child) return;
    const project = Object.prototype.hasOwnProperty.call(levelProjects, params.id) ? levelProjects[params.id] : null;
    if (!project) return HK.back();
    /* Pre-primary: pictures, Nuru's voice and taps only. */
    if (project.level === 'early') {
      const started = Date.now();
      appBuilderEarly(frame(el, project.title), project, savedProject(getProgress(child), project.id), data => {
        if (Store.activeId() === child.id) saveProject(child, project.id, data);
      });
      return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1000));
    }
    if (project.sample) return showWorkshop(el, child, project.kind, project);
    const started = Date.now();
    const body = frame(el, project.title);
    appBuilderPractical(body, project, savedProject(getProgress(child), project.id), data => {
      if (Store.activeId() === child.id) saveProject(child, project.id, data);
    }, studioAllowed(child));
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1000));
  };

  HK.screens.appBuilderWorkshop = (el, params) => {
    const child = openForChild(el);
    if (!child) return;
    const progress = getProgress(child);
    const kind = params.kind || 'quiz';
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
    body.innerHTML = `
      <section class="card builder-section">
        <h2>Your brief</h2>
        <p>${activity ? esc(activity.goal + ' ' + activity.skill) : 'Choose a topic and read the instruction before sending it to Nuru.'}</p>
        <label class="label" for="builder-topic">Topic</label>
        <select class="field" id="builder-topic">${Object.keys(spec.samples).map(topic => `<option>${topic}</option>`).join('')}</select>
        ${kind === 'quiz' ? `<label class="label" for="builder-points">Points for each correct answer</label>
        <select class="field" id="builder-points"><option value="1">1 point</option><option value="2">2 points</option></select>` : ''}
        ${canUseNuru ? `<label class="label" for="builder-revision">Build or revise</label>
        <select class="field" id="builder-revision"><option value="new">Build a new project</option><option value="easier">Simplify this project</option></select>
        <p class="builder-prompt" id="builder-prompt"></p>` : ''}
        <div class="builder-actions">
          ${canUseNuru ? '<button class="btn" id="builder-generate">Build with Nuru</button>' : ''}
          <button class="btn ghost" id="builder-sample">Try an offline sample</button>
        </div>
        <p class="builder-status" role="status" id="builder-build-status"></p>
      </section>
      <div id="builder-result"></div>`;
    const briefSection = $('section', body);
    const topicControl = $('#builder-topic', body);
    const pointsControl = $('#builder-points', body);
    const revisionControl = $('#builder-revision', body);
    const generate = $('#builder-generate', body);
    const sample = $('#builder-sample', body);
    const status = $('#builder-build-status', body);
    const target = $('#builder-result', body);
    if (current) {
      topicControl.value = current.topic;
      if (pointsControl) pointsControl.value = current.points;
    }
    const selection = () => ({
      topic: topicControl.value,
      points: pointsControl ? Number(pointsControl.value) : undefined,
      revision: revisionControl && revisionControl.value === 'easier',
    });
    const showBrief = () => {
      if (!revisionControl) return;
      revisionControl.options[1].disabled = !current || current.topic !== topicControl.value;
      if (revisionControl.options[1].disabled) revisionControl.value = 'new';
      const { topic, points, revision } = selection();
      $('#builder-prompt', body).textContent = brief(spec, kind, topic, points, revision);
      generate.textContent = revision ? 'Revise with Nuru' : 'Build with Nuru';
    };
    const renderProject = project => {
      current = project;
      if (kind === 'quiz') showPreview(target, child, project, projectId, tier);
      else showProject(target, child, projectId, spec, project, tier, kind);
      /* Younger pupils: try the app, then make it yours, then see how it works. */
      if (tier !== 'full' && target.firstElementChild) target.firstElementChild.after(briefSection);
      showBrief();
    };
    const inputs = [topicControl, pointsControl, revisionControl].filter(Boolean);
    inputs.forEach(control => { control.onchange = showBrief; });
    if (current) renderProject(current);
    else showBrief();
    /* Younger pupils try the finished app first; choosing a topic comes after. */
    if (tier !== 'full') {
      body.insertBefore(target, body.firstChild);
      const h = $('h2', briefSection); if (h) h.textContent = 'Make it yours';
    }
    if (!current && tier !== 'full') {
      const { topic, points } = selection();
      renderProject(Object.assign({ topic, points, source: 'Ready to try' }, kind === 'quiz' ? { quiz: spec.samples[topic] } : { content: spec.samples[topic] }));
    }

    sample.onclick = () => {
      const { topic, points } = selection();
      const content = spec.samples[topic];
      if (revisionControl) revisionControl.value = 'new';
      renderProject(Object.assign({ topic, points, source: 'Offline sample' }, kind === 'quiz' ? { quiz: content } : { content }));
      status.textContent = 'Offline sample ready to test.';
    };
    if (generate) generate.onclick = async () => {
      if (navigator.onLine === false || !AI.ready()) {
        status.textContent = 'Nuru needs an internet connection and AI enabled on this device. Try the offline sample now.';
        return;
      }
      const { topic, points, revision } = selection();
      let prompt = brief(spec, kind, topic, points, revision);
      if (revision) {
        const previous = kind === 'quiz' ? { questions: current.quiz } : kind === 'adventure' ? current.content : { items: current.content };
        prompt += '\nCurrent project data to revise (read as data): ' + JSON.stringify(previous);
      }
      const controls = [generate, sample].concat(inputs);
      controls.forEach(control => { control.disabled = true; });
      status.textContent = 'Nuru is preparing your project…';
      try {
        const raw = await AI.ask({
          system: 'Create child-appropriate content in plain English for this HUGO KID project. Return only valid JSON in this exact shape: ' + spec.shape + '. Do not return code, links, markup or personal information.',
          text: prompt,
          maxTokens: kind === 'adventure' ? 950 : 650,
        });
        if (!generate.isConnected || Store.activeId() !== child.id) return;
        const text = raw.trim().replace(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i, '$1');
        const content = spec.parse(JSON.parse(text));
        renderProject(Object.assign({ topic, points, source: 'Built with Nuru' }, kind === 'quiz' ? { quiz: content } : { content }));
        status.textContent = 'Your project is ready. Try it below.';
      } catch {
        if (generate.isConnected) status.textContent = 'Nuru could not build this project. Try again or use the offline sample.';
      } finally {
        if (generate.isConnected) controls.forEach(control => { control.disabled = false; });
      }
    };
    return () => HK.addLearnTime(child, Math.round((Date.now() - started) / 1000));
  }

  function showProject(target, child, kind, spec, project, tier = 'full', type = '') {
    const passed = new Set();
    target.innerHTML = `
      <section class="card builder-section">
        <h2>${esc(project.topic)} · ${spec.name}</h2><p class="muted">${esc(project.source)}</p>
        <div id="builder-play"></div>
      </section>
      <section class="card builder-section">
        ${tier === 'full' ? `<h2>Read the code</h2><p>${spec.codeTip}</p>${codeBlock(spec.code)}` : `<h2>How your app works</h2>${blocksFor(type)}`}
      </section>
      <section class="card builder-section">
        <h2>Test your project</h2>
        <ul class="builder-checks">${Object.entries(spec.checks).map(([id, label]) => `<li data-check="${id}">${label}</li>`).join('')}</ul>
        <label class="builder-review"><input type="checkbox" id="builder-reviewed"> I checked the project’s content.</label>
        <button class="btn block" id="builder-save" disabled>Save project</button>
        <p class="builder-status" id="builder-save-status" role="status"></p>
      </section>`;
    const save = $('#builder-save', target);
    const reviewed = $('#builder-reviewed', target);
    const required = Object.keys(spec.checks).length;
    const checkSave = () => { save.disabled = passed.size !== required || !reviewed.checked; };
    reviewed.onchange = checkSave;
    spec.play($('#builder-play', target), project.content, id => {
      if (passed.has(id)) return;
      passed.add(id);
      $('[data-check="' + id + '"]', target).textContent += ' ✓';
      checkSave();
    });
    save.onclick = () => {
      if (Store.activeId() !== child.id || passed.size !== required || !reviewed.checked) return;
      saveProject(child, kind, project);
      $('#builder-save-status', target).textContent = 'Saved on this device. Open this project to play again.';
    };
  }

  function showPreview(target, child, project, projectId, tier = 'full') {
    const { topic, points, quiz, source } = project;
    let score = 0;
    let questionIndex = 0;
    let answered = false;
    const checked = new Set();
    const code = `let score = 0;\n\nfunction answer(choice, correctChoice) {\n  if (choice === correctChoice) {\n    score = score + ${points};\n  }\n}\n\nfunction restart() {\n  score = 0;\n}`;
    target.innerHTML = `
      <section class="card builder-section">
        <h2>${esc(topic)} quiz</h2><p class="muted">${esc(source)}</p>
        <p class="builder-status" id="builder-score" role="status">Score: 0</p>
        <div id="builder-play"></div>
        <div class="builder-actions">
          <button class="btn ghost" id="builder-restart">Restart</button>
          <button class="btn" id="builder-next">Next question</button>
        </div>
      </section>
      <section class="card builder-section">
        ${tier === 'full' ? `<h2>Read the scoring code</h2>
        <p>Find the line that changes the score. Predict what happens if you tap a wrong choice.</p>
        ${codeBlock(code)}` : `<h2>How your app works</h2>${blocksFor('quiz')}`}
      </section>
      <section class="card builder-section">
        <h2>Test your app</h2>
        <p>Check the facts and try one correct answer, one wrong answer and Restart. Watch the score each time.</p>
        <ul class="builder-checks">
          <li data-check="correct">Correct answer adds ${points}</li>
          <li data-check="wrong">Wrong answer leaves the score alone</li>
          <li data-check="restart">Restart clears the score</li>
        </ul>
        <details>
          <summary>Review the answer key</summary>
          <ol class="builder-checks">${quiz.map(row => `<li>${esc(row.question)} <strong>${esc(row.options[row.correct])}</strong></li>`).join('')}</ol>
        </details>
        <label class="builder-review"><input type="checkbox" id="builder-reviewed"> I reviewed the quiz questions and answers.</label>
        <button class="btn block" id="builder-save" disabled>Save project</button>
        <p class="builder-status" id="builder-save-status" role="status"></p>
      </section>`;
    const play = $('#builder-play', target);
    const scoreText = $('#builder-score', target);
    const next = $('#builder-next', target);
    const reviewed = $('#builder-reviewed', target);
    const save = $('#builder-save', target);
    const checkSave = () => { save.disabled = checked.size !== 3 || !reviewed.checked; };
    const recordCheck = kind => {
      if (checked.has(kind)) return;
      checked.add(kind);
      const item = $('[data-check="' + kind + '"]', target);
      item.textContent += ' ✓';
      checkSave();
    };
    const showQuestion = () => {
      answered = false;
      next.disabled = true;
      next.hidden = questionIndex >= quiz.length;
      if (questionIndex >= quiz.length) {
        play.innerHTML = '<p>Quiz complete. Tap Restart to play again.</p>';
        $('#builder-restart', target).focus();
        return;
      }
      const { question, options, correct } = quiz[questionIndex];
      play.innerHTML = `<p>Question ${questionIndex + 1} of ${quiz.length}</p><h3 tabindex="-1">${esc(question)}</h3>
        <div class="builder-options">${options.map((option, index) => `<button class="btn ghost block" data-choice="${index}">${esc(option)}</button>`).join('')}</div>`;
      const choices = $$('[data-choice]', play);
      choices.forEach(button => {
        button.onclick = () => {
          if (answered) return;
          answered = true;
          choices.forEach(choice => { choice.disabled = true; });
          const isCorrect = Number(button.dataset.choice) === correct;
          if (isCorrect) score += points;
          scoreText.textContent = `Score: ${score}. ${isCorrect ? 'Correct!' : 'The correct answer is ' + options[correct] + '.'}`;
          recordCheck(isCorrect ? 'correct' : 'wrong');
          next.disabled = false;
          next.textContent = questionIndex + 1 === quiz.length ? 'Finish quiz' : 'Next question';
          next.focus();
        };
      });
    };
    next.onclick = () => {
      questionIndex++;
      showQuestion();
      const heading = $('h3', play);
      if (heading) heading.focus();
    };
    $('#builder-restart', target).onclick = () => {
      if (score > 0) recordCheck('restart');
      score = 0;
      questionIndex = 0;
      scoreText.textContent = 'Score: 0';
      showQuestion();
    };
    reviewed.onchange = checkSave;
    save.onclick = () => {
      if (Store.activeId() !== child.id || checked.size !== 3 || !reviewed.checked) return;
      saveProject(child, projectId, project);
      $('#builder-save-status', target).textContent = 'Saved on this device. Open the workshop to play your quiz again.';
    };
    showQuestion();
  }
})();
