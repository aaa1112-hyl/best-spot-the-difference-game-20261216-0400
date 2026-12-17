// Harbor Lights Duo view layer: panel rendering, ring markers, input
// from mouse and keyboard, HUD updates and deterministic shot modes
// used to take the entry screenshots.

import { SCENES, PANEL_WIDTH, PANEL_HEIGHT } from './scenes.js';
import { paintScene } from './paint.js';
import {
  createGameState,
  currentScene,
  foundCount,
  remainingCount,
  totalFoundCount,
  switchScene,
  restartScene,
  guessAt,
  useHint,
  displaySeconds,
  formatClock,
  loadBestTimes,
} from './state.js';
import {
  playFoundChime,
  playMissBuzz,
  playHintPing,
  playSceneFanfare,
  playClick,
} from './audio.js';

const state = createGameState();
const shotMode = new URLSearchParams(window.location.search).get('shot');
const frozenForShot = Boolean(shotMode);

const els = {
  left: document.getElementById('panelLeft'),
  right: document.getElementById('panelRight'),
  sceneName: document.getElementById('sceneName'),
  sceneSub: document.getElementById('sceneSub'),
  remainingNum: document.getElementById('remainingNum'),
  remainingLabel: document.getElementById('remainingLabel'),
  foundPips: document.getElementById('foundPips'),
  progressDots: document.getElementById('progressDots'),
  timerText: document.getElementById('timerText'),
  scoreText: document.getElementById('scoreText'),
  mistakeText: document.getElementById('mistakeText'),
  bestText: document.getElementById('bestText'),
  hintText: document.getElementById('hintText'),
  hintBtn: document.getElementById('hintBtn'),
  restartBtn: document.getElementById('restartBtn'),
  nextBtn: document.getElementById('nextBtn'),
  banner: document.getElementById('banner'),
  bannerTitle: document.getElementById('bannerTitle'),
  bannerText: document.getElementById('bannerText'),
  bannerBtn: document.getElementById('bannerBtn'),
  toast: document.getElementById('toast'),
  tabs: [...document.querySelectorAll('.tab')],
};
const contexts = [els.left.getContext('2d'), els.right.getContext('2d')];
const figures = [els.left.parentElement, els.right.parentElement];

const ringBornAt = new Map(); // diff id -> timestamp, for the pop-in
let missFlash = null; // { x, y, panel, until }
let hintPulse = null; // { diff, until }
let shakeUntil = 0;
let shakePanel = 0;
let toastTimer = 0;
const crosshair = { panel: 1, x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false };

function showToast(message, ms = 2200) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, ms);
}

function refreshHud() {
  const scene = currentScene(state);
  const remaining = remainingCount(state);
  els.sceneName.textContent = scene.name;
  els.sceneSub.textContent = scene.subtitle;
  els.remainingNum.textContent = String(remaining);
  els.remainingLabel.textContent =
    remaining === 1 ? 'difference left' : 'differences left';
  els.foundPips.textContent = scene.differences
    .map((diff) => (state.foundByScene[state.sceneIndex].has(diff.id) ? '●' : '○'))
    .join('');
  els.progressDots.textContent = SCENES.map((entry, i) => {
    if (state.completedScenes.has(i)) return '●';
    return i === state.sceneIndex ? '◐' : '○';
  }).join(' ');
  els.timerText.textContent = formatClock(displaySeconds(state));
  els.scoreText.textContent = String(state.score);
  els.mistakeText.textContent = String(state.mistakes);
  els.hintText.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.running;
  const best = loadBestTimes()[scene.id];
  els.bestText.textContent = best ? formatClock(best) : '—';
  els.tabs.forEach((tab, i) => {
    tab.classList.toggle('active', i === state.sceneIndex);
    tab.classList.toggle('done', state.completedScenes.has(i));
  });
}

function drawFoundRing(ctx, diff, now) {
  const born = ringBornAt.get(diff.id) || 0;
  const age = Math.min(1, (now - born) / 320);
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const radius = Math.max(27, diff.r * 0.84) * pop;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ff4757';
  ctx.stroke();
  // Little tick badge at the ring's shoulder.
  const bx = diff.x + radius * 0.72;
  const by = diff.y - radius * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2ecc71';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawHintPulse(ctx, diff, now) {
  const phase = (now % 900) / 900;
  for (const [offset, alpha] of [[0, 0.95], [0.5, 0.6]]) {
    const p = (phase + offset) % 1;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, 18 + p * 52, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = `rgba(64,224,255,${alpha * (1 - p)})`;
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawMissCross(ctx, flash, now) {
  const left = Math.max(0, flash.until - now);
  const alpha = Math.min(1, left / 260);
  const s = 17;
  ctx.lineCap = 'round';
  for (const [width, colour] of [[11, `rgba(255,255,255,${alpha})`], [6, `rgba(255,45,70,${alpha})`]]) {
    ctx.beginPath();
    ctx.moveTo(flash.x - s, flash.y - s);
    ctx.lineTo(flash.x + s, flash.y + s);
    ctx.moveTo(flash.x + s, flash.y - s);
    ctx.lineTo(flash.x - s, flash.y + s);
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
}

function drawCrosshair(ctx, active) {
  const { x, y } = crosshair;
  ctx.strokeStyle = active ? 'rgba(255,207,63,0.98)' : 'rgba(255,207,63,0.4)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
    ctx.moveTo(x + dx * 0.55, y + dy * 0.55);
    ctx.lineTo(x + dx, y + dy);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,207,63,0.98)';
  ctx.fill();
}

function drawPanel(panelIndex, now) {
  const ctx = contexts[panelIndex];
  const scene = currentScene(state);
  ctx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  paintScene(ctx, scene.id, panelIndex === 1);
  const found = state.foundByScene[state.sceneIndex];
  for (const diff of scene.differences) {
    if (found.has(diff.id)) drawFoundRing(ctx, diff, now);
  }
  if (hintPulse && now < hintPulse.until) drawHintPulse(ctx, hintPulse.diff, now);
  if (missFlash && missFlash.panel === panelIndex && now < missFlash.until) {
    drawMissCross(ctx, missFlash, now);
  }
  if (crosshair.visible) drawCrosshair(ctx, crosshair.panel === panelIndex);
}

let lastFrameAt = performance.now();
let lastShownSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  if (state.running && !frozenForShot) state.elapsedSeconds += dt;
  const second = displaySeconds(state);
  if (second !== lastShownSecond) {
    lastShownSecond = second;
    els.timerText.textContent = formatClock(second);
  }
  for (let panel = 0; panel < 2; panel += 1) {
    drawPanel(panel, now);
    if (now < shakeUntil && shakePanel === panel) {
      const wobble = Math.sin(now / 16) * 7 * ((shakeUntil - now) / 420);
      figures[panel].style.transform = `translateX(${wobble}px)`;
    } else {
      figures[panel].style.transform = '';
    }
  }
  window.requestAnimationFrame(frame);
}

function showBanner() {
  const scene = currentScene(state);
  if (state.finishedAll) {
    els.bannerTitle.textContent = 'All three scenes complete!';
    els.bannerText.textContent =
      `Every one of the ${totalFoundCount(state)} differences found · ` +
      `final score ${state.score} · ${state.mistakes} misses. The harbour lights are yours.`;
    els.bannerBtn.textContent = 'Play again';
  } else {
    els.bannerTitle.textContent = `${scene.name} complete!`;
    els.bannerText.textContent =
      `All ${scene.differences.length} differences in ${formatClock(displaySeconds(state))} · ` +
      `score ${state.score}. Two more scenes wait.`;
    els.bannerBtn.textContent = 'Next scene';
  }
  els.banner.hidden = false;
}

function hideBanner() {
  els.banner.hidden = true;
}

function handleGuess(panelIndex, x, y) {
  if (!state.running || frozenForShot) return;
  const verdict = guessAt(state, x, y);
  const now = performance.now();
  if (verdict.kind === 'found') {
    ringBornAt.set(verdict.diff.id, now);
    hintPulse = null;
    playFoundChime(state.combo);
    showToast(`Found ${verdict.diff.label}! +${verdict.points}`);
    if (verdict.sceneDone) {
      playSceneFanfare();
      window.setTimeout(showBanner, 650);
    }
  } else if (verdict.kind === 'already') {
    showToast(`Already found: ${verdict.diff.label}.`);
  } else {
    missFlash = { x, y, panel: panelIndex, until: now + 750 };
    shakeUntil = now + 420;
    shakePanel = panelIndex;
    playMissBuzz();
    showToast('Not there — +5s, −40 pts.');
  }
  refreshHud();
}

function panelCoordinates(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT,
  };
}

[els.left, els.right].forEach((canvas, panelIndex) => {
  canvas.addEventListener('click', (event) => {
    crosshair.visible = false;
    const point = panelCoordinates(canvas, event);
    handleGuess(panelIndex, point.x, point.y);
  });
});

function goToScene(index) {
  hideBanner();
  hintPulse = null;
  missFlash = null;
  switchScene(state, index);
  playClick();
  refreshHud();
}

function askForHint() {
  const diff = useHint(state);
  if (!diff) {
    showToast(state.hintsLeft <= 0 ? 'No hints left in this scene.' : 'Nothing left to hint at.');
    return;
  }
  hintPulse = { diff, until: performance.now() + 2600 };
  playHintPing();
  showToast(`Hint: look near ${diff.label}… (−60 pts)`);
  refreshHud();
}

els.hintBtn.addEventListener('click', askForHint);
els.restartBtn.addEventListener('click', () => {
  hideBanner();
  restartScene(state);
  playClick();
  showToast('Scene restarted — fresh eyes!');
  refreshHud();
});
els.nextBtn.addEventListener('click', () => goToScene(state.sceneIndex + 1));
els.tabs.forEach((tab) => {
  tab.addEventListener('click', () => goToScene(Number(tab.dataset.scene)));
});
els.bannerBtn.addEventListener('click', () => {
  if (state.finishedAll) {
    const fresh = createGameState();
    Object.assign(state, fresh);
    ringBornAt.clear();
    hideBanner();
    refreshHud();
  } else {
    goToScene(state.sceneIndex + 1);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === '1' || key === '2' || key === '3') goToScene(Number(key) - 1);
  else if (key === 'h') askForHint();
  else if (key === 'r') els.restartBtn.click();
  else if (key === 'n') goToScene(state.sceneIndex + 1);
  else if (key === 'tab') {
    event.preventDefault();
    crosshair.visible = true;
    crosshair.panel = 1 - crosshair.panel;
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    crosshair.visible = true;
    const step = event.shiftKey ? 26 : 9;
    if (key === 'arrowleft') crosshair.x -= step;
    if (key === 'arrowright') crosshair.x += step;
    if (key === 'arrowup') crosshair.y -= step;
    if (key === 'arrowdown') crosshair.y += step;
    crosshair.x = Math.max(0, Math.min(PANEL_WIDTH, crosshair.x));
    crosshair.y = Math.max(0, Math.min(PANEL_HEIGHT, crosshair.y));
  } else if (key === 'enter' || key === ' ') {
    if (crosshair.visible) {
      event.preventDefault();
      handleGuess(crosshair.panel, crosshair.x, crosshair.y);
    }
  }
});

// Deterministic staged states for the entry screenshots: real renders
// of this same code, with the clock held still.
function stageShotMode() {
  const plans = {
    cover: { scene: 0, found: ['sun', 'window', 'flag', 'sail', 'lighthouse'], score: 640, seconds: 47, mistakes: 1, hints: 2 },
    play: { scene: 1, found: ['clock', 'awning', 'umbrella', 'fruit'], score: 1180, seconds: 83, mistakes: 2, hints: 2 },
    night: { scene: 2, found: ['moon', 'comet', 'dome', 'cabin', 'pathlamp'], score: 1715, seconds: 64, mistakes: 1, hints: 3 },
    win: { scene: 2, found: 'all', score: 2480, seconds: 96, mistakes: 3, hints: 1 },
  };
  const plan = plans[shotMode];
  if (!plan) return;
  switchScene(state, plan.scene);
  const scene = currentScene(state);
  const ids = plan.found === 'all' ? scene.differences.map((d) => d.id) : plan.found;
  for (const id of ids) {
    state.foundByScene[plan.scene].add(id);
    ringBornAt.set(id, performance.now() - 5000);
  }
  state.score = plan.score;
  state.elapsedSeconds = plan.seconds;
  state.mistakes = plan.mistakes;
  state.hintsLeft = plan.hints;
  if (shotMode === 'win') {
    SCENES.forEach((entry, i) => {
      state.completedScenes.add(i);
      entry.differences.forEach((d) => state.foundByScene[i].add(d.id));
    });
    state.finishedAll = true;
    state.running = false;
    showBanner();
  } else {
    state.running = true;
  }
  showToast(
    shotMode === 'win'
      ? 'Every difference found!'
      : `Found ${ids.length} of ${scene.differences.length} — keep hunting!`,
    60000,
  );
}

stageShotMode();
refreshHud();
window.requestAnimationFrame(frame);
