import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const fpsEl = document.getElementById('fps-readout');
const stateEl = document.getElementById('state-readout');
const trackEl = document.getElementById('track-readout');
const levelEl = document.getElementById('level-readout');
const lapEl = document.getElementById('lap-readout');
const timerEl = document.getElementById('timer-readout');
const scoreEl = document.getElementById('score-readout');
const speedEl = document.getElementById('speed-readout');
const speedModeEl = document.getElementById('speed-mode');
const speedFillEl = document.getElementById('speed-fill');
const progressEl = document.getElementById('progress-readout');
const progressFillEl = document.getElementById('progress-fill');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const levelButtons = Array.from(document.querySelectorAll('[data-level]'));
const controlButtons = Array.from(document.querySelectorAll('[data-action]'));

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Orbital Racer: Could not find #game-canvas element.');
}

const game = new Game(canvas, {
  fpsEl,
  stateEl,
  trackEl,
  levelEl,
  lapEl,
  timerEl,
  scoreEl,
  speedEl,
  speedModeEl,
  speedFillEl,
  progressEl,
  progressFillEl,
});

function syncPauseButton() {
  if (!pauseBtn) return;
  const paused = !game.isRunning;
  pauseBtn.textContent = paused ? 'RESUME' : 'PAUSE';
  pauseBtn.classList.toggle('is-active', paused);
  pauseBtn.setAttribute('aria-pressed', String(paused));
}

function selectLevel(levelId) {
  game.setLevel(levelId);
  for (const btn of levelButtons) {
    const isActive = Number(btn.dataset.level) === levelId;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  }
}

for (const btn of levelButtons) {
  btn.addEventListener('click', () => {
    selectLevel(Number(btn.dataset.level));
  });
}

if (pauseBtn) {
  pauseBtn.addEventListener('click', () => {
    game.togglePause();
    syncPauseButton();
  });
}

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    game.resetShip();
  });
}

for (const btn of controlButtons) {
  const action = btn.dataset.action;
  const press = (event) => {
    event.preventDefault();
    game.input.setVirtual(action, true);
    btn.classList.add('is-pressed');
  };
  const release = () => {
    game.input.setVirtual(action, false);
    btn.classList.remove('is-pressed');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
}

window.addEventListener('keydown', (event) => {
  const level = Number(event.key);
  if (level >= 1 && level <= 5) {
    selectLevel(level);
    return;
  }
  if (event.code === 'KeyP' || event.code === 'Escape') {
    game.togglePause();
    syncPauseButton();
  } else if (event.code === 'KeyR') {
    game.resetShip();
  }
});

window.addEventListener('resize', () => {
  game.resize();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.stop();
  } else {
    game.start();
  }
  syncPauseButton();
});

game.start();
