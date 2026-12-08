const ANIMAL_GROUPS = {
  familiar: {
    label: "Around us",
    animals: [
      ["Paka", "Cat"],
      ["Mbwa", "Dog"],
      ["Ndege", "Songbird"],
      ["Kuku", "Hen"],
      ["Samaki", "Fish"],
      ["cow", "Cow"],
      ["goat", "Goat"],
      ["sheep", "Sheep"],
      ["donkey", "Donkey"]
    ]
  },
  savanna: {
    label: "Savanna and drylands",
    animals: [
      ["Tembo", "Elephant"],
      ["Simba", "Lion"],
      ["Twiga", "Giraffe"],
      ["zebra", "Plains zebra"],
      ["rhino", "Black rhinoceros"],
      ["buffalo", "Cape buffalo"],
      ["cheetah", "Cheetah"],
      ["leopard", "Leopard"],
      ["hyena", "Spotted hyena"],
      ["warthog", "Warthog"],
      ["wild-dog", "African wild dog"],
      ["wildebeest", "Wildebeest"],
      ["ostrich", "Ostrich"],
      ["secretary-bird", "Secretary bird"],
      ["meerkat", "Meerkat"],
      ["aardvark", "Aardvark"],
      ["impala", "Impala"],
      ["eland", "Eland"],
      ["camel", "Dromedary camel"]
    ]
  },
  forest: {
    label: "Forests and woodlands",
    animals: [
      ["gorilla", "Gorilla"],
      ["chimpanzee", "Chimpanzee"],
      ["baboon", "Olive baboon"],
      ["colobus", "Red colobus"],
      ["forest-elephant", "Forest elephant"],
      ["okapi", "Okapi"],
      ["civet", "African civet"],
      ["porcupine", "Crested porcupine"],
      ["pangolin", "Pangolin"],
      ["chameleon", "Chameleon"],
      ["millipede", "Giant millipede"],
      ["parrot", "African grey parrot"],
      ["turaco", "Great blue turaco"],
      ["crowned-eagle", "Crowned eagle"],
      ["tree-frog", "Red-eyed tree frog"],
      ["mantis", "Orchid mantis"]
    ]
  },
  water: {
    label: "Rivers, coasts and oceans",
    animals: [
      ["hippo", "Hippopotamus"],
      ["crocodile", "Nile crocodile"],
      ["sea-turtle", "Green sea turtle"],
      ["dolphin", "Bottlenose dolphin"],
      ["whale", "Humpback whale"],
      ["whale-shark", "Whale shark"],
      ["manta-ray", "Manta ray"],
      ["clownfish", "Clownfish"],
      ["octopus", "Octopus"],
      ["seahorse", "Seahorse"],
      ["jellyfish", "Moon jellyfish"],
      ["flamingo", "Flamingo"],
      ["penguin", "African penguin"],
      ["fish-eagle", "African fish eagle"],
      ["pelican", "White pelican"],
      ["otter", "African clawless otter"]
    ]
  }
};
const ANIMAL_NAMES = new Map(Object.values(ANIMAL_GROUPS).flatMap((group) => group.animals));
const ANIMAL_KEYS = new Map(Array.from(ANIMAL_NAMES.keys(), (id) => [id.toLowerCase(), id]));
const ANIMAL_BIRDS = [
  "Ndege",
  "Kuku",
  "ostrich",
  "secretary-bird",
  "parrot",
  "turaco",
  "crowned-eagle",
  "flamingo",
  "penguin",
  "fish-eagle",
  "pelican"
];
const ANIMAL_FISH = ["Samaki", "whale-shark", "manta-ray", "clownfish", "seahorse"];
const ANIMAL_MOVES = /* @__PURE__ */ new Set(["Paka", "Mbwa", "Ndege", "Kuku", "Samaki", "Tembo", "Simba", "Twiga"]);
const ANIMALS = Object.fromEntries(Array.from(ANIMAL_NAMES, ([id, name]) => [id, () => '<img class="life-animal" src="img/life/'.concat(id.toLowerCase(), '.webp" alt="').concat(esc(name), '" decoding="async">')]));
function animalChoices(target, pool) {
  const distractors = shuffle(pool.filter((id) => id !== target)).slice(0, 2);
  return shuffle([target, ...distractors]).map((id) => ({
    id,
    label: ANIMAL_NAMES.get(id),
    html: ANIMALS[id](),
    ok: id === target
  }));
}
HK.screens.animalGuide = (el, { habitat = "familiar" } = {}) => {
  const group = ANIMAL_GROUPS[habitat] || ANIMAL_GROUPS.familiar;
  el.classList.add("game-world", "scene-serengeti");
  el.innerHTML = '\n    <div class="topbar"><button class="icon-btn" id="animal-back" aria-label="Back">'.concat(icon("back"), '</button><h1>Animal Guide</h1></div>\n    <div class="scroll">\n      <div class="chips" aria-label="Animal habitats">').concat(Object.entries(ANIMAL_GROUPS).map(([id, entry]) => '<button class="chip '.concat(entry === group ? "on" : "", '" data-habitat="').concat(id, '" aria-pressed="').concat(entry === group, '">').concat(esc(entry.label), "</button>")).join(""), '</div>\n      <button class="btn block" id="animal-quiz">').concat(icon("play", 18), ' Play animal quiz</button>\n      <div class="animal-catalog">').concat(group.animals.map(([id, name]) => '<button class="animal-card" data-animal="'.concat(id, '">').concat(ANIMALS[id](), "<span>").concat(esc(name), " ").concat(icon("volume", 16), "</span></button>")).join(""), "</div>\n    </div>");
  $("#animal-back", el).onclick = () => HK.back();
  $("#animal-quiz", el).onclick = () => HK.go("tapGame", { kind: "animals", habitat });
  $$("[data-habitat]", el).forEach((b) => b.onclick = () => HK.go("animalGuide", { habitat: b.dataset.habitat }, { replace: true }));
  $$("[data-animal]", el).forEach((b) => b.onclick = () => {
    const id = b.dataset.animal;
    speak(ANIMAL_NAMES.get(id));
    playAnimal(b, id);
  });
};
function playAnimal(button, id) {
  if (!ANIMAL_MOVES.has(id) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const image = button.querySelector("img");
  if (image) image.src = "img/life/" + id.toLowerCase() + "-play.webp";
}
