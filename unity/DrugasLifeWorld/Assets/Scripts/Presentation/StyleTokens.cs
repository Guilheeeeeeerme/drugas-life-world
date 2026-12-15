using System.Text.Json;
using UnityEngine;

namespace Drugas.Presentation
{
  public sealed class StyleTokens
  {
    public string ArtStyleVersion { get; set; }
    public string FigureInk { get; set; }
    public float FigureStroke { get; set; }
    public string PropInk { get; set; }
    public float PropStroke { get; set; }
    public string ArchInk { get; set; }
    public float ArchStroke { get; set; }
    public PaletteTokens Palette { get; set; }

    public sealed class PaletteTokens
    {
      public string Wall { get; set; }
      public string Trim { get; set; }
      public string Floor { get; set; }
      public string Accent { get; set; }
      public string Cream { get; set; }
      public string SkinFallback { get; set; }
    }

    static StyleTokens _cached;

    public static StyleTokens Load()
    {
      if (_cached != null) return _cached;
      var json = Resources.Load<TextAsset>("StyleTokens").text;
      _cached = JsonSerializer.Deserialize<StyleTokens>(json, JsonOptions.Options);
      return _cached;
    }

    public Color FigureInkColor => ProceduralRaster.Hex(FigureInk);
    public Color PropInkColor => ProceduralRaster.Hex(PropInk);
    public Color ArchInkColor => ProceduralRaster.Hex(ArchInk);
    public Color CreamColor => ProceduralRaster.Hex(Palette.Cream);
    public Color SkinFallbackColor => ProceduralRaster.Hex(Palette.SkinFallback);

    public static void ResetCacheForTests() => _cached = null;
  }
}