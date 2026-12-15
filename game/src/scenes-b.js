// Scenes three and four: the alpine night market and the robot repair shop.
// Same contract as scenes-a.js: `alt(id)` is true only on the changed panel.

import {
  circle, ellipse, fillRounded, gear, label, leaf, line, polygon,
  radialGlow, ring, seededRandom, softShadow, star, verticalGradient,
} from './draw-helpers.js';

function drawNightMarket(ctx, alt, t) {
  // Night sky, stars and the moon (difference: crescent or full).
  ctx.fillStyle = verticalGradient(ctx, '#1b2a52', '#3d4a7a');
  ctx.fillRect(0, 0, 600, 352);
  const randStar = seededRandom(2026);
  for (let i = 0; i < 110; i += 1) {
    const sx = randStar() * 600;
    const sy = randStar() * 190;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
    circle(ctx, sx, sy, 1 + randStar() * 1.7, `rgba(255,246,214,${twinkle})`);
  }
  radialGlow(ctx, 522, 62, 78, 'rgba(255,240,190,0.5)', 'rgba(255,240,190,0)');
  circle(ctx, 522, 62, 30, '#ffeec2');
  circle(ctx, 512, 54, 6, '#f2ddab');
  circle(ctx, 532, 74, 4.5, '#f2ddab');
  if (alt('moon')) circle(ctx, 538, 52, 26, '#232f57');

  // Snowy alpine peaks.
  polygon(ctx, [[-20, 230], [90, 96], [200, 230]], '#46598c');
  polygon(ctx, [[120, 230], [252, 74], [384, 230]], '#54679c');
  polygon(ctx, [[330, 230], [452, 104], [574, 230]], '#46598c');
  polygon(ctx, [[500, 230], [592, 130], [640, 230]], '#54679c');
  for (const [px, py, s] of [[90, 96, 34], [252, 74, 42], [452, 104, 32], [592, 130, 24]]) {
    polygon(ctx, [[px - s, py + s * 1.15], [px, py], [px + s, py + s * 1.15], [px + s * 0.4, py + s * 0.82], [px, py + s * 1.08], [px - s * 0.42, py + s * 0.8]], '#eef4ff');
  }
  // Pine forest silhouette.
  const pine = (x, y, s, colour) => {
    line(ctx, x, y, x, y - 14 * s, '#3a2c20', 5 * s);
    for (let i = 0; i < 3; i += 1) {
      const w = (34 - i * 8) * s;
      const top = y - (18 + i * 20) * s;
      polygon(ctx, [[x - w / 2, top + 24 * s], [x, top], [x + w / 2, top + 24 * s]], colour);
    }
  };
  for (const [px, ps] of [[24, 1.15], [66, 0.85], [548, 1.05], [584, 0.8], [356, 0.7]]) {
    pine(px, 252, ps, '#1e4d3f');
  }
  // Snow ground.
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.moveTo(0, 258);
  ctx.quadraticCurveTo(160, 238, 320, 254);
  ctx.quadraticCurveTo(470, 268, 600, 250);
  ctx.lineTo(600, 352);
  ctx.lineTo(0, 352);
  ctx.fill();
  ellipse(ctx, 120, 322, 90, 13, 'rgba(160,180,230,0.35)');
  ellipse(ctx, 470, 330, 110, 14, 'rgba(160,180,230,0.3)');

  // String lights between two poles (difference: one bulb's colour).
  line(ctx, 36, 268, 36, 118, '#4a3520', 7);
  line(ctx, 564, 268, 564, 118, '#4a3520', 7);
  const bulbColours = ['#ffd166', '#ff8fab', '#7bf1a8', '#6ecbff', '#ffb703'];
  for (const sag of [0, 26]) {
    ctx.strokeStyle = 'rgba(20,26,48,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(36, 118 + sag);
    ctx.quadraticCurveTo(300, 196 + sag, 564, 118 + sag);
    ctx.stroke();
    for (let i = 1; i < 13; i += 1) {
      const u = i / 13;
      const bx = 36 + u * 528;
      const by = (1 - u) * (1 - u) * (118 + sag) + 2 * (1 - u) * u * (196 + sag) + u * u * (118 + sag);
      let colour = bulbColours[i % bulbColours.length];
      if (sag === 0 && i === 8 && alt('string-light')) colour = '#ffffff';
      line(ctx, bx, by, bx, by + 8, '#2b3350', 2.4);
      radialGlow(ctx, bx, by + 15, 17, 'rgba(255,220,150,0.4)', 'rgba(255,220,150,0)');
      circle(ctx, bx, by + 15, 6.4, colour);
      circle(ctx, bx - 2, by + 12.6, 2, 'rgba(255,255,255,0.8)');
    }
  }

  // Bunting under the lights (difference: the middle flag).
  ctx.strokeStyle = 'rgba(20,26,48,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 168);
  ctx.quadraticCurveTo(300, 206, 480, 168);
  ctx.stroke();
  const flagColours = ['#e63946', '#ffb703', '#2a9d8f', '#4361ee', '#ff8fab', '#f77f00', '#7b5ea7'];
  for (let i = 0; i < 7; i += 1) {
    const u = (i + 0.5) / 7;
    const fx = 120 + u * 360;
    const fy = (1 - u) * (1 - u) * 168 + 2 * (1 - u) * u * 206 + u * u * 168;
    let colour = flagColours[i];
    if (i === 5 && alt('bunting-flag')) colour = '#ffffff';
    polygon(ctx, [[fx - 15, fy], [fx + 15, fy], [fx, fy + 27]], colour);
  }

  // Cocoa stall, left (difference: the price on its sign).
  softShadow(ctx, 128, 330, 92, 12, 0.25);
  fillRounded(ctx, 52, 222, 152, 96, 8, '#7a4a2f');
  fillRounded(ctx, 62, 252, 132, 56, 6, '#96622f');
  for (let i = 0; i < 5; i += 1) {
    polygon(ctx, [[44 + i * 34, 224], [78 + i * 34, 224], [70 + i * 34, 196], [52 + i * 34, 196]], i % 2 ? '#f4f1de' : '#c0392b');
  }
  line(ctx, 40, 224, 216, 224, '#5d3717', 5);
  fillRounded(ctx, 76, 226, 104, 26, 6, '#fff3d6');
  label(ctx, alt('cocoa-price') ? 'COCOA · 8' : 'COCOA · 5', 128, 240, 17, '#6b3520', 'center', 800, 'Verdana, sans-serif');
  // Mugs with steam on the counter.
  for (const [mx, mc] of [[84, '#e63946'], [122, '#2a9d8f'], [160, '#ffb703']]) {
    fillRounded(ctx, mx - 11, 282, 22, 20, 4, mc);
    ctx.strokeStyle = mc;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(mx + 14, 292, 6.5, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const wobble = Math.sin(t * 2.6 + mx) * 3;
    ctx.moveTo(mx - 3, 278);
    ctx.quadraticCurveTo(mx - 7 + wobble, 268, mx - 2, 258);
    ctx.moveTo(mx + 5, 278);
    ctx.quadraticCurveTo(mx + 1 - wobble, 268, mx + 6, 258);
    ctx.stroke();
  }
  // Big cocoa pot.
  ellipse(ctx, 196, 292, 17, 15, '#3d405b');
  fillRounded(ctx, 182, 272, 28, 8, 4, '#2b2d42');
  circle(ctx, 196, 268, 4.5, '#ffd166');

  // Gift stall, right (difference: the fruit in the crate).
  softShadow(ctx, 472, 330, 92, 12, 0.25);
  fillRounded(ctx, 396, 222, 152, 96, 8, '#5b4a68');
  fillRounded(ctx, 406, 252, 132, 56, 6, '#71608a');
  for (let i = 0; i < 5; i += 1) {
    polygon(ctx, [[388 + i * 34, 224], [422 + i * 34, 224], [414 + i * 34, 196], [396 + i * 34, 196]], i % 2 ? '#2a9d8f' : '#f4f1de');
  }
  line(ctx, 384, 224, 560, 224, '#3d3049', 5);
  // Wrapped gifts.
  const gift = (x, y, s, box, ribbon) => {
    fillRounded(ctx, x - 16 * s, y - 12 * s, 32 * s, 24 * s, 3, box);
    line(ctx, x, y - 12 * s, x, y + 12 * s, ribbon, 5 * s);
    line(ctx, x - 16 * s, y, x + 16 * s, y, ribbon, 5 * s);
    ellipse(ctx, x - 7 * s, y - 16 * s, 7 * s, 4.4 * s, ribbon, -0.5);
    ellipse(ctx, x + 7 * s, y - 16 * s, 7 * s, 4.4 * s, ribbon, 0.5);
  };
  gift(432, 286, 1, '#e63946', '#ffd166');
  gift(472, 292, 0.8, '#4361ee', '#f4f1de');
  gift(452, 262, 0.66, '#ffb703', '#c0392b');
  // Crate of fruit.
  fillRounded(ctx, 492, 282, 52, 30, 4, '#8a6242');
  line(ctx, 492, 292, 544, 292, '#6b4a2f', 3);
  line(ctx, 492, 302, 544, 302, '#6b4a2f', 3);
  const fruit = alt('crate-fruit') ? '#f77f00' : '#e63946';
  for (const [fx, fy] of [[504, 280], [518, 276], [532, 280], [511, 268], [525, 268]]) {
    circle(ctx, fx, fy, 8.4, fruit);
    leaf(ctx, fx, fy - 8, 9, -0.7, '#2a9d8f');
  }

  // Decorated pine in the middle (difference: the star on top).
  softShadow(ctx, 300, 334, 58, 10, 0.25);
  pine(300, 336, 2.5, '#1e6b4f');
  pine(300, 336, 2.5, 'rgba(30,107,79,0)');
  const randBauble = seededRandom(55);
  const baubleColours = ['#e63946', '#ffd166', '#6ecbff', '#ff8fab'];
  for (let i = 0; i < 16; i += 1) {
    const by = 214 + randBauble() * 104;
    const spread = (by - 196) * 0.34;
    const bx = 300 + (randBauble() - 0.5) * 2 * spread;
    circle(ctx, bx, by, 5, baubleColours[i % 4]);
    circle(ctx, bx - 1.6, by - 1.6, 1.6, 'rgba(255,255,255,0.85)');
  }
  if (!alt('tree-star')) {
    radialGlow(ctx, 300, 196, 34, 'rgba(255,220,130,0.65)', 'rgba(255,220,130,0)');
    star(ctx, 300, 196, 17, '#ffd166');
    star(ctx, 300, 196, 10, '#ffb703');
  }

  // Snowman with a scarf (difference: scarf colour) and an owl (eyes).
  softShadow(ctx, 238, 338, 34, 8, 0.25);
  circle(ctx, 238, 316, 24, '#ffffff');
  circle(ctx, 238, 280, 17, '#ffffff');
  circle(ctx, 238, 254, 12.5, '#ffffff');
  circle(ctx, 233, 251, 2.2, '#24304d');
  circle(ctx, 243, 251, 2.2, '#24304d');
  polygon(ctx, [[238, 254], [256, 258], [238, 260]], '#f77f00');
  for (const by of [276, 288, 308, 320]) circle(ctx, 238, by, 2.6, '#24304d');
  line(ctx, 220, 282, 196, 262, '#6b4a2f', 4.4);
  line(ctx, 256, 282, 280, 266, '#6b4a2f', 4.4);
  const scarf = alt('snowman-scarf') ? '#4361ee' : '#e63946';
  fillRounded(ctx, 222, 262, 32, 9, 4, scarf);
  fillRounded(ctx, 246, 268, 10, 26, 4, scarf);
  line(ctx, 246, 286, 256, 286, '#ffffff', 3);
  // Owl on the left pole.
  ellipse(ctx, 36, 100, 15, 18, '#8a6242');
  ellipse(ctx, 36, 106, 10, 12, '#e8d5b5');
  circle(ctx, 30, 94, 6, '#ffffff');
  circle(ctx, 42, 94, 6, '#ffffff');
  if (alt('owl-eyes')) {
    line(ctx, 26, 94, 34, 94, '#24304d', 2.6);
    line(ctx, 38, 94, 46, 94, '#24304d', 2.6);
  } else {
    circle(ctx, 30, 94, 3, '#24304d');
    circle(ctx, 42, 94, 3, '#24304d');
  }
  polygon(ctx, [[33, 99], [39, 99], [36, 104]], '#f77f00');
  polygon(ctx, [[24, 86], [28, 76], [32, 85]], '#8a6242');
  polygon(ctx, [[40, 85], [44, 76], [48, 86]], '#8a6242');

  // Falling snow.
  const randSnow = seededRandom(31337);
  for (let i = 0; i < 70; i += 1) {
    const sx = (randSnow() * 620 + t * (6 + randSnow() * 10)) % 620 - 10;
    const sy = (randSnow() * 352 + t * (16 + randSnow() * 22)) % 352;
    circle(ctx, sx, sy, 1.4 + randSnow() * 2.2, 'rgba(255,255,255,0.85)');
  }
}

function drawRobotShop(ctx, alt, t) {
  // Warm workshop wall and floor.
  ctx.fillStyle = verticalGradient(ctx, '#f7e3c3', '#eecfa8');
  ctx.fillRect(0, 0, 600, 352);
  ctx.fillStyle = '#b07d4f';
  ctx.fillRect(0, 300, 600, 52);
  for (let x = 0; x < 600; x += 75) line(ctx, x, 300, x - 18, 352, 'rgba(90,58,32,0.4)', 3);
  line(ctx, 0, 300, 600, 300, '#8a5f38', 5);
  // Pegboard with tools.
  fillRounded(ctx, 372, 34, 204, 128, 10, '#d9b382');
  const randHole = seededRandom(8);
  for (let hx = 386; hx < 566; hx += 18) {
    for (let hy = 48; hy < 152; hy += 18) circle(ctx, hx, hy, 2, 'rgba(120,82,44,0.5)');
  }
  void randHole;
  // Wrench and hammer (difference: which tool hangs in the middle).
  const wrench = (x, y) => {
    ctx.strokeStyle = '#6c757d';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0.7, Math.PI * 1.75);
    ctx.stroke();
    line(ctx, x + 4, y + 10, x + 4, y + 52, '#6c757d', 9);
  };
  const hammer = (x, y) => {
    line(ctx, x, y + 8, x, y + 56, '#a9713f', 9);
    fillRounded(ctx, x - 20, y - 8, 40, 17, 4, '#495057');
  };
  wrench(404, 66);
  if (alt('pegboard-tool')) hammer(474, 62); else wrench(474, 66);
  // Screwdrivers.
  for (const [sx, sc] of [[528, '#e63946'], [552, '#2a9d8f']]) {
    fillRounded(ctx, sx - 6, 52, 12, 30, 5, sc);
    line(ctx, sx, 82, sx, 122, '#adb5bd', 5);
  }
  // Coiled cable.
  ring(ctx, 412, 132, 17, '#3d405b', 6);
  ring(ctx, 412, 132, 9, '#3d405b', 5);
  // Spare gears on the board (difference: one gear is gone).
  gear(ctx, 474, 130, 19, 8, '#c9a35c', '#d9b382', t * 0.4);
  if (!alt('spare-gear')) gear(ctx, 534, 128, 15, 7, '#8ecae6', '#d9b382', -t * 0.55);

  // Window with a rocket blueprint poster (difference: rocket colour).
  fillRounded(ctx, 34, 30, 150, 118, 10, '#264653');
  fillRounded(ctx, 42, 38, 134, 102, 7, '#dceefb');
  const randBlueprint = seededRandom(64);
  for (let i = 0; i < 22; i += 1) {
    circle(ctx, 50 + randBlueprint() * 118, 44 + randBlueprint() * 88, 1.7, 'rgba(70,130,180,0.6)');
  }
  const rocket = alt('blueprint-rocket') ? '#e63946' : '#4361ee';
  ellipse(ctx, 109, 84, 17, 34, rocket);
  circle(ctx, 109, 72, 8.5, '#ffffff');
  circle(ctx, 109, 72, 5.5, '#8ecae6');
  polygon(ctx, [[94, 104], [78, 128], [96, 120]], rocket);
  polygon(ctx, [[124, 104], [140, 128], [122, 120]], rocket);
  polygon(ctx, [[101, 116], [109, 136 + Math.sin(t * 9) * 3], [117, 116]], '#ffb703');
  label(ctx, 'MK-IV', 109, 50, 13, '#264653', 'center', 800, 'Verdana, sans-serif');

  // Wall clock and "fixed" counter sign (difference: the number).
  circle(ctx, 252, 66, 30, '#3d405b');
  circle(ctx, 252, 66, 25, '#fff8e7');
  line(ctx, 252, 66, 252, 48, '#3d405b', 4.4);
  line(ctx, 252, 66, 266, 72, '#e63946', 3.4);
  circle(ctx, 252, 66, 3.6, '#3d405b');
  fillRounded(ctx, 206, 108, 132, 38, 9, '#2a9d8f');
  label(ctx, alt('fixed-sign') ? 'FIXED · 24' : 'FIXED · 42', 272, 128, 19, '#ffffff', 'center', 800, 'Verdana, sans-serif');

  // Shelf with jars, a plant and a mug (difference: mug colour).
  fillRounded(ctx, 28, 196, 196, 12, 5, '#8a5f38');
  line(ctx, 48, 208, 48, 228, '#6b4a2f', 6);
  line(ctx, 204, 208, 204, 228, '#6b4a2f', 6);
  for (const [jx, jc] of [[58, '#ffd166'], [92, '#ff8fab'], [126, '#7bf1a8']]) {
    fillRounded(ctx, jx - 13, 162, 26, 34, 6, 'rgba(255,255,255,0.55)');
    fillRounded(ctx, jx - 13, 176, 26, 20, 6, jc);
    fillRounded(ctx, jx - 14, 156, 28, 9, 4, '#6c757d');
    circle(ctx, jx - 4, 186, 4, 'rgba(255,255,255,0.6)');
    circle(ctx, jx + 5, 190, 3.2, 'rgba(255,255,255,0.6)');
  }
  // Potted plant.
  polygon(ctx, [[152, 172], [182, 172], [176, 198], [158, 198]], '#c96f4a');
  for (let i = 0; i < 7; i += 1) {
    leaf(ctx, 167, 172, 24, -2.4 + i * 0.42 + Math.sin(t * 1.4 + i) * 0.04, i % 2 ? '#2f9e63' : '#57c785');
  }
  const mug = alt('mug') ? '#4361ee' : '#e63946';
  fillRounded(ctx, 192, 172, 24, 24, 5, mug);
  ctx.strokeStyle = mug;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(219, 184, 7.5, -1.2, 1.2);
  ctx.stroke();
  label(ctx, '★', 204, 185, 15, '#ffffff');

  // Workbench.
  softShadow(ctx, 300, 338, 240, 13, 0.22);
  fillRounded(ctx, 96, 252, 408, 18, 7, '#a9713f');
  fillRounded(ctx, 96, 252, 408, 7, 3, '#c08a52');
  line(ctx, 126, 270, 118, 336, '#7a4f28', 13);
  line(ctx, 474, 270, 482, 336, '#7a4f28', 13);
  fillRounded(ctx, 118, 300, 364, 12, 5, '#8a5f38');

  // Monitor with a heartbeat graph (difference: the trace shape).
  fillRounded(ctx, 116, 168, 118, 82, 9, '#2b2d42');
  fillRounded(ctx, 124, 176, 102, 60, 6, '#10222e');
  ctx.strokeStyle = 'rgba(80,200,160,0.3)';
  ctx.lineWidth = 1.4;
  for (let gx = 136; gx < 226; gx += 15) line(ctx, gx, 176, gx, 236, 'rgba(80,200,160,0.22)', 1.4);
  for (let gy = 188; gy < 236; gy += 14) line(ctx, 124, gy, 226, gy, 'rgba(80,200,160,0.22)', 1.4);
  ctx.strokeStyle = '#2ee6a8';
  ctx.lineWidth = 3.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (alt('monitor-graph')) {
    ctx.moveTo(128, 222);
    ctx.lineTo(150, 222); ctx.lineTo(162, 196); ctx.lineTo(176, 230);
    ctx.lineTo(188, 206); ctx.lineTo(222, 206);
  } else {
    ctx.moveTo(128, 206);
    ctx.lineTo(148, 206); ctx.lineTo(158, 186); ctx.lineTo(170, 226);
    ctx.lineTo(180, 206); ctx.lineTo(222, 206);
  }
  ctx.stroke();
  label(ctx, '♥ OK', 206, 186, 12, '#2ee6a8', 'center', 800, 'Verdana, sans-serif');
  line(ctx, 175, 250, 175, 258, '#2b2d42', 9);

  // The patient: a round robot on the bench (differences: eye, antenna).
  const rx = 330;
  const ry = 196 + Math.sin(t * 1.8) * 2;
  ellipse(ctx, rx, 256, 52, 9, 'rgba(90,58,32,0.3)');
  fillRounded(ctx, rx - 44, ry + 6, 88, 58, 20, '#8ecae6');
  fillRounded(ctx, rx - 44, ry + 6, 88, 20, 10, '#bde0f5');
  // Belly panel with buttons and a gauge.
  fillRounded(ctx, rx - 30, ry + 32, 60, 26, 8, '#eaf6fd');
  for (const [bx, bc] of [[-18, '#e63946'], [-2, '#ffb703'], [14, '#2a9d8f']]) {
    circle(ctx, rx + bx, ry + 45, 5.4, bc);
  }
  // Arms: one waving, one holding a screwdriver.
  ctx.strokeStyle = '#5b8db8';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx - 42, ry + 22);
  ctx.quadraticCurveTo(rx - 72, ry + 6, rx - 78, ry - 26 + Math.sin(t * 3.2) * 5);
  ctx.stroke();
  circle(ctx, rx - 78, ry - 30 + Math.sin(t * 3.2) * 5, 10, '#ffd166');
  ctx.beginPath();
  ctx.moveTo(rx + 42, ry + 24);
  ctx.quadraticCurveTo(rx + 68, ry + 38, rx + 76, ry + 56);
  ctx.stroke();
  circle(ctx, rx + 78, ry + 58, 10, '#ffd166');
  line(ctx, rx + 78, ry + 58, rx + 94, ry + 42, '#adb5bd', 5);
  fillRounded(ctx, rx + 88, ry + 30, 11, 18, 4, '#e63946');
  // Head with a big eye (difference: eye colour) and antenna (star/ball).
  fillRounded(ctx, rx - 40, ry - 62, 80, 64, 22, '#a8d8f0');
  fillRounded(ctx, rx - 40, ry - 62, 80, 18, 9, '#cdeffb');
  ellipse(ctx, rx - 52, ry - 30, 9, 15, '#5b8db8');
  ellipse(ctx, rx + 52, ry - 30, 9, 15, '#5b8db8');
  circle(ctx, rx - 52, ry - 30, 4.4, '#ffd166');
  circle(ctx, rx + 52, ry - 30, 4.4, '#ffd166');
  circle(ctx, rx, ry - 32, 21, '#ffffff');
  circle(ctx, rx, ry - 32, 13.5, alt('robot-eye') ? '#e63946' : '#2a9d8f');
  circle(ctx, rx, ry - 32, 6.5, '#10222e');
  circle(ctx, rx - 4, ry - 37, 3.4, '#ffffff');
  ctx.strokeStyle = '#264653';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(rx, ry - 12, 12, 0.3, Math.PI - 0.3);
  ctx.stroke();
  circle(ctx, rx - 27, ry - 14, 6, 'rgba(255,120,160,0.55)');
  circle(ctx, rx + 27, ry - 14, 6, 'rgba(255,120,160,0.55)');
  line(ctx, rx, ry - 62, rx, ry - 84, '#5b8db8', 5);
  if (alt('antenna')) {
    circle(ctx, rx, ry - 92, 10, '#ff8fab');
    circle(ctx, rx - 3, ry - 95, 3.4, '#ffffff');
  } else {
    star(ctx, rx, ry - 92, 13, '#ffd166');
    star(ctx, rx, ry - 92, 8, '#ffb703');
  }
  // Little feet.
  ellipse(ctx, rx - 24, 262, 17, 7, '#5b8db8');
  ellipse(ctx, rx + 24, 262, 17, 7, '#5b8db8');

  // Toolbox and scattered bolts on the bench.
  fillRounded(ctx, 442, 222, 72, 32, 7, '#c0392b');
  fillRounded(ctx, 442, 222, 72, 11, 5, '#e74c3c');
  ctx.strokeStyle = '#7a241c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(478, 222, 17, Math.PI, 0);
  ctx.stroke();
  fillRounded(ctx, 468, 232, 20, 13, 4, '#ffd166');
  for (const [bx, by] of [[262, 244], [282, 248], [420, 246], [128, 244]]) {
    gear(ctx, bx, by, 8, 6, '#adb5bd', '#a9713f', bx);
  }
  // Desk lamp with a warm glow.
  line(ctx, 540, 252, 540, 196, '#3d405b', 8);
  line(ctx, 540, 196, 508, 168, '#3d405b', 8);
  polygon(ctx, [[486, 150], [524, 138], [534, 168], [498, 180]], '#ffb703');
  radialGlow(ctx, 508, 182, 62, 'rgba(255,214,120,0.45)', 'rgba(255,214,120,0)');
  circle(ctx, 508, 172, 8, '#ffe29a');
  ellipse(ctx, 540, 256, 24, 7, '#3d405b');

  // Floor details: rug, cable, a tiny mouse-bot (difference: its tail light).
  ellipse(ctx, 300, 330, 170, 17, '#c96f4a');
  ellipse(ctx, 300, 330, 140, 13, '#e09a6d');
  ctx.strokeStyle = '#3d405b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(96, 330);
  ctx.bezierCurveTo(170, 312, 210, 344, 286, 330);
  ctx.stroke();
  const mx = 150 + Math.sin(t * 0.8) * 10;
  ellipse(ctx, mx, 322, 24, 14, '#ced4da');
  circle(ctx, mx + 20, 316, 10, '#ced4da');
  circle(ctx, mx + 14, 306, 6, '#adb5bd');
  circle(ctx, mx + 23, 315, 2.8, '#10222e');
  ctx.strokeStyle = '#868e96';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx - 23, 324);
  ctx.quadraticCurveTo(mx - 44, 330, mx - 50, 314);
  ctx.stroke();
  circle(ctx, mx - 50, 312, 5, '#e63946');
  circle(ctx, mx - 8, 334, 6, '#495057');
  circle(ctx, mx + 12, 334, 6, '#495057');
}

export const nightMarketScene = {
  id: 'night-market',
  title: 'The Alpine Night Market',
  subtitle: 'Cocoa, gifts and one very patient owl under the string lights.',
  seconds: 165,
  differences: [
    { id: 'moon', x: 522, y: 62, r: 42, label: 'The moon became a crescent' },
    { id: 'owl-eyes', x: 36, y: 96, r: 34, label: 'The owl closed its eyes' },
    { id: 'string-light', x: 361, y: 168, r: 34, label: 'One string-light bulb turned white' },
    { id: 'bunting-flag', x: 403, y: 194, r: 36, label: 'A bunting flag turned white' },
    { id: 'cocoa-price', x: 128, y: 240, r: 48, label: 'The cocoa price went up' },
    { id: 'tree-star', x: 300, y: 196, r: 38, label: 'The star left the pine tree' },
    { id: 'snowman-scarf', x: 240, y: 276, r: 40, label: "The snowman's scarf changed colour" },
    { id: 'crate-fruit', x: 518, y: 278, r: 42, label: 'Apples became oranges in the crate' },
  ],
  draw: drawNightMarket,
};

export const robotShopScene = {
  id: 'robot-shop',
  title: 'The Robot Repair Shop',
  subtitle: 'One cheerful patient, forty-two happy customers before it.',
  seconds: 165,
  differences: [
    { id: 'blueprint-rocket', x: 109, y: 92, r: 52, label: 'The blueprint rocket changed colour' },
    { id: 'fixed-sign', x: 272, y: 128, r: 54, label: 'The repaired count reads differently' },
    { id: 'pegboard-tool', x: 474, y: 88, r: 46, label: 'A hammer hangs where a wrench was' },
    { id: 'spare-gear', x: 534, y: 128, r: 34, label: 'A spare gear is missing' },
    { id: 'mug', x: 204, y: 184, r: 34, label: 'The mug changed colour' },
    { id: 'monitor-graph', x: 175, y: 206, r: 52, label: 'The monitor trace changed shape' },
    { id: 'robot-eye', x: 330, y: 164, r: 40, label: "The robot's eye changed colour" },
    { id: 'antenna', x: 330, y: 104, r: 36, label: 'The antenna star became a ball' },
  ],
  draw: drawRobotShop,
};
