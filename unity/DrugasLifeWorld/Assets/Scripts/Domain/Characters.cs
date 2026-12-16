using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public sealed record SalonStation(string Id, string RoomId, string Pose, float X, float Y);

    public record RestingSpot(string Pose, float Y, bool HasFurnitureId, string FurnitureId);

    public static class Characters
    {
        static readonly (string id, string name, string skin, string hair, string cut, string shirt, string accent)[] Residents =
        {
            ("lia", "Lia", "f2ad8b", "53314a", "buns", "b880bd", "fee096"),
            ("bento", "Bento", "b97757", "392838", "curls", "8eb698", "fff3d4"),
            ("nina", "Nina", "f6c7a6", "b85c49", "bob", "e58696", "fff0db"),
            ("davi", "Davi", "d08b62", "483948", "sweep", "79a9c8", "eaf2c2"),
            ("yara", "Yara", "91604e", "382a3c", "puffs", "ecad66", "f9e7f8"),
            ("joca", "Joca", "efb691", "74618f", "crop", "aab1dc", "ffeab5"),
        };

        public static readonly SalonStation SalonChairMain = new("salon-chair-main", "style", "seated", 74, 356);
        public static readonly SalonStation SalonChairSide = new("salon-chair-side", "style", "seated", 175, 356);
        public static readonly SalonStation SalonWash = new("salon-wash", "style", "washing", 277, 356);
        public static readonly SalonStation SalonFitting = new("salon-fitting", "costumes", "fitting", 180, 413);
        public static readonly SalonStation[] SalonStations = { SalonChairMain, SalonChairSide, SalonWash, SalonFitting };

        public static Dictionary<string, Character> CreateResidents()
        {
            var map = new Dictionary<string, Character>();
            foreach (var (id, name, skin, hair, cut, shirt, accent) in Residents)
            {
                map[id] = new Character
                {
                    Id = id,
                    Name = name,
                    Custom = false,
                    Appearance = new Dictionary<string, string>
                    {
                        ["skin"] = skin,
                        ["hair"] = hair,
                        ["cut"] = cut,
                        ["shirt"] = shirt,
                        ["accent"] = accent,
                    },
                    Placement = CharacterPlacement.Drawer(),
                    Expression = "smile",
                };
            }

            return map;
        }

        public static float FloorHeight(string building, string roomId)
        {
            if (building == "apartment" && roomId == "bedroom_main") return 340;
            if (building == "apartment" && roomId == "bathroom") return 328;
            return building == "market" ? 319 : 318;
        }

        static RestingSpot FurnitureRestingSpot(RoomDecor room, float x, float y, string legacyPose = null)
        {
            foreach (var (furnitureId, item) in room.Furniture)
            {
                var entry = DecorCatalog.Find(item.CatalogId);
                if (entry == null || entry.Shape is not ("bed" or "chair" or "sofa" or "pouf")) continue;
                var (width, height, _) = entry.ShapeSpec;
                if (MathF.Abs(item.X - x) > width / 2f || y < item.Y - height - 8 || y > item.Y + 5) continue;
                var pose = entry.Shape == "bed" ? "resting" : "seated";
                var seatY = item.Y - 9;
                if (legacyPose != null && (legacyPose != pose || y != seatY)) continue;
                return new RestingSpot(pose, seatY, true, furnitureId);
            }

            return null;
        }

        static RestingSpot RestingSpotFor(WorldState world, CharacterPlacement destination)
        {
            if (destination.Kind != "room") return null;
            var roomId = destination.RoomId;
            var x = destination.X;
            var y = destination.Y;
            if (destination.Building == "apartment")
            {
                var room = world.Decor.TryGetValue(Packs.DecorKey("apartment", roomId), out var value) ? value : null;
                var furnished = FurnitureRestingSpot(room ?? new RoomDecor(), x, y);
                if (furnished != null) return furnished;

                if (roomId == "kitchen" && x >= 26 && x <= 99 && y >= 406 && y <= 447)
                    return new RestingSpot("seated", 440, true, null);
                if (roomId == "bedroom_main" && x >= 54 && x <= 224 && y >= 250 && y <= 329)
                    return new RestingSpot("resting", 319, true, null);
                if (roomId == "bathroom" && x >= 151 && x <= 296 && y >= 254 && y <= 320)
                    return new RestingSpot("bathing", 310, false, null);
                if (roomId == "bathroom" && x >= 215 && x <= 319 && y >= 403 && y <= 438)
                    return new RestingSpot("resting", 432, true, null);
            }

            var floor = FloorHeight(destination.Building, roomId) + 18;
            return new RestingSpot("standing", Math.Min(490, Math.Max(floor, y)), false, null);
        }

        public static Dictionary<string, Character> RelocateFurnitureOccupants(
            WorldState world, string roomId, string id, Furniture previous, Furniture moved = null)
        {
            Dictionary<string, Character> characters = world.Characters;
            foreach (var character in world.Characters.Values)
            {
                var placement = character.Placement;
                if (placement?.Kind != "room"
                    || placement.Building != "apartment"
                    || placement.RoomId != roomId
                    || character.Pose is not ("seated" or "resting"))
                    continue;

                var room = world.Decor[Packs.DecorKey("apartment", roomId)];
                var support = !character.HasFurnitureId
                    ? FurnitureRestingSpot(room, placement.X, placement.Y, character.Pose)?.FurnitureId
                    : character.FurnitureId;
                if (support != id) continue;

                if (characters == world.Characters) characters = new Dictionary<string, Character>(world.Characters);
                characters[character.Id] = character with
                {
                    Placement = moved != null
                        ? CharacterPlacement.Room(
                            placement.Building,
                            placement.RoomId,
                            ClampX(placement.X + moved.X - previous.X),
                            moved.Y - 9)
                        : CharacterPlacement.Room(
                            placement.Building,
                            placement.RoomId,
                            placement.X,
                            FloorHeight("apartment", roomId) + 18),
                    Pose = moved != null ? character.Pose : "standing",
                    HasFurnitureId = moved != null,
                    FurnitureId = moved != null ? id : null,
                };
            }

            return characters;
        }

        static float ClampX(float x) => Math.Min(320, Math.Max(40, x));

        public static WorldState PlaceCharacter(WorldState world, string id, CharacterPlacement destination)
        {
            if (!world.Characters.TryGetValue(id, out var character))
                return world;
            if (destination.Kind == "room" && (!float.IsFinite(destination.X) || !float.IsFinite(destination.Y)))
                return world;

            var station = destination.Kind == "room" && destination.Building == "salon"
                ? SalonStations.FirstOrDefault(spot =>
                    spot.RoomId == destination.RoomId
                    && MathF.Abs(spot.X - destination.X) <= 34
                    && MathF.Abs(spot.Y - destination.Y) <= 43)
                : null;
            if (station != null && world.Characters.Values.Any(other =>
                    other.Id != id
                    && other.Pose == station.Pose
                    && other.Placement?.Kind == "room"
                    && other.Placement.Building == "salon"
                    && other.Placement.RoomId == station.RoomId
                    && other.Placement.X == station.X))
                return world;

            var rest = destination.Kind == "room"
                ? station == null ? RestingSpotFor(world, destination) : new RestingSpot(station.Pose, station.Y, false, null)
                : null;
            CharacterPlacement placement = destination.Kind == "room" && rest != null
                ? CharacterPlacement.Room(
                    destination.Building,
                    destination.RoomId,
                    station?.X ?? ClampX(destination.X),
                    rest.Y)
                : destination;

            var updated = character with { Placement = placement, Pose = rest?.Pose, HasFurnitureId = rest?.HasFurnitureId ?? false, FurnitureId = rest?.FurnitureId };
            var characters = new Dictionary<string, Character>(world.Characters) { [id] = updated };
            return Secrets.CharacterChanged(world.WithCharacters(characters), id);
        }

        public static WorldState SetExpression(WorldState world, string id, string expression)
        {
            if (!world.Characters.TryGetValue(id, out var character) || character.Expression == expression)
                return world;
            return world.WithCharacters(new Dictionary<string, Character>(world.Characters)
            {
                [id] = character with { Expression = expression },
            });
        }
    }
}
