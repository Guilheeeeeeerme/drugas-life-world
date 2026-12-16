using UnityEngine;

namespace Drugas.Presentation
{
  /// <summary>
  /// Scene space matches Phaser / GeometryConfig: origin top-left, +Y downward (0..SceneHeight).
  /// Unity UI stage local space is bottom-left with +Y upward; conversions flip Y through SceneHeight.
  /// </summary>
  static class SceneCoordinates
  {
    public static Vector2 LocalToScene(RectTransform stage, Vector2 localPoint, float sceneWidth = 360f)
    {
      var rect = stage.rect;
      var scale = Mathf.Min(rect.width / sceneWidth, rect.height / GeometryConfig.SceneHeight);
      var offsetY = (rect.height - GeometryConfig.SceneHeight * scale) * 0.5f;
      var yFromStageBottom = (localPoint.y - offsetY) / scale;
      var sceneY = GeometryConfig.SceneHeight - yFromStageBottom;
      return new Vector2(localPoint.x / scale, sceneY);
    }

    public static void SceneToLocal(RectTransform target, Vector2 scenePoint, float sceneWidth = 360f)
    {
      var stage = target.parent as RectTransform;
      if (stage == null) return;
      var rect = stage.rect;
      var scale = Mathf.Min(rect.width / sceneWidth, rect.height / GeometryConfig.SceneHeight);
      var offsetY = (rect.height - GeometryConfig.SceneHeight * scale) * 0.5f;
      var yFromStageBottom = GeometryConfig.SceneHeight - scenePoint.y;
      target.anchoredPosition = new Vector2(scenePoint.x * scale, yFromStageBottom * scale + offsetY);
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
