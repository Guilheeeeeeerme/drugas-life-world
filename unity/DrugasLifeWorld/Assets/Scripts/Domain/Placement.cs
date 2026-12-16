namespace Drugas.Domain
{
    public sealed record Placement
    {
        public string Kind { get; init; }
        public string Building { get; init; }
        public string RoomId { get; init; }
        public string SurfaceId { get; init; }
        public string ContainerId { get; init; }
        public string CharacterId { get; init; }
        public string Slot { get; init; }
        public float X { get; init; }
        public float Y { get; init; }
        public static Placement Surface(string building, string roomId, string surfaceId, float x, float y) =>
            new() { Kind = "surface", Building = building, RoomId = roomId, SurfaceId = surfaceId, X = x, Y = y };

        public static Placement Container(string containerId, float x, float y) =>
            new() { Kind = "container", ContainerId = containerId, X = x, Y = y };

        public static Placement Hand(string characterId, string slot) =>
            new() { Kind = "hand", CharacterId = characterId, Slot = slot };

        public static Placement Worn(string characterId, string slot) =>
            new() { Kind = "worn", CharacterId = characterId, Slot = slot };

        public static Placement Removed() => new() { Kind = "removed" };

        public bool IsDropTarget =>
            Kind is "surface" or "container" or "hand" or "worn";

        public Placement WithPosition(float x, float y) =>
            new()
            {
                Kind = Kind,
                Building = Building,
                RoomId = RoomId,
                SurfaceId = SurfaceId,
                ContainerId = ContainerId,
                CharacterId = CharacterId,
                Slot = Slot,
                X = x,
                Y = y,
            };
    }

    public sealed record CharacterPlacement
    {
        public string Kind { get; init; }
        public string Building { get; init; }
        public string RoomId { get; init; }
        public float X { get; init; }
        public float Y { get; init; }

        public static CharacterPlacement Drawer() => new() { Kind = "drawer" };

        public static CharacterPlacement Room(string building, string roomId, float x, float y) =>
            new() { Kind = "room", Building = building, RoomId = roomId, X = x, Y = y };
    }

    public struct Point
    {
        public float X { get; init; }
        public float Y { get; init; }
    }

    public struct Bounds
    {
        public float X { get; init; }
        public float Y { get; init; }
        public float Width { get; init; }
        public float Height { get; init; }
    }

    public sealed class DropZone
    {
        public string Kind { get; init; }
        public string Building { get; init; }
        public string RoomId { get; init; }
        public string SurfaceId { get; init; }
        public string ContainerId { get; init; }
        public float X { get; init; }
        public float Y { get; init; }
        public float Width { get; init; }
        public float Height { get; init; }
    }
}