// Game state and rules for Harbor Lights Duo: scoring, penalties,
// hints, scene progress and best-time records.

import { SCENES } from './scenes.js';

export const HINTS_PER_SCENE = 3;
export const MISS_TIME_PENALTY = 5;
export const MISS_SCORE_PENALTY = 40;
export const HINT_SCORE_COST = 60;

const BEST_KEY = 'harbor-lights-duo-best-times';

export function createGameState() {
  return {
    sceneIndex: 0,
    foundByScene: SCENES.map(() => new Set()),
    completedScenes: new Set(),
    score: 0,
    mistakes: 0,
    combo: 0,
    hintsLeft: HINTS_PER_SCENE,
    elapsedSeconds: 0,
    penaltySeconds: 0,
    running: true,
    finishedAll: false,
    lastFindAt: 0,
  };
}

export function currentScene(state) {
  return SCENES[state.sceneIndex];
}

export function foundCount(state) {
  return state.foundByScene[state.sceneIndex].size;
}

export function remainingCount(state) {
  return currentScene(state).differences.length - foundCount(state);
}

export function totalFoundCount(state) {
  return state.foundByScene.reduce((sum, set) => sum + set.size, 0);
}

export function switchScene(state, index) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.hintsLeft = HINTS_PER_SCENE;
  state.elapsedSeconds = 0;
  state.penaltySeconds = 0;
  state.combo = 0;
  state.running = !state.completedScenes.has(state.sceneIndex);
  state.finishedAll = false;
}

export function restartScene(state) {
  state.foundByScene[state.sceneIndex] = new Set();
  state.completedScenes.delete(state.sceneIndex);
  state.hintsLeft = HINTS_PER_SCENE;
  state.elapsedSeconds = 0;
  state.penaltySeconds = 0;
  state.combo = 0;
  state.running = true;
  state.finishedAll = false;
}

// Resolve a guess at panel coordinates. Returns a small verdict object
// the view layer turns into rings, shakes and sounds.
export function guessAt(state, x, y) {
  const scene = currentScene(state);
  const found = state.foundByScene[state.sceneIndex];
  for (const diff of scene.differences) {
    if (found.has(diff.id)) continue;
    const dx = x - diff.x;
    const dy = y - diff.y;
    if (dx * dx + dy * dy <= diff.r * diff.r) {
      found.add(diff.id);
      state.combo += 1;
      const points = 100 + Math.min(state.combo - 1, 6) * 25;
      state.score += points;
      const sceneDone = found.size === scene.differences.length;
      if (sceneDone) {
        state.completedScenes.add(state.sceneIndex);
        state.running = false;
        state.score += Math.max(0, 300 - Math.floor(state.elapsedSeconds + state.penaltySeconds));
        state.finishedAll = state.completedScenes.size === SCENES.length;
        recordBestTime(scene.id, state.elapsedSeconds + state.penaltySeconds);
      }
      return { kind: 'found', diff, points, sceneDone, finishedAll: state.finishedAll };
    }
  }
  // Clicking an already-found difference is a gentle no-op.
  for (const diff of scene.differences) {
    if (!found.has(diff.id)) continue;
    const dx = x - diff.x;
    const dy = y - diff.y;
    if (dx * dx + dy * dy <= diff.r * diff.r) return { kind: 'already', diff };
  }
  state.mistakes += 1;
  state.combo = 0;
  state.penaltySeconds += MISS_TIME_PENALTY;
  state.score = Math.max(0, state.score - MISS_SCORE_PENALTY);
  return { kind: 'miss' };
}

export function useHint(state) {
  if (state.hintsLeft <= 0 || !state.running) return null;
  const scene = currentScene(state);
  const found = state.foundByScene[state.sceneIndex];
  const open = scene.differences.filter((diff) => !found.has(diff.id));
  if (open.length === 0) return null;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_SCORE_COST);
  return open[Math.floor(Math.random() * open.length)];
}

export function displaySeconds(state) {
  return Math.floor(state.elapsedSeconds + state.penaltySeconds);
}

export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function loadBestTimes() {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY) || '{}');
  } catch {
    return {};
  }
}

function recordBestTime(sceneId, seconds) {
  try {
    const best = loadBestTimes();
    const rounded = Math.floor(seconds);
    if (!best[sceneId] || rounded < best[sceneId]) {
      best[sceneId] = rounded;
      window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
    }
  } catch {
    // Private browsing may refuse storage; the game plays on regardless.
  }
}
