using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  static class ApartmentSceneBuilder
  {
    public static void BuildBand(int band, Transform roomHost)
    {
      ClearHost(roomHost);
      var stage = CreateStage(roomHost);
      ProceduralSpriteUtil.Apply(stage.GetComponent<RawImage>(), ProceduralRoomDrawer.DrawHomeBand(band));
    }

    static void ClearHost(Transform roomHost)
    {
      for (var i = roomHost.childCount - 1; i >= 0; i--)
        Object.DestroyImmediate(roomHost.GetChild(i).gameObject);
    }

    static RectTransform CreateStage(Transform roomHost)
    {
      var stageGo = new GameObject("SceneStage", typeof(RectTransform), typeof(RawImage));
      stageGo.transform.SetParent(roomHost, false);
      ShellUi.Stretch(stageGo.GetComponent<RectTransform>());
      return stageGo.GetComponent<RectTransform>();
    }
  }
}
