using UnityEngine;

namespace Drugas.Presentation
{
  static class SceneCoordinates
  {
    public static Vector2 LocalToScene(RectTransform stage, Vector2 localPoint)
    {
      var rect = stage.rect;
      var scale = Mathf.Min(rect.width / GeometryConfig.SceneWidth, rect.height / GeometryConfig.SceneHeight);
      var offsetY = (rect.height - GeometryConfig.SceneHeight * scale) * 0.5f;
      return new Vector2(localPoint.x / scale, (localPoint.y - offsetY) / scale);
    }

    public static void SceneToLocal(RectTransform target, Vector2 scenePoint)
    {
      var stage = target.parent as RectTransform;
      if (stage == null) return;
      var rect = stage.rect;
      var scale = Mathf.Min(rect.width / GeometryConfig.SceneWidth, rect.height / GeometryConfig.SceneHeight);
      var offsetY = (rect.height - GeometryConfig.SceneHeight * scale) * 0.5f;
      target.anchoredPosition = new Vector2(scenePoint.x * scale, scenePoint.y * scale + offsetY);
      target.anchorMin = new Vector2(0, 0);
      target.anchorMax = new Vector2(0, 0);
      target.pivot = new Vector2(0.5f, 0.5f);
    }

    public static bool ContainsLocalPoint(RectTransform stage, Vector2 localPoint)
    {
      var rect = stage.rect;
      return localPoint.x >= 0 && localPoint.y >= 0 && localPoint.x <= rect.width && localPoint.y <= rect.height;
    }
  }
}