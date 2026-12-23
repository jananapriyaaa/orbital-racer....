import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const fpsEl = document.getElementById('fps-readout');
const stateEl = document.getElementById('state-readout');
const trackEl = document.getElementById('track-readout');
const speedEl = document.getElementById('speed-readout');
const levelButtons = Array.from(document.querySelectorAll('[data-level]'));

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Orbital Racer: Could not find #game-canvas element.');
}

const game = new Game(canvas, { fpsEl, stateEl, trackEl, speedEl });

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

window.addEventListener('keydown', (event) => {
  const level = Number(event.key);
  if (level >= 1 && level <= 5) {
    selectLevel(level);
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
});

game.start();
