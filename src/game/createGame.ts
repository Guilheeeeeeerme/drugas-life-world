import Phaser from 'phaser';
import { ELEVATOR_ID } from '../content/activities';
import { isMascot } from '../world/secrets';
import type { DropRejectReason } from '../world/diagnostics';
import type { WorldStore } from '../world/store';
import type { BuildingId, WorldItem, WorldState } from '../world/types';
import { elevatorTargets, ROOM_HEIGHT, ROOM_WIDTH, sceneViewport } from './camera';
import { contains, resolveDropWithDiagnostics, targetBelowPointer, type Bounds, type DropTarget, type Point } from './drop';
import { bindGesture } from './gesture';
import { drawItem } from './itemArt';
import { apartment } from './scenes/apartment';
import { care } from './scenes/care';
import { roomFurniture } from './scenes/decorArt';
import { market } from './scenes/market';
import { post } from './scenes/post';
import { salon } from './scenes/salon';
import { school } from './scenes/school';
import { oval, type Room, type SceneLayout, type SceneProp } from './scenes/layout';

export interface SceneActor {
  id: string;
  name: string;
  position: Point;
  items?: Array<VisibleItem & { bounds: Bounds }>;
  bounds: Bounds;
  draw(graphics: Phaser.GameObjects.Graphics, position: Point, scale: number, hiddenItem?: string): void;
  move(world: WorldState, point: Point, room: Room): WorldState;
  tap?(world: WorldState): WorldState;
}

export interface SceneHooks {
  actors?(world: WorldState, building: BuildingId, rooms: readonly Room[]): SceneActor[];
  dropItem?(world: WorldState, itemId: string, point: Point, building: BuildingId, rooms: readonly Room[]): WorldState | undefined;
  tapProp?(world: WorldState, propId: string): WorldState;
  tapItem?(world: WorldState, itemId: string, supportWidth?: number): WorldState;
}

export interface DecorControls {
  selected(): string | undefined;
  panTo(roomId: string): void;
  select(roomId: string, furnitureId: string): void;
  move(roomId: string, furnitureId: string, point: Point): void;
}

export interface GameController {
  show(building: BuildingId): void;
  hide(): void;
  refresh(): void;
  destroy(): void;
  toWorld(clientX: number, clientY: number): Point;
  roomAt(point: Point): Room | undefined;
  summonPoint(): Point;
  currentRoom(): Room | undefined;
  focusRoom(id: string): void;
  setDecorating(controls?: DecorControls): void;
}

const layouts: Partial<Record<BuildingId, SceneLayout>> = { apartment, market, salon, post, school, care };
type VisibleItem = { item: WorldItem; position: Point };
type Pick =
  | { kind: 'item'; id: string; offset: Point }
  | { kind: 'actor'; actor: SceneActor; offset: Point }
  | { kind: 'prop'; id: string }
  | { kind: 'furniture'; id: string; roomId: string; offset: Point }
  | { kind: 'pan'; scroll: number };

function itemPosition(world: WorldState, zones: SceneLayout['zones'], building: BuildingId, item: WorldItem, visited = new Set<string>()): Point | undefined {
  if (visited.has(item.id)) return;
  visited.add(item.id);
  const place = item.placement;
  if (place.kind === 'surface' && place.building === building) {
    const zone = zones.find((entry) => entry.kind === 'surface'
      && entry.roomId === place.roomId && entry.surfaceId === place.surfaceId);
    if (zone) return { x: zone.x + place.x, y: zone.y + place.y };
  }
  if (place.kind === 'container' && world.props[place.containerId]?.open !== false) {
    const zone = zones.find((entry) => entry.kind === 'container' && entry.containerId === place.containerId);
    const parent = world.items[place.containerId];
    const origin = zone ?? (parent && itemPosition(world, zones, building, parent, visited));
    if (origin) return { x: origin.x + place.x, y: origin.y + place.y };
  }
}

export function createGame(parent: HTMLElement, store: WorldStore, hooks: SceneHooks = {}): GameController {
  const stage = document.createElement('div');
  stage.className = 'scene-stage';
  const propControls = document.createElement('div');
  propControls.className = 'scene-prop-controls';
  const actorControls = document.createElement('div');
  actorControls.className = 'scene-actor-controls';
  const nav = document.createElement('nav');
  nav.className = 'scene-room-nav';
  nav.setAttribute('aria-label', 'Cômodos');
  parent.append(stage, propControls, actorControls, nav);

  let building: BuildingId | undefined;
  let buildingLayout: SceneLayout | undefined;
  let layout: SceneLayout | undefined;
  let activeBand = 0;
  let focusedRoomId: string | undefined;
  let cameraX = 0;
  let viewport = sceneViewport(1, 1, ROOM_WIDTH);
  let backdrop: Phaser.GameObjects.Graphics | undefined;
  let foreground: Phaser.GameObjects.Graphics | undefined;
  let gesture: ReturnType<typeof bindGesture> | undefined;
  let pick: Pick | undefined;
  let rejectReason: DropRejectReason | null = null;
  let dragPosition: Point | undefined;
  let bounce: { id: string; at: number; pet?: boolean } | undefined;
  let dirty = true;
  let decorating: DecorControls | undefined;
  let decor: WorldState['decor'] | undefined;
  let furniture: ReturnType<typeof roomFurniture> = [];
  const propButtons = new Map<SceneProp, HTMLButtonElement>();
  const actorButtons = new Map<string, HTMLButtonElement>();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function updateMotion(): void {
    if (reduceMotion.matches) bounce = undefined;
    dirty = true;
  }

  reduceMotion.addEventListener('change', updateMotion);

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: stage,
    width: 1,
    height: 1,
    backgroundColor: '#e8c9ae',
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE },
    scene: { create, update },
  });

  function create(this: Phaser.Scene): void {
    backdrop = this.add.graphics();
    foreground = this.add.graphics();
    game.canvas.setAttribute('role', 'img');
    game.canvas.setAttribute('aria-label', 'Cena interativa');
    gesture = bindGesture(game.canvas, { start, move, end, cancel: cancelPick });
    redrawBackdrop();
    resize();
  }

  function resize(): void {
    if (!foreground || !layout) return;
    const worldWidth = layout.rooms.length * ROOM_WIDTH;
    const fullViewport = sceneViewport(parent.clientWidth, parent.clientHeight, worldWidth);
    nav.hidden = Boolean(decorating) || layout.rooms.length < 2 || fullViewport.maxScroll < 1;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    gesture?.cancel();
    game.scale.resize(width, height);
    viewport = sceneViewport(width, height, worldWidth);
    if (focusedRoomId && layout) {
      const index = layout.rooms.findIndex(({ id }) => id === focusedRoomId);
      if (index >= 0) cameraX = index * viewport.maxScroll / Math.max(1, layout.rooms.length - 1);
    }
    pan(cameraX);
  }

  function pan(x: number): void {
    cameraX = Phaser.Math.Clamp(x, 0, viewport.maxScroll);
    for (const layer of [backdrop, foreground]) {
      layer?.setScale(viewport.scale);
      layer?.setPosition(viewport.offsetX - cameraX * viewport.scale, viewport.offsetY);
    }
    const lastRoom = (layout?.rooms.length ?? 1) - 1;
    const focusedIndex = layout?.rooms.findIndex(({ id }) => id === focusedRoomId) ?? -1;
    const selected = focusedIndex >= 0 ? focusedIndex : viewport.maxScroll ? Math.round(cameraX / viewport.maxScroll * lastRoom) : 0;
    let index = 0;
    for (const button of nav.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(index++ === selected));
    }
    positionPropControls(store.read());
    positionActorControls(store.read());
  }

  function sceneActors(world: WorldState): SceneActor[] {
    return layout && building && !decorating ? hooks.actors?.(world, building, layout.rooms) ?? [] : [];
  }

  function currentRoom(): Room | undefined {
    const rooms = layout?.rooms;
    if (!rooms) return;
    if (focusedRoomId) return rooms.find(({ id }) => id === focusedRoomId);
    const index = viewport.maxScroll ? Math.round(cameraX / viewport.maxScroll * (rooms.length - 1)) : 0;
    return rooms[index];
  }

  function focusRoom(id: string): void {
    const rooms = layout?.rooms;
    if (!rooms) return;
    const index = rooms.findIndex((room) => room.id === id);
    if (index >= 0) {
      focusedRoomId = id;
      gesture?.cancel();
      pan(index * viewport.maxScroll / Math.max(1, rooms.length - 1));
    }
  }

  function positionActorControls(world: WorldState): void {
    const current = sceneActors(world);
    const visible = new Set(current.map(({ id }) => id));
    for (const [id, button] of actorButtons) {
      if (visible.has(id)) continue;
      button.remove();
      actorButtons.delete(id);
    }
    for (const actor of current) {
      let button = actorButtons.get(actor.id);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.dataset.characterId = actor.id;
        button.addEventListener('click', () => store.update((state) =>
          sceneActors(state).find(({ id }) => id === actor.id)?.tap?.(state) ?? state));
        actorButtons.set(actor.id, button);
        actorControls.append(button);
      }
      const centerX = (actor.position.x - cameraX) * viewport.scale + viewport.offsetX;
      const centerY = (actor.bounds.y + actor.bounds.height / 2) * viewport.scale + viewport.offsetY;
      button.hidden = centerX < 0 || centerX > stage.clientWidth;
      button.setAttribute('aria-label', `Expressões de ${actor.name}`);
      button.style.left = `${Phaser.Math.Clamp(centerX, 22, stage.clientWidth - 22)}px`;
      button.style.top = `${centerY}px`;
    }
  }

  function positionPropControls(world: WorldState): void {
    for (const [prop, button] of propButtons) {
      const open = world.props[prop.id]?.open;
      const bounds = (open && prop.openHandle) || prop.handle || prop.bounds;
      const centerX = (bounds.x + bounds.width / 2 - cameraX) * viewport.scale + viewport.offsetX;
      const top = (bounds.y + bounds.height / 2) * viewport.scale + viewport.offsetY;
      button.hidden = Boolean(decorating) || prop.visible?.(world) === false || centerX < 0 || centerX > stage.clientWidth;
      button.style.left = `${Phaser.Math.Clamp(centerX, 22, stage.clientWidth - 22)}px`;
      button.style.top = `${top}px`;
      if (open !== undefined) button.setAttribute('aria-expanded', String(open));
      if (world.props[prop.id]?.kind === 'microwave') {
        button.setAttribute('aria-description', ['Pronto para ligar', 'Aquecendo', 'Aquecimento concluído'][world.props[prop.id]?.mode ?? 0]);
      }
    }
  }

  function toScene(point: Point): Point {
    return {
      x: (point.x - viewport.offsetX) / viewport.scale + cameraX,
      y: (point.y - viewport.offsetY) / viewport.scale,
    };
  }

  function roomAt(point: Point): Room | undefined {
    if (point.y < 0 || point.y > ROOM_HEIGHT) return;
    return layout?.rooms.find(({ x }) => point.x >= x && point.x < x + ROOM_WIDTH);
  }

  function visibleItems(world: WorldState): VisibleItem[] {
    if (!layout || !building) return [];
    const items: VisibleItem[] = [];
    const zones = currentZones();
    for (const item of Object.values(world.items)) {
      const position = itemPosition(world, zones, building, item);
      if (position) items.push({ item, position });
    }
    return items.sort((a, b) => a.position.y - b.position.y);
  }

  function currentZones(): SceneLayout['zones'] {
    return [...layout?.zones ?? [], ...furniture.flatMap(({ zone }) => zone ? [zone] : [])];
  }

  function sceneProps(): SceneProp[] {
    return [...layout?.props ?? [], ...furniture.filter((view) => view.interactive).map((view) => view.prop)];
  }

  function syncBand(world: WorldState): void {
    const bands = buildingLayout?.bands;
    if (!bands) return;
    const nextBand = world.props[ELEVATOR_ID]?.mode === 1 ? 1 : 0;
    if (nextBand === activeBand && layout === bands[nextBand]) return;
    activeBand = nextBand;
    layout = bands[nextBand];
    cameraX = 0;
    focusedRoomId = undefined;
    bounce = undefined;
    decor = undefined;
    gesture?.cancel();
    updateNavigation();
    syncFurniture(world);
    redrawBackdrop();
    resize();
    focusRoom(elevatorTargets[nextBand].destinationRoomId);
  }

  function syncFurniture(world: WorldState): void {
    if (decor === world.decor) return;
    decor = world.decor;
    furniture = building === 'apartment' ? roomFurniture(world) : [];
    updatePropControls();
    redrawBackdrop();
  }

  function redrawBackdrop(): void {
    if (!backdrop) return;
    backdrop.clear();
    layout?.draw(backdrop, store.read());
    dirty = true;
  }

  function update(): void {
    if (!foreground || !layout || !building) return;
    const world = store.read();
    const animated = reduceMotion.matches ? [] : layout.props.filter((prop) =>
      prop.animated?.(world) && prop.visible?.(world) !== false
      && prop.bounds.x + prop.bounds.width >= cameraX
      && prop.bounds.x <= cameraX + stage.clientWidth / viewport.scale).slice(0, bounce ? 1 : 2);
    if (!dirty && !bounce && !animated.length) return;
    dirty = false;
    const g = foreground;
    const time = performance.now();
    g.clear();
    for (const prop of layout.props) {
      if (prop.visible?.(world) !== false) prop.draw(g, world, animated.includes(prop) ? time : 0);
    }
    for (const view of furniture) {
      const draft = decorating && dragPosition && pick?.kind === 'furniture' && pick.id === view.id ? dragPosition : undefined;
      if (draft) {
        g.save();
        g.translateCanvas(draft.x - view.point.x, draft.y - view.point.y);
      }
      view.prop.draw(g, world, time);
      if (decorating?.selected() === view.id) {
        const { x, y, width, height } = view.bounds;
        g.lineStyle(3, 0x76486f).strokeRoundedRect(x - 3, y - 3, width + 6, height + 6, 7);
      }
      if (draft) g.restore();
    }
    const t = bounce ? (time - bounce.at) / 220 : 1;
    const items = visibleItems(world);
    const actors = sceneActors(world);
    for (const { item, position } of items) {
      if (dragPosition && pick?.kind === 'item' && item.id === pick.id) continue;
      const hop = bounce?.id === item.id && t < 1 ? Math.sin(Math.PI * t) * 10 : 0;
      drawItem(g, item.kind, { x: position.x, y: position.y - hop }, 1);
    }
    for (const actor of actors) {
      if (dragPosition && pick?.kind === 'actor' && actor.id === pick.actor.id) continue;
      actor.draw(g, actor.position, 1, dragPosition && pick?.kind === 'item' ? pick.id : undefined);
    }
    if (dragPosition && pick?.kind === 'item') {
      const item = world.items[pick.id];
      if (item) drawItem(g, item.kind, dragPosition, 1.1, true);
    }
    if (dragPosition && pick?.kind === 'actor') pick.actor.draw(g, dragPosition, 1.1);
    if (bounce?.pet && t < 1) {
      const pet = [...items, ...actors.flatMap((actor) => actor.items ?? [])].find(({ item }) => item.id === bounce?.id);
      if (pet) {
        const { x, y } = pet.position;
        const rise = t * 19;
        oval(g, x - 11, y - 34 - rise, 8, 8, 0xffb0ce);
        oval(g, x + 9, y - 42 - rise, 6, 6, 0xffd979);
      }
    }
    if (t >= 1) bounce = undefined;
  }

  function start(screenPoint: Point): void {
    const point = toScene(screenPoint);
    const world = store.read();
    if (decorating) {
      const selected = [...furniture].reverse().find((view) => contains(view.bounds, point));
      pick = selected
        ? { kind: 'furniture', id: selected.id, roomId: selected.room.id, offset: offset(selected.point, point) }
        : { kind: 'pan', scroll: cameraX };
      return;
    }
    const props = sceneProps().filter((prop) => prop.visible?.(world) !== false);
    const minimumHitSize = 44 / viewport.scale;
    const touchSize = Math.max(minimumHitSize, 40);
    const actors = sceneActors(world).reverse();
    for (const actor of actors) {
      const carried = actor.items?.find(({ bounds }) => contains(bounds, point));
      if (carried) {
        pick = { kind: 'item', id: carried.item.id, offset: offset(carried.position, point) };
        return;
      }
      if (contains(actor.bounds, point)) {
        pick = { kind: 'actor', actor, offset: offset(actor.position, point) };
        return;
      }
    }
    let item: VisibleItem | undefined;
    let nearest = Infinity;
    let onItem = false;
    for (const candidate of visibleItems(world).reverse()) {
      const dx = Math.abs(candidate.position.x - point.x);
      const dy = Math.abs(candidate.position.y - 17 - point.y);
      if (dx > touchSize / 2 || dy > touchSize / 2) continue;
      const distance = Math.hypot(dx, dy);
      if (distance >= nearest) continue;
      item = candidate;
      nearest = distance;
      onItem = dx <= 20 && dy <= 18;
    }
    if (!onItem) {
      const openLeaf = props?.find(({ id, openHandle }) =>
        openHandle && world.props[id]?.open && contains(padHitBounds(openHandle, minimumHitSize), point));
      const action = openLeaf ?? props.find(({ id, handle, prioritizeHandle }) =>
        handle && (prioritizeHandle || world.props[id]?.open === undefined) && contains(padHitBounds(handle, minimumHitSize), point));
      if (action) {
        pick = { kind: 'prop', id: action.id };
        return;
      }
    }
    if (item) {
      pick = { kind: 'item', id: item.item.id, offset: offset(item.position, point) };
      return;
    }
    const actor = actors.find(({ bounds }) => contains(padHitBounds(bounds, minimumHitSize), point));
    if (actor) {
      pick = { kind: 'actor', actor, offset: offset(actor.position, point) };
      return;
    }
    const prop = props.reverse().find((prop) => {
      const bounds = (world.props[prop.id]?.open && prop.openHandle) || prop.bounds;
      return contains(padHitBounds(bounds, minimumHitSize), point);
    });
    pick = prop ? { kind: 'prop', id: prop.id } : { kind: 'pan', scroll: cameraX };
  }

  function move(screenPoint: Point, origin: Point): void {
    if (pick?.kind === 'pan') {
      focusedRoomId = undefined;
      pan(pick.scroll - (screenPoint.x - origin.x) / viewport.scale);
    } else if (pick?.kind === 'item' || pick?.kind === 'actor' || pick?.kind === 'furniture') {
      const point = toScene(screenPoint);
      dragPosition = { x: point.x + pick.offset.x, y: point.y + pick.offset.y };
      dirty = true;
    }
  }

  function toggleProp(id: string): void {
    if (!decorating) store.update((world) => hooks.tapProp?.(world, id) ?? world);
  }

  function drop(world: WorldState, itemId: string, target: DropTarget): WorldState {
    const result = resolveDropWithDiagnostics(world, itemId, target);
    rejectReason = result.rejectReason;
    return result.world;
  }

  function end(screenPoint: Point, dragged: boolean): void {
    const selection = pick;
    clearPick();
    if (!selection || !layout || !building) return;
    if (decorating && selection.kind === 'pan' && dragged) {
      const room = currentRoom();
      if (room && selection.scroll !== cameraX) decorating.panTo(room.id);
      return;
    }
    const activeBuilding = building;
    const point = toScene(screenPoint);
    const room = roomAt(point);
    if (!room) return;
    if (decorating) {
      if (selection.kind === 'furniture') {
        decorating.select(selection.roomId, selection.id);
        if (dragged && room.id === selection.roomId) {
          decorating.move(room.id, selection.id, { x: point.x - room.x + selection.offset.x, y: point.y + selection.offset.y });
        }
      } else if (!dragged && selection.kind === 'pan') {
        const id = decorating.selected();
        if (id && furniture.some((view) => view.id === id && view.room.id === room.id)) {
          decorating.move(room.id, id, { x: point.x - room.x, y: point.y });
        }
      }
      return;
    }
    if (!dragged && selection.kind === 'prop') toggleProp(selection.id);
    if (selection.kind === 'actor') {
      store.update((world) => dragged
        ? selection.actor.move(world, { x: point.x + selection.offset.x, y: point.y + selection.offset.y }, room)
        : selection.actor.tap?.(world) ?? world);
    }
    if (!dragged && selection.kind === 'item') store.update((world) => {
      const item = world.items[selection.id];
      if (!reduceMotion.matches && item && isMascot(item.kind)) bounce = { id: item.id, at: performance.now(), pet: true };
      const placement = item?.placement;
      const support = currentZones().find((zone) =>
        (zone.kind === 'container' && placement?.kind === 'container' && zone.containerId === placement.containerId)
        || (zone.kind === 'surface' && placement?.kind === 'surface' && zone.building === placement.building
          && zone.roomId === placement.roomId && zone.surfaceId === placement.surfaceId));
      return hooks.tapItem?.(world, selection.id, support?.width) ?? world;
    });
    if (dragged && selection.kind === 'item') {
      const zones = currentZones();
      const id = selection.id;
      rejectReason = null;
      store.update((world) => {
        const prop = sceneProps().find((entry) => entry.dropItem && entry.visible?.(world) !== false
          && world.props[entry.id]?.open !== true && contains(entry.bounds, point));
        if (prop?.dropItem) {
          const next = prop.dropItem(world, id);
          if (next === world) rejectReason = 'incompatible-target';
          else if (prop.reactionItemId && !reduceMotion.matches) bounce = { id: prop.reactionItemId, at: performance.now(), pet: true };
          return next;
        }
        const custom = hooks.dropItem?.(world, id, point, activeBuilding, layout?.rooms ?? []);
        if (custom !== undefined) {
          if (custom === world) rejectReason = 'incompatible-target';
          return custom;
        }
        const portable = visibleItems(world).find(({ item, position }) => (item.kind === 'cart' || item.kind === 'cardboard-box') && item.id !== id
          && Math.abs(position.x - point.x) <= 29 && position.y - point.y >= 5 && position.y - point.y <= 34);
        if (portable) {
          const next = drop(world, id, { kind: 'container', containerId: portable.item.id, x: point.x - portable.position.x, y: -16 });
          if (next !== world) return next;
        }
        const target = targetBelowPointer(world, id, zones, point);
        if (!target) {
          rejectReason = 'no-target';
          return world;
        }
        const next = drop(world, id, alignItem(target, selection.offset, zones));
        if (!reduceMotion.matches && next !== world) bounce = { id, at: performance.now() };
        return next;
      });
      if (rejectReason) store.recordDropReject(rejectReason);
    }
  }

  function clearPick(): void {
    pick = undefined;
    dragPosition = undefined;
    dirty = true;
  }

  function cancelPick(): void {
    if (decorating && pick?.kind === 'pan') pan(pick.scroll);
    clearPick();
  }

  function updateNavigation(): void {
    nav.replaceChildren();
    const rooms = layout?.rooms ?? [];
    nav.hidden = rooms.length < 2;
    if (rooms.length < 2) return;
    for (const room of rooms) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', room.name);
      button.title = room.name;
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = room.icon ?? '•';
      button.append(icon);
      button.addEventListener('click', () => focusRoom(room.id));
      nav.append(button);
    }
  }

  function updatePropControls(): void {
    propControls.replaceChildren();
    propButtons.clear();
    for (const prop of sceneProps()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', prop.name);
      button.addEventListener('click', () => toggleProp(prop.id));
      propButtons.set(prop, button);
      propControls.append(button);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  observer.observe(parent);
  const unsubscribe = store.subscribe((world) => {
    dirty = true;
    syncBand(world);
    syncFurniture(world);
    positionPropControls(world);
    positionActorControls(world);
  });

  return {
    show(nextBuilding) {
      if (building === nextBuilding) return;
      gesture?.cancel();
      building = nextBuilding;
      buildingLayout = layouts[nextBuilding];
      activeBand = buildingLayout?.bands ? (store.read().props[ELEVATOR_ID]?.mode === 1 ? 1 : 0) : 0;
      layout = buildingLayout?.bands?.[activeBand] ?? buildingLayout;
      stage.hidden = !layout;
      cameraX = 0;
      focusedRoomId = undefined;
      bounce = undefined;
      updateNavigation();
      decor = undefined;
      syncFurniture(store.read());
      resize();
      if (buildingLayout?.bands) focusRoom(activeBand === 0 ? 'kitchen' : 'bedroom_main');
    },
    hide() {
      gesture?.cancel();
      building = undefined;
      buildingLayout = undefined;
      layout = undefined;
      focusedRoomId = undefined;
    },
    refresh() {
      dirty = true;
    },
    destroy() {
      gesture?.destroy();
      observer.disconnect();
      reduceMotion.removeEventListener('change', updateMotion);
      unsubscribe();
      game.destroy(true);
      stage.remove();
      propControls.remove();
      actorControls.remove();
      nav.remove();
    },
    toWorld(clientX, clientY) {
      const { left, top } = stage.getBoundingClientRect();
      return toScene({ x: clientX - left, y: clientY - top });
    },
    roomAt,
    currentRoom,
    focusRoom,
    setDecorating(controls) {
      gesture?.cancel();
      decorating = controls;
      dirty = true;
      resize();
      positionActorControls(store.read());
      positionPropControls(store.read());
    },
    summonPoint() {
      const midpoint = (currentRoom()?.x ?? cameraX) + ROOM_WIDTH / 2;
      const x = Math.min((layout?.rooms.length ?? 1) * ROOM_WIDTH - 40, midpoint);
      return { x, y: 410 };
    },
  };
}

function offset(position: Point, point: Point): Point {
  return { x: position.x - point.x, y: position.y - point.y };
}

function padHitBounds(bounds: Bounds, minimum: number): Bounds {
  const width = Math.max(bounds.width, minimum);
  const height = Math.max(bounds.height, minimum);
  return { x: Math.max(0, bounds.x + (bounds.width - width) / 2), y: bounds.y + (bounds.height - height) / 2, width, height };
}

function alignItem(target: DropTarget, grab: Point, zones: SceneLayout['zones']): DropTarget {
  if (target.kind === 'container') {
    const zone = zones.find((entry) => entry.kind === 'container' && entry.containerId === target.containerId);
    if (zone) return { ...target, x: Phaser.Math.Clamp(target.x, 16, zone.width - 16), y: Phaser.Math.Clamp(target.y + grab.y, 25, Math.max(25, zone.height)) };
  }
  return target;
}
