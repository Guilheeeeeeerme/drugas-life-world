using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  static class ProceduralSpriteUtil
  {
    public static void Apply(RawImage image, Texture2D texture)
    {
      if (image == null || texture == null) return;
      if (image.texture != null && image.texture != texture)
      {
        if (Application.isPlaying)
          Object.Destroy(image.texture);
        else
          Object.DestroyImmediate(image.texture);
      }

      image.texture = texture;
    }

    public static RawImage EnsureRawImage(GameObject go)
    {
      var image = go.GetComponent<RawImage>();
      if (image == null)
      {
        var legacy = go.GetComponent<Image>();
        if (legacy != null)
        {
          if (Application.isPlaying)
            Object.Destroy(legacy);
          else
            Object.DestroyImmediate(legacy);
        }
        image = go.AddComponent<RawImage>();
      }

      return image;
    }
  }
}