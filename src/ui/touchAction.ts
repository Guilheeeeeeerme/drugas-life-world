export function bindTouchAction(button: HTMLButtonElement, action: () => void): void {
  let start: Touch | undefined;
  const moved = (touch: Touch) =>
    start && Math.hypot(touch.clientX - start.clientX, touch.clientY - start.clientY) >= 7;

  button.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.changedTouches[0] : undefined;
  }, { passive: true });
  button.addEventListener('touchmove', (event) => {
    const touch = [...event.changedTouches].find(({ identifier }) => identifier === start?.identifier);
    if (touch && moved(touch)) start = undefined;
  }, { passive: true });
  button.addEventListener('touchcancel', () => { start = undefined; }, { passive: true });
  button.addEventListener('touchend', (event) => {
    // A canvas drag can suppress the next synthetic click on Chromium.
    event.preventDefault();
    const touch = [...event.changedTouches].find(({ identifier }) => identifier === start?.identifier);
    const isTap = !button.disabled && !event.touches.length && touch && !moved(touch)
      && button.contains(document.elementFromPoint(touch.clientX, touch.clientY));
    start = undefined;
    if (isTap) action();
  }, { passive: false });
}
