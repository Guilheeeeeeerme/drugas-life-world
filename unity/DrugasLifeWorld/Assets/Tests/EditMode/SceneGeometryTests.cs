using System;
using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;

public class SceneGeometryTests
{
    [SetUp]
    public void SetUp() => GeometryData.ResetCacheForTests();

    [Test]
    public void EquipmentOffsets_StandingHandYUsesRiseFromGeometry()
    {
        var geometry = GeometryData.Load();
        var offsets = geometry.EquipmentOffsetsForPose("standing");
        Assert.AreEqual(geometry.HandYOffsetBase - geometry.AvatarRise.Standing, offsets["left"].Y, 0.01f);
        Assert.AreEqual(-24f, offsets["right"].Y, 0.01f);
    }

    [Test]
    public void SceneEntityFilter_ExcludesMarketCharacterFromApartmentKitchen()
    {
        var lia = Characters.CreateResidents()["lia"];
        lia = new Character
        {
            Id = lia.Id,
            Name = lia.Name,
            Placement = CharacterPlacement.Room("market", "shop", 120, 350),
            Pose = "standing",
        };

        Assert.IsFalse(SceneEntityFilter.CharacterInScene(lia, "apartment", "kitchen"));
        Assert.IsTrue(SceneEntityFilter.CharacterInScene(lia, "market", "shop"));
    }

    [Test]
    public void HomeGeometry_LocksTwoBandsElevatorTargetsAndSceneWidth()
    {
        CollectionAssert.AreEqual(new[] { "living", "kitchen", "garden" }, GeometryConfig.HomeBandRooms(0));
        CollectionAssert.AreEqual(new[] { "bedroom_main", "bedroom_kids", "bathroom" }, GeometryConfig.HomeBandRooms(1));
        Assert.AreEqual(1080f, GeometryConfig.SceneWidthFor("apartment"), 0.01f);
        Assert.AreEqual(360f, GeometryConfig.SceneWidthFor("market"), 0.01f);

        var lower = GeometryConfig.ElevatorTarget(0);
        var upper = GeometryConfig.ElevatorTarget(1);
        Assert.AreEqual("apartment-elevator", lower.PropId);
        Assert.AreEqual(1, lower.DestinationBand);
        Assert.AreEqual("bedroom_main", lower.DestinationRoomId);
        Assert.AreEqual(0, upper.DestinationBand);
        Assert.AreEqual("living", upper.DestinationRoomId);
        Assert.GreaterOrEqual(lower.X, 0f);
        Assert.LessOrEqual(lower.X + lower.Width, 360f);
    }

    [Test]
    public void SchoolAndCare_RoomOrderAndOffsetsMatchSharedGeometry()
    {
        CollectionAssert.AreEqual(new[] { "classroom", "lockers", "lab" }, GeometryConfig.RoomsFor("school"));
        CollectionAssert.AreEqual(new[] { "lobby", "clinic", "vet" }, GeometryConfig.RoomsFor("care"));
        CollectionAssert.AreEqual(new[] { "style", "costumes" }, GeometryConfig.RoomsFor("salon"));
        CollectionAssert.AreEqual(new[] { "mailroom" }, GeometryConfig.RoomsFor("post"));

        Assert.AreEqual(0f, GeometryConfig.RoomOffsetX("school", "classroom"), 0.01f);
        Assert.AreEqual(360f, GeometryConfig.RoomOffsetX("school", "lockers"), 0.01f);
        Assert.AreEqual(720f, GeometryConfig.RoomOffsetX("school", "lab"), 0.01f);
        Assert.AreEqual(0f, GeometryConfig.RoomOffsetX("care", "lobby"), 0.01f);
        Assert.AreEqual(360f, GeometryConfig.RoomOffsetX("care", "clinic"), 0.01f);
        Assert.AreEqual(720f, GeometryConfig.RoomOffsetX("care", "vet"), 0.01f);
        Assert.AreEqual(360f, GeometryConfig.RoomOffsetX("apartment", "kitchen"), 0.01f);
        Assert.AreEqual(720f, GeometryConfig.RoomOffsetX("apartment", "bathroom"), 0.01f);
    }

    [Test]
    public void ApartmentBandZones_StayInsideTheirOwnBand()
    {
        var lower = GeometryConfig.ApartmentBandZones(0);
        var upper = GeometryConfig.ApartmentBandZones(1);
        var lowerRooms = GeometryConfig.HomeBandRooms(0);
        var upperRooms = GeometryConfig.HomeBandRooms(1);

        foreach (var zone in lower.Concat(upper))
        {
            if (zone.Kind != "surface")
                continue;
            var rooms = lowerRooms.Contains(zone.RoomId) ? lowerRooms : upperRooms;
            Assert.IsTrue(rooms.Contains(zone.RoomId), $"{zone.RoomId} outside its band");
            var roomX = GeometryConfig.RoomOffsetX("apartment", zone.RoomId);
            Assert.GreaterOrEqual(zone.X, roomX);
            Assert.LessOrEqual(zone.X + zone.Width, roomX + 360f);
        }

        foreach (var containerId in new[] { WorldIds.CabinetId, WorldIds.FridgeId, WorldIds.CookerId, "apartment-secret-safe", "apartment-bedroom-wardrobe" })
        {
            var bands = new[] { lower, upper }.Count(zones => zones.Any(z => z.Kind == "container" && z.ContainerId == containerId));
            Assert.AreEqual(1, bands, $"{containerId} must live in exactly one band");
        }

        Assert.IsTrue(lower.Any(z => z.Kind == "container" && z.ContainerId == WorldIds.CookerId));
        Assert.IsFalse(upper.Any(z => z.Kind == "container" && z.ContainerId == WorldIds.CookerId));
        Assert.IsTrue(upper.Any(z => z.SurfaceId == "bed"));
    }

    [Test]
    public void ItemPlacementGeometry_FiltersItemsOutsideTheActiveBand()
    {
        var world = WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);
        var box = world.Items["apartment-cardboard-box"];
        var upperZones = GeometryConfig.ApartmentBandZones(1);

        Assert.IsTrue(ItemPlacementGeometry.TryScenePosition(world, box, upperZones, 0f, out var upperPosition));
        Assert.GreaterOrEqual(upperPosition.x, 0f);

        var lowerZones = GeometryConfig.ApartmentBandZones(0);
        Assert.IsFalse(ItemPlacementGeometry.TryScenePosition(world, box, lowerZones, 0f, out _));
    }

    [Test]
    public void SchoolAndCareZones_MatchRoomCoordinates()
    {
        foreach (var (building, room, x) in new[]
                 {
                     ("school", "classroom", 0f), ("school", "lockers", 360f), ("school", "lab", 720f),
                     ("care", "lobby", 0f), ("care", "clinic", 360f), ("care", "vet", 720f),
                 })
        {
            var zones = GeometryConfig.ZonesFor(building);
            Assert.IsTrue(zones.Any(zone => zone.Kind == "surface" && zone.RoomId == room
                && Mathf.Approximately(zone.X, x) && zone.Width > 0f), $"{building}/{room} floor zone");
        }
    }
}