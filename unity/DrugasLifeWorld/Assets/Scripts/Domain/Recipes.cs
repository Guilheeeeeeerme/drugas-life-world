using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    sealed class Recipe
    {
        public string[] Appliances { get; init; }
        public string[] Ingredients { get; init; }
        public string Output { get; init; }
        public (string ingredient, string kind)? Byproduct { get; init; }
    }

    public static class Recipes
    {
        static readonly Recipe[] RecipeList =
        {
            new() { Appliances = new[] { "cooker", "griddle" }, Ingredients = new[] { "bread", "cheese" }, Output = "hot-sandwich" },
            new() { Appliances = new[] { "cooker", "griddle" }, Ingredients = new[] { "bread", "cheese", "meat" }, Output = "hamburger" },
            new() { Appliances = new[] { "cooker", "griddle" }, Ingredients = new[] { "bread", "cheese", "egg" }, Output = "complete-sandwich", Byproduct = ("egg", "eggshell") },
            new() { Appliances = new[] { "pot" }, Ingredients = new[] { "pasta", "tomato" }, Output = "cooked-pasta" },
            new() { Appliances = new[] { "oven" }, Ingredients = new[] { "pasta", "cheese", "tomato" }, Output = "pizza" },
            new() { Appliances = new[] { "oven" }, Ingredients = new[] { "flour", "strawberry" }, Output = "decorated-cake" },
            new() { Appliances = new[] { "oven" }, Ingredients = new[] { "flour", "egg", "strawberry" }, Output = "strawberry-cake", Byproduct = ("egg", "eggshell") },
            new() { Appliances = new[] { "blender" }, Ingredients = new[] { "milk", "banana" }, Output = "smoothie", Byproduct = ("banana", "banana-peel") },
            new() { Appliances = new[] { "blender" }, Ingredients = new[] { "milk", "strawberry" }, Output = "smoothie" },
            new() { Appliances = new[] { "cooker", "pan", "griddle" }, Ingredients = new[] { "egg" }, Output = "fried-egg", Byproduct = ("egg", "eggshell") },
            new() { Appliances = new[] { "cooker", "griddle" }, Ingredients = new[] { "sausage", "bread" }, Output = "hot-dog" },
            new() { Appliances = new[] { "coffee-machine" }, Ingredients = new[] { "mug" }, Output = "foamy-coffee" },
            new() { Appliances = new[] { "chocolate-machine" }, Ingredients = new[] { "mug" }, Output = "hot-chocolate" },
            new() { Appliances = new[] { "washer" }, Ingredients = new[] { "clothes", "soap" }, Output = "clean-clothes" },
            new() { Appliances = new[] { "foam-mixer" }, Ingredients = new[] { "foam-blue", "foam-yellow" }, Output = "foam-green" },
        };

        public static WorldState PrepareRecipe(WorldState world, string applianceId)
        {
            if (!world.Props.TryGetValue(applianceId, out var appliance) || appliance.Open == false)
                return world;

            var loaded = world.Items.Values
                .Where(i => i.Placement?.Kind == "container" && i.Placement.ContainerId == applianceId)
                .ToList();

            Recipe selected = null;
            List<WorldItem> used = new();
            foreach (var recipe in RecipeList)
            {
                if (!recipe.Appliances.Contains(appliance.Kind) || recipe.Ingredients.Length <= used.Count)
                    continue;
                var matches = new List<WorldItem>();
                foreach (var ingredient in recipe.Ingredients)
                {
                    var match = loaded.FirstOrDefault(entry => entry.Kind == ingredient && !matches.Contains(entry));
                    if (match != null) matches.Add(match);
                }

                if (matches.Count != recipe.Ingredients.Length) continue;
                selected = recipe;
                used = matches;
            }

            if (selected == null) return world;

            var items = new Dictionary<string, WorldItem>(world.Items);
            foreach (var input in used)
                items[input.Id] = new WorldItem { Id = input.Id, Kind = input.Kind, Placement = Placement.Removed() };

            var source = used[0];
            var id = AvailableId(items, $"{source.Id}-prepared");
            items[id] = new WorldItem { Id = id, Kind = selected.Output, Placement = source.Placement };

            if (selected.Byproduct is { } byproduct)
            {
                var leftover = used.First(i => i.Kind == byproduct.ingredient);
                var leftoverId = AvailableId(items, $"{leftover.Id}-leftover");
                var placement = leftover.Placement;
                if (placement?.Kind == "container")
                    placement = placement.WithPosition(placement.X, System.Math.Max(0, placement.Y - 17));
                items[leftoverId] = new WorldItem { Id = leftoverId, Kind = byproduct.kind, Placement = placement };
            }

            return world.WithItems(items);
        }

        static string AvailableId(Dictionary<string, WorldItem> items, string baseId)
        {
            var id = baseId;
            var suffix = 2;
            while (items.ContainsKey(id))
            {
                id = $"{baseId}-{suffix++}";
            }

            return id;
        }
    }
}