using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using UnityEngine;

namespace Drugas.Presentation
{
  public static class ItemPlacementGeometry
  {
    public static bool TryScenePosition(
      WorldState world,
      WorldItem item,
      IReadOnlyList<DropZone> zones,
      float roomOffsetX,
      out Vector2 scenePosition)
    {
      scenePosition = default;
      var p = item.Placement;
      if (p == null || p.Kind == "removed")
        return false;

      var geometry = GeometryData.Load();

      if (p.Kind is "hand" or "worn")
      {
        if (!world.Characters.TryGetValue(p.CharacterId, out var character)
            || character.Placement?.Kind != "room")
          return false;
        var actor = DropController.ActorFromCharacter(character, roomOffsetX);
        var offsets = geometry.EquipmentOffsetsForPose(character.Pose);
        if (!offsets.TryGetValue(p.Slot, out var offset))
          return false;
        var hand = p.Kind == "hand";
        scenePosition = new Vector2(
          actor.Position.X + offset.X,
          actor.Position.Y + offset.Y + (hand ? geometry.HandHeldDropYOffset : 0f));
        return true;
      }

      if (p.Kind == "container")
      {
        var zone = zones.FirstOrDefault(z => z.Kind == "container" && z.ContainerId == p.ContainerId);
        if (zone == null) return false;
        scenePosition = new Vector2(zone.X + p.X, zone.Y + p.Y);
        return true;
      }

      if (p.Kind == "surface")
      {
        var zone = zones.FirstOrDefault(z =>
          z.Kind == "surface"
          && z.Building == p.Building
          && z.RoomId == p.RoomId
          && z.SurfaceId == p.SurfaceId);
        if (zone == null) return false;
        scenePosition = new Vector2(zone.X + p.X, zone.Y + p.Y);
        return true;
      }

      return false;
    }
  }
}