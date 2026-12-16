using System.Collections.Generic;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  public sealed class CharacterView : MonoBehaviour
  {
    RectTransform _rect;
    RawImage _bodyImage;
    Text _label;

    public string CharacterId { get; private set; }

    public void Build(Transform parent)
    {
      _rect = gameObject.GetComponent<RectTransform>();
      if (_rect == null)
        _rect = gameObject.AddComponent<RectTransform>();
      transform.SetParent(parent, false);
      _rect.sizeDelta = new Vector2(66, 90);

      var body = new GameObject("Body", typeof(RectTransform), typeof(RawImage));
      body.transform.SetParent(transform, false);
      var bodyRect = body.GetComponent<RectTransform>();
      bodyRect.anchorMin = new Vector2(0.5f, 0f);
      bodyRect.anchorMax = new Vector2(0.5f, 0f);
      bodyRect.pivot = new Vector2(0.5f, 0f);
      bodyRect.anchoredPosition = Vector2.zero;
      bodyRect.sizeDelta = new Vector2(66, 108);
      _bodyImage = body.GetComponent<RawImage>();

      var nameGo = new GameObject("Name", typeof(RectTransform), typeof(Text));
      nameGo.transform.SetParent(transform, false);
      var nameRect = nameGo.GetComponent<RectTransform>();
      nameRect.anchorMin = new Vector2(0, 1);
      nameRect.anchorMax = new Vector2(1, 1);
      nameRect.pivot = new Vector2(0.5f, 0f);
      nameRect.anchoredPosition = new Vector2(0, 4);
      nameRect.sizeDelta = new Vector2(0, 18);
      _label = nameGo.GetComponent<Text>();
      _label.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
      _label.fontSize = 12;
      _label.alignment = TextAnchor.MiddleCenter;
      _label.color = new Color(0.2f, 0.16f, 0.12f);
    }

    public void Bind(
      Character character,
      float roomOffsetX = 0f,
      string building = null,
      IReadOnlyList<string> rooms = null,
      float sceneWidth = 360f)
    {
      CharacterId = character.Id;
      _label.text = character.Name;
      if (character.Placement?.Kind != "room"
          || (building != null && !SceneEntityFilter.CharacterInScene(character, building, rooms)))
      {
        gameObject.SetActive(false);
        return;
      }

      gameObject.SetActive(true);
      var position = new Vector2(roomOffsetX + character.Placement.X, character.Placement.Y);
      SceneCoordinates.SceneToLocal(_rect, position, sceneWidth);
      var geometry = GeometryData.Load();
      var bounds = geometry.ComputeAvatarBounds(character.Pose);
      _bodyImage.rectTransform.sizeDelta = new Vector2(bounds.width, bounds.height);
      ProceduralSpriteUtil.Apply(_bodyImage, ProceduralAvatarDrawer.Draw(character));
    }
  }
}
