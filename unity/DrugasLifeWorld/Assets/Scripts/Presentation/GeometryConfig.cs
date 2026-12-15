using System.Collections.Generic;
using Drugas.Domain;

namespace Drugas.Presentation
{
    /// <summary>Phaser scene numbers from apartment.ts / market.ts / characters.ts.</summary>
    public static class GeometryConfig
    {
        public const float SceneWidth = 360f;
        public const float SceneHeight = 500f;

        public static float FloorHeight(string building, string roomId) =>
            Characters.FloorHeight(building, roomId);

        public static IReadOnlyList<DropZone> MarketZones { get; } = new[]
        {
            ZoneSurface("market", "shop", "floor", 0, 319, 360, 179),
            ZoneSurface("market", "shop", "upper-shelf", 21, 183, 192, 9),
            ZoneSurface("market", "shop", "middle-shelf", 21, 229, 192, 9),
            ZoneSurface("market", "shop", "lower-shelf", 21, 276, 192, 9),
            ZoneSurface("market", "shop", "checkout", 242, 290, 109, 13),
        };

        public static IReadOnlyList<DropZone> ApartmentKitchenZones { get; } = new[]
        {
            ZoneSurface("apartment", "kitchen", "floor", 0, 318, 360, 180),
            ZoneSurface("apartment", "kitchen", "counter", 98, 270, 173, 10),
            ZoneContainer(WorldIds.CabinetId, 30, 179, 57, 64),
            ZoneContainer(WorldIds.FridgeId, 283, 154, 58, 137),
            ZoneContainer(WorldIds.CookerId, 223, 219, 49, 25),
        };

        public static Bounds CookerTapBounds { get; } = new() { X = 220, Y = 205, Width = 56, Height = 60 };

        public static CharacterPlacement DefaultSummon(string building, string roomId) =>
            CharacterPlacement.Room(building, roomId, 180, 410);

        static DropZone ZoneSurface(string building, string roomId, string surfaceId, float x, float y, float w, float h) =>
            new()
            {
                Kind = "surface",
                Building = building,
                RoomId = roomId,
                SurfaceId = surfaceId,
                X = x,
                Y = y,
                Width = w,
                Height = h,
            };

        static DropZone ZoneContainer(string containerId, float x, float y, float w, float h) =>
            new()
            {
                Kind = "container",
                ContainerId = containerId,
                X = x,
                Y = y,
                Width = w,
                Height = h,
            };
    }
}