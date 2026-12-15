using System.IO;
using System.Linq;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;

public class DomainFixtureTests
{
    static string SharedFixture(string name) =>
        Path.GetFullPath(Path.Combine(Application.dataPath, "../../../shared/fixtures", name));

    [Test]
    public void InitialFixture_ContainsLia()
    {
        var json = Resources.Load<TextAsset>("Fixtures/initial-world").text;
        var world = WorldJson.Parse(json);
        Assert.IsTrue(world.Characters.ContainsKey("lia"));
        Assert.AreEqual(6, world.Characters.Count);
    }

    [TestCase("initial-world.json")]
    [TestCase("after-sandwich.json")]
    [TestCase("after-restore-keeps-decor.json")]
    public void Resources_MatchSharedFixtureBytes(string name)
    {
        var expected = File.ReadAllBytes(SharedFixture(name));
        var actual = Resources.Load<TextAsset>("Fixtures/" + Path.GetFileNameWithoutExtension(name)).bytes;
        CollectionAssert.AreEqual(expected, actual);
    }

    [Test]
    public void AfterSandwich_MatchesFixtureBuilder()
    {
        var initialJson = Resources.Load<TextAsset>("Fixtures/initial-world").text;
        var expectedJson = Resources.Load<TextAsset>("Fixtures/after-sandwich").text;
        var expected = WorldJson.Parse(expectedJson);
        var built = WorldFixtures.BuildAfterSandwichWorld(WorldJson.Parse(initialJson));

        Assert.That(WorldJson.Serialize(built), Is.EqualTo(WorldJson.Serialize(expected)));

        Assert.That(built.Items["market-bread"].Placement.Kind, Is.EqualTo("removed"));
        Assert.That(built.Items["market-cheese"].Placement.Kind, Is.EqualTo("removed"));

        var sandwich = built.Items.Values.First(i => i.Kind == "hot-sandwich");
        Assert.AreEqual("market-bread-prepared", sandwich.Id);
        Assert.AreEqual("container", sandwich.Placement.Kind);
        Assert.AreEqual(WorldIds.CookerId, sandwich.Placement.ContainerId);

        var lia = built.Characters["lia"];
        Assert.AreEqual("room", lia.Placement.Kind);
        Assert.AreEqual("apartment", lia.Placement.Building);
        Assert.AreEqual("kitchen", lia.Placement.RoomId);
        Assert.AreEqual(180, lia.Placement.X);
    }

    [Test]
    public void SchemaTwoRestoreFixture_PreservesTransportFields()
    {
        var world = WorldJson.Parse(File.ReadAllText(SharedFixture("after-restore-keeps-decor.json")));
        Assert.AreEqual(1, world.Gifts.DayOffset);
        Assert.IsTrue(world.Decor.ContainsKey("apartment:bedroom_main"));
        Assert.IsTrue(world.Secrets["apartment-secret-safe"]);
        Assert.IsFalse(world.Secrets.ContainsKey("market-secret-compartment"));
        Assert.IsFalse(world.Secrets.ContainsKey("salon-secret-gala"));
        Assert.IsFalse(world.Secrets.ContainsKey("secret-controller-pizza"));
        Assert.AreEqual(1, world.Props["fixture-screen"].Mode);
        Assert.AreEqual(1_700_000_000_123d, world.Props["fixture-screen"].Until);
        Assert.IsTrue(world.Characters["fixture-custom"].HasFurnitureId);
        Assert.AreEqual("fixture-cupboard", world.Characters["fixture-custom"].FurnitureId);
        Assert.IsTrue(world.Characters["fixture-fixed-support"].HasFurnitureId);
        Assert.IsNull(world.Characters["fixture-fixed-support"].FurnitureId);
        Assert.IsFalse(world.Characters["lia"].HasFurnitureId);

        var roundTrip = WorldJson.Parse(WorldJson.Serialize(world));
        Assert.AreEqual(world.Gifts.DayOffset, roundTrip.Gifts.DayOffset);
        Assert.AreEqual(world.Props["fixture-screen"].Mode, roundTrip.Props["fixture-screen"].Mode);
        Assert.AreEqual(world.Props["fixture-screen"].Until, roundTrip.Props["fixture-screen"].Until);
        Assert.IsTrue(roundTrip.Decor.ContainsKey("apartment:bedroom_main"));
        Assert.AreEqual("fixture-cupboard", roundTrip.Characters["fixture-custom"].FurnitureId);
        Assert.IsTrue(roundTrip.Characters["fixture-fixed-support"].HasFurnitureId);
        Assert.IsNull(roundTrip.Characters["fixture-fixed-support"].FurnitureId);
        Assert.IsFalse(roundTrip.Characters["lia"].HasFurnitureId);
    }

    [Test]
    public void Geometry_ContainsSixHomeRoomsInTwoBandsAndElevatorTargets()
    {
        GeometryData.ResetCacheForTests();
        var geometry = GeometryData.Load();
        var home = geometry.Buildings["apartment"];
        CollectionAssert.AreEqual(new[] { "living", "kitchen", "garden" }, home.Bands[0].Rooms.Select(room => room.Id).ToArray());
        CollectionAssert.AreEqual(new[] { "bedroom_main", "bedroom_kids", "bathroom" }, home.Bands[1].Rooms.Select(room => room.Id).ToArray());
        Assert.AreEqual(2, home.Elevator.Count);
        Assert.AreEqual("apartment-elevator", home.Elevator[0].PropId);
        Assert.AreEqual(1, home.Elevator[0].DestinationBand);
        Assert.AreEqual("bedroom_main", home.Elevator[0].DestinationRoomId);
        Assert.AreEqual(0, home.Elevator[1].DestinationBand);
        Assert.AreEqual("living", home.Elevator[1].DestinationRoomId);
    }

    [Test]
    public void PlaceCharacter_ToDrawer_ClearsPose()
    {
        var world = WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);
        var seatedKitchen = CharacterPlacement.Room("apartment", "kitchen", 63, 419);
        world = Characters.PlaceCharacter(world, "lia", seatedKitchen);
        Assert.AreEqual("seated", world.Characters["lia"].Pose);

        world = Characters.PlaceCharacter(world, "lia", CharacterPlacement.Drawer());
        Assert.That(world.Characters["lia"].Pose, Is.Null.Or.Empty);
        Assert.AreEqual("drawer", world.Characters["lia"].Placement.Kind);
    }
}
