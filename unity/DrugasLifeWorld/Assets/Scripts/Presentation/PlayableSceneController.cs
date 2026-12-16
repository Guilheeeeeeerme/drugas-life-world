using System.Collections;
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
    string _acceptedItemId;
    int _builtBand = -1;
    Coroutine _bandTransition;

    System.Action _unsubscribe;
    readonly Dictionary<string, ItemView> _items = new();
    readonly Dictionary<string, CharacterView> _characters = new();

    WorldState World => _store?.Read();

    IReadOnlyList<string> ActiveRooms => _building == "apartment"
      ? GeometryConfig.HomeBandRooms(ApartmentBand).ToArray()
      : GeometryConfig.RoomsFor(_building);

    IReadOnlyList<string> VisibleRoom => string.IsNullOrEmpty(_activeRoom)
      ? ActiveRooms.Take(1).ToArray()
      : new[] { _activeRoom };

    int ApartmentBand => _building == "apartment" && World != null ? GeometryConfig.ApartmentBandFor(World) : 0;

    const float SceneWidth = 360f;
    string _activeRoom;
    RectTransform _roomNavigation;
    readonly List<(Button button, Image fill, Text label)> _roomButtons = new();
    RawImage _sceneImage;

    IReadOnlyList<DropZone> Zones => World == null ? System.Array.Empty<DropZone>() : GeometryConfig.ZonesFor(_building, World);

    public void Initialize(BuildingSceneView view, WorldStore store, string building, string roomId)
    {
      _view = view;
      _building = building;
      _activeRoom = GeometryConfig.SummonRoomFor(building, store.Read());
      BuildChrome();
      _gesture = new GestureController(OnGestureStart, OnGestureMove, OnGestureEnd, OnGestureCancel);
      SetStore(store);
    }

    public void SetStore(WorldStore store)
    {
      _unsubscribe?.Invoke();
      _store = store;
      _drawer?.Destroy();
      _drawer = new CharacterDrawerView(_view.ShellRoot, _store, _building, GeometryConfig.SummonRoomFor(_building, _store.Read()), SyncFromWorld,
        () => _activeRoom);
      _unsubscribe = _store.Subscribe(_ => SyncFromWorld());
      SyncFromWorld();
    }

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
        case "coast": CoastSceneBuilder.Build(_view.RoomHost); break;
        case "countryside": CountrysideSceneBuilder.Build(_view.RoomHost); break;
        default: ApartmentSceneBuilder.BuildBand(0, _view.RoomHost); break;
      }

      _stage = _view.RoomHost.Find("SceneStage") as RectTransform;
      _sceneImage = _stage.GetComponent<RawImage>();
      BuildRoomNavigation();
      RefreshRoomNavigation();
      _stage.gameObject.AddComponent<ScenePointerInput>();
      _pointer = _stage.GetComponent<ScenePointerInput>();
      _pointer.PointerDown = local => _gesture.PointerDown(ToScenePoint(local));
      _pointer.PointerDrag = local =>
      {
        var scene = ToScenePoint(local);
        _gesture.PointerMove(scene, SceneCoordinates.ContainsLocalPoint(_stage, local));
        if (_dragView != null)
          _dragView.SetScenePosition(new Vector2(scene.X - ActiveRoomOffsetX, scene.Y), SceneWidth);
      };
      _pointer.PointerUp = local =>
      {
        var inside = SceneCoordinates.ContainsLocalPoint(_stage, local);
        var scene = ToScenePoint(local);
        _gesture.PointerUp(scene, inside);
      };

      var statusGo = new GameObject("Status", typeof(RectTransform), typeof(Text));
      statusGo.transform.SetParent(_view.ShellRoot, false);
      var statusRect = statusGo.GetComponent<RectTransform>();
      statusRect.anchorMin = new Vector2(0.08f, 0.12f);
      statusRect.anchorMax = new Vector2(0.92f, 0.17f);
      statusRect.offsetMin = Vector2.zero;
      statusRect.offsetMax = Vector2.zero;
      _status = statusGo.GetComponent<Text>();
      _status.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
      _status.fontSize = 17;
      _status.fontStyle = FontStyle.Bold;
      _status.alignment = TextAnchor.MiddleCenter;
      _status.color = ShellUi.Plum;
      _status.raycastTarget = false;

      var entitiesGo = new GameObject("Entities", typeof(RectTransform));
      entitiesGo.transform.SetParent(_stage, false);
      ShellUi.Stretch(entitiesGo.GetComponent<RectTransform>());
      _entities = entitiesGo.transform;
    }

    void BuildRoomNavigation()
    {
      if (ActiveRooms.Count < 2) return;
      var bar = new GameObject("RoomNavigation", typeof(RectTransform), typeof(Image), typeof(HorizontalLayoutGroup));
      bar.transform.SetParent(_view.ShellRoot, false);
      _roomNavigation = bar.GetComponent<RectTransform>();
      _roomNavigation.anchorMin = new Vector2(0.08f, 0.80f);
      _roomNavigation.anchorMax = new Vector2(0.92f, 0.87f);
      _roomNavigation.offsetMin = Vector2.zero;
      _roomNavigation.offsetMax = Vector2.zero;
      var background = bar.GetComponent<Image>();
      background.sprite = ShellUi.RoundedSprite();
      background.type = Image.Type.Sliced;
      background.color = ShellUi.Paper;
      background.raycastTarget = false;
      var outline = bar.AddComponent<Outline>();
      outline.effectColor = ShellUi.Ink;
      outline.effectDistance = new Vector2(1.5f, -1.5f);
      var shadow = bar.AddComponent<Shadow>();
      shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.15f);
      shadow.effectDistance = new Vector2(0f, -3f);

      var layout = bar.GetComponent<HorizontalLayoutGroup>();
      layout.padding = new RectOffset(5, 5, 4, 4);
      layout.spacing = 7f;
      layout.childAlignment = TextAnchor.MiddleCenter;
      layout.childControlHeight = true;
      layout.childControlWidth = true;
      layout.childForceExpandHeight = true;
      layout.childForceExpandWidth = true;

      foreach (var room in ActiveRooms)
      {
        var button = ShellUi.CreateButton(RoomLabel(room), bar.transform, Vector2.zero, Vector2.one, ShellUi.Highlight);
        button.gameObject.AddComponent<LayoutElement>().minWidth = ShellUi.MinTouchTarget;
        var fill = button.transform.Find("Fill").GetComponent<Image>();
        var label = button.transform.Find("Label").GetComponent<Text>();
        label.fontSize = 17;
        label.resizeTextForBestFit = true;
        label.resizeTextMinSize = 13;
        label.resizeTextMaxSize = 17;
        _roomButtons.Add((button, fill, label));
        var roomId = room;
        button.onClick.AddListener(() => SelectRoom(roomId));
      }
    }

    static string RoomLabel(string room) => room switch
    {
      "living" => "Sala",
      "kitchen" => "Cozinha",
      "garden" => "Jardim",
      "bedroom_main" => "Quarto",
      "bedroom_kids" => "Infantil",
      "bathroom" => "Banho",
      "style" => "Salão",
      "costumes" => "Roupas",
      "shop" => "Loja",
      "mailroom" => "Correio",
      "classroom" => "Aula",
      "lockers" => "Armários",
      "lab" => "Laboratório",
      "lobby" => "Recepção",
      "clinic" => "Clínica",
      "vet" => "Veterinário",
      "shore" => "Praia",
      "field" => "Campo",
      _ => room,
    };

    void SelectRoom(string room)
    {
      if (!ActiveRooms.Contains(room) || room == _activeRoom) return;
      _activeRoom = room;
      RefreshRoomNavigation();
      SyncFromWorld();
    }

    void RefreshRoomNavigation()
    {
      var rooms = ActiveRooms;
      if (string.IsNullOrEmpty(_activeRoom) || !rooms.Contains(_activeRoom))
        _activeRoom = rooms.FirstOrDefault();
      var index = Mathf.Max(0, rooms.ToList().IndexOf(_activeRoom));
      var count = Mathf.Max(1, rooms.Count);
      if (_sceneImage != null)
        _sceneImage.uvRect = new Rect(index / (float)count, 0f, 1f / count, 1f);
      for (var i = 0; i < _roomButtons.Count; i++)
      {
            var active = i < rooms.Count && rooms[i] == _activeRoom;
            _roomButtons[i].fill.color = active ? ShellUi.Mint : ShellUi.Highlight;
            _roomButtons[i].label.color = ShellUi.Ink;
            _roomButtons[i].button.interactable = true;
        if (i < rooms.Count)
        {
          _roomButtons[i].label.text = RoomLabel(rooms[i]);
          _roomButtons[i].button.gameObject.SetActive(true);
        }
        else
          _roomButtons[i].button.gameObject.SetActive(false);
      }
    }

    float ActiveRoomOffsetX => GeometryConfig.RoomOffsetX(_building, _activeRoom);

    Point ToScenePoint(Vector2 local)
    {
      var point = SceneCoordinates.LocalToScene(_stage, local, SceneWidth);
      return new Point { X = point.x + ActiveRoomOffsetX, Y = point.y };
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
        _dragView.SetScenePosition(new Vector2(scenePoint.X - ActiveRoomOffsetX, scenePoint.Y), SceneWidth);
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
          var next = DropController.ResolveItemDrop(world, itemId, scenePoint, _building, Zones, actors);
          if (ReferenceEquals(next, world))
          {
            // Rejected drop: silent no-op, but the drag ghost must return home.
            SyncFromWorld();
          }
          else
          {
            PresentationSfx.Play(PresentationSfx.Cue.Accept);
            _acceptedItemId = itemId;
          }
          return next;
        });
      }

      ClearDrag();
    }

    bool HandleTap(Point scenePoint)
    {
      // Post: lever taps claim / open gifts with the player-fired day offset.
      if (_building == "post" && InBounds(scenePoint, 275f, 219f, 51f, 76f))
      {
        _store.Update(world =>
        {
          var pending = Gifts.PendingGiftPackage(world);
          var next = pending == null
            ? Gifts.ClaimGift(world, Gifts.GiftDay(world, System.DateTime.Now.ToString("yyyy-MM-dd")))
            : Gifts.TapGift(world, pending.Value.id);
          if (next != world)
            PresentationSfx.Play(PresentationSfx.Cue.Gift);
          if (pending != null && pending.Value.gift.TapsRemaining - 1 == 0)
            SetStatus("Na prateleira!");
          return next;
        });
        return true;
      }

      var tapProp = TapPropFor(scenePoint);
      if (tapProp != null)
      {
        _store.Update(world =>
        {
          // Stub toys materialize on first interaction, like Phaser's discovery props.
          if (!world.Props.ContainsKey(tapProp))
          {
            var kind = tapProp switch
            {
              "coast-beach-ball" => "beach-ball",
              "farm-plot" => "farm-plot",
              _ => tapProp,
            };
            world = world.WithProps(new Dictionary<string, PropState>(world.Props)
            {
              [tapProp] = new PropState { Kind = kind, Mode = 0 },
            });
          }
          return Interactions.ActivateProp(world, tapProp);
        });
        return true;
      }

      if (_building == "apartment")
      {
        var band = ApartmentBand;
        var elevator = GeometryConfig.ElevatorTarget(band);
        if (scenePoint.X >= elevator.X && scenePoint.X <= elevator.X + elevator.Width
            && scenePoint.Y >= elevator.Y && scenePoint.Y <= elevator.Y + elevator.Height)
        {
          if (_bandTransition == null) _bandTransition = StartCoroutine(ElevatorRoutine(elevator.PropId));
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

    string TapPropFor(Point scenePoint)
    {
      foreach (var prop in TapPropsFor(_building))
      {
        if (InBounds(scenePoint, prop.x, prop.y, prop.w, prop.h))
          return prop.id;
      }

      return null;
    }

    static (string id, float x, float y, float w, float h)[] TapPropsFor(string building) =>
      building switch
      {
        "school" => new[]
        {
          ("school-classroom-board", 55f, 70f, 190f, 120f),
          ("school-lockers-locker", 405f, 120f, 90f, 170f),
          ("school-lab-mixer", 765f, 205f, 90f, 80f),
        },
        "care" => new[]
        {
          ("care-lobby-bell", 115f, 175f, 70f, 55f),
        },
        "market" => new[]
        {
          ("market-register", 245f, 248f, 51f, 35f),
          ("market-scanner", 300f, 272f, 51f, 43f),
          ("market-restock", 151f, 136f, 64f, 42f),
          ("market-fridge", 5f, 18f, 58f, 81f),
          ("market-plant", 302f, 319f, 44f, 53f),
        },
        // Stub toys: beach ball bounce + farm plot growth (tap-to-toggle, no meters, no fail).
        "coast" => new[]
        {
          ("coast-beach-ball", 246f, 410f, 68f, 68f),
        },
        "countryside" => new[]
        {
          ("farm-plot", 104f, 394f, 150f, 60f),
        },
        _ => System.Array.Empty<(string, float, float, float, float)>(),
      };

    static bool InBounds(Point point, float x, float y, float w, float h)
    {
      var touchWidth = Mathf.Max(w, 50f);
      var touchHeight = Mathf.Max(h, 50f);
      var left = x - (touchWidth - w) * 0.5f;
      var bottom = y - (touchHeight - h) * 0.5f;
      return point.X >= left && point.X <= left + touchWidth && point.Y >= bottom && point.Y <= bottom + touchHeight;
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
        if (pos.x < ActiveRoomOffsetX || pos.x >= ActiveRoomOffsetX + SceneWidth) continue;
        if (Vector2.Distance(new Vector2(scenePoint.X, scenePoint.Y), pos) <= 25f)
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
        _sceneImage = _stage.GetComponent<RawImage>();
        RefreshRoomNavigation();
        _stage.gameObject.AddComponent<ScenePointerInput>();
        _pointer = _stage.GetComponent<ScenePointerInput>();
        _pointer.PointerDown = local => _gesture.PointerDown(ToScenePoint(local));
        _pointer.PointerDrag = local =>
        {
          var scene = ToScenePoint(local);
          _gesture.PointerMove(scene, SceneCoordinates.ContainsLocalPoint(_stage, local));
          if (_dragView != null)
            _dragView.SetScenePosition(new Vector2(scene.X - ActiveRoomOffsetX, scene.Y), SceneWidth);
        };
        _pointer.PointerUp = local =>
        {
          var inside = SceneCoordinates.ContainsLocalPoint(_stage, local);
          var scene = ToScenePoint(local);
          _gesture.PointerUp(scene, inside);
        };
        var entities = new GameObject("Entities", typeof(RectTransform));
        entities.transform.SetParent(_stage, false);
        ShellUi.Stretch(entities.GetComponent<RectTransform>());
        _entities = entities.transform;
        // The band rebuild destroys the old stage's children; rebuild entity views from scratch.
        _items.Clear();
        _characters.Clear();
      }

      var activeRooms = ActiveRooms;
      var visibleRoom = VisibleRoom;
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

        view.Bind(pair.Value, 0f, _building, visibleRoom, sceneWidth);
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
            || !ItemPlacementGeometry.TryScenePosition(world, item, Zones, 0f, out var scenePos)
            || scenePos.x < ActiveRoomOffsetX || scenePos.x >= ActiveRoomOffsetX + SceneWidth)
        {
          itemView.gameObject.SetActive(false);
          continue;
        }

        itemView.Bind(item, new Vector2(scenePos.x - ActiveRoomOffsetX, scenePos.y), world, _building, visibleRoom, sceneWidth);
        if (item.Id == _acceptedItemId)
        {
          itemView.Hop();
          _acceptedItemId = null;
        }
      }
    }

    IEnumerator ElevatorRoutine(string elevatorPropId)
    {
      PresentationSfx.Play(PresentationSfx.Cue.Elevator);
      var fade = BuildingSceneView.EnsureBandFade(_view);
      yield return fade.Fade(0.65f, 0.08f);
      _store.Update(world => Interactions.ActivateProp(world, elevatorPropId));
      yield return fade.Fade(0f, 0.16f);
      _bandTransition = null;
    }

    void SetStatus(string message)
    {
      if (_status != null)
        _status.text = message;
    }

    static Point ToPoint(Vector2 vector) => new() { X = vector.x, Y = vector.y };
  }
}
