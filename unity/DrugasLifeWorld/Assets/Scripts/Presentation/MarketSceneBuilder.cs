using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  static class MarketSceneBuilder
  {
    public static void Build(Transform roomHost)
    {
      ClearHost(roomHost);
      var stage = CreateStage(roomHost, new Color(0.98f, 0.88f, 0.66f));
      CreateLabel(stage, "Mercadinho (placeholders)", new Vector2(0.5f, 0.92f));
      CreateQuad(stage, "Floor", new Color(0.92f, 0.78f, 0.55f), new Vector2(180, 408), new Vector2(340, 100));
      CreateQuad(stage, "Shelf", new Color(0.82f, 0.62f, 0.45f), new Vector2(110, 240), new Vector2(180, 120));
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
  }
}