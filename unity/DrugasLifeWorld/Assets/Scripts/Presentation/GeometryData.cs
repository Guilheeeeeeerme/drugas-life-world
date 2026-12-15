using System.Text.Json;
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
    public WearHitRadius WearHitRadius { get; set; }
    public ConsumeHit ConsumeHit { get; set; }
    public AvatarSilhouette AvatarSilhouette { get; set; }
    public HandItemHit HandItemHit { get; set; }
    public FloorHeightMap FloorHeight { get; set; }
    public BoundsRect CookerTapBounds { get; set; }
    public CharacterDefaultSummon CharacterDefaultSummon { get; set; }

    public sealed class AvatarRiseMap
    {
      public float Standing { get; set; }
      public float Resting { get; set; }
      public float Seated { get; set; }
      public float Bathing { get; set; }
    }

    public sealed class WearHitRadius
    {
      public float X { get; set; }
      public float Y { get; set; }
    }

    public sealed class ConsumeHit
    {
      public float XTolerance { get; set; }
      public float YAnchorFromRise { get; set; }
      public float YTolerance { get; set; }
    }

    public sealed class AvatarSilhouette
    {
      public float Width { get; set; }
      public float HeadClearance { get; set; }
      public float FootClearance { get; set; }
    }

    public sealed class HandItemHit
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

    public sealed class CharacterDefaultSummon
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