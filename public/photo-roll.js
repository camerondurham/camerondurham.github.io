(() => {
  const roll = document.querySelector('.roll');
  if (!roll) return;
  const slides = roll.querySelectorAll('figure');
  if (slides.length < 2) return;

  const controls = roll.querySelector('.controls');
  const [prev, next] = controls.querySelectorAll('button');
  let current = 0;
  let requested = 0;
  let latest = 0;
  async function step(direction) {
    const request = ++latest;
    // Skip failed images, stopping if we loop back to the visible photograph.
    while (request === latest) {
      requested = (requested + direction + slides.length) % slides.length;
      if (requested === current) return;
      const image = slides[requested].querySelector('img');
      image.loading = 'eager';
      try {
        await image.decode();
        break;
      } catch {
        continue;
      }
    }
    if (request !== latest) return;

    const moveFocus = slides[current].contains(document.activeElement);
    slides[current].hidden = true;
    current = requested;
    slides[current].hidden = false;
    if (moveFocus) slides[current].querySelector('a').focus({ preventScroll: true });
  }

  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  roll.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };

  let start;
  roll.ontouchstart = (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  };
  roll.ontouchend = (event) => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(end.clientY - start.clientY)) {
      event.preventDefault();
      step(dx < 0 ? 1 : -1);
    }
    start = null;
  };
  controls.hidden = false;
})();
