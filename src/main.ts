// The very first code that runs. It stays tiny: the app itself (React,
// Carbon, later the model) is only downloaded on a laptop.
import { isLaptop } from './gate/isLaptop';

const gate = document.getElementById('gate')!;
const root = document.getElementById('root')!;
const touchOnly = window.matchMedia('(hover: none) and (pointer: coarse)');
let started = false;

function update() {
  const laptop = isLaptop({
    innerWidth: window.innerWidth,
    outerWidth: window.outerWidth,
    touchOnly: touchOnly.matches,
  });

  gate.hidden = laptop;
  // Hidden, not removed, so typed text survives resizing the window.
  root.hidden = !laptop;

  if (laptop && !started) {
    started = true;
    import('./start').then(({ start }) => start(root));
  }
}

window.addEventListener('resize', update);
touchOnly.addEventListener('change', update);
update();
