using System;
using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;

namespace Drugas.Presentation
{
    /// <summary>Phaser scene numbers; apartment bands and room offsets come from shared/geometry.json.</summary>
    public static class GeometryConfig
    {
        public const float SceneHeight = 500f;

        public static float SceneWidthFor(string building) => building == "apartment" ? 1080f : 360f;

        public static float FloorHeight(string building, string roomId) =>
            Characters.FloorHeight(building, roomId);

        public static IReadOnlyList<string> RoomsFor(string building) =>
            building switch
            {
                "apartment" => HomeBandRooms(0).Concat(HomeBandRooms(1)).ToList(),
                "market" => new[] { "shop" },
                "salon" => new[] { "style", "costumes" },
                "post" => new[] { "mailroom" },
                "school" => new[] { "classroom", "lockers", "lab" },
                "care" => new[] { "lobby", "clinic", "vet" },
                "coast" => new[] { "shore" },
                "countryside" => new[] { "field" },
                _ => Array.Empty<string>(),
            };

        public static IReadOnlyList<string> HomeBandRooms(int band)
        {
            var geometry = GeometryData.Load();
            return geometry.Buildings["apartment"].Bands[band].Rooms.Select(room => room.Id).ToList();
        }

        /// <summary>Drawer summon target: the focused room of the active band, matching Phaser's default focus.</summary>
        public static string SummonRoomFor(string building, WorldState world) =>
            building switch
            {
                "apartment" => HomeBandRooms(ApartmentBandFor(world)) is { Count: > 0 } rooms
                    ? ApartmentBandFor(world) == 0 ? "kitchen" : rooms[0]
                    : null,
                _ => RoomsFor(building).FirstOrDefault(),
            };

        public static int ApartmentBandFor(WorldState world) =>
            world.Props.TryGetValue("apartment-elevator", out var elevator) && elevator.Mode == 1 ? 1 : 0;

        public static GeometryData.ElevatorTarget ElevatorTarget(int band)
        {
            var geometry = GeometryData.Load();
            return geometry.Buildings["apartment"].Elevator[band];
        }

        public static float RoomOffsetX(string building, string roomId)
        {
            if (building == "apartment")
            {
                var geometry = GeometryData.Load();
                foreach (var band in geometry.Buildings["apartment"].Bands)
                {
                    var room = band.Rooms.FirstOrDefault(entry => entry.Id == roomId);
                    if (room != null) return room.X;
                }

                return 0f;
            }

            var rooms = RoomsFor(building);
            var index = rooms.ToList().IndexOf(roomId);
            return index < 0 ? 0f : index * 360f;
        }

        public static IReadOnlyList<DropZone> ZonesFor(string building, WorldState world) =>
            building == "apartment" ? ApartmentBandZones(ApartmentBandFor(world)) : StaticZonesFor(building);

        public static IReadOnlyList<DropZone> ZonesFor(string building) =>
            building == "apartment" ? ApartmentBandZones(0) : StaticZonesFor(building);

        public static IReadOnlyList<DropZone> ApartmentBandZones(int band) =>
            band == 0
                ? new[]
                {
                    ZoneSurface("apartment", "living", "floor", 0, 318, 360, 180),
                    ZoneSurface("apartment", "kitchen", "floor", 360, 318, 360, 180),
                    ZoneSurface("apartment", "kitchen", "counter", 458, 270, 173, 10),
                    ZoneSurface("apartment", "kitchen", "table", 395, 345, 72, 10),
                    ZoneSurface("apartment", "garden", "floor", 720, 318, 360, 180),
                    ZoneContainer(WorldIds.CabinetId, 390, 179, 57, 64),
                    ZoneContainer(WorldIds.FridgeId, 643, 154, 58, 137),
                    ZoneContainer(WorldIds.CookerId, 583, 219, 49, 25),
                    ZoneContainer("apartment-secret-safe", 549, 96, 111, 42),
                }
                : new[]
                {
                    ZoneSurface("apartment", "bedroom_main", "floor", 0, 340, 360, 158),
                    ZoneSurface("apartment", "bedroom_main", "bed", 52, 282, 173, 28),
                    ZoneSurface("apartment", "bedroom_kids", "floor", 360, 318, 360, 180),
                    ZoneSurface("apartment", "bathroom", "floor", 720, 328, 360, 170),
                    ZoneSurface("apartment", "bathroom", "sink", 753, 266, 78, 10),
                    ZoneContainer("apartment-bedroom-wardrobe", 296, 100, 55, 105),
                };

        public static Bounds? CookerBoundsFor(int band) =>
            band == 0 ? new Bounds { X = 580, Y = 205, Width = 56, Height = 60 } : null;

        public static IReadOnlyList<DropZone> MarketZones { get; } = new[]
        {
            ZoneSurface("market", "shop", "floor", 0, 319, 360, 179),
            ZoneSurface("market", "shop", "upper-shelf", 21, 183, 192, 9),
            ZoneSurface("market", "shop", "middle-shelf", 21, 229, 192, 9),
            ZoneSurface("market", "shop", "lower-shelf", 21, 276, 192, 9),
            ZoneSurface("market", "shop", "checkout", 242, 290, 109, 13),
            ZoneContainer("market-secret-compartment", 73, 46, 97, 40),
            ZoneContainer("market-fridge", 7, 21, 54, 73),
            ZoneContainer("market-coffee", 224, 141, 51, 41),
            ZoneContainer("market-chocolate", 298, 141, 52, 41),
            ZoneContainer("market-griddle", 229, 201, 57, 18),
            ZoneContainer("market-blender", 301, 200, 49, 53),
        };

        public static IReadOnlyList<DropZone> SalonZones { get; } = new[]
        {
            ZoneSurface("salon", "style", "floor", 0, 318, 360, 180),
            ZoneSurface("salon", "style", "dyes", 20, 214, 130, 12),
            ZoneSurface("salon", "style", "tools", 190, 214, 130, 12),
            ZoneSurface("salon", "costumes", "floor", 360, 318, 360, 180),
            ZoneSurface("salon", "costumes", "rack-0", 380, 226, 150, 12),
            ZoneSurface("salon", "costumes", "rack-1", 550, 226, 150, 12),
            ZoneContainer("salon-wash", 250, 141, 54, 100),
            ZoneContainer("salon-fitting", 540, 141, 100, 100),
        };

        public static IReadOnlyList<DropZone> PostZones { get; } = new[]
        {
            ZoneSurface("post", "mailroom", "floor", 0, 329, 360, 169),
            ZoneSurface("post", "mailroom", "shelf-upper", 29, 143, 302, 12),
            ZoneSurface("post", "mailroom", "shelf-lower", 29, 205, 302, 12),
            ZoneSurface("post", "mailroom", "belt", 48, 282, 220, 12),
        };

        public static IReadOnlyList<DropZone> SchoolZones { get; } = new[]
        {
            ZoneSurface("school", "classroom", "floor", 0, 318, 360, 180),
            ZoneSurface("school", "classroom", "desk", 42, 294, 196, 12),
            ZoneSurface("school", "lockers", "floor", 360, 318, 360, 180),
            ZoneSurface("school", "lab", "floor", 720, 318, 360, 180),
            ZoneSurface("school", "lab", "lab-shelf", 740, 260, 170, 12),
            ZoneContainer("school-lockers-locker", 412, 140, 76, 105),
            ZoneContainer("school-lab-mixer", 770, 215, 80, 45),
        };

        public static IReadOnlyList<DropZone> CareZones { get; } = new[]
        {
            ZoneSurface("care", "lobby", "floor", 0, 318, 360, 180),
            ZoneSurface("care", "clinic", "floor", 360, 318, 360, 180),
            ZoneSurface("care", "clinic", "care-tray", 385, 260, 170, 12),
            ZoneSurface("care", "vet", "floor", 720, 318, 360, 180),
            ZoneSurface("care", "vet", "care-tray", 760, 260, 170, 12),
        };

        /// <summary>Playable stub packs (slice-approved, not full Wave 2/3 content).</summary>
        public static IReadOnlyList<DropZone> CoastZones { get; } = new[]
        {
            ZoneSurface("coast", "shore", "floor", 0, 330, 360, 168),
        };

        public static IReadOnlyList<DropZone> CountrysideZones { get; } = new[]
        {
            ZoneSurface("countryside", "field", "floor", 0, 318, 360, 180),
            ZoneSurface("countryside", "field", "shelf", 48, 226, 260, 12),
        };

        public static CharacterPlacement DefaultSummon(string building, string roomId) =>
            CharacterPlacement.Room(building, roomId, 180, 410);

        static IReadOnlyList<DropZone> StaticZonesFor(string building) =>
            building switch
            {
                "market" => MarketZones,
                "salon" => SalonZones,
                "post" => PostZones,
                "school" => SchoolZones,
                "care" => CareZones,
                "coast" => CoastZones,
                "countryside" => CountrysideZones,
                _ => Array.Empty<DropZone>(),
            };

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
