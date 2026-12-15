import { expect, test, type Page } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const world = (page: Page): Promise<WorldState> =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

async function scenePoint(page: Page, roomX: number, roomIndex: number, x: number, y: number): Promise<{ x: number; y: number }> {
  const canvas = page.locator('.scene-stage canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Home canvas is not visible');
  const viewport = sceneViewport(box.width, box.height, 1080);
  const cameraX = roomIndex * viewport.maxScroll / 2;
  return {
    x: Math.round(box.x + viewport.offsetX + (roomX + x - cameraX) * viewport.scale),
    y: Math.round(box.y + viewport.offsetY + y * viewport.scale),
  };
}

async function drag(page: Page, roomX: number, roomIndex: number, fromX: number, fromY: number, toX: number, toY: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await scenePoint(page, roomX, roomIndex, fromX, fromY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [await scenePoint(page, roomX, roomIndex, toX, toY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

async function tapScene(page: Page, roomX: number, roomIndex: number, x: number, y: number): Promise<void> {
  const point = await scenePoint(page, roomX, roomIndex, x, y);
  await page.touchscreen.tap(point.x, point.y);
}

test('elevator switches both bands and isolates drops decor and characters across reload', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Jogar').tap();
  await button(page, 'Home').tap();
  await expect(button(page, 'Cozinha')).toHaveAttribute('aria-pressed', 'true');

  await drag(page, 360, 1, 137, 246, 60, 390);
  expect((await world(page)).items['apartment-bread'].placement).toMatchObject({
    kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor',
  });
  await button(page, 'Gaveta de personagens').click();
  await expect(button(page, 'Gaveta de personagens')).toHaveAttribute('aria-expanded', 'true');
  await button(page, 'Lia').click();
  await expect(button(page, 'Expressões de Lia')).toBeVisible();
  expect((await world(page)).characters.lia.placement).toMatchObject({ roomId: 'kitchen' });

  await button(page, 'Sala').click();
  await tapScene(page, 0, 0, 334, 145);
  await expect(button(page, 'Quarto')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Cozinha')).toBeHidden();
  await expect(button(page, 'Expressões de Lia')).toBeHidden();

  await drag(page, 0, 0, 274, 446, 80, 446);
  expect((await world(page)).items['apartment-cardboard-box'].placement).toMatchObject({
    kind: 'surface', building: 'apartment', roomId: 'bedroom_main', surfaceId: 'floor', x: expect.closeTo(80, 0),
  });
  if (await button(page, 'Gaveta de personagens').getAttribute('aria-expanded') !== 'true') {
    await button(page, 'Gaveta de personagens').click();
  }
  await expect(button(page, 'Gaveta de personagens')).toHaveAttribute('aria-expanded', 'true');
  await button(page, 'Bento').click();
  await expect(button(page, 'Expressões de Bento')).toBeVisible();
  expect((await world(page)).characters.bento.placement).toMatchObject({ roomId: 'bedroom_main' });

  await button(page, 'Quarto infantil').click();
  await button(page, 'Decorar').click();
  await button(page, 'Rosa listrada').click();
  expect((await world(page)).decor['apartment:bedroom_kids'].wallId).toBe('pink-stripe');
  await button(page, 'Concluir decoração').click();

  await button(page, 'Quarto').click();
  await tapScene(page, 0, 0, 334, 145);
  await expect(button(page, 'Sala')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Expressões de Bento')).toBeHidden();
  await button(page, 'Cozinha').click();
  await expect(button(page, 'Expressões de Lia')).toBeVisible();

  await button(page, 'Sala').click();
  await tapScene(page, 0, 0, 334, 145);
  await page.reload();
  await expect(button(page, 'Quarto')).toBeVisible();
  await expect(button(page, 'Expressões de Bento')).toBeVisible();
  expect((await world(page)).props['apartment-elevator'].mode).toBe(1);
  expect((await world(page)).items['apartment-cardboard-box'].placement).toMatchObject({ roomId: 'bedroom_main', x: expect.closeTo(80, 0) });
  expect((await world(page)).decor['apartment:bedroom_kids'].wallId).toBe('pink-stripe');
});
