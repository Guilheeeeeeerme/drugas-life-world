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
    BuildingSceneView _view;
    CharacterDrawerView _drawer;

    RectTransform _stage;
    Transform _entities;
    Text _status;
    ScenePointerInput _pointer;

    GestureController _gesture;
    string _dragItemId;
    ItemView _dragView;
    int _builtBand = -1;

    System.Action _unsubscribe;
    readonly Dictionary<string, ItemView> _items = new();
    readonly Dictionary<string, CharacterView> _characters = new();

    WorldState World => _store?.Read();

    IReadOnlyList<string> ActiveRooms => GeometryConfig.HomeBandRooms(ApartmentBand).ToArray();

    int ApartmentBand => _building == "apartment" && World != null ? GeometryConfig.ApartmentBandFor(World) : 0;

    float SceneWidth => GeometryConfig.SceneWidthFor(_building);

    IReadOnlyList<DropZone> Zones => World == null ? System.Array.Empty<DropZone>() : GeometryConfig.ZonesFor(_building, World);

    public void Initialize(BuildingSceneView view, WorldStore store, string building, string roomId)
    {
      _view = view;
      _building = building;
      BuildChrome();
      _gesture = new GestureController(OnGestureStart, OnGestureMove, OnGestureEnd, OnGestureCancel);
      SetStore(store);
    }

    public void SetStore(WorldStore store)
    {
      _unsubscribe?.Invoke();
      _store = store;
      _drawer = new CharacterDrawerView(_view.transform, _store, _building, RoomsFor(_building).FirstOrDefault(), SyncFromWorld,
        () => RoomsFor(_building).FirstOrDefault());
      _unsubscribe = _store.Subscribe(_ => SyncFromWorld());
      SyncFromWorld();
    }

    static IReadOnlyList<string> RoomsFor(string building) => GeometryConfig.RoomsFor(building);

    void OnDestroy() => _unsubscribe?.Invoke();

    void BuildChrome()
    {
      switch (_building)
      {
        case "market": MarketSceneBuilder.Build(_view.RoomHost); break;
        case "salon": SalonSceneBuilder.Build(_view.RoomHost); break;
        case "post": PostSceneBuilder.Build(_view.RoomHost); break;
        case "school": SchoolSceneBuilder.Build(_view.RoomHost); break;
        case "care": CareSceneBuilder.Build(_view.RoomHost); break;
        default: ApartmentSceneBuilder.BuildBand(0, _view.RoomHost); break;
      }

      _stage = _view.RoomHost.Find("SceneStage") as RectTransform;
      _stage.gameObject.AddComponent<ScenePointerInput>();
      _pointer = _stage.GetComponent<ScenePointerInput>();
      _pointer.PointerDown = local => _gesture.PointerDown(ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth)));
      _pointer.PointerDrag = local =>
      {
        var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth));
        _gesture.PointerMove(scene, SceneCoordinates.ContainsLocalPoint(_stage, local));
        if (_dragView != null)
          _dragView.SetScenePosition(new Vector2(scene.X, scene.Y), SceneWidth);
      };
      _pointer.PointerUp = local =>
      {
        var inside = SceneCoordinates.ContainsLocalPoint(_stage, local);
        var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth));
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
        _dragView.SetScenePosition(new Vector2(scenePoint.X, scenePoint.Y), SceneWidth);
    }

    void OnGestureEnd(Point scenePoint, bool dragged)
    {
      if (!dragged && HandleTap(scenePoint))
      {
        ClearDrag();
        return;
      }

      if (dragged && _dragItemId != null)
      {
        var itemId = _dragItemId;
        _store.Update(world =>
        {
          var actors = SceneActors(world);
          return DropController.ResolveItemDrop(world, itemId, scenePoint, _building, Zones, actors);
        });
      }

      ClearDrag();
    }

    bool HandleTap(Point scenePoint)
    {
      if (_building == "apartment")
      {
        var band = ApartmentBand;
        var elevator = GeometryConfig.ElevatorTarget(band);
        if (scenePoint.X >= elevator.X && scenePoint.X <= elevator.X + elevator.Width
            && scenePoint.Y >= elevator.Y && scenePoint.Y <= elevator.Y + elevator.Height)
        {
          _store.Update(world => Interactions.ActivateProp(world, elevator.PropId));
          return true;
        }

        if (GeometryConfig.CookerBoundsFor(band) is { } cooker
            && scenePoint.X >= cooker.X && scenePoint.X <= cooker.X + cooker.Width
            && scenePoint.Y >= cooker.Y && scenePoint.Y <= cooker.Y + cooker.Height)
        {
          _store.Update(world =>
          {
            var (next, message) = RecipeCook.TapCooker(world, WorldIds.CookerId);
            if (message != null)
              SetStatus(message);
            return next;
          });
          return true;
        }
      }

      return false;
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
        if (!SceneEntityFilter.CharacterInScene(character, _building, ActiveRooms))
          continue;
        list.Add(DropController.ActorFromCharacter(character, GeometryConfig.RoomOffsetX(_building, character.Placement.RoomId)));
      }

      return list;
    }

    void SyncFromWorld()
    {
      var world = _store.Read();
      if (_building == "apartment" && _builtBand != ApartmentBand)
      {
        _builtBand = ApartmentBand;
        ApartmentSceneBuilder.BuildBand(_builtBand, _view.RoomHost);
        _stage = _view.RoomHost.Find("SceneStage") as RectTransform;
        _stage.gameObject.AddComponent<ScenePointerInput>();
        _pointer = _stage.GetComponent<ScenePointerInput>();
        _pointer.PointerDown = local => _gesture.PointerDown(ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth)));
        _pointer.PointerDrag = local =>
        {
          var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth));
          _gesture.PointerMove(scene, SceneCoordinates.ContainsLocalPoint(_stage, local));
          if (_dragView != null)
            _dragView.SetScenePosition(new Vector2(scene.X, scene.Y), SceneWidth);
        };
        _pointer.PointerUp = local =>
        {
          var inside = SceneCoordinates.ContainsLocalPoint(_stage, local);
          var scene = ToPoint(SceneCoordinates.LocalToScene(_stage, local, SceneWidth));
          _gesture.PointerUp(scene, inside);
        };
        var entities = new GameObject("Entities", typeof(RectTransform));
        entities.transform.SetParent(_stage, false);
        ShellUi.Stretch(entities.GetComponent<RectTransform>());
        _entities = entities.transform;
        foreach (var view in _items.Values) view.transform.SetParent(_entities, false);
        foreach (var view in _characters.Values) view.transform.SetParent(_entities, false);
      }

      var activeRooms = ActiveRooms;
      var sceneWidth = SceneWidth;
      foreach (var pair in world.Characters)
      {
        if (!_characters.TryGetValue(pair.Key, out var view))
        {
          var go = new GameObject($"Character-{pair.Key}", typeof(RectTransform));
          view = go.AddComponent<CharacterView>();
          view.Build(_entities);
          _characters[pair.Key] = view;
        }

        var offset = SceneEntityFilter.CharacterInScene(pair.Value, _building, activeRooms)
          ? GeometryConfig.RoomOffsetX(_building, pair.Value.Placement.RoomId)
          : 0f;
        view.Bind(pair.Value, offset, _building, activeRooms, sceneWidth);
      }

      foreach (var pair in world.Items)
      {
        var item = pair.Value;
        if (!_items.TryGetValue(pair.Key, out var itemView))
        {
          var go = new GameObject($"Item-{pair.Key}", typeof(RectTransform));
          itemView = go.AddComponent<ItemView>();
          itemView.Build(_entities);
          _items[pair.Key] = itemView;
        }

        if (!SceneEntityFilter.ItemInScene(world, item, _building, activeRooms)
            || !ItemPlacementGeometry.TryScenePosition(world, item, Zones, 0f, out var scenePos))
        {
          itemView.gameObject.SetActive(false);
          continue;
        }

        itemView.Bind(item, scenePos, world, _building, activeRooms, sceneWidth);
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
