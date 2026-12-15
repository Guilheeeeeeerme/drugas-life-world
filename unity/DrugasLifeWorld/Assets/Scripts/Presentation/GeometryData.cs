using System.Collections.Generic;
using System.Text.Json;
using Drugas.Domain;
using UnityEngine;

namespace Drugas.Presentation
{
  public sealed class GeometryData
  {
    public float SceneWidth { get; set; }
    public float SceneHeight { get; set; }
    public AvatarRiseMap AvatarRise { get; set; }
    public float HandX { get; set; }
    public float HandYOffsetBase { get; set; }
    public float HandHeldDropYOffset { get; set; }
    public float HandGrabRadius { get; set; }
    public WearHitRadiusData WearHitRadius { get; set; }
    public ConsumeHitData ConsumeHit { get; set; }
    public AvatarSilhouetteData AvatarSilhouette { get; set; }
    public HandItemHitData HandItemHit { get; set; }
    public FloorHeightMap FloorHeight { get; set; }
    public BoundsRect CookerTapBounds { get; set; }
    public CharacterDefaultSummonData CharacterDefaultSummon { get; set; }
    public Dictionary<string, BuildingGeometry> Buildings { get; set; } = new();

    public sealed class BuildingGeometry
    {
      public List<FloorBand> Bands { get; set; } = new();
      public List<ElevatorTarget> Elevator { get; set; } = new();
    }

    public sealed class FloorBand
    {
      public int Index { get; set; }
      public List<RoomGeometry> Rooms { get; set; } = new();
    }

    public sealed class RoomGeometry
    {
      public string Id { get; set; }
      public float X { get; set; }
      public float Width { get; set; }
      public float Height { get; set; }
    }

    public sealed class ElevatorTarget
    {
      public string PropId { get; set; }
      public int Band { get; set; }
      public float X { get; set; }
      public float Y { get; set; }
      public float Width { get; set; }
      public float Height { get; set; }
      public int DestinationBand { get; set; }
      public string DestinationRoomId { get; set; }
    }

    public sealed class AvatarRiseMap
    {
      public float Standing { get; set; }
      public float Resting { get; set; }
      public float Seated { get; set; }
      public float Bathing { get; set; }
    }

    public sealed class WearHitRadiusData
    {
      public float X { get; set; }
      public float Y { get; set; }
    }

    public sealed class ConsumeHitData
    {
      public float XTolerance { get; set; }
      public float YAnchorFromRise { get; set; }
      public float YTolerance { get; set; }
    }

    public sealed class AvatarSilhouetteData
    {
      public float Width { get; set; }
      public float HeadClearance { get; set; }
      public float FootClearance { get; set; }
    }

    public sealed class HandItemHitData
    {
      public float Width { get; set; }
      public float Height { get; set; }
    }

    public sealed class FloorHeightMap
    {
      public float Market { get; set; }
      public float ApartmentKitchen { get; set; }
      public float ApartmentBedroom { get; set; }
      public float ApartmentBathroom { get; set; }
      public float DefaultOffsetAboveFloor { get; set; }
      public float MaxY { get; set; }
    }

    public sealed class BoundsRect
    {
      public float X { get; set; }
      public float Y { get; set; }
      public float Width { get; set; }
      public float Height { get; set; }
    }

    public sealed class CharacterDefaultSummonData
    {
      public float X { get; set; }
      public float Y { get; set; }
    }

    static GeometryData _cached;

    public static GeometryData Load()
    {
      if (_cached != null) return _cached;
      var json = Resources.Load<TextAsset>("Geometry").text;
      _cached = JsonSerializer.Deserialize<GeometryData>(json, JsonOptions.Options);
      return _cached;
    }

    public float AvatarRiseForPose(string pose)
    {
      if (pose == "resting") return AvatarRise.Resting;
      if (pose == "seated" || pose == "bathing") return AvatarRise.Seated;
      return AvatarRise.Standing;
    }

    public Rect ComputeAvatarBounds(string pose)
    {
      var rise = AvatarRiseForPose(pose);
      var h = rise + AvatarSilhouette.FootClearance;
      var yTop = -rise - AvatarSilhouette.HeadClearance;
      return new Rect(-AvatarSilhouette.Width * 0.5f, yTop, AvatarSilhouette.Width, h);
    }

    public Dictionary<string, Point> EquipmentOffsetsForPose(string pose)
    {
      var rise = AvatarRiseForPose(pose);
      var handY = HandYOffsetBase - rise;
      return new Dictionary<string, Point>
      {
        ["left"] = new() { X = -HandX, Y = handY },
        ["right"] = new() { X = HandX, Y = handY },
        ["head"] = new() { X = 0, Y = 1 - rise },
        ["face"] = new() { X = 0, Y = 15 - rise },
        ["torso"] = new() { X = 0, Y = 43 - rise },
        ["feet"] = new() { X = 0, Y = 0 },
      };
    }

    public Domain.Bounds ActorBoundsAt(Point position, string pose)
    {
      var rise = AvatarRiseForPose(pose);
      return new Domain.Bounds
      {
        X = position.X - AvatarSilhouette.Width * 0.5f,
        Y = position.Y - rise - AvatarSilhouette.HeadClearance,
        Width = AvatarSilhouette.Width,
        Height = rise + AvatarSilhouette.FootClearance,
      };
    }

    public static void ResetCacheForTests() => _cached = null;
  }

  static class JsonOptions
  {
    public static readonly JsonSerializerOptions Options = new()
    {
      PropertyNameCaseInsensitive = true,
      ReadCommentHandling = JsonCommentHandling.Skip,
      AllowTrailingCommas = true,
    };
  }
}