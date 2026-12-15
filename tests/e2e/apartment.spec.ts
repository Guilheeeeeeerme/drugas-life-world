import { expect, test } from '@playwright/test';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('pan_changes_which_room_receives_catalog_edits', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await page.goto('./');
  await button('Jogar').tap();
  await button('Apartamento').tap();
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
  expect(decor.bedroom?.wallId).toBe('pink-stripe');
  expect(decor.kitchen).toBeUndefined();
  await expect(button('Quarto')).toHaveAttribute('aria-pressed', 'true');
});

test('decoration_exit_restores_actor_visibility', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

  await page.goto('./');
  await button('Jogar').tap();
  await button('Apartamento').tap();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  const placement = (await world()).characters.lia.placement;

  await button('Decorar').tap({ timeout: 5_000 });
  await expect(button('Expressões de Lia')).toBeHidden();
  await expect(button('Gaveta de personagens')).toBeHidden();
  await page.getByRole('tab', { name: 'Paredes' }).click();
  await button('Rosa listrada').tap();
  expect((await world()).decor.kitchen.wallId).toBe('pink-stripe');
  await page.getByRole('tab', { name: 'Camas e sofás' }).click();
  await button('Sofá amora').tap();
  await button('Espelhar móvel').tap();
  expect(Object.values((await world()).decor.kitchen.furniture)).toMatchObject([{ catalogId: 'berry-sofa', mirrored: true }]);
  expect((await world()).characters.lia.placement).toEqual(placement);
  await button('Concluir decoração').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  await expect(button('Gaveta de personagens')).toBeVisible();
  await button('Quarto').tap();
  await expect(button('Quarto')).toHaveAttribute('aria-pressed', 'true');
  await button('Gaveta de personagens').tap();
  await button('Bento').tap();
  expect((await world()).characters.bento.placement).toMatchObject({ roomId: 'bedroom' });
});

test('apartment_storage_and_microwave_work_through_the_scene', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

  await page.goto('./');
  await button('Jogar').tap();
  await button('Apartamento').tap();
  await button('Decorar').tap();
  await page.getByRole('tab', { name: 'Armários e estantes' }).tap();
  await button('Armário menta').tap();
  const [id] = Object.keys((await world()).decor.kitchen.furniture);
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
