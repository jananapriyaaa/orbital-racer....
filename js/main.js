import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const fpsEl = document.getElementById('fps-readout');
const stateEl = document.getElementById('state-readout');

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Orbital Racer: Could not find #game-canvas element.');
}

const game = new Game(canvas, { fpsEl, stateEl });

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
