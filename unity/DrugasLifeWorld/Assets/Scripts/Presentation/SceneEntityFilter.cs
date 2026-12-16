using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;

namespace Drugas.Presentation
{
  /// <summary>Phaser-style scene membership: building + active rooms for playable stages.</summary>
  public static class SceneEntityFilter
  {
    public static bool CharacterInScene(Character character, string building, string roomId) =>
      CharacterInScene(character, building, roomId == null ? null : new[] { roomId });

    public static bool CharacterInScene(Character character, string building, IReadOnlyList<string> rooms) =>
      character.Placement?.Kind == "room"
      && character.Placement.Building == building
      && (rooms == null || rooms.Contains(character.Placement.RoomId));

    public static bool ItemInScene(WorldState world, WorldItem item, string building, string roomId) =>
      ItemInScene(world, item, building, roomId == null ? null : new[] { roomId });

    public static bool ItemInScene(WorldState world, WorldItem item, string building, IReadOnlyList<string> rooms)
    {
      var placement = item.Placement;
      if (placement == null || placement.Kind == "removed")
        return false;

      if (placement.Kind is "hand" or "worn")
      {
        if (!world.Characters.TryGetValue(placement.CharacterId, out var character))
          return false;
        return CharacterInScene(character, building, rooms);
      }

      if (placement.Kind == "surface")
        return placement.Building == building && (rooms == null || rooms.Contains(placement.RoomId));

      if (placement.Building != null && placement.Building != building)
        return false;

      return placement.Kind != "room" || rooms == null || rooms.Contains(placement.RoomId);
    }
  }
}
