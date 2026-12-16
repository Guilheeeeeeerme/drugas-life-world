using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace Drugas.Domain
{
    public static class Gifts
    {
        public const int PackageTaps = 3;
        public static readonly string[] Catalog = { "handheld-console", "plush", "crown", "toy-camera", "toy-scooter", "dino-costume", "mascot" };

        static string NextGift(WorldState world) => Catalog.FirstOrDefault(id => !world.Gifts.ClaimedGiftIds.Contains(id));

        public static (string id, GiftPackage gift)? PendingGiftPackage(WorldState world)
        {
            foreach (var (id, gift) in world.Gifts.Packages)
                if (gift.TapsRemaining > 0)
                    return (id, gift);
            return null;
        }

        public static string GiftDay(WorldState world, string today)
        {
            if (world.Gifts.DayOffset == 0) return today;
            var date = DateTime.ParseExact(today, "yyyy-MM-dd", CultureInfo.InvariantCulture);
            return date.AddDays(world.Gifts.DayOffset).ToString("yyyy-MM-dd");
        }

        public static WorldState AdvanceGiftDay(WorldState world, int days = 1)
        {
            if (days <= 0 || world.Gifts.DayOffset + days < 0) return world;
            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = world.Characters,
                Items = world.Items,
                Props = world.Props,
                Decor = world.Decor,
                Secrets = world.Secrets,
                Gifts = new GiftState
                {
                    ClaimedGiftIds = world.Gifts.ClaimedGiftIds,
                    LastClaimDay = world.Gifts.LastClaimDay,
                    DayOffset = world.Gifts.DayOffset + days,
                    Packages = world.Gifts.Packages,
                },
            };
        }

        public static bool GiftAvailable(WorldState world, string today)
        {
            var last = world.Gifts.LastClaimDay;
            var effective = GiftDay(world, today);
            var pending = PendingGiftPackage(world);
            return (string.IsNullOrEmpty(last) || string.CompareOrdinal(last, effective) < 0)
                && pending == null
                && NextGift(world) != null;
        }

        public static WorldState ClaimGift(WorldState world, string today)
        {
            if (!GiftAvailable(world, today)) return world;
            var gift = NextGift(world);
            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = world.Characters,
                Items = world.Items,
                Props = world.Props,
                Decor = world.Decor,
                Secrets = world.Secrets,
                Gifts = new GiftState
                {
                    ClaimedGiftIds = new List<string>(world.Gifts.ClaimedGiftIds) { gift },
                    LastClaimDay = GiftDay(world, today),
                    DayOffset = world.Gifts.DayOffset,
                    Packages = new Dictionary<string, GiftPackage>(world.Gifts.Packages)
                    {
                        [$"post-package-{gift}"] = new GiftPackage { GiftId = gift, TapsRemaining = PackageTaps },
                    },
                },
            };
        }

        public static WorldState TapGift(WorldState world, string packageId)
        {
            if (!world.Gifts.Packages.TryGetValue(packageId, out var package) || package.TapsRemaining == 0) return world;
            var gifts = new GiftState
            {
                ClaimedGiftIds = world.Gifts.ClaimedGiftIds,
                LastClaimDay = world.Gifts.LastClaimDay,
                DayOffset = world.Gifts.DayOffset,
                Packages = new Dictionary<string, GiftPackage>(world.Gifts.Packages)
                {
                    [packageId] = new GiftPackage { GiftId = package.GiftId, TapsRemaining = package.TapsRemaining - 1 },
                },
            };
            var next = new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = world.Characters,
                Items = world.Items,
                Props = world.Props,
                Decor = world.Decor,
                Secrets = world.Secrets,
                Gifts = gifts,
            };
            return package.TapsRemaining - 1 == 0 ? ReconcileGiftItems(next) : next;
        }

        public static WorldState ReconcileGiftItems(WorldState world)
        {
            var pending = new HashSet<string>(world.Gifts.Packages.Values.Where(package => package.TapsRemaining > 0).Select(package => package.GiftId));
            var items = new Dictionary<string, WorldItem>(world.Items);
            var changed = false;
            for (var index = 0; index < Catalog.Length; index++)
            {
                var gift = Catalog[index];
                var itemId = $"post-gift-{gift}";
                if (!world.Gifts.ClaimedGiftIds.Contains(gift) || pending.Contains(gift) || items.ContainsKey(itemId)) continue;
                items[itemId] = new WorldItem
                {
                    Id = itemId,
                    Kind = gift,
                    Placement = Placement.Surface("post", "mailroom", index < 4 ? "shelf-upper" : "shelf-lower", 34 + index % 4 * 67, 0),
                };
                changed = true;
            }
            return changed ? world.WithItems(items) : world;
        }
    }
}
