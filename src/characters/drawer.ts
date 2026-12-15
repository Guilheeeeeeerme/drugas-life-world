import type { GameController } from '../game/createGame';
import type { Point } from '../game/drop';
import type { WorldStore } from '../world/store';
import { buildingIds, expressions, type BuildingId, type Character, type Expression, type WorldState } from '../world/types';
import { paintPortrait } from './characterArt';
import { placeCharacter, setExpression } from './characters';
import { inRoom } from './sceneCharacters';

export const faces: Record<Expression, { label: string; icon: string }> = {
  smile: { label: 'Sorriso', icon: '🙂' },
  laugh: { label: 'Gargalhada', icon: '😆' },
  love: { label: 'Paixão', icon: '😍' },
  surprise: { label: 'Surpresa', icon: '😮' },
  scared: { label: 'Susto', icon: '😨' },
  angry: { label: 'Raiva', icon: '😠' },
  cry: { label: 'Choro', icon: '😢' },
  sleep: { label: 'Sono', icon: '😴' },
};

function action(label: string, icon: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  const image = document.createElement('span');
  image.setAttribute('aria-hidden', 'true');
  image.textContent = icon;
  button.append(image);
  return button;
}

function paintAvatarImage(image: HTMLImageElement, avatar: Character): void {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  paintPortrait(canvas, avatar);
  image.src = canvas.toDataURL('image/png');
}

function portrait(avatar: Character): HTMLImageElement {
  const image = document.createElement('img');
  image.alt = '';
  image.draggable = false;
  paintAvatarImage(image, avatar);
  return image;
}

export function mountDrawer(host: HTMLElement, store: WorldStore, game: GameController) {
  const drawer = document.createElement('section');
  drawer.className = 'character-drawer';
  const toggle = action('Gaveta de personagens', '👥');
  toggle.setAttribute('aria-controls', 'resident-portraits');
  toggle.setAttribute('aria-expanded', 'false');
  const roster = document.createElement('div');
  roster.id = 'resident-portraits';
  roster.className = 'character-roster';
  roster.hidden = true;
  roster.setAttribute('role', 'group');
  roster.setAttribute('aria-label', 'Retratos');

  const wheel = document.createElement('section');
  wheel.className = 'expression-wheel';
  wheel.hidden = true;
  wheel.setAttribute('role', 'group');
  const wheelHeader = document.createElement('header');
  const wheelName = document.createElement('strong');
  wheelName.className = 'sr-only';
  const putAway = action('Guardar na gaveta', '↓');
  const close = action('Fechar expressões', '×');
  wheelHeader.append(wheelName, putAway, close);
  const options = document.createElement('div');
  options.className = 'expression-options';
  wheel.append(wheelHeader, options);
  const optionButtons = new Map<Expression, HTMLButtonElement>();
  for (const expression of expressions) {
    const { label, icon } = faces[expression];
    const button = action(label, icon);
    button.title = label;
    button.addEventListener('click', () => {
      const id = selected;
      if (id) store.update((world) => setExpression(world, id, expression));
      closeWheel();
    });
    optionButtons.set(expression, button);
    options.append(button);
  }
  drawer.append(roster, toggle);
  host.append(drawer, wheel);

  let building: BuildingId | undefined;
  let selected: string | undefined;
  let rosterKey = '';
  const portraits = new Map<string, { element: HTMLButtonElement; image: HTMLImageElement; avatar: Character }>();
  let cancelPortrait: (() => void) | undefined;

  function closeWheel(restoreFocus = true): void {
    const id = selected;
    selected = undefined;
    wheel.hidden = true;
    if (id && restoreFocus && wheel.contains(document.activeElement)) {
      const actor = [...host.querySelectorAll<HTMLButtonElement>('[data-character-id]')]
        .find((button) => button.dataset.characterId === id);
      if (actor && !actor.hidden) actor.focus({ preventScroll: true });
      else toggle.focus({ preventScroll: true });
    }
  }

  function setDrawer(open: boolean): void {
    roster.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function summon(id: string, point: Point, tapped: boolean): void {
    const room = game.roomAt(point);
    const scene = building;
    if (!scene || !room) return;
    store.update((world) => {
      const existing = world.characters[id]?.placement;
      if (tapped && existing?.kind === 'room' && existing.building === scene && existing.roomId === room.id) return world;
      const occupied = Object.values(world.characters)
        .filter(({ placement }) => placement.kind === 'room' && placement.building === scene && placement.roomId === room.id).length;
      const offset = [0, -72, 72, -126, 126][occupied % 5];
      const destination = tapped ? { x: point.x + offset, y: 410 + Math.floor(occupied / 5) * 55 } : point;
      return placeCharacter(world, id, inRoom(scene, room, destination));
    });
    closeWheel(false);
  }

  function addPortrait(avatar: Character): void {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', avatar.name);
    button.className = 'portrait-button';
    button.dataset.portraitId = avatar.id;
    const image = portrait(avatar);
    button.append(image, avatar.name);
    portraits.set(avatar.id, { element: button, image, avatar });
    roster.append(button);

    let pointer: { id: number; x: number; y: number } | undefined;
    let dragged = false;
    let preview: HTMLImageElement | undefined;

    function clear(): void {
      const id = pointer?.id;
      pointer = undefined;
      cancelPortrait = undefined;
      if (id !== undefined && button.hasPointerCapture(id)) button.releasePointerCapture(id);
      preview?.remove();
      preview = undefined;
    }

    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary || cancelPortrait) return;
      dragged = false;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      cancelPortrait = clear;
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', (event) => {
      if (pointer?.id !== event.pointerId) return;
      dragged ||= Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) >= 7;
      if (!dragged) return;
      if (!preview) {
        preview = portrait(store.read().characters[avatar.id]);
        preview.className = 'portrait-preview';
        document.body.append(preview);
      }
      preview.style.left = `${event.clientX}px`;
      preview.style.top = `${event.clientY}px`;
    });
    button.addEventListener('pointerup', (event) => {
      if (pointer?.id !== event.pointerId) return;
      const stage = host.querySelector('.scene-stage')?.getBoundingClientRect();
      clear();
      if (!dragged || !stage) return;
      const { clientX: x, clientY: y } = event;
      if (x >= stage.left && x < stage.right && y >= stage.top && y < stage.bottom) {
        summon(avatar.id, game.toWorld(x, y), false);
      }
    });
    const interrupt = (event: PointerEvent) => {
      if (pointer?.id === event.pointerId) {
        dragged = true;
        clear();
      }
    };
    button.addEventListener('pointercancel', interrupt);
    button.addEventListener('lostpointercapture', interrupt);
    button.addEventListener('click', (event) => {
      if (event.detail === 0 || !dragged) summon(avatar.id, game.summonPoint(), true);
    });
  }

  toggle.addEventListener('click', () => setDrawer(roster.hasAttribute('hidden')));
  close.addEventListener('click', () => closeWheel());
  putAway.addEventListener('click', () => {
    const id = selected;
    if (id) store.update((world) => placeCharacter(world, id, { kind: 'drawer' }));
    closeWheel();
  });
  wheel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeWheel();
  });
  const cancelDrag = () => cancelPortrait?.();
  window.addEventListener('blur', cancelDrag);
  window.addEventListener('orientationchange', cancelDrag);
  const observer = new ResizeObserver(cancelDrag);
  observer.observe(host);

  function render(world: WorldState): void {
    const next = (buildingIds as readonly string[]).includes(world.screen) ? world.screen as BuildingId : undefined;
    if (building !== next) {
      building = next;
      cancelDrag();
      setDrawer(false);
      closeWheel(false);
    }

    const avatars = Object.values(world.characters).sort((a, b) => Number(b.custom) - Number(a.custom));
    const key = JSON.stringify(avatars.map(({ id, name }) => [id, name]));
    if (key !== rosterKey) {
      rosterKey = key;
      cancelDrag();
      roster.replaceChildren();
      portraits.clear();
      for (const avatar of avatars) addPortrait(avatar);
    }
    for (const avatar of avatars) {
      const entry = portraits.get(avatar.id)!;
      if (entry.avatar !== avatar) {
        if (entry.avatar.expression !== avatar.expression || entry.avatar.appearance !== avatar.appearance) {
          paintAvatarImage(entry.image, avatar);
        }
        entry.avatar = avatar;
      }
      entry.element.dataset.present = String(avatar.placement.kind === 'room' && avatar.placement.building === building);
    }

    const avatar = selected ? world.characters[selected] : undefined;
    if (!avatar || avatar.placement.kind !== 'room' || avatar.placement.building !== building) {
      closeWheel();
      return;
    }
    wheelName.textContent = avatar.name;
    wheel.setAttribute('aria-label', `Escolher expressão de ${avatar.name}`);
    for (const [expression, button] of optionButtons) {
      button.setAttribute('aria-pressed', String(expression === avatar.expression));
    }
  }

  store.subscribe(render);
  render(store.read());
  return {
    setEditing(editing: boolean): void {
      drawer.hidden = editing;
      cancelDrag();
      setDrawer(false);
      closeWheel(false);
    },
    openExpressions(id: string): void {
      if (selected === id) {
        closeWheel();
        return;
      }
      selected = id;
      wheel.hidden = false;
      render(store.read());
      if (host.querySelector('[data-character-id]:focus')) {
        const expression = store.read().characters[id]?.expression;
        if (expression) optionButtons.get(expression)?.focus({ preventScroll: true });
      }
    },
  };
}
