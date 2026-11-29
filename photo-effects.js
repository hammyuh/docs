const pointerEffects = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

const resetPhotos = [];

for (const frame of document.querySelectorAll('.photo-frame')) {
  const surface = frame.querySelector('.photo-surface');
  let pending = 0;
  let cursorX;
  let cursorY;

  function update() {
    pending = 0;
    const bounds = frame.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = Math.min(1, Math.max(0, (cursorX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (cursorY - bounds.top) / bounds.height));

    const horizontal = Math.min(x, 1 - x) * bounds.width;
    const vertical = Math.min(y, 1 - y) * bounds.height;
    const sideEdge = horizontal <= vertical;
    const edgeX = sideEdge ? Number(x > 0.5) : x;
    const edgeY = sideEdge ? y : Number(y > 0.5);
    const distanceToEdge = Math.min(horizontal, vertical);
    const edgeStrength = Math.max(0, 1 - 2 * distanceToEdge / Math.min(bounds.width, bounds.height));

    surface.style.setProperty('--glow-x', (edgeX * 100) + '%');
    surface.style.setProperty('--glow-y', (edgeY * 100) + '%');
    surface.style.setProperty('--glow-alpha', edgeStrength);
    surface.style.setProperty('--tilt-x', ((0.5 - y) * 8) + 'deg');
    surface.style.setProperty('--tilt-y', ((x - 0.5) * 8) + 'deg');
    surface.classList.add('is-tracking');
  }

  function reset() {
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
    surface.classList.remove('is-tracking');
  }

  frame.addEventListener('pointermove', event => {
    if (!pointerEffects.matches || event.pointerType === 'touch') return;

    cursorX = event.clientX;
    cursorY = event.clientY;
    if (!pending) pending = requestAnimationFrame(update);
  }, { passive: true });

  frame.addEventListener('pointerleave', reset);
  frame.addEventListener('pointercancel', reset);
  resetPhotos.push(reset);
}

pointerEffects.addEventListener('change', () => {
  for (const reset of resetPhotos) reset();
});
