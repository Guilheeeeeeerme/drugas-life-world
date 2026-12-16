using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public static class Interactions
    {
        static readonly Dictionary<string, string> WearSlots = new()
        {
            ["backpack"] = "torso", ["cap"] = "head", ["beret"] = "head", ["glasses"] = "face",
            ["jacket"] = "torso", ["shoes"] = "feet", ["crown"] = "head", ["chef-hat"] = "head",
            ["dino-costume"] = "torso", ["superhero-cape"] = "torso", ["gala-dress"] = "torso",
            ["clothes"] = "torso", ["clean-clothes"] = "torso",
            ["petal-dress"] = "torso", ["sky-shirt"] = "torso", ["sage-overall"] = "torso",
            ["sun-jacket"] = "torso", ["lavender-cape"] = "torso", ["berry-dress"] = "torso",
            ["star-tiara"] = "head", ["moon-crown"] = "head", ["mint-hat"] = "head", ["peach-bow"] = "head",
            ["rose-glasses"] = "face", ["blue-mask"] = "face",
            ["cream-boots"] = "feet", ["red-shoes"] = "feet", ["lilac-slippers"] = "feet",
        };

        static readonly Dictionary<string, string> DyeValues = new()
        {
            ["peach"] = "e8a383", ["rose"] = "e884a5", ["lilac"] = "b491dc",
            ["blue"] = "79abd6", ["mint"] = "75bd9d", ["teal"] = "4a9fa2",
        };

        static readonly string[] CutOptions =
        {
            "buns", "curls", "bob", "sweep", "puffs", "crop", "braids", "pony", "waves", "page", "tuft", "bald",
        };

        static readonly HashSet<string> Drinks = new() { "foamy-coffee", "hot-chocolate", "smoothie", "milk" };
        static readonly HashSet<string> Foods = new()
        {
            "apple", "banana", "bread", "cheese", "strawberry", "tomato", "hot-sandwich", "hamburger", "complete-sandwich",
            "cooked-pasta", "pizza", "pizza-slice", "gold-cake", "decorated-cake", "strawberry-cake", "fried-egg", "hot-dog",
        };

        static readonly (string id, string kind, string surface, float x)[] ShelfStock =
        {
            ("market-bread", "bread", "middle-shelf", 42), ("market-cheese", "cheese", "middle-shelf", 94),
            ("market-egg", "egg", "middle-shelf", 160), ("market-apple", "apple", "upper-shelf", 27),
            ("market-apple-2", "apple", "upper-shelf", 65), ("market-banana", "banana", "upper-shelf", 109),
            ("market-strawberry", "strawberry", "lower-shelf", 23), ("market-tomato", "tomato", "lower-shelf", 57),
            ("market-milk", "milk", "lower-shelf", 94), ("market-pasta", "pasta", "pantry-shelf", 17),
            ("market-flour", "flour", "pantry-shelf", 61), ("market-meat", "meat", "pantry-shelf", 105),
            ("market-sausage", "sausage", "pantry-shelf", 150), ("market-soap", "soap", "pantry-shelf", 192),
        };

        public static string WearSlotFor(string kind) =>
            WearSlots.TryGetValue(kind, out var slot) ? slot : null;

        public static Dictionary<string, WorldItem> Equipment(WorldState world, string characterId)
        {
            var slots = new Dictionary<string, WorldItem>();
            foreach (var item in world.Items.Values)
            {
                var placement = item.Placement;
                if (placement == null) continue;
                if ((placement.Kind == "worn" || placement.Kind == "hand") && placement.CharacterId == characterId)
                    slots[placement.Slot] = item;
            }

            return slots;
        }

        static WorldState WithProp(WorldState world, string id, PropState prop) => new()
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

        static WorldState WithAppearance(WorldState world, Character avatar, Dictionary<string, string> appearance) =>
            world.WithCharacters(new Dictionary<string, Character>(world.Characters)
            {
                [avatar.Id] = avatar with { Appearance = appearance },
            });

        public static WorldState CompleteTimedProps(WorldState world, double now = 0)
        {
            var next = world;
            foreach (var (id, prop) in world.Props)
            {
                if (prop.Until == null || now < prop.Until.Value) continue;
                var mode = prop.Kind == "microwave" ? 2L : 0L;
                next = WithProp(next, id, prop with { Mode = mode, Until = null });
            }

            return next;
        }

        static WorldState RestockShelves(WorldState world)
        {
            var items = new Dictionary<string, WorldItem>(world.Items);
            var changed = false;
            foreach (var stock in ShelfStock)
            {
                var present = world.Items.Values.Any(item =>
                    item.Kind == stock.kind
                    && (item.Id == stock.id || item.Id.StartsWith(stock.id + "-stock-"))
                    && item.Placement?.Kind == "surface"
                    && item.Placement.Building == "market"
                    && item.Placement.RoomId == "shop"
                    && item.Placement.SurfaceId == stock.surface
                    && MathF.Abs(item.Placement.X - stock.x) < 12);
                if (present) continue;
                var id = AvailableId(items, stock.id + "-stock-1");
                items[id] = new WorldItem
                {
                    Id = id,
                    Kind = stock.kind,
                    Placement = Placement.Surface("market", "shop", stock.surface, stock.x, 0),
                };
                changed = true;
            }

            return changed ? world.WithItems(items) : world;
        }

        static WorldState MoveBelt(WorldState world)
        {
            var items = new Dictionary<string, WorldItem>(world.Items);
            foreach (var (id, item) in world.Items)
            {
                if (item.Placement?.Kind != "surface"
                    || item.Placement.Building != "market"
                    || item.Placement.RoomId != "shop"
                    || item.Placement.SurfaceId != "checkout"
                    || item.Kind == "play-money")
                    continue;
                items[id] = new WorldItem
                {
                    Id = item.Id,
                    Kind = item.Kind,
                    Placement = item.Placement with { X = item.Placement.X < 83 ? Math.Min(98, item.Placement.X + 34) : 15 },
                };
            }

            return world.WithItems(items);
        }

        public static WorldState ActivateProp(WorldState world, string propId, double now = 0)
        {
            if (!world.Props.TryGetValue(propId, out var prop)) return world;
            if (Secrets.IsDiscoveryProp(propId))
                return Secrets.PropTapped(world, propId, now);

            if (prop.Kind is "microwave" or "flush")
            {
                if (prop.Until != null && now < prop.Until.Value) return world;
                return WithProp(world, propId, prop with { Mode = 1, Until = now + (prop.Kind == "microwave" ? 3000 : 1200) });
            }

            if (prop.Kind == "elevator")
                return WithProp(world, propId, prop with { Mode = prop.Mode == 1 ? 0 : 1 });
            if (prop.Kind == "school-board")
                return WithProp(world, propId, prop with { Mode = ((prop.Mode ?? 0) + 1) % 4 });
            if (prop.Kind == "foam-mixer")
            {
                var next = Recipes.PrepareRecipe(world, propId);
                return next == world ? world : WithProp(next, propId, next.Props[propId] with { Mode = 1 });
            }
            if (prop.Kind == "care-bell")
                return WithProp(world, propId, prop with { Mode = prop.Mode == 1 ? 0 : 1 });
            if (prop.Kind == "vet-bowl")
                return prop.Mode == 1 ? WithProp(world, propId, prop with { Mode = 0 }) : world;

            // Stub toys (slice-approved, no meters/no fail): tap-to-toggle only.
            if (prop.Kind == "beach-ball")
                return WithProp(world, propId, prop with { Mode = prop.Mode == 1 ? 0 : 1 });
            if (prop.Kind == "farm-plot")
                return WithProp(world, propId, prop with { Mode = ((prop.Mode ?? 0) + 1) % 3 });

            if (prop.Kind == "oven" && prop.Open == true)
            {
                var next = Recipes.PrepareRecipe(world, propId);
                if (next != world) return next;
            }
            if (prop.Kind == "oven" && prop.Open == false)
            {
                var opened = WithProp(world, propId, prop with { Open = true });
                return Recipes.PrepareRecipe(opened, propId);
            }
            if (prop.Kind == "oven" && prop.Open == true)
                return WithProp(world, propId, prop with { Open = false });

            if (prop.Open != null)
                return WithProp(world, propId, prop with { Open = !prop.Open });
            if (prop.Kind == "restock") return RestockShelves(world);
            if (prop.Kind == "register") return WithProp(MoveBelt(world), propId, prop with { Mode = ((prop.Mode ?? 0) + 1) % 2 });
            if (prop.Kind == "scanner")
            {
                var product = world.Items.Values.FirstOrDefault(item =>
                    item.Kind != "play-money"
                    && item.Placement?.Kind == "surface"
                    && item.Placement.Building == "market"
                    && item.Placement.RoomId == "shop"
                    && item.Placement.SurfaceId == "checkout"
                    && item.Placement.X >= 60);
                return product == null ? world : WithProp(world, propId, prop with { Mode = 1, Until = now + 700 });
            }
            if (prop.Kind is "screen" or "light" or "lamp" or "speaker" or "water" or "day-night" or "picture" or "plant" or "color-button")
                return WithProp(world, propId, prop with { Mode = ((prop.Mode ?? 0) + 1) % (prop.Kind == "screen" ? 4 : 2) });

            return Recipes.PrepareRecipe(world, propId);
        }

        static (float first, float second) SlicePositions(float x, float width, float origin = 0)
        {
            var inset = Math.Min(18, width / 4);
            var left = origin + inset;
            var right = origin + width - inset;
            var gap = Math.Min(28, right - left);
            var first = Math.Min(right, Math.Max(left, x));
            return (first, first + gap <= right ? first + gap : Math.Max(left, first - gap));
        }

        public static WorldState SlicePizza(WorldState world, string itemId, float? supportWidth = null)
        {
            if (!world.Items.TryGetValue(itemId, out var item)
                || item.Kind != "pizza"
                || item.Placement?.Kind is "removed" or "worn")
                return world;
            var placement = item.Placement;
            var items = new Dictionary<string, WorldItem>(world.Items)
            {
                [itemId] = new WorldItem { Id = item.Id, Kind = "pizza-slice", Placement = placement },
            };
            var id = AvailableId(items, itemId + "-slice");
            if (placement.Kind == "hand")
            {
                if (!world.Characters.TryGetValue(placement.CharacterId, out var avatar)
                    || avatar.Placement?.Kind != "room")
                    return world;
                var location = avatar.Placement;
                var (left, right) = SlicePositions(location.X, 360);
                items[id] = new WorldItem
                {
                    Id = id,
                    Kind = "pizza-slice",
                    Placement = Placement.Surface(location.Building, location.RoomId, "floor", right, Math.Max(16, location.Y - Characters.FloorHeight(location.Building, location.RoomId))),
                };
                return Secrets.CharacterChanged(world.WithItems(items), avatar.Id);
            }

            var fixedContainer = placement.Kind == "container";
            var portable = fixedContainer && world.Items.ContainsKey(placement.ContainerId);
            var width = supportWidth ?? (portable ? 56f : fixedContainer ? 58f : 360f);
            var (first, second) = SlicePositions(placement.X, width, portable ? -28 : 0);
            items[itemId] = new WorldItem { Id = item.Id, Kind = "pizza-slice", Placement = placement with { X = first } };
            items[id] = new WorldItem { Id = id, Kind = "pizza-slice", Placement = Placement.Removed() };
            var split = world.WithItems(items);
            var placed = DropRules.ResolveDrop(split, id, placement with { X = second });
            if (placed != split) return placed;
            if (!fixedContainer) return world;
            return placement.ContainerId == WorldIds.FridgeId
                ? DropRules.ResolveDrop(split, id, Placement.Surface("apartment", "kitchen", "floor", 311, 28))
                : world;
        }

        public static WorldState BlowDry(WorldState world, string characterId)
        {
            if (!world.Characters.TryGetValue(characterId, out var avatar)) return world;
            var appearance = new Dictionary<string, string>(avatar.Appearance);
            if (appearance.ContainsKey("combed")) appearance.Remove("combed");
            else appearance["combed"] = "true";
            return WithAppearance(world, avatar, appearance);
        }

        public static WorldState SetHairDye(WorldState world, string id, string dyeId)
        {
            if (!world.Characters.TryGetValue(id, out var avatar)) return world;
            var appearance = new Dictionary<string, string>(avatar.Appearance);
            if (dyeId != null)
            {
                if (!DyeValues.TryGetValue(dyeId, out var value)) return world;
                if (appearance.GetValueOrDefault("dye") == value) return world;
                appearance["dye"] = value;
            }
            else
            {
                appearance.Remove("dye");
            }
            return WithAppearance(world, avatar, appearance);
        }

        public static WorldState? ApplySalonItem(WorldState world, string characterId, string itemId)
        {
            if (!world.Characters.TryGetValue(characterId, out var avatar)
                || avatar.Placement?.Kind != "room"
                || avatar.Placement.Building != "salon"
                || !world.Items.TryGetValue(itemId, out var item)
                || item.Placement?.Kind == "removed")
                return null;

            var kind = item.Kind;
            if (kind.StartsWith("dye-"))
                return SetHairDye(world, characterId, kind[4..]);

            var appearance = new Dictionary<string, string>(avatar.Appearance);
            switch (kind)
            {
                case "scissors":
                    var index = Array.IndexOf(CutOptions, appearance.GetValueOrDefault("style", appearance.GetValueOrDefault("cut")));
                    appearance["style"] = CutOptions[(index + 1) % CutOptions.Length];
                    appearance.Remove("combed");
                    break;
                case "comb":
                    appearance["combed"] = "on";
                    break;
                case "shine":
                    if (appearance.GetValueOrDefault("shine") == "on") return world;
                    appearance["shine"] = "on";
                    return Secrets.CharacterChanged(WithAppearance(world, avatar, appearance), characterId);
                case "facial":
                    appearance["facial"] = "on";
                    break;
                default:
                    return null;
            }

            return WithAppearance(world, avatar, appearance);
        }

        public static WorldState UseSalonStation(WorldState world, string id)
        {
            var station = Characters.SalonStations.FirstOrDefault(entry => entry.Id == id);
            if (station == null || !world.Props.ContainsKey(id)) return world;

            var customer = world.Characters.Values
                .Where(avatar => avatar.Placement?.Kind == "room"
                    && avatar.Placement.Building == "salon"
                    && avatar.Placement.RoomId == station.RoomId)
                .Select(avatar => new { Avatar = avatar, Distance = (float)Math.Sqrt((avatar.Placement.X - station.X) * (avatar.Placement.X - station.X) + (avatar.Placement.Y - station.Y) * (avatar.Placement.Y - station.Y)) })
                .OrderBy(entry => entry.Distance)
                .Select(entry => (avatar: entry.Avatar, entry.Distance))
                .FirstOrDefault(entry => entry.avatar.Pose == station.Pose && entry.Distance == 0)
                .avatar
                ?? world.Characters.Values.FirstOrDefault(avatar => avatar.Placement?.Kind == "room"
                    && avatar.Placement.Building == "salon"
                    && avatar.Placement.RoomId == station.RoomId
                    && avatar.Pose == "standing");
            if (customer == null) return world;

            var placed = customer.Pose == station.Pose && customer.Placement.X == station.X && customer.Placement.Y == station.Y
                ? world
                : Characters.PlaceCharacter(world, customer.Id, CharacterPlacement.Room("salon", station.RoomId, station.X, station.Y));
            if (id != "salon-wash") return placed;

            var washed = SetHairDye(placed, customer.Id, null);
            var avatar = washed.Characters[customer.Id];
            if (!avatar.Appearance.ContainsKey("shine") && !avatar.Appearance.ContainsKey("facial"))
                return washed;
            var appearance = new Dictionary<string, string>(avatar.Appearance);
            appearance.Remove("shine");
            appearance.Remove("facial");
            return WithAppearance(washed, avatar, appearance);
        }

        public static WorldState EquipItem(WorldState world, string characterId, string itemId, string slot)
        {
            if (!world.Characters.TryGetValue(characterId, out var character)
                || character.Placement?.Kind != "room"
                || !world.Items.TryGetValue(itemId, out var item)
                || item.Placement?.Kind == "removed")
                return world;

            var hand = slot is "left" or "right";
            if (!hand && WearSlotFor(item.Kind) != slot)
                return world;

            var target = hand ? Placement.Hand(characterId, slot) : Placement.Worn(characterId, slot);
            var equipment = Equipment(world, characterId);
            if (equipment.TryGetValue(slot, out var previous) && previous.Id == itemId)
                return world;

            if (previous == null)
            {
                var equipped = DropRules.ResolveDrop(world, itemId, target);
                return equipped == world ? world : Secrets.CharacterChanged(equipped, characterId);
            }

            var cp = character.Placement;
            var offset = slot == "left" ? -43f : 43f;
            var floor = Placement.Surface(
                cp.Building,
                cp.RoomId,
                "floor",
                Math.Min(339, Math.Max(21, cp.X + offset)),
                Math.Max(15, cp.Y + 13 - Characters.FloorHeight(cp.Building, cp.RoomId)));
            var cleared = DropRules.ResolveDrop(world, previous.Id, floor);
            var result = DropRules.ResolveDrop(cleared, itemId, target);
            return result == cleared ? world : Secrets.CharacterChanged(result, characterId);
        }

        public static WorldState GiveItem(WorldState world, string characterId, string itemId)
        {
            var equipment = Equipment(world, characterId);
            equipment.TryGetValue("left", out var left);
            equipment.TryGetValue("right", out var right);
            var slot = left?.Id == itemId ? "left" : right?.Id == itemId || left != null ? "right" : "left";
            return EquipItem(world, characterId, itemId, slot);
        }

        public static WorldState ConsumeItem(WorldState world, string characterId, string itemId)
        {
            if (!world.Characters.TryGetValue(characterId, out var character)
                || character.Placement?.Kind != "room"
                || !world.Items.TryGetValue(itemId, out var item)
                || item.Placement?.Kind == "removed")
                return world;

            WorldItem replacement;
            if (Drinks.Contains(item.Kind))
                replacement = new WorldItem { Id = item.Id, Kind = "mug", Placement = item.Placement };
            else if (item.Kind == "banana")
                replacement = new WorldItem { Id = item.Id, Kind = "banana-peel", Placement = item.Placement };
            else if (Foods.Contains(item.Kind))
                replacement = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = Placement.Removed() };
            else
                return world;

            var items = new Dictionary<string, WorldItem>(world.Items) { [itemId] = replacement };
            return world.WithItems(items);
        }

        static string AvailableId(Dictionary<string, WorldItem> items, string baseId)
        {
            var id = baseId;
            var suffix = 2;
            while (items.ContainsKey(id)) id = $"{baseId}-{suffix++}";
            return id;
        }
    }
}
