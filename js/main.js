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
const soundBtn = document.getElementById('sound-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const tutorialBanner = document.getElementById('tutorial-banner');
const tutTagEl = document.getElementById('tut-tag');
const tutTextEl = document.getElementById('tut-text');
const raceModal = document.getElementById('race-modal');
const modalKickerEl = document.getElementById('modal-kicker');
const modalTitleEl = document.getElementById('modal-title');
const modalAchievementEl = document.getElementById('modal-achievement');
const modalTimeEl = document.getElementById('modal-time');
const modalBonusEl = document.getElementById('modal-bonus');
const modalScoreEl = document.getElementById('modal-score');
const modalNextBtn = document.getElementById('modal-next-btn');
const modalReplayBtn = document.getElementById('modal-replay-btn');
const modalMenuBtn = document.getElementById('modal-menu-btn');
const pauseModal = document.getElementById('pause-modal');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const pauseMenuBtn = document.getElementById('pause-menu-btn');
const mainMenu = document.getElementById('main-menu');
const menuPlayBtn = document.getElementById('menu-play-btn');
const menuLevelButtons = Array.from(document.querySelectorAll('[data-menu-level]'));
const levelButtons = Array.from(document.querySelectorAll('[data-level]'));
const controlButtons = Array.from(document.querySelectorAll('[data-action]'));

const TUTORIAL_MESSAGES = [
  { tag: 'TUTORIAL 1/4', text: 'Hold W or ↑ to accelerate around the circular orbit.' },
  { tag: 'TUTORIAL 2/4', text: 'Use A/D or ←/→ to steer smoothly between inner and outer lanes.' },
  { tag: 'TUTORIAL 3/4', text: 'Release W/↑ to feel momentum carry your ship forward.' },
  { tag: 'TUTORIAL 4/4', text: 'Hold S or ↓ for controlled braking before completing your laps.' },
  { tag: 'OBJECTIVE', text: 'Great flying! Complete 2 clean laps to finish First Orbit.' },
];

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Orbital Racer: Could not find #game-canvas element.');
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function syncLevelButtons(activeLevelId, unlockedLevel) {
  for (const btn of [...levelButtons, ...menuLevelButtons]) {
    const lvl = Number(btn.dataset.level || btn.dataset.menuLevel);
    const isActive = lvl === activeLevelId;
    const isLocked = lvl > unlockedLevel;
    btn.classList.toggle('is-active', isActive);
    btn.classList.toggle('is-locked', isLocked);
    btn.disabled = isLocked;
    btn.setAttribute('aria-pressed', String(isActive));
    btn.title = isLocked ? `Complete Level ${lvl - 1} to unlock` : `Level ${lvl}`;
  }
}

function showMainMenu() {
  game.stop();
  game.renderer.render(game.state);
  syncPauseButton();
  if (pauseModal) pauseModal.hidden = true;
  if (raceModal) raceModal.hidden = true;
  if (mainMenu) mainMenu.hidden = false;
  syncLevelButtons(game.state.track.id, game.progression.unlockedLevel);
}

function startGameFromMenu(levelId = game.state.track.id) {
  if (!game.setLevel(levelId)) return;
  if (mainMenu) mainMenu.hidden = true;
  if (pauseModal) pauseModal.hidden = true;
  game.audio.unlock();
  game.start();
  syncPauseButton();
}

function syncRaceOverlays(state, progression = game?.progression) {
  const { track, race } = state;

  if (progression) {
    syncLevelButtons(track.id, progression.unlockedLevel);
  }

  if (tutorialBanner && tutTagEl && tutTextEl) {
    const showTutorial = track.id === 1 && !race.complete && !race.failed && (mainMenu ? mainMenu.hidden : true);
    tutorialBanner.hidden = !showTutorial;
    if (showTutorial) {
      const msg = TUTORIAL_MESSAGES[Math.min(race.tutorialStep, TUTORIAL_MESSAGES.length - 1)];
      tutTagEl.textContent = msg.tag;
      tutTextEl.textContent = msg.text;
    }
  }

  if (raceModal) {
    const showModal = race.complete || race.failed;
    raceModal.hidden = !showModal;
    if (race.complete) {
      if (modalKickerEl) modalKickerEl.textContent = `${track.name.toUpperCase()} COMPLETE`;
      if (modalTitleEl) {
        modalTitleEl.textContent =
          track.id === 5
            ? 'CHAMPIONSHIP WON!'
            : track.id === 1
              ? 'TUTORIAL CLEARED!'
              : 'TRACK CLEARED!';
      }
      if (modalAchievementEl) modalAchievementEl.hidden = track.id !== 5;
      if (modalTimeEl) modalTimeEl.textContent = formatTime(race.timer);
      if (modalBonusEl) modalBonusEl.textContent = `+${race.rewardBonus}`;
      if (modalScoreEl) modalScoreEl.textContent = Math.floor(race.score).toLocaleString();
      if (modalNextBtn) modalNextBtn.hidden = track.id >= 5;
    } else if (race.failed) {
      if (modalKickerEl) modalKickerEl.textContent = 'TIME EXPIRED';
      if (modalTitleEl) modalTitleEl.textContent = 'GAME OVER';
      if (modalAchievementEl) modalAchievementEl.hidden = true;
      if (modalTimeEl) modalTimeEl.textContent = '00:00.0';
      if (modalBonusEl) modalBonusEl.textContent = '+0';
      if (modalScoreEl) modalScoreEl.textContent = Math.floor(race.score).toLocaleString();
      if (modalNextBtn) modalNextBtn.hidden = true;
    }
  }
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
  onRaceStateChange: syncRaceOverlays,
});

if (modalNextBtn) {
  modalNextBtn.addEventListener('click', () => {
    const next = Math.min(5, game.state.track.id + 1);
    selectLevel(next);
  });
}

if (modalReplayBtn) {
  modalReplayBtn.addEventListener('click', () => {
    game.resetShip();
    game.start();
    syncPauseButton();
  });
}

if (modalMenuBtn) {
  modalMenuBtn.addEventListener('click', showMainMenu);
}

if (resumeBtn) {
  resumeBtn.addEventListener('click', () => {
    if (pauseModal) pauseModal.hidden = true;
    game.start();
    syncPauseButton();
  });
}

if (pauseRestartBtn) {
  pauseRestartBtn.addEventListener('click', () => {
    if (pauseModal) pauseModal.hidden = true;
    game.resetShip();
    game.start();
    syncPauseButton();
  });
}

if (pauseMenuBtn) {
  pauseMenuBtn.addEventListener('click', showMainMenu);
}

if (menuPlayBtn) {
  menuPlayBtn.addEventListener('click', () => startGameFromMenu());
}

for (const btn of menuLevelButtons) {
  btn.addEventListener('click', () => {
    const lvl = Number(btn.dataset.menuLevel);
    startGameFromMenu(lvl);
  });
}

syncRaceOverlays(game.state);

function syncPauseButton() {
  if (!pauseBtn) return;
  const paused = !game.isRunning;
  pauseBtn.textContent = paused ? 'RESUME' : 'PAUSE';
  pauseBtn.classList.toggle('is-active', paused);
  pauseBtn.setAttribute('aria-pressed', String(paused));
}

function selectLevel(levelId) {
  if (!game.setLevel(levelId)) return;
  syncLevelButtons(levelId, game.progression.unlockedLevel);
}

for (const btn of levelButtons) {
  btn.addEventListener('click', () => {
    selectLevel(Number(btn.dataset.level));
  });
}

function syncSoundButton() {
  if (!soundBtn) return;
  const on = game.audio.enabled;
  soundBtn.textContent = on ? 'SFX ON' : 'SFX OFF';
  soundBtn.classList.toggle('is-active', !on);
  soundBtn.setAttribute('aria-pressed', String(on));
}

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    game.audio.toggle();
    syncSoundButton();
  });
}

// Unlock Web Audio on first user interaction
window.addEventListener('pointerdown', () => game.audio.unlock(), { once: true });
window.addEventListener('keydown', () => game.audio.unlock(), { once: true });

if (pauseBtn) {
  pauseBtn.addEventListener('click', () => {
    if (mainMenu && !mainMenu.hidden) return;
    game.togglePause();
    if (pauseModal) pauseModal.hidden = game.isRunning;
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
    if (mainMenu && !mainMenu.hidden) return;
    game.togglePause();
    if (pauseModal) pauseModal.hidden = game.isRunning;
    syncPauseButton();
  } else if (event.code === 'KeyR') {
    if (mainMenu && !mainMenu.hidden) return;
    if (pauseModal) pauseModal.hidden = true;
    game.resetShip();
    if (!game.isRunning) {
      game.start();
      syncPauseButton();
    }
  } else if (event.code === 'KeyM') {
    game.audio.toggle();
    syncSoundButton();
  }
});

window.addEventListener('resize', () => {
  game.resize();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.stop();
  } else if (
    (!mainMenu || mainMenu.hidden) &&
    (!pauseModal || pauseModal.hidden) &&
    (!raceModal || raceModal.hidden)
  ) {
    game.start();
  }
  syncPauseButton();
});

showMainMenu();
