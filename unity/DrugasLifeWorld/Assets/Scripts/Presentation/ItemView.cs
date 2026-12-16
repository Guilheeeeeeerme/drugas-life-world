using System.Collections;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  public sealed class ItemView : MonoBehaviour
  {
    RectTransform _rect;
    RawImage _image;
    string _id;
    Coroutine _hop;

    public string ItemId => _id;

    public void Build(Transform parent)
    {
      _rect = gameObject.GetComponent<RectTransform>();
      _image = ProceduralSpriteUtil.EnsureRawImage(gameObject);
      transform.SetParent(parent, false);
      _rect.sizeDelta = new Vector2(40, 40);
    }

    public void Bind(
      WorldItem item,
      Vector2 scenePosition,
      WorldState world = null,
      string building = null,
      System.Collections.Generic.IReadOnlyList<string> rooms = null,
      float sceneWidth = 360f)
    {
      _id = item.Id;
      if (building != null && world != null && !SceneEntityFilter.ItemInScene(world, item, building, rooms))
      {
        gameObject.SetActive(false);
        return;
      }

      gameObject.name = $"Item-{item.Kind}";
      ProceduralSpriteUtil.Apply(_image, ProceduralItemDrawer.Draw(item.Kind));
      SetScenePosition(scenePosition, sceneWidth);
      gameObject.SetActive(item.Placement?.Kind != "removed");
    }

    public void SetScenePosition(Vector2 scenePosition, float sceneWidth = 360f) =>
      SceneCoordinates.SceneToLocal(_rect, scenePosition, sceneWidth);

    public void SetDragging(bool dragging)
    {
      _image.raycastTarget = !dragging;
      _rect.localScale = dragging ? new Vector3(1.12f, 1.12f, 1f) : Vector3.one;
      transform.SetAsLastSibling();
    }

    /// <summary>Accepted-drop bounce: brief scale pulse, honoring the short single-primary feel.</summary>
    public void Hop()
    {
      if (_hop != null) StopCoroutine(_hop);
      _hop = StartCoroutine(HopRoutine());
    }

    IEnumerator HopRoutine()
    {
      var elapsed = 0f;
      const float duration = 0.18f;
      while (elapsed < duration)
      {
        elapsed += Time.unscaledDeltaTime;
        var t = elapsed / duration;
        var pulse = 1f + Mathf.Sin(Mathf.PI * Mathf.Clamp01(t)) * 0.18f;
        _rect.localScale = new Vector3(pulse, pulse, 1f);
        yield return null;
      }

      _rect.localScale = Vector3.one;
      _hop = null;
    }
  }
}
