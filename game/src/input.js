// Keyboard + mouse input. One clear job: turn raw events into a small,
// testable intent object the game loop reads once per frame.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    dash: false,
    pause: false,
    mute: false,
    restart: false,
    anyKey: false,
    mouseDown: false,
    mouseX: 640,
    mouseY: 400,
  };
  let dashQueued = false;
  let pauseQueued = false;
  let restartQueued = false;
  let anyQueued = false;

  const KEYMAP = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
    const dir = KEYMAP[e.code];
    if (dir) state[dir] = true;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') dashQueued = true;
    if (e.code === 'KeyP') pauseQueued = true;
    if (e.code === 'KeyM') state.mute = !state.mute;
    if (e.code === 'KeyR') restartQueued = true;
    if (e.code === 'Enter') anyQueued = true;
    anyQueued = true;
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    const dir = KEYMAP[e.code];
    if (dir) {
      // Only release when no other key still holds that direction.
      const stillHeld = [...keys].some((code) => KEYMAP[code] === dir);
      state[dir] = stillHeld;
    }
  });

  function trackMouse(e) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;
  }
  canvas.addEventListener('mousemove', trackMouse);
  canvas.addEventListener('mousedown', (e) => {
    trackMouse(e);
    state.mouseDown = true;
    anyQueued = true;
  });
  window.addEventListener('mouseup', () => {
    state.mouseDown = false;
  });

  return {
    state,
    // Called once per frame: folds one-shot presses into the intent object.
    poll() {
      state.dash = dashQueued;
      state.pause = pauseQueued;
      state.restart = restartQueued;
      state.anyKey = anyQueued;
      dashQueued = false;
      pauseQueued = false;
      restartQueued = false;
      anyQueued = false;
      return state;
    },
  };
}
