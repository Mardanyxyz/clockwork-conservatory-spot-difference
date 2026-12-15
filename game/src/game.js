// The Clockwork Conservatory — game state, input, HUD and render loop.
// Scenes paint themselves (scenes-a.js / scenes-b.js); this module owns
// everything that changes while you play.

import { glasshouseScene, observatoryScene } from './scenes-a.js';
import { nightMarketScene, robotShopScene } from './scenes-b.js';
import { PANEL_WIDTH, PANEL_HEIGHT } from './draw-helpers.js';
import {
  isMuted, playClick, playFound, playHint, playLevelComplete,
  playTimeWarning, playWinFanfare, playWrong, setMuted,
} from './audio.js';

export const LEVELS = [glasshouseScene, observatoryScene, nightMarketScene, robotShopScene];

const HINTS_PER_LEVEL = 3;
const WRONG_CLICK_SECONDS = 5;
const WRONG_CLICK_POINTS = 50;
const HINT_POINTS = 75;
const FOUND_POINTS = 100;

const $ = (id) => document.getElementById(id);

const state = {
  mode: 'menu', // menu | playing | paused | complete | won | timeup
  levelIndex: 0,
  campaign: true,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  levelStartScore: 0,
  combo: 0,
  wrongClicks: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  timeLeft: 0,
  sceneTime: 0,
  hintPulse: null, // { id, until }
  wrongMarks: [], // { panel, x, y, until }
  cursor: { panel: 0, x: 300, y: 176, visible: false },
  warnedAtTenSeconds: false,
  bestScore: loadBestScore(),
  confetti: [],
  shotMode: false,
};

function loadBestScore() {
  try {
    return Number(localStorage.getItem('clockwork-conservatory-best') || 0);
  } catch {
    return 0;
  }
}

function saveBestScore() {
  if (state.score <= state.bestScore) return;
  state.bestScore = state.score;
  try {
    localStorage.setItem('clockwork-conservatory-best', String(state.bestScore));
  } catch {
    // Private browsing: the score simply is not kept.
  }
}

function currentLevel() {
  return LEVELS[state.levelIndex];
}

function remainingCount() {
  return currentLevel().differences.length - state.found.size;
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function setMessage(text) {
  $('message').textContent = text;
  $('status').textContent = text;
}

function refreshHud() {
  const level = currentLevel();
  $('scene-line').textContent =
    `Scene ${state.levelIndex + 1} of ${LEVELS.length} · ${level.title} — ${level.subtitle}`;
  $('remaining-value').textContent = String(remainingCount());
  $('time-value').textContent = formatTime(state.timeLeft);
  $('stat-time').classList.toggle('low', state.mode === 'playing' && state.timeLeft <= 15);
  $('score-value').textContent = String(state.score);
  $('hints-value').textContent = String(state.hintsLeft);
  $('combo').textContent = state.combo >= 2 ? `Combo ×${state.combo} 🔥` : '';
  $('btn-hint').disabled = state.mode !== 'playing' || state.hintsLeft <= 0;
  const pips = $('pips');
  if (pips.childElementCount !== level.differences.length) {
    pips.replaceChildren(...level.differences.map(() => {
      const pip = document.createElement('span');
      pip.className = 'pip';
      return pip;
    }));
  }
  [...pips.children].forEach((pip, i) => {
    pip.classList.toggle('found', state.found.has(level.differences[i].id));
  });
}

function showOverlay(id) {
  for (const overlay of ['overlay-menu', 'overlay-pause', 'overlay-complete']) {
    $(overlay).hidden = overlay !== id;
  }
}

function startLevel(index, { keepScore = false, campaign = true } = {}) {
  state.levelIndex = index;
  state.campaign = campaign;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 0;
  state.wrongClicks = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.timeLeft = currentLevel().seconds;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.confetti = [];
  state.warnedAtTenSeconds = false;
  state.mode = 'playing';
  state.cursor = { panel: 0, x: 300, y: 176, visible: false };
  showOverlay(null);
  setMessage(
    `${currentLevel().title}: find ${currentLevel().differences.length} differences. ` +
    'Click either panel!',
  );
  refreshHud();
}

function starsForLevel() {
  let stars = 3;
  if (state.hintsUsed > 0 || state.wrongClicks >= 3) stars -= 1;
  if (state.timeLeft < currentLevel().seconds * 0.18 || state.wrongClicks >= 6) stars -= 1;
  return Math.max(1, stars);
}

function launchConfetti(count = 130) {
  const colours = ['#ffb703', '#e4572e', '#2a9d8f', '#4361ee', '#ff8fab', '#7bf1a8'];
  state.confetti = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 1280,
    y: -30 - Math.random() * 260,
    vx: (Math.random() - 0.5) * 90,
    vy: 130 + Math.random() * 170,
    size: 6 + Math.random() * 8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 9,
    colour: colours[i % colours.length],
  }));
}

function completeLevel() {
  const timeBonus = Math.round(state.timeLeft) * 4;
  state.score += timeBonus;
  const isLast = state.levelIndex === LEVELS.length - 1;
  const stars = starsForLevel();
  $('complete-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  if (isLast && state.campaign) {
    state.mode = 'won';
    saveBestScore();
    $('complete-title').textContent = '🏆 Tour complete!';
    $('complete-text').innerHTML =
      `All ${LEVELS.length} scenes solved — every last difference found.<br>` +
      `Final score <strong>${state.score}</strong> · best <strong>${state.bestScore}</strong>` +
      `<br>Time bonus +${timeBonus} · wrong clicks ${state.wrongClicks} · hints used ${state.hintsUsed}`;
    $('btn-next').textContent = '▶ Play again';
    playWinFanfare();
    launchConfetti(190);
  } else {
    state.mode = 'complete';
    $('complete-title').textContent = `${currentLevel().title} — solved!`;
    $('complete-text').innerHTML =
      `Every difference found with ${formatTime(state.timeLeft)} to spare ` +
      `(time bonus +${timeBonus}).<br>Score <strong>${state.score}</strong> · ` +
      `wrong clicks ${state.wrongClicks} · hints used ${state.hintsUsed}`;
    $('btn-next').textContent = isLast ? '▶ Play again' : 'Next scene →';
    playLevelComplete();
    launchConfetti(110);
  }
  showOverlay('overlay-complete');
  setMessage(`Scene complete! ${remainingCount()} differences remain.`);
  refreshHud();
}

function timeUp() {
  state.mode = 'timeup';
  const left = remainingCount();
  $('complete-title').textContent = '⏰ Time up!';
  $('complete-stars').textContent = '☆☆☆';
  $('complete-text').innerHTML =
    `So close — <strong>${left}</strong> difference${left === 1 ? '' : 's'} ` +
    `still hiding in ${currentLevel().title}.<br>Score <strong>${state.score}</strong>. ` +
    'The butterfly remains smug.';
  $('btn-next').textContent = '↻ Try this scene again';
  playWrong();
  showOverlay('overlay-complete');
  setMessage(`Time up — ${left} still to find.`);
  refreshHud();
}

function guess(panel, x, y) {
  if (state.mode !== 'playing') return;
  const level = currentLevel();
  let best = null;
  let bestDistance = Infinity;
  for (const difference of level.differences) {
    if (state.found.has(difference.id)) continue;
    const distance = Math.hypot(x - difference.x, y - difference.y);
    if (distance <= difference.r + 8 && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  if (best) {
    state.found.add(best.id);
    state.foundAt.set(best.id, performance.now());
    state.combo += 1;
    const points = FOUND_POINTS + (state.combo - 1) * 25;
    state.score += points;
    if (state.hintPulse && state.hintPulse.id === best.id) state.hintPulse = null;
    playFound(state.combo);
    const left = remainingCount();
    setMessage(
      `✔ Found: ${best.label} (+${points}). ` +
      (left === 0 ? 'That was the last one!' : `${left} still to find.`),
    );
    refreshHud();
    if (left === 0) completeLevel();
    return;
  }
  // A click on an already-found difference is a gentle no-op.
  const already = level.differences.some(
    (d) => state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r + 8,
  );
  if (already) {
    setMessage('That one is already circled — keep hunting!');
    return;
  }
  state.combo = 0;
  state.wrongClicks += 1;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_SECONDS);
  state.score = Math.max(0, state.score - WRONG_CLICK_POINTS);
  state.wrongMarks.push({ panel, x, y, until: performance.now() + 650 });
  const wrap = panel === 0 ? $('wrap-left') : $('wrap-right');
  wrap.classList.remove('shake');
  void wrap.offsetWidth; // restart the shake animation
  wrap.classList.add('shake');
  playWrong();
  setMessage(`✘ Not there — minus ${WRONG_CLICK_SECONDS} seconds. ${remainingCount()} still to find.`);
  refreshHud();
  if (state.timeLeft <= 0) timeUp();
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = currentLevel().differences.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_POINTS);
  state.hintPulse = { id: pick.id, until: performance.now() + 1900 };
  playHint();
  setMessage(`💡 Hint: watch the pulsing ring… (${remainingCount()} still to find)`);
  refreshHud();
}

function togglePause(force) {
  if (state.mode === 'playing' && force !== false) {
    state.mode = 'paused';
    showOverlay('overlay-pause');
    setMessage('Paused.');
  } else if (state.mode === 'paused' && force !== true) {
    state.mode = 'playing';
    showOverlay(null);
    setMessage(`${remainingCount()} still to find — keep hunting!`);
  }
  refreshHud();
}

function goToMenu() {
  state.mode = 'menu';
  state.confetti = [];
  showOverlay('overlay-menu');
  setMessage('Pick a scene, or start the full tour.');
  refreshHud();
}

// ---------- rendering ----------

function drawMarkers(ctx, now) {
  const level = currentLevel();
  level.differences.forEach((difference, index) => {
    if (!state.found.has(difference.id)) return;
    const age = state.shotMode ? 1000 : now - (state.foundAt.get(difference.id) || now);
    const pop = age < 320 ? 0.55 + 0.45 * (age / 320) + Math.sin((age / 320) * Math.PI) * 0.16 : 1;
    const r = Math.max(23, difference.r * 0.66) * pop;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Number badge so the two panels' rings are easy to pair up.
    const badgeX = difference.x + r * 0.72;
    const badgeY = difference.y - r * 0.72;
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), badgeX, badgeY + 0.5);
    ctx.restore();
  });

  if (state.hintPulse && now < state.hintPulse.until) {
    const target = level.differences.find((d) => d.id === state.hintPulse.id);
    if (target) {
      const phase = ((now % 620) / 620);
      ctx.save();
      ctx.strokeStyle = `rgba(255,183,3,${1 - phase})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 14 + phase * (target.r + 16), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawWrongMarks(ctx, panel, now) {
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel || now > mark.until) continue;
    const fade = Math.min(1, (mark.until - now) / 300);
    ctx.save();
    ctx.strokeStyle = `rgba(230,57,70,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13);
    ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13);
    ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCursor(ctx, panel) {
  if (!state.cursor.visible || state.cursor.panel !== panel || state.mode !== 'playing') return;
  const { x, y } = state.cursor;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#14665a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 9, y);
  ctx.moveTo(x + 9, y); ctx.lineTo(x + 24, y);
  ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 9);
  ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 24);
  ctx.stroke();
  ctx.restore();
}

function renderPanel(canvas, panel, now) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / PANEL_WIDTH, 0, 0, canvas.height / PANEL_HEIGHT, 0, 0);
  const level = currentLevel();
  level.draw(ctx, (id) => panel === 1 && level.differences.some((d) => d.id === id), state.sceneTime);
  drawMarkers(ctx, now);
  drawWrongMarks(ctx, panel, now);
  drawCursor(ctx, panel);
}

function renderConfetti(dt) {
  const canvas = $('confetti');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.confetti.length === 0) return;
  state.confetti = state.confetti.filter((piece) => piece.y < canvas.height + 30);
  for (const piece of state.confetti) {
    if (!state.shotMode) {
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.angle += piece.spin * dt;
      piece.vy = Math.min(piece.vy + 60 * dt, 240);
    }
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.angle);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.shotMode) {
    if (state.mode !== 'paused') state.sceneTime += dt;
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 10.5 && !state.warnedAtTenSeconds) {
        state.warnedAtTenSeconds = true;
        playTimeWarning();
        setMessage('⏰ Ten seconds left!');
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
      refreshHud();
    }
    state.wrongMarks = state.wrongMarks.filter((mark) => now < mark.until);
    if (state.hintPulse && now > state.hintPulse.until) state.hintPulse = null;
  }
  renderPanel($('canvas-left'), 0, now);
  renderPanel($('canvas-right'), 1, now);
  renderConfetti(dt);
  requestAnimationFrame(frame);
}

// ---------- input ----------

function panelCoordinates(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT,
  };
}

function bindInput() {
  [['canvas-left', 0], ['canvas-right', 1]].forEach(([id, panel]) => {
    const canvas = $(id);
    canvas.addEventListener('pointerdown', (event) => {
      const { x, y } = panelCoordinates(canvas, event);
      state.cursor = { panel, x, y, visible: false };
      guess(panel, x, y);
    });
    canvas.addEventListener('pointermove', (event) => {
      const { x, y } = panelCoordinates(canvas, event);
      state.cursor.panel = panel;
      state.cursor.x = x;
      state.cursor.y = y;
    });
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
      state.cursor.visible = true;
      setMessage(`Aiming on Panel ${state.cursor.panel === 0 ? 'A' : 'B'} — arrows move, Enter marks.`);
      return;
    }
    const step = event.shiftKey ? 4 : 15;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step], ArrowDown: [0, step],
      a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
    };
    if (moves[key]) {
      event.preventDefault();
      state.cursor.visible = true;
      state.cursor.x = Math.min(PANEL_WIDTH - 8, Math.max(8, state.cursor.x + moves[key][0]));
      state.cursor.y = Math.min(PANEL_HEIGHT - 8, Math.max(8, state.cursor.y + moves[key][1]));
      return;
    }
    if (key === 'Enter' || key === ' ') {
      if (state.mode === 'playing' && state.cursor.visible) {
        event.preventDefault();
        guess(state.cursor.panel, state.cursor.x, state.cursor.y);
      } else if (state.mode === 'menu') {
        startLevel(0);
      } else if (state.mode === 'complete' || state.mode === 'won' || state.mode === 'timeup') {
        nextFromComplete();
      }
      return;
    }
    if (key === 'h' || key === 'H') useHint();
    else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
    else if (key === 'm' || key === 'M') toggleSound();
    else if (key === 'r' || key === 'R') {
      if (state.mode !== 'menu') startLevel(state.levelIndex, { keepScore: false, campaign: state.campaign });
    }
  });

  $('btn-hint').addEventListener('click', useHint);
  $('btn-pause').addEventListener('click', () => togglePause());
  $('btn-resume').addEventListener('click', () => togglePause(false));
  $('btn-restart').addEventListener('click', () => {
    playClick();
    startLevel(state.levelIndex, { campaign: state.campaign });
  });
  $('btn-restart-pause').addEventListener('click', () => startLevel(state.levelIndex, { campaign: state.campaign }));
  $('btn-menu').addEventListener('click', goToMenu);
  $('btn-menu-pause').addEventListener('click', goToMenu);
  $('btn-menu-complete').addEventListener('click', goToMenu);
  $('btn-sound').addEventListener('click', toggleSound);
  $('btn-start').addEventListener('click', () => { playClick(); startLevel(0); });
  $('btn-next').addEventListener('click', nextFromComplete);
  $('btn-replay').addEventListener('click', () => {
    startLevel(state.levelIndex, { keepScore: true, campaign: state.campaign });
    state.score = state.levelStartScore;
    refreshHud();
  });
}

function nextFromComplete() {
  playClick();
  if (state.mode === 'timeup') {
    startLevel(state.levelIndex, { keepScore: true, campaign: state.campaign });
    state.score = state.levelStartScore;
    refreshHud();
  } else if (state.mode === 'won' || state.levelIndex === LEVELS.length - 1) {
    startLevel(0);
  } else {
    startLevel(state.levelIndex + 1, { keepScore: true, campaign: state.campaign });
  }
}

function toggleSound() {
  const nowMuted = setMuted(!isMuted());
  $('btn-sound').textContent = nowMuted ? '🔇 Sound off' : '🔊 Sound on';
  if (!nowMuted) playClick();
}

function buildLevelGrid() {
  const grid = $('level-grid');
  LEVELS.forEach((level, index) => {
    const button = document.createElement('button');
    button.innerHTML =
      `<span class="lvl-name">${index + 1}. ${level.title}</span>` +
      `<span class="lvl-meta">${level.differences.length} differences · ${formatTime(level.seconds)} · ${level.subtitle}</span>`;
    button.addEventListener('click', () => {
      playClick();
      startLevel(index, { campaign: index === 0 });
    });
    grid.appendChild(button);
  });
}

// Screenshot presets (?shot=cover|observatory|market|win): the real game,
// posed mid-play so the cover shows markers, unfound differences and the
// counter. Scene time is frozen so the render is reproducible.
function applyShotPreset(name) {
  const presets = {
    cover: { level: 0, found: ['clock', 'butterfly', 'fern-sign'], score: 425, timeLeft: 104, hints: 3 },
    observatory: { level: 1, found: ['hero-fish', 'octopus-hat', 'pearl', 'starfish'], score: 1180, timeLeft: 87, hints: 2 },
    market: { level: 2, found: ['moon', 'cocoa-price', 'tree-star', 'snowman-scarf', 'owl-eyes'], score: 1960, timeLeft: 96, hints: 2 },
    win: { level: 3, found: 'all', score: 3120, timeLeft: 58, hints: 1 },
  };
  const preset = presets[name];
  if (!preset) return false;
  state.shotMode = true;
  state.sceneTime = 2.4;
  startLevel(preset.level, { campaign: true });
  const ids = preset.found === 'all'
    ? currentLevel().differences.map((d) => d.id)
    : preset.found;
  for (const id of ids) {
    state.found.add(id);
    state.foundAt.set(id, performance.now() - 1000);
  }
  state.score = preset.score;
  state.timeLeft = preset.timeLeft;
  state.hintsLeft = preset.hints;
  state.combo = ids.length >= 3 ? 3 : 0;
  if (name === 'win') {
    state.mode = 'won';
    $('complete-title').textContent = '🏆 Tour complete!';
    $('complete-stars').textContent = '★★★';
    $('complete-text').innerHTML =
      `All ${LEVELS.length} scenes solved — every last difference found.<br>` +
      `Final score <strong>${state.score}</strong> · best <strong>${Math.max(state.bestScore, state.score)}</strong>`;
    $('btn-next').textContent = '▶ Play again';
    showOverlay('overlay-complete');
    setMessage('Scene complete! 0 differences remain.');
    // Deterministic confetti for the posed screenshot.
    let seed = 4242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const colours = ['#ffb703', '#e4572e', '#2a9d8f', '#4361ee', '#ff8fab', '#7bf1a8'];
    state.confetti = Array.from({ length: 150 }, (_, i) => ({
      x: rand() * 1280,
      y: rand() * 400,
      vx: 0, vy: 0,
      size: 6 + rand() * 8,
      angle: rand() * Math.PI * 2,
      spin: 0,
      colour: colours[i % colours.length],
    }));
  } else {
    setMessage(
      `✔ ${ids.length} found — ${remainingCount()} still to find. ` +
      'Click either panel!',
    );
  }
  refreshHud();
  return true;
}

export function bootGame() {
  buildLevelGrid();
  bindInput();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  state.timeLeft = currentLevel().seconds;
  if (!shot || !applyShotPreset(shot)) {
    goToMenu();
    setMessage('Find every difference between Panel A and Panel B.');
  }
  refreshHud();
  requestAnimationFrame(frame);
  // A tiny handle for automated checks and curious players.
  window.clockworkConservatory = { state, LEVELS, startLevel, guess, useHint };
}
