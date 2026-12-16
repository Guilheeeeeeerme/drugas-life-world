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

    GameObject _roster;
    bool _open;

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
      var toggle = ShellUi.CreateButton(
        "Gaveta de personagens",
        _parent,
        new Vector2(0.05f, 0.02f),
        new Vector2(0.55f, 0.07f));
      toggle.onClick.AddListener(() =>
      {
        _open = !_open;
        _roster.SetActive(_open);
      });

      _roster = new GameObject("CharacterRoster", typeof(RectTransform), typeof(VerticalLayoutGroup));
      _roster.transform.SetParent(_parent, false);
      var rosterRect = _roster.GetComponent<RectTransform>();
      rosterRect.anchorMin = new Vector2(0.55f, 0.02f);
      rosterRect.anchorMax = new Vector2(0.95f, 0.32f);
      rosterRect.offsetMin = Vector2.zero;
      rosterRect.offsetMax = Vector2.zero;
      var layout = _roster.GetComponent<VerticalLayoutGroup>();
      layout.spacing = 4;
      layout.childControlHeight = true;
      layout.childForceExpandHeight = false;

      foreach (var character in _store.Read().Characters.Values)
      {
        if (character.Custom) continue;
        var id = character.Id;
        var button = ShellUi.CreateButton(character.Name, _roster.transform, Vector2.zero, Vector2.one);
        var rect = button.GetComponent<RectTransform>();
        rect.sizeDelta = new Vector2(0, ShellUi.MinTouchTarget);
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