/**
 * Keyboard input handler for Orbital Racer (Phase 5).
 * Supports both Arrow keys and WASD for responsive racing controls.
 */
export class InputController {
  constructor() {
    this.keys = new Set();
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onBlur = this.onBlur.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  onKeyDown(event) {
    const code = event.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      event.preventDefault();
    }
    this.keys.add(code);
  }

  onKeyUp(event) {
    this.keys.delete(event.code);
  }

  onBlur() {
    this.keys.clear();
  }

  /**
   * Returns normalized movement input state:
   * - throttle: +1 (accelerate), -1 (brake/decelerate), 0 (coast)
   * - steer:    -1 (inward), +1 (outward), 0 (hold lane)
   */
  getState() {
    const accelerate = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    const brake = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    const steerIn = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const steerOut = this.keys.has('ArrowRight') || this.keys.has('KeyD');

    return {
      throttle: (accelerate ? 1 : 0) - (brake ? 1 : 0),
      steer: (steerOut ? 1 : 0) - (steerIn ? 1 : 0),
    };
  }
}
