using System.Collections.Generic;

namespace Drugas.Domain
{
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
            if (building == "apartment" && roomId == "bedroom") return 340;
            if (building == "apartment" && roomId == "bathroom") return 328;
            return building == "market" ? 319 : 318;
        }

        static (string pose, float y)? RestingSpot(CharacterPlacement destination)
        {
            if (destination.Kind != "room") return null;
            var building = destination.Building;
            var roomId = destination.RoomId;
            var x = destination.X;
            var y = destination.Y;
            if (building == "apartment")
            {
                if (roomId == "kitchen" && x >= 26 && x <= 99 && y >= 406 && y <= 447)
                    return ("seated", 440);
                if (roomId == "bedroom" && x >= 54 && x <= 224 && y >= 250 && y <= 329)
                    return ("resting", 319);
                if (roomId == "bathroom" && x >= 151 && x <= 296 && y >= 254 && y <= 320)
                    return ("bathing", 310);
            }

            var floor = FloorHeight(building, roomId) + 18;
            return ("standing", System.Math.Min(490, System.Math.Max(floor, y)));
        }

        public static WorldState PlaceCharacter(WorldState world, string id, CharacterPlacement destination)
        {
            if (!world.Characters.TryGetValue(id, out var character))
                return world;
            if (destination.Kind == "room" && (!float.IsFinite(destination.X) || !float.IsFinite(destination.Y)))
                return world;

            CharacterPlacement placement = destination;
            string pose = character.Pose;
            var rest = destination.Kind == "room" ? RestingSpot(destination) : null;
            if (rest != null)
            {
                placement = CharacterPlacement.Room(
                    destination.Building,
                    destination.RoomId,
                    System.Math.Min(320, System.Math.Max(40, destination.X)),
                    rest.Value.y);
                pose = rest.Value.pose;
            }

            var characters = new Dictionary<string, Character>(world.Characters)
            {
                [id] = new Character
                {
                    Id = character.Id,
                    Name = character.Name,
                    Custom = character.Custom,
                    Appearance = character.Appearance,
                    Placement = placement,
                    Expression = character.Expression,
                    Pose = pose,
                },
            };
            return world.WithCharacters(characters);
        }

        public static WorldState SetExpression(WorldState world, string id, string expression)
        {
            if (!world.Characters.TryGetValue(id, out var character) || character.Expression == expression)
                return world;
            var characters = new Dictionary<string, Character>(world.Characters)
            {
                [id] = new Character
                {
                    Id = character.Id,
                    Name = character.Name,
                    Custom = character.Custom,
                    Appearance = character.Appearance,
                    Placement = character.Placement,
                    Expression = expression,
                    Pose = character.Pose,
                },
            };
            return world.WithCharacters(characters);
        }
    }
}