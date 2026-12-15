import { expect, test, type Page } from '@playwright/test';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, timezoneId: 'America/Sao_Paulo' });

function readWorld(page: Page): Promise<WorldState> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
}

async function project(page: Page, x: number, y: number) {
  const canvas = page.locator('.scene-stage canvas');
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  const scale = Math.min(box.width / 360, box.height / 500);
  return {
    x: Math.round(box.x + (box.width - 360 * scale) / 2 + x * scale),
    y: Math.round(box.y + (box.height - 500 * scale) / 2 + y * scale),
  };
}

test('reopens_same_pending_package_after_reload', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const post = button('Correio');
  const packageControl = button('Abrir caixa de presente');
  const tapAt = async (x: number, y: number) => {
    const point = await project(page, x, y);
    await page.touchscreen.tap(point.x, point.y);
  };

  // UTC is already the next day, while the player is still on December 14.
  await page.clock.setFixedTime(new Date('2026-12-15T02:45:00Z'));
  await page.goto('./');
  await button('Jogar').tap();
  await expect(post).toHaveAccessibleDescription('Presente disponível');
  await post.tap();
  await expect(packageControl).toBeHidden();
  await tapAt(300, 252);
  await expect(packageControl).toBeVisible();
  await tapAt(182, 261);
  const claimed = (await readWorld(page)).gifts;
  expect(claimed.claimedGiftIds).toEqual(['handheld-console']);
  expect(claimed.lastClaimDay).toBe('2026-12-14');
  const [packageId] = Object.keys(claimed.packages);
  expect(claimed.packages[packageId].tapsRemaining).toBe(2);

  await page.clock.setFixedTime(new Date('2026-12-15T03:15:00Z'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Correio' })).toBeVisible();
  await expect(packageControl).toBeVisible();
  await tapAt(300, 252);
  expect((await readWorld(page)).gifts).toEqual(claimed);
  await button('Voltar ao mapa').tap();
  await expect(post).toHaveAccessibleDescription('');
  await button('Restaurar').tap();
  await button('Restaurar mundo').tap();
  await expect.poll(async () => (await readWorld(page)).gifts).toEqual(claimed);
  await post.tap();
  await tapAt(182, 261);
  expect((await readWorld(page)).gifts.packages[packageId].tapsRemaining).toBe(1);
  await tapAt(182, 261);
  await expect(packageControl).toBeHidden();
  await tapAt(182, 261);
  expect((await readWorld(page)).gifts.packages[packageId].tapsRemaining).toBe(0);

  const giftId = 'post-gift-handheld-console';
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  const drag = async (x: number, y: number, targetX: number, targetY: number) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await project(page, x, y)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [await project(page, targetX, targetY)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await drag(63, 126, 139, 386);
  expect((await readWorld(page)).items[giftId].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
  await button('Voltar ao mapa').tap();
  await expect(post).toHaveAccessibleDescription('Presente disponível');
  await button('Mercadinho').tap();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  await drag(139, 397, 290, 441);
  expect((await readWorld(page)).items[giftId].placement).toMatchObject({ kind: 'surface', building: 'market' });
  const movedGift = (await readWorld(page)).items[giftId];
  await button('Voltar ao mapa').tap();
  await button('Restaurar').tap();
  await button('Restaurar mundo').tap();
  await expect.poll(async () => (await readWorld(page)).items[giftId]).toEqual(movedGift);
  await post.tap();
  await button('Puxar alavanca').press('Enter');
  await expect(packageControl).toBeVisible();
  expect((await readWorld(page)).gifts.claimedGiftIds).toEqual(['handheld-console', 'plush']);
});
