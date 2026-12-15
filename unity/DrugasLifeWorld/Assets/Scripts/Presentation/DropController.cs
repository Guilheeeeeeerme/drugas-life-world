using System;
using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;

namespace Drugas.Presentation
{
  public sealed class SceneActor
  {
    public string Id;
    public Point Position;
    public Bounds Bounds;
    public string Pose;
  }

  public static class DropController
  {
    const float HandX = 41f;

    public static WorldState ResolveItemDrop(
      WorldState world,
      string itemId,
      Point scenePoint,
      string building,
      IReadOnlyList<DropZone> zones,
      IReadOnlyList<SceneActor> actors)
    {
      var characterDrop = TryCharacterDrop(world, itemId, scenePoint, building, actors);
      if (characterDrop != null)
        return characterDrop;

      var target = DropRules.TargetBelowPointer(world, itemId, zones, scenePoint);
      if (target == null || !target.IsDropTarget)
        return world;
      return DropRules.ResolveDrop(world, itemId, target);
    }

    static WorldState TryCharacterDrop(
      WorldState world,
      string itemId,
      Point point,
      string building,
      IReadOnlyList<SceneActor> actors)
    {
      if (!world.Items.ContainsKey(itemId))
        return null;

      foreach (var actor in actors.OrderByDescending(a => a.Position.Y))
      {
        if (!world.Characters.TryGetValue(actor.Id, out var avatar)
            || avatar.Placement?.Kind != "room"
            || avatar.Placement.Building != building)
          continue;

        var relX = point.X - actor.Position.X;
        var relY = point.Y - actor.Position.Y;
        var offsets = EquipmentOffsets(actor.Pose);

        foreach (var slot in new[] { "left", "right" })
        {
          var o = offsets[slot];
          if (Distance(relX, relY, o.X, o.Y) <= 19)
            return Interactions.EquipItem(world, avatar.Id, itemId, slot);
        }

        var wear = Interactions.WearSlotFor(world.Items[itemId].Kind);
        if (wear != null
            && Math.Abs(relX - offsets[wear].X) <= 28
            && Math.Abs(relY - offsets[wear].Y) <= 27)
          return Interactions.EquipItem(world, avatar.Id, itemId, wear);

        if (!DropRules.Contains(actor.Bounds, point))
          continue;

        var rise = AvatarRise(actor.Pose);
        if (Math.Abs(relX) <= 17 && Math.Abs(relY - (14 - rise)) <= 10)
        {
          var next = Interactions.ConsumeItem(world, avatar.Id, itemId);
          if (!ReferenceEquals(next, world))
            return next;
        }

        return Interactions.GiveItem(world, avatar.Id, itemId);
      }

      return null;
    }

    static Dictionary<string, Point> EquipmentOffsets(string pose)
    {
      var rise = AvatarRise(pose);
      return new()
      {
        ["left"] = new() { X = -HandX, Y = 52 - rise },
        ["right"] = new() { X = HandX, Y = 52 - rise },
        ["head"] = new() { X = 0, Y = 1 - rise },
        ["face"] = new() { X = 0, Y = 15 - rise },
        ["torso"] = new() { X = 0, Y = 43 - rise },
        ["feet"] = new() { X = 0, Y = 0 },
      };
    }

    static float AvatarRise(string pose) =>
      pose is "seated" or "resting" or "bathing" ? 12f : 0f;

    static float Distance(float x1, float y1, float x2, float y2)
    {
      var dx = x1 - x2;
      var dy = y1 - y2;
      return MathF.Sqrt(dx * dx + dy * dy);
    }

    public static SceneActor ActorFromCharacter(Character character, float roomOffsetX = 0f)
    {
      var placement = character.Placement;
      var position = new Point
      {
        X = roomOffsetX + placement.X,
        Y = placement.Y,
      };
      var rise = AvatarRise(character.Pose);
      return new SceneActor
      {
        Id = character.Id,
        Position = position,
        Bounds = new Bounds
        {
          X = position.X - 33,
          Y = position.Y - rise - 28,
          Width = 66,
          Height = rise + 32,
        },
        Pose = character.Pose,
      };
    }
  }
}