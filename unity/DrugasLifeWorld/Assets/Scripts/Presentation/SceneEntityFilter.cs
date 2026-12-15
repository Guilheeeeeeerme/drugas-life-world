using Drugas.Domain;

namespace Drugas.Presentation
{
  /// <summary>Phaser-style scene membership: building + room for playable stages.</summary>
  public static class SceneEntityFilter
  {
    public static bool CharacterInScene(Character character, string building, string roomId) =>
      character.Placement?.Kind == "room"
      && character.Placement.Building == building
      && character.Placement.RoomId == roomId;

    public static bool ItemInScene(WorldState world, WorldItem item, string building, string roomId)
    {
      var placement = item.Placement;
      if (placement == null || placement.Kind == "removed")
        return false;

      if (placement.Kind is "hand" or "worn")
      {
        if (!world.Characters.TryGetValue(placement.CharacterId, out var character))
          return false;
        return CharacterInScene(character, building, roomId);
      }

      if (placement.Kind == "surface")
        return placement.Building == building && placement.RoomId == roomId;

      if (placement.Building != null && placement.Building != building)
        return false;

      return placement.Kind != "room" || placement.RoomId == roomId;
    }
  }
}