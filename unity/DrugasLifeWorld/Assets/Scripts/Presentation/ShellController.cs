using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    public sealed class ShellController : MonoBehaviour
    {
        public Screen Current { get; private set; } = Screen.Title;

        WorldStore _store;
        bool _built;
        System.Action _unsubscribeSave;
        bool _persistEnabled;

        GameObject _titlePanel;
        MapView _mapView;
        readonly Dictionary<Screen, BuildingSceneView> _views = new();
        readonly Dictionary<Screen, PlayableSceneController> _playable = new();

        void Awake()
        {
            if (_store == null)
                Initialize(LoadStore());
        }

        void OnApplicationPause(bool paused)
        {
            if (paused)
                SaveWorld();
        }

        void OnApplicationQuit() => SaveWorld();

        void OnDestroy() => _unsubscribeSave?.Invoke();

        public WorldStore Store => _store;

        public void Initialize(WorldStore store)
        {
            _store = store;
            Current = ScreenExtensions.FromId(store.Read().Screen ?? "title");
            WirePersistence();
            EnsureBuilt();
            Render(Current);
        }

        public void Navigate(Screen screen)
        {
            if (screen == Current) return;
            Current = screen;
            _store?.Update(world => world.WithScreen(screen.ToId()));
            if (_built) Render(screen);
        }

        static WorldStore LoadStore()
        {
            var world = Persistence.LoadWorld(Application.persistentDataPath, LoadInitialWorldState);
            return new WorldStore(world);
        }

        static WorldState LoadInitialWorldState()
        {
            var json = Resources.Load<TextAsset>("Fixtures/initial-world");
            if (json == null)
                return new WorldState { Screen = "title" };
            return WorldJson.Parse(json.text);
        }

        void WirePersistence()
        {
            _unsubscribeSave?.Invoke();
            _persistEnabled = false;
            _unsubscribeSave = _store.Subscribe(_ =>
            {
                if (_persistEnabled)
                    SaveWorld();
            });
            _persistEnabled = true;
        }

        void SaveWorld() => Persistence.SaveWorld(Application.persistentDataPath, _store.Read());

        void EnsureBuilt()
        {
            if (_built)
            {
                foreach (var playable in _playable.Values)
                    playable.SetStore(_store);
                return;
            }
            _built = true;

            EnsureEventSystem();
            var canvas = ShellUi.EnsureCanvas(transform);
            var canvasRoot = canvas.transform;

            _titlePanel = BuildTitlePanel(canvasRoot);
            _mapView = CreateView<MapView>(canvasRoot);
            _mapView.Build(canvasRoot, Navigate);

            foreach (var (screen, building, title) in new[]
                     {
                         (Screen.Apartment, "apartment", "Home"),
                         (Screen.Market, "market", "Mercadinho"),
                         (Screen.Salon, "salon", "Salão"),
                         (Screen.Post, "post", "Correio"),
                         (Screen.School, "school", "Escola"),
                         (Screen.Care, "care", "Cuidados"),
                     })
            {
                var view = CreateView<BuildingSceneView>(canvasRoot);
                view.Build(canvasRoot, screen, title, () => Navigate(Screen.Map));
                _views[screen] = view;

                var playable = view.gameObject.AddComponent<PlayableSceneController>();
                playable.Initialize(view, _store, building, GeometryConfig.RoomsFor(building).FirstOrDefault());
                _playable[screen] = playable;
            }
        }

        static T CreateView<T>(Transform parent) where T : Component
        {
            var go = new GameObject(typeof(T).Name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            ShellUi.Stretch(go.GetComponent<RectTransform>());
            return go.AddComponent<T>();
        }

        GameObject BuildTitlePanel(Transform parent)
        {
            var panel = ShellUi.Panel("TitleView", parent);
            var title = new GameObject("Heading", typeof(RectTransform), typeof(Text));
            title.transform.SetParent(panel.transform, false);
            var titleRect = title.GetComponent<RectTransform>();
            titleRect.anchorMin = new Vector2(0.1f, 0.55f);
            titleRect.anchorMax = new Vector2(0.9f, 0.75f);
            titleRect.offsetMin = Vector2.zero;
            titleRect.offsetMax = Vector2.zero;
            var heading = title.GetComponent<Text>();
            heading.text = "Drugas\nLife World";
            heading.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            heading.fontSize = 36;
            heading.alignment = TextAnchor.MiddleCenter;
            heading.color = new Color(0.2f, 0.16f, 0.12f);

            var play = ShellUi.CreateButton("Jogar", panel.transform, new Vector2(0.25f, 0.38f), new Vector2(0.75f, 0.48f));
            play.onClick.AddListener(() => Navigate(Screen.Map));

            panel.SetActive(true);
            return panel;
        }

        static void EnsureEventSystem()
        {
            if (FindAnyObjectByType<EventSystem>() != null) return;
            var es = new GameObject("EventSystem", typeof(EventSystem), typeof(InputSystemUIInputModule));
            if (Application.isPlaying)
                Object.DontDestroyOnLoad(es);
        }

        void Render(Screen screen)
        {
            _titlePanel?.SetActive(screen == Screen.Title);
            _mapView?.Show(screen == Screen.Map);
            foreach (var (screenId, view) in _views)
                view.Show(screen == screenId);
        }
    }
}
