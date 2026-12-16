using System.Collections.Generic;

namespace Drugas.Domain
{
    public sealed class WorldItem
    {
        public string Id { get; init; }
        public string Kind { get; init; }
        public Placement Placement { get; init; }
    }

    public sealed record Character
    {
        public string Id { get; init; }
        public string Name { get; init; }
        public bool Custom { get; init; }
        public Dictionary<string, string> Appearance { get; init; } = new();
        public CharacterPlacement Placement { get; init; }
        public string Expression { get; init; }
        public string Pose { get; init; }
        /** False means legacy/absent; true with null means fixed room furniture. */
        public bool HasFurnitureId { get; init; }
        public string FurnitureId { get; init; }
    }

    public sealed record PropState
    {
        public string Kind { get; init; }
        public bool? Open { get; init; }
        public long? Mode { get; init; }
        public double? Until { get; init; }
    }

    public sealed record Furniture
    {
        public string CatalogId { get; init; }
        public float X { get; init; }
        public float Y { get; init; }
        public bool Mirrored { get; init; }
    }

    public sealed record RoomDecor
    {
        public string WallId { get; init; }
        public string FloorId { get; init; }
        public Dictionary<string, Furniture> Furniture { get; init; } = new();
    }

    public sealed class GiftPackage
    {
        public string GiftId { get; init; }
        public int TapsRemaining { get; init; }
    }

    public sealed record GiftState
    {
        public List<string> ClaimedGiftIds { get; init; } = new();
        public string LastClaimDay { get; init; }
        public int DayOffset { get; init; }
        public Dictionary<string, GiftPackage> Packages { get; init; } = new();
    }

    public sealed record WorldState
    {
        public string Screen { get; init; }
        public bool SoundEnabled { get; init; }
        public Dictionary<string, Character> Characters { get; init; } = new();
        public Dictionary<string, WorldItem> Items { get; init; } = new();
        public Dictionary<string, PropState> Props { get; init; } = new();
        public Dictionary<string, RoomDecor> Decor { get; init; } = new();
        public Dictionary<string, bool> Secrets { get; init; } = new();
        public GiftState Gifts { get; init; } = new();

        public WorldState WithScreen(string screen) =>
            new()
            {
                Screen = screen,
                SoundEnabled = SoundEnabled,
                Characters = Characters,
                Items = Items,
                Props = Props,
                Decor = Decor,
                Secrets = Secrets,
                Gifts = Gifts,
            };

        public WorldState WithCharacters(Dictionary<string, Character> characters) =>
            new()
            {
                Screen = Screen,
                SoundEnabled = SoundEnabled,
                Characters = characters,
                Items = Items,
                Props = Props,
                Decor = Decor,
                Secrets = Secrets,
                Gifts = Gifts,
            };

        public WorldState WithItems(Dictionary<string, WorldItem> items) =>
            new()
            {
                Screen = Screen,
                SoundEnabled = SoundEnabled,
                Characters = Characters,
                Items = items,
                Props = Props,
                Decor = Decor,
                Secrets = Secrets,
                Gifts = Gifts,
            };

        public WorldState WithProps(Dictionary<string, PropState> props) =>
            new()
            {
                Screen = Screen,
                SoundEnabled = SoundEnabled,
                Characters = Characters,
                Items = Items,
                Props = props,
                Decor = Decor,
                Secrets = Secrets,
                Gifts = Gifts,
            };
    }

    public static class WorldIds
    {
        public const string CabinetId = "apartment-kitchen-cabinet";
        public const string FridgeId = "apartment-kitchen-fridge";
        public const string CookerId = "apartment-kitchen-cooker";
    }
}