using Drugas.Domain;
using UnityEngine;

namespace Drugas.Presentation
{
  public static class ProceduralAvatarDrawer
  {
    static readonly string[] ClosedEyes = { "sleep", "laugh", "cry" };

    public static Texture2D Draw(Character character, StyleTokens tokens = null, GeometryData geometry = null)
    {
      tokens ??= StyleTokens.Load();
      geometry ??= GeometryData.Load();
      var pose = character.Pose ?? "standing";
      var expression = pose == "resting" ? "sleep" : (character.Expression ?? "smile");
      var rise = geometry.AvatarRiseForPose(pose);
      var bounds = geometry.ComputeAvatarBounds(pose);
      var w = Mathf.CeilToInt(bounds.width + 14);
      var h = Mathf.CeilToInt(bounds.height + 14);
      var raster = new ProceduralRaster(w, h);
      var ink = ProceduralRaster.ToColor32(ProceduralRaster.Rgb24(0x2a1f2e));
      var cream = ProceduralRaster.ColorFromRgb24(0xfff6df);
      ink = ProceduralRaster.ToColor32(
        (uint)(0xff000000 | ((int)(tokens.FigureInkColor.r * 255) << 16)
               | ((int)(tokens.FigureInkColor.g * 255) << 8)
               | (int)(tokens.FigureInkColor.b * 255)));

      var appearance = character.Appearance;
      var skin = ProceduralRaster.ColorFromRgb24(ProceduralRaster.TintHex(Get(appearance, "skin"), 0xf2ad8b));
      var hair = ProceduralRaster.ColorFromRgb24(ProceduralRaster.TintHex(Get(appearance, "hair"), 0x53314a));
      var shirt = ProceduralRaster.ColorFromRgb24(ProceduralRaster.TintHex(Get(appearance, "shirt"), 0xb880bd));
      var accent = ProceduralRaster.ColorFromRgb24(ProceduralRaster.TintHex(Get(appearance, "accent"), 0xfff6df));
      var cut = Get(appearance, "cut");

      float Ty(float localY) => h - 8 + localY;
      float Tx(float localX) => w * 0.5f + localX;

      raster.FillEllipse(Tx(0), Ty(1), 66, 10, ink.WithAlpha(49));
      var torso = 32 - rise;
      var low = pose == "seated" ? 3f : 0f;
      foreach (var side in new[] { -1, 1 })
      {
        var footX = side * (11 + low);
        raster.FillEllipse(Tx(footX), Ty(-5), 18, 11, ProceduralRaster.ColorFromRgb24(0x646486), ink);
        raster.FillEllipse(Tx(side * 25), Ty(torso + 13), 16, 17, skin, ink);
      }

      raster.FillRoundedRect(Tx(0), Ty(torso - 7 + Mathf.Max(13, -torso) * 0.5f), 46, Mathf.Max(13, -torso), shirt, 12, ink);
      raster.FillEllipse(Tx(0), Ty(torso + 9), 12, 12, accent, ink);
      raster.FillEllipse(Tx(0), Ty(torso + 9), 4, 4, shirt);

      if (pose == "bathing")
      {
        foreach (var side in new[] { -1, 1 })
          raster.FillEllipse(Tx(side * 18), Ty(-7), 22, 13, ProceduralRaster.ColorFromRgb24(0xfffded));
        raster.FillEllipse(Tx(0), Ty(-4), 29, 11, ProceduralRaster.ColorFromRgb24(0xfffded));
      }

      DrawHead(raster, Ty, Tx, appearance, cut, skin, hair, accent, expression, ink, cream, -rise);
      return raster.ToTexture();
    }

    public static Rect SceneBoundsForPose(string pose, GeometryData geometry = null)
    {
      geometry ??= GeometryData.Load();
      return geometry.ComputeAvatarBounds(pose ?? "standing");
    }

    static void DrawHead(
      ProceduralRaster raster,
      System.Func<float, float> ty,
      System.Func<float, float> tx,
      System.Collections.Generic.Dictionary<string, string> appearance,
      string cut,
      Color32 skin,
      Color32 hair,
      Color32 accent,
      string expression,
      Color32 ink,
      Color32 cream,
      float y)
    {
      if (cut == "bob")
        raster.FillEllipse(tx(0), ty(y + 5), 66, 58, hair, ink);
      if (cut == "buns" || cut == "puffs")
      {
        var width = cut == "buns" ? 19f : 24f;
        raster.FillEllipse(tx(-27), ty(y - 20), width, width, hair, ink);
        raster.FillEllipse(tx(27), ty(y - 20), width, width, hair, ink);
      }

      raster.FillEllipse(tx(-28), ty(y + 4), 12, 14, skin, ink);
      raster.FillEllipse(tx(28), ty(y + 4), 12, 14, skin, ink);
      raster.FillEllipse(tx(0), ty(y), 57, 51, hair, ink);
      raster.FillEllipse(tx(0), ty(y + 5), 53, 41, skin);

      if (cut == "curls" || cut == "crop")
      {
        foreach (var x in new[] { -18f, -6f, 7f, 18f })
          raster.FillEllipse(tx(x), ty(y - 16), 17, cut == "curls" ? 16 : 8, hair);
      }
      else if (cut == "sweep")
        raster.FillEllipse(tx(10), ty(y - 19), 29, 13, hair);

      foreach (var x in new[] { -17f, 17f })
        raster.FillEllipse(tx(x), ty(y + 12), 8, 4, ProceduralRaster.ColorFromRgb24(0xe58f8c));

      foreach (var x in new[] { -10f, 10f })
      {
        var closed = System.Array.IndexOf(ClosedEyes, expression) >= 0;
        if (closed)
          raster.Line(tx(x - 4), ty(y + 3), tx(x + 4), ty(y + 3), ink, 2);
        else
          raster.FillEllipse(tx(x), ty(y + 3), 4.8f, expression == "surprise" ? 8 : 6, ink);
      }

      if (expression == "laugh")
        raster.FillEllipse(tx(0), ty(y + 14), 15, 10, ink);
      else if (expression == "sleep")
        raster.FillEllipse(tx(0), ty(y + 14), 5, 4, ink);
      else
        raster.Line(tx(-5), ty(y + 12), tx(5), ty(y + 15), ink, 2);
    }

    static string Get(System.Collections.Generic.Dictionary<string, string> appearance, string key) =>
      appearance != null && appearance.TryGetValue(key, out var v) ? v : null;
  }

}