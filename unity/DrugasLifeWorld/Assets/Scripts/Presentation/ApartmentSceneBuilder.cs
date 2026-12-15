using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  static class ApartmentSceneBuilder
  {
    public static void BuildKitchen(Transform roomHost)
    {
      ClearHost(roomHost);
      var stage = CreateStage(roomHost, new Color(0.96f, 0.82f, 0.88f));
      CreateLabel(stage, "Cozinha (placeholders)", new Vector2(0.5f, 0.92f));
      CreateQuad(stage, "Floor", new Color(0.94f, 0.78f, 0.62f), new Vector2(180, 408), new Vector2(340, 110));
      CreateQuad(stage, "Counter", new Color(0.62f, 0.78f, 0.65f), new Vector2(180, 295), new Vector2(200, 40));
      CreateQuad(stage, "Cooker", new Color(0.88f, 0.52f, 0.42f), new Vector2(248, 238), new Vector2(52, 40));
    }

    static void ClearHost(Transform roomHost)
    {
      for (var i = roomHost.childCount - 1; i >= 0; i--)
        Object.Destroy(roomHost.GetChild(i).gameObject);
    }

    static RectTransform CreateStage(Transform roomHost, Color bg)
    {
      var stageGo = new GameObject("SceneStage", typeof(RectTransform), typeof(Image));
      stageGo.transform.SetParent(roomHost, false);
      ShellUi.Stretch(stageGo.GetComponent<RectTransform>());
      stageGo.GetComponent<Image>().color = bg;
      return stageGo.GetComponent<RectTransform>();
    }

    static void CreateQuad(RectTransform parent, string name, Color color, Vector2 sceneCenter, Vector2 sceneSize)
    {
      var go = new GameObject(name, typeof(RectTransform), typeof(Image));
      go.transform.SetParent(parent, false);
      var rect = go.GetComponent<RectTransform>();
      SceneCoordinates.SceneToLocal(rect, sceneCenter);
      rect.sizeDelta = SceneSizeToLocal(parent, sceneSize);
      go.GetComponent<Image>().color = color;
    }

    static Vector2 SceneSizeToLocal(RectTransform stage, Vector2 sceneSize)
    {
      var rect = stage.rect;
      var scale = Mathf.Min(rect.width / GeometryConfig.SceneWidth, rect.height / GeometryConfig.SceneHeight);
      return sceneSize * scale;
    }

    static void CreateLabel(RectTransform parent, string text, Vector2 anchor)
    {
      var go = new GameObject("Hint", typeof(RectTransform), typeof(Text));
      go.transform.SetParent(parent, false);
      var rect = go.GetComponent<RectTransform>();
      rect.anchorMin = anchor;
      rect.anchorMax = anchor;
      rect.pivot = new Vector2(0.5f, 0.5f);
      rect.anchoredPosition = Vector2.zero;
      rect.sizeDelta = new Vector2(320, 28);
      var label = go.GetComponent<Text>();
      label.text = text;
      label.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
      label.fontSize = 14;
      label.alignment = TextAnchor.MiddleCenter;
      label.color = new Color(0.25f, 0.2f, 0.15f, 0.8f);
    }

    public static bool HitCooker(Domain.Point scenePoint)
    {
      var b = GeometryConfig.CookerTapBounds;
      return scenePoint.X >= b.X && scenePoint.X <= b.X + b.Width
             && scenePoint.Y >= b.Y && scenePoint.Y <= b.Y + b.Height;
    }
  }
}