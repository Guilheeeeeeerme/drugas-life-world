using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  public sealed class ItemView : MonoBehaviour
  {
    static readonly System.Collections.Generic.Dictionary<string, Color> KindColors = new()
    {
      ["bread"] = new Color(0.96f, 0.84f, 0.55f),
      ["cheese"] = new Color(0.98f, 0.78f, 0.32f),
      ["hot-sandwich"] = new Color(0.92f, 0.55f, 0.28f),
    };

    RectTransform _rect;
    Image _image;
    string _id;

    public string ItemId => _id;

    public void Build(Transform parent)
    {
      _rect = gameObject.GetComponent<RectTransform>();
      _image = gameObject.GetComponent<Image>();
      if (_image == null)
        _image = gameObject.AddComponent<Image>();
      transform.SetParent(parent, false);
      _rect.sizeDelta = new Vector2(28, 28);
    }

    public void Bind(WorldItem item, Vector2 scenePosition)
    {
      _id = item.Id;
      gameObject.name = $"Item-{item.Kind}";
      _image.color = KindColors.TryGetValue(item.Kind, out var color)
        ? color
        : new Color(0.7f, 0.65f, 0.55f);
      SetScenePosition(scenePosition);
      gameObject.SetActive(item.Placement?.Kind != "removed");
    }

    public void SetScenePosition(Vector2 scenePosition) =>
      SceneCoordinates.SceneToLocal(_rect, scenePosition);

    public void SetDragging(bool dragging)
    {
      _image.raycastTarget = !dragging;
      transform.SetAsLastSibling();
    }
  }
}