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

    public string ItemId => _id;

    public void Build(Transform parent)
    {
      _rect = gameObject.GetComponent<RectTransform>();
      _image = ProceduralSpriteUtil.EnsureRawImage(gameObject);
      transform.SetParent(parent, false);
      _rect.sizeDelta = new Vector2(28, 28);
    }

    public void Bind(
      WorldItem item,
      Vector2 scenePosition,
      WorldState world = null,
      string building = null,
      string roomId = null)
    {
      _id = item.Id;
      if (building != null && world != null && !SceneEntityFilter.ItemInScene(world, item, building, roomId))
      {
        gameObject.SetActive(false);
        return;
      }

      gameObject.name = $"Item-{item.Kind}";
      ProceduralSpriteUtil.Apply(_image, ProceduralItemDrawer.Draw(item.Kind));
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