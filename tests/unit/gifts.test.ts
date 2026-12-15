import { expect, it } from 'vitest';
import { advanceGiftDay, claimGift, giftAvailable, localDay, reconcileGiftItems, tapGift } from '../../src/world/gifts';
import { createInitialWorld } from '../../src/world/initial';
import { restoreWorld } from '../../src/world/restore';
import type { LocalDay, WorldState } from '../../src/world/types';

const days: LocalDay[] = [
  '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
  '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21',
];

function openPackage(world: WorldState, id: string): WorldState {
  return tapGift(tapGift(tapGift(world, id), id), id);
}

it('only_one_package_per_local_day', () => {
  const initial = createInitialWorld();
  expect(localDay(new Date(2027, 0, 2, 23, 59))).toBe('2027-01-02');
  expect(giftAvailable(initial, days[0])).toBe(true);
  const claimed = claimGift(initial, days[0]);
  const [id] = Object.keys(claimed.gifts.packages);
  expect(claimGift(claimed, days[0])).toBe(claimed);
  expect(claimGift(claimed, days[1])).toBe(claimed);
  const opened = openPackage(claimed, id);
  expect(claimGift(opened, days[0])).toBe(opened);
  expect(giftAvailable(opened, days[1])).toBe(true);
  expect(claimGift(opened, days[1]).gifts.claimedGiftIds).toHaveLength(2);
});

it('third_tap_reveals_exactly_one_gift', () => {
  const initial = createInitialWorld();
  const claimed = claimGift(initial, days[0]);
  const [id] = Object.keys(claimed.gifts.packages);
  expect(claimed.gifts.packages[id].tapsRemaining).toBe(3);
  const oneTap = tapGift(claimed, id);
  expect(oneTap.gifts.packages[id].tapsRemaining).toBe(2);
  const twoTaps = tapGift(oneTap, id);
  expect(twoTaps.gifts.packages[id].tapsRemaining).toBe(1);
  expect(twoTaps.items).toEqual(initial.items);
  expect(tapGift(twoTaps, 'missing')).toBe(twoTaps);
  const opened = tapGift(twoTaps, id);
  expect(opened.gifts.packages[id].tapsRemaining).toBe(0);
  const released = Object.values(opened.items).filter(({ id: itemId }) => !Object.hasOwn(initial.items, itemId));
  expect(released).toEqual([expect.objectContaining({
    id: 'post-gift-handheld-console',
    placement: expect.objectContaining({ kind: 'surface', building: 'post', surfaceId: 'shelf-upper' }),
  })]);
  expect(tapGift(opened, id)).toBe(opened);
});

it('queue_exhausts_after_seven_claims', () => {
  let world = createInitialWorld();
  for (const day of days.slice(0, 7)) {
    expect(giftAvailable(world, day)).toBe(true);
    world = claimGift(world, day);
    const [id] = Object.keys(world.gifts.packages).filter((key) => world.gifts.packages[key].tapsRemaining > 0);
    world = openPackage(world, id);
  }
  expect(world.gifts.claimedGiftIds).toEqual([
    'handheld-console', 'plush', 'crown', 'toy-camera', 'toy-scooter', 'dino-costume', 'mascot',
  ]);
  expect(Object.keys(world.items).filter((id) => id.startsWith('post-gift-'))).toHaveLength(7);
  expect(giftAvailable(world, days[7])).toBe(false);
  expect(claimGift(world, days[7])).toBe(world);
});

it('restoration keeps an opened gift and the exact pending package progress', () => {
  const firstClaim = claimGift(createInitialWorld(), days[0]);
  const [firstPackageId] = Object.keys(firstClaim.gifts.packages);
  const opened = openPackage(firstClaim, firstPackageId);
  const giftId = 'post-gift-handheld-console';
  const moved: WorldState = {
    ...opened,
    items: { ...opened.items, [giftId]: { ...opened.items[giftId], placement: { kind: 'hand', characterId: 'lia', slot: 'left' } } },
  };
  const secondClaim = claimGift(moved, days[1]);
  const [, secondPackageId] = Object.keys(secondClaim.gifts.packages);
  const pending = tapGift(secondClaim, secondPackageId);
  const restored = restoreWorld(pending);

  expect(restored.gifts).toEqual(pending.gifts);
  expect(restored.items[giftId]).toEqual(moved.items[giftId]);
  expect(restored.items['post-gift-plush']).toBeUndefined();
  expect(claimGift(restored, days[2])).toBe(restored);
  expect(tapGift(tapGift(restored, secondPackageId), secondPackageId).items['post-gift-plush']).toBeDefined();
});

it('advance_day_uses_the_player_offset_without_changing_the_wall_clock_and_pending_packages_still_block', () => {
  const initial = createInitialWorld();
  const first = claimGift(initial, days[0]);
  const [packageId] = Object.keys(first.gifts.packages);
  const pendingAdvance = advanceGiftDay(first);
  expect(pendingAdvance.gifts.dayOffset).toBe(1);
  expect(giftAvailable(pendingAdvance, days[0])).toBe(false);
  expect(pendingAdvance.gifts.packages[packageId]).toEqual(first.gifts.packages[packageId]);

  const opened = openPackage(first, packageId);
  const advanced = advanceGiftDay(opened);
  expect(giftAvailable(advanced, days[0])).toBe(true);
  const second = claimGift(advanced, days[0]);
  expect(second.gifts.lastClaimDay).toBe(days[1]);
  expect(second.gifts.claimedGiftIds).toEqual(['handheld-console', 'plush']);
  expect(advanceGiftDay(second, 0)).toBe(second);
  expect(advanceGiftDay(second, -1)).toBe(second);
});

it('hydrates missing legacy gift items without changing their saved placements', () => {
  const initial = createInitialWorld();
  const legacy: WorldState = {
    ...initial,
    gifts: { claimedGiftIds: ['crown', 'toy-camera'], packages: {}, lastClaimDay: days[0], dayOffset: 0 },
    items: {
      ...initial.items,
      'post-gift-crown': { id: 'post-gift-crown', kind: 'crown', placement: { kind: 'worn', characterId: 'lia', slot: 'head' } },
    },
  };
  const hydrated = reconcileGiftItems(legacy);
  expect(hydrated.items['post-gift-crown']).toEqual(legacy.items['post-gift-crown']);
  expect(hydrated.items['post-gift-toy-camera'].placement).toMatchObject({ kind: 'surface', building: 'post' });
  expect(reconcileGiftItems(hydrated)).toBe(hydrated);
});
