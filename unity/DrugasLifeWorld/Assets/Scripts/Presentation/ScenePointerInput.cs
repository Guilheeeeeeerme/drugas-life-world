using System;
using UnityEngine;
using UnityEngine.EventSystems;

namespace Drugas.Presentation
{
  [RequireComponent(typeof(RectTransform))]
  public sealed class ScenePointerInput : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IDragHandler
  {
    public Action<Vector2> PointerDown;
    public Action<Vector2> PointerDrag;
    public Action<Vector2> PointerUp;

    RectTransform _rect;

    void Awake() => _rect = GetComponent<RectTransform>();

    public void OnPointerDown(PointerEventData eventData) =>
      Invoke(eventData, PointerDown);

    public void OnDrag(PointerEventData eventData) =>
      Invoke(eventData, PointerDrag);

    public void OnPointerUp(PointerEventData eventData) =>
      Invoke(eventData, PointerUp);

    void Invoke(PointerEventData eventData, Action<Vector2> handler)
    {
      if (handler == null) return;
      if (RectTransformUtility.ScreenPointToLocalPointInRectangle(
            _rect,
            eventData.position,
            eventData.pressEventCamera,
            out var local))
        handler(local);
    }
  }
}