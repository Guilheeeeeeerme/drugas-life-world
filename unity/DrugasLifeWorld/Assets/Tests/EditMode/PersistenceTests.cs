using System.Collections.Generic;
using Drugas.Domain;
using NUnit.Framework;
using UnityEngine;

public class PersistenceTests
{
    static WorldState Initial() =>
        WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);

    static WorldState WithScreen(WorldState world, string screen) =>
        new()
        {
            Screen = screen,
            SoundEnabled = world.SoundEnabled,
            Characters = world.Characters,
            Items = world.Items,
            Props = world.Props,
            Decor = world.Decor,
            Secrets = world.Secrets,
            Gifts = world.Gifts,
        };

    static WorldItem BoxedItem(string id, string containerId) =>
        new()
        {
            Id = id,
            Kind = "box",
            Placement = Placement.Container(containerId, 0, 0),
        };

    [Test]
    public void Load_Corrupt_KeepsPrevious()
    {
        var storage = new MemoryWorldSaveStorage();
        var previous = WithScreen(Initial(), "market");
        Assert.IsTrue(Persistence.SaveWorld(storage, previous));
        Assert.IsTrue(Persistence.SaveWorld(storage, WithScreen(previous, "apartment")));

        storage.SetItem(Persistence.WorldSaveKey, "{");
        Assert.That(WorldJson.Serialize(Persistence.LoadWorld(storage, Initial)), Is.EqualTo(WorldJson.Serialize(previous)));
        Assert.IsTrue(previous.Characters.ContainsKey("lia"));
    }

    [Test]
    public void Load_InvalidPrimary_RecoversBackup()
    {
        var storage = new MemoryWorldSaveStorage();
        var previous = WithScreen(Initial(), "market");
        var corruptItems = new Dictionary<string, WorldItem>(previous.Items)
        {
            ["toy"] = new WorldItem
            {
                Id = "toy",
                Kind = "toy",
                Placement = Placement.Hand("missing", "left"),
            },
        };
        var corrupt = new WorldState
        {
            Screen = "apartment",
            SoundEnabled = previous.SoundEnabled,
            Characters = previous.Characters,
            Items = corruptItems,
            Props = previous.Props,
            Decor = previous.Decor,
            Secrets = previous.Secrets,
            Gifts = previous.Gifts,
        };

        Assert.IsTrue(Persistence.SaveWorld(storage, previous));
        storage.SetItem(
            Persistence.WorldSaveKey,
            "{\"schemaVersion\":1,\"world\":" + WorldJson.Serialize(corrupt).Trim() + "}");

        Assert.That(WorldJson.Serialize(Persistence.LoadWorld(storage, Initial)), Is.EqualTo(WorldJson.Serialize(previous)));
        Assert.IsFalse(Persistence.SaveWorld(storage, corrupt));
        Assert.IsTrue(Persistence.SaveWorld(storage, WithScreen(previous, "map")));
        storage.RemoveItem(Persistence.WorldSaveKey);
        Assert.That(WorldJson.Serialize(Persistence.LoadWorld(storage, Initial)), Is.EqualTo(WorldJson.Serialize(previous)));
    }

    [Test]
    public void SaveWorld_NestedPortableContainersInProp()
    {
        var storage = new MemoryWorldSaveStorage();
        var world = new WorldState
        {
            Screen = Initial().Screen,
            SoundEnabled = Initial().SoundEnabled,
            Characters = Initial().Characters,
            Items = new Dictionary<string, WorldItem>
            {
                ["outer"] = BoxedItem("outer", WorldIds.CabinetId),
                ["inner"] = BoxedItem("inner", "outer"),
            },
            Props = Initial().Props,
            Decor = Initial().Decor,
            Secrets = Initial().Secrets,
            Gifts = Initial().Gifts,
        };

        Assert.IsTrue(Persistence.SaveWorld(storage, world));
        Assert.That(
            WorldJson.Serialize(Persistence.LoadWorld(storage, Initial)),
            Is.EqualTo(WorldJson.Serialize(world)));
    }

    [Test]
    public void Restore_KeepsCustomAvatarsAndClaimedGifts()
    {
        var initial = Initial();
        var avatar = new Character
        {
            Id = "custom-lu",
            Name = "Lu",
            Custom = true,
            Expression = "surprise",
            Appearance = new Dictionary<string, string>
            {
                ["skin"] = "skin-03",
                ["hair"] = "hair-07",
                ["outfit"] = "outfit-02",
            },
            Placement = CharacterPlacement.Room("market", "shop", 30, 40),
        };
        var cabinet = WorldIds.CabinetId;
        var props = new Dictionary<string, PropState>(initial.Props);
        props[cabinet] = new PropState { Kind = props[cabinet].Kind, Open = true };
        var world = new WorldState
        {
            Screen = initial.Screen,
            SoundEnabled = false,
            Characters = new Dictionary<string, Character> { [avatar.Id] = avatar },
            Items = initial.Items,
            Props = props,
            Decor = initial.Decor,
            Secrets = new Dictionary<string, bool> { ["key"] = true },
            Gifts = new GiftState
            {
                ClaimedGiftIds = new List<string> { "crown", "toy-camera" },
                LastClaimDay = "2026-12-14",
                Packages = initial.Gifts.Packages,
            },
        };

        var restored = WorldRestore.RestoreWorld(world, initial);
        Assert.That(restored.Characters.Count, Is.EqualTo(initial.Characters.Count + 1));
        Assert.IsTrue(restored.Characters.ContainsKey("lia"));
        Assert.AreEqual(avatar.Appearance, restored.Characters[avatar.Id].Appearance);
        Assert.AreEqual(avatar.Placement, restored.Characters[avatar.Id].Placement);
        Assert.AreEqual(world.Gifts.ClaimedGiftIds, restored.Gifts.ClaimedGiftIds);
        Assert.AreEqual("2026-12-14", restored.Gifts.LastClaimDay);
        Assert.IsFalse(restored.SoundEnabled);
        Assert.IsFalse(restored.Props[cabinet].Open ?? false);
        Assert.AreEqual(world.Secrets, restored.Secrets);
    }
}