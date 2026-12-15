using System;
using UnityEngine;

namespace Drugas.Presentation
{
  sealed class ProceduralRaster
  {
    readonly Color32[] _pixels;
    readonly int _width;
    readonly int _height;

    public int Width => _width;
    public int Height => _height;

    public ProceduralRaster(int width, int height)
    {
      _width = width;
      _height = height;
      _pixels = new Color32[width * height];
      Clear(new Color32(0, 0, 0, 0));
    }

    public void Clear(Color32 color)
    {
      for (var i = 0; i < _pixels.Length; i++)
        _pixels[i] = color;
    }

    public Texture2D ToTexture()
    {
      var tex = new Texture2D(_width, _height, TextureFormat.RGBA32, false)
      {
        filterMode = FilterMode.Bilinear,
        wrapMode = TextureWrapMode.Clamp,
      };
      var upright = new Color32[_pixels.Length];
      for (var y = 0; y < _height; y++)
      {
        var srcRow = y * _width;
        var dstRow = (_height - 1 - y) * _width;
        for (var x = 0; x < _width; x++)
          upright[dstRow + x] = _pixels[srcRow + x];
      }

      tex.SetPixels32(upright);
      tex.Apply();
      return tex;
    }

    public static Color Hex(string hex)
    {
      if (string.IsNullOrEmpty(hex)) return Color.magenta;
      hex = hex.TrimStart('#');
      if (hex.Length != 6) return Color.magenta;
      var r = Convert.ToByte(hex.Substring(0, 2), 16);
      var g = Convert.ToByte(hex.Substring(2, 2), 16);
      var b = Convert.ToByte(hex.Substring(4, 2), 16);
      return new Color32(r, g, b, 255);
    }

    public static uint Rgb24(int rgb) =>
      (uint)(0xff000000 | (rgb & 0xffffff));

    public static Color32 ColorFromRgb24(int rgb) => ToColor32(Rgb24(rgb));

    public static Color32 ToColor32(uint rgba)
    {
      return new Color32(
        (byte)((rgba >> 16) & 0xff),
        (byte)((rgba >> 8) & 0xff),
        (byte)(rgba & 0xff),
        (byte)((rgba >> 24) & 0xff));
    }

    public void FillEllipse(float cx, float cy, float w, float h, Color32 fill, Color32? stroke = null, float strokeWidth = 2f)
    {
      var rx = w * 0.5f;
      var ry = h * 0.5f;
      var minX = Mathf.Max(0, Mathf.FloorToInt(cx - rx - strokeWidth));
      var maxX = Mathf.Min(_width - 1, Mathf.CeilToInt(cx + rx + strokeWidth));
      var minY = Mathf.Max(0, Mathf.FloorToInt(cy - ry - strokeWidth));
      var maxY = Mathf.Min(_height - 1, Mathf.CeilToInt(cy + ry + strokeWidth));
      for (var y = minY; y <= maxY; y++)
      {
        for (var x = minX; x <= maxX; x++)
        {
          var nx = (x - cx) / rx;
          var ny = (y - cy) / ry;
          var d = nx * nx + ny * ny;
          if (d <= 1f)
            Plot(x, y, fill);
          else if (stroke != null && d <= 1f + strokeWidth / Mathf.Min(rx, ry))
            Plot(x, y, stroke.Value);
        }
      }
    }

    public void FillRect(float x, float y, float w, float h, Color32 fill, Color32? stroke = null, float strokeWidth = 2f)
    {
      var x0 = Mathf.FloorToInt(x);
      var y0 = Mathf.FloorToInt(y);
      var x1 = Mathf.CeilToInt(x + w);
      var y1 = Mathf.CeilToInt(y + h);
      for (var py = y0; py < y1; py++)
      {
        for (var px = x0; px < x1; px++)
        {
          var edge = px < x0 + strokeWidth || py < y0 + strokeWidth || px >= x1 - strokeWidth || py >= y1 - strokeWidth;
          if (edge && stroke != null)
            Plot(px, py, stroke.Value);
          else if (!edge || stroke == null)
            Plot(px, py, fill);
        }
      }
    }

    public void FillRoundedRect(float cx, float cy, float w, float h, Color32 fill, float radius, Color32? stroke = null)
    {
      var x = cx - w * 0.5f;
      var y = cy - h * 0.5f;
      FillRect(x, y, w, h, fill, stroke, stroke != null ? 2f : 0f);
    }

    public void Line(float x0, float y0, float x1, float y1, Color32 color, float width)
    {
      var dist = Mathf.Sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
      var steps = Mathf.Max(1, Mathf.CeilToInt(dist * 2));
      for (var i = 0; i <= steps; i++)
      {
        var t = i / (float)steps;
        var x = Mathf.Lerp(x0, x1, t);
        var y = Mathf.Lerp(y0, y1, t);
        FillEllipse(x, y, width, width, color);
      }
    }

    void Plot(int x, int y, Color32 c)
    {
      if (x < 0 || y < 0 || x >= _width || y >= _height) return;
      var i = y * _width + x;
      _pixels[i] = AlphaBlend(_pixels[i], c);
    }

    static Color32 AlphaBlend(Color32 dst, Color32 src)
    {
      var a = src.a / 255f;
      if (a <= 0f) return dst;
      if (a >= 1f) return src;
      return new Color32(
        (byte)(src.r * a + dst.r * (1 - a)),
        (byte)(src.g * a + dst.g * (1 - a)),
        (byte)(src.b * a + dst.b * (1 - a)),
        255);
    }

    public static int TintHex(string value, int fallbackRgb)
    {
      if (string.IsNullOrEmpty(value) || value.Length != 6) return fallbackRgb;
      try
      {
        return Convert.ToInt32(value, 16);
      }
      catch
      {
        return fallbackRgb;
      }
    }
  }

  static class Color32Alpha
  {
    public static Color32 WithAlpha(this Color32 c, byte alpha) =>
      new(c.r, c.g, c.b, alpha);
  }
}