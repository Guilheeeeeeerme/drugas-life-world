using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public static class CareActivities
    {
        public const string BellId = "care-lobby-bell";
        public const string BedId = "care-clinic-bed";
        public const string BowlId = "care-vet-bowl";
        public const string PetId = "care-pet";

        public static WorldState ApplyCareDrop(WorldState world, string itemId, string propId)
        {
            if (!world.Items.TryGetValue(itemId, out var item)
                || item.Placement?.Kind == "removed"
                || !world.Props.ContainsKey(propId))
                return world;

            if (propId == BedId && item.Kind == "bandage")
            {
                var patient = world.Characters.Values
                    .Where(avatar => avatar.Placement?.Kind == "room"
                        && avatar.Placement.Building == "care"
                        && avatar.Placement.RoomId == "clinic")
                    .Select(avatar => new
                    {
                        Avatar = avatar,
                        Distance = (float)System.Math.Sqrt((avatar.Placement.X - 180f) * (avatar.Placement.X - 180f)
                            + (avatar.Placement.Y - 300f) * (avatar.Placement.Y - 300f)),
                    })
                    .OrderBy(entry => entry.Distance)
                    .ThenBy(entry => entry.Avatar.Id)
                    .Select(entry => entry.Avatar)
                    .FirstOrDefault();
                if (patient == null) return world;

                var characters = new Dictionary<string, Character>(world.Characters)
                {
                    [patient.Id] = patient with { Expression = "smile" },
                };
                var items = new Dictionary<string, WorldItem>(world.Items)
                {
                    [itemId] = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = Placement.Removed() },
                };
                return new WorldState
                {
                    Screen = world.Screen,
                    SoundEnabled = world.SoundEnabled,
                    Characters = characters,
                    Items = items,
                    Props = world.Props,
                    Decor = world.Decor,
                    Secrets = world.Secrets,
                    Gifts = world.Gifts,
                };
            }

            if (propId == BowlId && item.Kind == "pet-treat" && world.Props[propId].Mode != 1)
            {
                if (!world.Items.TryGetValue(PetId, out var pet)
                    || pet.Kind != "mascot"
                    || pet.Placement?.Kind != "surface"
                    || pet.Placement.Building != "care"
                    || pet.Placement.RoomId != "vet")
                    return world;

                return new WorldState
                {
                    Screen = world.Screen,
                    SoundEnabled = world.SoundEnabled,
                    Characters = world.Characters,
                    Items = new Dictionary<string, WorldItem>(world.Items)
                    {
                        [itemId] = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = Placement.Removed() },
                    },
                    Props = new Dictionary<string, PropState>(world.Props)
                    {
                        [propId] = world.Props[propId] with { Mode = 1 },
                    },
                    Decor = world.Decor,
                    Secrets = world.Secrets,
                    Gifts = world.Gifts,
                };
            }

            return world;
        }
    }
}
