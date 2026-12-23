/**
 * Keyboard input handler for Orbital Racer (Phase 5).
 * Supports both Arrow keys and WASD for responsive racing controls.
 */
export class InputController {
  constructor() {
    this.keys = new Set();
    this.virtual = {
      accelerate: false,
      brake: false,
      steerIn: false,
      steerOut: false,
    };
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
    this.clearVirtual();
  }

  /**
   * Sets a virtual (mouse/touch) control flag.
   * @param {'accelerate'|'brake'|'steerIn'|'steerOut'} action
   * @param {boolean} active
   */
  setVirtual(action, active) {
    if (action in this.virtual) {
      this.virtual[action] = Boolean(active);
    }
  }

  clearVirtual() {
    this.virtual.accelerate = false;
    this.virtual.brake = false;
    this.virtual.steerIn = false;
    this.virtual.steerOut = false;
  }

  /**
   * Returns normalized movement input state:
   * - throttle: +1 (accelerate), -1 (brake/decelerate), 0 (coast)
   * - steer:    -1 (inward), +1 (outward), 0 (hold lane)
   */
  getState() {
    const accelerate =
      this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.virtual.accelerate;
    const brake = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.virtual.brake;
    const steerIn = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtual.steerIn;
    const steerOut = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtual.steerOut;

    return {
      throttle: (accelerate ? 1 : 0) - (brake ? 1 : 0),
      steer: (steerOut ? 1 : 0) - (steerIn ? 1 : 0),
    };
  }
}
