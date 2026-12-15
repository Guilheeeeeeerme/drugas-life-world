using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;

namespace Drugas.Presentation
{
  public static class RecipeCook
  {
    static readonly Dictionary<string, string> DishNames = new()
    {
      ["hot-sandwich"] = "Sanduíche quente",
      ["hamburger"] = "Hambúrguer",
      ["complete-sandwich"] = "Sanduíche completo",
      ["fried-egg"] = "Ovo frito",
      ["hot-dog"] = "Cachorro-quente",
    };

    public static (WorldState world, string message) TapCooker(WorldState world, string propId)
    {
      if (propId != WorldIds.CookerId)
        return (world, null);

      var next = Recipes.PrepareRecipe(world, propId);
      if (ReferenceEquals(next, world))
        return (world, "Tente pão e queijo juntos ou um ovo sozinho.");

      var dish = next.Items.Values.FirstOrDefault(item => !world.Items.ContainsKey(item.Id));
      if (dish != null && DishNames.TryGetValue(dish.Kind, out var name))
        return (next, $"{name} pronto! Arraste até a boca do personagem.");

      return (next, "Pronto!");
    }
  }
}