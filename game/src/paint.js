// paint.js — every background and character is painted here with canvas shapes.
// No image files: the three scenes of Gullharbour are drawn fresh each frame,
// so the kettle can steam, the lantern can light and dawn can break.
const W = 1120;
const H = 560;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function box(c, x, y, w, h, colour) { c.fillStyle = colour; c.fillRect(x, y, w, h); }
function disc(c, x, y, r, colour) {
  c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ellipse(c, x, y, rx, ry, colour) {
  c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function poly(c, points, colour) {
  c.fillStyle = colour; c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) c.lineTo(x, y);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, colour, width = 3) {
  c.strokeStyle = colour; c.lineWidth = width; c.lineCap = "round";
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function label(c, text, x, y, size = 17, colour = "#ffe9b8", align = "center") {
  c.fillStyle = colour; c.font = `600 ${size}px Georgia, serif`;
  c.textAlign = align; c.fillText(text, x, y);
}
function stars(c, t, count = 90, seed = 7) {
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) {
    const x = rand() * W, y = rand() * 300, r = 0.8 + rand() * 1.8;
    c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    disc(c, x, y, r, "#dcecff");
  }
  c.globalAlpha = 1;
}
function moon(c, x, y, r) {
  const glow = c.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
  glow.addColorStop(0, "rgba(255,238,190,0.55)");
  glow.addColorStop(1, "rgba(255,238,190,0)");
  c.fillStyle = glow; c.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  disc(c, x, y, r, "#fdf3cf");
  disc(c, x - r * 0.32, y - r * 0.18, r * 0.16, "#e8d9ab");
  disc(c, x + r * 0.3, y + r * 0.34, r * 0.12, "#e8d9ab");
  disc(c, x + r * 0.42, y - r * 0.4, r * 0.09, "#e8d9ab");
}
function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 780);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(4,6,20,0.5)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function planks(c, y, colour, dark, step = 92) {
  box(c, 0, y, W, H - y, colour);
  for (let x = 0; x < W; x += step) line(c, x, y, x - 26, H, dark, 3);
  line(c, 0, y, W, y, dark, 4);
}

// ---------- characters (read by silhouette: coat, scarf, satchel) ----------
export function drawWren(c, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase / 3) * 1.5;
  const swing = moving ? Math.sin(walkPhase) * 13 : 0;
  ellipse(c, x, y + 4, 34, 8, "rgba(0,0,0,0.35)");
  // legs and boots
  line(c, x - 6, y - 52 - bob, x - 8 + swing, y - 4, "#2c3350", 11);
  line(c, x + 8, y - 52 - bob, x + 10 - swing, y - 4, "#232a44", 11);
  ellipse(c, x - 6 + swing, y - 3, 11, 5, "#171221");
  ellipse(c, x + 12 - swing, y - 3, 11, 5, "#171221");
  // long teal post coat
  poly(c, [[x - 24, y - 52 - bob], [x - 19, y - 128 - bob], [x + 19, y - 128 - bob], [x + 26, y - 52 - bob]], "#1f6f6b");
  poly(c, [[x, y - 128 - bob], [x + 19, y - 128 - bob], [x + 26, y - 52 - bob], [x + 4, y - 52 - bob]], "#185955");
  line(c, x, y - 122 - bob, x + 2, y - 58 - bob, "#ffd97a", 3);
  disc(c, x + 1, y - 104 - bob, 3.4, "#ffd97a");
  disc(c, x + 2, y - 84 - bob, 3.4, "#ffd97a");
  // arm swinging, satchel on the hip
  line(c, x + facing * 16, y - 118 - bob, x + facing * 30, y - 74 - bob + swing * 0.4, "#1f6f6b", 11);
  disc(c, x + facing * 31, y - 72 - bob + swing * 0.4, 6, "#f2c49b");
  box(c, x - facing * 38, y - 88 - bob, 34, 28, "#8a5a2b");
  box(c, x - facing * 38, y - 88 - bob, 34, 10, "#a9713a");
  disc(c, x - facing * 21, y - 74 - bob, 4, "#ffd97a");
  line(c, x + facing * 14, y - 126 - bob, x - facing * 24, y - 88 - bob, "#6e451f", 5);
  // head, bobble hat, pink scarf
  disc(c, x, y - 146 - bob, 19, "#f2c49b");
  poly(c, [[x - 20, y - 152 - bob], [x - 14, y - 176 - bob], [x + 16, y - 176 - bob], [x + 20, y - 150 - bob]], "#c94f6d");
  box(c, x - 21, y - 156 - bob, 42, 9, "#a83d58");
  disc(c, x + 2, y - 180 - bob, 8, "#ffe9b8");
  disc(c, x + facing * 8, y - 146 - bob, 2.6, "#26203a");
  c.strokeStyle = "#b06a4a"; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x + facing * 7, y - 138 - bob, 5, 0.15, Math.PI - 0.6); c.stroke();
  box(c, x - 17, y - 132 - bob, 34, 11, "#e86a8a");
  poly(c, [[x - facing * 14, y - 122 - bob], [x - facing * 24, y - 92 - bob], [x - facing * 6, y - 94 - bob]], "#d9577c");
}
export function drawBram(c, x, y, t) {
  const sway = Math.sin(t / 1400) * 2;
  ellipse(c, x, y + 4, 40, 9, "rgba(0,0,0,0.4)");
  line(c, x - 10, y - 58, x - 14, y - 4, "#3a2c20", 14);
  line(c, x + 12, y - 58, x + 16, y - 4, "#33271c", 14);
  poly(c, [[x - 34, y - 56], [x - 27, y - 140], [x + 27, y - 140], [x + 34, y - 56]], "#b5792e");
  poly(c, [[x, y - 140], [x + 27, y - 140], [x + 34, y - 56], [x + 2, y - 56]], "#9c6624");
  line(c, x - 24, y - 128, x - 44, y - 84 + sway, "#b5792e", 13);
  line(c, x + 24, y - 128, x + 46, y - 92 - sway, "#9c6624", 13);
  disc(c, x - 45, y - 82 + sway, 7, "#d99e6f");
  disc(c, x + 47, y - 90 - sway, 7, "#d99e6f");
  disc(c, x, y - 162, 21, "#d99e6f");
  // grey beard and flat cap
  poly(c, [[x - 18, y - 158], [x + 18, y - 158], [x + 10, y - 118], [x - 10, y - 118]], "#cfd4dc");
  disc(c, x - 7, y - 166, 2.8, "#26203a");
  disc(c, x + 8, y - 166, 2.8, "#26203a");
  ellipse(c, x, y - 180, 27, 10, "#4c5a6b");
  box(c, x + 8, y - 184, 30, 6, "#3d4a59");
}
export function drawKeeper(c, x, y, t) {
  const sway = Math.sin(t / 1600) * 1.6;
  ellipse(c, x, y + 4, 36, 8, "rgba(0,0,0,0.4)");
  line(c, x - 9, y - 56, x - 12, y - 4, "#26304a", 12);
  line(c, x + 11, y - 56, x + 14, y - 4, "#202941", 12);
  poly(c, [[x - 28, y - 54], [x - 22, y - 138], [x + 22, y - 138], [x + 28, y - 54]], "#5b4a8a");
  line(c, x - 20, y - 126, x - 38, y - 86 + sway, "#5b4a8a", 12);
  line(c, x + 20, y - 126, x + 40, y - 96 - sway, "#4c3e75", 12);
  disc(c, x + 41, y - 94 - sway, 6.5, "#eebd93");
  disc(c, x, y - 158, 20, "#eebd93");
  // silver bun, spectacles, kind eyes
  disc(c, x, y - 182, 11, "#e6e9f2");
  poly(c, [[x - 20, y - 164], [x - 16, y - 184], [x + 16, y - 184], [x + 20, y - 164]], "#d5dae6");
  c.strokeStyle = "#ffd97a"; c.lineWidth = 2.2;
  c.beginPath(); c.arc(x - 8, y - 158, 7, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(x + 9, y - 158, 7, 0, Math.PI * 2); c.stroke();
  disc(c, x - 8, y - 158, 2.2, "#26203a");
  disc(c, x + 9, y - 158, 2.2, "#26203a");
  c.strokeStyle = "#b06a4a"; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x, y - 146, 6, 0.2, Math.PI - 0.2); c.stroke();
  box(c, x - 15, y - 140, 30, 10, "#ffd97a");
}
export function drawCat(c, x, y, t, sitting = true) {
  const tail = Math.sin(t / 500) * 10;
  ellipse(c, x, y + 3, 30, 7, "rgba(0,0,0,0.35)");
  ellipse(c, x, y - 16, 26, 17, "#2e2a3d");
  disc(c, x + 20, y - 30, 14, "#2e2a3d");
  poly(c, [[x + 10, y - 40], [x + 13, y - 54], [x + 20, y - 42]], "#2e2a3d");
  poly(c, [[x + 24, y - 42], [x + 31, y - 54], [x + 33, y - 39]], "#2e2a3d");
  disc(c, x + 16, y - 31, 2.6, "#ffd97a");
  disc(c, x + 26, y - 31, 2.6, "#ffd97a");
  c.strokeStyle = "#2e2a3d"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 24, y - 12);
  c.quadraticCurveTo(x - 46, y - 26, x - 40 + tail, y - 52); c.stroke();
  if (!sitting) { line(c, x - 14, y - 8, x - 16, y + 2, "#2e2a3d", 7); line(c, x + 14, y - 8, x + 16, y + 2, "#2e2a3d", 7); }
  box(c, x + 8, y - 22, 22, 6, "#c94f6d");
  disc(c, x + 19, y - 14, 4, "#ffd97a");
}

// ---------- scene 1: the night post office ----------
export function paintOffice(c, t, state) {
  box(c, 0, 0, W, H, grad(c, 0, 0, 0, H, [[0, "#3a2c4e"], [0.65, "#2c2140"], [1, "#1d1530"]]));
  // wallpaper stripes and picture rail
  c.globalAlpha = 0.16;
  for (let x = 24; x < W; x += 64) box(c, x, 0, 22, 408, "#8d6fb8");
  c.globalAlpha = 1;
  box(c, 0, 398, W, 12, "#4a3520");
  planks(c, 410, "#5d4126", "#3f2b16");
  // arched window with moon and rooftops
  poly(c, [[92, 330], [92, 130], [150, 66], [208, 130], [208, 330]], "#16224a");
  c.save();
  c.beginPath(); c.moveTo(92, 330); c.lineTo(92, 130); c.lineTo(150, 66); c.lineTo(208, 130); c.lineTo(208, 330); c.closePath(); c.clip();
  stars(c, t, 36, 31); moon(c, 168, 128, 26);
  poly(c, [[80, 330], [80, 282], [128, 252], [176, 282], [176, 330]], "#0d1531");
  poly(c, [[160, 330], [160, 296], [206, 270], [226, 296], [226, 330]], "#0a1128");
  box(c, 118, 292, 12, 15, "#ffd97a"); box(c, 186, 302, 10, 12, "#ffd97a");
  c.restore();
  line(c, 150, 72, 150, 330, "#6b5322", 7); line(c, 92, 214, 208, 214, "#6b5322", 7);
  c.strokeStyle = "#8a6a2f"; c.lineWidth = 9;
  c.beginPath(); c.moveTo(92, 330); c.lineTo(92, 130); c.lineTo(150, 66); c.lineTo(208, 130); c.lineTo(208, 330); c.stroke();
  label(c, "GULLHARBOUR POST", 150, 362, 16, "#c9a959");
  // pigeonholes wall (hotspot)
  box(c, 300, 84, 330, 238, "#4a3520");
  box(c, 312, 96, 306, 214, "#654a2a");
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const x = 322 + col * 50, y = 106 + row * 52;
    box(c, x, y, 42, 44, row === 1 && col === 4 ? "#7a5c33" : "#3a2a18");
    if ((row * 6 + col) % 3 !== 0) {
      box(c, x + 6, y + 16, 30, 20, "#f3e9d2");
      line(c, x + 9, y + 23, x + 33, y + 23, "#9a8a6a", 2);
    }
    label(c, String(row * 6 + col + 1), x + 21, y + 14, 12, "#e8cf96");
  }
  if (!state.hasStamp && !state.stamped) { // the blue moon stamp glints in slot 11
    box(c, 534, 176, 26, 30, "#3f7fd9");
    disc(c, 547, 188, 7, "#fdf3cf");
    c.globalAlpha = 0.5 + 0.5 * Math.sin(t / 280);
    label(c, "✦", 562, 176, 20, "#bfe0ff");
    c.globalAlpha = 1;
  }
  label(c, "SORTING SLOTS · by tide, not by name", 465, 66, 16, "#e8cf96");
  // tide chart (hotspot)
  box(c, 662, 96, 118, 150, "#e9dcbc");
  box(c, 662, 96, 118, 26, "#2c5f7c");
  label(c, "TIDE CHART", 721, 114, 15, "#ffffff");
  for (let i = 0; i < 5; i++) {
    const y = 142 + i * 20;
    c.strokeStyle = "#7fa8c9"; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x <= 96; x += 8) c.lineTo(672 + x, y + Math.sin(x / 14 + i) * 4);
    c.stroke();
  }
  label(c, "moonrise → 11", 721, 238, 15, "#7a3b2e");
  // stove with kettle (hotspot)
  box(c, 826, 268, 104, 142, "#33303e");
  box(c, 826, 268, 104, 16, "#454252");
  box(c, 862, 120, 30, 150, "#2b2836");
  box(c, 846, 312, 64, 62, "#1d1a26");
  const flicker = 0.75 + 0.25 * Math.sin(t / 130);
  ellipse(c, 878, 352, 20 * flicker, 15 * flicker, "#ff9a3d");
  ellipse(c, 878, 356, 11 * flicker, 9 * flicker, "#ffd97a");
  ellipse(c, 878, 262, 30, 17, "#8d99ae");
  poly(c, [[904, 258], [932, 242], [936, 252], [908, 268]], "#8d99ae");
  c.strokeStyle = "#6d788c"; c.lineWidth = 6;
  c.beginPath(); c.arc(878, 252, 20, Math.PI, 0); c.stroke();
  if (state.steam || true) {
    c.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) {
      const rise = ((t / 14 + i * 34) % 90);
      ellipse(c, 936 + Math.sin((t + i * 400) / 420) * 7, 238 - rise, 7 + rise / 9, 10 + rise / 7, "#e8f2ff");
    }
    c.globalAlpha = 1;
  }
  // sorting desk with letter and drawer (hotspot)
  box(c, 356, 356, 330, 20, "#7a5630");
  box(c, 372, 376, 26, 74, "#5d4126"); box(c, 644, 376, 26, 74, "#5d4126");
  box(c, 540, 382, 118, 40, "#654a2a");
  disc(c, 599, 402, 6, "#ffd97a");
  if (!state.hasLetter) {
    c.save(); c.translate(452, 344); c.rotate(-0.07);
    box(c, -52, -17, 104, 34, "#fdf6e0");
    poly(c, [[-52, -17], [0, 8], [52, -17]], "#eadfc2");
    disc(c, 0, 2, 9, "#c94f6d");
    label(c, "?", 0, 7, 13, "#ffffff");
    c.restore();
    c.globalAlpha = 0.5 + 0.5 * Math.sin(t / 300);
    label(c, "✦", 512, 322, 22, "#ffe9b8");
    c.globalAlpha = 1;
  }
  // desk lamp
  line(c, 640, 356, 618, 292, "#2c5f7c", 7);
  poly(c, [[592, 296], [644, 296], [630, 264], [606, 264]], "#2f8f83");
  const lampGlow = c.createRadialGradient(618, 300, 8, 618, 300, 170);
  lampGlow.addColorStop(0, "rgba(255,217,122,0.4)"); lampGlow.addColorStop(1, "rgba(255,217,122,0)");
  c.fillStyle = lampGlow; c.fillRect(448, 130, 340, 340);
  // parcels and door to the harbour
  box(c, 238, 392, 74, 58, "#8a6a42"); line(c, 275, 392, 275, 450, "#5d4126", 4);
  box(c, 256, 352, 52, 42, "#a37c4c"); line(c, 282, 352, 282, 394, "#5d4126", 4);
  label(c, "FRAGILE: MOONLIGHT", 275, 424, 11, "#3a2a18");
  box(c, 984, 150, 104, 260, "#274b63");
  box(c, 998, 168, 76, 92, "#16224a");
  moon(c, 1036, 206, 17);
  disc(c, 1002, 292, 7, "#ffd97a");
  label(c, "TO THE HARBOUR →", 1036, 132, 15, "#bfe0ff");
  label(c, "✉  NIGHT POST  ·  est. by moonlight", 150, 40, 16, "#ffe9b8");
  vignette(c);
}

// ---------- scene 2: Gullharbour dock ----------
export function paintHarbour(c, t, state) {
  box(c, 0, 0, W, H, grad(c, 0, 0, 0, H, [[0, "#101d42"], [0.55, "#1d3263"], [1, "#274b7c"]]));
  stars(c, t, 110, 13);
  moon(c, 930, 96, 42);
  // distant lighthouse on the point, beam sweeping
  poly(c, [[86, 330], [150, 268], [238, 330]], "#0d1836");
  box(c, 148, 168, 34, 112, "#e8e2d2");
  box(c, 148, 196, 34, 20, "#c94f6d"); box(c, 148, 238, 34, 20, "#c94f6d");
  box(c, 142, 150, 46, 20, "#2c3350");
  disc(c, 165, 160, 9, "#ffe9a8");
  const beamAngle = Math.sin(t / 2600) * 0.32;
  c.save(); c.translate(165, 160); c.rotate(beamAngle);
  const beam = c.createLinearGradient(0, 0, 620, 0);
  beam.addColorStop(0, "rgba(255,233,168,0.4)"); beam.addColorStop(1, "rgba(255,233,168,0)");
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(620, -52); c.lineTo(620, 52); c.closePath(); c.fill();
  c.restore();
  // sea with moon path
  box(c, 0, 322, W, 104, grad(c, 0, 322, 0, 426, [[0, "#1d4470"], [1, "#122c4e"]]));
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, y = 334 + ((i * 37) % 82);
    const nearMoon = Math.max(0, 1 - Math.abs(x - 930) / 260);
    c.globalAlpha = 0.25 + nearMoon * 0.6;
    line(c, x, y, x + 22 + nearMoon * 30, y, nearMoon > 0.4 ? "#ffe9a8" : "#7fb2dd", 3);
  }
  c.globalAlpha = 1;
  // Bram's rowing boat bobbing (hotspot with Bram)
  const bob = Math.sin(t / 700) * 4;
  poly(c, [[596, 372 + bob], [812, 372 + bob], [776, 414 + bob], [632, 414 + bob]], "#6e451f");
  poly(c, [[596, 372 + bob], [812, 372 + bob], [800, 388 + bob], [610, 388 + bob]], "#8a5a2b");
  label(c, "S.S. PATIENCE", 704, 404 + bob, 15, "#ffe9b8");
  line(c, 770, 366 + bob, 842, 322 + bob, "#a9713a", 7);
  ellipse(c, 850, 318 + bob, 16, 7, "#a9713a");
  // dock planks and posts
  planks(c, 424, "#4c3822", "#31231302".slice(0, 7));
  for (const x of [70, 330, 560, 880, 1050]) {
    box(c, x, 398, 20, 92, "#3a2a18");
    ellipse(c, x + 10, 398, 13, 6, "#5d4126");
  }
  // harbour bell post (hotspot)
  box(c, 262, 238, 16, 196, "#4a3520");
  box(c, 222, 226, 96, 16, "#5d4126");
  line(c, 270, 242, 270, 262, "#8a6a2f", 5);
  poly(c, [[246, 300], [258, 262], [282, 262], [294, 300]], "#d9a83d");
  box(c, 242, 300, 56, 9, "#b5792e");
  disc(c, 270, 316, 7, "#8a5a2b");
  label(c, "HARBOUR BELL", 270, 212, 15, "#ffe9b8");
  // crates, barrels, oil can (hotspot), rope coil
  box(c, 96, 368, 78, 62, "#7a5c33"); line(c, 96, 368, 174, 430, "#5d4126", 4); line(c, 174, 368, 96, 430, "#5d4126", 4);
  ellipse(c, 212, 404, 26, 30, "#6e4a26"); line(c, 188, 392, 236, 392, "#3a2a18", 4); line(c, 188, 416, 236, 416, "#3a2a18", 4);
  if (!state.hasOil && !state.oiled) {
    box(c, 402, 396, 30, 38, "#c94f6d");
    poly(c, [[424, 396], [444, 378], [450, 384], [432, 402]], "#a83d58");
    label(c, "OIL", 417, 420, 13, "#ffffff");
    c.globalAlpha = 0.5 + 0.5 * Math.sin(t / 300);
    label(c, "✦", 452, 382, 20, "#ffb3c8");
    c.globalAlpha = 1;
  }
  c.strokeStyle = "#c9a959"; c.lineWidth = 6;
  for (let r = 12; r <= 30; r += 9) { c.beginPath(); c.ellipse(500, 446, r + 14, r * 0.55, 0, 0, Math.PI * 2); c.stroke(); }
  // lantern post by the boat (hotspot)
  box(c, 852, 262, 12, 172, "#2c3350");
  box(c, 828, 214, 60, 66, "#1d2440");
  if (state.lanternLit) {
    const glow = c.createRadialGradient(858, 247, 6, 858, 247, 190);
    glow.addColorStop(0, "rgba(255,205,92,0.75)"); glow.addColorStop(1, "rgba(255,205,92,0)");
    c.fillStyle = glow; c.fillRect(668, 57, 380, 380);
    ellipse(c, 858, 250, 15, 21, "#ffd97a");
    ellipse(c, 858, 254, 8, 12, "#fff3cf");
  } else {
    ellipse(c, 858, 250, 12, 17, "#3d4a66");
    label(c, "unlit", 858, 300, 14, "#9fb6dd");
  }
  c.strokeStyle = "#ffd97a"; c.lineWidth = 3; c.strokeRect(828, 214, 60, 66);
  poly(c, [[820, 214], [858, 188], [896, 214]], "#2c3350");
  // gull asleep on a post, sign back to the post office
  ellipse(c, 1052, 386, 20, 13, "#e8e2d2");
  disc(c, 1068, 376, 9, "#f4efe0");
  poly(c, [[1076, 376], [1090, 380], [1076, 383]], "#ff9a3d");
  line(c, 1044, 380, 1044, 384, "#26203a", 3);
  box(c, 18, 292, 168, 40, "#241a3d");
  label(c, "← NIGHT POST", 102, 318, 17, "#ffe9b8");
  box(c, 60, 332, 12, 102, "#4a3520");
  vignette(c);
}

// ---------- scene 3: the lighthouse steps ----------
export function paintLighthouse(c, t, state) {
  const dawn = state.dawn ? 1 : 0;
  box(c, 0, 0, W, H, grad(c, 0, 0, 0, H, dawn
    ? [[0, "#7fb2dd"], [0.5, "#f2b8a0"], [1, "#ffd9a0"]]
    : [[0, "#101d42"], [0.6, "#1d3263"], [1, "#274b7c"]]));
  if (!dawn) { stars(c, t, 80, 41); moon(c, 140, 92, 34); }
  else {
    const sun = c.createRadialGradient(180, 330, 10, 180, 330, 320);
    sun.addColorStop(0, "rgba(255,236,180,0.95)"); sun.addColorStop(1, "rgba(255,236,180,0)");
    c.fillStyle = sun; c.fillRect(0, 0, 640, 560);
    disc(c, 180, 330, 44, "#fff3cf");
  }
  // sea and rocks
  box(c, 0, 356, 780, 204, grad(c, 0, 356, 0, 560, [[0, dawn ? "#4a86b8" : "#1d4470"], [1, dawn ? "#2c5f8a" : "#122c4e"]]));
  for (let i = 0; i < 30; i++) {
    const x = (i * 149) % 540, y = 372 + ((i * 41) % 150);
    c.globalAlpha = 0.35;
    line(c, x, y, x + 30, y, dawn ? "#ffe9a8" : "#7fb2dd", 3);
  }
  c.globalAlpha = 1;
  poly(c, [[0, 470], [120, 408], [250, 452], [360, 500], [470, 560], [0, 560]], dawn ? "#5a5f78" : "#232c4a");
  poly(c, [[380, 560], [520, 430], [660, 470], [760, 560]], dawn ? "#6b708c" : "#2a3358");
  // the tower, focal point right of centre
  poly(c, [[742, 560], [772, 120], [902, 120], [932, 560]], "#f0e9d8");
  poly(c, [[758, 330], [916, 330], [924, 440], [750, 440]], "#c94f6d");
  poly(c, [[766, 196], [908, 196], [912, 262], [762, 262]], "#c94f6d");
  poly(c, [[837, 120], [902, 120], [932, 560], [866, 560]], "rgba(38,32,58,0.14)");
  box(c, 764, 92, 146, 30, "#2c3350");
  box(c, 792, 34, 90, 60, "#ffe9a8");
  c.strokeStyle = "#2c3350"; c.lineWidth = 6; c.strokeRect(792, 34, 90, 60);
  line(c, 837, 34, 837, 94, "#2c3350", 5);
  poly(c, [[780, 34], [837, -6], [894, 34]], "#c94f6d");
  if (!dawn) {
    const beamAngle = Math.sin(t / 2400) * 0.3 - 0.12;
    c.save(); c.translate(837, 64); c.rotate(Math.PI + beamAngle);
    const beam = c.createLinearGradient(0, 0, 760, 0);
    beam.addColorStop(0, "rgba(255,233,168,0.42)"); beam.addColorStop(1, "rgba(255,233,168,0)");
    c.fillStyle = beam;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(760, -64); c.lineTo(760, 64); c.closePath(); c.fill();
    c.restore();
  }
  // tower windows and the keeper's door (hotspot)
  for (const y of [272, 348]) { box(c, 822, y, 30, 40, dawn ? "#9fc6e8" : "#ffd97a"); c.strokeStyle = "#2c3350"; c.lineWidth = 4; c.strokeRect(822, y, 30, 40); }
  box(c, 798, 432, 78, 96, state.gateOpen ? "#3a2a4a" : "#274b63");
  c.strokeStyle = "#8a6a2f"; c.lineWidth = 6; c.strokeRect(798, 432, 78, 96);
  disc(c, 862, 484, 6, "#ffd97a");
  label(c, state.gateOpen ? "OPEN" : "KEEPER'S DOOR", 837, 420, 15, "#ffe9b8");
  // stone steps up from the dock path, iron gate (hotspot)
  for (let i = 0; i < 5; i++) box(c, 470 + i * 62, 512 - i * 14, 330 - i * 40, 16, dawn ? "#8a8fa8" : "#3d4a6e");
  box(c, 0, 526, W, 34, dawn ? "#6b708c" : "#1c2747");
  const gateX = 586;
  for (let i = 0; i < 7; i++) {
    const x = gateX + i * 22;
    if (state.gateOpen && i > 2) continue;
    line(c, x, 372, x, 512, "#141021", 7);
    poly(c, [[x - 6, 372], [x, 352], [x + 6, 372]], "#141021");
  }
  if (!state.gateOpen) {
    line(c, gateX - 8, 404, gateX + 140, 404, "#141021", 8);
    line(c, gateX - 8, 478, gateX + 140, 478, "#141021", 8);
    box(c, gateX + 56, 430, 34, 40, "#d9a83d");
    disc(c, gateX + 73, 446, 7, "#33240a");
    box(c, gateX + 70, 446, 6, 14, "#33240a");
    label(c, "IRON GATE · locked", gateX + 66, 340, 15, "#ffe9b8");
  } else {
    label(c, "the gate stands open ✦", gateX + 66, 340, 16, "#ffe9b8");
  }
  // keeper's garden: moonflowers that open at night (hotspot)
  for (let i = 0; i < 9; i++) {
    const x = 420 + i * 34, y = 522 - (i % 3) * 8;
    line(c, x, y + 18, x, y, "#2f7a4d", 4);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + t / 4000;
      ellipse(c, x + Math.cos(a) * 8, y - 4 + Math.sin(a) * 8, 7, 5, dawn ? "#f2c8d8" : "#fdf6e0");
    }
    disc(c, x, y - 4, 4.5, "#ffd97a");
  }
  label(c, "moonflowers", 552, 492, 14, dawn ? "#5a3b4a" : "#cfe3ff");
  // sign back to the harbour, gulls at dawn
  box(c, 36, 250, 190, 40, "#241a3d");
  label(c, "← GULLHARBOUR", 131, 276, 17, "#ffe9b8");
  box(c, 118, 290, 12, 150, "#4a3520");
  if (dawn) {
    c.strokeStyle = "#3a4460"; c.lineWidth = 3.4; c.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const x = 300 + i * 90 + Math.sin(t / 600 + i) * 12, y = 120 + (i % 3) * 36;
      c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x - 6, y - 10, x, y);
      c.quadraticCurveTo(x + 6, y - 10, x + 16, y); c.stroke();
    }
  }
  vignette(c);
}

export function drawHotspotGlow(c, spot, t, hovered) {
  const pulse = 0.5 + 0.5 * Math.sin(t / 380 + spot.x / 90);
  c.save();
  c.globalAlpha = hovered ? 0.95 : 0.38 + pulse * 0.3;
  c.strokeStyle = hovered ? "#ffe9b8" : "#ffd97a";
  c.lineWidth = hovered ? 3.4 : 2.2;
  c.setLineDash([9, 7]);
  c.beginPath();
  c.ellipse(spot.x, spot.y, spot.rx, spot.ry, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  label(c, "✦", spot.x + spot.rx - 4, spot.y - spot.ry + 6, hovered ? 24 : 18, "#ffe9b8");
  c.restore();
}
