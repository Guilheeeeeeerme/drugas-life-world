using System.Collections.Generic;

namespace Drugas.Domain
{
    public static class WorldFixtures
    {
        public static WorldState BuildAfterSandwichWorld(WorldState initial)
        {
            var kitchen = CharacterPlacement.Room("apartment", "kitchen", 180, 410);
            var world = initial with { Screen = "apartment" };
            world = Characters.PlaceCharacter(world, "lia", kitchen);
            world = Interactions.EquipItem(world, "lia", "market-bread", "left");
            world = Interactions.EquipItem(world, "lia", "market-cheese", "right");
            world = DropRules.ResolveDrop(world, "market-bread", Placement.Container(WorldIds.CookerId, 25, 25));
            world = DropRules.ResolveDrop(world, "market-cheese", Placement.Container(WorldIds.CookerId, 45, 25));
            return Recipes.PrepareRecipe(world, WorldIds.CookerId);
        }

        public static WorldState BuildAfterRestoreKeepsDecorWorld(WorldState initial)
        {
            var world = initial with { Screen = "apartment", SoundEnabled = false };
            world = Characters.PlaceCharacter(world, "lia", CharacterPlacement.Room("apartment", "kitchen", 180, 410));
            world = Interactions.EquipItem(world, "lia", "apartment-bread", "left");
            world = Interactions.ConsumeItem(world, "lia", "apartment-apple");

            world = DecorEditor.AddFurniture(world, "bedroom_main", "fixture-cupboard", "mint-cupboard", 220, 420);
            world = Interactions.ActivateProp(world, "fixture-cupboard");
            world = DropRules.ResolveDrop(world, "apartment-cheese", Placement.Container("fixture-cupboard", 24, 35));

            world = DecorEditor.AddFurniture(world, "bedroom_main", "fixture-screen", "mint-screen", 80, 300);
            world = Interactions.ActivateProp(world, "fixture-screen");
            world = world with
            {
                Props = new Dictionary<string, PropState>(world.Props)
                {
                    ["fixture-screen"] = world.Props["fixture-screen"] with { Until = 1700000000123d },
                },
            };

            world = Secrets.PropTapped(world, "apartment-kitchen-picture", 0);
            world = Secrets.PropTapped(world, "apartment-bedroom-plant", 0);
            world = Secrets.ItemDroppedOnProp(world, "apartment-secret-safe", "apartment-secret-key");

            world = world with
            {
                Characters = new Dictionary<string, Character>(world.Characters)
                {
                    ["fixture-custom"] = new Character
                    {
                        Id = "fixture-custom",
                        Name = "Fixture Custom",
                        Custom = true,
                        Expression = "love",
                        Appearance = new Dictionary<string, string> { ["skin"] = "f2ad8b", ["hair"] = "53314a" },
                        Placement = CharacterPlacement.Room("apartment", "bedroom_main", 220, 411),
                        Pose = "seated",
                        HasFurnitureId = true,
                        FurnitureId = "fixture-cupboard",
                    },
                    ["fixture-fixed-support"] = new Character
                    {
                        Id = "fixture-fixed-support",
                        Name = "Fixture Fixed",
                        Custom = true,
                        Expression = "smile",
                        Appearance = new Dictionary<string, string> { ["skin"] = "b97757" },
                        Placement = CharacterPlacement.Drawer(),
                        HasFurnitureId = true,
                    },
                },
            };

            world = Gifts.ClaimGift(world, "2026-12-15");
            world = Gifts.TapGift(Gifts.TapGift(Gifts.TapGift(world, "post-package-handheld-console"), "post-package-handheld-console"), "post-package-handheld-console");
            world = world with
            {
                Items = new Dictionary<string, WorldItem>(world.Items)
                {
                    ["post-gift-handheld-console"] = new WorldItem
                    {
                        Id = "post-gift-handheld-console",
                        Kind = "handheld-console",
                        Placement = Placement.Surface("market", "shop", "floor", 88, 44),
                    },
                },
            };
            world = Gifts.AdvanceGiftDay(world);
            world = Gifts.ClaimGift(world, "2026-12-15");
            world = Gifts.TapGift(world, "post-package-plush");

            return WorldRestore.RestoreWorld(world, initial);
        }
    }
}
