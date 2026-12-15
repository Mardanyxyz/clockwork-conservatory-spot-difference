// Scenes one and two: the dawn glasshouse and the deep-sea observatory.
// Each draw function paints one panel; `alt(id)` is true only on the
// changed panel, and only for the named difference.

import {
  circle, ellipse, fillRounded, flower, label, leaf, line, polygon,
  radialGlow, ring, roundedRect, seededRandom, softShadow, star,
  verticalGradient,
} from './draw-helpers.js';

function drawGlasshouse(ctx, alt, t) {
  // Dawn sky behind the glass.
  ctx.fillStyle = verticalGradient(ctx, '#ffe3ae', '#bfe8cf');
  ctx.fillRect(0, 0, 600, 352);
  radialGlow(ctx, 108, 82, 130, 'rgba(255,214,120,0.85)', 'rgba(255,214,120,0)');
  circle(ctx, 108, 82, 34, '#ffd166');
  circle(ctx, 108, 82, 27, '#ffe29a');
  // Distant hills and a tiny windmill through the panes.
  polygon(ctx, [[0, 238], [90, 178], [190, 224], [300, 168], [430, 226], [540, 182], [600, 214], [600, 352], [0, 352]], '#8fcb9b');
  polygon(ctx, [[0, 268], [140, 216], [300, 258], [470, 214], [600, 252], [600, 352], [0, 352]], '#67b37e');
  line(ctx, 402, 214, 402, 168, '#7a5c3e', 5);
  for (let i = 0; i < 4; i += 1) {
    const a = t * 0.25 + (i * Math.PI) / 2;
    line(ctx, 402, 164, 402 + Math.cos(a) * 26, 164 + Math.sin(a) * 26, '#fff7e0', 5);
  }
  circle(ctx, 402, 164, 5, '#7a5c3e');

  // Arched glasshouse frame.
  ctx.strokeStyle = '#2e5e4e';
  ctx.lineWidth = 7;
  for (const x of [28, 148, 268, 388, 508, 586]) {
    ctx.beginPath();
    ctx.moveTo(x, 352);
    ctx.lineTo(x, 92);
    ctx.quadraticCurveTo(x, 22, x + 58, 14);
    ctx.stroke();
  }
  line(ctx, 0, 128, 600, 128, 'rgba(46,94,78,0.55)', 4);
  line(ctx, 0, 236, 600, 236, 'rgba(46,94,78,0.4)', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  polygon(ctx, [[170, 30], [230, 22], [150, 220], [96, 220]], 'rgba(255,255,255,0.16)');
  polygon(ctx, [[452, 24], [492, 20], [420, 210], [386, 210]], 'rgba(255,255,255,0.13)');

  // Clock on the right arch — difference: the hands tell another time.
  circle(ctx, 516, 78, 37, '#2e5e4e');
  circle(ctx, 516, 78, 31, '#fff8e7');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 516 + Math.cos(a) * 25, 78 + Math.sin(a) * 25, 516 + Math.cos(a) * 29, 78 + Math.sin(a) * 29, '#2e5e4e', 2.4);
  }
  const hourAngle = alt('clock') ? (4.55 / 12) * Math.PI * 2 - Math.PI / 2 : (10.17 / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = alt('clock') ? (33 / 60) * Math.PI * 2 - Math.PI / 2 : (10 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 516, 78, 516 + Math.cos(hourAngle) * 16, 78 + Math.sin(hourAngle) * 16, '#243b33', 5);
  line(ctx, 516, 78, 516 + Math.cos(minuteAngle) * 24, 78 + Math.sin(minuteAngle) * 24, '#c8553d', 3.4);
  circle(ctx, 516, 78, 4, '#243b33');

  // Hanging baskets with trailing vines.
  const baskets = [[196, 66], [330, 52], [440, 74]];
  for (const [bx, by] of baskets) {
    line(ctx, bx, 8, bx, by - 8, '#5b4632', 2.6);
    polygon(ctx, [[bx - 27, by], [bx + 27, by], [bx + 18, by + 24], [bx - 18, by + 24]], '#b56545');
    fillRounded(ctx, bx - 29, by - 7, 58, 11, 5, '#8f4c33');
    if (bx === 330 && alt('basket-stripes')) {
      line(ctx, bx - 22, by + 9, bx + 22, by + 9, '#ffd166', 5);
      line(ctx, bx - 19, by + 18, bx + 19, by + 18, '#ffd166', 5);
    }
    const rand = seededRandom(bx * 7);
    for (let i = 0; i < 16; i += 1) {
      const lx = bx - 30 + rand() * 60;
      const ly = by - 12 + rand() * 34 + Math.sin(t * 1.4 + i) * 1.4;
      leaf(ctx, lx, ly, 15 + rand() * 10, rand() * Math.PI * 2, i % 3 ? '#2f9e63' : '#57c785');
    }
    flower(ctx, bx - 14, by - 12, 8, '#ff8fab', '#ffe29a', 5);
    flower(ctx, bx + 15, by - 8, 7, '#ffb703', '#fff3d6', 5);
  }

  // Butterfly — difference: it has flown away on the changed panel.
  if (!alt('butterfly')) {
    const bx = 252 + Math.sin(t * 1.7) * 7;
    const by = 126 + Math.cos(t * 2.3) * 5;
    const flap = 0.55 + Math.abs(Math.sin(t * 7)) * 0.45;
    ellipse(ctx, bx - 13 * flap, by - 7, 15 * flap, 10, '#7b5ea7', -0.6);
    ellipse(ctx, bx + 13 * flap, by - 7, 15 * flap, 10, '#9d7bd8', 0.6);
    ellipse(ctx, bx - 10 * flap, by + 8, 11 * flap, 8, '#c39bd3', 0.5);
    ellipse(ctx, bx + 10 * flap, by + 8, 11 * flap, 8, '#b388d9', -0.5);
    ellipse(ctx, bx, by, 4, 13, '#33243f');
    line(ctx, bx, by - 11, bx - 9, by - 22, '#33243f', 2);
    line(ctx, bx, by - 11, bx + 9, by - 22, '#33243f', 2);
  }

  // Stone path and flower beds.
  polygon(ctx, [[276, 352], [326, 266], [362, 266], [414, 352]], '#e2d2ae');
  const randPath = seededRandom(41);
  for (let i = 0; i < 9; i += 1) {
    ellipse(ctx, 318 + randPath() * 54, 278 + i * 8.5, 11 + randPath() * 9, 4.6, i % 2 ? '#cdb586' : '#efe0ba');
  }
  ctx.fillStyle = '#3d7a52';
  ctx.fillRect(0, 306, 600, 46);
  const randGrass = seededRandom(97);
  for (let i = 0; i < 130; i += 1) {
    const gx = randGrass() * 600;
    const gy = 310 + randGrass() * 40;
    line(ctx, gx, gy, gx + (randGrass() - 0.5) * 7, gy - 8 - randGrass() * 8, i % 3 ? '#2f9e63' : '#57c785', 2);
  }

  // Left bed: tall sunflowers and the prize bloom (difference: colour).
  for (const [sx, sy, sr] of [[52, 196, 21], [104, 172, 25], [164, 202, 19]]) {
    line(ctx, sx, 322, sx + 4, sy + sr, '#2e7d4f', 6);
    leaf(ctx, sx - 4, sy + 58, 30, 2.7, '#2f9e63');
    leaf(ctx, sx + 6, sy + 82, 27, 0.35, '#57c785');
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      ellipse(ctx, sx + Math.cos(a) * sr, sy + Math.sin(a) * sr, sr * 0.52, sr * 0.3, '#ffb703', a);
    }
    circle(ctx, sx, sy, sr * 0.62, '#7a4a21');
    const randSeed = seededRandom(sx);
    for (let i = 0; i < 14; i += 1) {
      circle(ctx, sx + (randSeed() - 0.5) * sr, sy + (randSeed() - 0.5) * sr, 2.1, '#5d3717');
    }
  }
  line(ctx, 196, 322, 196, 238, '#2e7d4f', 5);
  leaf(ctx, 196, 282, 28, 2.8, '#2f9e63');
  flower(ctx, 196, 224, 21, alt('prize-bloom') ? '#8e6cc8' : '#ff5d8f', '#ffe29a', 7);

  // Fern sign — difference: the count on the board.
  line(ctx, 84, 330, 84, 282, '#6b4a2f', 6);
  fillRounded(ctx, 34, 248, 104, 42, 8, '#7a5c3e');
  fillRounded(ctx, 40, 254, 92, 30, 6, '#fff3d6');
  label(ctx, alt('fern-sign') ? 'FERNS · 21' : 'FERNS · 12', 86, 270, 17, '#4a3520', 'center', 800);

  // Potting bench, pots and the watering can (difference: can colour).
  fillRounded(ctx, 392, 282, 188, 14, 5, '#8a6242');
  line(ctx, 408, 296, 402, 340, '#6b4a2f', 8);
  line(ctx, 562, 296, 568, 340, '#6b4a2f', 8);
  for (const [px, pc] of [[424, '#c96f4a'], [474, '#4a90a4'], [524, '#c96f4a']]) {
    polygon(ctx, [[px - 19, 252], [px + 19, 252], [px + 14, 284], [px - 14, 284]], pc);
    fillRounded(ctx, px - 21, 244, 42, 11, 4, '#5d4030');
    const randLeaf = seededRandom(px);
    for (let i = 0; i < 9; i += 1) {
      leaf(ctx, px + (randLeaf() - 0.5) * 24, 244 - randLeaf() * 16, 17 + randLeaf() * 9, -1.9 + randLeaf() * 1.5, i % 2 ? '#2f9e63' : '#57c785');
    }
  }
  flower(ctx, 474, 222, 11, '#ff8fab', '#ffe29a', 6);
  const canColour = alt('watering-can') ? '#d64541' : '#1f8a8c';
  softShadow(ctx, 352, 338, 38, 8);
  fillRounded(ctx, 326, 300, 52, 36, 9, canColour);
  polygon(ctx, [[326, 308], [296, 288], [290, 298], [324, 326]], canColour);
  circle(ctx, 292, 292, 8, canColour);
  ctx.strokeStyle = canColour;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(380, 314, 15, -1.2, 1.2);
  ctx.stroke();
  line(ctx, 338, 300, 366, 300, 'rgba(255,255,255,0.5)', 4);

  // Sleeping cat on the path — difference: the bow on its collar.
  softShadow(ctx, 250, 334, 46, 9);
  ellipse(ctx, 250, 318, 40, 19, '#f2a65a');
  circle(ctx, 214, 306, 17, '#f2a65a');
  polygon(ctx, [[202, 296], [206, 282], [216, 294]], '#f2a65a');
  polygon(ctx, [[218, 294], [228, 282], [230, 298]], '#f2a65a');
  polygon(ctx, [[205, 294], [208, 287], [213, 293]], '#ffcf9e');
  for (const sx of [238, 256, 272]) line(ctx, sx, 304, sx - 3, 322, '#d97f36', 4);
  ctx.strokeStyle = '#f2a65a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(288, 322);
  ctx.quadraticCurveTo(316, 326, 312, 302 + Math.sin(t * 1.8) * 3);
  ctx.stroke();
  line(ctx, 204, 306, 212, 306, '#7a4a21', 2.6);
  circle(ctx, 197, 312, 3, '#c8553d');
  const bow = alt('cat-bow') ? '#2a9d8f' : '#e63946';
  polygon(ctx, [[226, 318], [212, 310], [213, 326]], bow);
  polygon(ctx, [[226, 318], [240, 310], [239, 326]], bow);
  circle(ctx, 226, 318, 4.5, bow);
  label(ctx, 'z z', 196, 272 + Math.sin(t * 1.6) * 3, 17, 'rgba(46,94,78,0.75)', 'center', 700);
}

function drawObservatory(ctx, alt, t) {
  // Deep water outside, brass interior inside.
  ctx.fillStyle = verticalGradient(ctx, '#0b3556', '#06203a');
  ctx.fillRect(0, 0, 600, 352);
  const randPlankton = seededRandom(1234);
  for (let i = 0; i < 90; i += 1) {
    circle(ctx, randPlankton() * 600, randPlankton() * 352, 1 + randPlankton() * 1.8, 'rgba(170,225,255,0.5)');
  }
  // Light rays slanting down.
  for (const rx of [70, 210, 360, 500]) {
    polygon(ctx, [[rx, 0], [rx + 46, 0], [rx + 120, 352], [rx + 40, 352]], 'rgba(140,210,255,0.07)');
  }
  // Sea floor, rocks and coral.
  polygon(ctx, [[0, 318], [120, 292], [280, 310], [430, 290], [600, 314], [600, 352], [0, 352]], '#0e4a63');
  for (const [rx, ry, rr] of [[58, 326, 34], [168, 336, 26], [470, 330, 38], [556, 338, 28]]) {
    ellipse(ctx, rx, ry, rr, rr * 0.55, '#14586e');
    ellipse(ctx, rx - rr * 0.3, ry - rr * 0.28, rr * 0.5, rr * 0.3, '#1b6a82');
  }
  const coral = (x, y, s, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineCap = 'round';
    for (const [dx, dy, w] of [[0, -44, 9], [-18, -30, 7], [18, -34, 7], [-30, -16, 6], [30, -18, 6]]) {
      ctx.lineWidth = w * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * 0.4 * s, y + dy * 0.6 * s, x + dx * s, y + dy * s);
      ctx.stroke();
      circle(ctx, x + dx * s, y + dy * s, 4.4 * s, colour);
    }
  };
  coral(86, 330, 1, '#ff7b7b');
  coral(520, 334, 0.85, '#ff9e6d');
  // Anemone — difference: its colour.
  const anemone = alt('anemone') ? '#b388ff' : '#ff5d8f';
  for (let i = 0; i < 12; i += 1) {
    const a = Math.PI + (i / 11) * Math.PI;
    const sway = Math.sin(t * 2 + i) * 3;
    line(ctx, 300, 332, 300 + Math.cos(a) * 30 + sway, 332 + Math.sin(a) * 30, anemone, 5);
    circle(ctx, 300 + Math.cos(a) * 30 + sway, 332 + Math.sin(a) * 30, 4.6, anemone);
  }
  ellipse(ctx, 300, 334, 24, 10, anemone);

  // Kelp strands.
  for (const kx of [26, 44, 566, 584]) {
    ctx.strokeStyle = '#1e9e7a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(kx, 352);
    for (let y = 352; y > 150; y -= 28) {
      ctx.quadraticCurveTo(kx + Math.sin(t * 1.3 + y * 0.05) * 14, y - 14, kx + Math.sin(t * 1.3 + (y - 28) * 0.05) * 10, y - 28);
    }
    ctx.stroke();
  }

  // Fish school, one hero fish (difference: its stripes).
  const fish = (x, y, s, body, stripe, flip = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip * s, s);
    ellipse(ctx, 0, 0, 30, 15, body);
    polygon(ctx, [[-26, 0], [-46, -15], [-46, 15]], body);
    polygon(ctx, [[-2, -13], [12, -24], [16, -11]], stripe);
    for (const sx of [-8, 4, 16]) {
      ctx.fillStyle = stripe;
      ctx.beginPath();
      ctx.ellipse(sx, 0, 4.6, 13.5, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(ctx, 19, -3, 3.6, '#ffffff');
    circle(ctx, 20, -3, 2, '#10222e');
    ctx.restore();
  };
  fish(150 + Math.sin(t * 0.9) * 8, 96, 1.15, '#ffb703', alt('hero-fish') ? '#3a86ff' : '#fb8500');
  fish(262, 62 + Math.sin(t * 1.2 + 2) * 4, 0.62, '#4cc9f0', '#4361ee');
  fish(330, 104 + Math.cos(t * 1.1) * 4, 0.55, '#f72585', '#b5179e');
  fish(96, 168 + Math.sin(t + 4) * 4, 0.58, '#80ed99', '#2a9d8f', -1);
  fish(452, 74 + Math.sin(t * 1.3 + 1) * 4, 0.7, '#ffd60a', '#f77f00', -1);

  // Turtle cruising by.
  const tx = 408 + Math.sin(t * 0.45) * 14;
  const ty = 150 + Math.cos(t * 0.7) * 5;
  ellipse(ctx, tx - 34, ty + 16, 17, 8, '#57a773', 0.7 + Math.sin(t * 2.4) * 0.25);
  ellipse(ctx, tx + 30, ty + 18, 17, 8, '#57a773', -0.7 - Math.sin(t * 2.4) * 0.25);
  ellipse(ctx, tx, ty, 44, 27, '#2e7d5b');
  ellipse(ctx, tx, ty - 3, 36, 21, '#3f9d72');
  for (const [hx, hy] of [[-18, -8], [4, -12], [20, -4], [-6, 6], [14, 8]]) {
    polygon(ctx, [[tx + hx - 8, ty + hy], [tx + hx, ty + hy - 7], [tx + hx + 8, ty + hy], [tx + hx, ty + hy + 7]], '#2e7d5b');
  }
  circle(ctx, tx + 52, ty - 4, 12, '#57a773');
  circle(ctx, tx + 56, ty - 7, 2.6, '#10222e');

  // Octopus in a sailor hat — difference: the hat colour.
  const ox = 178;
  const oy = 238 + Math.sin(t * 1.5) * 3;
  for (let i = 0; i < 6; i += 1) {
    const a = 0.35 + (i / 5) * (Math.PI - 0.7);
    ctx.strokeStyle = '#c77dbb';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(ox + Math.cos(a) * 26, oy + 30);
    ctx.quadraticCurveTo(
      ox + Math.cos(a) * 46, oy + 52,
      ox + Math.cos(a) * 52 + Math.sin(t * 2.2 + i * 1.4) * 5, oy + 66,
    );
    ctx.stroke();
  }
  ellipse(ctx, ox, oy, 40, 44, '#d98ac6');
  ellipse(ctx, ox - 13, oy - 18, 15, 20, 'rgba(255,255,255,0.28)');
  circle(ctx, ox - 15, oy + 2, 8.5, '#ffffff');
  circle(ctx, ox + 15, oy + 2, 8.5, '#ffffff');
  circle(ctx, ox - 14, oy + 3, 4.4, '#2b1830');
  circle(ctx, ox + 16, oy + 3, 4.4, '#2b1830');
  ctx.strokeStyle = '#8e4a7d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(ox, oy + 12, 11, 0.25, Math.PI - 0.25);
  ctx.stroke();
  circle(ctx, ox - 28, oy + 13, 6.5, 'rgba(255,120,160,0.55)');
  circle(ctx, ox + 28, oy + 13, 6.5, 'rgba(255,120,160,0.55)');
  const hat = alt('octopus-hat') ? '#e63946' : '#f4f1de';
  ellipse(ctx, ox, oy - 40, 30, 9, hat);
  fillRounded(ctx, ox - 21, oy - 58, 42, 20, 8, hat);
  line(ctx, ox - 21, oy - 43, ox + 21, oy - 43, '#264653', 5);

  // Treasure chest — difference: the pearl is gone.
  softShadow(ctx, 428, 332, 52, 10, 0.3);
  fillRounded(ctx, 384, 296, 88, 40, 7, '#7a4a21');
  ctx.fillStyle = '#96622f';
  ctx.beginPath();
  ctx.arc(428, 298, 44, Math.PI, 0);
  ctx.fill();
  for (const bx of [396, 428, 460]) line(ctx, bx, 262, bx, 336, '#5d3717', 5);
  fillRounded(ctx, 384, 292, 88, 10, 4, '#5d3717');
  circle(ctx, 428, 300, 10, '#ffd166');
  circle(ctx, 428, 300, 4.5, '#7a4a21');
  for (const [cx, cy] of [[398, 288], [416, 282], [444, 284], [458, 290]]) circle(ctx, cx, cy, 7, '#ffd166');
  if (!alt('pearl')) {
    circle(ctx, 428, 272, 11, '#ffffff');
    circle(ctx, 424, 268, 4, '#ffe9f4');
    radialGlow(ctx, 428, 272, 30, 'rgba(255,240,250,0.5)', 'rgba(255,240,250,0)');
  }

  // Brass porthole frame around the whole view.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 16;
  roundedRect(ctx, 8, 8, 584, 336, 42);
  ctx.stroke();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 4;
  roundedRect(ctx, 18, 18, 564, 316, 36);
  ctx.stroke();
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const px = 300 + Math.cos(a) * 286;
    const py = 176 + Math.sin(a) * 160;
    if (px > 16 && px < 584 && py > 16 && py < 336) circle(ctx, px, py, 4.5, '#e8c97a');
  }

  // Starfish on the glass — difference: it is missing.
  if (!alt('starfish')) {
    star(ctx, 86, 262, 24, '#ff9e6d', -0.5);
    star(ctx, 86, 262, 15, '#ffb703', -0.5);
    for (const [dx, dy] of [[0, -8], [-8, 4], [8, 4], [0, 8]]) circle(ctx, 86 + dx, 262 + dy, 2.4, '#c96f2e');
  }

  // Depth gauge and sign — differences: needle and number.
  circle(ctx, 516, 196, 34, '#264653');
  circle(ctx, 516, 196, 28, '#f4f1de');
  for (let i = 0; i <= 6; i += 1) {
    const a = Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    line(ctx, 516 + Math.cos(a) * 21, 196 + Math.sin(a) * 21, 516 + Math.cos(a) * 26, 196 + Math.sin(a) * 26, i > 4 ? '#e63946' : '#264653', 3);
  }
  const needle = alt('depth-gauge') ? Math.PI * 0.78 : Math.PI * 1.72;
  line(ctx, 516, 196, 516 + Math.cos(needle) * 22, 196 + Math.sin(needle) * 22, '#e63946', 4);
  circle(ctx, 516, 196, 5, '#264653');
  label(ctx, 'DEPTH', 516, 214, 10, '#264653', 'center', 800, 'Verdana, sans-serif');
  fillRounded(ctx, 452, 238, 128, 34, 8, '#264653');
  label(ctx, alt('depth-sign') ? 'DEPTH 480 m' : 'DEPTH 840 m', 516, 256, 17, '#ffe9a8', 'center', 800, 'Verdana, sans-serif');

  // Rising bubbles.
  const randBubble = seededRandom(777);
  for (let i = 0; i < 16; i += 1) {
    const bx = 40 + randBubble() * 520;
    const speed = 14 + randBubble() * 22;
    const by = 352 - ((randBubble() * 352 + t * speed) % 352);
    ring(ctx, bx + Math.sin(t * 2 + i) * 3, by, 3 + randBubble() * 5, 'rgba(200,240,255,0.65)', 1.8);
  }
}

export const glasshouseScene = {
  id: 'glasshouse',
  title: 'The Dawn Glasshouse',
  subtitle: 'Sunflowers, a sleeping cat, and one very smug butterfly.',
  seconds: 150,
  differences: [
    { id: 'clock', x: 516, y: 78, r: 40, label: 'The clock tells a different time' },
    { id: 'basket-stripes', x: 330, y: 62, r: 36, label: 'Golden stripes on the hanging basket' },
    { id: 'butterfly', x: 252, y: 126, r: 38, label: 'The butterfly has flown away' },
    { id: 'prize-bloom', x: 196, y: 224, r: 34, label: 'The prize bloom changed colour' },
    { id: 'fern-sign', x: 86, y: 268, r: 46, label: 'The fern count on the sign' },
    { id: 'watering-can', x: 342, y: 312, r: 46, label: 'The watering can changed colour' },
    { id: 'cat-bow', x: 226, y: 318, r: 32, label: "The cat's bow changed colour" },
  ],
  draw: drawGlasshouse,
};

export const observatoryScene = {
  id: 'observatory',
  title: 'The Deep-Sea Observatory',
  subtitle: 'An octopus in a sailor hat keeps watch over the treasure.',
  seconds: 150,
  differences: [
    { id: 'hero-fish', x: 150, y: 96, r: 46, label: "The big fish's stripes changed colour" },
    { id: 'octopus-hat', x: 178, y: 196, r: 42, label: "The octopus's hat changed colour" },
    { id: 'starfish', x: 86, y: 262, r: 36, label: 'The starfish left the glass' },
    { id: 'anemone', x: 300, y: 318, r: 42, label: 'The anemone changed colour' },
    { id: 'pearl', x: 428, y: 274, r: 34, label: 'The pearl is missing' },
    { id: 'depth-gauge', x: 516, y: 196, r: 40, label: 'The depth gauge needle moved' },
    { id: 'depth-sign', x: 516, y: 255, r: 52, label: 'The depth sign reads differently' },
  ],
  draw: drawObservatory,
};
