using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  static class ProceduralSpriteUtil
  {
    public static void Apply(RawImage image, Texture2D texture)
    {
      if (image.texture != null && image.texture != texture)
        Object.Destroy(image.texture);
      image.texture = texture;
    }

    public static RawImage EnsureRawImage(GameObject go)
    {
      var image = go.GetComponent<RawImage>();
      if (image == null)
      {
        var legacy = go.GetComponent<Image>();
        if (legacy != null)
          Object.Destroy(legacy);
        image = go.AddComponent<RawImage>();
      }

      return image;
    }
  }
}