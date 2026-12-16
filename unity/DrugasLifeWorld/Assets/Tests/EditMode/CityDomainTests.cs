using System.Collections.Generic;
using System.IO;
using System.Linq;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;

public class CityDomainTests
{
    static WorldState Initial() => WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);
    static WorldState Clone(WorldState world) => WorldJson.Parse(WorldJson.Serialize(world));
    static string Shared(string name) => Path.GetFullPath(Path.Combine(Application.dataPath, "../../../shared", name));

    static WorldState WithLia(WorldState world, CharacterPlacement placement, string pose = null)
    {
        var lia = world.Characters["lia"];
        world.Characters["lia"] = new Character
        {
            Id = lia.Id,
            Name = lia.Name,
            Custom = lia.Custom,
            Appearance = lia.Appearance,
            Placement = placement,
            Expression = lia.Expression,
            Pose = pose,
            HasFurnitureId = lia.HasFurnitureId,
            FurnitureId = lia.FurnitureId,
        };
        return world;
    }

    static WorldState WithSound(WorldState world, bool enabled) =>
        new()
        {
            Screen = world.Screen,
            SoundEnabled = enabled,
            Characters = world.Characters,
            Items = world.Items,
            Props = world.Props,
            Decor = world.Decor,
            Secrets = world.Secrets,
            Gifts = world.Gifts,
        };

    [Test]
    public void Migration_ReportsOutcomesAndPreservesLegacyCreativeWork()
    {
        var storage = new MemoryWorldSaveStorage();
        var legacyWorld = WithLia(Initial(), CharacterPlacement.Room("apartment", "bedroom_main", 180, 319));
        legacyWorld.Decor["apartment:bedroom_main"] = new RoomDecor
        {
            WallId = "night-wall",
            Furniture = new Dictionary<string, Furniture>
            {
                ["bed"] = new Furniture { CatalogId = "rose-bed", X = 180, Y = 328, Mirrored = true },
            },
        };
        var legacy = WorldJson.Serialize(legacyWorld)
            .Replace("bedroom_main", "bedroom")
            .Replace("apartment:bedroom", "bedroom")
            .Replace("\"dayOffset\": 0,", string.Empty)
            .Replace("\"apartment-elevator\": {", "\"removed-elevator\": {");
        storage.SetItem(Persistence.WorldSaveKey, "{\"schemaVersion\":1,\"world\":" + legacy.Trim() + "}");

        var result = Persistence.LoadWorldWithOutcome(storage, Initial);
        Assert.AreEqual(PersistenceOutcome.migrated, result.Outcome);
        Assert.AreEqual("bedroom_main", result.World.Characters["lia"].Placement.RoomId);
        Assert.IsTrue(result.World.Decor.ContainsKey("apartment:bedroom_main"));
        Assert.AreEqual(0, result.World.Gifts.DayOffset);
        Assert.AreEqual(1, result.World.Props["apartment-elevator"].Mode);

        var empty = new MemoryWorldSaveStorage();
        Assert.AreEqual(PersistenceOutcome.reset_initial, Persistence.LoadWorldWithOutcome(empty, Initial).Outcome);
        empty.SetItem(Persistence.WorldSaveKey, "{\"schemaVersion\":3,\"world\":{}}");
        Assert.AreEqual(PersistenceOutcome.schema_reject, Persistence.LoadWorldWithOutcome(empty, Initial).Outcome);
        var malformed = new MemoryWorldSaveStorage();
        malformed.SetItem(Persistence.WorldSaveKey, "{");
        Assert.AreEqual(PersistenceOutcome.validation_fail, Persistence.LoadWorldWithOutcome(malformed, Initial).Outcome);
    }

    [Test]
    public void Restore_KeepsCreativeWorkAndResetsOnlyNativeState()
    {
        var world = WithLia(Initial(), CharacterPlacement.Room("apartment", "kitchen", 180, 410), "standing");
        world = Interactions.EquipItem(world, "lia", "apartment-bread", "left");
        world = Interactions.ConsumeItem(world, "lia", "apartment-apple");
        world.Decor["apartment:bedroom_main"] = new RoomDecor
        {
            Furniture = new Dictionary<string, Furniture>
            {
                ["fixture-cupboard"] = new Furniture { CatalogId = "mint-cupboard", X = 220, Y = 420 },
            },
        };
        world.Props["fixture-cupboard"] = new PropState { Kind = "cabinet", Open = true };
        world = DropRules.ResolveDrop(world, "apartment-cheese", Placement.Container("fixture-cupboard", 24, 35));
        world.Secrets["apartment-secret-safe"] = true;
        world = Gifts.ClaimGift(world, "2026-12-15");
        world = Gifts.TapGift(Gifts.TapGift(Gifts.TapGift(world, "post-package-handheld-console"), "post-package-handheld-console"), "post-package-handheld-console");
        world.Items["post-gift-handheld-console"] = new WorldItem
        {
            Id = "post-gift-handheld-console",
            Kind = "handheld-console",
            Placement = Placement.Surface("market", "shop", "floor", 88, 44),
        };
        world.Characters["fixture-custom"] = new Character
        {
            Id = "fixture-custom",
            Name = "Fixture Custom",
            Custom = true,
            Expression = "love",
            Appearance = new Dictionary<string, string> { ["skin"] = "f2ad8b" },
            Placement = CharacterPlacement.Room("apartment", "bedroom_main", 220, 411),
            Pose = "seated",
            HasFurnitureId = true,
            FurnitureId = "fixture-cupboard",
        };
        world = WithSound(world, false);

        var restored = WorldRestore.RestoreWorld(world, Initial());
        Assert.IsTrue(restored.Decor.ContainsKey("apartment:bedroom_main"));
        Assert.IsTrue(restored.Secrets["apartment-secret-safe"]);
        Assert.AreEqual(world.Items["apartment-cheese"].Placement.ContainerId, restored.Items["apartment-cheese"].Placement.ContainerId);
        Assert.AreEqual("hand", restored.Items["apartment-bread"].Placement.Kind);
        Assert.AreEqual("market", restored.Items["post-gift-handheld-console"].Placement.Building);
        Assert.AreEqual("fixture-custom", restored.Characters["fixture-custom"].Id);
        Assert.AreEqual("seated", restored.Characters["fixture-custom"].Pose);
        Assert.AreEqual("fixture-cupboard", restored.Characters["fixture-custom"].FurnitureId);
        Assert.AreEqual(Initial().Items["apartment-apple"].Placement.Kind, restored.Items["apartment-apple"].Placement.Kind);
        Assert.AreEqual(Initial().Props["apartment-secret-safe"].Open, restored.Props["apartment-secret-safe"].Open);
        Assert.IsFalse(restored.SoundEnabled);
    }

    [Test]
    public void Restore_KeepsDiscoveryRewardContainersReachable()
    {
        var safe = Secrets.PropTapped(Initial().WithScreen("apartment"), "apartment-kitchen-picture", 0);
        safe = Secrets.PropTapped(safe, "apartment-bedroom-plant", 0);
        safe = Secrets.ItemDroppedOnProp(safe, "apartment-secret-safe", "apartment-secret-key");
        var market = Secrets.PropTapped(Initial().WithScreen("market"), "market-plant", 0);
        foreach (var id in new[] { "market-blue", "market-yellow", "market-red" })
            market = Secrets.PropTapped(market, id, 0);

        var restoredSafe = WorldRestore.RestoreWorld(safe, Initial());
        Assert.IsTrue(restoredSafe.Secrets["apartment-secret-safe"]);
        Assert.AreEqual(true, restoredSafe.Props["apartment-secret-safe"].Open);
        Assert.IsTrue(restoredSafe.Items.ContainsKey("secret-safe-crown"));

        var restoredMarket = WorldRestore.RestoreWorld(market, Initial());
        Assert.IsTrue(restoredMarket.Secrets["market-secret-compartment"]);
        Assert.AreEqual(true, restoredMarket.Props["market-secret-compartment"].Open);
        Assert.IsTrue(restoredMarket.Items.ContainsKey("secret-market-cake"));

        var untouched = WorldRestore.RestoreWorld(Initial(), Initial());
        Assert.AreEqual(Initial().Props["apartment-secret-safe"].Open, untouched.Props["apartment-secret-safe"].Open);
    }

    [Test]
    public void Summon_RoomFollowsTheActiveHomeBand()
    {
        var upper = Interactions.ActivateProp(Initial().WithScreen("apartment"), "apartment-elevator");
        Assert.AreEqual("kitchen", GeometryConfig.SummonRoomFor("apartment", Initial().WithScreen("apartment")));
        Assert.AreEqual("bedroom_main", GeometryConfig.SummonRoomFor("apartment", upper));
        Assert.AreEqual("shop", GeometryConfig.SummonRoomFor("market", Initial()));
        Assert.AreEqual("classroom", GeometryConfig.SummonRoomFor("school", Initial()));
    }

    [Test]
    public void Gifts_OffsetDoesNotBypassPendingAndPlacedGiftsReconcile()
    {
        var world = Gifts.ClaimGift(Initial(), "2026-12-14");
        var advanced = Gifts.AdvanceGiftDay(world);
        Assert.IsFalse(Gifts.GiftAvailable(advanced, "2026-12-14"));
        world = Gifts.TapGift(Gifts.TapGift(Gifts.TapGift(world, "post-package-handheld-console"), "post-package-handheld-console"), "post-package-handheld-console");
        advanced = Gifts.AdvanceGiftDay(world);
        Assert.IsTrue(Gifts.GiftAvailable(advanced, "2026-12-14"));
        var second = Gifts.ClaimGift(advanced, "2026-12-14");
        Assert.AreEqual("2026-12-15", second.Gifts.LastClaimDay);
        Assert.AreEqual(1, second.Gifts.DayOffset);

        var restored = WorldRestore.RestoreWorld(Gifts.TapGift(second, "post-package-plush"), Initial());
        Assert.IsFalse(restored.Items.ContainsKey("post-gift-plush"));
        restored = Gifts.TapGift(Gifts.TapGift(restored, "post-package-plush"), "post-package-plush");
        Assert.IsTrue(restored.Items.ContainsKey("post-gift-plush"));
    }

    [Test]
    public void Discoveries_SafeAndMarketUseExistingObjectRules()
    {
        var safe = Secrets.PropTapped(Initial().WithScreen("apartment"), "apartment-kitchen-picture", 0);
        safe = Secrets.PropTapped(safe, "apartment-bedroom-plant", 0);
        safe = Secrets.ItemDroppedOnProp(safe, "apartment-secret-safe", "apartment-secret-key");
        Assert.IsTrue(safe.Secrets["apartment-secret-safe"]);
        Assert.IsTrue(safe.Items.ContainsKey("secret-safe-crown"));
        Assert.AreEqual(safe, Secrets.ItemDroppedOnProp(safe, "apartment-secret-safe", "apartment-secret-key"));

        var market = Secrets.PropTapped(Initial().WithScreen("market"), "market-plant", 0);
        foreach (var id in new[] { "market-blue", "market-yellow", "market-red" }) market = Secrets.PropTapped(market, id, 0);
        Assert.IsTrue(market.Secrets["market-secret-compartment"]);
        Assert.IsTrue(market.Items.ContainsKey("secret-market-cake"));
    }

    [Test]
    public void Discoveries_SalonAndComboUseCharacterState()
    {
        var salon = WithLia(Initial().WithScreen("salon"), CharacterPlacement.Room("salon", "style", 74, 356), "seated");
        salon.Characters["lia"].Appearance["shine"] = "on";
        salon.Items["salon-outfit-star-tiara"] = new WorldItem
        {
            Id = "salon-outfit-star-tiara",
            Kind = "star-tiara",
            Placement = Placement.Worn("lia", "head"),
        };
        salon = Secrets.CharacterChanged(salon, "lia");
        Assert.IsTrue(salon.Secrets["salon-secret-gala"]);
        Assert.IsTrue(salon.Items.ContainsKey("secret-salon-dress"));

        var combo = WithLia(Initial().WithScreen("market"), CharacterPlacement.Room("market", "shop", 180, 405), "standing");
        combo.Items["apartment-controller"] = new WorldItem { Id = "apartment-controller", Kind = "game-controller", Placement = Placement.Hand("lia", "left") };
        combo.Items["slice"] = new WorldItem { Id = "slice", Kind = "pizza-slice", Placement = Placement.Hand("lia", "right") };
        combo = Secrets.CharacterChanged(combo, "lia");
        Assert.IsTrue(combo.Secrets["secret-controller-pizza"]);
        Assert.IsTrue(combo.Items.ContainsKey("secret-combo-pet"));
    }

    [Test]
    public void SchoolAndCareActivities_MatchRecipesCapacitiesAndRejection()
    {
        var world = Interactions.ActivateProp(Initial(), "school-classroom-board");
        Assert.AreEqual(1, world.Props["school-classroom-board"].Mode);
        world = Interactions.ActivateProp(world, "school-lockers-locker");
        foreach (var id in new[] { "school-chalk", "school-foam-blue", "school-foam-yellow" })
            world = DropRules.ResolveDrop(world, id, Placement.Container("school-lockers-locker", 30, 30));
        var full = DropRules.ResolveDropWithDiagnostics(world, "apartment-bread", Placement.Container("school-lockers-locker", 30, 30));
        Assert.AreEqual("container-full", full.RejectReason);
        Assert.AreSame(world, full.World);

        world = DropRules.ResolveDrop(world, "school-foam-blue", Placement.Container("school-lab-mixer", 30, 30));
        world = DropRules.ResolveDrop(world, "school-foam-yellow", Placement.Container("school-lab-mixer", 30, 30));
        world = Interactions.ActivateProp(world, "school-lab-mixer");
        Assert.IsTrue(world.Items.Values.Any(item => item.Kind == "foam-green"));
        Assert.AreEqual(1, world.Props["school-lab-mixer"].Mode);

        world = WithLia(world, CharacterPlacement.Room("care", "clinic", 180, 410), "standing");
        world = Characters.SetExpression(world, "lia", "cry");
        world = CareActivities.ApplyCareDrop(world, "care-bandage", "care-clinic-bed");
        Assert.AreEqual("smile", world.Characters["lia"].Expression);
        Assert.AreEqual("removed", world.Items["care-bandage"].Placement.Kind);
        world = CareActivities.ApplyCareDrop(world, "care-pet-treat", "care-vet-bowl");
        Assert.AreEqual(1, world.Props["care-vet-bowl"].Mode);
        Assert.AreEqual("removed", world.Items["care-pet-treat"].Placement.Kind);
        Assert.AreEqual(world, CareActivities.ApplyCareDrop(world, "school-chalk", "care-vet-bowl"));
    }

    [Test]
    public void DropRules_ReportClosedCycleOccupiedAndMissingActor()
    {
        var world = Initial();
        Assert.AreEqual("container-closed", DropRules.ResolveDropWithDiagnostics(world, "apartment-bread", Placement.Container(WorldIds.CabinetId, 0, 0)).RejectReason);
        Assert.AreEqual("missing-actor", DropRules.ResolveDropWithDiagnostics(world, "apartment-bread", Placement.Hand("missing", "left")).RejectReason);
        world.Items["box"] = new WorldItem { Id = "box", Kind = "box", Placement = Placement.Removed() };
        world.Items["bag"] = new WorldItem { Id = "bag", Kind = "bag", Placement = Placement.Container("box", 0, 0) };
        Assert.AreEqual("container-cycle", DropRules.ResolveDropWithDiagnostics(world, "box", Placement.Container("bag", 0, 0)).RejectReason);
        world.Items["apartment-bread"] = new WorldItem { Id = "apartment-bread", Kind = "bread", Placement = Placement.Hand("lia", "left") };
        Assert.AreEqual("occupied-slot", DropRules.ResolveDropWithDiagnostics(world, "apartment-cheese", Placement.Hand("lia", "left")).RejectReason);
    }

    [Test]
    public void Characters_FurnitureSupportAndSalonStationSurvive()
    {
        var world = Initial();
        world.Decor["apartment:bedroom_main"] = new RoomDecor
        {
            Furniture = new Dictionary<string, Furniture>
            {
                ["my-bed"] = new Furniture { CatalogId = "rose-bed", X = 180, Y = 328 },
            },
        };
        world = Characters.PlaceCharacter(world, "lia", CharacterPlacement.Room("apartment", "bedroom_main", 180, 328));
        Assert.IsTrue(world.Characters["lia"].HasFurnitureId);
        Assert.AreEqual("my-bed", world.Characters["lia"].FurnitureId);
        Assert.AreEqual("resting", world.Characters["lia"].Pose);

        world = Characters.PlaceCharacter(world, "lia", CharacterPlacement.Room("salon", "style", 74, 356));
        Assert.AreEqual("seated", world.Characters["lia"].Pose);
        Assert.IsFalse(world.Characters["lia"].HasFurnitureId);
        var occupied = Characters.PlaceCharacter(world, "bento", CharacterPlacement.Room("salon", "style", 74, 356));
        Assert.AreSame(world, occupied);
    }

    [Test]
    public void RestoreFixtureBuilder_MatchesSharedGoldenState()
    {
        var expected = WorldJson.Parse(File.ReadAllText(Shared("fixtures/after-restore-keeps-decor.json")));
        var built = WorldFixtures.BuildAfterRestoreKeepsDecorWorld(Initial());
        Assert.AreEqual(WorldJson.Serialize(expected), WorldJson.Serialize(built));
    }

    [Test]
    public void SharedPackAndTokenResources_AreByteIdentical()
    {
        foreach (var relative in new[] { "packs/city.json", "geometry.json", "style-tokens.json" })
        {
            var resourceName = relative == "packs/city.json" ? "Packs/city" : relative == "geometry.json" ? "Geometry" : "StyleTokens";
            CollectionAssert.AreEqual(File.ReadAllBytes(Shared(relative)), Resources.Load<TextAsset>(resourceName).bytes);
        }
    }
}
