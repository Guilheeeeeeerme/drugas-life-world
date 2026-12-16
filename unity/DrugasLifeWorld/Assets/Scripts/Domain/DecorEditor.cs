using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public static class DecorEditor
    {
        const float RoomWidth = 360;
        const float RoomHeight = 500;

        static float Clamp(float value, float min, float max) => Math.Max(min, Math.Min(max, value));

        static RoomDecor Empty() => new() { Furniture = new Dictionary<string, Furniture>() };

        static WorldState WithDecor(WorldState world, string roomId, RoomDecor room)
        {
            var decor = new Dictionary<string, RoomDecor>(world.Decor) { [Packs.DecorKey("apartment", roomId)] = room };
            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = world.Characters,
                Items = world.Items,
                Props = world.Props,
                Decor = decor,
                Secrets = world.Secrets,
                Gifts = world.Gifts,
            };
        }

        static Furniture PlaceFurniture(Furniture furniture, string catalogId, float? x, float? y)
        {
            var entry = DecorCatalog.Find(catalogId);
            if (entry == null || x.HasValue && !float.IsFinite(x.Value) || y.HasValue && !float.IsFinite(y.Value))
                return null;

            var (width, height, _) = entry.ShapeSpec;
            var px = Clamp(x ?? 0, width / 2f + 4, RoomWidth - width / 2f - 4);
            var py = entry.Shape == "poster"
                ? Clamp(y ?? height + 22, height + 22, RoomHeight - 8)
                : Clamp(y ?? 410, Math.Max(height + 22, 172), RoomHeight - 8);
            return furniture with { CatalogId = catalogId, X = px, Y = py };
        }

        static WorldState ReplaceCharacter(WorldState world, string id, Character character)
        {
            var characters = new Dictionary<string, Character>(world.Characters) { [id] = character };
            return world.WithCharacters(characters);
        }

        public static WorldState AddFurniture(WorldState world, string roomId, string id, string catalogId, float? x = null, float? y = null)
        {
            var entry = DecorCatalog.Find(catalogId);
            if (entry == null || string.IsNullOrWhiteSpace(id)
                || !new[] { "living", "kitchen", "garden", "bedroom_main", "bedroom_kids", "bathroom" }.Contains(roomId)
                || world.Props.ContainsKey(id) || world.Items.ContainsKey(id)
                || world.Decor.Values.Any(room => room.Furniture.ContainsKey(id)))
                return world;

            var room = world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var existing) ? existing : Empty();
            var furniture = new Dictionary<string, Furniture>(room.Furniture);
            var count = furniture.Count;
            var added = PlaceFurniture(new Furniture { CatalogId = catalogId, Mirrored = false },
                catalogId,
                x ?? 180 + (count % 3 - 1) * 74,
                y ?? (entry.Shape == "poster" ? 162f : (float)(410f + Math.Floor((double)(count / 3)) % 3 * 34)));
            if (added == null) return world;
            furniture[id] = added;
            var next = WithDecor(world, roomId, room with { Furniture = furniture });

            if (entry.Shape is not ("cupboard" or "shelf" or "screen" or "lamp" or "speaker"))
                return next;

            var prop = entry.Shape == "cupboard" ? new PropState { Kind = "cabinet", Open = false }
                : entry.Shape == "shelf" ? new PropState { Kind = "shelf" }
                : new PropState { Kind = entry.Shape, Mode = 0 };
            return new WorldState
            {
                Screen = next.Screen,
                SoundEnabled = next.SoundEnabled,
                Characters = next.Characters,
                Items = next.Items,
                Props = new Dictionary<string, PropState>(next.Props) { [id] = prop },
                Decor = next.Decor,
                Secrets = next.Secrets,
                Gifts = next.Gifts,
            };
        }

        public static WorldState MirrorFurniture(WorldState world, string roomId, string id)
        {
            if (!world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var room)
                || !room.Furniture.TryGetValue(id, out var furniture))
                return world;
            return WithDecor(world, roomId, room with
            {
                Furniture = new Dictionary<string, Furniture>(room.Furniture)
                {
                    [id] = furniture with { Mirrored = !furniture.Mirrored },
                },
            });
        }

        public static WorldState MoveFurniture(WorldState world, string roomId, string id, float x, float y)
        {
            if (!world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var room)
                || !room.Furniture.TryGetValue(id, out var previous))
                return world;
            var moved = PlaceFurniture(previous, previous.CatalogId, x, y);
            if (moved == null || (moved.X == previous.X && moved.Y == previous.Y && moved.Mirrored == previous.Mirrored))
                return world;

            var characters = Characters.RelocateFurnitureOccupants(world, roomId, id, previous, moved);
            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = characters,
                Items = world.Items,
                Props = world.Props,
                Decor = new Dictionary<string, RoomDecor>(world.Decor)
                {
                    [Packs.DecorKey("apartment", roomId)] = room with
                    {
                        Furniture = new Dictionary<string, Furniture>(room.Furniture) { [id] = moved },
                    },
                },
                Secrets = world.Secrets,
                Gifts = world.Gifts,
            };
        }

        public static WorldState RemoveFurniture(WorldState world, string roomId, string id)
        {
            if (!world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var room)
                || !room.Furniture.TryGetValue(id, out var existing))
                return world;

            var furniture = new Dictionary<string, Furniture>(room.Furniture);
            furniture.Remove(id);
            var props = new Dictionary<string, PropState>(world.Props);
            props.Remove(id);
            var items = new Dictionary<string, WorldItem>(world.Items);
            var contents = world.Items.Values.Where(item =>
                (item.Placement?.Kind == "container" && item.Placement.ContainerId == id)
                || (item.Placement?.Kind == "surface" && item.Placement.Building == "apartment"
                    && item.Placement.RoomId == roomId && item.Placement.SurfaceId == id)).ToList();
            for (var index = 0; index < contents.Count; index++)
            {
                var item = contents[index];
                var offsetX = index % 5 - Math.Min(contents.Count - 1, 4) / 2;
                items[item.Id] = new WorldItem
                {
                    Id = item.Id,
                    Kind = item.Kind,
                    Placement = Placement.Surface(
                        "apartment",
                        roomId,
                        "floor",
                        Clamp(existing.X + offsetX * 34, 20, 340),
                        Clamp(existing.Y - Characters.FloorHeight("apartment", roomId), 25, 130)
                        + (float)Math.Floor(index / 5d) % 3 * 21),
                };
            }

            var characters = Characters.RelocateFurnitureOccupants(world, roomId, id, existing);
            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = characters,
                Items = items,
                Props = props,
                Decor = new Dictionary<string, RoomDecor>(world.Decor)
                {
                    [Packs.DecorKey("apartment", roomId)] = room with { Furniture = furniture },
                },
                Secrets = world.Secrets,
                Gifts = world.Gifts,
            };
        }

        public static WorldState PlaceFinish(WorldState world, string roomId, string catalogId, string finish)
        {
            var entry = DecorCatalog.Find(catalogId);
            if (entry?.Shape != finish)
                return world;
            var room = world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var existing) ? existing : Empty();
            return WithDecor(world, roomId, room with
            {
                WallId = finish == "wall" ? catalogId : room.WallId,
                FloorId = finish == "floor" ? catalogId : room.FloorId,
            });
        }
    }
}
