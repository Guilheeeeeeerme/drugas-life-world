import { expect, test } from '@playwright/test';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('shops_cooks_and_resumes_after_reload_on_mobile', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const canvas = page.locator('.scene-stage canvas');
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  const project = async (x: number, y: number) => {
    const box = (await canvas.boundingBox())!;
    const scale = Math.min(box.width / 360, box.height / 500);
    return { x: Math.round(box.x + x * scale), y: Math.round(box.y + (box.height - 500 * scale) / 2 + y * scale) };
  };
  const cdp = await page.context().newCDPSession(page);
  const drag = async (x: number, y: number, toX: number, toY: number) => {
    const start = await project(x, y);
    const end = await project(toX, toY);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    for (let step = 1; step <= 6; step++) {
      const point = { x: start.x + (end.x - start.x) * step / 6, y: start.y + (end.y - start.y) * step / 6 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const tap = async (x: number, y: number) => {
    const point = await project(x, y);
    await page.touchscreen.tap(point.x, point.y);
  };
  const summon = async () => {
    await button('Gaveta de personagens').tap();
    await button('Lia').tap();
    await expect(button('Expressões de Lia')).toHaveCount(1);
  };

  await button('Jogar').tap();
  await button('Mercadinho').tap();
  await expect(canvas).toBeVisible();
  await summon();
  await drag(63, 212, 139, 386);
  await drag(115, 212, 221, 386);
  expect((await world()).items['market-bread'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
  expect((await world()).items['market-cheese'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'right' });
  await tap(180, 345);
  await button('Paixão').tap();
  await button('Voltar ao mapa').tap();
  await expect(page.getByRole('heading', { name: 'Mapa do bairro' })).toBeVisible();
  await button('Apartamento').tap();
  await expect(button('Expressões de Lia')).toHaveCount(0);
  await summon();

  await drag(139, 386, 237, 230);
  await tap(248, 256);
  await expect(page.getByRole('status')).toHaveText('Tente pão e queijo juntos ou um ovo sozinho.');
  expect((await world()).items['market-bread'].placement).toMatchObject({ kind: 'container', containerId: 'apartment-kitchen-cooker' });
  await drag(221, 386, 258, 230);
  const loaded = await world();
  for (const id of ['market-bread', 'market-cheese']) {
    expect(loaded.items[id].placement).toMatchObject({ kind: 'container', containerId: 'apartment-kitchen-cooker' });
  }
  expect(Object.values(loaded.items).some(({ kind }) => kind === 'hot-sandwich')).toBe(false);

  await tap(248, 256);
  await expect(page.getByRole('status')).toContainText('Sanduíche quente pronto!');
  const cooked = await world();
  const sandwich = Object.values(cooked.items).find(({ kind }) => kind === 'hot-sandwich');
  expect(sandwich?.placement).toMatchObject({ kind: 'container', containerId: 'apartment-kitchen-cooker' });
  expect(cooked.items['market-bread'].placement.kind).toBe('removed');
  expect(cooked.items['market-cheese'].placement.kind).toBe('removed');

  await page.reload();
  await expect(button('Expressões de Lia')).toHaveCount(1);
  const restored = await world();
  expect(restored.items[sandwich!.id]).toEqual(sandwich);
  expect(Object.values(restored.characters).filter(({ id }) => id === 'lia')).toEqual([
    expect.objectContaining({ expression: 'love', placement: { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 } }),
  ]);
  await drag(237, 227, 180, 348);
  await expect(page.getByRole('status')).toHaveText('Lia comeu!');
  expect((await world()).items[sandwich!.id].placement.kind).toBe('removed');
});
