using System;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  public sealed class CharacterDrawerView
  {
    readonly Transform _parent;
    readonly WorldStore _store;
    readonly string _building;
    readonly string _roomId;
    readonly Action _onChanged;
    readonly Func<string> _activeRoomProvider;

    GameObject _toggle;
    GameObject _roster;
    bool _open;

    public void Destroy()
    {
      DestroyOwned(_toggle);
      DestroyOwned(_roster);
      _toggle = null;
      _roster = null;
    }

    static void DestroyOwned(GameObject go)
    {
      if (go == null) return;
      if (Application.isPlaying)
        UnityEngine.Object.Destroy(go);
      else
        UnityEngine.Object.DestroyImmediate(go);
    }

    public CharacterDrawerView(
      Transform parent,
      WorldStore store,
      string building,
      string roomId,
      Action onChanged,
      Func<string> activeRoomProvider = null)
    {
      _parent = parent;
      _store = store;
      _building = building;
      _roomId = roomId;
      _onChanged = onChanged;
      _activeRoomProvider = activeRoomProvider;
      Build();
    }

    void Build()
    {
      _toggle = ShellUi.CreateButton(
        "Personagens",
        _parent,
        new Vector2(0.08f, 0.025f),
        new Vector2(0.92f, 0.085f)).gameObject;
      _toggle.GetComponent<Button>().onClick.AddListener(() =>
      {
        _open = !_open;
        _roster.SetActive(_open);
      });

      _roster = new GameObject("CharacterRoster", typeof(RectTransform), typeof(Image), typeof(GridLayoutGroup));
      _roster.transform.SetParent(_parent, false);
      var rosterRect = _roster.GetComponent<RectTransform>();
      rosterRect.anchorMin = new Vector2(0.06f, 0.18f);
      rosterRect.anchorMax = new Vector2(0.94f, 0.40f);
      rosterRect.offsetMin = Vector2.zero;
      rosterRect.offsetMax = Vector2.zero;
      var background = _roster.GetComponent<Image>();
      background.sprite = ShellUi.RoundedSprite();
      background.type = Image.Type.Sliced;
      background.color = ShellUi.Highlight;
      background.raycastTarget = true;
      var outline = _roster.AddComponent<Outline>();
      outline.effectColor = ShellUi.Ink;
      outline.effectDistance = new Vector2(1.5f, -1.5f);
      var shadow = _roster.AddComponent<Shadow>();
      shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.18f);
      shadow.effectDistance = new Vector2(0f, -4f);
      var layout = _roster.GetComponent<GridLayoutGroup>();
      layout.padding = new RectOffset(8, 8, 8, 8);
      layout.spacing = new Vector2(8f, 8f);
      layout.cellSize = new Vector2(76f, 54f);
      layout.childAlignment = TextAnchor.MiddleCenter;
      layout.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
      layout.constraintCount = 4;

      foreach (var character in _store.Read().Characters.Values)
      {
        if (character.Custom) continue;
        var id = character.Id;
        var button = ShellUi.CreateButton(character.Name, _roster.transform, Vector2.zero, Vector2.one);
        button.transform.Find("Label").GetComponent<Text>().fontSize = 16;
        button.onClick.AddListener(() => Summon(id));
      }

      _roster.SetActive(false);
    }

    void Summon(string id)
    {
      var destination = GeometryConfig.DefaultSummon(_building, _activeRoomProvider?.Invoke() ?? _roomId);
      _store.Update(world => Characters.PlaceCharacter(world, id, destination));
      _onChanged?.Invoke();
    }
  }
}
