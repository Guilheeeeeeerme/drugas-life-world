import { expect, test } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('finds balloons and opens the market compartment by touch', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Jogar').tap();
  await button('Mercadinho').tap();
  const canvas = page.locator('.scene-stage canvas');
  await expect(canvas).toBeVisible();
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  const tap = async (x: number, y: number) => {
    const box = (await canvas.boundingBox())!;
    const scale = Math.min(box.width / 360, box.height / 500);
    await page.touchscreen.tap(
      Math.round(box.x + x * scale), Math.round(box.y + (box.height - 500 * scale) / 2 + y * scale),
    );
  };

  await expect(button('Botão de balões')).toHaveCount(0);
  await tap(324, 346);
  await expect(button('Botão de balões')).toHaveCount(1);
  await tap(335, 389);
  await expect(page.getByRole('status')).toHaveText('Balões!');
  expect(Object.values((await world()).items).some(({ kind }) => kind === 'gold-cake')).toBe(false);

  await tap(324, 71); // red out of order
  await tap(234, 71); // blue
  await tap(279, 71); // yellow
  expect(Object.values((await world()).items).some(({ kind }) => kind === 'gold-cake')).toBe(false);
  await page.reload();
  await expect(canvas).toBeVisible();
  await tap(324, 71);
  await expect(page.getByRole('status')).toHaveText('Compartimento secreto aberto!');
  const found = await world();
  expect(found.props['market-secret-compartment'].open).toBe(true);
  expect(found.items['secret-market-cake']?.kind).toBe('gold-cake');
  expect(found.items['secret-market-hat']?.kind).toBe('chef-hat');

  await tap(234, 71);
  await tap(279, 71);
  await tap(324, 71);
  expect((await world()).items).toEqual(found.items);
});

test('carries the bedroom key to the safe and takes the mascot to the market', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const canvas = page.locator('.scene-stage canvas');
  const world = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  await button('Jogar').tap();
  await button('Home').tap();
  await expect(canvas).toBeVisible();

  let roomX = 360;
  let roomIndex = 1;
  let worldWidth = 1080;
  const point = async (x: number, y: number) => {
    const box = (await canvas.boundingBox())!;
    const viewport = sceneViewport(box.width, box.height, worldWidth);
    const cameraX = roomIndex * viewport.maxScroll / 2;
    return {
      x: Math.round(box.x + viewport.offsetX + (roomX + x - cameraX) * viewport.scale),
      y: Math.round(box.y + viewport.offsetY + y * viewport.scale),
    };
  };
  const tap = async (x: number, y: number) => {
    const target = await point(x, y);
    await page.touchscreen.tap(target.x, target.y);
  };
  const cdp = await page.context().newCDPSession(page);
  const drag = async (x: number, y: number, toX: number, toY: number) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await point(x, y)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [await point(toX, toY)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const summonLia = async () => {
    const drawer = button('Gaveta de personagens');
    if ((await drawer.getAttribute('aria-expanded')) === 'false') await drawer.tap();
    await button('Lia').tap();
  };

  await tap(242, 115);
  await expect(button('Cofre')).toHaveAttribute('aria-expanded', 'false');
  await button('Sala').tap();
  await button('Elevador').press('Enter');
  roomX = 0;
  roomIndex = 0;
  await button('Quarto').tap();
  await tap(326, 327);
  expect((await world()).items['apartment-secret-key']?.kind).toBe('gold-key');
  await summonLia();
  await drag(282, 368, 139, 386);
  expect((await world()).items['apartment-secret-key'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });

  await button('Elevador').press('Enter');
  roomX = 360;
  roomIndex = 1;
  await button('Cozinha').tap();
  await expect(button('Cozinha')).toHaveAttribute('aria-pressed', 'true');
  await summonLia();
  expect((await world()).characters.lia.placement).toMatchObject({ roomId: 'kitchen', x: 180, y: 410 });
  await drag(139, 386, 242, 115);
  await expect(button('Cofre')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('status')).toHaveText('Cofre aberto!');
  await tap(67, 374);
  await expect(page.getByRole('status')).toHaveText('O mascote ficou feliz!');
  await drag(67, 374, 139, 386);
  const pet = (await world()).items['secret-safe-pet'];
  expect(pet.placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });

  await button('Voltar ao mapa').tap();
  await button('Mercadinho').tap();
  roomX = 0;
  roomIndex = 0;
  worldWidth = 360;
  await summonLia();
  expect((await world()).characters.lia.placement).toMatchObject({ building: 'market' });
  expect((await world()).items[pet.id]).toEqual(pet);
  await tap(139, 386);
  await expect(page.getByRole('status')).toHaveText('O mascote ficou feliz!');
});
