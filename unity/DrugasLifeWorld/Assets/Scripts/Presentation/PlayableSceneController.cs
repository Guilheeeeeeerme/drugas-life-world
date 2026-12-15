using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
  public sealed class PlayableSceneController : MonoBehaviour
  {
    WorldStore _store;
    string _building;
    string _roomId;
    BuildingSceneView _view;
    CharacterDrawerView _drawer;

    RectTransform _stage;
    Transform _entities;
    Text _status;
    ScenePointerInput _pointer;

    GestureController _gesture;
    string _dragItemId;
    ItemView _dragView;

    System.Action _unsubscribe;
    readonly Dictionary<string, ItemView> _items = new();
    readonly Dictionary<string, CharacterView> _characters = new();

    IReadOnlyList<DropZone> Zones =>
      _building == "market" ? GeometryConfig.MarketZones : GeometryConfig.ApartmentKitchenZones;

    public void Initialize(BuildingSceneView view, WorldStore store, string building, string roomId)
    {
      _view = view;
      _building = building;
      _roomId = roomId;
      BuildChrome();
      _gesture = new GestureController(OnGestureStart, OnGestureMove, OnGestureEnd, OnGestureCancel);
      SetStore(store);
    }

    public void SetStore(WorldStore store)
    {
      _unsubscribe?.Invoke();
      _store = store;
      _drawer = new CharacterDrawerView(_view.transform, _store, _building, _roomId, SyncFromWorld);
      _unsubscribe = _store.Subscribe(_ => SyncFromWorld());
      SyncFromWorld();
    }

    void OnDestroy() => _unsubscribe?.Invoke();

    void BuildChrome()
    {
      if (_building == "market")
        MarketSceneBuilder.Build(_view.RoomHost);
      else
        ApartmentSceneBuilder.BuildKitchen(_view.RoomHost);

      _stage = _view.RoomHost.Find("SceneStage") as RectTransform;
      _stage.gameObject.AddComponent<ScenePointerInput>();
      _pointer = _stage.GetComponent<ScenePointerInput>();
      _pointer.PointerDown = local => _gesture.PointerDown(ToPoint(SceneCoordinates.LocalToScene(_stage, local)));
      _pointer.PointerDrag = local =>
      {
        var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local));
        _gesture.PointerMove(scene, SceneCoordinates.ContainsLocalPoint(_stage, local));
        if (_dragView != null)
          _dragView.SetScenePosition(new Vector2(scene.X, scene.Y));
      };
      _pointer.PointerUp = local =>
      {
        var inside = SceneCoordinates.ContainsLocalPoint(_stage, local);
        var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local));
        _gesture.PointerUp(scene, inside);
      };

      var statusGo = new GameObject("Status", typeof(RectTransform), typeof(Text));
      statusGo.transform.SetParent(_view.transform, false);
      var statusRect = statusGo.GetComponent<RectTransform>();
      statusRect.anchorMin = new Vector2(0.05f, 0.07f);
      statusRect.anchorMax = new Vector2(0.95f, 0.11f);
      statusRect.offsetMin = Vector2.zero;
      statusRect.offsetMax = Vector2.zero;
      _status = statusGo.GetComponent<Text>();
      _status.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
      _status.fontSize = 14;
      _status.alignment = TextAnchor.MiddleCenter;
      _status.color = new Color(0.25f, 0.18f, 0.12f);

      var entitiesGo = new GameObject("Entities", typeof(RectTransform));
      entitiesGo.transform.SetParent(_stage, false);
      ShellUi.Stretch(entitiesGo.GetComponent<RectTransform>());
      _entities = entitiesGo.transform;
    }

    void OnGestureStart(Point scenePoint)
    {
      var world = _store.Read();
      var hit = HitItem(world, scenePoint);
      if (hit != null)
      {
        _dragItemId = hit;
        if (_items.TryGetValue(hit, out _dragView))
          _dragView.SetDragging(true);
      }
    }

    void OnGestureMove(Point scenePoint, Point origin)
    {
      if (_dragView != null)
        _dragView.SetScenePosition(new Vector2(scenePoint.X, scenePoint.Y));
    }

    void OnGestureEnd(Point scenePoint, bool dragged)
    {
      if (!dragged && _building == "apartment" && ApartmentSceneBuilder.HitCooker(scenePoint))
      {
        _store.Update(world =>
        {
          var (next, message) = RecipeCook.TapCooker(world, WorldIds.CookerId);
          if (message != null)
            SetStatus(message);
          return next;
        });
        ClearDrag();
        return;
      }

      if (dragged && _dragItemId != null)
      {
        var itemId = _dragItemId;
        _store.Update(world =>
        {
          var actors = SceneActors(world);
          var next = DropController.ResolveItemDrop(world, itemId, scenePoint, _building, Zones, actors);
          if (next != world)
          {
            var sandwich = next.Items.Values.FirstOrDefault(i =>
              i.Kind == "hot-sandwich" && world.Items.Values.All(w => w.Id != i.Id));
            if (sandwich != null)
              SetStatus("Sanduíche quente pronto! Arraste até Lia.");
            var consumed = next.Items.TryGetValue(itemId, out var updated)
                           && updated.Placement?.Kind == "removed"
                           && world.Items[itemId].Kind == "hot-sandwich";
            if (consumed)
              SetStatus("Lia comeu!");
          }

          return next;
        });
      }

      ClearDrag();
    }

    void OnGestureCancel() => ClearDrag();

    void ClearDrag()
    {
      if (_dragView != null)
        _dragView.SetDragging(false);
      _dragItemId = null;
      _dragView = null;
    }

    string HitItem(WorldState world, Point scenePoint)
    {
      foreach (var item in world.Items.Values)
      {
        if (item.Placement?.Kind == "removed") continue;
        if (!ItemPlacementGeometry.TryScenePosition(world, item, Zones, 0f, out var pos)) continue;
        if (Vector2.Distance(new Vector2(scenePoint.X, scenePoint.Y), pos) <= 20f)
          return item.Id;
      }

      return null;
    }

    List<SceneActor> SceneActors(WorldState world)
    {
      var list = new List<SceneActor>();
      foreach (var character in world.Characters.Values)
      {
        if (character.Placement?.Kind != "room"
            || character.Placement.Building != _building
            || character.Placement.RoomId != _roomId)
          continue;
        list.Add(DropController.ActorFromCharacter(character));
      }

      return list;
    }

    void SyncFromWorld()
    {
      var world = _store.Read();
      foreach (var pair in world.Characters)
      {
        if (!_characters.TryGetValue(pair.Key, out var view))
        {
          var go = new GameObject($"Character-{pair.Key}", typeof(RectTransform));
          view = go.AddComponent<CharacterView>();
          view.Build(_entities);
          _characters[pair.Key] = view;
        }

        view.Bind(pair.Value);
      }

      foreach (var pair in world.Items)
      {
        var item = pair.Value;
        if (item.Placement?.Building != null && item.Placement.Building != _building)
        {
          if (_items.TryGetValue(pair.Key, out var hidden))
            hidden.gameObject.SetActive(false);
          continue;
        }

        if (!_items.TryGetValue(pair.Key, out var itemView))
        {
          var go = new GameObject($"Item-{pair.Key}", typeof(RectTransform), typeof(Image));
          itemView = go.AddComponent<ItemView>();
          itemView.Build(_entities);
          _items[pair.Key] = itemView;
        }

        if (ItemPlacementGeometry.TryScenePosition(world, item, Zones, 0f, out var scenePos))
          itemView.Bind(item, scenePos);
        else
          itemView.gameObject.SetActive(false);
      }
    }

    void SetStatus(string message)
    {
      if (_status != null)
        _status.text = message;
    }

    static Point ToPoint(Vector2 vector) => new() { X = vector.x, Y = vector.y };
  }
}