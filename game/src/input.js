// NOVA NET — keyboard and mouse state. The drone answers the mouse and
// the arrow keys / WASD at the same time; Space or click fires a bolt.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, inside: false, clicked: false };
    this.pressed = new Set();
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.keys.add(event.code);
      this.pressed.add(event.code);
      // Space and arrows scroll the page; the game owns them.
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });

    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', () => {
      this.mouse.inside = false;
    });
    canvas.addEventListener('mousedown', (event) => {
      event.preventDefault();
      this.mouse.clicked = true;
    });
    // A right-click mid-game must never pop the browser menu open.
    canvas.addEventListener('contextmenu', (event) => {
      event.preventDefault();
    });
  }

  /** True while a movement key is held. */
  get left() {
    return this.keys.has('ArrowLeft') || this.keys.has('KeyA');
  }

  get right() {
    return this.keys.has('ArrowRight') || this.keys.has('KeyD');
  }

  get up() {
    return this.keys.has('ArrowUp') || this.keys.has('KeyW');
  }

  get down() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  get fireHeld() {
    return this.keys.has('Space');
  }

  /** True once for a key pressed since the last frame; then it clears. */
  consume(code) {
    if (!this.pressed.has(code)) return false;
    this.pressed.delete(code);
    return true;
  }

  /** True once for a click since the last frame; then it clears. */
  consumeClick() {
    if (!this.mouse.clicked) return false;
    this.mouse.clicked = false;
    return true;
  }

  /** Clear one-frame presses at the end of each update. */
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}
