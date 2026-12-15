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

test('school board locker and foam lab work through touch and persist', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Jogar').tap();
  await button(page, 'Escola').tap();
  await expect(button(page, 'Sala de aula')).toHaveAttribute('aria-pressed', 'true');

  for (const mode of [1, 2, 3, 0]) {
    await tapScene(page, 0, 0, 150, 120);
    await expect.poll(async () => (await world(page)).props['school-classroom-board'].mode).toBe(mode);
  }

  await button(page, 'Gaveta de personagens').tap();
  await button(page, 'Lia').tap();
  await drag(page, 0, 0, 100, 371, 139, 386);
  expect((await world(page)).items['school-chalk'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });

  await button(page, 'Armários').click();
  await button(page, 'Lia').click();
  expect((await world(page)).characters.lia.placement).toMatchObject({ roomId: 'lockers' });
  await tapScene(page, 360, 1, 100, 200);
  await expect(button(page, 'Armário da escola')).toHaveAttribute('aria-expanded', 'true');
  await drag(page, 360, 1, 139, 386, 100, 210);
  expect((await world(page)).items['school-chalk'].placement).toMatchObject({ kind: 'container', containerId: 'school-lockers-locker' });

  await tapScene(page, 360, 1, 50, 230);
  await expect(button(page, 'Armário da escola')).toHaveAttribute('aria-expanded', 'false');
  await tapScene(page, 360, 1, 50, 230);
  await expect(button(page, 'Armário da escola')).toHaveAttribute('aria-expanded', 'true');
  expect((await world(page)).items['school-chalk'].placement).toMatchObject({ kind: 'container', containerId: 'school-lockers-locker' });

  await button(page, 'Laboratório').click();
  await drag(page, 720, 2, 60, 260, 90, 245);
  expect((await world(page)).items['school-foam-blue'].placement).toMatchObject({ kind: 'container', containerId: 'school-lab-mixer' });
  await drag(page, 720, 2, 140, 260, 90, 245);
  expect((await world(page)).items['school-foam-yellow'].placement).toMatchObject({ kind: 'container', containerId: 'school-lab-mixer' });
  await tapScene(page, 720, 2, 90, 250);
  expect(Object.values((await world(page)).items).find(({ kind }) => kind === 'foam-green')).toBeDefined();
  expect((await world(page)).props['school-lab-mixer'].mode).toBe(1);

  await page.reload();
  expect(Object.values((await world(page)).items).find(({ kind }) => kind === 'foam-green')).toBeDefined();
  expect((await world(page)).items['school-chalk'].placement).toMatchObject({ kind: 'container', containerId: 'school-lockers-locker' });
});
