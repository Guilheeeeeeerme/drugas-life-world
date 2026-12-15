using System.Collections.Generic;

namespace Drugas.Domain
{
    public static class Interactions
    {
        static readonly Dictionary<string, string> WearSlots = new()
        {
            ["backpack"] = "torso",
            ["cap"] = "head",
            ["beret"] = "head",
            ["glasses"] = "face",
            ["jacket"] = "torso",
            ["shoes"] = "feet",
        };

        static readonly HashSet<string> Drinks = new()
        {
            "foamy-coffee", "hot-chocolate", "smoothie", "milk",
        };

        static readonly HashSet<string> Foods = new()
        {
            "apple", "banana", "bread", "cheese", "strawberry", "tomato", "hot-sandwich", "hamburger", "complete-sandwich",
            "cooked-pasta", "pizza", "pizza-slice", "decorated-cake", "strawberry-cake", "fried-egg", "hot-dog",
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
                return DropRules.ResolveDrop(world, itemId, target);

            var cp = character.Placement;
            var offset = slot == "left" ? -43f : 43f;
            var floor = Placement.Surface(
                cp.Building,
                cp.RoomId,
                "floor",
                System.Math.Min(339, System.Math.Max(21, cp.X + offset)),
                System.Math.Max(15, cp.Y + 13 - Characters.FloorHeight(cp.Building, cp.RoomId)));
            var cleared = DropRules.ResolveDrop(world, previous.Id, floor);
            return DropRules.ResolveDrop(cleared, itemId, target);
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
    }
}