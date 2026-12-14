import type { Point } from './drop';

export function bindGesture(canvas: HTMLCanvasElement, actions: {
  start(point: Point): void;
  move(point: Point, start: Point): void;
  end(point: Point, dragged: boolean): void;
  cancel(): void;
}): { cancel(): void; destroy(): void } {
  const listeners = new AbortController();
  let current: { id: number; origin: Point; moved: boolean } | undefined;
  const point = (event: PointerEvent) => {
    const { left, top } = canvas.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  };
  function release(): void {
    const id = current?.id;
    current = undefined;
    if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function cancel(): void {
    if (!current) return;
    release();
    actions.cancel();
  }
  const options = { signal: listeners.signal };
  canvas.addEventListener('pointerdown', (event) => {
    if (current || event.button !== 0 || !event.isPrimary) return;
    const origin = point(event);
    canvas.setPointerCapture(event.pointerId);
    current = { id: event.pointerId, origin, moved: false };
    actions.start(origin);
  }, options);
  canvas.addEventListener('pointermove', (event) => {
    if (current?.id !== event.pointerId) return;
    const position = point(event);
    if (!containsCanvas(canvas, position)) {
      cancel();
      return;
    }
    current.moved ||= Math.hypot(position.x - current.origin.x, position.y - current.origin.y) >= 7;
    if (current.moved) actions.move(position, current.origin);
  }, options);
  canvas.addEventListener('pointerup', (event) => {
    if (current?.id !== event.pointerId) return;
    const position = point(event);
    const moved = current.moved;
    const inside = containsCanvas(canvas, position);
    release();
    if (inside) actions.end(position, moved);
    else actions.cancel();
  }, options);
  const interrupted = (event: PointerEvent) => {
    if (current?.id === event.pointerId) cancel();
  };
  canvas.addEventListener('pointercancel', interrupted, options);
  canvas.addEventListener('lostpointercapture', interrupted, options);
  window.addEventListener('blur', cancel, options);
  window.addEventListener('orientationchange', cancel, options);
  return { cancel, destroy() { cancel(); listeners.abort(); } };
}

function containsCanvas(canvas: HTMLCanvasElement, point: Point): boolean {
  return point.x >= 0 && point.y >= 0 && point.x < canvas.clientWidth && point.y < canvas.clientHeight;
}
