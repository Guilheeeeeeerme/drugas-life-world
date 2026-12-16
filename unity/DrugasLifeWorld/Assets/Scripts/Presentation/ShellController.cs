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
        WorldState _initial;
        GameObject _parentalPanel;
        GameObject _parentalPrompt;
        Button _parentalEntryButton;
        bool _parentalUnlocked;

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
            _mapView?.RefreshSecrets(store.Read());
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

        public System.Action<bool> ParentalLockChanged;
        public bool ParentalUnlocked => _parentalUnlocked;

        void WirePersistence()
        {
            _unsubscribeSave?.Invoke();
            _persistEnabled = false;
            _unsubscribeSave = _store.Subscribe(_ =>
            {
                if (_persistEnabled)
                    SaveWorld();
                _mapView?.RefreshSecrets(_store.Read());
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
            var canvasRoot = ShellUi.EnsureSafeAreaRoot(canvas.transform);

            _titlePanel = BuildTitlePanel(canvasRoot);
            _mapView = CreateView<MapView>(canvasRoot);
            _mapView.Build(canvasRoot, Navigate);
            _initial = _store.Read();

            _parentalEntryButton = ShellUi.CreateButton("Pais", canvasRoot, new Vector2(0.70f, 0.02f), new Vector2(0.92f, 0.09f));
            _parentalEntryButton.transform.SetAsLastSibling();
            _parentalEntryButton.onClick.AddListener(OpenParentalPrompt);
            BuildParentalPrompt(canvasRoot);
            BuildParental(canvasRoot);

            foreach (var (screen, building, title) in new[]
                     {
                         (Screen.Apartment, "apartment", "Home"),
                         (Screen.Market, "market", "Mercadinho"),
                         (Screen.Salon, "salon", "Salão"),
                         (Screen.Post, "post", "Correio"),
                         (Screen.School, "school", "Escola"),
                         (Screen.Care, "care", "Cuidados"),
                         (Screen.Coast, "coast", "Praia"),
                         (Screen.Countryside, "countryside", "Campo"),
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
            heading.fontStyle = FontStyle.Bold;
            heading.color = ShellUi.Plum;
            heading.raycastTarget = false;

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
            if (_parentalEntryButton != null)
                _parentalEntryButton.gameObject.SetActive(!_parentalUnlocked && screen is Screen.Title or Screen.Map);
            if (_parentalPanel != null)
                _parentalPanel.SetActive(_parentalUnlocked && screen is Screen.Title or Screen.Map);
        }

        GameObject BuildParental(Transform canvasRoot)
        {
            _parentalPanel = ShellUi.Panel("ParentalPanel", canvasRoot);
            var panelRect = _parentalPanel.GetComponent<RectTransform>();
            panelRect.anchorMin = new Vector2(0.08f, 0.28f);
            panelRect.anchorMax = new Vector2(0.92f, 0.72f);
            var layout = _parentalPanel.AddComponent<UnityEngine.UI.VerticalLayoutGroup>();
            layout.childAlignment = TextAnchor.MiddleCenter;
            layout.spacing = 12;
            layout.childControlWidth = true;
            layout.childControlHeight = true;
            layout.childForceExpandWidth = true;
            layout.childForceExpandHeight = true;

            ShellUi.CreateTitle("Área dos pais", _parentalPanel.transform);

            var soundButton = ShellUi.CreateButton("Som", _parentalPanel.transform, Vector2.zero, Vector2.one);
            soundButton.onClick.AddListener(() =>
            {
                _store.Update(world => world with { SoundEnabled = !world.SoundEnabled });
                PresentationSfx.Play(PresentationSfx.Cue.Accept);
            });

            var dayButton = ShellUi.CreateButton("Avançar um dia", _parentalPanel.transform, Vector2.zero, Vector2.one);
            dayButton.onClick.AddListener(() =>
            {
                _store.Update(world => Gifts.AdvanceGiftDay(world));
                PresentationSfx.Play(PresentationSfx.Cue.Gift);
            });

            var wipeButton = ShellUi.CreateButton("Apagar tudo", _parentalPanel.transform, Vector2.zero, Vector2.one);
            wipeButton.onClick.AddListener(() =>
            {
                if (_parentalUnlocked)
                    FactoryWipe();
            });

            var lockButton = ShellUi.CreateButton("Fechar", _parentalPanel.transform, Vector2.zero, Vector2.one);
            lockButton.onClick.AddListener(() => SetParentalLock(false));

            _parentalPanel.SetActive(false);
            return _parentalPanel;
        }

        GameObject BuildParentalPrompt(Transform canvasRoot)
        {
            _parentalPrompt = ShellUi.Panel("ParentalPrompt", canvasRoot);
            var promptRect = _parentalPrompt.GetComponent<RectTransform>();
            promptRect.anchorMin = new Vector2(0.10f, 0.32f);
            promptRect.anchorMax = new Vector2(0.90f, 0.68f);
            var layout = _parentalPrompt.AddComponent<UnityEngine.UI.VerticalLayoutGroup>();
            layout.childAlignment = TextAnchor.MiddleCenter;
            layout.spacing = 10;
            layout.childControlWidth = true;
            layout.childControlHeight = true;
            layout.childForceExpandWidth = true;
            layout.childForceExpandHeight = true;

            ShellUi.CreateTitle("Digite 42", _parentalPrompt.transform);

            var input = new GameObject("Answer", typeof(RectTransform), typeof(UnityEngine.UI.InputField));
            input.transform.SetParent(_parentalPrompt.transform, false);
            var field = input.GetComponent<UnityEngine.UI.InputField>();

            var confirm = ShellUi.CreateButton("Desbloquear", _parentalPrompt.transform, Vector2.zero, Vector2.one);
            confirm.onClick.AddListener(() =>
            {
                if (field.text.Trim() == "42")
                    SetParentalLock(true);
                else
                    field.text = "";
            });

            var cancel = ShellUi.CreateButton("Cancelar", _parentalPrompt.transform, Vector2.zero, Vector2.one);
            cancel.onClick.AddListener(() => _parentalPrompt.SetActive(false));

            _parentalPrompt.SetActive(false);
            return _parentalPrompt;
        }

        public void OpenParentalPrompt()
        {
            if (_parentalUnlocked) return;
            _parentalPrompt?.SetActive(true);
        }

        void SetParentalLock(bool unlocked)
        {
            _parentalUnlocked = unlocked;
            _parentalEntryButton?.gameObject.SetActive(!unlocked && Current is Screen.Title or Screen.Map);
            _parentalPanel?.SetActive(unlocked && Current is Screen.Title or Screen.Map);
            _parentalPrompt?.SetActive(false);
            ParentalLockChanged?.Invoke(unlocked);
        }

        void FactoryWipe()
        {
            // Factory wipe = reset creative state to the initial fixture, keep the audio preference
            // (restore-matrix column), and persist so primary+backup hold the wiped world.
            var sound = _store.Read().SoundEnabled;
            _store.Update(_ => _initial with { SoundEnabled = sound });
            SaveWorld();
            PresentationSfx.Play(PresentationSfx.Cue.Discovery);
        }
    }
}
