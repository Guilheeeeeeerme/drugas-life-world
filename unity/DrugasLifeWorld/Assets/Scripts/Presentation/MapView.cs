using System;
using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    public sealed class MapView : MonoBehaviour
    {
        public static readonly (Screen screen, string label)[] CityTiles =
        {
            (Screen.Apartment, "Home"),
            (Screen.Market, "Mercadinho"),
            (Screen.Salon, "Salão"),
            (Screen.Post, "Correio"),
            (Screen.School, "Escola"),
            (Screen.Care, "Cuidados"),
            (Screen.Coast, "Praia"),
            (Screen.Countryside, "Campo"),
        };

        public IReadOnlyList<Screen> BuildingScreens => CityTiles.Select(tile => tile.screen).ToList();

        Action<Screen> _navigate;
        GameObject _root;
        GameObject _mural;
        ScrollRect _scroll;
        RectTransform _content;

        public void Build(Transform parent, Action<Screen> navigate)
        {
            _navigate = navigate;
            _root = ShellUi.Panel("MapView", parent);
            ShellUi.CreateTitle("Mapa do bairro", _root.transform);
            ShellUi.CreateBackButton(_root.transform, () => _navigate(Screen.Title));
            _mural = ShellUi.CreateMural(_root.transform);

            BuildBuildingGrid();

            for (var i = 0; i < CityTiles.Length; i++)
            {
                var (screen, label) = CityTiles[i];
                var fill = i % 2 == 0 ? new Color(1f, 0.96f, 0.89f) : new Color(0.91f, 0.85f, 0.94f);
                var button = ShellUi.CreateButton(label, _content, Vector2.zero, Vector2.one, fill);
                var layoutElement = button.gameObject.AddComponent<LayoutElement>();
                layoutElement.preferredHeight = 96f;
                layoutElement.minHeight = ShellUi.MinTouchTarget;
                var destination = screen;
                button.onClick.AddListener(() => _navigate(destination));
            }

            _root.SetActive(false);
        }

        void BuildBuildingGrid()
        {
            var scrollRoot = new GameObject("BuildingScroll", typeof(RectTransform), typeof(Image), typeof(ScrollRect));
            scrollRoot.transform.SetParent(_root.transform, false);
            var scrollRect = scrollRoot.GetComponent<RectTransform>();
            scrollRect.anchorMin = new Vector2(0.08f, 0.12f);
            scrollRect.anchorMax = new Vector2(0.92f, 0.75f);
            scrollRect.offsetMin = Vector2.zero;
            scrollRect.offsetMax = Vector2.zero;
            var panel = scrollRoot.GetComponent<Image>();
            panel.sprite = ShellUi.RoundedSprite();
            panel.type = Image.Type.Sliced;
            panel.color = ShellUi.Highlight;
            var outline = scrollRoot.AddComponent<Outline>();
            outline.effectColor = ShellUi.Ink;
            outline.effectDistance = new Vector2(1.5f, -1.5f);
            var shadow = scrollRoot.AddComponent<Shadow>();
            shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.18f);
            shadow.effectDistance = new Vector2(0f, -4f);

            var viewport = new GameObject("Viewport", typeof(RectTransform), typeof(Image), typeof(RectMask2D));
            viewport.transform.SetParent(scrollRoot.transform, false);
            var viewportRect = viewport.GetComponent<RectTransform>();
            ShellUi.Stretch(viewportRect);
            var viewportImage = viewport.GetComponent<Image>();
            viewportImage.sprite = ShellUi.RoundedSprite();
            viewportImage.type = Image.Type.Sliced;
            viewportImage.color = ShellUi.Highlight;
            viewportImage.raycastTarget = true;

            var content = new GameObject("Content", typeof(RectTransform), typeof(GridLayoutGroup), typeof(ContentSizeFitter));
            content.transform.SetParent(viewport.transform, false);
            _content = content.GetComponent<RectTransform>();
            _content.anchorMin = new Vector2(0f, 1f);
            _content.anchorMax = new Vector2(1f, 1f);
            _content.pivot = new Vector2(0.5f, 1f);
            _content.anchoredPosition = Vector2.zero;
            _content.sizeDelta = Vector2.zero;

            var grid = content.GetComponent<GridLayoutGroup>();
            grid.padding = new RectOffset(14, 14, 14, 14);
            grid.spacing = new Vector2(12f, 12f);
            grid.cellSize = new Vector2(142f, 96f);
            grid.startCorner = GridLayoutGroup.Corner.UpperLeft;
            grid.startAxis = GridLayoutGroup.Axis.Horizontal;
            grid.childAlignment = TextAnchor.UpperCenter;
            grid.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
            grid.constraintCount = 2;

            var fitter = content.GetComponent<ContentSizeFitter>();
            fitter.horizontalFit = ContentSizeFitter.FitMode.Unconstrained;
            fitter.verticalFit = ContentSizeFitter.FitMode.PreferredSize;

            _scroll = scrollRoot.GetComponent<ScrollRect>();
            _scroll.content = _content;
            _scroll.viewport = viewportRect;
            _scroll.horizontal = false;
            _scroll.vertical = true;
            _scroll.movementType = ScrollRect.MovementType.Clamped;
            _scroll.inertia = true;
            _scroll.scrollSensitivity = 28f;
            _scroll.verticalNormalizedPosition = 1f;
        }

        /// <summary>Projects WorldState.secrets onto the mural silhouettes; single discovery authority.</summary>
        public void RefreshSecrets(WorldState world)
        {
            if (_mural != null)
                ShellUi.RefreshMural(_mural, world);
        }

        public void Show(bool visible)
        {
            _root.SetActive(visible);
            if (visible && _scroll != null)
            {
                Canvas.ForceUpdateCanvases();
                _scroll.verticalNormalizedPosition = 1f;
            }
        }
    }
}
