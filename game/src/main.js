// main.js — the stage manager: walking, clicking, talking, and the satchel.
// Painting lives in paint.js, the tale in story.js, chimes in audio.js.
import {
  paintOffice, paintHarbour, paintLighthouse,
  drawWren, drawBram, drawKeeper, drawCat, drawHotspotGlow,
} from "./paint.js";
import { ITEMS, HOTSPOTS, freshState, objectiveFor, hintFor, interact, choose, examineItem } from "./story.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const dialogueEl = document.getElementById("dialogue");
const choicesEl = document.getElementById("choices");
const objectiveEl = document.getElementById("objective");
const tooltipEl = document.getElementById("tooltip");
const itemsEl = document.getElementById("items");

const WALK_Y = { office: 502, harbour: 504, lighthouse: 538 };
const LOOK_LINES = {
  desk: "Sorting desk: string, seals, one stubborn drawer, and the last letter of the night.",
  slots: "Twenty-four pigeonholes sorted by tide. Slot 11 glints blue — moonrise post.",
  chart: "The tide chart, annotated in three handwritings and one paw print.",
  kettle: "The kettle steams on the stove. Tea, and a gentle way to read smudged ink.",
  cat: "Miso, supervisor of the night post. Paid in sardines and ear scratches.",
  door: "The harbour door. Salt air leaks in around the edges, smelling of rope and rain.",
  bell: "The harbour bell. One ring: coming home. Three rings: trouble, or showing off.",
  oil: "Crates, barrels, and a red oil can keeping the dock honest.",
  bram: "Bram the ferryman, beard like sea foam, pride like a locked gate.",
  lantern: "The harbour lantern. Dark, it stops boats. Lit, it starts stories.",
  gull: "A gull asleep on one leg. A professional.",
  sign: "A painted sign, pointing the way home through the dark.",
  gate: "An iron gate across the lighthouse steps, locked against the wind.",
  keeperDoor: "Keeper Sella's door, lamplight in the glass, biscuits presumably within.",
  flowers: "Moonflowers. They open for night visitors and close for everyone else.",
};

let state = freshState();
let verb = "use";
let selectedItem = null;
let wren = { x: 470, targetX: 470, facing: 1, phase: 0, moving: false };
let pending = null; // action to run when Wren arrives
let lineQueue = [];
let pendingChoices = [];
let hovered = null;
let lastTime = performance.now();

function playSound(name) {
  const map = {
    pickup: sfx.playPickup, talk: sfx.playTalk, no: sfx.playNo, bell: sfx.playBell,
    unlock: sfx.playUnlock, steam: sfx.playSteam, fanfare: sfx.playFanfare,
  };
  if (map[name]) map[name]();
}

function showLines(lines, choices = []) {
  lineQueue = [...lines];
  pendingChoices = choices;
  renderDialogue();
}
function renderDialogue() {
  const line = lineQueue[0];
  if (line) {
    dialogueEl.innerHTML = "";
    const who = document.createElement("span");
    who.className = `who ${line.cls}`;
    who.textContent = line.who;
    dialogueEl.append(who, document.createTextNode(line.text));
    if (lineQueue.length > 1) {
      const more = document.createElement("span");
      more.textContent = "  ▸ click";
      more.style.color = "#8d84ad";
      dialogueEl.append(more);
    }
  }
  choicesEl.innerHTML = "";
  if (lineQueue.length <= 1) {
    for (const choice of pendingChoices) {
      const btn = document.createElement("button");
      btn.className = "choice";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => applyResult(choose(state, choice.id)));
      choicesEl.append(btn);
    }
  }
  objectiveEl.innerHTML = objectiveFor(state);
  renderInventory();
}
dialogueEl.addEventListener("click", () => {
  if (lineQueue.length > 1) { lineQueue.shift(); renderDialogue(); }
});

function renderInventory() {
  itemsEl.innerHTML = "";
  if (state.inventory.length === 0) {
    const empty = document.createElement("span");
    empty.id = "empty";
    empty.textContent = "empty — the night will provide";
    itemsEl.append(empty);
    return;
  }
  for (const id of state.inventory) {
    const btn = document.createElement("button");
    btn.className = `item${selectedItem === id ? " on" : ""}`;
    btn.innerHTML = `<span class="icon">${ITEMS[id].icon}</span> ${ITEMS[id].name}`;
    btn.title = selectedItem === id ? "Click again to look at it" : "Select, then click where it belongs";
    btn.addEventListener("click", () => {
      if (selectedItem === id) {
        selectedItem = null;
        applyResult(examineItem(state, id));
      } else {
        selectedItem = id;
        showLines([{ who: "Wren", cls: "wren", text: `${ITEMS[id].name} in hand. Now, where does the story want it?` }]);
      }
    });
    itemsEl.append(btn);
  }
}

function applyResult(result) {
  if (!result) return;
  if (result.sound) playSound(result.sound);
  if (result.gotoScene) {
    state.scene = result.gotoScene;
    wren.x = state.scene === "office" ? 940 : state.scene === "harbour" ? 180 : 300;
    wren.targetX = wren.x;
    selectedItem = null;
  }
  showLines(result.say || [], result.choices || []);
}

function spotsHere() { return HOTSPOTS[state.scene]; }
function spotAt(x, y) {
  // smallest hotspot wins, so the kettle beats the wall behind it
  return spotsHere()
    .filter((s) => ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1)
    .sort((a, b) => a.rx * a.ry - b.rx * b.ry)[0] || null;
}

function actOnSpot(spot) {
  if (selectedItem) {
    const item = selectedItem;
    selectedItem = null;
    applyResult(interact(state, "use", spot.id, item));
    return;
  }
  if (verb === "look") {
    showLines([{ who: "Wren", cls: "wren", text: LOOK_LINES[spot.id] || "Worth a look." }]);
    return;
  }
  if (verb === "talk" && !["cat", "bram", "keeperDoor", "gull"].includes(spot.id)) {
    showLines([{ who: "Wren", cls: "wren", text: "I could talk to it. The night post has seen stranger. But it won't answer." }]);
    return;
  }
  applyResult(interact(state, verb, spot.id, null));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
    px: event.clientX - rect.left,
    py: event.clientY - rect.top,
  };
}
canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  hovered = spotAt(p.x, p.y);
  if (hovered) {
    tooltipEl.style.display = "block";
    tooltipEl.style.left = `${p.px}px`;
    tooltipEl.style.top = `${p.py}px`;
    tooltipEl.textContent = selectedItem
      ? `Use ${ITEMS[selectedItem].name} on ${hovered.name}`
      : `${verb[0].toUpperCase()}${verb.slice(1)}: ${hovered.name}`;
    canvas.style.cursor = "pointer";
  } else {
    tooltipEl.style.display = "none";
    canvas.style.cursor = p.y > 400 ? "pointer" : "default";
  }
});
canvas.addEventListener("mouseleave", () => { hovered = null; tooltipEl.style.display = "none"; });
canvas.addEventListener("click", (event) => {
  if (lineQueue.length > 1) { lineQueue.shift(); renderDialogue(); return; }
  const p = canvasPoint(event);
  const spot = spotAt(p.x, p.y);
  const destination = spot ? spot.walkX : Math.max(60, Math.min(1060, p.x));
  wren.targetX = destination;
  pending = spot ? () => actOnSpot(spot) : null;
  if (!spot && p.y <= 400) pending = null;
});

for (const btn of document.querySelectorAll(".verb")) {
  btn.addEventListener("click", () => setVerb(btn.dataset.verb));
}
function setVerb(next) {
  verb = next;
  for (const btn of document.querySelectorAll(".verb")) btn.classList.toggle("on", btn.dataset.verb === verb);
}
setVerb("use");

document.getElementById("hint").addEventListener("click", () => {
  showLines([{ who: "💡 Hint", cls: "", text: hintFor(state) }]);
});
document.getElementById("sound").addEventListener("click", (event) => {
  event.target.textContent = sfx.toggleSound() ? "🔇 Muted" : "🔊 Sound";
});
document.getElementById("restart").addEventListener("click", () => {
  window.location.href = window.location.pathname;
});
window.addEventListener("keydown", (event) => {
  const verbs = ["look", "take", "use", "talk"];
  if (["1", "2", "3", "4"].includes(event.key)) setVerb(verbs[Number(event.key) - 1]);
  if (event.key.toLowerCase() === "h") showLines([{ who: "💡 Hint", cls: "", text: hintFor(state) }]);
  if (event.key === "ArrowLeft") { wren.targetX = Math.max(60, wren.x - 140); pending = null; }
  if (event.key === "ArrowRight") { wren.targetX = Math.min(1060, wren.x + 140); pending = null; }
  if (event.key === " " && lineQueue.length > 1) { lineQueue.shift(); renderDialogue(); event.preventDefault(); }
});

function drawScene(t) {
  if (state.scene === "office") paintOffice(ctx, t, state);
  else if (state.scene === "harbour") paintHarbour(ctx, t, state);
  else paintLighthouse(ctx, t, state);
  for (const spot of spotsHere()) drawHotspotGlow(ctx, spot, t, hovered && hovered.id === spot.id);
  const y = WALK_Y[state.scene];
  if (state.scene === "office") drawCat(ctx, 185, 478, t);
  if (state.scene === "harbour") drawBram(ctx, 700, 502, t);
  if (state.scene === "lighthouse" && (state.keeperMet || state.delivered)) drawKeeper(ctx, 762, 540, t);
  if (state.scene === "lighthouse" && state.delivered) {
    drawBram(ctx, 612, 540, t);
    drawCat(ctx, 692, 532, t);
  }
  drawWren(ctx, wren.x, y, wren.facing, wren.phase, wren.moving);
  if (state.delivered) {
    ctx.fillStyle = "rgba(20,16,33,0.72)";
    ctx.beginPath(); ctx.roundRect(310, 26, 500, 58, 29); ctx.fill();
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = "#ffe9b8";
    ctx.font = "600 27px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  Delivered before dawn  ✦", 560, 63);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const dx = wren.targetX - wren.x;
  wren.moving = Math.abs(dx) > 4;
  if (wren.moving) {
    wren.facing = dx > 0 ? 1 : -1;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
    wren.x += step;
    wren.phase += dt * 11;
    if (Math.floor(wren.phase / Math.PI) !== Math.floor((wren.phase - dt * 11) / Math.PI)) sfx.playStep();
  } else if (pending) {
    const run = pending;
    pending = null;
    run();
  }
  drawScene(now);
  requestAnimationFrame(frame);
}

// Screenshot presets (?shot=…) stage real mid-game states of the game's own
// code, so the dossier screenshots show the tale at its best moments.
function stageShot(name) {
  if (name === "start") {
    Object.assign(state, { hasLetter: true, letterRead: true, hasKey: true, keySeen: true, chartRead: true, stamped: true });
    state.inventory = ["stampedLetter", "key"];
    wren.x = 560; wren.targetX = 560; wren.facing = -1;
    showLines([{ who: "Wren", cls: "wren", text: "Stamped, sealed, and addressed to Keeper Sella — from her brother Bram. Now I need his boat." }]);
  } else if (name === "play") {
    Object.assign(state, {
      scene: "harbour", hasLetter: true, letterRead: true, hasKey: true, stamped: true,
      oiled: true, lanternLit: true, metBram: true, bramTrust: true, promisedTea: true,
    });
    state.inventory = ["stampedLetter", "matches"];
    wren.x = 560; wren.targetX = 560; wren.facing = 1;
    showLines(
      [{ who: "Bram", cls: "bram", text: "Lantern lit, letter stamped. Sit in the stern, postie — and mind that kettle-tea promise." }],
      [{ id: "row", label: "⛵ Row to the lighthouse" }, { id: "stay", label: "Not yet" }],
    );
  } else if (name === "gate") {
    Object.assign(state, {
      scene: "lighthouse", hasLetter: true, letterRead: true, hasKey: true, stamped: true,
      lanternLit: true, bramTrust: true,
    });
    state.inventory = ["stampedLetter", "key", "flower"];
    wren.x = 500; wren.targetX = 500; wren.facing = 1;
    showLines([{ who: "Wren", cls: "wren", text: "The iron gate, the keeper's door, and forty years in one envelope. Brass key, do your work." }]);
  } else if (name === "end") {
    Object.assign(state, {
      scene: "lighthouse", hasLetter: true, letterRead: true, hasKey: true, stamped: true,
      lanternLit: true, bramTrust: true, promisedTea: true, gateOpen: true,
      keeperMet: true, delivered: true, dawn: true,
    });
    state.inventory = ["key", "flower"];
    wren.x = 470; wren.targetX = 470; wren.facing = 1;
    showLines([{ who: "Keeper Sella", cls: "keeper", text: "Tell Bram the keeper counts him home too. And Wren — the kettle rule applies to ferrymen." }]);
  }
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) stageShot(shot);
else {
  showLines([
    { who: "✦", cls: "", text: "Gullharbour, an hour before dawn. One letter is left in the night post — and it has waited forty years." },
    { who: "Wren", cls: "wren", text: "Right. Desk first. Whatever that smudged address says, it goes out tonight." },
  ]);
}
requestAnimationFrame(frame);
