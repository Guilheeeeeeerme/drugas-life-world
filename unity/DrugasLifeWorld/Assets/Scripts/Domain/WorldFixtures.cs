namespace Drugas.Domain
{
    public static class WorldFixtures
    {
        public static WorldState BuildAfterSandwichWorld(WorldState initial)
        {
            var kitchen = CharacterPlacement.Room("apartment", "kitchen", 180, 410);
            var world = initial.WithScreen("apartment");
            world = Characters.PlaceCharacter(world, "lia", kitchen);
            world = Interactions.EquipItem(world, "lia", "market-bread", "left");
            world = Interactions.EquipItem(world, "lia", "market-cheese", "right");
            world = DropRules.ResolveDrop(world, "market-bread", Placement.Container(WorldIds.CookerId, 25, 25));
            world = DropRules.ResolveDrop(world, "market-cheese", Placement.Container(WorldIds.CookerId, 45, 25));
            return Recipes.PrepareRecipe(world, WorldIds.CookerId);
        }
    }
}