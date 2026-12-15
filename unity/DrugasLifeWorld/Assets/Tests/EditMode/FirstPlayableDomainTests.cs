using System.Linq;
using Drugas.Domain;
using NUnit.Framework;
using UnityEngine;

/// <summary>Domain steps aligned with tests/e2e/first-playable.spec.ts.</summary>
public class FirstPlayableDomainTests
{
  [Test]
  public void SandwichLoop_EquipCookConsume()
  {
    var world = WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);

    world = world.WithScreen("market");
    var marketSpot = CharacterPlacement.Room("market", "shop", 180, 410);
    world = Characters.PlaceCharacter(world, "lia", marketSpot);
    world = Interactions.EquipItem(world, "lia", "market-bread", "left");
    world = Interactions.EquipItem(world, "lia", "market-cheese", "right");

    Assert.AreEqual("hand", world.Items["market-bread"].Placement.Kind);
    Assert.AreEqual("lia", world.Items["market-bread"].Placement.CharacterId);
    Assert.AreEqual("left", world.Items["market-bread"].Placement.Slot);
    Assert.AreEqual("right", world.Items["market-cheese"].Placement.Slot);

    world = world.WithScreen("apartment");
    var kitchen = CharacterPlacement.Room("apartment", "kitchen", 180, 410);
    world = Characters.PlaceCharacter(world, "lia", kitchen);

    world = DropRules.ResolveDrop(
      world,
      "market-bread",
      Placement.Container(WorldIds.CookerId, 25, 25));
    world = DropRules.ResolveDrop(
      world,
      "market-cheese",
      Placement.Container(WorldIds.CookerId, 45, 25));

    Assert.IsFalse(world.Items.Values.Any(i => i.Kind == "hot-sandwich"));
    foreach (var id in new[] { "market-bread", "market-cheese" })
      Assert.AreEqual(WorldIds.CookerId, world.Items[id].Placement.ContainerId);

    var (cooked, cookMessage) = Drugas.Presentation.RecipeCook.TapCooker(world, WorldIds.CookerId);
    Assert.That(cookMessage, Does.Contain("Sanduíche quente"));
    world = cooked;

    Assert.AreEqual("removed", world.Items["market-bread"].Placement.Kind);
    Assert.AreEqual("removed", world.Items["market-cheese"].Placement.Kind);
    var sandwich = world.Items.Values.First(i => i.Kind == "hot-sandwich");
    Assert.AreEqual("market-bread-prepared", sandwich.Id);

    world = Interactions.ConsumeItem(world, "lia", sandwich.Id);
    Assert.AreEqual("removed", world.Items[sandwich.Id].Placement.Kind);
  }

  [Test]
  public void RecipeCook_TapCooker_WhenIngredientsReady()
  {
    var world = WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);
    world = Characters.PlaceCharacter(
      world,
      "lia",
      CharacterPlacement.Room("apartment", "kitchen", 180, 410));
    world = Interactions.EquipItem(world, "lia", "market-bread", "left");
    world = Interactions.EquipItem(world, "lia", "market-cheese", "right");
    world = DropRules.ResolveDrop(world, "market-bread", Placement.Container(WorldIds.CookerId, 25, 25));
    world = DropRules.ResolveDrop(world, "market-cheese", Placement.Container(WorldIds.CookerId, 45, 25));

    var (cooked, message) = Drugas.Presentation.RecipeCook.TapCooker(world, WorldIds.CookerId);
    Assert.That(message, Does.Contain("Sanduíche quente"));
    Assert.IsTrue(cooked.Items.Values.Any(i => i.Kind == "hot-sandwich"));
  }
}