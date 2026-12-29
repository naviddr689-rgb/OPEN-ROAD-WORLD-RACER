export class Input {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set();

    addEventListener('keydown', event => {
      if (!this.keys.has(event.code)) this.pressed.add(event.code);
      this.keys.add(event.code);
      if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    }, { passive: false });

    addEventListener('keyup', event => this.keys.delete(event.code));
    addEventListener('blur', () => {
      this.keys.clear();
      this.pressed.clear();
    });

    document.querySelectorAll('[data-key]').forEach(button => {
      const key = button.dataset.key;
      const down = event => {
        event.preventDefault();
        if (!this.keys.has(key)) this.pressed.add(key);
        this.keys.add(key);
        try { button.setPointerCapture(event.pointerId); } catch {}
        button.classList.add('pressed');
      };
      const up = event => {
        event.preventDefault();
        this.keys.delete(key);
        button.classList.remove('pressed');
      };
      button.addEventListener('pointerdown', down, { passive: false });
      button.addEventListener('pointerup', up, { passive: false });
      button.addEventListener('pointercancel', up, { passive: false });
      button.addEventListener('lostpointercapture', up, { passive: false });
      button.addEventListener('pointerleave', event => {
        if (event.buttons === 0) up(event);
      }, { passive: false });
    });
  }

  down(...codes) {
    return codes.some(code => this.keys.has(code));
  }

  justPressed(...codes) {
    const found = codes.some(code => this.pressed.has(code));
    if (found) codes.forEach(code => this.pressed.delete(code));
    return found;
  }

  endFrame() {
    this.pressed.clear();
  }
}
