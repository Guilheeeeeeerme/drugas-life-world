import { expect, test } from '@playwright/test';
import { placeCharacter } from '../../src/characters/characters';
import { createInitialWorld } from '../../src/world/initial';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('an older save gains a cardboard box that can carry and release an item', async ({ page }) => {
  const bedroom = { building: 'apartment', roomId: 'bedroom_main' } as const;
  const boxId = 'apartment-cardboard-box';
  const breadId = 'apartment-bread';
  const saved = placeCharacter(createInitialWorld(), 'lia', { kind: 'room', ...bedroom, x: 180, y: 410 });
  saved.screen = 'apartment';
  delete saved.items[boxId];
  saved.items[breadId].placement = { kind: 'surface', ...bedroom, surfaceId: 'floor', x: 90, y: 65 };
  await page.addInitScript(({ key, saved }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, world: saved }));
  }, { key: WORLD_SAVE_KEY, saved });
  const readWorld = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

  await page.goto('./');
  const bedroomButton = page.getByRole('button', { name: 'Quarto', exact: true });
  await bedroomButton.tap();
  await expect(bedroomButton).toHaveAttribute('aria-pressed', 'true');
  const stage = page.locator('.scene-stage');
  await expect(stage.locator('canvas')).toBeVisible();
  const bounds = (await stage.boundingBox())!;
  const scale = Math.min(bounds.width / 360, bounds.height / 500);
  const touch = (x: number, y: number) => ({
    x: Math.round(bounds.x + x * scale),
    y: Math.round(bounds.y + (bounds.height - 500 * scale) / 2 + y * scale),
  });
  const cdp = await page.context().newCDPSession(page);
  async function drag(fromX: number, fromY: number, toX: number, toY: number) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch(fromX, fromY)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [touch(toX, toY)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  await drag(90, 388, 274, 420);
  const packed = (await readWorld()).items[breadId].placement;
  expect(packed).toMatchObject({ kind: 'container', containerId: boxId });
  await drag(274, 435, 139, 386);
  const carried = await readWorld();
  expect(carried.characters.lia).toMatchObject({
    id: 'lia', custom: false, expression: 'smile', pose: 'standing', appearance: saved.characters.lia.appearance,
    placement: { kind: 'room', ...bedroom, x: 180, y: 410 },
  });
  expect(carried.items[boxId].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
  expect(carried.items[breadId].placement).toEqual(packed);

  await page.reload();
  await bedroomButton.tap();
  await expect(bedroomButton).toHaveAttribute('aria-pressed', 'true');
  await drag(139, 380, 268, 446);
  expect((await readWorld()).items[boxId].placement).toMatchObject({ kind: 'surface', ...bedroom, surfaceId: 'floor' });
  await drag(268, 412, 84, 446);
  expect((await readWorld()).items[breadId].placement).toMatchObject({ kind: 'surface', ...bedroom, surfaceId: 'floor' });
});

test('pan_changes_which_room_receives_catalog_edits', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await page.goto('./');
  await button('Jogar').tap();
  await button('Home').tap();
  await button('Decorar').tap();
  const canvas = page.locator('.scene-stage canvas');
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  const scale = Math.min(box.width / 360, box.height / 500);
  const y = Math.round(box.y + (box.height - 500 * scale) / 2 + 100 * scale);
  const right = Math.round(box.x + 330 * scale);
  const left = Math.round(box.x + 30 * scale);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: right, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: left, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await button('Rosa listrada').tap();
  const { decor }: WorldState = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  expect(decor['apartment:garden']?.wallId).toBe('pink-stripe');
  expect(decor['apartment:kitchen']).toBeUndefined();
  await expect(button('Jardim')).toHaveAttribute('aria-pressed', 'true');
});

test('decoration_exit_restores_actor_visibility', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

  await page.goto('./');
  await button('Jogar').tap();
  await button('Home').tap();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  const placement = (await world()).characters.lia.placement;

  await button('Decorar').tap({ timeout: 5_000 });
  await expect(button('Expressões de Lia')).toBeHidden();
  await expect(button('Gaveta de personagens')).toBeHidden();
  await page.getByRole('tab', { name: 'Paredes' }).click();
  await button('Rosa listrada').tap();
  expect((await world()).decor['apartment:kitchen'].wallId).toBe('pink-stripe');
  await page.getByRole('tab', { name: 'Camas e sofás' }).click();
  await button('Sofá amora').tap();
  await button('Espelhar móvel').tap();
  expect(Object.values((await world()).decor['apartment:kitchen'].furniture)).toMatchObject([{ catalogId: 'berry-sofa', mirrored: true }]);
  expect((await world()).characters.lia.placement).toEqual(placement);
  await button('Concluir decoração').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  await expect(button('Gaveta de personagens')).toBeVisible();
  await button('Sala').tap();
  await button('Elevador').press('Enter');
  await button('Quarto').tap();
  await expect(button('Quarto')).toHaveAttribute('aria-pressed', 'true');
  await button('Gaveta de personagens').tap();
  await button('Bento').tap();
  expect((await world()).characters.bento.placement).toMatchObject({ roomId: 'bedroom_main' });
});

test('apartment_storage_and_microwave_work_through_the_scene', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

  await page.goto('./');
  await button('Jogar').tap();
  await button('Home').tap();
  await button('Decorar').tap();
  await page.getByRole('tab', { name: 'Armários e estantes' }).tap();
  await button('Armário menta').tap();
  const [id] = Object.keys((await world()).decor['apartment:kitchen'].furniture);
  await button('Concluir decoração').tap();

  const box = (await page.locator('.scene-stage canvas').boundingBox())!;
  const scale = Math.min(box.width / 360, box.height / 500);
  const point = (x: number, y: number) => ({
    x: Math.round(box.x + x * scale),
    y: Math.round(box.y + (box.height - 500 * scale) / 2 + y * scale),
  });
  const door = point(88, 349);
  await page.touchscreen.tap(door.x, door.y);
  await expect(button('Armário menta')).toHaveAttribute('aria-expanded', 'true');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(137, 246)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(106, 373)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect((await world()).items['apartment-bread'].placement).toMatchObject({ kind: 'container', containerId: id });
  await button('Decorar').tap();
  await page.getByLabel('Móvel selecionado').selectOption(id);
  await button('Remover móvel').tap();
  expect((await world()).items['apartment-bread'].placement).toMatchObject({
    kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor',
  });
  await button('Concluir decoração').tap();
  const microwave = point(139, 207);
  await page.touchscreen.tap(microwave.x, microwave.y);
  await expect(button('Micro-ondas')).toHaveAttribute('aria-description', 'Aquecendo');
  await expect(page.getByRole('status')).toHaveText('Micro-ondas pronto!');
});
