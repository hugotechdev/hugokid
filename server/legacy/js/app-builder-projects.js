const APP_BUILDER_PROJECTS = /* @__PURE__ */ (() => {
  const pairShape = '{"items":[{"front":"...","back":"..."}]}';
  const animals = [
    { front: "Elephant", back: "An animal with a trunk" },
    { front: "Zebra", back: "An animal with black and white stripes" },
    { front: "Ostrich", back: "A large bird that runs quickly" }
  ];
  const maths = [
    { front: "3 + 4", back: "7" },
    { front: "10 − 6", back: "4" },
    { front: "5 × 2", back: "10" }
  ];
  const space = [
    { front: "The Sun", back: "The star closest to Earth" },
    { front: "Earth", back: "The planet where we live" },
    { front: "The Moon", back: "Earth’s natural satellite" }
  ];
  const stories = {
    "Nature Rescue": {
      opening: "You volunteer at a nature centre. A young turtle is resting near the path. A ranger is getting ready to help.",
      paths: [
        { choice: "Ask the ranger", scene: "The ranger asks you to help other visitors give the turtle space.", endings: [
          { choice: "Make a sign", outcome: "Your sign keeps the path clear. The ranger checks the turtle safely." },
          { choice: "Guide visitors", outcome: "You show visitors a viewing spot. Everyone sees the turtle from a safe distance." }
        ] },
        { choice: "Check the habitat map", scene: "The map shows a quiet pond and the best place to watch from the path.", endings: [
          { choice: "Share the map", outcome: "The ranger uses the map to plan the next check on the turtle." },
          { choice: "Mark the viewing spot", outcome: "You mark a safe spot on the map for the next group of visitors." }
        ] }
      ]
    },
    "Space Mission": {
      opening: "Your team has landed on a training planet. You have time for one mission before sunset.",
      paths: [
        { choice: "Visit the crater", scene: "At the crater, you find a rock with bright crystals beside a dusty footprint.", endings: [
          { choice: "Draw the rock", outcome: "Your sketch shows how the crystals are arranged. The science team adds it to its record." },
          { choice: "Measure the footprint", outcome: "You learn it matches the team’s rover. Your crew updates the map." }
        ] },
        { choice: "Check the rover", scene: "The rover is working. You can use it to take a picture or send a weather report.", endings: [
          { choice: "Take a picture", outcome: "Your picture helps the crew choose a safe place for the next landing." },
          { choice: "Send a report", outcome: "Your weather report tells the crew when the dust will clear." }
        ] }
      ]
    }
  };
  function plain(value, limit) {
    if (typeof value !== "string" || !value.trim() || value.trim().length > limit || /[<>\u0000-\u001f]/.test(value)) {
      throw new Error("Invalid project text");
    }
    return value.trim();
  }
  function distinct(values) {
    if (new Set(values.map((value) => value.toLowerCase())).size !== values.length) throw new Error("Repeated project text");
  }
  function rows(value, count) {
    if (!Array.isArray(value) || value.length !== count) throw new Error("Invalid project length");
    return value;
  }
  function readPairs(value) {
    const pairs = rows(value.items, 3).map((item) => ({ front: plain(item.front, 50), back: plain(item.back, 100) }));
    distinct(pairs.map((item) => item.front));
    distinct(pairs.map((item) => item.back));
    return pairs;
  }
  function readStory(value) {
    const paths = rows(value.paths, 2).map((path) => {
      const endings = rows(path.endings, 2).map((ending) => ({
        choice: plain(ending.choice, 40),
        outcome: plain(ending.outcome, 130)
      }));
      distinct(endings.map((ending) => ending.choice));
      return { choice: plain(path.choice, 40), scene: plain(path.scene, 130), endings };
    });
    distinct(paths.map((path) => path.choice));
    distinct(paths.map((path) => path.scene));
    distinct(paths.reduce((all, path) => all.concat(path.endings.map((ending) => ending.outcome)), []));
    return { opening: plain(value.opening, 130), paths };
  }
  function flashcards(el, pairs, check) {
    let card = 0;
    let revealed = false;
    const seen = /* @__PURE__ */ new Set();
    el.innerHTML = '<div class="builder-flash"><p id="flash-position"></p><h3 id="flash-content" role="status"></h3></div>\n      <div class="builder-actions"><button class="btn ghost" id="flash-back">Previous</button>\n      <button class="btn" id="flash-flip">Show answer</button><button class="btn ghost" id="flash-next">Next</button></div>';
    const back = $("#flash-back", el);
    const next = $("#flash-next", el);
    const flip = $("#flash-flip", el);
    const render = () => {
      $("#flash-position", el).textContent = "Card ".concat(card + 1, " of ").concat(pairs.length);
      $("#flash-content", el).textContent = revealed ? pairs[card].back : pairs[card].front;
      flip.textContent = revealed ? "Show prompt" : "Show answer";
      back.disabled = card === 0;
      next.disabled = card === pairs.length - 1;
    };
    back.onclick = () => {
      card--;
      revealed = false;
      render();
    };
    next.onclick = () => {
      card++;
      revealed = false;
      render();
    };
    flip.onclick = () => {
      revealed = !revealed;
      if (revealed) seen.add(card);
      if (seen.size === pairs.length) check("flip");
      if (!revealed) check("hide");
      render();
    };
    render();
  }
  function matching(el, pairs, check) {
    let selected = -1;
    const matched = /* @__PURE__ */ new Set();
    const secondColumn = [1, 2, 0];
    el.innerHTML = '<p>Pick an item on the left, then its match on the right.</p>\n      <div class="builder-match">\n        <div>'.concat(pairs.map((item, id) => '<button class="btn ghost block" data-left="'.concat(id, '" aria-pressed="false">').concat(esc(item.front), "</button>")).join(""), "</div>\n        <div>").concat(secondColumn.map((id) => '<button class="btn ghost block" data-right="'.concat(id, '">').concat(esc(pairs[id].back), "</button>")).join(""), '</div>\n      </div>\n      <p class="builder-status" id="match-status" role="status"></p><button class="btn ghost" id="match-restart">Restart</button>');
    const left = $$("[data-left]", el);
    const right = $$("[data-right]", el);
    const status = $("#match-status", el);
    const update = () => {
      left.forEach((button) => {
        const id = Number(button.dataset.left);
        button.disabled = matched.has(id);
        button.setAttribute("aria-pressed", String(selected === id));
      });
      right.forEach((button) => {
        button.disabled = selected < 0 || matched.has(Number(button.dataset.right));
      });
    };
    left.forEach((button) => {
      button.onclick = () => {
        selected = Number(button.dataset.left);
        update();
      };
    });
    right.forEach((button) => {
      button.onclick = () => {
        const id = Number(button.dataset.right);
        if (id === selected) {
          matched.add(id);
          if (matched.size === pairs.length) check("match");
          status.textContent = matched.size === pairs.length ? "You matched all the pairs." : "Correct. ".concat(matched.size, " of ").concat(pairs.length, " pairs matched.");
        } else {
          check("retry");
          status.textContent = "Those items do not match. Try a different pair.";
        }
        selected = -1;
        update();
      };
    });
    $("#match-restart", el).onclick = () => {
      if (matched.size) check("restart");
      matched.clear();
      selected = -1;
      status.textContent = "The pairs are ready to play again.";
      update();
    };
    update();
  }
  function adventure(el, story, check) {
    let pathIndex = -1;
    let ending = null;
    const played = /* @__PURE__ */ new Set();
    el.innerHTML = '<p class="builder-prompt" id="story-scene" tabindex="-1"></p><div class="builder-options" id="story-choices"></div>\n      <button class="btn ghost" id="story-restart" hidden>Start again</button>';
    const scene = $("#story-scene", el);
    const choices = $("#story-choices", el);
    const restart = $("#story-restart", el);
    const render = () => {
      const path = story.paths[pathIndex];
      const options = path ? path.endings : story.paths;
      scene.textContent = ending ? ending.outcome : path ? path.scene : story.opening;
      restart.hidden = pathIndex < 0;
      choices.innerHTML = ending ? "" : options.map((option, index) => '<button class="btn ghost block" data-story-choice="'.concat(index, '">').concat(esc(option.choice), "</button>")).join("");
      $$("[data-story-choice]", choices).forEach((button) => {
        button.onclick = () => {
          const index = Number(button.dataset.storyChoice);
          if (path) {
            ending = path.endings[index];
            played.add(pathIndex);
            check("end");
            if (played.size === story.paths.length) check("branch");
          } else {
            pathIndex = index;
          }
          render();
          scene.focus();
        };
      });
    };
    restart.onclick = () => {
      pathIndex = -1;
      ending = null;
      render();
      scene.focus();
    };
    render();
  }
  return {
    flashcards: {
      name: "Flashcards app",
      summary: "Flip cards to learn facts and vocabulary",
      samples: { Animals: animals, Maths: maths, Space: space },
      instructions: "Three cards with a term or short question on the front and the answer on the back. Front and back texts must be unique. Use at most 50 characters per front and 100 per back.",
      shape: pairShape,
      parse: readPairs,
      play: flashcards,
      code: "let revealed = false;\n\nfunction flip(card) {\n  revealed = !revealed;\n  return revealed ? card.back : card.front;\n}",
      codeTip: "The variable remembers which side the app is showing. Predict what the second tap shows.",
      checks: { flip: "Reveal every card’s answer", hide: "Flip back to a card’s front" }
    },
    matching: {
      name: "Matching game",
      summary: "Join terms with the right descriptions",
      samples: { Animals: animals, Maths: maths, Space: space },
      instructions: "Three distinct pairs for a matching game. Use a term or question on each front and its unique correct match on each back. Use at most 50 characters per front and 100 per back.",
      shape: pairShape,
      parse: readPairs,
      play: matching,
      code: "const matched = new Set();\n\nfunction tryPair(leftId, rightId) {\n  if (leftId === rightId) {\n    matched.add(leftId);\n  }\n  return matched.size;\n}",
      codeTip: "The game compares the two pair IDs. Predict whether a wrong pair changes the count.",
      checks: { match: "Match all three pairs", retry: "Try a wrong pair and check the feedback", restart: "Restart after making a match" }
    },
    adventure: {
      name: "Story adventure game",
      summary: "Choose a path and discover different endings",
      samples: stories,
      instructions: "An opening and exactly two paths with different choices and scenes. Give each path exactly two choices with four distinct endings across the story. Keep every choice within 40 characters and all other fields within 130 characters. Use a gentle, educational adventure.",
      shape: '{"opening":"...","paths":[{"choice":"...","scene":"...","endings":[{"choice":"...","outcome":"..."}]}]}',
      parse: readStory,
      play: adventure,
      code: "function followPath(story, firstChoice, secondChoice) {\n  const path = story.paths[firstChoice];\n  const ending = path.endings[secondChoice];\n  return ending.outcome;\n}",
      codeTip: "The first choice picks a branch. The second choice selects an ending from that branch.",
      checks: { end: "Reach an ending", branch: "Start again and finish the other opening path" }
    }
  };
})();
