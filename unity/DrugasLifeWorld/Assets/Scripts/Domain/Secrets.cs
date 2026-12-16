using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public static class Secrets
    {
        public const string SafeId = "apartment-secret-safe";
        public const string GoldKeyId = "apartment-secret-key";
        public const string BalloonButtonId = "market-secret-balloons";
        public const string MarketCompartmentId = "market-secret-compartment";
        public const double BalloonMilliseconds = 1550;

        public static readonly string[] DiscoveryKeys = { "safe", "market", "salon", "combo" };
        public static readonly string[] MarketColorIds = { "market-blue", "market-yellow", "market-red" };
        public const string PictureId = "apartment-kitchen-picture";
        public const string BedroomPotId = "apartment-bedroom-plant";
        public const string MarketPlantId = "market-plant";
        public const string SalonDiscoveryId = "salon-secret-gala";
        public const string ComboDiscoveryId = "secret-controller-pizza";

        public static bool IsDiscoveryProp(string propId) => new[]
        {
            PictureId, BedroomPotId, SafeId, MarketPlantId, BalloonButtonId, MarketCompartmentId,
        }.Contains(propId) || MarketColorIds.Contains(propId);

        static WorldState Updated(WorldState world, string id, PropState prop) => new()
        {
            Screen = world.Screen,
            SoundEnabled = world.SoundEnabled,
            Characters = world.Characters,
            Items = world.Items,
            Props = new Dictionary<string, PropState>(world.Props) { [id] = prop },
            Decor = world.Decor,
            Secrets = world.Secrets,
            Gifts = world.Gifts,
        };

        static WorldState Reward(WorldState world, string discoveryId, WorldItem[] prizes)
        {
            var items = new Dictionary<string, WorldItem>(world.Items);
            foreach (var prize in prizes)
                if (!items.ContainsKey(prize.Id))
                    items[prize.Id] = prize;

            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = world.Characters,
                Items = items,
                Props = world.Props,
                Decor = world.Decor,
                Secrets = new Dictionary<string, bool>(world.Secrets) { [discoveryId] = true },
                Gifts = world.Gifts,
            };
        }

        static WorldItem FloorItem(string id, string kind, string building, string roomId, float x, float y) =>
            new() { Id = id, Kind = kind, Placement = Placement.Surface(building, roomId, "floor", x, y) };

        static WorldItem CompartmentItem(string id, string kind, string containerId, float x) =>
            new() { Id = id, Kind = kind, Placement = Placement.Container(containerId, x, 35) };

        static WorldState PressMarketColor(WorldState world, string propId)
        {
            if (!world.Props.TryGetValue(MarketCompartmentId, out var compartment)
                || world.Secrets.TryGetValue("market-secret-compartment", out var marketSecret) && marketSecret)
                return world;

            var sequence = MarketColorIds;
            var progress = compartment.Mode ?? 0;
            var next = propId == sequence[progress] ? progress + 1 : propId == sequence[0] ? 1 : 0;
            if (next == progress) return world;
            var complete = next == sequence.Length;
            var updated = Updated(world, MarketCompartmentId, compartment with { Mode = next, Open = complete });
            return complete
                ? Reward(updated, "market-secret-compartment", new[]
                {
                    CompartmentItem("secret-market-cake", "gold-cake", MarketCompartmentId, 25),
                    CompartmentItem("secret-market-hat", "chef-hat", MarketCompartmentId, 72),
                })
                : updated;
        }

        public static WorldState PropTapped(WorldState world, string propId, double now)
        {
            if (!world.Props.TryGetValue(propId, out var prop)) return world;

            if (world.Screen == "apartment")
            {
                if (propId == PictureId && prop.Mode != 1) return Updated(world, propId, prop with { Mode = 1 });
                if (propId == BedroomPotId && !world.Items.ContainsKey(GoldKeyId))
                {
                    var key = FloorItem(GoldKeyId, "gold-key", "apartment", "bedroom_main", 282, 45);
                    var items = new Dictionary<string, WorldItem>(world.Items) { [key.Id] = key };
                    return new WorldState
                    {
                        Screen = world.Screen,
                        SoundEnabled = world.SoundEnabled,
                        Characters = world.Characters,
                        Items = items,
                        Props = new Dictionary<string, PropState>(world.Props) { [propId] = prop with { Mode = 1 } },
                        Decor = world.Decor,
                        Secrets = world.Secrets,
                        Gifts = world.Gifts,
                    };
                }
            }

            if (world.Screen != "market") return world;
            if (propId == MarketPlantId && prop.Mode != 1) return Updated(world, propId, prop with { Mode = 1 });
            if (propId == BalloonButtonId
                && world.Props.TryGetValue(MarketPlantId, out var plant)
                && plant.Mode == 1
                && now >= (prop.Until ?? 0))
                return Updated(world, propId, prop with { Mode = 1, Until = now + BalloonMilliseconds });
            if (MarketColorIds.Contains(propId)) return PressMarketColor(world, propId);
            return world;
        }

        public static WorldState ItemDroppedOnProp(WorldState world, string propId, string itemId)
        {
            if (propId != SafeId || itemId != GoldKeyId
                || world.Screen != "apartment"
                || world.Props[PictureId]?.Mode != 1
                || world.Props[SafeId]?.Open != false
                || world.Secrets.TryGetValue("apartment-secret-safe", out var safeSecret) && safeSecret)
                return world;

            var key = world.Items[itemId];
            if (key?.Kind != "gold-key" || key.Placement?.Kind == "removed") return world;

            var unlocked = Updated(world, SafeId, world.Props[SafeId] with { Open = true });
            var items = new Dictionary<string, WorldItem>(unlocked.Items)
            {
                [itemId] = new WorldItem { Id = itemId, Kind = key.Kind, Placement = Placement.Removed() },
            };
            var withKey = new WorldState
            {
                Screen = unlocked.Screen,
                SoundEnabled = unlocked.SoundEnabled,
                Characters = unlocked.Characters,
                Items = items,
                Props = unlocked.Props,
                Decor = unlocked.Decor,
                Secrets = unlocked.Secrets,
                Gifts = unlocked.Gifts,
            };
            return Reward(withKey, "apartment-secret-safe", new[]
            {
                CompartmentItem("secret-safe-crown", "crown", SafeId, 19),
                CompartmentItem("secret-safe-diamond", "diamond", SafeId, 55),
                CompartmentItem("secret-safe-cape", "superhero-cape", SafeId, 92),
                FloorItem("secret-safe-pet", "mascot", "apartment", "kitchen", 67, 73),
            });
        }

        public static WorldState CharacterChanged(WorldState world, string characterId)
        {
            if (!world.Characters.TryGetValue(characterId, out var character)
                || character.Placement?.Kind != "room")
                return world;

            var location = character.Placement;
            var next = world;
            if (!next.Secrets.TryGetValue("salon-secret-gala", out var salonSecret) || !salonSecret)
            {
                var tiara = next.Items.GetValueOrDefault("salon-outfit-star-tiara");
                if (location.Building == "salon" && location.RoomId == "style"
                    && location.X == 74 && location.Y == 356
                    && character.Pose == "seated"
                    && character.Appearance.GetValueOrDefault("shine") == "on"
                    && tiara?.Kind == "star-tiara"
                    && tiara.Placement?.Kind == "worn"
                    && tiara.Placement.CharacterId == characterId
                    && tiara.Placement.Slot == "head")
                    next = Reward(next, "salon-secret-gala", new[]
                    {
                        FloorItem("secret-salon-dress", "gala-dress", "salon", "style", 126, 81),
                    });
            }

            if (!next.Secrets.TryGetValue("secret-controller-pizza", out var comboSecret) || !comboSecret)
            {
                var hands = next.Items.Values.Where(item =>
                    item.Placement?.Kind == "hand" && item.Placement.CharacterId == characterId).ToList();
                var controller = hands.FirstOrDefault(item => item.Kind == "game-controller");
                var slice = hands.FirstOrDefault(item => item.Kind == "pizza-slice");
                if (controller != null && slice != null
                    && controller.Placement.Slot != slice.Placement.Slot)
                    next = Reward(next, "secret-controller-pizza", new[]
                    {
                        FloorItem(
                            "secret-combo-pet",
                            "confetti-mascot",
                            location.Building,
                            location.RoomId,
                            location.X < 180 ? location.X + 58 : location.X - 58,
                            115),
                    });
            }

            return next;
        }

        public static bool IsMascot(string kind) => kind is "mascot" or "confetti-mascot";
    }
}
