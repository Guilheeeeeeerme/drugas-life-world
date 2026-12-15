using UnityEngine;

namespace Drugas.Presentation
{
  public static class ProceduralRoomDrawer
  {
    const int SceneW = 360;
    const int SceneH = 500;

    public static Texture2D DrawKitchen(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW, SceneH);
      raster.FillRect(0, 0, SceneW, SceneH, ProceduralRaster.ColorFromRgb24(0xf4d2e0));
      raster.FillRect(0, 280, SceneW, 220, ProceduralRaster.ColorFromRgb24(0xe6b998));
      DrawWindow(raster, 121, 94, 85, 79, ink);
      raster.FillRoundedRect(165, 51, 40, 18, ProceduralRaster.ColorFromRgb24(0xf7b58d), 8, ink);
      raster.FillEllipse(170, 391, 272, 114, ProceduralRaster.ColorFromRgb24(0xce927d));
      raster.FillEllipse(170, 381, 272, 101, ProceduralRaster.ColorFromRgb24(0xf6ceaf), ink);
      raster.FillEllipse(170, 381, 244, 81, ProceduralRaster.ColorFromRgb24(0xf9dbc0));
      raster.FillRoundedRect(184, 291, 184, 57, ProceduralRaster.ColorFromRgb24(0x9fc9ab), 7, ink);
      raster.FillRoundedRect(136, 294, 78, 35, ProceduralRaster.ColorFromRgb24(0xb8d9b6), 4, ink);
      raster.FillRoundedRect(223, 294, 89, 35, ProceduralRaster.ColorFromRgb24(0xb8d9b6), 4, ink);
      raster.FillRoundedRect(62, 435, 72, 35, ProceduralRaster.ColorFromRgb24(0xe8a2a2), 13, ink);
      raster.FillRoundedRect(312, 223, 58, 137, ProceduralRaster.ColorFromRgb24(0xffeccd), 4, ink);
      raster.FillRoundedRect(248, 241, 49, 25, ProceduralRaster.ColorFromRgb24(0xf1a791), 3, ink);
      raster.FillEllipse(242, 238, 16, 17, ProceduralRaster.ColorFromRgb24(0xffe0a5));
      return raster.ToTexture();
    }

    public static Texture2D DrawMarket(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var cream = ProceduralRaster.ColorFromRgb24(0xfff6df);
      var raster = new ProceduralRaster(SceneW, SceneH);
      raster.FillRect(0, 0, SceneW, SceneH, ProceduralRaster.ColorFromRgb24(0xffe0a8));
      raster.FillRect(0, 300, SceneW, 200, ProceduralRaster.ColorFromRgb24(0xe7b49d));
      DrawWindow(raster, 254, 122, 73, 81, ink);
      raster.FillRoundedRect(180, 114, 336, 24, ProceduralRaster.ColorFromRgb24(0xf5aa95), 7, ink);
      raster.FillEllipse(179, 404, 284, 119, ProceduralRaster.ColorFromRgb24(0xca967e));
      raster.FillEllipse(179, 398, 284, 112, ProceduralRaster.ColorFromRgb24(0xf2d7ab), ink);
      raster.FillRoundedRect(117, 229, 205, 173, ProceduralRaster.ColorFromRgb24(0xba8d74), 8, ink);
      raster.FillRect(115, 180, 198, 13, ProceduralRaster.ColorFromRgb24(0xf7cb98), ink);
      raster.FillRect(115, 226, 198, 13, ProceduralRaster.ColorFromRgb24(0xf7cb98), ink);
      raster.FillRect(115, 273, 198, 13, ProceduralRaster.ColorFromRgb24(0xf7cb98), ink);
      raster.FillRoundedRect(122, 68, 100, 40, cream, 11, ink);
      raster.FillRoundedRect(296, 307, 110, 47, ProceduralRaster.ColorFromRgb24(0xeaa38e), 5, ink);
      raster.FillRoundedRect(167, 378, 58, 29, ProceduralRaster.ColorFromRgb24(0xdc8f78), 6, ink);
      return raster.ToTexture();
    }

    static void DrawWindow(ProceduralRaster r, float x, float y, float w, float h, Color32 ink)
    {
      r.FillRoundedRect(x + w * 0.5f, y + h * 0.5f, w, h, ProceduralRaster.ColorFromRgb24(0xc6e8ff), 6, ink);
      r.Line(x + w * 0.5f, y, x + w * 0.5f, y + h, ink, 2);
      r.Line(x, y + h * 0.5f, x + w, y + h * 0.5f, ink, 2);
    }

    static Color32 ColorTo32(Color c) =>
      new((byte)(c.r * 255), (byte)(c.g * 255), (byte)(c.b * 255), 255);
  }
}