using UnityEngine;

namespace Drugas.Presentation
{
  public static class ProceduralRoomDrawer
  {
    const int SceneW = 360;
    const int SceneH = 500;

    public static Texture2D DrawKitchen(StyleTokens tokens = null)
    {
      var raster = new ProceduralRaster(SceneW, SceneH);
      DrawKitchenInto(raster, 0, tokens);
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

    public static Texture2D DrawHomeBand(int band, StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW * 3, SceneH);
      raster.FillRect(0, 0, SceneW * 3, SceneH, ProceduralRaster.ColorFromRgb24(0xf4d2e0));
      raster.FillRect(0, 300, SceneW * 3, 200, ProceduralRaster.ColorFromRgb24(0xe6b998));

      if (band == 0)
      {
        DrawLiving(raster, 0, ink);
        DrawKitchenInto(raster, SceneW, tokens);
        DrawGarden(raster, SceneW * 2, ink);
        DrawElevatorDoors(raster, 0, ink, true);
      }
      else
      {
        DrawBedroom(raster, 0, ink);
        DrawKidsRoom(raster, SceneW, ink);
        DrawBathroom(raster, SceneW * 2, ink);
        DrawElevatorDoors(raster, 0, ink, false);
      }

      for (var x = SceneW - 3; x < SceneW * 3; x += SceneW)
        raster.FillRect(x, 0, 6, SceneH, ProceduralRaster.ColorFromRgb24(0xc9a0b4));
      return raster.ToTexture();
    }

    public static Texture2D DrawSalon(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW * 2, SceneH);
      raster.FillRect(0, 0, SceneW * 2, SceneH, ProceduralRaster.ColorFromRgb24(0xf3d5eb));
      raster.FillRect(0, 300, SceneW * 2, 200, ProceduralRaster.ColorFromRgb24(0xe6b998));
      for (var room = 0; room < 2; room++)
      {
        var x = room * SceneW;
        DrawWindow(raster, x + 240, 110, 80, 90, ink);
        for (var i = 0; i < 2; i++)
        {
          raster.FillRoundedRect(x + 30 + i * 130, 226, 150, 13, ProceduralRaster.ColorFromRgb24(0xf1d5a6), 3, ink);
          raster.FillRect(x + 40 + i * 130, 239, 10, 80, ProceduralRaster.ColorFromRgb24(0xba8d74), ink);
          raster.FillRect(x + 150 + i * 130, 239, 10, 80, ProceduralRaster.ColorFromRgb24(0xba8d74), ink);
        }

        raster.FillEllipse(x + 179, 404, 284, 119, ProceduralRaster.ColorFromRgb24(0xca967e));
        raster.FillEllipse(x + 179, 398, 284, 112, ProceduralRaster.ColorFromRgb24(0xf2d7ab), ink);
        raster.FillRoundedRect(x + 247, 141, 60, 100, ProceduralRaster.ColorFromRgb24(0xaad4dd), 8, ink);
        raster.FillRoundedRect(x + 537, 141, 106, 100, ProceduralRaster.ColorFromRgb24(0xd7a9c9), 8, ink);
        for (var i = 0; i < 5; i++)
          raster.FillEllipse(x + 62 + i * 24, 220, 14, 14, ProceduralRaster.ColorFromRgb24(0xf2b3c9), ink);
      }

      raster.FillRect(SceneW - 3, 0, 6, SceneH, ProceduralRaster.ColorFromRgb24(0xc9a0b4));
      return raster.ToTexture();
    }

    public static Texture2D DrawPost(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW, SceneH);
      raster.FillRect(0, 0, SceneW, SceneH, ProceduralRaster.ColorFromRgb24(0xdccff1));
      raster.FillRect(0, 300, SceneW, 200, ProceduralRaster.ColorFromRgb24(0xe6bfa9));
      DrawWindow(raster, 241, 24, 77, 66, ink);
      raster.FillRoundedRect(122, 58, 171, 48, ProceduralRaster.ColorFromRgb24(0xfff6df), 12, ink);
      raster.FillRoundedRect(160, 92, 45, 25, ProceduralRaster.ColorFromRgb24(0xe8999d), 4, ink);
      raster.FillRoundedRect(180, 158, 314, 121, ProceduralRaster.ColorFromRgb24(0xa18ab5), 9, ink);
      raster.FillRoundedRect(180, 165, 296, 104, ProceduralRaster.ColorFromRgb24(0xbca8cb), 5);
      for (var i = 0; i < 2; i++)
      {
        raster.FillRect(29, 148 + i * 62, 302, 10, ProceduralRaster.ColorFromRgb24(0xf1d5a6), ink, 3);
      }

      raster.FillRoundedRect(156, 288, 229, 37, ProceduralRaster.ColorFromRgb24(0x80718f), 15, ink);
      raster.FillRoundedRect(163, 292, 215, 15, ProceduralRaster.ColorFromRgb24(0xa597ad), 6);
      raster.FillEllipse(179, 412, 220, 86, ProceduralRaster.ColorFromRgb24(0xc391a2));
      raster.FillEllipse(179, 406, 220, 79, ProceduralRaster.ColorFromRgb24(0xf2cbd0), ink);
      raster.FillRoundedRect(277, 219, 51, 76, ProceduralRaster.ColorFromRgb24(0xe5b792), 9, ink);
      raster.FillEllipse(301, 230, 15, 15, ProceduralRaster.ColorFromRgb24(0xfaff9e), ink);
      raster.FillRoundedRect(152, 237, 60, 46, ProceduralRaster.ColorFromRgb24(0xf0cb91), 5, ink);
      return raster.ToTexture();
    }

    public static Texture2D DrawSchool(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW * 3, SceneH);
      raster.FillRect(0, 0, SceneW * 3, SceneH, ProceduralRaster.ColorFromRgb24(0xdfeaf3));
      raster.FillRect(0, 300, SceneW * 3, 200, ProceduralRaster.ColorFromRgb24(0xe6b998));

      DrawWindow(raster, 270, 75, 60, 80, ink);
      for (var i = 0; i < 3; i++)
      {
        raster.FillRoundedRect(42 + i * 91, 294, 75, 17, ProceduralRaster.ColorFromRgb24(0xbd8c72), 5, ink);
        raster.FillRect(49 + i * 91, 309, 8, 58, ProceduralRaster.ColorFromRgb24(0x76565f), ink);
        raster.FillRect(102 + i * 91, 309, 8, 58, ProceduralRaster.ColorFromRgb24(0x76565f), ink);
      }

      for (var i = 0; i < 3; i++)
      {
        raster.FillRoundedRect(376 + i * 96, 117, 82, 190, ProceduralRaster.ColorFromRgb24(0x7888a9), 7, ink);
        for (var s = 0; s < 3; s++)
          raster.FillRect(386 + i * 96, 150 + s * 34, 62, 4, ProceduralRaster.ColorFromRgb24(0xaab8d0));
      }

      raster.FillRect(735, 269, 180, 19, ProceduralRaster.ColorFromRgb24(0x9c7891), ink, 5);
      raster.FillRect(748, 285, 12, 78, ProceduralRaster.ColorFromRgb24(0x6f586b), ink);
      raster.FillRect(892, 285, 12, 78, ProceduralRaster.ColorFromRgb24(0x6f586b), ink);
      raster.FillRoundedRect(944, 199, 86, 113, ProceduralRaster.ColorFromRgb24(0xc6d9d5), 8, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRoundedRect(962 + i * 28, 202, 17, 47, ProceduralRaster.ColorFromRgb24(0x8ec5e8), 4, ink);
      DrawBoard(raster, ink);
      DrawMixer(raster, ink);

      for (var x = SceneW - 3; x < SceneW * 3; x += SceneW)
        raster.FillRect(x, 0, 6, SceneH, ProceduralRaster.ColorFromRgb24(0xc9a0b4));
      return raster.ToTexture();
    }

    public static Texture2D DrawCare(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW * 3, SceneH);
      raster.FillRect(0, 0, SceneW * 3, SceneH, ProceduralRaster.ColorFromRgb24(0xe2f0e8));
      raster.FillRect(0, 300, SceneW * 3, 200, ProceduralRaster.ColorFromRgb24(0xe6b998));

      DrawWindow(raster, 232, 76, 83, 85, ink);
      raster.FillRoundedRect(100, 311, 126, 80, ProceduralRaster.ColorFromRgb24(0xb3899e), 10, ink);
      raster.FillRoundedRect(100, 286, 106, 20, ProceduralRaster.ColorFromRgb24(0xfff6df), 7, ink);
      raster.FillEllipse(98, 245, 20, 20, ProceduralRaster.ColorFromRgb24(0xf0c878), ink);
      DrawBell(raster, ink);
      raster.FillRoundedRect(628, 116, 77, 102, ProceduralRaster.ColorFromRgb24(0xa9c7bd), 9, ink);
      raster.FillRoundedRect(638, 129, 57, 70, ProceduralRaster.ColorFromRgb24(0xfff6df), 5, ink);
      raster.FillEllipse(666, 160, 21, 21, ProceduralRaster.ColorFromRgb24(0xd5999f), ink);
      raster.FillRect(385, 260, 170, 18, ProceduralRaster.ColorFromRgb24(0x9c7c90), ink, 5);
      raster.FillRect(760, 260, 170, 18, ProceduralRaster.ColorFromRgb24(0x809d88), ink, 5);
      for (var i = 0; i < 4; i++)
        raster.FillRect(752 + i * 70, 187, 8, 118, ProceduralRaster.ColorFromRgb24(0xfff6df), ink, 3);
      raster.FillRect(738, 224, 300, 10, ProceduralRaster.ColorFromRgb24(0xfff6df), ink, 3);
      DrawBed(raster, ink);
      DrawBowl(raster, ink);

      for (var x = SceneW - 3; x < SceneW * 3; x += SceneW)
        raster.FillRect(x, 0, 6, SceneH, ProceduralRaster.ColorFromRgb24(0xc9a0b4));
      return raster.ToTexture();
    }

    static void DrawKitchenInto(ProceduralRaster raster, int offsetX, StyleTokens tokens)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      raster.FillRect(offsetX, 0, SceneW, SceneH, ProceduralRaster.ColorFromRgb24(0xf4d2e0));
      raster.FillRect(offsetX, 280, SceneW, 220, ProceduralRaster.ColorFromRgb24(0xe6b998));
      DrawWindow(raster, offsetX + 121, 94, 85, 79, ink);
      raster.FillRoundedRect(offsetX + 165, 51, 40, 18, ProceduralRaster.ColorFromRgb24(0xf7b58d), 8, ink);
      raster.FillEllipse(offsetX + 170, 391, 272, 114, ProceduralRaster.ColorFromRgb24(0xce927d));
      raster.FillEllipse(offsetX + 170, 381, 272, 101, ProceduralRaster.ColorFromRgb24(0xf6ceaf), ink);
      raster.FillEllipse(offsetX + 170, 381, 244, 81, ProceduralRaster.ColorFromRgb24(0xf9dbc0));
      raster.FillRoundedRect(offsetX + 184, 291, 184, 57, ProceduralRaster.ColorFromRgb24(0x9fc9ab), 7, ink);
      raster.FillRoundedRect(offsetX + 136, 294, 78, 35, ProceduralRaster.ColorFromRgb24(0xb8d9b6), 4, ink);
      raster.FillRoundedRect(offsetX + 223, 294, 89, 35, ProceduralRaster.ColorFromRgb24(0xb8d9b6), 4, ink);
      raster.FillRoundedRect(offsetX + 62, 435, 72, 35, ProceduralRaster.ColorFromRgb24(0xe8a2a2), 13, ink);
      raster.FillRoundedRect(offsetX + 312, 223, 58, 137, ProceduralRaster.ColorFromRgb24(0xffeccd), 4, ink);
      raster.FillRoundedRect(offsetX + 248, 241, 49, 25, ProceduralRaster.ColorFromRgb24(0xf1a791), 3, ink);
      raster.FillEllipse(offsetX + 242, 238, 16, 17, ProceduralRaster.ColorFromRgb24(0xffe0a5));
    }

    static void DrawLiving(ProceduralRaster raster, int x, Color32 ink)
    {
      DrawWindow(raster, x + 34, 82, 96, 88, ink);
      DrawWindow(raster, x + 176, 82, 96, 88, ink);
      raster.FillEllipse(x + 161, 397, 222, 80, ProceduralRaster.ColorFromRgb24(0x9a6d9b), ink);
      raster.FillRoundedRect(x + 152, 350, 202, 95, ProceduralRaster.ColorFromRgb24(0xbe83b2), 18, ink);
      raster.FillRoundedRect(x + 151, 338, 177, 63, ProceduralRaster.ColorFromRgb24(0xf1bdcd), 15, ink);
      raster.FillRoundedRect(x + 103, 351, 58, 35, ProceduralRaster.ColorFromRgb24(0xfff6df), 9, ink);
      raster.FillRoundedRect(x + 173, 351, 75, 35, ProceduralRaster.ColorFromRgb24(0xb59ac6), 9, ink);
      raster.FillRoundedRect(x + 62, 176, 60, 96, ProceduralRaster.ColorFromRgb24(0x8f5e3c), 6, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(x + 68, 190 + i * 24, 48, 5, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink, 2);
      raster.FillRoundedRect(x + 232, 190, 74, 42, ProceduralRaster.ColorFromRgb24(0x30243c), 6, ink);
      raster.FillRoundedRect(x + 240, 196, 58, 30, ProceduralRaster.ColorFromRgb24(0x4a3560), 4);
      raster.FillRoundedRect(x + 48, 452, 86, 14, ProceduralRaster.ColorFromRgb24(0xdfa3c0), 6, ink);
      raster.FillEllipse(x + 262, 262, 26, 18, ProceduralRaster.ColorFromRgb24(0xc97b8f), ink);
      DrawPlant(raster, x + 290, 350, ink);
      DrawPlant(raster, x + 30, 350, ink);
    }

    static void DrawGarden(ProceduralRaster raster, int x, Color32 ink)
    {
      raster.FillRoundedRect(x + 180, 161, 342, 238, ProceduralRaster.ColorFromRgb24(0x9fc7df), 18, ink);
      raster.FillEllipse(x + 284, 87, 38, 38, ProceduralRaster.ColorFromRgb24(0xf0c878), ink);
      for (var i = 0; i < 4; i++)
        raster.FillRect(x + 32 + i * 82, 204, 8, 126, ProceduralRaster.ColorFromRgb24(0xfff6df), ink, 3);
      for (var i = 0; i < 3; i++)
      {
        DrawPlant(raster, x + 66 + i * 99, 399, ink);
        raster.FillEllipse(x + 53 + i * 99, 325, 9, 9, ProceduralRaster.ColorFromRgb24(0xe9859c), ink);
        raster.FillEllipse(x + 79 + i * 99, 337, 8, 8, ProceduralRaster.ColorFromRgb24(0x6b3fa0), ink);
      }

      raster.FillRoundedRect(x + 60, 452, 240, 14, ProceduralRaster.ColorFromRgb24(0x8f5e3c), 6, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(x + 74 + i * 80, 466, 10, 16, ProceduralRaster.ColorFromRgb24(0x6b4428), ink, 2);
      raster.FillRoundedRect(x + 300, 428, 34, 40, ProceduralRaster.ColorFromRgb24(0xc97b8f), 4, ink);
      raster.FillEllipse(x + 317, 424, 18, 10, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink);
    }

    static void DrawBedroom(ProceduralRaster raster, int x, Color32 ink)
    {
      DrawWindow(raster, x + 213, 83, 81, 107, ink);
      raster.FillEllipse(x + 165, 386, 248, 91, ProceduralRaster.ColorFromRgb24(0x8a5f8f), ink);
      raster.FillEllipse(x + 165, 378, 248, 85, ProceduralRaster.ColorFromRgb24(0x6b3fa0), ink);
      raster.FillEllipse(x + 165, 378, 208, 60, ProceduralRaster.ColorFromRgb24(0x7a5aa8), ink);
      raster.FillRoundedRect(x + 63, 286, 196, 111, ProceduralRaster.ColorFromRgb24(0xc97b8f), 17, ink);
      raster.FillRoundedRect(x + 53, 303, 173, 75, ProceduralRaster.ColorFromRgb24(0xf6efe6), 13, ink);
      raster.FillRoundedRect(x + 65, 309, 57, 32, ProceduralRaster.ColorFromRgb24(0xc97b8f), 12, ink);
      raster.FillRoundedRect(x + 124, 312, 102, 70, ProceduralRaster.ColorFromRgb24(0x6b3fa0), 15, ink);
      raster.FillRoundedRect(x + 255, 272, 65, 55, ProceduralRaster.ColorFromRgb24(0x8f5e3c), 7, ink);
      raster.FillRoundedRect(x + 261, 277, 53, 19, ProceduralRaster.ColorFromRgb24(0xf3e8d4), 4, ink);
      raster.FillRoundedRect(x + 24, 176, 74, 88, ProceduralRaster.ColorFromRgb24(0x543d63), 6, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(x + 32, 190 + i * 22, 58, 5, ProceduralRaster.ColorFromRgb24(0xfff5e7), ink, 2);
      raster.FillEllipse(x + 296, 322, 34, 22, ProceduralRaster.ColorFromRgb24(0xd589a8), ink);
      raster.FillEllipse(x + 296, 318, 26, 15, ProceduralRaster.ColorFromRgb24(0xffd5da), ink);
      raster.FillRoundedRect(x + 152, 448, 70, 14, ProceduralRaster.ColorFromRgb24(0xdfa3c0), 6, ink);
    }

    static void DrawKidsRoom(ProceduralRaster raster, int x, Color32 ink)
    {
      raster.FillRoundedRect(x + 104, 318, 145, 81, ProceduralRaster.ColorFromRgb24(0x6b3fa0), 15, ink);
      raster.FillRoundedRect(x + 104, 337, 126, 45, ProceduralRaster.ColorFromRgb24(0xf6efe6), 10, ink);
      raster.FillRect(x + 106, 342, 12, 44, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink);
      raster.FillRect(x + 218, 342, 12, 44, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink);
      raster.FillRect(x + 266, 239, 107, 15, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink, 5);
      raster.FillRoundedRect(x + 282, 202, 74, 61, ProceduralRaster.ColorFromRgb24(0x8a5f8f), 8, ink);
      raster.FillRoundedRect(x + 288, 209, 62, 43, ProceduralRaster.ColorFromRgb24(0x9a8fbf), 5, ink);
      raster.FillEllipse(x + 319, 230, 12, 12, ProceduralRaster.ColorFromRgb24(0x7cb89a), ink);
      raster.FillEllipse(x + 262, 424, 170, 54, ProceduralRaster.ColorFromRgb24(0xc97b8f), ink);
      for (var i = 0; i < 3; i++)
        raster.FillEllipse(x + 226 + i * 36, 414, 10, 10, ProceduralRaster.ColorFromRgb24(0x6b3fa0), ink);
      raster.FillRoundedRect(x + 30, 176, 66, 90, ProceduralRaster.ColorFromRgb24(0x83b89c), 6, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(x + 38, 192 + i * 24, 50, 5, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink, 2);
      raster.FillEllipse(x + 322, 168, 22, 22, ProceduralRaster.ColorFromRgb24(0xffe29c), ink);
      raster.FillEllipse(x + 322, 168, 10, 10, ProceduralRaster.ColorFromRgb24(0xffa7b8), ink);
      raster.FillRoundedRect(x + 130, 448, 60, 12, ProceduralRaster.ColorFromRgb24(0x9eafd4), 5, ink);
    }

    static void DrawBathroom(ProceduralRaster raster, int x, Color32 ink)
    {
      DrawWindow(raster, x + 46, 108, 70, 69, ink);
      raster.FillEllipse(x + 199, 385, 247, 99, ProceduralRaster.ColorFromRgb24(0x518462), ink);
      raster.FillEllipse(x + 199, 379, 247, 91, ProceduralRaster.ColorFromRgb24(0x7cb89a), ink);
      raster.FillEllipse(x + 199, 379, 216, 66, ProceduralRaster.ColorFromRgb24(0xfff5e7), ink);
      raster.FillRoundedRect(x + 137, 295, 169, 61, ProceduralRaster.ColorFromRgb24(0xf6efe6), 22, ink);
      raster.FillRoundedRect(x + 133, 284, 177, 26, ProceduralRaster.ColorFromRgb24(0xfff5e7), 11, ink);
      raster.FillEllipse(x + 220, 296, 146, 14, ProceduralRaster.ColorFromRgb24(0x9fc7df), ink);
      raster.FillRoundedRect(x + 35, 299, 81, 62, ProceduralRaster.ColorFromRgb24(0xc97b8f), 7, ink);
      raster.FillEllipse(x + 76, 295, 95, 22, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(x + 288 + i * 26, 176, 12, 32, ProceduralRaster.ColorFromRgb24(0xa8d1c7), ink, 2);
      raster.FillRect(x + 276, 170, 96, 6, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink, 3);
      DrawPlant(raster, x + 332, 343, ink);
      raster.FillRoundedRect(x + 152, 448, 64, 12, ProceduralRaster.ColorFromRgb24(0xb4d8c9), 5, ink);
    }

    public static Texture2D DrawCoast(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW, SceneH);
      // Sky + sea + shore band; flat shapes, bold ink.
      raster.FillRect(0, 0, SceneW, 190, ProceduralRaster.ColorFromRgb24(0x9fc7df));
      raster.FillRect(0, 190, SceneW, 150, ProceduralRaster.ColorFromRgb24(0x6b9aaa), ink, 3);
      for (var i = 0; i < 3; i++)
        raster.FillEllipse(90 + i * 90, 70 + (i % 2) * 26, 66, 10, ProceduralRaster.ColorFromRgb24(0xf6efe6));
      raster.FillRect(0, 340, SceneW, 160, ProceduralRaster.ColorFromRgb24(0xf3dda9), ink);
      raster.FillEllipse(179, 452, 250, 46, ProceduralRaster.ColorFromRgb24(0xfff5e7), ink);
      // Umbrella + ball toy (tap-to-bounce prop).
      raster.FillRect(60, 196, 8, 116, ProceduralRaster.ColorFromRgb24(0xc97b8f), ink);
      for (var i = 0; i < 6; i++)
        raster.FillEllipse(64 + (i % 2) * 26 - 13, 208, 30, 12, ProceduralRaster.ColorFromRgb24(i % 2 == 0 ? 0xe9859c : 0xfff5e7), ink);
      raster.FillEllipse(280, 448, 38, 38, ProceduralRaster.ColorFromRgb24(0xe9859c), ink);
      raster.FillEllipse(280, 448, 12, 12, ProceduralRaster.ColorFromRgb24(0xfff5e7), ink);
      DrawPlant(raster, 30, 452, ink);
      return raster.ToTexture();
    }

    public static Texture2D DrawCountryside(StyleTokens tokens = null)
    {
      tokens ??= StyleTokens.Load();
      var ink = ColorTo32(tokens.ArchInkColor);
      var raster = new ProceduralRaster(SceneW, SceneH);
      // Field + barn wall + plot toy + shelf slot.
      raster.FillRect(0, 0, SceneW, 300, ProceduralRaster.ColorFromRgb24(0x8fb998), ink, 3);
      raster.FillRect(0, 300, SceneW, 200, ProceduralRaster.ColorFromRgb24(0x91604e));
      raster.FillRect(48, 226, 260, 12, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink, 3);
      raster.FillRect(60, 238, 14, 66, ProceduralRaster.ColorFromRgb24(0x6b4428), ink);
      raster.FillRect(280, 238, 14, 66, ProceduralRaster.ColorFromRgb24(0x6b4428), ink);
      // Plot: soil mound with growth-stage dots (tap cycles seed → sprout → grown; no meters).
      raster.FillEllipse(179, 424, 150, 40, ProceduralRaster.ColorFromRgb24(0x6b4428), ink);
      raster.FillEllipse(179, 418, 130, 28, ProceduralRaster.ColorFromRgb24(0x8f5e3c), ink);
      DrawPlant(raster, 60, 452, ink);
      DrawWindow(raster, 262, 60, 70, 66, ink);
      raster.FillRoundedRect(40, 30, 96, 70, ProceduralRaster.ColorFromRgb24(0xe8b86d), 8, ink);
      for (var i = 0; i < 3; i++)
        raster.FillRect(52 + i * 28, 44, 16, 42, ProceduralRaster.ColorFromRgb24(0x9a6d9b), ink, 2);
      return raster.ToTexture();
    }

    static void DrawElevatorDoors(ProceduralRaster r, int x, Color32 ink, bool up)
    {
      // Match GeometryConfig.ElevatorTarget: x 316..352, y 116..202 inside the first room of each band.
      var doorX = x + 316;
      var doorY = 116;
      r.FillRoundedRect(doorX + 18, doorY + 43, 36, 86, ProceduralRaster.ColorFromRgb24(0x9a6d9b), 6, ink);
      r.FillRect(doorX + 4, doorY + 10, 28, 66, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink, 3);
      r.FillRect(doorX + 28, doorY + 10, 4, 66, ProceduralRaster.ColorFromRgb24(0x9a6d9b));
      for (var i = 0; i < 3; i++)
      {
        var arrowY = doorY + 40 + (up ? -i * 12 : i * 12);
        r.FillRect(doorX + 12, arrowY, 12, 3, ProceduralRaster.ColorFromRgb24(0xf0c878), ink, 1);
      }
    }

    static void DrawBoard(ProceduralRaster raster, Color32 ink)
    {      raster.FillRoundedRect(150, 130, 190, 120, ProceduralRaster.ColorFromRgb24(0x76566f), 9, ink);
      raster.FillRoundedRect(150, 126, 176, 99, ProceduralRaster.ColorFromRgb24(0x405b62), 5, ink);
      raster.FillRoundedRect(147, 177, 150, 7, ProceduralRaster.ColorFromRgb24(0xf6efe6), 3, ink);
    }

    static void DrawMixer(ProceduralRaster raster, Color32 ink)
    {
      raster.FillRoundedRect(810, 245, 90, 80, ProceduralRaster.ColorFromRgb24(0xa6c8d8), 8, ink);
      raster.FillRoundedRect(810, 237, 80, 45, ProceduralRaster.ColorFromRgb24(0xd7ecf0), 5, ink);
    }

    static void DrawBell(ProceduralRaster raster, Color32 ink)
    {
      raster.FillRoundedRect(150, 202, 70, 55, ProceduralRaster.ColorFromRgb24(0xe9b792), 9, ink);
      raster.FillEllipse(150, 202, 42, 42, ProceduralRaster.ColorFromRgb24(0xf0c878), ink);
    }

    static void DrawBed(ProceduralRaster raster, Color32 ink)
    {
      raster.FillRoundedRect(485, 311, 170, 66, ProceduralRaster.ColorFromRgb24(0x9f7ca5), 14, ink);
      raster.FillRoundedRect(485, 290, 150, 61, ProceduralRaster.ColorFromRgb24(0xe4d6eb), 12, ink);
      raster.FillRoundedRect(443, 300, 49, 31, ProceduralRaster.ColorFromRgb24(0xf6efe6), 8, ink);
      raster.FillRect(417, 335, 13, 36, ProceduralRaster.ColorFromRgb24(0x6f5b72), ink, 3);
      raster.FillRect(555, 335, 13, 36, ProceduralRaster.ColorFromRgb24(0x6f5b72), ink, 3);
    }

    static void DrawBowl(ProceduralRaster raster, Color32 ink)
    {
      raster.FillEllipse(870, 329, 80, 30, ProceduralRaster.ColorFromRgb24(0x9b7188), ink);
      raster.FillEllipse(870, 319, 69, 22, ProceduralRaster.ColorFromRgb24(0xf6efe6), ink);
    }

    static void DrawWindow(ProceduralRaster r, float x, float y, float w, float h, Color32 ink)
    {
      r.FillRoundedRect(x + w * 0.5f, y + h * 0.5f, w, h, ProceduralRaster.ColorFromRgb24(0xc6e8ff), 6, ink);
      r.Line(x + w * 0.5f, y, x + w * 0.5f, y + h, ink, 2);
      r.Line(x, y + h * 0.5f, x + w, y + h * 0.5f, ink, 2);
    }

    static void DrawPlant(ProceduralRaster r, float x, float y, Color32 ink)
    {
      r.FillEllipse(x, y - 42, 18, 35, ProceduralRaster.ColorFromRgb24(0x6b9a72), ink);
      r.FillEllipse(x - 10, y - 30, 18, 23, ProceduralRaster.ColorFromRgb24(0x8fb998), ink);
      r.FillEllipse(x + 11, y - 32, 20, 25, ProceduralRaster.ColorFromRgb24(0x8fb998), ink);
      r.FillRect(x - 12, y - 23, 24, 23, ProceduralRaster.ColorFromRgb24(0xc97b8f), ink, 5);
      r.FillRect(x - 15, y - 25, 30, 6, ProceduralRaster.ColorFromRgb24(0xf0c878), ink, 3);
    }

    static Color32 ColorTo32(Color c) =>
      new((byte)(c.r * 255), (byte)(c.g * 255), (byte)(c.b * 255), 255);
  }
}
