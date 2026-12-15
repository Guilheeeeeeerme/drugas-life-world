using System.Linq;
using Drugas.Domain;
using NUnit.Framework;
using UnityEngine;

public class DomainFixtureTests
{
    [Test]
    public void InitialFixture_ContainsLia()
    {
        var json = Resources.Load<TextAsset>("Fixtures/initial-world").text;
        var world = WorldJson.Parse(json);
        Assert.IsTrue(world.Characters.ContainsKey("lia"));
        Assert.AreEqual(6, world.Characters.Count);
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