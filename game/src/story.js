// story.js — the tale, its puzzles and its people.
// One letter, three places, and a ferryman who remembers what you said.
// Puzzles grow out of the story: steam reveals the address, the tide chart
// names the sorting slot, and Bram only lends his matches once the letter
// stops being a stranger's errand and becomes his own.

export const ITEMS = {
  letter: { icon: "✉️", name: "Smudged letter" },
  stampedLetter: { icon: "💌", name: "Stamped letter" },
  key: { icon: "🗝️", name: "Brass key" },
  stamp: { icon: "🌙", name: "Blue moon stamp" },
  oil: { icon: "🛢️", name: "Oil can" },
  matches: { icon: "🔥", name: "Bram's matches" },
  flower: { icon: "🌸", name: "Moonflower" },
};

export const HOTSPOTS = {
  office: [
    { id: "desk", name: "Sorting desk & letter", x: 470, y: 352, rx: 150, ry: 46, walkX: 470 },
    { id: "slots", name: "Sorting slots", x: 465, y: 202, rx: 168, ry: 122, walkX: 465 },
    { id: "chart", name: "Tide chart", x: 721, y: 170, rx: 64, ry: 80, walkX: 700 },
    { id: "kettle", name: "Stove & steaming kettle", x: 884, y: 330, rx: 74, ry: 118, walkX: 812 },
    { id: "cat", name: "Miso the post-office cat", x: 185, y: 468, rx: 58, ry: 42, walkX: 270 },
    { id: "door", name: "Door to the harbour", x: 1036, y: 300, rx: 58, ry: 126, walkX: 972 },
  ],
  harbour: [
    { id: "bell", name: "Harbour bell", x: 270, y: 286, rx: 52, ry: 66, walkX: 270 },
    { id: "oil", name: "Oil can by the crates", x: 420, y: 414, rx: 58, ry: 44, walkX: 430 },
    { id: "bram", name: "Bram the ferryman & his boat", x: 700, y: 398, rx: 128, ry: 62, walkX: 610 },
    { id: "lantern", name: "Harbour lantern", x: 858, y: 252, rx: 52, ry: 70, walkX: 858 },
    { id: "gull", name: "Sleeping gull", x: 1050, y: 390, rx: 46, ry: 40, walkX: 990 },
    { id: "sign", name: "Sign to the night post", x: 102, y: 330, rx: 88, ry: 62, walkX: 150 },
  ],
  lighthouse: [
    { id: "gate", name: "Iron gate", x: 654, y: 440, rx: 82, ry: 92, walkX: 560 },
    { id: "keeperDoor", name: "Keeper Sella's door", x: 837, y: 500, rx: 62, ry: 66, walkX: 790 },
    { id: "flowers", name: "Moonflowers", x: 552, y: 516, rx: 150, ry: 34, walkX: 520 },
    { id: "sign", name: "Sign to Gullharbour", x: 131, y: 292, rx: 100, ry: 74, walkX: 190 },
  ],
};

export function freshState() {
  return {
    scene: "office",
    inventory: [],
    hasLetter: false, letterRead: false, hasKey: false, keySeen: false,
    chartRead: false, hasStamp: false, stamped: false,
    hasOil: false, lanternLit: false, oiled: false,
    metBram: false, bramTrust: false, promisedTea: false, bellRings: 0,
    gateOpen: false, keeperMet: false, delivered: false, dawn: false,
    catPetted: 0, steam: false,
  };
}

export function objectiveFor(s) {
  if (s.delivered) return "🌅 <b>Delivered before dawn.</b> The last post got through — thanks for playing!";
  if (!s.hasLetter) return "🎯 One letter is left on the desk. <b>Take it</b> before the dawn ferry.";
  if (!s.letterRead) return "🎯 The address is smudged. Something in this office can <b>reveal it gently</b>.";
  if (!s.stamped) return "🎯 For <b>Keeper Sella</b> at the lighthouse — but night post needs its <b>blue moon stamp</b>.";
  if (!s.lanternLit) return "🎯 Stamped and ready. <b>Bram</b> rows to the lighthouse — if the harbour lantern is lit.";
  if (s.scene !== "lighthouse") return "🎯 The lantern burns. Ask <b>Bram</b> to row you to the lighthouse.";
  if (!s.gateOpen) return "🎯 The iron gate is locked. A <b>brass key</b> from the sorting desk fits it.";
  return "🎯 <b>Knock on Keeper Sella's door</b> and deliver Bram's letter.";
}

export function hintFor(s) {
  if (s.delivered) return "Miso is already asleep on the warm step. Some deliveries end exactly right.";
  if (!s.hasLetter) return "Click the sorting desk (or choose Take, then the desk). The letter with the pink seal is the last post.";
  if (!s.letterRead) return "Pick the letter in your satchel, then click the steaming kettle. Steam loosens ink without tearing paper.";
  if (!s.chartRead && !s.hasStamp) return "The slots are sorted by tide, not by name. Read the tide chart beside them — moonrise tells you the slot.";
  if (!s.hasStamp && !s.stamped) return "Slot 11, second row. Click the sorting slots to take the blue moon stamp.";
  if (!s.stamped) return "Pick the blue moon stamp in your satchel, then click the letter in your satchel too — or use the stamp on the sorting desk.";
  if (!s.hasKey) return "Before you leave: look at the sorting desk drawer. The lighthouse gate key lives there.";
  if (s.scene === "office") return "Through the harbour door on the right. Bram and his boat wait by the lantern.";
  if (!s.hasOil && !s.oiled) return "A red oil can sits by the crates on the dock. Take it, then use it on the harbour lantern.";
  if (!s.oiled) return "Pick the oil can, then click the unlit harbour lantern.";
  if (!s.bramTrust) return "Talk to Bram. If you read the letter in the steam, you know whose handwriting it is — tell him.";
  if (!s.lanternLit) return "Bram's matches, then the oiled lantern. Pick the matches and click the lantern.";
  if (s.scene === "harbour") return "Talk to Bram and ask him to row. The S.S. Patience is faster than she looks.";
  if (!s.gateOpen) return "Pick the brass gate key, then click the iron gate.";
  return "Click Keeper Sella's door to knock, then give her the moon-stamped letter.";
}

const W = (text) => ({ who: "Wren", cls: "wren", text });
const B = (text) => ({ who: "Bram", cls: "bram", text });
const K = (text) => ({ who: "Keeper Sella", cls: "keeper", text });
const N = (text) => ({ who: "✦", cls: "", text });
const M = (text) => ({ who: "Miso", cls: "", text });

function addItem(s, id) { if (!s.inventory.includes(id)) s.inventory.push(id); }
function dropItem(s, id) { s.inventory = s.inventory.filter((i) => i !== id); }

// interact(state, verb, spotId, itemId) -> { say, choices, sound, gotoScene }
export function interact(s, verb, spot, item) {
  const say = (...lines) => ({ say: lines });
  // ----- using a satchel item on a hotspot -----
  if (item) {
    if (item === "letter" && spot === "kettle" && !s.letterRead) {
      s.letterRead = true; s.steam = true;
      return { sound: "steam", say: [
        N("Wren holds the envelope in the kettle's steam. The smudged ink blooms back into words…"),
        W("“For Keeper Sella, who counts the ships home. From her brother — Bram.”"),
        W("Bram the ferryman wrote this? No wonder it sat here. Pride is heavier than parcels."),
      ]};
    }
    if ((item === "stamp" && (spot === "desk" || spot === "slots")) && s.hasLetter && !s.stamped) {
      s.stamped = true; s.hasStamp = false; dropItem(s, "stamp");
      dropItem(s, "letter"); addItem(s, "stampedLetter");
      return { sound: "pickup", say: [
        N("Thump. The blue moon stamp lands beside the pink seal — official night post."),
        W("Stamped, sealed, and addressed to the lighthouse. Now I need a boat, and Bram is the boat."),
      ]};
    }
    if (item === "oil" && spot === "lantern" && !s.oiled) {
      s.oiled = true; s.hasOil = false; dropItem(s, "oil");
      return { sound: "pickup", say: [
        W("Oil in the lantern, wick trimmed. It only wants a flame now."),
        B("Mind you don't set my dock alight, postie."),
      ]};
    }
    if (item === "matches" && spot === "lantern") {
      if (!s.oiled) return { sound: "no", say: [W("A dry lantern won't catch. It needs oil first — there's a can by the crates.")] };
      s.lanternLit = true;
      return { sound: "bell", say: [
        N("The harbour lantern blooms gold. The whole dock exhales."),
        B("There she is. Now the rocks can see us coming, instead of the other way round."),
      ]};
    }
    if (item === "key" && spot === "gate" && !s.gateOpen) {
      s.gateOpen = true;
      return { sound: "unlock", say: [
        N("The brass key turns like it remembers the lock. The iron gate swings open."),
        W("Keeper Sella's door, straight ahead. Deep breath, Wren."),
      ]};
    }
    if ((item === "stampedLetter" || item === "letter") && (spot === "keeperDoor" || spot === "gate")) {
      return deliverLetter(s);
    }
    if (item === "flower" && spot === "keeperDoor" && s.keeperMet && !s.delivered) {
      dropItem(s, "flower");
      return { sound: "pickup", say: [K("A moonflower! You remembered they only open for night visitors. Come in, come in.")] };
    }
    return { sound: "no", say: [W("That doesn't belong there. The story will tell me where it does.")] };
  }

  // ----- plain verbs on hotspots -----
  switch (`${s.scene}:${spot}`) {
    case "office:desk":
      if (!s.hasLetter) {
        s.hasLetter = true; addItem(s, "letter");
        return { sound: "pickup", say: [
          W("Last letter of the night. Pink seal, no stamp, and the address is… a smudge."),
          W("Someone cried on this envelope, or the sea got to it. Either way, it goes out tonight."),
        ]};
      }
      if (!s.keySeen) {
        s.keySeen = true;
        return say(W("The desk drawer sticks, then gives. Inside: string, spare seals, and a brass key labelled “lighthouse gate”."));
      }
      if (!s.hasKey) {
        s.hasKey = true; addItem(s, "key");
        return { sound: "pickup", say: [W("Brass gate key, into the satchel. Keeper Sella locks up against the wind, not against posties.")] };
      }
      return say(W("Desk sorted, drawer shut, conscience clear. Mostly."));
    case "office:slots":
      if (s.stamped) return say(W("Slot 11 sits empty now. Its stamp is riding on the letter, where it belongs."));
      if (!s.chartRead) return { sound: "no", say: [
        W("Twenty-four slots, sorted by tide instead of by name. Grabbing at random would take till spring."),
        W("The tide chart beside them must say which slot holds the moon stamp."),
      ]};
      if (!s.hasStamp) {
        s.hasStamp = true; addItem(s, "stamp");
        return { sound: "pickup", say: [
          W("Slot 11 — moonrise. One blue moon stamp, still warm from nobody knows what."),
          W("Now: stamp in hand, letter in satchel. Put the two together."),
        ]};
      }
      return say(W("I have the stamp. The letter is waiting for its moon."));
    case "office:chart":
      s.chartRead = true;
      return say(
        W("Tide chart: “Moonrise post → slot 11. Gull post → slot 3. Regrets → slot 24, no refunds.”"),
        W("Slot 11 it is. Second row, blue as deep water."),
      );
    case "office:kettle":
      if (s.hasLetter && !s.letterRead) return say(W("The kettle is steaming fit to whistle. Steam is gentle on ink… if I hold the letter in it."));
      return say(W("Kettle's on, as always. Tea for whoever the night brings in. That's the rule of the night post."));
    case "office:cat":
      s.catPetted += 1;
      if (verb === "talk") return { sound: "talk", say: [
        M("Mrrp. (Translation: the ferryman is awake, the lantern is not, and you owe me a sardine.)"),
        W("Noted, supervisor."),
      ]};
      return { sound: "talk", say: [M(s.catPetted > 1 ? "Purr. (Again. The night improves.)" : "Purr. (One ear scratch. The night post runs on this.)")] };
    case "office:door":
      return { gotoScene: "harbour", say: [W("Salt air, gull dreams, and Bram's boat knocking against the dock.")] };
    case "harbour:sign":
      return { gotoScene: "office", say: [W("Back inside, where the kettle and Miso keep the night warm.")] };
    case "harbour:oil":
      if (!s.hasOil && !s.oiled) {
        s.hasOil = true; addItem(s, "oil");
        return { sound: "pickup", say: [W("Oil can, half full. Enough for one honest lantern.")] };
      }
      return say(W("Crates of rope, barrels of who-knows. The dock keeps its secrets dry."));
    case "harbour:lantern":
      if (s.lanternLit) return say(W("The lantern burns steady and gold. Bram can row by this."));
      if (s.oiled) return say(W("Oiled and ready. It wants a match — and Bram keeps the matches."));
      return say(W("The harbour lantern is dark and dry. No oil, no flame, no rowing past the rocks."));
    case "harbour:bell": {
      s.bellRings += 1;
      if (s.bellRings >= 3) return { sound: "bell", say: [
        N("BONG. Somewhere a gull files a complaint."),
        B("Three rings means fog, fire, or a postie showing off. Which is it, Wren?"),
        W("…Showing off. Sorry, Bram."),
      ]};
      return { sound: "bell", say: [N("BONG. The harbour bell rolls out over the water and comes back softer.")] };
    }
    case "harbour:gull":
      return say(W("One gull, asleep standing up, dreaming gull dreams. I will not be the villain of this story."));
    case "harbour:bram":
      return talkToBram(s);
    case "lighthouse:sign":
      return { gotoScene: "harbour", say: [W("Down the steps, back to the dock. Bram will be pretending not to wait.")] };
    case "lighthouse:flowers":
      if (!s.inventory.includes("flower") && !s.delivered) {
        addItem(s, "flower");
        return { sound: "pickup", say: [W("A moonflower, open only for night visitors. Sella grows them for the ships, she says.")] };
      }
      return say(W("Moonflowers, nodding at the tower. They close at dawn like shy umbrellas."));
    case "lighthouse:gate":
      if (s.gateOpen) return say(W("The gate stands open. The steps remember every keeper who ever climbed them."));
      return { sound: "no", say: [
        W("Locked. Iron, honest, and exactly as tall as my determination."),
        W(s.hasKey ? "Good thing the brass key is in my satchel. Key, meet gate." : "The sorting-desk drawer held a brass key for this. Back to the post office."),
      ]};
    case "lighthouse:keeperDoor":
      if (!s.gateOpen) return { sound: "no", say: [W("I can't reach the door past the locked gate. Key first, knocking second.")] };
      return deliverLetter(s);
    default:
      return say(W("Nothing answers but the night itself."));
  }
}

function talkToBram(s) {
  if (!s.metBram) {
    s.metBram = true;
    return { sound: "talk", say: [
      B("Evening, postie. Or morning. The moon's stopped telling me."),
      W("Bram. I need a row to the lighthouse before dawn."),
      B("And I need a lit lantern and a reason. Rocks don't take bribes, Wren."),
    ], choices: bramChoices(s) };
  }
  if (s.lanternLit && s.stamped) {
    return { sound: "talk", say: [
      B("Lantern lit, letter stamped. Sit in the stern and keep that envelope dry."),
      W("You row, I'll steer by the moon. Deal?"),
      B("Deal. Hold on — the S.S. Patience has opinions about waves."),
    ], choices: [{ id: "row", label: "⛵ Row to the lighthouse" }, { id: "stay", label: "Not yet" }] };
  }
  return { sound: "talk", say: [B(bramLine(s))], choices: bramChoices(s) };
}

function bramLine(s) {
  if (!s.letterRead) return "That letter you're hugging — read the address yet? Smudges don't row boats.";
  if (!s.bramTrust) return "You keep looking at me like the envelope told you something.";
  if (!s.oiled) return "Matches are yours. Lantern still wants oil, mind. Crates, red can.";
  if (!s.lanternLit) return "Oil's in. Strike a match and light her, then we'll talk about rowing.";
  if (!s.stamped) return "Lantern's lit, but that letter has no moon stamp. Sella would send it back with a lecture.";
  return "Well? The tide's not getting younger.";
}

function bramChoices(s) {
  const choices = [];
  if (s.letterRead && !s.bramTrust) choices.push({ id: "brother", label: "💌 “You wrote to Keeper Sella, Bram.”" });
  if (!s.promisedTea) choices.push({ id: "tea", label: "🍵 Promise him kettle tea after" });
  choices.push({ id: "lantern", label: "🏮 Ask about the lantern" });
  choices.push({ id: "bye", label: "Leave him to the moon" });
  return choices;
}

function deliverLetter(s) {
  if (!s.gateOpen) return { sound: "no", say: [W("The locked gate is between me and that door. Brass key first.")] };
  if (!s.hasLetter) return say(W("Knock knock. …No letter, no delivery. The desk at the post office still holds it."));
  if (!s.stamped) return { sound: "talk", say: [
    K("Who knocks at this hour? …Wren? Child, that envelope has no moon stamp."),
    K("Night post is official or it is gossip. Stamp it properly and I'll open the door and the good biscuits."),
  ]};
  if (!s.keeperMet) {
    s.keeperMet = true;
    return { sound: "talk", say: [
      N("Knock, knock. A lamp moves behind the glass. The door opens on Keeper Sella, spectacles and all."),
      K("Wren of the night post. What could possibly— oh. Oh, that handwriting."),
    ], choices: [
      { id: "deliver", label: "💌 Give her Bram's letter" },
      { id: "flowerFirst", label: "🌸 Moonflower first, then the letter" },
    ]};
  }
  return finishDelivery(s);
}

function finishDelivery(s) {
  s.delivered = true; s.dawn = true;
  dropItem(s, "stampedLetter"); dropItem(s, "letter");
  const lines = [
    K("“Sella — sorry is a small word for forty years. The harbour light misses you. So do I. — Bram.”"),
    K("Forty years, and he sends it by night post like a shy schoolboy. …Tell him the keeper counts him home too."),
    N("Behind the tower, the sky thins to pearl. Dawn, arriving exactly on time, as if it too had been posted."),
  ];
  if (s.promisedTea) lines.push(W("And I owe Bram a kettle of tea. Some promises are just deliveries with steam."));
  lines.push(M("Mrrp. (Miso, who followed the boat somehow, approves of this ending.)"));
  return { sound: "fanfare", say: lines };
}

export function choose(s, choiceId) {
  switch (choiceId) {
    case "brother":
      s.bramTrust = true;
      if (!s.inventory.includes("matches")) addItem(s, "matches");
      return { sound: "pickup", say: [
        B("…Steam on the envelope. Clever postie. Aye, I wrote it. Forty years of not writing it, then one night of it."),
        B("Here — my matches. Light the lantern and I'll row you myself. She should hear it from the letter, not from gossip."),
        W("Then let's light the way, Bram."),
      ]};
    case "tea":
      s.promisedTea = true;
      return { sound: "talk", say: [
        B("Kettle tea after, is it? The night-post rule. I'll hold you to that, Wren."),
        W("I'd expect nothing less."),
      ], choices: bramChoices(s) };
    case "lantern":
      return { sound: "talk", say: [
        B("Lantern's dry as a sermon. Oil can's by the crates; matches stay in my pocket till I know the errand's honest."),
      ], choices: bramChoices(s) };
    case "row":
      return { gotoScene: "lighthouse", sound: "bell", say: [
        N("Oars, moonpath, and Bram humming something older than the harbour. The lighthouse grows out of the dark."),
        B("Steps are yours, postie. Gate key, door, letter. I'll wait with the boat and my dignity."),
      ]};
    case "stay":
      return { say: [B("Suit yourself. The moon and I aren't going anywhere.")] };
    case "deliver":
      return finishDelivery(s);
    case "flowerFirst":
      if (s.inventory.includes("flower")) dropItem(s, "flower");
      return { sound: "talk", say: [
        K("A moonflower first? Oh, you were raised properly by that cat."),
      ], choices: [{ id: "deliver", label: "💌 Now give her Bram's letter" }] };
    case "bye":
      return { say: [B("Mind the dock edge. It minds nobody.")] };
    default:
      return { say: [W("The night listens.")] };
  }
}

// Looking at a satchel item, or stamping the letter from inside the satchel.
export function examineItem(s, item) {
  switch (item) {
    case "letter":
      return { say: [W(s.letterRead
        ? "“For Keeper Sella, who counts the ships home — from her brother Bram.” It wants its moon stamp."
        : "Pink seal, smudged address. Steam might coax the ink back without breaking the seal.")] };
    case "stampedLetter":
      return { say: [W("Blue moon stamp, pink seal, one brother's apology. Ready for the lighthouse.")] };
    case "key": return { say: [W("Brass, heavy, labelled “lighthouse gate” in pencil older than me.")] };
    case "stamp":
      if (s.hasLetter && !s.stamped) {
        s.stamped = true; s.hasStamp = false; dropItem(s, "stamp");
        dropItem(s, "letter"); addItem(s, "stampedLetter");
        return { sound: "pickup", say: [
          N("Thump. Stamp meets envelope right here in the satchel — official night post."),
          W("Now Bram, his boat, and a lantern that needs lighting."),
        ]};
      }
      return { say: [W("The blue moon stamp. Night post is official or it is gossip.")] };
    case "oil": return { say: [W("Half a can of lantern oil. Smells of docks and good intentions.")] };
    case "matches": return { say: [W("Bram's matches, given — not lent. That distinction matters to ferrymen.")] };
    case "flower": return { say: [W("A moonflower, still open. It will close at dawn, like a secret kept.")] };
    default: return { say: [W("Into the satchel it goes.")] };
  }
}
