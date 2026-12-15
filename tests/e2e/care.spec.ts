import { expect, test, type Page } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const world = (page: Page): Promise<WorldState> =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

async function point(page: Page, roomX: number, roomIndex: number, x: number, y: number) {
  const box = (await page.locator('.scene-stage canvas').boundingBox())!;
  const viewport = sceneViewport(box.width, box.height, 1080);
  const cameraX = roomIndex * viewport.maxScroll / 2;
  return {
    x: Math.round(box.x + viewport.offsetX + (roomX + x - cameraX) * viewport.scale),
    y: Math.round(box.y + viewport.offsetY + y * viewport.scale),
  };
}

async function tapScene(page: Page, roomX: number, roomIndex: number, x: number, y: number): Promise<void> {
  const target = await point(page, roomX, roomIndex, x, y);
  await page.touchscreen.tap(target.x, target.y);
}

async function drag(page: Page, roomX: number, roomIndex: number, fromX: number, fromY: number, toX: number, toY: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await point(page, roomX, roomIndex, fromX, fromY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [await point(page, roomX, roomIndex, toX, toY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test('care bell clinic and vet happy paths work through touch and persist', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Jogar').tap();
  await button(page, 'Cuidados').tap();
  await expect(button(page, 'Recepção')).toHaveAttribute('aria-pressed', 'true');

  await tapScene(page, 0, 0, 150, 200);
  expect((await world(page)).props['care-lobby-bell'].mode).toBe(1);
  await tapScene(page, 0, 0, 150, 200);
  expect((await world(page)).props['care-lobby-bell'].mode).toBe(0);

  await button(page, 'Clínica').click();
  await button(page, 'Gaveta de personagens').tap();
  await button(page, 'Lia').tap();
  await expect(button(page, 'Expressões de Lia')).toBeVisible();
  await button(page, 'Expressões de Lia').press('Enter');
  await button(page, 'Choro').tap();
  expect((await world(page)).characters.lia.expression).toBe('cry');

  await drag(page, 360, 1, 85, 260, 150, 300);
  expect((await world(page)).items['care-bandage'].placement).toEqual({ kind: 'removed' });
  expect((await world(page)).characters.lia.expression).toBe('smile');

  await button(page, 'Veterinário').click();
  await drag(page, 720, 2, 100, 260, 170, 315);
  expect((await world(page)).items['care-pet-treat'].placement).toEqual({ kind: 'removed' });
  expect((await world(page)).props['care-vet-bowl'].mode).toBe(1);

  await page.reload();
  expect((await world(page)).items['care-bandage'].placement).toEqual({ kind: 'removed' });
  expect((await world(page)).items['care-pet-treat'].placement).toEqual({ kind: 'removed' });
  expect((await world(page)).characters.lia.expression).toBe('smile');
  expect((await world(page)).props['care-vet-bowl'].mode).toBe(1);

  await button(page, 'Veterinário').click();
  await tapScene(page, 720, 2, 170, 315);
  expect((await world(page)).props['care-vet-bowl'].mode).toBe(0);
  expect((await world(page)).items['care-pet-treat'].placement).toEqual({ kind: 'removed' });
});
