using UnityEngine;

namespace Drugas.Presentation
{
  public static class ProceduralItemDrawer
  {
    public static Texture2D Draw(string kind, StyleTokens tokens = null, float scale = 1f)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.PropInkColor);
      var w = Mathf.CeilToInt(74 * scale);
      var h = Mathf.CeilToInt(70 * scale);
      var raster = new ProceduralRaster(w, h);
      var cx = w * 0.5f;
      var cy = h * 0.5f + 6;

      raster.FillEllipse(cx + 1, cy + 8, 37 * scale, 7 * scale, ink.WithAlpha(41));

      switch (kind)
      {
        case "bread":
          DrawBread(raster, cx, cy, ink, scale);
          break;
        case "cheese":
          DrawCheese(raster, cx, cy, ink, scale);
          break;
        case "hot-sandwich":
        case "complete-sandwich":
          DrawSandwich(raster, cx, cy, ink, scale, kind == "complete-sandwich");
          break;
        case "apple":
          raster.FillEllipse(cx - 1, cy - 14, 17 * scale, 8 * scale, ProceduralRaster.ColorFromRgb24(0x7aa67e), ink);
          raster.FillEllipse(cx, cy, 31 * scale, 28 * scale, ProceduralRaster.ColorFromRgb24(0xe98586), ink);
          break;
        default:
          raster.FillRoundedRect(cx, cy, 34 * scale, 30 * scale, ProceduralRaster.ColorFromRgb24(0xe9b695), 7 * scale, ink);
          break;
      }

      return raster.ToTexture();
    }

    static void DrawBread(ProceduralRaster r, float cx, float cy, Color32 ink, float scale)
    {
      r.FillRoundedRect(cx, cy - 16, 38 * scale, 32 * scale, ProceduralRaster.ColorFromRgb24(0xc78a63), 9 * scale, ink);
      r.FillRoundedRect(cx, cy - 14, 32 * scale, 27 * scale, ProceduralRaster.ColorFromRgb24(0xf7d394), 8 * scale);
      r.FillEllipse(cx, cy - 15, 38 * scale, 14 * scale, ProceduralRaster.ColorFromRgb24(0xc78a63), ink);
    }

    static void DrawCheese(ProceduralRaster r, float cx, float cy, Color32 ink, float scale)
    {
      r.FillRoundedRect(cx, cy, 40 * scale, 15 * scale, ProceduralRaster.ColorFromRgb24(0xf4b85b), 4 * scale, ink);
      r.FillEllipse(cx - 12, cy + 2, 7 * scale, 5 * scale, ProceduralRaster.ColorFromRgb24(0xdc9756));
      r.FillEllipse(cx + 5, cy + 2, 10 * scale, 6 * scale, ProceduralRaster.ColorFromRgb24(0xdc9756));
    }

    static void DrawSandwich(ProceduralRaster r, float cx, float cy, Color32 ink, float scale, bool complete)
    {
      var top = complete ? -24f : -18f;
      r.FillRoundedRect(cx, cy + 4, 40 * scale, 10 * scale, ProceduralRaster.ColorFromRgb24(0xc68255), 4 * scale, ink);
      r.FillRoundedRect(cx, cy + 1, 40 * scale, 6 * scale, ProceduralRaster.ColorFromRgb24(0xf7bb58), 3 * scale);
      r.FillRoundedRect(cx, cy + top, 40 * scale, 12 * scale, ProceduralRaster.ColorFromRgb24(0xe6ad70), 6 * scale, ink);
    }

    static Color32 ColorTo32(Color c) =>
      new((byte)(c.r * 255), (byte)(c.g * 255), (byte)(c.b * 255), 255);
  }
}