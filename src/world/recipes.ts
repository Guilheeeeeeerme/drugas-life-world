import { recipes } from '../content/recipes';
import type { WorldItem, WorldState } from './types';

export function prepareRecipe(world: WorldState, applianceId: string): WorldState {
  const appliance = world.props[applianceId];
  if (!appliance || appliance.open === false) return world;

  const loaded = Object.values(world.items).filter(({ placement }) =>
    placement.kind === 'container' && placement.containerId === applianceId);
  let selected: typeof recipes[number] | undefined;
  let used: WorldItem[] = [];
  for (const recipe of recipes) {
    if (!recipe.appliances.includes(appliance.kind) || recipe.ingredients.length <= used.length) continue;
    const matches: WorldItem[] = [];
    for (const ingredient of recipe.ingredients) {
      const item = loaded.find((entry) => entry.kind === ingredient && !matches.includes(entry));
      if (item) matches.push(item);
    }
    if (matches.length !== recipe.ingredients.length) continue;
    selected = recipe;
    used = matches;
  }
  if (!selected) return world;

  const items = { ...world.items };
  for (const input of used) items[input.id] = { ...input, placement: { kind: 'removed' } };
  const source = used[0];
  const id = availableId(items, `${source.id}-prepared`);
  items[id] = { id, kind: selected.output, placement: source.placement };
  if (selected.byproduct) {
    const { ingredient, kind } = selected.byproduct;
    const leftover = used.find((item) => item.kind === ingredient)!;
    const leftoverId = availableId(items, `${leftover.id}-leftover`);
    const { placement } = leftover;
    const raised = placement.kind === 'container' ? { ...placement, y: Math.max(0, placement.y - 17) } : placement;
    items[leftoverId] = { id: leftoverId, kind, placement: raised };
  }
  return { ...world, items };
}

export function availableId(items: WorldState['items'], base: string): string {
  let id = base;
  let suffix = 2;
  while (Object.hasOwn(items, id)) id = `${base}-${suffix++}`;
  return id;
}
